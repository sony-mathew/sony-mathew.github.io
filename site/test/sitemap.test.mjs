import test from "node:test";
import assert from "node:assert/strict";
import generateSitemap from "../lib/sitemap.js";

test("generates tool URLs under the tools route", () => {
  const sitemap = generateSitemap(
    [{ id: "example-post", date: "2026-07-29" }],
    [{ id: "simple-replace", date: "2026-07-29" }]
  );

  assert.match(sitemap, /\/tools\/simple-replace/);
  assert.doesNotMatch(sitemap, /\/projects\/simple-replace/);
});

test("uses the full path for a standalone HTML tool", () => {
  const sitemap = generateSitemap(
    [{ id: "example-post", date: "2026-07-29" }],
    [{ id: "workout-planner", href: "/tools/workout-planner.html", date: "2026-12-07" }]
  );

  assert.match(sitemap, /<loc>https:\/\/sony-mathew\.com\/tools\/workout-planner\.html<\/loc>/);
});

test("includes the About page", () => {
  const sitemap = generateSitemap([
    { id: "example-post", date: "2026-07-29" },
  ]);

  assert.match(sitemap, /\/about/);
});
