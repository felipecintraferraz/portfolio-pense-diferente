"use strict";
// Internal behavior loads no catalog or contact/challenge API. The privacy manager controls analytics.
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.site-nav');
function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  toggle.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
  nav.classList.toggle('is-open', open);
}
toggle?.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
nav?.addEventListener('click', () => setMenu(false));
document.addEventListener('click', event => { if (toggle && !event.target.closest('.header-inner')) setMenu(false); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && toggle?.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); } });
const cards = [...document.querySelectorAll('[data-portfolio-grid] .project-card')];
const filters = [...document.querySelectorAll('[data-portfolio-filter]')];
if (cards.length) {
  document.querySelector('[data-portfolio-controls]').hidden = false;
  for (const button of filters) button.addEventListener('click', () => {
    const filter = button.dataset.portfolioFilter;
    for (const card of cards) card.hidden = filter !== 'todos' && !card.dataset.categories.split(' ').includes(filter);
    for (const item of filters) item.setAttribute('aria-pressed', String(item === button));
    const count = cards.filter(card => !card.hidden).length;
    document.querySelector('[data-portfolio-count]').textContent = `${count} ${count === 1 ? 'projeto' : 'projetos'}`;
  });
}
// Image links remain directly usable without JavaScript and with modified clicks.
let imageDialog;
let imageTrigger;
document.addEventListener('click', event => {
  const link = event.target.closest('a[data-image]');
  if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !('HTMLDialogElement' in window)) return;
  event.preventDefault();
  if (!imageDialog) {
    imageDialog = document.createElement('dialog');
    imageDialog.className = 'image-dialog';
    imageDialog.setAttribute('aria-label', 'Captura do projeto');
    imageDialog.innerHTML = '<div class="image-dialog-heading"><p>Captura do projeto</p><button class="image-close" type="button" aria-label="Fechar imagem">×</button></div><div class="image-scroll"><img alt=""></div>';
    imageDialog.querySelector('button').addEventListener('click', () => imageDialog.close());
    imageDialog.addEventListener('click', e => { if (e.target === imageDialog) imageDialog.close(); });
    imageDialog.addEventListener('close', () => imageTrigger?.focus({preventScroll:true}));
    document.body.append(imageDialog);
  }
  imageTrigger = link;
  imageDialog.querySelector('img').src = link.href;
  imageDialog.querySelector('img').alt = link.querySelector('img').alt;
  imageDialog.showModal();
});
