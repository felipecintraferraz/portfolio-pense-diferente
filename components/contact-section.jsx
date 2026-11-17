import { Fragment } from 'react';
import { contact } from '../lib/content.mjs';

export function ContactSection() {
  const copy = contact.form;
  const emailHref = `mailto:${contact.email}`;
  return <section id="contato" className="section contact">
    <div className="shell">
      <p className="eyebrow section-label">{contact.section.label}</p>
      <div className="contact-grid">
        <div className="contact-copy">
          <h2>{contact.section.headingLines.map((line, index) => <Fragment key={index}>{index > 0 ? <br /> : null}{line}</Fragment>)}<span>{contact.section.headingPunctuation}</span></h2>
          <p>{contact.section.description}</p>
          <div className="contact-note"><i></i> {contact.section.note}</div>
          <a className="contact-email" href={emailHref}>{contact.email}</a>
        </div>
        <form className="contact-form" id="brief-form" data-clarity-mask="true" action="/api/contato.php" method="post">
          <h3>{copy.title}</h3>
          <p className="form-intro">{copy.intro}</p>
          <label htmlFor="nome">{copy.fields.nome.label}</label>
          <input id="nome" name="nome" required minLength="2" maxLength="100" autoComplete="name" placeholder={copy.fields.nome.placeholder} />
          <label htmlFor="email">{copy.fields.email.label}</label>
          <input id="email" name="email" type="email" required maxLength="254" autoComplete="email" inputMode="email" placeholder={copy.fields.email.placeholder} />
          <label htmlFor="telefone">{copy.fields.telefone.label}{' '}<span>{copy.optionalLabel}</span></label>
          <input id="telefone" name="telefone" type="tel" maxLength="30" autoComplete="tel" inputMode="tel" placeholder={copy.fields.telefone.placeholder} />
          <label htmlFor="interesse">{copy.fields.interesse.label}</label>
          <select id="interesse" name="interesse" required defaultValue="">
            <option value="">{copy.interest.placeholder}</option>
            {copy.interest.options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
          <label htmlFor="mensagem">{copy.fields.mensagem.label}</label>
          <textarea id="mensagem" name="mensagem" rows="4" minLength="10" maxLength="3000" required placeholder={copy.fields.mensagem.placeholder}></textarea>
          <div className="honeypot" aria-hidden="true"><label htmlFor="website">{copy.honeyLabel}</label><input id="website" name="website" tabIndex="-1" autoComplete="off" /></div>
          <div className="contact-security" id="contact-security" hidden>
            <p className="security-label">{copy.security.label}</p>
            <div id="turnstile-widget"></div>
            <p className="form-note" id="security-status" role="status" aria-live="polite"></p>
            <button type="button" className="text-link light security-retry" id="security-retry" hidden>{copy.security.retry}</button>
          </div>
          <p className="form-note">{copy.privacy.description}{' '}<a href={copy.privacy.link.href}>{copy.privacy.link.label}</a></p>
          <button className="button button-lime" type="submit" id="brief-submit" disabled>{copy.submitLabel}{' '}<svg aria-hidden="true"><use href="#i-up" /></svg></button>
          <p className="form-note" id="form-note">{copy.fallback.prefix}{' '}<a href={emailHref}>{copy.fallback.label}</a>{copy.fallback.suffix}</p>
          <p id="brief-status" role="status" aria-live="polite" tabIndex="-1"></p>
          <noscript><p className="form-note">{copy.noScript.prefix}{' '}<a href={emailHref}>{contact.email}</a>{copy.noScript.suffix}</p></noscript>
        </form>
      </div>
    </div>
  </section>;
}
