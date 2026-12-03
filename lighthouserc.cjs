// Lighthouse CI: audits every route in e2e/routes.ts against the production
// build (mobile preset, median of 3 runs). The budgets below are the plan 09
// floors: set from the measured baseline, so they catch regressions without
// flaking. Raise them when the known gaps are fixed. Sizes are in bytes.
const { readFileSync } = process.getBuiltinModule("node:fs");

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
    assert: {
      assertMatrix: [
        {
          // Every route. Category scores fail CI; sizes only warn.
          matchingUrlPattern: ".*",
          aggregationMethod: "median",
          assertions: {
            "categories:accessibility": ["error", { minScore: 0.95 }],
            "categories:best-practices": ["error", { minScore: 0.95 }],
            "categories:seo": ["error", { minScore: 0.95 }],
            "resource-summary:script:size": [
              "warn",
              { maxNumericValue: 200 * 1024 },
            ],
            "resource-summary:font:size": [
              "warn",
              { maxNumericValue: 150 * 1024 },
            ],
            "resource-summary:total:size": [
              "warn",
              { maxNumericValue: 1024 * 1024 },
            ],
          },
        },
        {
          // Performance target 0.9. Two known gaps get a lower floor (below).
          matchingUrlPattern: "^http://localhost:\\d+/(?!$|work/portfolio$).*",
          aggregationMethod: "median",
          assertions: { "categories:performance": ["error", { minScore: 0.9 }] },
        },
        {
          // Known gap: the homepage LCP is 3.5 s on the throttled phone
          // (baseline 0.79, now 0.85). Floor sits just below that.
          matchingUrlPattern: "^http://localhost:\\d+/$",
          aggregationMethod: "median",
          assertions: { "categories:performance": ["error", { minScore: 0.8 }] },
        },
        {
          // Known gap: LCP 2.3 s on the Portfolio case study (0.90).
          matchingUrlPattern: "^http://localhost:\\d+/work/portfolio$",
          aggregationMethod: "median",
          assertions: { "categories:performance": ["error", { minScore: 0.85 }] },
        },
      ],
    },
    upload: {
      target: "filesystem",
      outputDir: ".lighthouseci",
    },
  },
};
