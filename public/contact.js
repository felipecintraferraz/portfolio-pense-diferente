"use strict";
(() => {
  const form = document.getElementById("brief-form");
  if (!form || window.pdContact) return;
  const copy = window.pdContactContent;
  const messages = copy.messages;
  const interest = document.getElementById("interesse");
  const briefStatus = document.getElementById("brief-status");
  const briefSubmit = document.getElementById("brief-submit");
  const securityBlock = document.getElementById("contact-security");
  const securityStatus = document.getElementById("security-status");
  const securityRetry = document.getElementById("security-retry");
  let sending = false;
  let contactToken = "";
  let requestId = "";
  let lastPayload = "";
  let contactReady = false;
  let securityRequired = false;
  let securityToken = "";
  let securityWidget = null;
  let securityScript = null;

  function selectInterest(value) {
    if (!Array.from(interest.options).some(option => option.value === value)) return false;
    interest.value = value;
    return true;
  }
  window.pdContact = Object.freeze({ selectInterest });
  const requestedService = new URLSearchParams(location.search).get("servico");
  if (requestedService) selectInterest(requestedService);
  document.addEventListener("click", event => {
    const trigger = event.target.closest("[data-interest]");
    if (trigger) selectInterest(trigger.dataset.interest);
  });

  function updateSubmit() {
    briefSubmit.disabled = sending || !contactReady || (securityRequired && !securityToken);
    briefSubmit.textContent = sending ? messages.submit.sending : copy.form.submitLabel;
    if (!sending) {
      const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      icon.setAttribute("aria-hidden", "true");
      use.setAttribute("href", "#i-up");
      icon.append(use);
      briefSubmit.append(document.createTextNode(" "), icon);
    }
  }

  function securityNotice(message, failed = false) {
    securityStatus.textContent = message;
    securityStatus.dataset.state = failed ? "error" : "pending";
    securityRetry.hidden = !failed;
  }

  function loadSecurityScript() {
    if (window.turnstile) return Promise.resolve(window.turnstile);
    if (securityScript) return securityScript;
    securityScript = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      const timer = setTimeout(() => { script.remove(); reject(new Error("security_timeout")); }, 15000);
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.onload = () => {
        clearTimeout(timer);
        if (window.turnstile) resolve(window.turnstile);
        else reject(new Error("security_unavailable"));
      };
      script.onerror = () => { clearTimeout(timer); script.remove(); reject(new Error("security_unavailable")); };
      document.head.append(script);
    }).catch(error => { securityScript = null; throw error; });
    return securityScript;
  }

  async function prepareContact() {
    contactReady = false;
    securityToken = "";
    updateSubmit();
    try {
      const response = await fetch(form.action, { headers: { Accept: "application/json" }, credentials: "same-origin", cache: "no-store" });
      const data = await response.json();
      if (!response.ok || !data.token) throw new Error("contact_unavailable");
      contactToken = data.token;
      contactReady = true;
      securityRequired = data.turnstile?.enabled === true;
      securityBlock.hidden = !securityRequired;
      document.getElementById("form-note").textContent = messages.submit.ready;
      if (securityRequired) {
        securityNotice(messages.security.preparing);
        const api = await loadSecurityScript();
        if (securityWidget !== null) api.remove(securityWidget);
        securityWidget = api.render("#turnstile-widget", {
          sitekey: data.turnstile.siteKey,
          action: data.turnstile.action,
          theme: "dark",
          size: "compact",
          language: "pt-br",
          "response-field": false,
          callback: token => {
            securityToken = token;
            securityNotice(messages.security.complete);
            updateSubmit();
          },
          "expired-callback": () => {
            securityToken = "";
            securityNotice(messages.security.expired, true);
            updateSubmit();
          },
          "error-callback": () => {
            securityToken = "";
            securityNotice(messages.security.failure, true);
            updateSubmit();
            return true;
          },
          "timeout-callback": () => {
            securityToken = "";
            securityNotice(messages.security.timeout, true);
            updateSubmit();
          },
        });
      }
      updateSubmit();
    } catch {
      if (contactReady && securityRequired) securityNotice(messages.security.unavailable, true);
      else {
        contactReady = false;
        document.getElementById("form-note").textContent = messages.submit.unavailable;
        securityBlock.hidden = false;
        securityNotice(messages.security.retryPreparation, true);
      }
      updateSubmit();
    }
  }
  securityRetry.addEventListener("click", () => { if (!sending) prepareContact(); });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (sending || !form.reportValidity() || !contactToken || !contactReady) return;
    if (securityRequired && !securityToken) {
      securityNotice(messages.security.required, true);
      updateSubmit();
      return;
    }
    const fields = Object.fromEntries(new FormData(form));
    delete fields["cf-turnstile-response"];
    for (const key of Object.keys(fields)) fields[key] = fields[key].trim();
    if (fields.nome.length < 2 || fields.mensagem.length < 10) {
      briefStatus.textContent = messages.validation.minimum;
      briefStatus.dataset.state = "error";
      briefStatus.focus();
      return;
    }
    if (fields.telefone && !/^[+()\d\s.\-]{7,30}$/.test(fields.telefone)) {
      document.getElementById("telefone").setCustomValidity(messages.validation.phone);
      form.reportValidity();
      return;
    }
    // Challenge renewal keeps the same commercial request ID for retrying a payload.
    const payload = JSON.stringify(fields);
    if (payload !== lastPayload) {
      requestId = crypto.randomUUID();
      lastPayload = payload;
    }
    sending = true;
    updateSubmit();
    briefStatus.textContent = messages.submit.processing;
    briefStatus.dataset.state = "pending";
    const abort = new AbortController();
    const timeout = setTimeout(() => abort.abort(), 45000);
    try {
      const context = window.pdPrivacy?.snapshot?.();
      const response = await fetch(form.action, {
        method: "POST", credentials: "same-origin", signal: abort.signal,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "X-CSRF-Token": contactToken,
          "X-Request-ID": requestId,
          ...(window.pdMetricsAllowed?.() ? { "X-PD-Metrics": "1" } : {}),
        },
        body: JSON.stringify({ ...fields, ...(context ? { contextConsent: true, context } : {}), ...(securityRequired ? { turnstileToken: securityToken } : {}) }),
      });
      const data = await response.json();
      if (!response.ok || data.ok !== true) throw new Error(data.message || messages.submit.failure);
      briefStatus.textContent = data.message;
      briefStatus.dataset.state = "success";
      form.reset();
      lastPayload = "";
      requestId = "";
    } catch (error) {
      if (error.name === "AbortError") briefStatus.textContent = messages.submit.timeout;
      else briefStatus.textContent = error instanceof TypeError ? messages.submit.connection : error.message;
      briefStatus.dataset.state = "error";
    } finally {
      clearTimeout(timeout);
      sending = false;
      if (securityRequired) {
        securityToken = "";
        securityNotice(messages.security.renewing);
        try { window.turnstile.reset(securityWidget); }
        catch { securityNotice(messages.security.retry, true); }
      }
      updateSubmit();
      briefStatus.focus({ preventScroll: true });
    }
  });
  document.getElementById("telefone").addEventListener("input", event => event.target.setCustomValidity(""));
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        prepareContact();
      }
    }, { rootMargin: "400px" });
    observer.observe(form);
  } else prepareContact();
})();
