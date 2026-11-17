const { readFileSync } = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { defineConfig } = require("cypress");

// Read the completed build so editorial changes do not require copying text into tests.
// The catalog and interface data are classic scripts, not CommonJS modules.
const catalogPath = path.join(__dirname, "public", "projetos.js");
const projectRecords = vm.runInNewContext(
  `${readFileSync(catalogPath, "utf8")}\nprojectData.filter(project => project.visible !== false);`,
  {},
  { filename: catalogPath }
);
const projectCases = projectRecords.map(({ id, title }) => ({ id, title }));
const { pages } = JSON.parse(readFileSync(path.join(__dirname, "site", "generated.json"), "utf8"));
const interfacePath = path.join(__dirname, "public", "interface-content.js");
const interfaceContext = { window: {} };
vm.runInNewContext(readFileSync(interfacePath, "utf8"), interfaceContext, { filename: interfacePath });
const uiCopy = interfaceContext.window.pdInterfaceContent;
const contactCopy = interfaceContext.window.pdContactContent;
if (!uiCopy) throw new Error("Interface da build ausente: execute npm run build antes do Cypress.");
if (!contactCopy) throw new Error("Conteúdo de contato da build ausente: execute npm run build antes do Cypress.");

module.exports = defineConfig({
  expose: { projectCases, projectRecords, pages, uiCopy, contactCopy },
  video: false,
  scrollBehavior: "center",
  e2e: {
    baseUrl: "http://127.0.0.1:8081",
    specPattern: "cypress/e2e/**/*.cy.js",
    supportFile: false,
  },
});
