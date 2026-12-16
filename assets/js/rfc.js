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

  function parseAndRenderRfcText(rawText) {
    const textEl = document.getElementById("rfc-text");
    const tocListEl = document.getElementById("toc-list");
    const lines = rawText.split(/\r?\n/);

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

    if (sections.length === 0) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = "#rfc-text";
      a.textContent = "Full Text";
      li.appendChild(a);
      tocListEl.appendChild(li);
      return;
    }

    sections.forEach(sec => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = `#${sec.id}`;
      a.textContent = sec.label;
      if (sec.isSub) {
        a.classList.add("toc-sub");
      }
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

    activeTocLinks.forEach(item => {
      if (item.id === currentId) {
        item.link.classList.add("active");
      } else {
        item.link.classList.remove("active");
      }
    });
  }

  async function loadFullRfcText(rfcNumber) {
    const textEl = document.getElementById("rfc-text");
    const tocListEl = document.getElementById("toc-list");

    if (textCache.has(rfcNumber)) {
      parseAndRenderRfcText(textCache.get(rfcNumber));
      return;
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
      parseAndRenderRfcText(rawText);
    } catch (err) {
      textEl.textContent = `Unable to load inline text for RFC ${rfcNumber}. Open ${primaryUrl} directly.`;
    }
  }

  function renderRfc(item) {
    const url = `https://www.rfc-editor.org/rfc/rfc${item.number}.txt`;

    document.getElementById("today-date").textContent = formatDate(item.date);

    const linkEl = document.getElementById("rfc-link");
    linkEl.textContent = `RFC ${item.number} — ${item.title}`;
    linkEl.href = url;

    const pointsEl = document.getElementById("rfc-points");
    pointsEl.innerHTML = "";
    item.summary.forEach(point => {
      const li = document.createElement("li");
      li.textContent = point;
      pointsEl.appendChild(li);
    });

    loadFullRfcText(item.number);
  }

  async function init() {
    page.addEventListener("scroll", updateActiveTocOnScroll, { passive: true });
    try {
      const response = await fetch("assets/data/rfc-hoje.json", { cache: "no-cache" });
      if (!response.ok) throw new Error("Fetch failed");
      renderRfc(await response.json());
    } catch (err) {
      document.getElementById("rfc-text").textContent = "Unable to load today's RFC.";
    }
  }

  init();
})();
