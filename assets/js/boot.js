/* Start screen (index.html) and intro player card (intro.html). */
(function () {
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Rising light particles */
  var motes = document.querySelector(".motes");
  if (motes && !reduceMotion) {
    for (var i = 0; i < 34; i++) {
      var m = document.createElement("span");
      var size = 2 + Math.random() * 7;
      m.style.setProperty("--x", (Math.random() * 100) + "%");
      m.style.setProperty("--s", size + "px");
      m.style.setProperty("--b", (size > 6 ? 2 : 0) + "px");
      m.style.setProperty("--o", (0.25 + Math.random() * 0.6).toFixed(2));
      m.style.setProperty("--d", (9 + Math.random() * 12) + "s");
      m.style.setProperty("--delay", (-Math.random() * 20) + "s");
      m.style.setProperty("--dx", (Math.random() * 120 - 60) + "px");
      motes.appendChild(m);
    }
  }

  /* ---------- Intro: show the buttons once the card is typed */
  var typed = document.querySelector(".player [data-typed]");
  var actions = document.querySelector(".player__actions");
  if (typed && actions) {
    var showActions = function () {
      actions.classList.add("is-visible");
      var first = actions.querySelector(".btn--play");
      if (first) first.focus({ preventScroll: true });
    };
    typed.addEventListener("typing:done", showActions);
    if (reduceMotion) showActions();
  }

  /* ---------- Start screen */
  var boot = document.querySelector(".boot[data-boot]");
  if (!boot) return;
  var press = boot.querySelector(".press");
  var pressBtn = boot.querySelector(".press__button");
  var users = boot.querySelector(".users");
  var list = Array.prototype.slice.call(users.querySelectorAll(".user"));
  var desc = users.querySelector(".users__desc");
  var action = users.querySelector(".users__action");
  var line = document.querySelector(".reveal-line");
  var active = Math.max(0, list.findIndex(function (u) { return u.hasAttribute("data-default"); }));
  var stage = "press";

  function selectUser(i, focus) {
    active = (i + list.length) % list.length;
    list.forEach(function (u, n) {
      u.setAttribute("aria-selected", n === active ? "true" : "false");
      u.tabIndex = n === active ? 0 : -1;
    });
    var u = list[active];
    desc.textContent = u.getAttribute("data-desc");
    action.textContent = u.getAttribute("data-action");
    action.href = u.getAttribute("data-href");
    if (u.hasAttribute("data-external")) { action.target = "_blank"; action.rel = "noopener"; }
    else { action.removeAttribute("target"); action.removeAttribute("rel"); }
    if (focus) u.focus();
  }

  function go(href, external) {
    if (external) { window.open(href, "_blank", "noopener"); return; }
    if (href.indexOf("intro.html") === -1 || reduceMotion) { window.location.href = href; return; }
    stage = "leaving";
    boot.classList.add("is-fading");
    setTimeout(function () { line.classList.add("is-visible"); }, 600);
    setTimeout(function () { window.location.href = href; }, 2300);
  }

  function powerOn() {
    if (stage !== "press") return;
    stage = "users";
    var reveal = function () {
      press.hidden = true;
      users.hidden = false;
      users.classList.add("is-entering");
      selectUser(active, true);
    };
    if (reduceMotion) { reveal(); return; }
    press.classList.add("is-leaving");
    setTimeout(reveal, 850);
  }

  pressBtn.addEventListener("click", powerOn);
  document.addEventListener("keydown", function (e) {
    if (e.target.closest && e.target.closest(".boot-skip")) return;
    if (stage === "press") {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var isPress = e.key.length === 1 || /^(Enter|Arrow(Left|Right|Up|Down))$/.test(e.key);
      if (!isPress) return;
      e.preventDefault();
      powerOn();
      return;
    }
    if (stage !== "users") return;
    if (e.key === "ArrowRight") { selectUser(active + 1, true); e.preventDefault(); }
    else if (e.key === "ArrowLeft") { selectUser(active - 1, true); e.preventDefault(); }
    else if (e.key === "Enter" && e.target.classList && e.target.classList.contains("user")) {
      var u = list[active];
      go(u.getAttribute("data-href"), u.hasAttribute("data-external"));
      e.preventDefault();
    }
  });

  list.forEach(function (u, n) {
    u.addEventListener("click", function () {
      if (n === active) go(u.getAttribute("data-href"), u.hasAttribute("data-external"));
      else selectUser(n, false);
    });
  });
  action.addEventListener("click", function (e) {
    var u = list[active];
    if (u.hasAttribute("data-external")) return;
    e.preventDefault();
    go(u.getAttribute("data-href"), false);
  });
})();
