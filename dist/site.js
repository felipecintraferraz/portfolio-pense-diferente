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
    : projectData.filter((project) => project.category === currentFilter);
  const shown = currentFilter === "todos" && !expanded ? matching.slice(0, firstPageSize) : matching;

  grid.innerHTML = shown.map((project, index) => `
    <article class="project-card${animate ? " enter" : ""}" ${animate ? `style="animation-delay:${Math.min(index, 5) * 35}ms"` : ""}>
      <button class="card-hit" type="button" data-project="${project.id}" aria-label="Ver projeto ${project.title}" aria-haspopup="dialog">
        ${coverMarkup(project)}
        <span class="card-copy">
          <span><span class="eyebrow">${project.sector}</span><span class="card-title">${project.title}</span><span class="card-summary">${project.summary}</span></span>
          <span class="card-arrow">${icon("up")}</span>
        </span>
      </button>
      <div class="card-links"><a href="${project.url}" target="_blank" rel="noopener noreferrer" aria-label="Visitar site de ${project.title}, nova aba">Visitar site ${icon("up")}</a></div>
    </article>`).join("");
  count.textContent = shown.length < matching.length
    ? `${shown.length} de ${matching.length} projetos`
    : `${matching.length} projetos`;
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

grid.addEventListener("click", (event) => {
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
  document.getElementById("case-domain").textContent = project.domain;
  document.getElementById("case-url").href = project.url;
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

const testimonialList = document.getElementById("testimonials");
for (const testimonial of siteConfig.testimonials) {
  const quote = document.createElement("blockquote");
  const text = document.createElement("p");
  const cite = document.createElement("cite");
  text.textContent = testimonial.quote;
  cite.textContent = `${testimonial.name} · ${testimonial.company}`;
  quote.append(text, cite);
  testimonialList.append(quote);
}
document.getElementById("testimonials-placeholder").hidden = siteConfig.testimonials.length > 0;

const form = document.getElementById("brief-form");
const briefResult = document.getElementById("brief-result");
const briefText = document.getElementById("brief-text");
const briefStatus = document.getElementById("brief-status");
const whatsapp = siteConfig.whatsapp.replace(/\D/g, "");
const briefSubmit = document.getElementById("brief-submit");
briefSubmit.disabled = false;

if (whatsapp) {
  briefSubmit.innerHTML = `Abrir WhatsApp ${icon("up")}`;
  document.getElementById("form-note").textContent = "Você poderá revisar a mensagem antes de enviar pelo WhatsApp.";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const fields = new FormData(form);
  const name = fields.get("nome").trim();
  const message = fields.get("mensagem").trim();

  if (!name || !message) {
    const invalidField = document.getElementById(!name ? "nome" : "mensagem");
    invalidField.setCustomValidity("Preencha este campo para continuar.");
    invalidField.reportValidity();
    return;
  }

  const brief = `Olá, Pense Diferente! Sou ${name}.\n\nBusco: ${fields.get("interesse")}.\n\nMeu projeto: ${message}`;

  if (whatsapp) {
    window.location.href = `https://wa.me/${whatsapp}?text=${encodeURIComponent(brief)}`;
    return;
  }

  briefText.value = brief;
  briefStatus.textContent = "";
  briefResult.hidden = false;
  briefText.focus();
});

for (const id of ["nome", "mensagem"]) {
  document.getElementById(id).addEventListener("input", (event) => event.target.setCustomValidity(""));
}

document.getElementById("brief-copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(briefText.value);
    briefStatus.textContent = "Mensagem copiada.";
  } catch {
    briefText.focus();
    briefText.select();
    briefStatus.textContent = "Mensagem selecionada. Use o comando Copiar do seu dispositivo.";
  }
});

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
