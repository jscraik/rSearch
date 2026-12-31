import { expect, it } from "vitest";
import { parseTaxonomyHtml } from "../src/arxiv/taxonomy.js";

it.each(["<div id='content'>", "<main>", "<section>"])("reads nested category descriptions within %s", opening => {
  const html = opening + "<h2>Computer &amp; Science</h2><h4>cs.AI (Artificial <b>Intelligence</b>)</h4>" +
    "<p>One <em>two</em></p><h4>cs.SE - Software</h4><p>Three</p>";
  expect(parseTaxonomyHtml(html, "fixture").categories).toEqual([
    { id: "cs.AI", name: "Artificial Intelligence", group: "Computer & Science", description: "One two" },
    { id: "cs.SE", name: "Software", group: "Computer & Science", description: "Three" }
  ]);
});

it("prefers the content container over unrelated headings", () => {
  const html = "<main><h2>Ignore</h2><h4>Bad</h4></main><div id='content'><h2>Math</h2><h4>math.AC</h4></div>";
  expect(parseTaxonomyHtml(html, "fixture").categories.map(row => row.id)).toEqual(["math.AC"]);
});
