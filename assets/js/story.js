/* Typewriter effect for the Profile dialogue and the intro player card.
   Markup: a container with [data-typed]; every element with [data-type] inside it
   is typed in order. The closest .line (if any) is revealed when its turn comes.
   A button with [data-skip-typing] (or a click on the container) shows everything. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var CHAR_MS = 16;

  Array.prototype.forEach.call(document.querySelectorAll("[data-typed]"), function (root) {
    var targets = Array.prototype.slice.call(root.querySelectorAll("[data-type]"));
    var skipBtn = document.querySelector("[data-skip-typing='" + (root.id || "") + "']") || root.querySelector("[data-skip-typing]");
    var texts = targets.map(function (el) { return el.textContent.replace(/\s+/g, " ").trim(); });
    var timer = null;
    var finished = false;

    var reveal = function (el) {
      var line = el.closest(".line");
      if (line) line.classList.remove("is-pending");
      el.style.visibility = "";
    };
    var finish = function () {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      targets.forEach(function (el, i) { reveal(el); el.textContent = texts[i]; });
      if (skipBtn) skipBtn.hidden = true;
      root.removeAttribute("aria-busy");
      root.dispatchEvent(new CustomEvent("typing:done"));
    };

    if (reduce) { finish(); return; }

    // Hide everything until it is typed (text stays in the DOM for screen readers via aria-label on root)
    targets.forEach(function (el) {
      var line = el.closest(".line");
      if (line) line.classList.add("is-pending"); else el.style.visibility = "hidden";
    });
    root.setAttribute("aria-busy", "true");

    var typeLine = function (i) {
      if (finished) return;
      if (i >= targets.length) { finish(); return; }
      var el = targets[i], text = texts[i], n = 0;
      reveal(el);
      el.textContent = "";
      var span = document.createElement("span");
      var caret = document.createElement("span");
      caret.className = "caret";
      caret.setAttribute("aria-hidden", "true");
      el.appendChild(span); el.appendChild(caret);
      var tick = function () {
        if (finished) return;
        n += text.charAt(n) === " " ? 2 : 1;
        span.textContent = text.slice(0, n);
        if (n < text.length) { timer = setTimeout(tick, CHAR_MS); }
        else { caret.remove(); el.textContent = text; timer = setTimeout(function () { typeLine(i + 1); }, 420); }
      };
      timer = setTimeout(tick, 120);
    };

    var start = function () { timer = setTimeout(function () { typeLine(0); }, 350); };
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { io.disconnect(); start(); }
      }, { threshold: 0.25 });
      io.observe(root);
    } else { start(); }

    if (skipBtn) skipBtn.addEventListener("click", finish);
    root.addEventListener("click", finish);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" || e.key === "Enter") finish(); });
  });
})();
