/* Bastien Labeste — Portfolio
   Shared behaviour for section pages: top bar, section switcher, sheets,
   image viewer, scroll rows and the back-to-top button. No dependencies. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- Footer year */
  $$("[data-year]").forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* ---------- Top bar: glass background once scrolled, title once the hero title is gone */
  var topbar = $(".topbar");
  if (topbar) {
    var onScroll = function () { topbar.classList.toggle("is-scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    var heroTitle = $(".hub__title, .project-hero h1");
    if (heroTitle && "IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        topbar.classList.toggle("show-title", !entries[0].isIntersecting);
      }, { rootMargin: "-80px 0px 0px 0px" }).observe(heroTitle);
    } else {
      topbar.classList.add("show-title");
    }
  }

  /* ---------- Dialog helpers (switcher, detail sheets) */
  function closeOnBackdrop(dialog) {
    dialog.addEventListener("click", function (e) {
      if (e.target !== dialog) return;
      var r = dialog.getBoundingClientRect();
      var inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside || dialog.classList.contains("viewer")) dialog.close();
    });
    $$("[data-close]", dialog).forEach(function (btn) {
      btn.addEventListener("click", function () { dialog.close(); });
    });
  }
  function openDialog(dialog, opener) {
    if (!dialog || dialog.open) return;
    if (typeof dialog.showModal === "function") dialog.showModal(); else dialog.setAttribute("open", "");
    if (opener) {
      opener.setAttribute("aria-expanded", "true");
      dialog.addEventListener("close", function handler() {
        opener.setAttribute("aria-expanded", "false");
        opener.focus({ preventScroll: true });
        dialog.removeEventListener("close", handler);
      });
    }
  }

  var switcher = $("#switcher");
  if (switcher) {
    closeOnBackdrop(switcher);
    $$("[data-open-switcher]").forEach(function (btn) {
      btn.addEventListener("click", function () { openDialog(switcher, btn); });
    });
  }

  $$("dialog.sheet").forEach(closeOnBackdrop);
  $$("[data-sheet]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      openDialog(document.getElementById(btn.getAttribute("data-sheet")), btn);
    });
  });

  /* ---------- Back to top */
  var toTop = $(".to-top");
  if (toTop) {
    var toggleTop = function () { toTop.classList.toggle("is-visible", window.scrollY > 700); };
    toggleTop();
    window.addEventListener("scroll", toggleTop, { passive: true });
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      var skip = $("#main"); if (skip) skip.focus({ preventScroll: true });
    });
  }

  /* ---------- Horizontal rows (webtoon shelves) */
  $$(".shelf-row").forEach(function (row) {
    var list = $(".covers", row);
    var prev = $("[data-scroll='prev']", row);
    var next = $("[data-scroll='next']", row);
    if (!list || !prev || !next) return;
    var update = function () {
      prev.disabled = list.scrollLeft <= 4;
      next.disabled = list.scrollLeft + list.clientWidth >= list.scrollWidth - 4;
    };
    var step = function (dir) {
      list.scrollBy({ left: dir * list.clientWidth * 0.85, behavior: reduceMotion ? "auto" : "smooth" });
    };
    prev.addEventListener("click", function () { step(-1); });
    next.addEventListener("click", function () { step(1); });
    list.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  });

  /* ---------- Image viewer (galleries and slides) */
  var groups = {};
  $$("[data-lightbox]").forEach(function (el) {
    var name = el.getAttribute("data-lightbox");
    (groups[name] = groups[name] || []).push(el);
  });
  var groupNames = Object.keys(groups);
  if (groupNames.length) {
    var icon = function (path) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + "</svg>"; };
    var viewer = document.createElement("dialog");
    viewer.className = "viewer";
    viewer.setAttribute("aria-label", "Image viewer");
    viewer.innerHTML =
      '<div class="viewer__bar"><span class="viewer__count" aria-live="polite"></span>' +
      '<div class="viewer__tools"><a class="btn btn--sm viewer__link" target="_blank" rel="noopener"></a>' +
      '<button class="btn-icon viewer__fs" type="button" aria-label="Full screen">' + icon('<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>') + "</button>" +
      '<button class="btn-icon" type="button" data-close aria-label="Close">' + icon('<path d="M18 6 6 18M6 6l12 12"/>') + "</button></div></div>" +
      '<div class="viewer__stage"><button class="btn-icon viewer__nav viewer__nav--prev" type="button" aria-label="Previous">' + icon('<path d="m15 18-6-6 6-6"/>') + "</button>" +
      '<img alt="">' +
      '<button class="btn-icon viewer__nav viewer__nav--next" type="button" aria-label="Next">' + icon('<path d="m9 18 6-6-6-6"/>') + "</button></div>" +
      '<div class="viewer__foot"><p class="viewer__caption"></p><ul class="viewer__thumbs" role="list"></ul></div>';
    document.body.appendChild(viewer);
    closeOnBackdrop(viewer);

    var vImg = $(".viewer__stage img", viewer);
    var vCount = $(".viewer__count", viewer);
    var vCaption = $(".viewer__caption", viewer);
    var vLink = $(".viewer__link", viewer);
    var vThumbs = $(".viewer__thumbs", viewer);
    var vPrev = $(".viewer__nav--prev", viewer);
    var vNext = $(".viewer__nav--next", viewer);
    var vFs = $(".viewer__fs", viewer);
    var current = { items: [], index: 0 };

    if (!(document.fullscreenEnabled && viewer.requestFullscreen)) vFs.hidden = true;
    vFs.addEventListener("click", function () {
      if (document.fullscreenElement) document.exitFullscreen(); else viewer.requestFullscreen().catch(function () {});
    });

    var show = function (i) {
      var items = current.items;
      current.index = (i + items.length) % items.length;
      var el = items[current.index];
      var img = el.querySelector("img");
      vImg.classList.remove("is-entering");
      void vImg.offsetWidth;
      vImg.classList.add("is-entering");
      vImg.src = el.getAttribute("href") || el.getAttribute("data-src");
      vImg.alt = (img && img.alt) || el.getAttribute("data-caption") || "";
      vCaption.textContent = el.getAttribute("data-caption") || (img && img.alt) || "";
      vCount.textContent = items.length > 1 ? (current.index + 1) + " / " + items.length : "";
      var link = el.getAttribute("data-viewer-link");
      vLink.href = link || vImg.src;
      vLink.textContent = el.getAttribute("data-viewer-link-label") || "Open full size";
      vPrev.hidden = vNext.hidden = items.length < 2;
      $$("button", vThumbs).forEach(function (b, n) { b.setAttribute("aria-current", n === current.index ? "true" : "false"); });
      var preload = items[(current.index + 1) % items.length];
      if (preload) { var p = new Image(); p.src = preload.getAttribute("href"); }
    };

    var open = function (name, index) {
      current.items = groups[name] || [];
      if (!current.items.length) return;
      vThumbs.innerHTML = "";
      var withThumbs = current.items.some(function (el) { return el.hasAttribute("data-thumb"); });
      if (withThumbs) {
        current.items.forEach(function (el, n) {
          var li = document.createElement("li");
          var b = document.createElement("button");
          b.type = "button";
          b.setAttribute("aria-label", "Show item " + (n + 1));
          var t = document.createElement("img");
          t.src = el.getAttribute("data-thumb"); t.alt = "";
          b.appendChild(t);
          b.addEventListener("click", function () { show(n); });
          li.appendChild(b); vThumbs.appendChild(li);
        });
      }
      show(index || 0);
      if (!viewer.open) viewer.showModal();
    };

    groupNames.forEach(function (name) {
      groups[name].forEach(function (el, n) {
        el.addEventListener("click", function (e) {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
          e.preventDefault();
          open(name, n);
        });
      });
    });
    $$("[data-lightbox-open]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        open(btn.getAttribute("data-lightbox-open"), parseInt(btn.getAttribute("data-index") || "0", 10));
      });
    });

    vPrev.addEventListener("click", function () { show(current.index - 1); });
    vNext.addEventListener("click", function () { show(current.index + 1); });
    viewer.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { show(current.index - 1); e.preventDefault(); }
      else if (e.key === "ArrowRight") { show(current.index + 1); e.preventDefault(); }
      else if (e.key === "Home") { show(0); e.preventDefault(); }
      else if (e.key === "End") { show(current.items.length - 1); e.preventDefault(); }
    });
    var startX = null, startY = null;
    var stage = $(".viewer__stage", viewer);
    stage.addEventListener("pointerdown", function (e) { startX = e.clientX; startY = e.clientY; });
    stage.addEventListener("pointerup", function (e) {
      if (startX === null) return;
      var dx = e.clientX - startX, dy = e.clientY - startY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) show(current.index + (dx < 0 ? 1 : -1));
      startX = null;
    });
    viewer.addEventListener("close", function () {
      if (document.fullscreenElement) document.exitFullscreen();
      vImg.removeAttribute("src");
    });
  }
})();
