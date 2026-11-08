const { readFileSync } = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { defineConfig } = require("cypress");

// The site's catalog is a classic script, not a CommonJS module. Read only its
// public IDs/titles so new visible projects automatically become isolated tests.
const catalogPath = path.join(__dirname, "dist", "projetos.js");
const projectCases = vm.runInNewContext(
  `${readFileSync(catalogPath, "utf8")}\nprojectData.filter(project => project.visible !== false).map(({ id, title }) => ({ id, title }));`,
  {},
  { filename: catalogPath }
);

module.exports = defineConfig({
  expose: { projectCases },
  video: false,
  scrollBehavior: "center",
  e2e: {
    baseUrl: "http://127.0.0.1:8081",
    specPattern: "cypress/e2e/**/*.cy.js",
    supportFile: false,
  },
});
