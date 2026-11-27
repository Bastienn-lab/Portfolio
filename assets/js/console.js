/* Console home (home.html, projects.html).
   ← / → (or swipe) to browse the tiles, Enter or a second click to open.
   The page remembers the last tile you looked at, like the PS5 does,
   and home.html#career-plan opens with that tile selected. */
(function () {
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var shelf = document.querySelector(".shelf");
  if (!shelf) return;

  var track = shelf.querySelector(".shelf__track");
  var items = Array.prototype.slice.call(track.querySelectorAll(".shelf__item"));
  var tiles = items.map(function (li) { return li.querySelector(".game-tile"); });
  var scenes = Array.prototype.slice.call(document.querySelectorAll(".scene"));
  var info = document.querySelector(".game-info");
  var title = info.querySelector(".game-info__title");
  var desc = info.querySelector(".game-info__desc");
  var play = info.querySelector(".btn--play");
  var moreBtn = info.querySelector("[data-more-toggle]");
  var moreMenu = document.getElementById("more-menu");
  var cover = document.querySelector(".game-cover");
  var coverImg = cover ? cover.querySelector("img") : null;
  var coverVersion = cover ? cover.querySelector("[data-version]") : null;
  var storeKey = "console:" + (document.body.getAttribute("data-console") || "home");
  var index = 0;
  var first = true;

  function px(name) { return parseFloat(getComputedStyle(shelf).getPropertyValue(name)) || 0; }

  function layout() {
    var sm = px("--sm"), gap = px("--gap"), anchor = px("--anchor");
    var shift = anchor * (sm + gap) - index * (sm + gap);
    track.style.setProperty("--shift", shift + "px");
  }

  function closeMenus(except) {
    document.querySelectorAll(".menu").forEach(function (m) {
      if (m === except) return;
      m.hidden = true;
      var t = document.querySelector("[aria-controls='" + m.id + "']");
      if (t) t.setAttribute("aria-expanded", "false");
    });
  }

  function fillMore(li) {
    if (!moreBtn || !moreMenu) return;
    var links = [];
    try { links = JSON.parse(li.getAttribute("data-more") || "[]"); } catch (e) { links = []; }
    moreMenu.innerHTML = "";
    links.forEach(function (l) {
      var a = document.createElement("a");
      a.href = l.href;
      a.textContent = l.label;
      if (l.download) a.setAttribute("download", "");
      if (/^https?:/.test(l.href)) { a.target = "_blank"; a.rel = "noopener"; }
      var row = document.createElement("li");
      row.appendChild(a);
      moreMenu.appendChild(row);
    });
    moreBtn.hidden = links.length === 0;
  }

  function select(i, opts) {
    opts = opts || {};
    i = Math.max(0, Math.min(items.length - 1, i));
    var changed = i !== index || first;
    index = i;
    var li = items[i];
    items.forEach(function (item, n) {
      var on = n === i;
      item.classList.toggle("is-selected", on);
      tiles[n].setAttribute("aria-selected", on ? "true" : "false");
      tiles[n].tabIndex = on ? 0 : -1;
    });
    scenes.forEach(function (s) { s.classList.toggle("is-active", s.getAttribute("data-scene") === li.getAttribute("data-id")); });
    layout();
    if (opts.focus) tiles[i].focus({ preventScroll: true });
    if (!changed) return;

    var apply = function () {
      title.textContent = li.getAttribute("data-title");
      desc.textContent = li.getAttribute("data-desc");
      play.href = li.getAttribute("data-href");
      play.setAttribute("aria-label", "Open " + li.querySelector(".game-name").textContent);
      fillMore(li);
      if (cover) {
        cover.href = li.getAttribute("data-href");
        coverImg.src = li.getAttribute("data-cover");
        coverImg.alt = "Preview of the " + li.querySelector(".game-name").textContent + " page";
        if (coverVersion) coverVersion.textContent = li.getAttribute("data-version") || "Version 2.0";
      }
      info.classList.remove("is-changing");
    };
    closeMenus();
    if (first || reduceMotion) { apply(); }
    else { info.classList.add("is-changing"); setTimeout(apply, 140); }
    first = false;
    try { sessionStorage.setItem(storeKey, li.getAttribute("data-id")); } catch (e) {}
    if (history.replaceState) history.replaceState(null, "", "#" + li.getAttribute("data-id"));
  }

  function open() { window.location.href = items[index].getAttribute("data-href"); }

  // Initial tile: #hash > remembered > data-default > first
  var wanted = (location.hash || "").slice(1);
  if (!wanted) { try { wanted = sessionStorage.getItem(storeKey) || ""; } catch (e) {} }
  var start = items.findIndex(function (li) { return li.getAttribute("data-id") === wanted; });
  if (start < 0) start = items.findIndex(function (li) { return li.hasAttribute("data-default"); });
  track.style.transition = "none";
  select(start < 0 ? 0 : start);
  void track.offsetWidth;
  track.style.transition = "";

  tiles.forEach(function (tile, n) {
    tile.addEventListener("click", function () {
      if (n === index) open(); else select(n);
    });
  });

  document.addEventListener("keydown", function (e) {
    var tag = (document.activeElement && document.activeElement.tagName) || "";
    if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
    var inMenu = document.activeElement && document.activeElement.closest(".menu");
    if (e.key === "Escape") { closeMenus(); return; }
    if (inMenu) return;
    if (e.key === "ArrowRight") { select(index + 1, { focus: shelf.contains(document.activeElement) }); e.preventDefault(); }
    else if (e.key === "ArrowLeft") { select(index - 1, { focus: shelf.contains(document.activeElement) }); e.preventDefault(); }
    else if (e.key === "Home" && shelf.contains(document.activeElement)) { select(0, { focus: true }); e.preventDefault(); }
    else if (e.key === "End" && shelf.contains(document.activeElement)) { select(items.length - 1, { focus: true }); e.preventDefault(); }
    else if (e.key === "Enter" && (document.activeElement === document.body || document.activeElement === tiles[index])) { open(); e.preventDefault(); }
  });

  // Swipe anywhere on the console to browse
  var sx = null, sy = null, st = 0;
  var surface = document.querySelector(".console");
  surface.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse") return;
    sx = e.clientX; sy = e.clientY; st = Date.now();
  });
  surface.addEventListener("pointerup", function (e) {
    if (sx === null) return;
    var dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2 && Date.now() - st < 800) {
      select(index + (dx < 0 ? 1 : -1));
    }
    sx = null;
  });
  surface.addEventListener("pointercancel", function () { sx = null; });

  // Trackpad horizontal scroll
  var wheelLock = 0;
  window.addEventListener("wheel", function (e) {
    if (Math.abs(e.deltaX) < Math.abs(e.deltaY) || Math.abs(e.deltaX) < 18) return;
    var now = Date.now();
    if (now - wheelLock < 420) return;
    wheelLock = now;
    select(index + (e.deltaX > 0 ? 1 : -1));
  }, { passive: true });

  window.addEventListener("resize", layout);
  window.addEventListener("hashchange", function () {
    var n = items.findIndex(function (li) { return li.getAttribute("data-id") === location.hash.slice(1); });
    if (n >= 0 && n !== index) select(n);
  });

  // Menus (CV download, more options)
  document.querySelectorAll("[aria-controls][data-menu]").forEach(function (btn) {
    var menu = document.getElementById(btn.getAttribute("aria-controls"));
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var willOpen = menu.hidden;
      closeMenus(menu);
      menu.hidden = !willOpen;
      btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
      if (willOpen) { var a = menu.querySelector("a"); if (a) a.focus(); }
    });
  });
  document.addEventListener("click", function (e) { if (!e.target.closest(".menu")) closeMenus(); });

  // Clock
  var clock = document.querySelector(".clock");
  if (clock) {
    var tick = function () {
      var d = new Date();
      var hh = d.getHours(), mm = d.getMinutes();
      clock.textContent = hh + ":" + (mm < 10 ? "0" : "") + mm;
      clock.setAttribute("datetime", d.toISOString());
    };
    tick();
    setInterval(tick, 10000);
  }

  // Floating PlayStation shapes
  var shapes = document.querySelector(".shapes");
  if (shapes && !reduceMotion) {
    var glyphs = ["○", "✕", "□", "△"];
    for (var k = 0; k < 14; k++) {
      var s = document.createElement("span");
      s.textContent = glyphs[k % 4];
      s.style.setProperty("--x", (Math.random() * 96) + "%");
      s.style.setProperty("--y", (Math.random() * 92) + "%");
      s.style.setProperty("--s", (12 + Math.random() * 20) + "px");
      s.style.setProperty("--o", (0.25 + Math.random() * 0.45).toFixed(2));
      s.style.setProperty("--d", (14 + Math.random() * 14) + "s");
      s.style.setProperty("--delay", (-Math.random() * 20) + "s");
      s.style.setProperty("--dx", (Math.random() * 160 - 80) + "px");
      s.style.setProperty("--dy", (Math.random() * 160 - 80) + "px");
      shapes.appendChild(s);
    }
  }
})();
