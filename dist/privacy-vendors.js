"use strict";
// Loaded locally on every page; remote tags are requested only after a compatible grant.
(() => {
  if (window.pdPrivacyVendors) return;
  const config = window.pdPrivacyConfig || {};
  const ga = /^G-[A-Z0-9]{6,20}$/.test(config.googleAnalyticsId) ? config.googleAnalyticsId : "";
  const clarity = /^[a-z0-9]{6,20}$/.test(config.clarityProjectId) ? config.clarityProjectId : "";
  let current = {statistics: false, navigationAnalysis: false};
  let googleTag, clarityTag, googleConfigured = false, googleReady = false, clarityReady = false, clarityStopped = false;
  const adsDenied = {ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied"};
  if (ga) window["ga-disable-" + ga] = true;
  function tag(src, onload) {
    const script = document.createElement("script");
    script.async = true; script.src = src; script.referrerPolicy = "no-referrer";
    if (onload) script.addEventListener("load", onload);
    document.head.append(script);
    return script;
  }
  function eraseCookies(pattern) {
    const domains = location.hostname.split(".");
    for (const pair of document.cookie.split(";")) {
      const name = pair.split("=")[0].trim();
      if (!pattern.test(name)) continue;
      const expired = name + "=; Max-Age=0; path=/; SameSite=Lax";
      document.cookie = expired;
      for (let i = 0; i < domains.length - 1; i++) document.cookie = expired + "; domain=." + domains.slice(i).join(".");
    }
  }
  function googleConsent(granted) {
    if (!ga) return;
    window["ga-disable-" + ga] = !granted;
    if (!granted && !googleTag) { eraseCookies(/^_ga(?:_|$)/); return; }
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    if (!granted && !googleReady) {
      // A slow tag must not replay queued measurements after withdrawal/reconsent.
      for (let i = window.dataLayer.length - 1; i >= 0; i--) if (window.dataLayer[i]?.[0] === "event") window.dataLayer.splice(i, 1);
    }
    if (!googleTag && granted) {
      window.gtag("consent", "default", {...adsDenied, analytics_storage: "denied"});
      window.gtag("set", "ads_data_redaction", true);
      window.gtag("js", new Date());
    }
    // ga-disable is set BEFORE updating Consent Mode, blocking cookieless collection too.
    window.gtag("consent", "update", {...adsDenied, analytics_storage: granted ? "granted" : "denied"});
    if (granted && !googleConfigured) {
      googleConfigured = true;
      window.gtag("config", ga, {
        send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
        cookie_expires: 180 * 86400, cookie_update: false,
        page_location: document.querySelector('link[rel="canonical"]')?.href || location.origin + "/",
        page_referrer: "", ignore_referrer: true
      });
    }
    if (granted && !googleTag) googleTag = tag("https://www.googletagmanager.com/gtag/js?id=" + ga, () => { googleReady = true; });
    if (!granted) eraseCookies(/^_ga(?:_|$)/);
  }
  const clarityConsent = granted => ({analytics_Storage: granted ? "granted" : "denied", ad_Storage: "denied"});
  function stopClarity() {
    if (!clarityTag) { eraseCookies(/^_cl(?:ck|sk)$/); return; }
    if (Array.isArray(window.clarity?.q)) window.clarity.q = window.clarity.q.filter(args => args[0] === "start");
    // Stop FIRST: an active ConsentV2 denial schedules an internal cookieless restart.
    // stop removes observers/timers and replaces the vendor API with an inactive queue.
    // The denied state remains queued; no restart is requested until a new explicit grant.
    // A final upload may contain only data gathered BEFORE this synchronous stop.
    window.clarity?.("stop");
    window.clarity?.("consentv2", clarityConsent(false));
    clarityStopped = true;
    eraseCookies(/^_cl(?:ck|sk)$/);
  }
  function navigationConsent(granted) {
    if (!clarity) return;
    if (!granted) { stopClarity(); return; }
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    if (!clarityTag) {
      window.clarity("consentv2", clarityConsent(true));
      clarityTag = tag("https://www.clarity.ms/tag/" + clarity, () => {
        clarityReady = true;
        if (!window.pdPrivacy?.allowed("navigationAnalysis")) stopClarity();
      });
    } else {
      if (Array.isArray(window.clarity.q)) window.clarity.q = window.clarity.q.filter(args => args[0] === "start");
      if (clarityStopped && clarityReady) window.clarity("start");
      window.clarity("consentv2", clarityConsent(true));
    }
    clarityStopped = false;
  }
  function sync(next) {
    const before = current; current = next;
    if (before.statistics !== next.statistics) googleConsent(next.statistics);
    if (before.navigationAnalysis !== next.navigationAnalysis) navigationConsent(next.navigationAnalysis);
  }
  function statistic(name, target) {
    if (!ga || !current.statistics || !window.pdPrivacy?.allowed("statistics") || typeof window.gtag !== "function") return;
    window.gtag("event", name, {
      ...(target ? {internal_target: target} : {}),
      page_location: document.querySelector('link[rel="canonical"]')?.href || location.origin + "/",
      page_referrer: "", send_to: ga
    });
  }
  window.pdPrivacyVendors = Object.freeze({sync, statistic});
  googleConsent(false); stopClarity();
})();
