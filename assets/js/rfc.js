(function () {
  'use strict';

  var page = document.getElementById('rfc-page');
  var opener = document.querySelector('[data-rfc-open]');
  var back = page ? page.querySelector('.rfc-back') : null;

  function open() {
    if (!page) return;
    page.classList.add('is-open');
    page.setAttribute('aria-hidden', 'false');
    document.body.classList.add('rfc-open');
    if (back) back.focus();
  }

  function close() {
    if (!page) return;
    page.classList.remove('is-open');
    page.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('rfc-open');
    if (opener) opener.focus();
  }

  if (opener) opener.addEventListener('click', open);
  if (back) back.addEventListener('click', close);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && page && page.classList.contains('is-open')) close();
  });

  if (!page) return;

  const textCache = new Map();
  let activeTocLinks = [];
  let todayRfc = null;
  let catalog = null;
  let currentNumber = null;
  const narrow = window.matchMedia("(max-width: 960px)");

  function formatDate(isoDate) {
    return new Date(isoDate + "T12:00:00").toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Remove a paginação do formato antigo (rodapé, form feed, cabeçalho) e linhas em branco repetidas.
  function compact(text) {
    return text
      .replace(/\r/g, "")
      .replace(/\n[^\n]*\[Page [0-9ivx]+\][ \t]*\n\f?(?:RFC[ -]?\d+[^\n]*\n)?/gi, "\n")
      .replace(/\f/g, "")
      .replace(/\n([ \t]*\n){2,}/g, "\n\n")
      .trim();
  }

  // Resumo para RFCs sem abstract no índice.
  function excerpt(text) {
    const block = compact(text).split(/\n\s*\n/)
      .map(p => p.replace(/\s+/g, " ").trim())
      .find(p => p.length > 120 && p[0] !== "[" && !p.includes("...."));
    if (!block) return [];
    return [block.length > 500 ? block.slice(0, 500).replace(/\s+\S*$/, "") + "…" : block];
  }

  function setPoints(points) {
    const pointsEl = document.getElementById("rfc-points");
    pointsEl.innerHTML = "";
    points.filter(p => p[0] !== "[").forEach(point => {
      const li = document.createElement("li");
      li.textContent = point;
      pointsEl.appendChild(li);
    });
  }

  function parseAndRenderRfcText(rawText) {
    const textEl = document.getElementById("rfc-text");
    const tocListEl = document.getElementById("toc-list");
    const lines = compact(rawText).split("\n");

    const sections = [];
    const htmlLines = [];

    // Cabeçalhos padrão de RFC ("1. Introduction", "2.1. Basic Rules", "Appendix A.", "References"),
    // ignorando linhas do sumário que têm pontilhado (".....").
    const numberedHeadingRegex = /^(\d+(?:\.\d+)*)\.?\s+([A-Z][A-Za-z0-9\s\-:\/(),'"&]+)$/;
    const namedHeadingRegex = /^(Abstract|Status of This Memo|Copyright Notice|Table of Contents|Introduction|Security Considerations|IANA Considerations|References|Normative References|Informative References|Acknowledgements|Author's Address|Authors' Addresses|Appendix [A-Z0-9]+.*)$/;

    let sectionCounter = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();

      const hasDotLeaders = /\.{4,}/.test(trimmed) || /\s+\d+$/.test(trimmed);

      if (trimmed.length > 0 && trimmed.length <= 72 && !hasDotLeaders) {
        const numMatch = line.match(numberedHeadingRegex);
        const namedMatch = !numMatch ? line.match(namedHeadingRegex) : null;

        if (numMatch || namedMatch) {
          sectionCounter++;
          const id = `rfc-sec-${sectionCounter}`;
          const isSub = numMatch ? numMatch[1].includes(".") : false;
          const label = trimmed;

          sections.push({ id, label, isSub });
          htmlLines.push(`<span id="${id}" class="rfc-section-anchor">${escapeHtml(line)}</span>`);
          continue;
        }
      }

      htmlLines.push(escapeHtml(line));
    }

    textEl.innerHTML = htmlLines.join("\n");

    tocListEl.innerHTML = "";
    activeTocLinks = [];
    document.querySelector(".rfc-columns").classList.toggle("no-toc", !sections.length);
    document.getElementById("toc-count").textContent = `(${sections.length})`;

    sections.forEach(sec => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = `#${sec.id}`;
      const parts = sec.label.match(/^(\d+(?:\.\d+)*)\.?\s+(.*)$/);
      const num = document.createElement("span");
      const title = document.createElement("span");
      num.textContent = parts ? parts[1] : "§";
      title.textContent = parts ? parts[2] : sec.label;
      a.append(num, title);
      if (sec.isSub) a.classList.add("toc-sub");
      a.addEventListener("click", e => {
        e.preventDefault(); // não altera a URL do portfólio
        if (narrow.matches) document.getElementById("toc").open = false;
        document.getElementById(sec.id).scrollIntoView();
      });
      li.appendChild(a);
      tocListEl.appendChild(li);
      activeTocLinks.push({ id: sec.id, link: a });
    });

    updateActiveTocOnScroll();
  }

  function updateActiveTocOnScroll() {
    if (!activeTocLinks.length) return;

    const scrollOffset = 140;
    let currentId = activeTocLinks[0].id;

    for (let i = 0; i < activeTocLinks.length; i++) {
      const el = document.getElementById(activeTocLinks[i].id);
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= scrollOffset) {
          currentId = activeTocLinks[i].id;
        } else {
          break;
        }
      }
    }

    const sidebar = document.getElementById("rfc-sidebar");
    activeTocLinks.forEach(item => {
      const active = item.id === currentId;
      // mantém o item ativo visível dentro da sidebar
      if (active && !item.link.classList.contains("active") && !narrow.matches) {
        const box = sidebar.getBoundingClientRect();
        const link = item.link.getBoundingClientRect();
        if (link.top < box.top + 40 || link.bottom > box.bottom) {
          sidebar.scrollTop += link.top - box.top - box.height / 2;
        }
      }
      item.link.classList.toggle("active", active);
    });
  }

  async function loadFullRfcText(rfcNumber) {
    const textEl = document.getElementById("rfc-text");
    const tocListEl = document.getElementById("toc-list");

    if (textCache.has(rfcNumber)) {
      parseAndRenderRfcText(textCache.get(rfcNumber));
      return textCache.get(rfcNumber);
    }

    textEl.textContent = `Loading RFC ${rfcNumber}...`;
    tocListEl.innerHTML = "";

    const primaryUrl = `https://www.rfc-editor.org/rfc/rfc${rfcNumber}.txt`;
    const fallbackUrl = `https://www.ietf.org/rfc/rfc${rfcNumber}.txt`;

    try {
      let response = await fetch(primaryUrl);
      if (!response.ok) {
        response = await fetch(fallbackUrl);
      }
      if (!response.ok) {
        throw new Error("Fetch failed");
      }
      const rawText = await response.text();
      textCache.set(rfcNumber, rawText);
      if (rfcNumber !== currentNumber) return; // o usuário já pediu outra
      parseAndRenderRfcText(rawText);
      return rawText;
    } catch (err) {
      if (rfcNumber !== currentNumber) return;
      activeTocLinks = [];
      document.querySelector(".rfc-columns").classList.add("no-toc");
      textEl.textContent = `Unable to load inline text for RFC ${rfcNumber}. Open ${primaryUrl} directly.`;
    }
  }

  async function renderRfc(item) {
    currentNumber = item.number;
    const isToday = item === todayRfc;
    const url = `https://www.rfc-editor.org/rfc/rfc${item.number}.txt`;

    document.getElementById("today-date").textContent = isToday ? formatDate(item.date) : "random pick";
    document.getElementById("rfc-today").hidden = isToday || !todayRfc;

    const linkEl = document.getElementById("rfc-link");
    linkEl.textContent = `RFC ${item.number} — ${item.title}`;
    linkEl.href = url;
    setPoints(item.summary);

    const text = await loadFullRfcText(item.number);
    if (text && !item.summary.length) setPoints(excerpt(text));
  }

  async function fetchJson(path) {
    const response = await fetch(path, { cache: "no-cache" });
    if (!response.ok) throw new Error("Fetch failed");
    return response.json();
  }

  async function showAnother() {
    const button = document.getElementById("rfc-another");
    const status = document.getElementById("rfc-status");
    button.disabled = true;
    status.textContent = catalog ? "" : "loading index…";
    try {
      catalog = catalog || await fetchJson("assets/data/rfc-catalogo.json");
      const numbers = Object.keys(catalog).map(Number).filter(n => n !== currentNumber);
      const number = numbers[Math.floor(Math.random() * numbers.length)];
      const [title, summary] = catalog[number];
      status.textContent = "";
      page.scrollTop = 0;
      renderRfc({ number, title, summary: summary ? [summary] : [] });
    } catch (err) {
      status.textContent = "Unable to load the RFC index. Try again later.";
    } finally {
      button.disabled = false;
    }
  }

  async function init() {
    page.addEventListener("scroll", updateActiveTocOnScroll, { passive: true });
    document.getElementById("rfc-another").addEventListener("click", showAnother);
    document.getElementById("rfc-today").addEventListener("click", () => renderRfc(todayRfc));
    document.getElementById("toc").open = !narrow.matches;
    try {
      todayRfc = await fetchJson("assets/data/rfc-hoje.json");
      renderRfc(todayRfc);
    } catch (err) {
      document.getElementById("rfc-text").textContent = "Unable to load today's RFC.";
    }
  }

  init();
})();
