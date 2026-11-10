"use strict";

const grid = document.getElementById("project-grid");
const count = document.getElementById("project-count");
const showMore = document.getElementById("show-more");
const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
const caseDialog = document.getElementById("case-dialog");
const icon = (name) => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
const firstPageSize = 4;
for (const control of document.querySelectorAll("[data-home-controls]")) control.hidden = false;

let currentFilter = "todos";
let expanded = false;
let lastCaseTrigger = null;

// The portfolio is editorial content from projetos.js. Visitor input is handled
// separately and never inserted into HTML.
function coverMarkup(project, lazy = true) {
  const number = String(getVisibleProjects().indexOf(project) + 1).padStart(2, "0");
  const { cover } = project;
  const imageSizes = {linave:[600,900],nagomi:[791,288],autokar:[960,540],magnatas:[640,640],dpv:[576,900],nautubone:[379,900],varixly:[800,800]};
  const size = imageSizes[project.id] || [800,800];
  if (project.private) {
    return `<span class="project-visual technical-visual visual-${project.id}">
      <span class="visual-index" aria-hidden="true">PD / ${number}</span>
      <span class="technical-copy"><span class="mock-kicker">${cover.kicker}</span><span class="mock-title">${cover.line}</span><span class="mock-caption">${cover.caption}</span></span>
      ${cover.image ? `<img class="technical-image" src="${cover.image}" alt="${cover.alt}" width="${project.id === "garimpbot" ? 246 : 445}" height="${project.id === "garimpbot" ? 480 : 466}" loading="lazy" decoding="async">` : `<span class="technical-diagram" aria-hidden="true">${project.flow.map((step, i) => `<span><small>0${i + 1}</small>${step}</span>`).join("")}</span>`}
    </span>`;
  }

  return `<span class="project-visual visual-${project.id}">
    <span class="visual-index" aria-hidden="true">PD / ${number}</span>
    <span class="visual-mock">
      <span class="mock-top" aria-hidden="true">
        <span class="mock-dots"><i></i><i></i><i></i></span>
        <span class="mock-domain">${project.domain}</span>
      </span>
      <span class="mock-body">
        <span class="mock-copy" aria-hidden="true">
          <span class="mock-kicker">${cover.kicker}</span>
          <span class="mock-title">${cover.line}</span>
          <span class="mock-caption">${cover.caption}</span>
        </span>
        <img class="mock-image" src="${cover.image}" alt="${cover.alt}" width="${size[0]}" height="${size[1]}" ${lazy ? 'loading="lazy"' : ""} decoding="async">
      </span>
    </span>
  </span>`;
}

function syncProjectVisibility() {
  for (const element of document.querySelectorAll("[data-project-feature]")) {
    element.hidden = !isProjectVisible(projectData.find(project => project.id === element.dataset.projectFeature));
  }
  const hasFeaturedProjects = Array.from(document.querySelectorAll("[data-project-feature]")).some(element => !element.hidden);
  document.getElementById("automacoes").hidden = !hasFeaturedProjects;
  for (const link of document.querySelectorAll('.site-nav a[href="#automacoes"]')) link.hidden = !hasFeaturedProjects;
  if (caseDialog.open && !isProjectVisible(projectData.find(project => project.id === caseDialog.dataset.project))) caseDialog.close();
}

function renderProjects(animate = false) {
  const visibleProjects = getVisibleProjects();
  const matching = currentFilter === "todos"
    ? visibleProjects
    : visibleProjects.filter((project) => (project.categories || [project.category]).includes(currentFilter));
  const shown = currentFilter === "todos" && !expanded ? matching.slice(0, firstPageSize) : matching;

  grid.innerHTML = shown.map((project, index) => `
    <article class="project-card${animate ? " enter" : ""}" ${animate ? `style="animation-delay:${Math.min(index, 5) * 35}ms"` : ""}>
      <a class="card-hit" href="${project.casePath || '/projetos/'}" data-project="${project.id}" aria-haspopup="dialog">
        <span aria-hidden="true">${coverMarkup(project)}</span>
        <span class="card-copy">
          <span><span class="eyebrow">${project.sector}</span><span class="card-title">${project.title}</span><span class="card-summary">${project.summary}</span>${project.maturity ? `<span class="card-maturity">${project.maturity}</span>` : ""}</span>
          <span class="card-arrow">${icon("up")}</span>
        </span>
      </a>
      <div class="card-links">${project.private ? '<span>Projeto particular · sem acesso público</span>' : `<a href="${project.url}" target="_blank" rel="noopener noreferrer" aria-label="Visitar site de ${project.title}, nova aba">Visitar site ${icon("up")}</a>`}</div>
    </article>`).join("");
  count.textContent = shown.length < matching.length
    ? `${shown.length} de ${matching.length} projetos`
    : `${matching.length} ${matching.length === 1 ? "projeto" : "projetos"}`;
  showMore.innerHTML = `Ver os ${matching.length} projetos ${icon("down")}`;
  showMore.hidden = currentFilter !== "todos" || expanded || matching.length <= firstPageSize;
  document.getElementById("project-empty").hidden = matching.length > 0;
  syncProjectVisibility();
  for (const button of filterButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === currentFilter));
  }
}

renderProjects();

for (const button of filterButtons) {
  button.addEventListener("click", () => {
    if (button.dataset.filter === currentFilter) return;
    currentFilter = button.dataset.filter;
    renderProjects(true);
  });
}

showMore.addEventListener("click", () => {
  expanded = true;
  renderProjects();
  const newCard = grid.querySelectorAll(".card-hit")[firstPageSize];
  newCard?.focus({ preventScroll: true });
  newCard?.scrollIntoView({ block: "nearest" });
});

document.addEventListener("click", (event) => {
  // The dialog also stores data-project. Its own clicks must never reopen it
  // after the close button or backdrop has handled the same event.
  if (caseDialog.contains(event.target)) return;
  const trigger = event.target.closest("button[data-project], a[data-project]");
  if (!trigger || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (trigger.tagName === "A") event.preventDefault();
  const project = projectData.find(({ id }) => id === trigger.dataset.project);
  if (!isProjectVisible(project)) return;
  caseDialog.dataset.project = project.id;
  lastCaseTrigger = trigger;

  document.getElementById("case-cover").innerHTML = coverMarkup(project, false);
  document.getElementById("case-sector").textContent = project.sector;
  document.getElementById("case-title").textContent = project.title;
  document.getElementById("case-intro").textContent = project.summary;
  document.getElementById("case-objective").textContent = project.objective;
  window.pdPrivacy?.recordProject(project.casePath);
  document.getElementById("case-approach").textContent = project.approach;
  document.getElementById("case-domain").textContent = project.maturity || project.domain;
  const conversation = document.getElementById("case-conversation");
  conversation.hidden = !project.cta;
  document.getElementById("case-closing").textContent = project.closing || "";
  document.getElementById("case-contact").textContent = project.cta || "";
  document.getElementById("case-contact").dataset.interest = project.interest || "";
  const caseUrl = document.getElementById("case-url");
  caseUrl.hidden = Boolean(project.private);
  document.getElementById("case-private").hidden = !project.private;
  if (project.url) caseUrl.href = project.url;
  else caseUrl.removeAttribute("href");
  document.getElementById("case-extra").innerHTML = (project.details || []).map(([title, text]) => `<section class="case-explanation"><h3>${title}</h3><p>${text}</p></section>`).join("") + (project.gallery ? `<div class="evidence-gallery case-gallery">${project.gallery.map(img => `<figure><button type="button" class="evidence-button" data-image="${img.src}" aria-label="Ampliar captura ↗ — ${img.alt}" aria-haspopup="dialog"><img src="${img.src}" width="${img.width}" height="${img.height}" alt="${img.alt}" loading="lazy" decoding="async"><span>Ampliar captura ↗</span></button><figcaption>${img.caption}</figcaption></figure>`).join("")}</div>` : "");
  if (project.relatedLink) {
    const link = document.createElement("a");
    link.href = project.relatedLink.url;
    link.textContent = project.relatedLink.label;
    link.className = "text-link light";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", `${project.relatedLink.label}, nova aba`);
    document.getElementById("case-extra").append(link);
  }
  document.getElementById("case-url").setAttribute("aria-label", `Visitar site de ${project.title}, nova aba`);
  let fullCase = document.getElementById("case-full-page");
  if (!fullCase) { fullCase = document.createElement("a"); fullCase.id = "case-full-page"; fullCase.className = "text-link"; document.querySelector(".case-footer").prepend(fullCase); }
  fullCase.href = project.casePath || "/projetos/";
  fullCase.textContent = "Ler o case completo →";
  caseDialog.showModal();
  caseDialog.scrollTop = 0;
});

caseDialog.querySelector(".case-close").addEventListener("click", () => caseDialog.close());
caseDialog.addEventListener("click", (event) => {
  if (event.target === caseDialog) caseDialog.close();
});
let caseContactRequested = false;
document.getElementById("case-contact").addEventListener("click", (event) => {
  event.preventDefault();
  document.getElementById("interesse").value = event.currentTarget.dataset.interest;
  caseContactRequested = true;
  caseDialog.close();
  window.location.hash = "contato";
  document.getElementById("contato").scrollIntoView();
  document.getElementById("nome").focus({ preventScroll: true });
});
caseDialog.addEventListener("close", () => {
  if (caseContactRequested) {
    caseContactRequested = false;
  } else {
    lastCaseTrigger?.focus({ preventScroll: true });
  }
});

const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.getElementById("menu");

function setMenu(open) {
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  menuToggle.querySelector("use").setAttribute("href", open ? "#i-close" : "#i-menu");
  siteNav.classList.toggle("is-open", open);
}

menuToggle.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") === "false"));
siteNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && siteNav.classList.contains("is-open") && !caseDialog.open) {
    setMenu(false);
    menuToggle.focus();
  }
});
document.addEventListener("click", (event) => {
  if (siteNav.classList.contains("is-open") && !event.target.closest(".header-inner")) setMenu(false);
});

const interest = document.getElementById("interesse");
const requestedService = new URLSearchParams(location.search).get("servico");
if (requestedService && Array.from(interest.options).some(option => option.value === requestedService)) interest.value = requestedService;

for (const link of document.querySelectorAll("[data-interest]")) {
  link.addEventListener("click", () => {
    interest.value = link.dataset.interest;
  });
}

for (const link of document.querySelectorAll("[data-explore]")) {
  link.addEventListener("click", () => {
    currentFilter = link.dataset.explore;
    renderProjects();
  });
}

const imageDialog = document.getElementById("image-dialog");
let lastImageTrigger = null;
document.addEventListener("click", (event) => {
  const trigger = event.target.closest("button[data-image]");
  if (!trigger) return;
  lastImageTrigger = trigger;
  const source = trigger.querySelector("img");
  const expandedImage = document.getElementById("image-expanded");
  expandedImage.src = trigger.dataset.image;
  expandedImage.alt = source.alt;
  document.getElementById("image-title").textContent = source.alt;
  imageDialog.showModal();
  imageDialog.scrollTop = 0;
});
imageDialog.querySelector(".image-close").addEventListener("click", () => imageDialog.close());
imageDialog.addEventListener("click", (event) => { if (event.target === imageDialog) imageDialog.close(); });
imageDialog.addEventListener("close", () => lastImageTrigger?.focus({preventScroll: true}));

const form = document.getElementById("brief-form");
const briefStatus = document.getElementById("brief-status");
const briefSubmit = document.getElementById("brief-submit");
let sending = false;
let contactToken = "";
let requestId = "";
let lastPayload = "";
let contactReady = false;
let securityRequired = false;
let securityToken = "";
let securityWidget = null;
let securityScript = null;
const securityBlock = document.getElementById("contact-security");
const securityStatus = document.getElementById("security-status");
const securityRetry = document.getElementById("security-retry");

function updateSubmit() {
  briefSubmit.disabled = sending || !contactReady || (securityRequired && !securityToken);
  briefSubmit.innerHTML = sending ? "Enviando…" : `Enviar solicitação ${icon("up")}`;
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
    const response = await fetch(form.action, {headers: {Accept: "application/json"}, credentials: "same-origin", cache: "no-store"});
    const data = await response.json();
    if (!response.ok || !data.token) throw new Error("contact_unavailable");
    contactToken = data.token;
    contactReady = true;
    securityRequired = data.turnstile?.enabled === true;
    securityBlock.hidden = !securityRequired;
    document.getElementById("form-note").textContent = "Sua solicitação será enviada ao e-mail institucional. Você verá a confirmação após a aceitação pelo serviço de e-mail.";
    if (securityRequired) {
      securityNotice("Preparando a verificação de segurança…");
      const api = await loadSecurityScript();
      if (securityWidget !== null) api.remove(securityWidget);
      securityWidget = api.render("#turnstile-widget", {
        sitekey: data.turnstile.siteKey, action: data.turnstile.action,
        theme: "dark", size: "compact", language: "pt-br", "response-field": false,
        callback: token => {
          securityToken = token;
          securityNotice("Verificação concluída. Você pode enviar sua solicitação.");
          updateSubmit();
        },
        "expired-callback": () => {
          securityToken = "";
          securityNotice("A verificação expirou. Conclua novamente para enviar.", true);
          updateSubmit();
        },
        "error-callback": () => {
          securityToken = "";
          securityNotice("Não foi possível verificar agora. Tente novamente ou use nosso e-mail.", true);
          updateSubmit();
          return true;
        },
        "timeout-callback": () => {
          securityToken = "";
          securityNotice("A verificação demorou. Tente novamente; seus dados continuam preenchidos.", true);
          updateSubmit();
        }
      });
    }
    updateSubmit();
  } catch {
    if (contactReady && securityRequired) {
      securityNotice("A verificação não carregou. Tente novamente ou escreva para nosso e-mail.", true);
    } else {
      contactReady = false;
      document.getElementById("form-note").textContent = "O envio pelo formulário está temporariamente indisponível. Fale conosco pelo e-mail exibido ao lado; seus dados continuam disponíveis.";
      securityBlock.hidden = false;
      securityNotice("Você pode tentar carregar o formulário novamente.", true);
    }
    updateSubmit();
  }
}
securityRetry.addEventListener("click", () => { if (!sending) prepareContact(); });

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (sending || !form.reportValidity() || !contactToken || !contactReady) return;
  if (securityRequired && !securityToken) {
    securityNotice("Conclua a verificação de segurança antes de enviar.", true);
    updateSubmit();
    return;
  }
  const fields = Object.fromEntries(new FormData(form));
  delete fields["cf-turnstile-response"];
  for (const key of Object.keys(fields)) fields[key] = fields[key].trim();
  if (fields.nome.length < 2 || fields.mensagem.length < 10) {
    briefStatus.textContent = "Informe seu nome e descreva o projeto com pelo menos 10 caracteres.";
    briefStatus.dataset.state = "error";
    briefStatus.focus();
    return;
  }
  if (fields.telefone && !/^[+()\d\s.\-]{7,30}$/.test(fields.telefone)) {
    document.getElementById("telefone").setCustomValidity("Informe um telefone válido ou deixe o campo vazio.");
    form.reportValidity();
    return;
  }
  // Challenge renewal never changes the commercial request's idempotency key.
  const payload = JSON.stringify(fields);
  if (payload !== lastPayload) {
    requestId = crypto.randomUUID();
    lastPayload = payload;
  }
  sending = true;
  updateSubmit();
  briefStatus.textContent = "Processando sua solicitação…";
  briefStatus.dataset.state = "pending";
  const abort = new AbortController();
  const timeout = setTimeout(() => abort.abort(), 45000);
  try {
    // Read the current preference immediately before sending; an open draft is not consent.
    const context = window.pdPrivacy?.snapshot();
    const response = await fetch(form.action, {
      method: "POST", credentials: "same-origin", signal: abort.signal,
      headers: {"Content-Type": "application/json", Accept: "application/json", "X-CSRF-Token": contactToken, "X-Request-ID": requestId, ...(window.pdMetricsAllowed?.() ? {"X-PD-Metrics":"1"} : {})},
      body: JSON.stringify({...fields, ...(context ? {contextConsent: true, context} : {}), ...(securityRequired ? {turnstileToken: securityToken} : {})})
    });
    const data = await response.json();
    if (!response.ok || data.ok !== true) throw new Error(data.message || "Não foi possível enviar agora. Tente novamente ou use nosso e-mail.");
    briefStatus.textContent = data.message;
    briefStatus.dataset.state = "success";
    form.reset();
    lastPayload = "";
    requestId = "";
  } catch (error) {
    briefStatus.textContent = error.name === "AbortError" ? "O serviço demorou a responder. Seus dados foram mantidos. Tente novamente; a mesma solicitação não será enviada duas vezes." : (error instanceof TypeError ? "Não foi possível conectar. Seus dados foram mantidos; tente novamente ou use nosso e-mail." : error.message);
    briefStatus.dataset.state = "error";
  } finally {
    clearTimeout(timeout);
    sending = false;
    if (securityRequired) {
      securityToken = "";
      securityNotice("Preparando uma nova verificação…");
      try { window.turnstile.reset(securityWidget); }
      catch { securityNotice("Tente a verificação novamente antes de reenviar.", true); }
    }
    updateSubmit();
    briefStatus.focus({preventScroll: true});
  }
});
document.getElementById("telefone").addEventListener("input", (event) => event.target.setCustomValidity(""));
if ("IntersectionObserver" in window) {
  const contactObserver = new IntersectionObserver((entries, observer) => {
    if (entries.some(entry => entry.isIntersecting)) {
      observer.disconnect();
      prepareContact();
    }
  }, {rootMargin: "400px"});
  contactObserver.observe(form);
} else prepareContact();

if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const reveal = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("enter");
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12 });
  for (const element of document.querySelectorAll(".section-intro,.service-grid,.about-grid,.contact-grid")) {
    reveal.observe(element);
  }
}

// Keep keyboard navigation inside the active dialog, including cases with one control.
for (const dialog of [caseDialog, imageDialog]) {
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const controls = Array.from(dialog.querySelectorAll('a[href],button:not([disabled]),summary,input,select,textarea,[tabindex="0"]')).filter(el => !el.hidden && el.getClientRects().length > 0);
    const first = controls[0];
    const last = controls.at(-1);
    if (!first) return;
    if (controls.length === 1 || (event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  });
}
