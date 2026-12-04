(() => {
  "use strict";

  document.documentElement.classList.add("js");

  const STORAGE_KEY = "fold-and-staple-draft-v1";
  const imposition = [
    [8, 1],
    [2, 7],
    [6, 3],
    [4, 5]
  ];

  const pageBodies = Array.from(document.querySelectorAll(".zine-page .page-body"));
  const printSheets = document.getElementById("print-sheets");
  const printButton = document.getElementById("print-button");
  const resetButton = document.getElementById("reset-button");
  const status = document.getElementById("save-status");

  if (!pageBodies.length || !printSheets || !printButton || !resetButton || !status) {
    return;
  }

  const originals = new Map(pageBodies.map((body) => [body, body.innerHTML]));

  function setStatus(message) {
    status.textContent = message;
  }

  function sanitize(html) {
    const template = document.createElement("template");
    template.innerHTML = html;

    template.content
      .querySelectorAll("script, iframe, object, embed, link, meta, base, form")
      .forEach((node) => node.remove());

    template.content.querySelectorAll("*").forEach((node) => {
      Array.from(node.attributes).forEach((attribute) => {
        const name = attribute.name.toLowerCase();
        const value = attribute.value.trim();

        if (name.startsWith("on") || name === "srcdoc" || name === "style") {
          node.removeAttribute(attribute.name);
        }

        if (
          (name === "href" || name === "src" || name === "xlink:href") &&
          /^javascript:/i.test(value)
        ) {
          node.removeAttribute(attribute.name);
        }
      });
    });

    return template.innerHTML;
  }

  function pageNumberFor(body) {
    const page = body.closest(".zine-page");
    return page ? page.dataset.page : null;
  }

  function loadDraft() {
    let raw;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
    } catch {
      return;
    }

    if (!raw) {
      return;
    }

    let draft;
    try {
      draft = JSON.parse(raw);
    } catch {
      return;
    }

    if (!draft || typeof draft !== "object") {
      return;
    }

    pageBodies.forEach((body) => {
      const key = pageNumberFor(body);
      if (key && typeof draft[key] === "string") {
        body.innerHTML = sanitize(draft[key]);
      }
    });

    setStatus("Draft restored from this browser.");
  }

  function saveDraft() {
    const draft = {};

    pageBodies.forEach((body) => {
      const key = pageNumberFor(body);
      if (key) {
        draft[key] = sanitize(body.innerHTML);
      }
    });

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
      setStatus("Draft saved in this browser.");
    } catch {
      setStatus("Draft could not be saved in this browser.");
    }
  }

  let saveTimer;
  function scheduleSave() {
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(saveDraft, 400);
  }

  pageBodies.forEach((body) => {
    body.addEventListener("input", scheduleSave);
  });

  resetButton.addEventListener("click", () => {
    window.clearTimeout(saveTimer);

    pageBodies.forEach((body) => {
      const original = originals.get(body);
      if (typeof original === "string") {
        body.innerHTML = original;
      }
    });

    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage can be unavailable in hardened browser modes.
    }

    setStatus("Sample text restored. Draft cleared from this browser.");
  });

  function buildPrintSheets() {
    const pages = new Map();
    document.querySelectorAll("#main-content .zine-page").forEach((page) => {
      pages.set(page.dataset.page, page);
    });

    const fragment = document.createDocumentFragment();

    imposition.forEach((pair, index) => {
      const sheet = document.createElement("section");
      sheet.className = "print-sheet";
      const side = index % 2 === 0 ? "outside" : "inside";
      sheet.setAttribute("aria-label", `Sheet ${Math.floor(index / 2) + 1}, ${side}`);

      pair.forEach((number) => {
        const source = pages.get(String(number));
        if (!source) {
          return;
        }

        const clone = source.cloneNode(true);
        clone.removeAttribute("id");
        clone.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
        clone.querySelectorAll("[contenteditable]").forEach((node) => {
          node.removeAttribute("contenteditable");
        });
        clone.querySelectorAll("a").forEach((link) => link.removeAttribute("href"));
        clone.classList.add("print-page");
        sheet.appendChild(clone);
      });

      fragment.appendChild(sheet);
    });

    printSheets.replaceChildren(fragment);
  }

  printButton.addEventListener("click", () => {
    buildPrintSheets();
    window.print();
  });

  window.addEventListener("beforeprint", buildPrintSheets);

  loadDraft();
  buildPrintSheets();
})();
