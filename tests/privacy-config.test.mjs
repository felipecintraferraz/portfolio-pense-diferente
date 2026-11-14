import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import {privacyConfig} from '../scripts/privacy-config.mjs';

test('dotenv publishes only validated IDs; no evaluation or secret export', () => {
  const dir = fs.mkdtempSync(os.tmpdir() + '/pd-env-test-');
  try {
    fs.writeFileSync(dir + '/.env', 'SMTP_PASSWORD=never-public\nPD_GOOGLE_ANALYTICS_ID="G-TEST123456" # public\nexport PD_CLARITY_PROJECT_ID=abc123def4\nPD_GOOGLE_ANALYTICS_RETENTION_MONTHS=14\n');
    const config = privacyConfig(dir, {});
    assert.equal(config.googleAnalyticsId, 'G-TEST123456');
    assert.equal(config.clarityProjectId, 'abc123def4');
    assert.equal(config.googleRetentionMonths, 14);
    assert.ok(!JSON.stringify(config).includes('never-public'));
    assert.equal(privacyConfig(dir, {PD_GOOGLE_ANALYTICS_ID: ''}).googleAnalyticsId, '');
    for (const value of ['G-$(id)', '<script>', 'G-123\nnew']) assert.throws(() => privacyConfig(dir, {PD_GOOGLE_ANALYTICS_ID: value}));
    assert.throws(() => privacyConfig(dir, {PD_CLARITY_PROJECT_ID: '../secret'}));
    assert.throws(() => privacyConfig(dir, {PD_GOOGLE_ANALYTICS_RETENTION_MONTHS: '3'}));
  } finally { fs.rmSync(dir, {recursive: true, force: true}); }
});

test('adding a provider changes only its compatible purpose scope', () => {
  const dir = fs.mkdtempSync(os.tmpdir() + '/pd-scope-test-');
  try {
    const before = privacyConfig(dir, {}), after = privacyConfig(dir, {PD_GOOGLE_ANALYTICS_ID: 'G-TEST123456', PD_CLARITY_PROJECT_ID: 'abc123def4'});
    assert.notEqual(before.scopes.statistics, after.scopes.statistics);
    assert.notEqual(before.scopes.navigationAnalysis, after.scopes.navigationAnalysis);
    assert.deepEqual(Object.keys(before.scopes).sort(), ['navigationAnalysis', 'statistics']);
    assert.deepEqual(Object.keys(after.scopes).sort(), ['navigationAnalysis', 'statistics']);
    assert.equal(before.googleAnalyticsId, '');
    assert.equal(before.clarityProjectId, '');
  } finally { fs.rmSync(dir, {recursive: true, force: true}); }
});
