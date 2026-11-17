import { privacy } from '../lib/content.mjs';

function NavigationOption() {
  const copy = privacy.dialog.navigation;
  return <div className="privacy-option"><label><span>{copy.label}</span><input type="checkbox" name="navigationAnalysis" aria-describedby="privacy-navigation-help" /></label><p id="privacy-navigation-help">{copy.help}</p><details><summary>{copy.detailsLabel}</summary><p>{copy.details}</p></details></div>;
}

export function PrivacyDialog({settings}) {
  const copy = privacy.dialog;
  return (
<dialog id="privacy-dialog" className="privacy-dialog" aria-labelledby="privacy-title" aria-describedby="privacy-description" data-clarity-mask="true">
  <div className="privacy-heading"><p className="eyebrow">{copy.eyebrow}</p><button type="button" className="privacy-close" data-privacy-close="" aria-label={copy.closeLabel}>{copy.closeSymbol}</button></div>
  <div className="privacy-body">
  <div data-privacy-screen="summary">
    <h2 id="privacy-title" tabIndex="-1">{copy.title}</h2>
    <p id="privacy-description">{settings.clarityProjectId ? copy.descriptionWithNavigation : copy.description}</p>
    <a className="privacy-policy" href={copy.policyLink.href}>{copy.policyLink.label}</a>
    <div className="privacy-actions">
      <button type="button" className="button privacy-choice" data-privacy-accept="">{copy.acceptLabel}</button>
      <button type="button" className="button privacy-choice" data-privacy-reject="">{copy.rejectLabel}</button>
    </div>
    <button type="button" className="privacy-customize" data-privacy-customize="">{copy.customizeLabel}</button>
  </div>
  <div data-privacy-screen="preferences" hidden>
    <h2 id="privacy-preferences-title" tabIndex="-1">{copy.preferencesTitle}</h2>
    <p id="privacy-preferences-description">{copy.preferencesDescription}</p>
    <fieldset className="privacy-options">
      <legend className="sr-only">{copy.optionalLegend}</legend>
      <div className="privacy-option">
        <label><span>{copy.statistics.label}</span><input type="checkbox" name="statistics" aria-describedby="privacy-statistics-help" /></label>
        <p id="privacy-statistics-help">{copy.statistics.help}</p>
        <details><summary>{copy.statistics.detailsLabel}</summary><p>{copy.statistics.details}{settings.googleAnalyticsId ? copy.statistics.googleDetails : ''}{copy.statistics.privacySignals}</p></details>
      </div>
      {settings.clarityProjectId ? <NavigationOption /> : null}
      <div className="privacy-option">
        <label><span>{copy.contactContext.label}</span><input type="checkbox" name="contactContext" aria-describedby="privacy-context-help" /></label>
        <p id="privacy-context-help">{copy.contactContext.help}</p>
        <details><summary>{copy.contactContext.detailsLabel}</summary><p>{copy.contactContext.details}</p></details>
      </div>
    </fieldset>
    <p className="privacy-essential">{copy.savedChoices}</p>
    <p className="privacy-essential" data-privacy-signals="" hidden>{copy.disabledBySignals}</p>
    <div className="privacy-actions">
      <button type="button" className="privacy-back" data-privacy-back="">{copy.backLabel}</button>
      <button type="button" className="button button-lime" data-privacy-save="">{copy.saveLabel}</button>
    </div>
  </div>
  </div>
  <p className="privacy-storage" role="status" hidden>{copy.storageFailure}</p>
</dialog>
  );
}
