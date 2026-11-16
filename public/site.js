"use strict";

const grid = document.getElementById("project-grid");
const count = document.getElementById("project-count");
const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
const caseDialog = document.getElementById("case-dialog");
const icon = (name) => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
const escapeMarkup = (value) => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
const projectAsset = (source) => source.startsWith('assets/') ? `/${source}` : source;
for (const control of document.querySelectorAll("[data-home-controls]")) control.hidden = false;

let currentFilter = "todos";
let lastCaseTrigger = null;

function evolutionMarkup(steps) {
  if (!steps?.length) return "";
  return `<section class="case-explanation project-evolution"><h3>Antes e depois</h3><ol class="project-evolution-list" role="list">${steps.map((step, index) => `<li class="project-evolution-step">
    <div class="project-evolution-heading"><span class="project-evolution-number" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span><div><p class="project-evolution-status">${escapeMarkup(step.status)}</p><h4>${escapeMarkup(step.title)}</h4></div></div>
    <p class="project-evolution-description">${escapeMarkup(step.description)}</p>
    ${step.image ? `<figure><button type="button" class="evidence-button" data-image="${escapeMarkup(projectAsset(step.image.src))}" aria-label="Ampliar captura: ${escapeMarkup(step.image.alt)}" aria-haspopup="dialog"><img src="${escapeMarkup(projectAsset(step.image.src))}" width="${step.image.width}" height="${step.image.height}" alt="${escapeMarkup(step.image.alt)}" loading="lazy" decoding="async"><span>Ampliar captura ↗</span></button><figcaption>${escapeMarkup(step.image.caption)}</figcaption></figure>` : ""}
    ${step.link ? `<a class="text-link" href="${escapeMarkup(step.link.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeMarkup(step.link.label)}, nova aba">${escapeMarkup(step.link.label)} ${icon("up")}</a>` : ""}
  </li>`).join("")}</ol></section>`;
}

// Dialog content comes from the local editorial project catalog.
function coverMarkup(project, lazy = true) {
  const number = String(getVisibleProjects().indexOf(project) + 1).padStart(2, "0");
  const { cover } = project;
  const imageSizes = {linave:[600,900],nagomi:[791,288],autokar:[960,540],magnatas:[640,640],dpv:[576,900],nautubone:[379,900],varixly:[800,800],"fundacao-rmj":[900,705],"centro-educacional-rmj":[640,461]};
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

const cards = Array.from(grid.querySelectorAll('.project-card'));

function renderProjects() {
  for (const card of cards) {
    card.hidden = currentFilter !== 'todos' && !card.dataset.categories.split(' ').includes(currentFilter);
  }
  const matching = cards.filter(card => !card.hidden).length;
  count.textContent = `${matching} ${matching === 1 ? 'projeto' : 'projetos'}`;
  document.getElementById('project-empty').hidden = matching > 0;
  for (const button of filterButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === currentFilter));
  }
}

renderProjects();

for (const button of filterButtons) {
  button.addEventListener("click", () => {
    if (button.dataset.filter === currentFilter) return;
    currentFilter = button.dataset.filter;
    renderProjects();
  });
}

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
  document.getElementById("case-approach").textContent = project.approach;
  document.getElementById("case-approach").previousElementSibling.textContent = project.solutionTitle || "A abordagem";
  document.getElementById("case-domain").textContent = project.maturity || project.domain;
  const caseUrl = document.getElementById("case-url");
  caseUrl.hidden = Boolean(project.private) || !project.url;
  document.getElementById("case-private").hidden = !project.private;
  if (project.url) caseUrl.href = project.url;
  else caseUrl.removeAttribute("href");
  document.getElementById("case-extra").innerHTML = evolutionMarkup(project.evolution) + (project.details || []).map(([title, text]) => `<section class="case-explanation"><h3>${title}</h3><p>${text}</p></section>`).join("") + (project.gallery ? `<div class="evidence-gallery case-gallery">${project.gallery.map(img => `<figure><button type="button" class="evidence-button" data-image="${img.src}" aria-label="Ampliar captura ↗ — ${img.alt}" aria-haspopup="dialog"><img src="${img.src}" width="${img.width}" height="${img.height}" alt="${img.alt}" loading="lazy" decoding="async"><span>Ampliar captura ↗</span></button><figcaption>${img.caption}</figcaption></figure>`).join("")}</div>` : "");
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
  caseUrl.innerHTML = `${escapeMarkup(project.siteLinkLabel || "Visitar site")} ${icon("up")}`;
  caseUrl.setAttribute("aria-label", `${project.siteLinkLabel || `Visitar site de ${project.title}`}, nova aba`);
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

if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const reveal = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("enter");
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12 });
  for (const element of document.querySelectorAll(".section-intro,.service-grid")) {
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
