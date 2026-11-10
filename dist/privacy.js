"use strict";
(() => {
  if (window.pdPrivacy) return;
  const KEY = "pd_privacy_v1", DISMISSED = "pd_privacy_dismissed_v1";
  const JOURNEY = "pd_contact_context_v1", FAILED = "pd_privacy_storage_failed_v1";
  const VALIDITY = 180 * 86400000, CONTEXT_TTL = 30 * 60000, MAX_EVENTS = 20;
  const dialog = document.getElementById("privacy-dialog");
  if (!dialog) return;
  const config = window.pdPrivacyConfig || {};
  const scopes = config.scopes || {};
  const denied = () => ({statistics: false, navigationAnalysis: false, contactContext: false});
  const dismissalScope = JSON.stringify(scopes);
  let failed = false, origin, expiryTimer, contextTimer, dismissed = false, closingChoice = false;
  const signals = () => navigator.doNotTrack === "1" || window.doNotTrack === "1" || navigator.globalPrivacyControl === true;
  try {
    const probe = KEY + "_probe";
    localStorage.setItem(probe, "1"); localStorage.removeItem(probe);
    failed = sessionStorage.getItem(FAILED) === "1";
    dismissed = sessionStorage.getItem(DISMISSED) === dismissalScope;
  } catch { failed = true; }
  function stored() {
    if (failed) return null;
    try {
      const p = JSON.parse(localStorage.getItem(KEY));
      const now = Date.now();
      if (!p || p.version !== 1 || !Number.isSafeInteger(p.savedAt) || !Number.isSafeInteger(p.expiresAt)
        || p.savedAt > now || p.expiresAt <= now || p.expiresAt - p.savedAt !== VALIDITY
        || !p.scopes || !Object.keys(denied()).every(k => typeof p.purposes?.[k] === "boolean" && typeof p.scopes[k] === "string")) return null;
      return p;
    } catch { return null; }
  }
  function choices() {
    const saved = stored(), result = denied();
    if (saved) for (const key of Object.keys(result)) result[key] = Boolean(scopes[key] && saved.scopes[key] === scopes[key] && saved.purposes[key]);
    return result;
  }
  function validChoice() { const saved = stored(); return saved && Object.keys(denied()).every(k => saved.scopes[k] === scopes[k]); }
  function allowed(purpose) { return choices()[purpose] === true && (purpose === "contactContext" || !signals()); }
  function clearContext() {
    clearTimeout(contextTimer);
    try { sessionStorage.removeItem(JOURNEY); } catch { /* Storage failure never enables collection. */ }
  }
  function context() {
    if (!allowed("contactContext")) { clearContext(); return null; }
    try {
      const data = JSON.parse(sessionStorage.getItem(JOURNEY));
      if (!data || !Number.isSafeInteger(data.startedAt) || data.startedAt > Date.now()
        || Date.now() - data.startedAt >= CONTEXT_TTL || !Array.isArray(data.events) || data.events.length > MAX_EVENTS
        || !data.events.every(e => ["page", "project"].includes(e.kind) && typeof e.path === "string" && /^\/(?:[a-z0-9-]+\/)*[a-z0-9.-]*$/.test(e.path))) {
        clearContext(); return null;
      }
      clearTimeout(contextTimer);
      contextTimer = setTimeout(clearContext, Math.max(0, data.startedAt + CONTEXT_TTL - Date.now()));
      return data;
    } catch { clearContext(); return null; }
  }
  const canonical = document.querySelector('link[rel="canonical"]');
  const page = canonical ? new URL(canonical.href).pathname : null;
  // Only the canonical generated page or a catalog link may enter the local summary.
  // Never read location.search, referrer, form values, click text or arbitrary URLs.
  function record(kind, path) {
    if (!allowed("contactContext") || !page) return;
    if (kind === "page" ? path !== page : kind !== "project" || ![...document.querySelectorAll('#project-grid a[data-project][href]')].some(a => a.getAttribute("href") === path)) return;
    const data = context() || {startedAt: Date.now(), events: []};
    const previous = data.events.at(-1);
    if (previous?.kind === kind && previous.path === path) return;
    data.events.push({kind, path}); data.events = data.events.slice(-MAX_EVENTS);
    try { sessionStorage.setItem(JOURNEY, JSON.stringify(data)); context(); }
    catch { clearContext(); }
  }
  function snapshot() {
    const data = context();
    return data?.events.length ? {version: 1, events: data.events.map(({kind, path}) => ({kind, path}))} : null;
  }
  let previous = denied();
  function refresh() {
    const current = {statistics: allowed("statistics"), navigationAnalysis: allowed("navigationAnalysis"), contactContext: allowed("contactContext")};
    if (!current.contactContext) clearContext();
    if (current.contactContext && !previous.contactContext) record("page", page);
    const changed = Object.keys(current).some(k => current[k] !== previous[k]);
    previous = current;
    window.pdPrivacyVendors?.sync(current);
    clearTimeout(expiryTimer);
    const saved = stored();
    if (saved) expiryTimer = setTimeout(refresh, Math.min(2147483647, Math.max(0, saved.expiresAt - Date.now())));
    if (changed) window.dispatchEvent(new CustomEvent("pd:privacy-change"));
  }
  function dismiss() {
    dismissed = true;
    try { sessionStorage.setItem(DISMISSED, dismissalScope); } catch { /* Remains dismissed in this document. */ }
  }
  function screen(name) {
    for (const section of dialog.querySelectorAll("[data-privacy-screen]")) section.hidden = section.dataset.privacyScreen !== name;
    const details = name === "preferences";
    dialog.setAttribute("aria-labelledby", details ? "privacy-preferences-title" : "privacy-title");
    dialog.setAttribute("aria-describedby", details ? "privacy-preferences-description" : "privacy-description");
    dialog.querySelector(details ? "#privacy-preferences-title" : "#privacy-title").focus({preventScroll: true});
    dialog.querySelector(".privacy-body").scrollTop = 0;
  }
  function open(trigger) {
    if (dialog.open || typeof dialog.showModal !== "function") return;
    origin = trigger || document.activeElement;
    const current = choices();
    for (const key of Object.keys(current)) { const input = dialog.querySelector(`[name="${key}"]`); if (input) input.checked = current[key]; }
    dialog.querySelector(".privacy-storage").hidden = !failed;
    dialog.querySelector("[data-privacy-signals]").hidden = !signals();
    dialog.showModal(); screen("summary");
  }
  function close(choice = false) {
    closingChoice = choice;
    if (choice) { try { sessionStorage.removeItem(DISMISSED); } catch { /* Optional resources remain gated. */ } }
    else dismiss();
    dialog.close();
  }
  function save(purposes) {
    try {
      const savedAt = Date.now();
      localStorage.setItem(KEY, JSON.stringify({version: 1, savedAt, expiresAt: savedAt + VALIDITY, scopes, purposes}));
      // The old opt-out contained no explicit opt-in. Never migrate its absence into consent.
      localStorage.removeItem("pd_metrics_optout");
      sessionStorage.removeItem(FAILED);
      failed = false;
    } catch {
      failed = true;
      try { localStorage.removeItem(KEY); } catch { /* Fail closed even if an old grant cannot be removed. */ }
      try { sessionStorage.setItem(FAILED, "1"); } catch { /* The next load probes storage again. */ }
    }
    refresh(); close(true);
  }
  window.pdPrivacy = Object.freeze({allowed, snapshot, recordProject: path => record("project", path), open});
  document.addEventListener("click", event => {
    const trigger = event.target.closest("[data-privacy-open]");
    if (trigger) { event.preventDefault(); open(trigger); }
  });
  dialog.querySelector("[data-privacy-close]").addEventListener("click", () => close());
  dialog.querySelector(".privacy-policy").addEventListener("click", () => close());
  dialog.addEventListener("cancel", event => { event.preventDefault(); close(); });
  dialog.addEventListener("close", () => { if (!closingChoice) dismiss(); closingChoice = false; if (origin?.isConnected && origin !== document.body) origin.focus({preventScroll: true}); });
  dialog.querySelector("[data-privacy-customize]").addEventListener("click", () => screen("preferences"));
  dialog.querySelector("[data-privacy-back]").addEventListener("click", () => screen("summary"));
  dialog.querySelector("[data-privacy-accept]").addEventListener("click", () => save({statistics: true, navigationAnalysis: Boolean(config.clarityProjectId), contactContext: true}));
  dialog.querySelector("[data-privacy-reject]").addEventListener("click", () => save(denied()));
  dialog.querySelector("[data-privacy-save]").addEventListener("click", () => save({
    statistics: dialog.querySelector('[name="statistics"]').checked,
    navigationAnalysis: dialog.querySelector('[name="navigationAnalysis"]')?.checked === true,
    contactContext: dialog.querySelector('[name="contactContext"]').checked
  }));
  dialog.addEventListener("keydown", event => {
    if (event.key !== "Tab") return;
    const controls = [...dialog.querySelectorAll('a[href],button:not(:disabled),input:not(:disabled),summary')].filter(el => el.getClientRects().length);
    const first = controls[0], last = controls.at(-1), active = document.activeElement;
    if (event.shiftKey && (active === first || !controls.includes(active))) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && (active === last || !controls.includes(active))) { event.preventDefault(); first.focus(); }
  });
  window.addEventListener("storage", event => {
    if (event.key === KEY || event.key === null) {
      refresh();
      // Never overwrite an open, unsaved draft with another tab's choices.
    }
  });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") refresh(); });
  window.addEventListener("pageshow", refresh);
  refresh();
  if (allowed("contactContext")) record("page", page);
  // Fragment navigation may move focus after deferred scripts. Open after that navigation.
  const autoOpen = () => { if (!validChoice() && !dismissed) open(); };
  if (document.readyState === "complete") autoOpen();
  else window.addEventListener("load", autoOpen, {once: true});
})();
