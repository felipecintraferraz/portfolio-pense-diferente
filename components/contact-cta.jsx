import { contactUrl, ui } from '../lib/content.mjs';

export function ContactCta({ text, interest, title = ui.contact.title, actionLabel = ui.contact.action }) {
  return <aside className="page-cta">
    <p className="eyebrow">{ui.contact.eyebrow}</p>
    <h2>{title}</h2>
    <p>{text}</p>
    <a className="button button-lime" href={contactUrl(interest)}>{actionLabel} <svg aria-hidden="true"><use href="#i-up" /></svg></a>
    <p className="cta-note">{ui.contact.note}</p>
  </aside>;
}
