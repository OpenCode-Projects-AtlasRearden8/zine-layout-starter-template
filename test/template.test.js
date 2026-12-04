const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const html = read("index.html");
const css = read("styles.css");
const printCss = read("print.css");
const js = read("zine.js");
const readme = read("README.md");
const license = read("LICENSE");
const idea = read("idea.md").trim();

function pageBlocks(source) {
  const blocks = [];
  const pattern = /<article\b[^>]*class="[^"]*\bzine-page\b[^"]*"[^>]*>[\s\S]*?<\/article>/g;
  let match;
  while ((match = pattern.exec(source)) !== null) {
    blocks.push(match[0]);
  }
  return blocks;
}

test("idea.md records a concrete build decision", () => {
  const lines = idea.split(/\r?\n/);

  assert.equal(lines.length, 6);
  assert.match(lines[0], /^Problem: .{40,}$/);
  assert.match(lines[1], /^Who: .{20,}$/);
  assert.match(lines[2], /^Today: .{40,}$/);
  assert.match(lines[3], /^Alternatives: .{40,}$/);
  assert.match(lines[4], /^Why this wins: .{40,}$/);
  assert.equal(lines[5], "VERDICT: BUILD");
});

test("index.html contains eight labelled, editable zine pages in reading order", () => {
  const blocks = pageBlocks(html);
  assert.equal(blocks.length, 8);

  blocks.forEach((block, index) => {
    const pageNumber = index + 1;
    const tag = block.match(/<article\b[^>]*>/)[0];

    assert.match(tag, new RegExp(`id="page-${pageNumber}"`));
    assert.match(tag, new RegExp(`data-page="${pageNumber}"`));
    assert.match(tag, new RegExp(`aria-label="Page ${pageNumber} of 8`));
    assert.match(block, /<h2\b/);
    assert.match(block, /class="page-body"/);
    assert.match(block, /contenteditable="true"/);
    assert.match(block, new RegExp(`aria-label="Editable content for page ${pageNumber}"`));
    assert.match(block, new RegExp(`<p class="page-meta">Page ${pageNumber} of 8`));
  });

  const pageNumbers = Array.from(html.matchAll(/data-page="(\d+)"/g), (match) => Number(match[1]));
  assert.deepEqual(pageNumbers, [1, 2, 3, 4, 5, 6, 7, 8]);
});

test("index.html has accessible document landmarks", () => {
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<meta name="viewport"/);
  assert.match(html, /<a class="skip-link" href="#main-content">/);
  assert.match(html, /<main id="main-content"/);
  assert.match(html, /<nav class="page-nav" aria-label="Sample issue pages">/);
  assert.match(html, /<footer class="site-footer">/);
  assert.match(html, /role="status" aria-live="polite"/);
});

test("every local link and asset resolves", () => {
  const references = Array.from(html.matchAll(/(?:href|src)="([^"]+)"/g), (match) => match[1]);
  assert.ok(references.length >= 10);

  for (const reference of references) {
    if (reference.startsWith("#")) {
      const id = reference.slice(1);
      assert.match(html, new RegExp(`id="${id}"`), `Missing anchor target: ${reference}`);
      continue;
    }

    assert.doesNotMatch(reference, /^https?:\/\//, `External URL found: ${reference}`);
    assert.doesNotMatch(reference, /^(mailto:|tel:|data:)/, `External scheme found: ${reference}`);

    const filePart = reference.split("#")[0].split("?")[0];
    assert.ok(filePart.length > 0, `Empty local reference: ${reference}`);
    assert.ok(fs.existsSync(path.join(root, filePart)), `Missing local file: ${filePart}`);
  }
});

test("print.css defines the letter-landscape sheet imposition", () => {
  assert.match(html, /<link rel="stylesheet" href="print\.css">/);
  assert.match(printCss, /@page\s*\{/);
  assert.match(printCss, /size:\s*letter landscape;/);
  assert.match(printCss, /@media print\s*\{/);
  assert.match(printCss, /\.print-sheet\s*\{/);
  assert.match(printCss, /width:\s*11in;/);
  assert.match(printCss, /height:\s*8\.5in;/);
  assert.match(printCss, /break-after:\s*page;/);
  assert.match(printCss, /page-break-after:\s*always;/);
  assert.match(printCss, /html\.js #print-sheets/);
});

test("zine.js contains the correct imposition order and print hook", () => {
  assert.match(js, /\[8,\s*1\]/);
  assert.match(js, /\[2,\s*7\]/);
  assert.match(js, /\[6,\s*3\]/);
  assert.match(js, /\[4,\s*5\]/);
  assert.match(js, /beforeprint/);
  assert.match(js, /contenteditable/);
  assert.match(js, /localStorage/);
});

test("license uses the exact Asdale Dynamics copyright line", () => {
  const lines = license.split(/\r?\n/);
  assert.ok(lines.includes("Copyright (c) 2026 Asdale Dynamics, LLC"));
  assert.match(license, /^MIT License/m);
});

test("README has usage commands, test instructions, and the required credit", () => {
  assert.match(readme, /^## Usage$/m);
  assert.match(readme, /python3 -m http\.server 8000/);
  assert.match(readme, /npm test/);
  assert.match(readme, /node --test/);
  assert.match(readme, /Asdale Dynamics, LLC/);
  assert.match(readme, /\[LICENSE\]\(LICENSE\)/);
});

test("package.json exposes the offline test command", () => {
  const pkg = JSON.parse(read("package.json"));
  assert.equal(pkg.scripts.test, "node --test");
  assert.equal(pkg.license, "MIT");
  assert.equal(pkg.author, "Asdale Dynamics, LLC");
});

test("shipped files contain no draft markers or external CDN assets", () => {
  const files = ["index.html", "styles.css", "print.css", "zine.js", "README.md", "idea.md"];
  const markers = ["TO" + "DO", "FIX" + "ME", "lorem" + " ipsum", "place" + "holder", "coming" + " soon"];

  for (const file of files) {
    const contents = read(file).toLowerCase();
    for (const marker of markers) {
      assert.ok(!contents.includes(marker.toLowerCase()), `${file} contains draft marker: ${marker}`);
    }
  }

  assert.doesNotMatch(html, /(?:href|src)="https?:\/\//);
  assert.doesNotMatch(css, /url\(\s*["']?https?:\/\//);
  assert.doesNotMatch(printCss, /url\(\s*["']?https?:\/\//);
});
