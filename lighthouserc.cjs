// Lighthouse CI: audits every route in e2e/routes.ts against the production
// build. Budgets (assertions) are added in plan 09 step 2, after a baseline.
const { readFileSync } = require("node:fs");

const PORT = 3200;

// e2e/routes.ts is the single list of routes. Read the quoted paths from its
// `routes` array so new routes are audited without a second list to keep.
const source = readFileSync("e2e/routes.ts", "utf8");
const block = source.match(/export const routes = \[([\s\S]*?)\];/);
if (!block) throw new Error("lighthouserc: could not find routes in e2e/routes.ts");
const routes = [...block[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
if (routes.length === 0) throw new Error("lighthouserc: no routes found");

module.exports = {
  ci: {
    collect: {
      // Contact form validates and checks for spam, then sends nothing.
      startServerCommand: `CONTACT_DRY_RUN=1 npm run start -- -p ${PORT}`,
      startServerReadyPattern: "Ready",
      url: routes.map((route) => `http://localhost:${PORT}${route}`),
      numberOfRuns: 3,
      settings: { chromeFlags: "--no-sandbox" },
    },
    upload: {
      target: "filesystem",
      outputDir: ".lighthouseci",
    },
  },
};
