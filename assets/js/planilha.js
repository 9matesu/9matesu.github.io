(function () {
  "use strict";

  var SERVICES = {
    design: { label: "design gráfico", short: "design" },
    musica: { label: "produção musical", short: "música" },
    mix: { label: "mixagem e masterização", short: "mix" },
    dev: { label: "desenvolvimento", short: "dev" }
  };

  /* Uma cor por linha, na sequência da referência. */
  var SPECTRUM = [
    "#e2589b", "#d62d78", "#b8338f", "#8a3fb8",
    "#5f45c9", "#2f63d0", "#1f8fd0", "#22a8c4",
    "#2aa88c", "#4aa83c", "#c9b62a", "#e0862a",
    "#e2582a", "#d63b3b"
  ];

  var START_YEAR = 2019;
  var YEARS = 8;

  function normalise(item) {
    var precise = !!item.d;
    var y, m;
    if (precise) {
      var parts = item.d.split("-");
      y = +parts[0];
      m = +parts[1] - 1;
    } else {
      y = +item.y;
      m = 0;
    }
    return {
      title: item.t,
      services: item.s || [],
      img: item.img || "",
      url: item.u || "",
      precise: precise,
      year: y,
      key: y * 12 + m,
      sort: precise ? y * 10000 + (m + 1) * 100 + (+parts[2]) : y * 10000 + 101,
      start: 96 - ((y - START_YEAR) * 12 + m) - (precise ? 1 : 12),
      dur: precise ? 1 : 12,
      dateLabel: precise ? item.d.split("-").reverse().join("/") : String(y)
    };
  }

  function label(services) {
    return services.map(function (s) { return SERVICES[s].label; }).join(" + ");
  }

  function shortLabel(services) {
    return services.map(function (s) { return SERVICES[s].short; }).join(" · ");
  }

  var data = (window.DADOS || [])
    .map(normalise)
    .sort(function (a, b) {
      return b.sort - a.sort || a.title.localeCompare(b.title);
    });

  var rows = document.getElementById("rows");
  var ficha = document.getElementById("ficha");
  var fichaBody = document.getElementById("ficha-body");

  // cabeçalho: anos, nome do mês e número do mês, repetidos
  var MONTH_NUMS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  var MONTH_NAMES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  var years = document.getElementById("years");
  var names = document.getElementById("names");
  var nums = document.getElementById("nums");
  for (var y = START_YEAR + YEARS - 1; y >= START_YEAR; y--) {
    var b = document.createElement("b");
    b.textContent = y;
    years.appendChild(b);
    for (var mi = 11; mi >= 0; mi--) {
      var nm = document.createElement("span");
      nm.textContent = MONTH_NAMES[mi];
      names.appendChild(nm);
      var n = document.createElement("span");
      n.textContent = MONTH_NUMS[mi];
      nums.appendChild(n);
    }
  }

  function openFicha(item) {
    fichaBody.innerHTML = "";

    var close = document.createElement("button");
    close.type = "button";
    close.className = "ficha-close";
    close.setAttribute("aria-label", "fechar");
    close.textContent = "";
    close.addEventListener("click", function () { ficha.close(); });
    fichaBody.appendChild(close);

    if (item.img) {
      var img = document.createElement("img");
      img.className = "ficha-img";
      img.src = item.img;
      img.alt = item.title;
      img.loading = "lazy";
      fichaBody.appendChild(img);
    }

    var h = document.createElement("h2");
    h.className = "ficha-title";
    h.id = "ficha-title";
    h.textContent = item.title;
    fichaBody.appendChild(h);

    var dl = document.createElement("dl");
    dl.className = "ficha-meta";
    addMeta(dl, "data", item.dateLabel);
    addMeta(dl, "serviço", label(item.services));
    fichaBody.appendChild(dl);

    if (item.url) {
      var a = document.createElement("a");
      a.className = "ficha-link";
      a.href = item.url;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = item.url.replace(/^https?:\/\//, "").replace(/\/$/, "");
      fichaBody.appendChild(a);
    }

    if (!ficha.open) {
      ficha.showModal();
      ficha.focus();
    }
  }

  function addMeta(dl, term, value) {
    var div = document.createElement("div");
    var dt = document.createElement("dt");
    dt.textContent = term;
    var dd = document.createElement("dd");
    dd.textContent = value;
    div.appendChild(dt);
    div.appendChild(dd);
    dl.appendChild(div);
  }

  function addBar(track, start, dur, color, light) {
    var bar = document.createElement("span");
    bar.className = "bar" + (light ? " is-light" : "");
    bar.style.setProperty("--s", start);
    bar.style.setProperty("--d", dur);
    bar.style.setProperty("--c", color);
    track.appendChild(bar);
  }

  data.forEach(function (item, i) {
    var color = SPECTRUM[i % SPECTRUM.length];

    var row = document.createElement("div");
    row.className = "row";
    row.setAttribute("role", "button");
    row.setAttribute("tabindex", "0");

    var title = document.createElement("span");
    title.className = "row-title";
    title.textContent = item.title;
    row.appendChild(title);

    var track = document.createElement("span");
    track.className = "row-track";
    // a faixa clara cobre o ano; a barra sólida cobre o mês, por cima
    if (item.precise) addBar(track, (item.year - START_YEAR) * 12, 12, color, true);
    addBar(track, item.start, item.dur, color, false);
    row.appendChild(track);

    var svc = document.createElement("span");
    svc.className = "row-svc";
    svc.textContent = shortLabel(item.services);
    row.appendChild(svc);

    row.addEventListener("click", function () { openFicha(item); });
    row.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openFicha(item);
      }
    });
    rows.appendChild(row);
  });

  ficha.addEventListener("click", function (e) {
    if (e.target === ficha) ficha.close();
  });

  /* Planilha como canvas: cabe na tela, scroll faz zoom no cursor, arrastar move. */
  var area = document.getElementById("sheet-area");
  var sheet = document.getElementById("sheet");
  var scrollerEl = document.getElementById("scroller");

  var scale = 1;
  var fitScale = 1;
  var userZoomed = false;
  var offset = { x: 0, y: 0 };
  var suppressClickUntil = 0;

  function computeFit() {
    return Math.max(
      area.clientWidth / sheet.offsetWidth,
      area.clientHeight / sheet.offsetHeight
    );
  }

  function clampOffset() {
    var spanX = area.clientWidth - sheet.offsetWidth * scale;
    var spanY = area.clientHeight - sheet.offsetHeight * scale;
    offset.x = Math.min(Math.max(spanX, 0), Math.max(Math.min(spanX, 0), offset.x));
    offset.y = Math.min(Math.max(spanY, 0), Math.max(Math.min(spanY, 0), offset.y));
  }

  function applyTransform() {
    sheet.style.transform =
      "translate(" + offset.x + "px," + offset.y + "px) scale(" + scale + ")";
  }

  function resetView() {
    userZoomed = false;
    scale = fitScale;
    offset.x = 0;
    offset.y = (area.clientHeight - sheet.offsetHeight * scale) / 2;
    clampOffset();
    applyTransform();
  }

  function fit() {
    var k = computeFit();
    if (!isFinite(k) || k <= 0) return;
    fitScale = k;
    if (!userZoomed || scale < fitScale) {
      resetView();
    } else {
      clampOffset();
      applyTransform();
    }
  }

  function zoomAt(mx, my, factor) {
    var maxScale = Math.max(fitScale * 4, Math.min(12, fitScale * 24));
    var ns = Math.min(maxScale, Math.max(fitScale, scale * factor));
    if (ns === scale) return;
    var px = (mx - offset.x) / scale;
    var py = (my - offset.y) / scale;
    scale = ns;
    offset.x = mx - px * scale;
    offset.y = my - py * scale;
    userZoomed = scale > fitScale + 0.001;
    clampOffset();
    applyTransform();
  }

  window.__sheetEnter = function () {
    fitScale = computeFit();
    scale = Math.max(fitScale, 1);
    userZoomed = scale > fitScale + 0.001;
    offset.x = 0;
    offset.y = 0;
    clampOffset();
    applyTransform();
  };

  window.__sheetAtFit = function () { return !userZoomed; };

  var upAccum = 0;
  var upAccumT = 0;
  var cooldownUntil = 0;

  window.__sheetWheel = function (e) {
    var r = area.getBoundingClientRect();
    if (e.deltaY > 0 && !userZoomed) {
      var now = Date.now();
      if (now < cooldownUntil) return true;
      if (now - upAccumT > 600) upAccum = 0;
      upAccumT = now;
      upAccum += e.deltaY;
      if (upAccum < 400) return true;
      upAccum = 0;
      resetView();
      return "exit";
    }
    upAccum = 0;
    var wasZoomed = userZoomed;
    zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * 0.0025));
    if (wasZoomed && !userZoomed) cooldownUntil = Date.now() + 700;
    return true;
  };

  // arrastar move o canvas; clique sem arrastar continua abrindo a ficha
  var pointers = new Map();
  var panStart = null;
  var panMoved = false;
  var pinchDist = 0;

  area.addEventListener("pointerdown", function (e) {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) {
      panStart = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
      panMoved = false;
    } else if (pointers.size === 2) {
      var pts = Array.from(pointers.values());
      pinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      panStart = null;
      panMoved = true;
      suppressClickUntil = Date.now() + 400;
    }
  });

  window.addEventListener("pointermove", function (e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.size === 2) {
      var pts = Array.from(pointers.values());
      var d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (pinchDist > 0 && d > 0) {
        var r = area.getBoundingClientRect();
        zoomAt(
          (pts[0].x + pts[1].x) / 2 - r.left,
          (pts[0].y + pts[1].y) / 2 - r.top,
          d / pinchDist
        );
      }
      pinchDist = d;
      panMoved = true;
      suppressClickUntil = Date.now() + 400;
      return;
    }

    if (panStart && pointers.size === 1) {
      var dx = e.clientX - panStart.x;
      var dy = e.clientY - panStart.y;
      if (!panMoved && Math.hypot(dx, dy) > 5) panMoved = true;
      if (panMoved) {
        offset.x = panStart.ox + dx;
        offset.y = panStart.oy + dy;
        clampOffset();
        applyTransform();
        area.style.cursor = "grabbing";
      }
    }
  });

  function endPointer(e) {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinchDist = 0;
    if (pointers.size === 0) {
      if (panMoved) suppressClickUntil = Date.now() + 350;
      panStart = null;
      panMoved = false;
      area.style.cursor = "";
    }
  }
  window.addEventListener("pointerup", endPointer);
  window.addEventListener("pointercancel", endPointer);

  area.addEventListener("click", function (e) {
    if (Date.now() < suppressClickUntil) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  window.addEventListener("keydown", function (e) {
    if (!scrollerEl.classList.contains("at-sheet")) return;
    if ((ficha && ficha.open) || document.querySelector(".rfc-page.is-open")) return;
    var cx = area.clientWidth / 2;
    var cy = area.clientHeight / 2;
    if (e.key === "ArrowUp" || e.key === "PageUp" || e.key === "+" || e.key === "=") {
      e.preventDefault();
      zoomAt(cx, cy, 1.18);
    } else if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === "-") {
      e.preventDefault();
      if (!userZoomed) {
        resetView();
        if (window.__coverGoBack) window.__coverGoBack();
      } else {
        zoomAt(cx, cy, 0.85);
      }
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      offset.x += 80;
      clampOffset();
      applyTransform();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      offset.x -= 80;
      clampOffset();
      applyTransform();
    }
  });

  window.addEventListener("resize", fit);
  window.addEventListener("load", fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  fit();
})();
