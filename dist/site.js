"use strict";

const grid = document.getElementById("project-grid");
const count = document.getElementById("project-count");
const showMore = document.getElementById("show-more");
const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
const caseDialog = document.getElementById("case-dialog");
const icon = (name) => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
const firstPageSize = 4;

let currentFilter = "todos";
let expanded = false;
let lastCaseTrigger = null;

// The portfolio is editorial content from projetos.js. Visitor input is handled
// separately and never inserted into HTML.
function coverMarkup(project, lazy = true) {
  const number = String(projectData.indexOf(project) + 1).padStart(2, "0");
  const { cover } = project;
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
        <img class="mock-image" src="${cover.image}" alt="${cover.alt}" ${lazy ? 'loading="lazy"' : ""} decoding="async">
      </span>
    </span>
  </span>`;
}

function renderProjects(animate = false) {
  const matching = currentFilter === "todos"
    ? projectData
    : projectData.filter((project) => (project.categories || [project.category]).includes(currentFilter));
  const shown = currentFilter === "todos" && !expanded ? matching.slice(0, firstPageSize) : matching;

  grid.innerHTML = shown.map((project, index) => `
    <article class="project-card${animate ? " enter" : ""}" ${animate ? `style="animation-delay:${Math.min(index, 5) * 35}ms"` : ""}>
      <button class="card-hit" type="button" data-project="${project.id}" aria-haspopup="dialog">
        <span aria-hidden="true">${coverMarkup(project)}</span>
        <span class="card-copy">
          <span><span class="eyebrow">${project.sector}</span><span class="card-title">${project.title}</span><span class="card-summary">${project.summary}</span>${project.maturity ? `<span class="card-maturity">${project.maturity}</span>` : ""}</span>
          <span class="card-arrow">${icon("up")}</span>
        </span>
      </button>
      <div class="card-links">${project.private ? '<span>Projeto particular · sem acesso público</span>' : `<a href="${project.url}" target="_blank" rel="noopener noreferrer" aria-label="Visitar site de ${project.title}, nova aba">Visitar site ${icon("up")}</a>`}</div>
    </article>`).join("");
  count.textContent = shown.length < matching.length
    ? `${shown.length} de ${matching.length} projetos`
    : `${matching.length} projetos`;
  showMore.innerHTML = `Ver os ${projectData.length} projetos ${icon("down")}`;
  showMore.hidden = currentFilter !== "todos" || expanded;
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
  const trigger = event.target.closest("button[data-project]");
  if (!trigger) return;
  const project = projectData.find(({ id }) => id === trigger.dataset.project);
  lastCaseTrigger = trigger;

  document.getElementById("case-cover").innerHTML = coverMarkup(project, false);
  document.getElementById("case-sector").textContent = project.sector;
  document.getElementById("case-title").textContent = project.title;
  document.getElementById("case-intro").textContent = project.summary;
  document.getElementById("case-objective").textContent = project.objective;
  document.getElementById("case-approach").textContent = project.approach;
  document.getElementById("case-domain").textContent = project.maturity || project.domain;
  const caseUrl = document.getElementById("case-url");
  caseUrl.hidden = Boolean(project.private);
  document.getElementById("case-private").hidden = !project.private;
  if (project.url) caseUrl.href = project.url;
  else caseUrl.removeAttribute("href");
  document.getElementById("case-extra").innerHTML = (project.details || []).map(([title, text]) => `<section class="case-explanation"><h3>${title}</h3><p>${text}</p></section>`).join("") + (project.gallery ? `<div class="evidence-gallery case-gallery">${project.gallery.map(img => `<figure><button type="button" class="evidence-button" data-image="${img.src}" aria-label="Ampliar captura ↗ — ${img.alt}" aria-haspopup="dialog"><img src="${img.src}" width="${img.width}" height="${img.height}" alt="${img.alt}" loading="lazy" decoding="async"><span>Ampliar captura ↗</span></button><figcaption>${img.caption}</figcaption></figure>`).join("")}</div>` : "");
  document.getElementById("case-url").setAttribute("aria-label", `Visitar site de ${project.title}, nova aba`);
  caseDialog.showModal();
  caseDialog.scrollTop = 0;
});

caseDialog.querySelector(".case-close").addEventListener("click", () => caseDialog.close());
caseDialog.addEventListener("click", (event) => {
  if (event.target === caseDialog) caseDialog.close();
});
caseDialog.addEventListener("close", () => lastCaseTrigger?.focus({ preventScroll: true }));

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

async function prepareContact() {
  briefSubmit.disabled = true;
  try {
    const response = await fetch(form.action, {headers: {Accept: "application/json"}, credentials: "same-origin", cache: "no-store"});
    const data = await response.json();
    if (!response.ok || !data.token) throw new Error(data.message || "Formulário indisponível no momento.");
    contactToken = data.token;
    briefSubmit.disabled = false;
    document.getElementById("form-note").textContent = "Sua solicitação será enviada ao e-mail institucional. Você verá a confirmação após a aceitação pelo serviço de e-mail.";
  } catch {
    // The institutional mail link remains available even without SMTP configured.
    document.getElementById("form-note").textContent = "O envio pelo formulário está temporariamente indisponível. Fale conosco pelo e-mail exibido ao lado; os campos continuam disponíveis para preparar sua solicitação.";
    briefSubmit.textContent = "Envio indisponível no momento";
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (sending || !form.reportValidity() || !contactToken) return;
  const fields = Object.fromEntries(new FormData(form));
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
  const payload = JSON.stringify(fields);
  if (payload !== lastPayload) {
    requestId = crypto.randomUUID();
    lastPayload = payload;
  }
  sending = true;
  briefSubmit.disabled = true;
  briefSubmit.textContent = "Enviando…";
  briefStatus.textContent = "Processando sua solicitação…";
  briefStatus.dataset.state = "pending";
  const abort = new AbortController();
  const timeout = setTimeout(() => abort.abort(), 45000);
  try {
    const response = await fetch(form.action, {
      method: "POST", credentials: "same-origin", signal: abort.signal,
      headers: {"Content-Type": "application/json", Accept: "application/json", "X-CSRF-Token": contactToken, "X-Request-ID": requestId},
      body: payload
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
    briefSubmit.disabled = false;
    briefSubmit.innerHTML = `Enviar solicitação ${icon("up")}`;
    briefStatus.focus({preventScroll: true});
  }
});
document.getElementById("telefone").addEventListener("input", (event) => event.target.setCustomValidity(""));
// Initialize only when the form approaches the viewport, without an early session cookie.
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
