import versions from '../site/.cache/asset-versions.mjs';

export function assetUrl(name) {
  if (!versions[name]) throw new Error(`Asset não preparado: ${name}`);
  return `/${name}?v=${versions[name]}`;
}
