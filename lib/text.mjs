// Plain text templates keep copy serializable; components retain the markup.
export function formatText(template, values = {}) {
  return template.replace(/\{([A-Za-z0-9_]+)\}/g, (_match, name) => {
    if (!Object.hasOwn(values, name)) throw new Error(`Valor ausente no texto: ${name}.`);
    return String(values[name]);
  });
}
