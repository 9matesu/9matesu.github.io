(function () {
  "use strict";

  var scroller = document.getElementById("scroller");
  var cover = document.getElementById("cover");
  var ficha = document.getElementById("ficha");
  var lines = Array.prototype.slice.call(document.querySelectorAll(".cover .line"));
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var GRAVITY = 1800;
  var states = lines.map(function () { return null; });

  var released = false;
  var sheet = false;
  var lock = false;

  function renderState(s) {
    s.el.style.transform =
      "translate(" + (s.cx - s.w / 2) + "px," + (s.cy - s.h / 2) + "px)" +
      " rotate(" + s.a + "rad)";
  }

  function supportGround(s) {
    var ground = cover.clientHeight - s.h / 2 - 10;
    states.forEach(function (o) {
      if (!o || o === s) return;
      if (o.cy <= s.cy + 6) return;
      var overlap =
        Math.min(s.cx + s.w / 2, o.cx + o.w / 2) -
        Math.max(s.cx - s.w / 2, o.cx - o.w / 2);
      if (overlap > 44) ground = Math.min(ground, o.cy - o.h / 2 - s.h / 2);
    });
    return ground;
  }

  function releaseAll() {
    var W = cover.clientWidth;
    var small = W < 700;
    var baseX = (small ? 0.5 : 0.6) * W;
    var floor = cover.clientHeight - 10;

    var sizes = lines.map(function (el) {
      return { w: el.offsetWidth, h: el.offsetHeight };
    });
    var total = sizes.reduce(function (acc, s) { return acc + s.h + 3; }, 0);
    var top = reduced ? 0 : -total - 24;
    var cumulative = 0;

    lines.forEach(function (el, i) {
      el.classList.add("is-on");
      var w = sizes[i].w;
      var h = sizes[i].h;
      var cx = baseX + (small ? Math.random() * 16 - 8 : Math.random() * 44 - 22);
      var cy;
      if (reduced) {
        cy = floor - cumulative - h / 2;
        cumulative += h + 3;
      } else {
        cy = top + h / 2;
        top += h + 3;
      }
      var targetA = (Math.random() - 0.5) * 0.1;
      var s = {
        el: el,
        w: w,
        h: h,
        cx: cx,
        cy: cy,
        vx: reduced ? 0 : (Math.random() - 0.5) * (small ? 70 : 220),
        vy: reduced ? 0 : Math.random() * 60,
        a: reduced ? targetA : (Math.random() - 0.5) * 0.24,
        va: reduced ? 0 : (Math.random() - 0.5) * 1.6,
        targetA: targetA,
        settled: false
      };
      states[i] = s;
      renderState(s);
    });
  }

  function hideAll() {
    lines.forEach(function (el, i) {
      el.classList.remove("is-on");
      el.style.transform = "";
      states[i] = null;
    });
  }

  function renderChrome() {
    scroller.classList.toggle("at-sheet", sheet);
    cover.classList.toggle("is-started", released || sheet);
  }

  function go(dir) {
    if (lock) return;
    lock = true;
    setTimeout(function () { lock = false; }, 300);

    if (dir > 0) {
      if (sheet) return;
      if (!released) {
        released = true;
        releaseAll();
      } else {
        sheet = true;
        if (window.__sheetEnter) window.__sheetEnter();
      }
    } else {
      if (sheet) {
        sheet = false;
      } else if (released) {
        released = false;
        hideAll();
      }
    }
    renderChrome();
  }

  window.__coverGoBack = function () { go(-1); };

  function inOverlay(target) {
    return target && target.closest && target.closest(".ficha-inner, .rfc-page");
  }

  function sheetMode() {
    return scroller.classList.contains("at-sheet");
  }

  window.addEventListener("wheel", function (e) {
    if (inOverlay(e.target)) return;
    e.preventDefault();
    if (sheetMode()) {
      var res = window.__sheetWheel && window.__sheetWheel(e);
      if (res === "exit") go(-1);
      return;
    }
    go(e.deltaY > 0 ? 1 : -1);
  }, { passive: false });

  var touchY = null;
  window.addEventListener("touchstart", function (e) {
    touchY = e.touches[0].clientY;
  }, { passive: true });

  window.addEventListener("touchmove", function (e) {
    if (!inOverlay(e.target)) e.preventDefault();
  }, { passive: false });

  window.addEventListener("touchend", function (e) {
    if (touchY === null) return;
    var dy = touchY - e.changedTouches[0].clientY;
    touchY = null;
    if (sheetMode() && window.__sheetAtFit && !window.__sheetAtFit()) return;
    if (Math.abs(dy) > 48) go(dy > 0 ? 1 : -1);
  }, { passive: true });

  window.addEventListener("keydown", function (e) {
    if ((ficha && ficha.open) || document.querySelector(".rfc-page.is-open")) return;
    if (sheetMode()) return;
    if (e.key === "ArrowDown" || e.key === "PageDown") {
      e.preventDefault();
      go(1);
    } else if (e.key === "ArrowUp" || e.key === "PageUp") {
      e.preventDefault();
      go(-1);
    }
  });

  var lastT = 0;
  function tick(t) {
    var dt = Math.min(0.033, (t - lastT) / 1000 || 0.016);
    lastT = t;

    states.forEach(function (s) {
      if (!s || s.settled) return;

      s.vy += GRAVITY * dt;
      s.cx += s.vx * dt;
      s.cy += s.vy * dt;
      s.a += s.va * dt;
      s.a += (s.targetA - s.a) * Math.min(1, dt * 4);
      s.va *= Math.pow(0.02, dt);

      var m = cover.clientWidth < 700 ? 4 : 16;
      if (s.cx < s.w / 2 - m) {
        s.cx = s.w / 2 - m;
        s.vx = Math.abs(s.vx) * 0.5;
      } else if (s.cx > cover.clientWidth - s.w / 2 + m) {
        s.cx = cover.clientWidth - s.w / 2 + m;
        s.vx = -Math.abs(s.vx) * 0.5;
      }

      var ground = supportGround(s);
      if (s.cy >= ground) {
        s.cy = ground;
        if (s.vy > 320) {
          states.forEach(function (o) {
            if (!o || o === s || !o.settled) return;
            var ov =
              Math.min(s.cx + s.w / 2, o.cx + o.w / 2) -
              Math.max(s.cx - s.w / 2, o.cx - o.w / 2);
            if (ov > 44) {
              o.settled = false;
              o.vy = 0;
            }
          });
          s.vy = -s.vy * 0.18;
          s.vx += (Math.random() - 0.5) * 70;
          s.va = (Math.random() - 0.5) * 1.4;
        } else {
          s.vy = 0;
          s.vx *= Math.exp(-6 * dt);
          if (Math.abs(s.vx) < 3) s.vx = 0;
          if (Math.abs(s.vx) < 25 && Math.abs(s.va) < 0.2 && Math.abs(s.a - s.targetA) < 0.03) {
            s.vx = 0;
            s.va = 0;
            s.a = s.targetA;
            s.settled = true;
            renderState(s);
            return;
          }
        }
      }
      renderState(s);
    });

    requestAnimationFrame(tick);
  }

  renderChrome();
  requestAnimationFrame(tick);
  released = true;
  releaseAll();
  renderChrome();
})();
