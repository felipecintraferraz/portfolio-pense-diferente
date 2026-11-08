"""Local release-switch tests. No SSH, SMTP or production requests.
PHP validation is stubbed here; real PHP lint is a separate deployment preflight.
"""
from pathlib import Path
import os
import subprocess
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]


class ReleaseActivation(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(prefix='pd-release-test-')
        self.addCleanup(self.tmp.cleanup)
        self.domain = Path(self.tmp.name) / 'domain'
        (self.domain / 'public_html/dist').mkdir(parents=True)
        (self.domain / 'public_html/dist/index.html').write_text('original checkout')
        (self.domain / 'public_html/unrelated.txt').write_text('preserve me')
        (self.domain / '.private').mkdir()
        (self.domain / '.private/contact-config.php').write_text('private config')
        self.bin = Path(self.tmp.name) / 'bin'
        self.bin.mkdir()
        php = self.bin / 'php'
        php.write_text('#!/bin/sh\nexit "${PD_TEST_PHP_RESULT:-0}"\n')
        php.chmod(0o755)
        self.env = {**os.environ, 'PATH': str(self.bin) + os.pathsep + os.environ['PATH']}

    def release(self, name, retired=False):
        path = self.domain / '.releases' / name
        (path / 'dist/api').mkdir(parents=True)
        (path / 'vendor').mkdir()
        (path / 'dist/index.html').write_text(name)
        (path / 'dist/api/contato.php').write_text('<?php // synthetic')
        if retired:
            (path / 'dist/api/retired.php').write_text('<?php // removed in next release')
        (path / 'vendor/autoload.php').write_text('<?php // ' + name)
        (path / '.htaccess').write_text((ROOT / '.htaccess').read_text())
        return path

    def activate(self, name, **extra_env):
        return subprocess.run(['bash', str(ROOT/'scripts/activate-release.sh'), str(self.domain), name],
                              env=self.env | extra_env, text=True, capture_output=True)

    def test_switch_keeps_vendor_and_app_together_and_rollback(self):
        first = self.release('first', retired=True)
        second = self.release('second')
        self.assertEqual(self.activate('first').returncode, 0)
        active = self.domain / 'public_html/.app-current'
        self.assertEqual(active.resolve(), first / 'dist')
        self.assertTrue((active/'api/retired.php').exists())
        self.assertEqual(self.activate('second').returncode, 0)
        self.assertEqual(active.resolve(), second/'dist')
        self.assertFalse((active/'api/retired.php').exists())
        self.assertIn('second', (active.resolve().parent/'vendor/autoload.php').read_text())
        self.assertEqual((self.domain/'public_html/dist/index.html').read_text(), 'original checkout')
        self.assertEqual((self.domain/'public_html/unrelated.txt').read_text(), 'preserve me')
        self.assertEqual((self.domain/'.private/contact-config.php').read_text(), 'private config')
        self.assertEqual(self.activate('first').returncode, 0)
        self.assertTrue((active/'api/retired.php').exists())
        self.assertIn('first', (active.resolve().parent/'vendor/autoload.php').read_text())

    def test_failed_preflight_does_not_change_active_release(self):
        first = self.release('first')
        self.release('bad')
        self.assertEqual(self.activate('first').returncode, 0)
        result = self.activate('bad', PD_TEST_PHP_RESULT='1')
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual((self.domain/'public_html/.app-current').resolve(), first/'dist')

    def test_rejects_traversal_and_missing_vendor(self):
        self.assertNotEqual(self.activate('../escape').returncode, 0)
        release = self.release('incomplete')
        (release/'vendor/autoload.php').unlink()
        self.assertNotEqual(self.activate('incomplete').returncode, 0)
        self.assertFalse((self.domain/'public_html/.app-current').exists())


if __name__ == '__main__':
    unittest.main(verbosity=2)
