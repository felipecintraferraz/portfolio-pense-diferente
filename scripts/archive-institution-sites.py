"""Preserve public homepages and local proposals as dated, inert portfolio versions.

Requires requests and beautifulsoup4. Original HTML/resources are preserved in ZIPs
outside the public export; presentation copies use local assets and no scripts.
"""
from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import date
import hashlib
import json
from pathlib import Path
import re
import shutil
from urllib.parse import unquote, urljoin, urlsplit
from zipfile import ZIP_DEFLATED, ZipFile

from bs4 import BeautifulSoup, Comment
import requests

ROOT = Path(__file__).resolve().parents[1]
CSS_URL = re.compile(r"url\(\s*(['\"]?)(.*?)\1\s*\)", re.I)
CSS_IMPORT = re.compile(r"(@import\s+)(['\"])([^'\"]+)\2", re.I)
PUBLIC_HOSTS = ('ricardomoysesjr.org.br', 'centroeducacionalrmjr.com.br',
                'fonts.googleapis.com', 'fonts.gstatic.com')
CONFIG = [
    ('fundacao-rmj', 'Fundação Ricardo Moyses Jr.',
     'https://fundacao.ricardomoysesjr.org.br/', '/projetos/fundacao-ricardo-moyses-jr/'),
    ('centro-educacional-rmj', 'Centro Educacional Ricardo Moyses Jr.',
     'https://novo.centroeducacionalrmjr.com.br/', '/projetos/centro-educacional-ricardo-moyses-jr/'),
]


def materialize_streamed_content(soup, stream_source=None):
    """Place completed React stream segments in the page without executing JS.

    A saved stream can contain only a loading message in main, with the actual
    sections hidden after the footer. Resolve the explicit $RC pairs before
    removing scripts; stream_source also allows repairing a presentation from
    its preserved original without changing the original archive.
    """
    source = stream_source if stream_source is not None else soup
    completed = re.compile(r'\$RC\(\s*"([A-Za-z0-9_:.-]+)"\s*,\s*"([A-Za-z0-9_:.-]+)"\s*\)')
    resolved = 0
    for script in source.find_all('script'):
        for boundary_id, segment_id in completed.findall(script.get_text()):
            boundary = soup.find('template', id=boundary_id)
            if boundary is None:
                continue
            segment = soup.find(id=segment_id)
            if segment is None or not segment.has_attr('hidden'):
                raise ValueError(f'Conteúdo de streaming ausente: {segment_id}')
            opening = boundary.previous_sibling
            fallback, depth = [], 0
            node = boundary.next_sibling
            while node is not None:
                if isinstance(node, Comment):
                    marker = str(node)
                    if marker == '/$':
                        if depth == 0:
                            break
                        depth -= 1
                    elif marker in ('$', '$?', '$~', '$!'):
                        depth += 1
                fallback.append(node)
                node = node.next_sibling
            if node is None:
                raise ValueError(f'Limite de streaming incompleto: {boundary_id}')
            for child in list(segment.contents):
                boundary.insert_before(child.extract())
            for child in fallback:
                child.extract()
            boundary.decompose()
            node.extract()
            if isinstance(opening, Comment) and str(opening) in ('$', '$?', '$~', '$!'):
                opening.extract()
            segment.decompose()
            resolved += 1
    pending = soup.find('template', id=re.compile(r'^B:'))
    if pending is not None:
        raise ValueError(f'Conteúdo de streaming ainda não concluído: {pending["id"]}')
    return resolved


class Snapshot:
    def __init__(self, config, stage, day, html, proposal=None, revision=None, resume=False):
        self.project, self.name, self.official, self.case = config
        self.stage, self.day, self.html = stage, day, html
        self.proposal = proposal.resolve() if proposal else None
        self.revision = revision
        self.origin = 'https://proposal.invalid/' if proposal else self.official
        self.url = f'/versoes/{self.project}/{day}/{stage}/'
        self.output = ROOT / 'public' / self.url.lstrip('/')
        self.preserved = {}
        prior_zip = ROOT / 'revisao' / 'antes-depois' / day / f'{self.project}-{stage}-{day}.zip'
        if resume and prior_zip.exists():
            with ZipFile(prior_zip) as archive:
                prior = json.loads(archive.read('manifest.json'))
                for resource in prior['resources']:
                    self.preserved[resource['source']] = archive.read('resources/' + Path(resource['file']).name)
        if resume and self.output.exists():
            shutil.rmtree(self.output)
        self.output.mkdir(parents=True, exist_ok=False)
        (self.output / 'assets').mkdir()
        self.resources, self.cache, self.missing = [], {}, []
        self.raw = {'source.html': html}
        self.session = requests.Session()
        self.session.headers['User-Agent'] = 'PenseDiferente-PortfolioArchive/1.0'

    def resource(self, reference, parent):
        if not reference or reference.startswith(('data:', '#')):
            return reference
        url = urljoin(parent, reference).split('#', 1)[0]
        if url in self.cache:
            return self.cache[url]
        parsed = urlsplit(url)
        if parsed.scheme not in ('http', 'https'):
            return None
        local = self.proposal and parsed.hostname == 'proposal.invalid'
        if not local and not any(parsed.hostname == host or (parsed.hostname or '').endswith('.' + host) for host in PUBLIC_HOSTS):
            self.missing.append({'url': url, 'reason': 'Recurso externo fora das origens visuais permitidas'})
            return None
        try:
            if url in self.preserved:
                body = self.preserved[url]
                content_type = 'text/css' if parsed.path.endswith('.css') else ''
            elif local:
                file = (self.proposal / unquote(parsed.path).lstrip('/')).resolve()
                if not file.is_relative_to(self.proposal):
                    raise ValueError('Caminho fora da proposta')
                body = file.read_bytes()
                content_type = 'text/css' if file.suffix == '.css' else ''
            else:
                with self.session.get(url, timeout=(10, 30), stream=True) as response:
                    response.raise_for_status()
                    content_type = response.headers.get('Content-Type', '')
                    body = bytearray()
                    for chunk in response.iter_content(65536):
                        body.extend(chunk)
                        if len(body) > 32 * 1024 * 1024:
                            raise ValueError('Recurso excede 32 MB')
                    body = bytes(body)
            suffix = Path(parsed.path).suffix.lower()
            if 'text/css' in content_type:
                suffix = '.css'
            if suffix not in ('.css', '.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg', '.ico', '.woff', '.woff2', '.ttf', '.otf', '.eot', '.avif'):
                raise ValueError('Formato não visual')
            filename = hashlib.sha256(url.encode()).hexdigest()[:20] + suffix
            self.cache[url] = 'assets/' + filename
            self.raw['resources/' + filename] = body
            self.resources.append({'source': url if not local else parsed.path,
                                   'file': 'assets/' + filename, 'bytes': len(body),
                                   'sha256': hashlib.sha256(body).hexdigest()})
            transformed = self.css(body.decode('utf-8-sig'), url, in_css=True).encode() if suffix == '.css' else body
            (self.output / 'assets' / filename).write_bytes(transformed)
            return 'assets/' + filename
        except (requests.RequestException, OSError, ValueError, UnicodeError) as error:
            self.cache[url] = None
            self.missing.append({'url': url if not local else parsed.path, 'reason': str(error)})
            return None

    def css(self, value, parent, in_css=False):
        def replace(match):
            resource = self.resource(match.group(2).strip(), parent)
            if not resource:
                return 'url("")'
            if in_css and resource.startswith('assets/'):
                resource = resource.removeprefix('assets/')
            return 'url("' + resource + '")'
        value = CSS_URL.sub(replace, value)
        def imported(match):
            resource = self.resource(match.group(3), parent)
            if in_css and resource and resource.startswith('assets/'):
                resource = resource.removeprefix('assets/')
            return match.group(1) + '"' + (resource or '') + '"'
        return CSS_IMPORT.sub(imported, value)

    def save(self):
        soup = BeautifulSoup(self.html, 'html.parser')
        materialize_streamed_content(soup)
        for tag in soup.select('script, iframe, object, embed, noscript, base'):
            tag.decompose()
        for tag in soup.select('meta[http-equiv], link'):
            if tag.name == 'meta':
                tag.decompose()
                continue
            if not set(tag.get('rel', [])) & {'stylesheet', 'icon', 'apple-touch-icon'}:
                tag.decompose()
                continue
            resource = self.resource(tag.get('href'), self.origin)
            if resource:
                tag['href'] = resource
                for key in ('integrity', 'crossorigin'):
                    tag.attrs.pop(key, None)
            else:
                tag.decompose()
        for tag in soup.find_all(True):
            for attr in list(tag.attrs):
                if attr.lower().startswith('on') or attr in ('autofocus', 'contenteditable', 'ping', 'action', 'formaction', 'srcset', 'data-srcset'):
                    del tag[attr]
            if tag.name in ('img', 'source', 'video'):
                source = tag.get('data-src') or tag.get('src')
                resource = self.resource(source, self.origin)
                if resource:
                    tag['src'] = resource
                else:
                    tag.attrs.pop('src', None)
                tag.attrs.pop('data-src', None)
                if tag.get('poster'):
                    tag['poster'] = self.resource(tag['poster'], self.origin) or ''
            if tag.get('style'):
                tag['style'] = self.css(tag['style'], self.origin)
            if tag.name == 'style':
                tag.string = self.css(tag.get_text(), self.origin)
            if tag.name == 'a' and not tag.get('href', '').startswith('#'):
                tag.attrs.pop('href', None)
                tag.attrs.pop('target', None)
                tag['aria-disabled'] = 'true'
            if tag.name in ('input', 'button', 'textarea', 'select'):
                tag['disabled'] = ''
            if tag.name == 'form':
                tag.name = 'div'
                tag.attrs.pop('method', None)
                tag['aria-label'] = 'Formulário desativado nesta versão de apresentação'
        for tag in soup.select('meta[name="robots"], link[rel="canonical"]'):
            tag.decompose()
        robots = soup.new_tag('meta', attrs={'name': 'robots', 'content': 'noindex,nofollow'})
        soup.head.append(robots)
        label = 'Antes · Site em uso' if self.stage == 'antes' else 'Depois · Nova proposta'
        if soup.title is None:
            soup.head.append(soup.new_tag('title'))
        soup.title.string = f'{label} — {self.name} | Versão salva'
        # A static fallback reveals content that the original scripts animate on scroll.
        style = soup.new_tag('style')
        style.string = '''html{scroll-behavior:auto!important}body{padding-top:118px!important}
.pd-archive-bar{position:fixed!important;inset:0 0 auto!important;z-index:2147483647!important;background:#10110e!important;color:#f7f8ed!important;border-bottom:2px solid #d9f795!important;padding:12px 20px!important;font:14px/1.45 system-ui,sans-serif!important;text-align:left!important;box-sizing:border-box!important}
.pd-archive-bar strong{display:block!important;font-size:15px!important}.pd-archive-bar p{margin:3px 0 6px!important;color:#d0d6c7!important;font-size:12px!important;line-height:1.4!important}.pd-archive-bar a{display:inline-block!important;color:#d9f795!important;margin-right:18px!important;font:600 13px/1.4 system-ui,sans-serif!important;text-decoration:underline!important}
.pd-archive-content{position:relative;isolation:isolate;transform:translateZ(0);min-height:100vh}
.elementor-invisible{visibility:visible!important}[data-animate],[data-aos]{opacity:1!important;transform:none!important}.slider>.row,.slider>.img,.slider>.banner{display:none}.slider>:first-child{display:block}.pd-archive-bar~*{scroll-margin-top:120px}a[aria-disabled=true]{cursor:default!important}
@media(max-width:600px){body{padding-top:155px!important}.pd-archive-bar{padding:10px 14px!important}.pd-archive-bar strong{font-size:13px!important}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}'''
        soup.head.append(style)
        banner = soup.new_tag('aside', attrs={'class': 'pd-archive-bar', 'aria-label': 'Versão preservada para o portfólio'})
        title = soup.new_tag('strong'); title.string = f'{label} — {self.name}'; banner.append(title)
        detail = soup.new_tag('p')
        detail.string = f'Página inicial preservada em {date.fromisoformat(self.day).strftime("%d/%m/%Y")}. Versão de apresentação; navegação e formulários desativados.'
        banner.append(detail)
        for text, href in [('Voltar ao case', self.case),
                           ('Ver o depois' if self.stage == 'antes' else 'Ver o antes', self.url.replace('/' + self.stage + '/', '/depois/' if self.stage == 'antes' else '/antes/'))]:
            link = soup.new_tag('a', href=href); link.string = text; banner.append(link)
        wrapper = soup.new_tag('div', attrs={'class': 'pd-archive-content'})
        for child in list(soup.body.contents):
            wrapper.append(child.extract())
        soup.body.append(wrapper)
        soup.body.insert(0, banner)
        # No remote presentation resources may remain in the public HTML.
        (self.output / 'index.html').write_text(str(soup), encoding='utf-8')
        record = {'id': f'{self.project}-{self.stage}-{self.day}', 'projectId': self.project,
                  'stage': self.stage, 'source': self.official if self.stage == 'antes' else 'Proposta desenvolvida pela Pense Diferente',
                  'capturedAt': self.day, 'path': self.url, 'scope': 'Página inicial',
                  'resources': self.resources, 'missingAssets': self.missing}
        if self.revision:
            record['sourceRevision'] = self.revision
        record['presentationSha256'] = hashlib.sha256((self.output / 'index.html').read_bytes()).hexdigest()
        audit = ROOT / 'revisao' / 'antes-depois' / self.day
        audit.mkdir(parents=True, exist_ok=True)
        zip_path = audit / (record['id'] + '.zip')
        with ZipFile(zip_path, 'w', ZIP_DEFLATED) as archive:
            for name, body in self.raw.items():
                archive.writestr(name, body)
            archive.writestr('manifest.json', json.dumps(record, ensure_ascii=False, indent=2))
        record['archiveSha256'] = hashlib.sha256(zip_path.read_bytes()).hexdigest()
        print(json.dumps({'id': record['id'], 'resources': len(self.resources), 'missing': len(self.missing),
                          'archiveBytes': zip_path.stat().st_size}, ensure_ascii=False), flush=True)
        return record


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--date', required=True)
    parser.add_argument('--foundation-before', required=True, type=Path)
    parser.add_argument('--school-before', required=True, type=Path)
    parser.add_argument('--foundation-proposal', required=True, type=Path)
    parser.add_argument('--school-proposal', required=True, type=Path)
    parser.add_argument('--foundation-revision')
    parser.add_argument('--school-revision')
    parser.add_argument('--resume-incomplete', action='store_true', help='Reuse downloaded originals after an interrupted capture; never replace a registered version.')
    args = parser.parse_args()
    date.fromisoformat(args.date)
    jobs = []
    manifest = ROOT / 'public' / 'versoes' / 'manifest.json'
    existing = json.loads(manifest.read_text())['snapshots'] if manifest.exists() else []
    for config, before, proposal, revision in zip(CONFIG, (args.foundation_before, args.school_before),
                                        (args.foundation_proposal, args.school_proposal),
                                        (args.foundation_revision, args.school_revision)):
        jobs.extend([(config, 'antes', args.date, before.read_bytes(), None, None, args.resume_incomplete),
                     (config, 'depois', args.date, (proposal / 'index.html').read_bytes(), proposal, revision, args.resume_incomplete)])
    for config, stage, day, *_ in jobs:
        path = ROOT / 'public' / 'versoes' / config[0] / day / stage
        if any(record['path'] == f'/versoes/{config[0]}/{day}/{stage}/' for record in existing) or (path.exists() and not args.resume_incomplete):
            raise SystemExit(f'Versão já preservada; use outra data ou remova apenas uma tentativa incompleta: {path}')
    with ThreadPoolExecutor(max_workers=4) as pool:
        records = list(pool.map(lambda values: Snapshot(*values).save(), jobs))
    manifest.write_text(json.dumps({'schemaVersion': 1, 'snapshots': existing + records}, ensure_ascii=False, indent=2) + '\n')


if __name__ == '__main__':
    main()
