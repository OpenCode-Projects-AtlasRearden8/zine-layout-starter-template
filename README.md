# Fold & Staple

A local-first static HTML/CSS starter template for making a printable eight-page fold-and-staple zine. It is built for zine makers, teachers, librarians, and small publishers who want a clean issue on ordinary letter paper without fighting a word processor.

The template includes a complete sample issue, editable page sections, accessible markup, print CSS, a small browser script for page imposition, offline tests, and no build step or CDN.

## What it does

- Keeps the eight pages in reading order in the HTML.
- Imposes the pages for two duplex letter-landscape sheets: 8 | 1, 2 | 7, 6 | 3, and 4 | 5.
- Provides editable page bodies in the browser with a local draft saved in `localStorage`.
- Includes a "Restore sample text" button for returning to the original issue.
- Uses semantic headings, a skip link, labelled navigation, focus styles, and high-contrast colors.
- Ships with screen CSS and a dedicated print stylesheet.
- Runs offline with plain HTML, CSS, and JavaScript.

## Usage

From this folder, start a local static server:

```bash
python3 -m http.server 8000
```

Open <http://localhost:8000> in a modern browser.

To edit the sample issue, click any page text. Changes are saved in this browser as you type. Use **Restore sample text** to clear the local draft and return to the sample issue. For permanent edits, change the content in `index.html` directly.

To print, choose **Print the zine** and use these settings:

- Letter paper
- Landscape orientation
- 100% scale
- Two-sided printing with flip on short edge

Print one test copy first. Crease both sheets, nest the inner sheet inside the outer sheet, staple twice through the fold, then trim the outside edges.

Run the offline test suite with either command:

```bash
npm test
```

```bash
node --test
```

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | The editable eight-page sample issue and page shell |
| `styles.css` | Screen styles for the editor and page preview |
| `print.css` | `@page` rules and the four-sheet imposition layout |
| `zine.js` | Draft saving, reset behavior, and print-sheet construction |
| `test/template.test.js` | Offline checks for page structure, links, and print CSS |
| `idea.md` | Product idea and build decision |
| `STATUS.md` | Build summary and verification results |
| `LICENSE` | MIT license |

## How the print layout works

The browser script reads the eight `.zine-page` sections in reading order and builds four hidden print sheets:

| Sheet side | Left panel | Right panel |
| --- | --- | --- |
| Sheet 1 outside | Page 8 | Page 1 |
| Sheet 1 inside | Page 2 | Page 7 |
| Sheet 2 outside | Page 6 | Page 3 |
| Sheet 2 inside | Page 4 | Page 5 |

Each sheet is 11 by 8.5 inches and holds two 5.5 by 8.5 inch pages. The print stylesheet sets `@page { size: letter landscape; margin: 0; }` and forces a page break after each sheet. If JavaScript is unavailable, the template falls back to printing the pages one per sheet in reading order.

## Editing notes

- Keep exactly eight `.zine-page` sections with `data-page` values 1 through 8.
- Keep the `print.css` link in `index.html`.
- Avoid adding external fonts, scripts, or images that require a network connection.
- If you add an internal link, make sure its target ID exists in `index.html`.
- Re-run the tests after structural changes.

## Tests

The test suite uses only Node.js built-ins. It checks:

- All eight pages exist with the expected IDs, `data-page` values, headings, editable bodies, and page labels.
- Every local `href` and `src` in `index.html` resolves to a real file or a real page ID.
- `print.css` exists and contains the expected `@page`, `@media print`, sheet, and page-break rules.
- The license line is exact and the README includes usage commands and the Asdale Dynamics credit.
- No unfinished draft markers remain in the shipped files.

## License

MIT. See [LICENSE](LICENSE).

Copyright (c) 2026 Asdale Dynamics, LLC

Built and maintained by **Asdale Dynamics, LLC**.
