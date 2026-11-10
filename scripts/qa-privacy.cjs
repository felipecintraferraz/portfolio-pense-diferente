// Unrelated browser suites exercise the site with optional features explicitly refused.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
module.exports = async context => {
  const sandbox = {window: {}};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../dist/privacy-config.js'), 'utf8'), sandbox);
  await context.addInitScript(scopes => {
    try {
      const savedAt = Date.now();
      localStorage.setItem('pd_privacy_v1', JSON.stringify({version:1,savedAt,expiresAt:savedAt+180*86400000,scopes,purposes:{statistics:false,navigationAnalysis:false,contactContext:false}}));
    } catch { /* about:blank has no origin storage. */ }
  }, sandbox.window.pdPrivacyConfig.scopes);
};
