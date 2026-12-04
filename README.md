# Fold & Staple

A local-first static HTML/CSS starter template for making a printable eight-page fold-and-staple zine. It is built for zine makers, teachers, librarians, and small publishers who want a clean issue on ordinary letter paper without fighting a word processor.

The template includes a complete sample issue, editable page sections, accessible markup, a CSS-only print imposition, optional browser draft saving, offline tests, and no build step or CDN.

## Why this exists

A word processor is good at flowing text and bad at imposing a folded booklet. To make an eight-page zine, the pages have to land on four printed sheet sides in a specific order. Move one text box or change one margin and the fold can come out with the back cover in the middle.

This template keeps the writing in normal reading order, then uses print CSS to place the pages on the correct sheet sides:

| Sheet side | Left panel | Right panel |
| --- | --- | --- |
| Sheet 1 outside | Page 8 | Page 1 |
| Sheet 1 inside | Page 2 | Page 7 |
| Sheet 2 outside | Page 6 | Page 3 |
| Sheet 2 inside | Page 4 | Page 5 |

Each sheet is 11 by 8.5 inches and holds two 5.5 by 8.5 inch pages. When the sheets are nested and folded, the pages read 1 through 8.

## What you get

- Eight editable pages with a complete sample issue about making a zine.
- A reading-order document with semantic headings, landmarks, a skip link, and labelled page regions.
- A print stylesheet that sets `@page { size: letter landscape; margin: 0; }` and imposes the four sheet sides with CSS grid.
- A small script that adds in-browser draft saving, a reset button, and a Print button. The print layout does not depend on JavaScript.
- Screen styles for a readable editor preview, with responsive behavior and visible focus states.
- Offline tests that use only Node.js built-ins.
- No build step, no package dependencies, and no CDN assets.

## Usage

From this folder, start a local static server:

```bash
python3 -m http.server 8000
```

Open <http://localhost:8000> in a modern browser.

There is no build step and no install step. If you prefer, you can open `index.html` directly, but a local server gives the most predictable `localStorage` behavior across browsers.

### Edit the issue

Click any page text to edit it in the browser. Changes save to this browser's `localStorage` as you type. Use **Restore sample text** to clear the draft and return to the sample issue.

For permanent changes, edit the content in `index.html` directly. Keep the eight page sections, their `data-page` values, and the `print.css` link intact.

### Print the issue

Choose **Print the zine**, then use these settings:

- Letter paper
- Landscape orientation
- 100% scale or actual size
- Two-sided printing with flip on short edge
- Browser headers and footers turned off

Print one test copy before running a class set or a batch. Crease both sheets, nest the inner sheet inside the outer sheet, staple twice through the fold, then trim the outside edges.

### Run the tests

```bash
npm test
```

or, without npm:

```bash
node --test
```

The test suite is fully offline.

## Print checklist

1. Check that all eight pages have content and page labels.
2. Print one copy on plain letter paper.
3. Hold the sheets up to a window and confirm that page 1 faces page 8 on the outside.
4. Fold each sheet separately along the center line.
5. Nest the inner sheet inside the outer sheet and align the folds.
6. Staple twice through the fold, about one inch from the top and bottom.
7. Trim the top, bottom, and outside edge after stapling.

If the back side is upside down, switch the duplex setting between flip on short edge and flip on long edge. If the pages are scaled or shifted, set scaling to 100% and turn off headers and footers.

## How the CSS-only imposition works

The eight `.zine-page` sections stay in reading order in the HTML. In `print.css`, the `.zine-stack` becomes a two-column, four-row grid of 5.5 by 8.5 inch cells. Each page is assigned to a grid cell with `grid-area`:

```css
#page-8 { grid-area: 1 / 1; }
#page-1 { grid-area: 1 / 2; }
#page-2 { grid-area: 2 / 1; }
#page-7 { grid-area: 2 / 2; }
#page-6 { grid-area: 3 / 1; }
#page-3 { grid-area: 3 / 2; }
#page-4 { grid-area: 4 / 1; }
#page-5 { grid-area: 4 / 2; }
```

Page breaks are forced after the right-hand page of each row. Because the imposition lives in CSS, printing still works when JavaScript is unavailable. The script only handles draft saving, reset, and the Print button.

## Customizing the template

### Change colors and type

Edit the custom properties at the top of `styles.css`:

```css
:root {
  --ink: #1c2420;
  --paper: #fffdf7;
  --accent: #0b6b53;
  --serif: Georgia, "Times New Roman", Times, serif;
  --sans: "Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, Arial, sans-serif;
}
```

Keep contrast high. The sample palette keeps dark text on a light paper color.

### Add images or artwork

Use a relative path, include useful alternative text, and keep the file inside this folder. For example:

```html
<img src="art/cover-lines.png" alt="Hand-drawn lines forming a sun over a city skyline">
```

If you add a local asset, add a matching file and re-run the tests so the link-integrity check can verify it.

### Change the page count

This template is intentionally limited to eight pages. If you change the count, you must update the page structure tests, the print grid placements, and the sheet map in this README. For a different booklet size, a new imposition plan is usually safer than editing this one.

### Keep it local-first

Avoid external fonts, scripts, stylesheets, and image hosts. The template is designed to work from a folder with no network connection.

## Accessibility notes

- The screen layout uses the same reading order as the document, so page 1 comes first for screen readers and keyboard users.
- The print layout reorders pages visually through CSS grid without changing the DOM order.
- Every page has an `aria-label`, and every editable page body has a label of its own.
- The document includes a skip link, a labelled navigation region, a single `h1`, and one `h2` per page.
- Focus styles are visible on buttons, links, and editable regions.
- `prefers-reduced-motion` disables smooth scrolling when requested.
- If you replace the sample text, keep headings in order and write link text that makes sense on its own.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | The editable eight-page sample issue and page shell |
| `styles.css` | Screen styles for the editor and page preview |
| `print.css` | `@page` rules and the CSS-only four-sheet imposition |
| `zine.js` | Draft saving, reset behavior, and the Print button |
| `favicon.svg` | Local browser icon |
| `test/template.test.js` | Offline checks for page structure, links, print CSS, and project rules |
| `idea.md` | Product idea and build decision |
| `STATUS.md` | Build summary and latest verification results |
| `LICENSE` | MIT license |

## Tests

The test suite uses only Node.js built-ins. It checks:

- All eight pages exist with the expected IDs, `data-page` values, headings, editable bodies, and page labels.
- IDs are unique and every local `href` and `src` in `index.html` resolves to a real file or page anchor.
- `print.css` contains the letter-landscape page rule, the four-row grid, and all eight page placements.
- The print layout has no JavaScript dependency.
- `zine.js` parses as valid JavaScript and keeps the editing and print behavior.
- The license line is exact and the README includes usage commands and the Asdale Dynamics credit.
- No unfinished draft markers or external CDN assets remain in the shipped files.

## Browser support

The print layout was verified in Chrome 156 with a generated PDF: four pages at 792 by 612 points, in the expected `8 | 1`, `2 | 7`, `6 | 3`, `4 | 5` order. Other modern browsers support the CSS grid and `@page` features used here, but print preview can differ by browser and printer. Always print one test copy before a large run.

## License

MIT. See [LICENSE](LICENSE).

Copyright (c) 2026 Asdale Dynamics, LLC

Built and maintained by **Asdale Dynamics, LLC**.
