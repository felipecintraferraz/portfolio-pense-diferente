"use strict";

const copy = window.pdInterfaceContent;
const media = window.pdMediaContent;
const formatCopy = (template, values) => template.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));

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
  return `<section class="case-explanation project-evolution"><h3>${escapeMarkup(copy.projects.evolutionTitle)}</h3><ol class="project-evolution-list" role="list">${steps.map((step, index) => `<li class="project-evolution-step">
    <div class="project-evolution-heading"><span class="project-evolution-number" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span><div><p class="project-evolution-status">${escapeMarkup(step.status)}</p><h4>${escapeMarkup(step.title)}</h4></div></div>
    <p class="project-evolution-description">${escapeMarkup(step.description)}</p>
    ${step.image ? `<figure><button type="button" class="evidence-button" data-image="${escapeMarkup(projectAsset(step.image.src))}" aria-label="${escapeMarkup(formatCopy(copy.common.image.enlargeLabel, { alt: step.image.alt }))}" aria-haspopup="dialog"><img src="${escapeMarkup(projectAsset(step.image.src))}" width="${step.image.width}" height="${step.image.height}" alt="${escapeMarkup(step.image.alt)}" loading="lazy" decoding="async"><span>${escapeMarkup(copy.common.image.enlarge)}</span></button><figcaption>${escapeMarkup(step.image.caption)}</figcaption></figure>` : ""}
    ${step.link ? `<a class="text-link" href="${escapeMarkup(step.link.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeMarkup(formatCopy(copy.common.newTab, { label: step.link.label }))}">${escapeMarkup(step.link.label)} ${icon("up")}</a>` : ""}
  </li>`).join("")}</ol></section>`;
}

// Dialog content comes from the local editorial project catalog.
function coverMarkup(project, lazy = true) {
  const number = String(getVisibleProjects().indexOf(project) + 1).padStart(2, "0");
  const { cover } = project;
  const size = cover.image ? media.imageSizes[cover.image.split('/').at(-1)] : null;
  if (project.private) {
    return `<span class="project-visual technical-visual visual-${escapeMarkup(project.id)}">
      <span class="visual-index" aria-hidden="true">${escapeMarkup(formatCopy(copy.projects.coverIndex, { number }))}</span>
      <span class="technical-copy"><span class="mock-kicker">${escapeMarkup(cover.kicker)}</span><span class="mock-title">${escapeMarkup(cover.line)}</span><span class="mock-caption">${escapeMarkup(cover.caption)}</span></span>
      ${cover.image ? `<img class="technical-image" src="${escapeMarkup(projectAsset(cover.image))}" alt="${escapeMarkup(cover.alt)}" width="${size[0]}" height="${size[1]}" loading="lazy" decoding="async">` : `<span class="technical-diagram" aria-hidden="true">${project.flow.map((step, i) => `<span><small>0${i + 1}</small>${escapeMarkup(step)}</span>`).join("")}</span>`}
    </span>`;
  }

  return `<span class="project-visual visual-${escapeMarkup(project.id)}">
    <span class="visual-index" aria-hidden="true">${escapeMarkup(formatCopy(copy.projects.coverIndex, { number }))}</span>
    <span class="visual-mock">
      <span class="mock-top" aria-hidden="true">
        <span class="mock-dots"><i></i><i></i><i></i></span>
        <span class="mock-domain">${escapeMarkup(project.domain)}</span>
      </span>
      <span class="mock-body">
        <span class="mock-copy" aria-hidden="true">
          <span class="mock-kicker">${escapeMarkup(cover.kicker)}</span>
          <span class="mock-title">${escapeMarkup(cover.line)}</span>
          <span class="mock-caption">${escapeMarkup(cover.caption)}</span>
        </span>
        <img class="mock-image" src="${escapeMarkup(cover.image)}" alt="${escapeMarkup(cover.alt)}" width="${size[0]}" height="${size[1]}" ${lazy ? 'loading="lazy"' : ""} decoding="async">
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
  count.textContent = formatCopy(matching === 1 ? copy.common.projectCount.one : copy.common.projectCount.other, { count: matching });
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
  window.pdPrivacy?.recordProject?.(project.casePath);
  document.getElementById("case-approach").textContent = project.approach;
  document.getElementById("case-approach").previousElementSibling.textContent = project.solutionTitle || copy.projects.approachTitle;
  document.getElementById("case-domain").textContent = project.maturity || project.domain;
  document.getElementById("case-conversation").hidden = !project.cta;
  document.getElementById("case-closing").textContent = project.closing || "";
  document.getElementById("case-contact").textContent = project.cta || "";
  document.getElementById("case-contact").dataset.interest = project.interest || "";
  const caseUrl = document.getElementById("case-url");
  caseUrl.hidden = Boolean(project.private) || !project.url;
  document.getElementById("case-private").hidden = !project.private;
  if (project.url) caseUrl.href = project.url;
  else caseUrl.removeAttribute("href");
  document.getElementById("case-extra").innerHTML = evolutionMarkup(project.evolution) + (project.details || []).map(([title, text]) => `<section class="case-explanation"><h3>${escapeMarkup(title)}</h3><p>${escapeMarkup(text)}</p></section>`).join("") + (project.gallery ? `<div class="evidence-gallery case-gallery">${project.gallery.map(img => `<figure><button type="button" class="evidence-button" data-image="${escapeMarkup(img.src)}" aria-label="${escapeMarkup(formatCopy(copy.common.image.galleryEnlargeLabel, { alt: img.alt }))}" aria-haspopup="dialog"><img src="${escapeMarkup(img.src)}" width="${img.width}" height="${img.height}" alt="${escapeMarkup(img.alt)}" loading="lazy" decoding="async"><span>${escapeMarkup(copy.common.image.enlarge)}</span></button><figcaption>${escapeMarkup(img.caption)}</figcaption></figure>`).join("")}</div>` : "");
  if (project.relatedLink) {
    const link = document.createElement("a");
    link.href = project.relatedLink.url;
    link.textContent = project.relatedLink.label;
    link.className = "text-link light";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", formatCopy(copy.common.newTab, { label: project.relatedLink.label }));
    document.getElementById("case-extra").append(link);
  }
  caseUrl.innerHTML = `${escapeMarkup(project.siteLinkLabel || copy.projects.modalSiteLink)} ${icon("up")}`;
  caseUrl.setAttribute("aria-label", formatCopy(copy.common.newTab, { label: project.siteLinkLabel || formatCopy(copy.projects.modalSiteLabel, { title: project.title }) }));
  let fullCase = document.getElementById("case-full-page");
  if (!fullCase) { fullCase = document.createElement("a"); fullCase.id = "case-full-page"; fullCase.className = "text-link"; document.querySelector(".case-footer").prepend(fullCase); }
  fullCase.href = project.casePath || "/projetos/";
  fullCase.textContent = copy.projects.fullCaseLink;
  caseDialog.showModal();
  caseDialog.scrollTop = 0;
});

caseDialog.querySelector(".case-close").addEventListener("click", () => caseDialog.close());
caseDialog.addEventListener("click", (event) => {
  if (event.target === caseDialog) caseDialog.close();
});
let caseContactRequested = false;
document.getElementById("case-contact").addEventListener("click", event => {
  event.preventDefault();
  window.pdContact?.selectInterest(event.currentTarget.dataset.interest);
  caseContactRequested = true;
  caseDialog.close();
  window.location.hash = "contato";
  document.getElementById("contato").scrollIntoView();
  document.getElementById("nome").focus({ preventScroll: true });
});
caseDialog.addEventListener("close", () => {
  if (caseContactRequested) caseContactRequested = false;
  else lastCaseTrigger?.focus({ preventScroll: true });
});

const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.getElementById("menu");

function setMenu(open) {
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? copy.common.menu.close : copy.common.menu.open);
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
