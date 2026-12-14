(function () {
  "use strict";
  var cfg = window.PP || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Sends a form through the form service named in site.json (Web3Forms), so the visitor never leaves the page.
  function send(data, subject) {
    if (!cfg.FORM_ENDPOINT) return Promise.reject(new Error("no endpoint"));
    if (cfg.FORM_KEY) { data.append("access_key", cfg.FORM_KEY); data.append("subject", subject); data.append("from_name", "Presence Pro website"); }
    return fetch(cfg.FORM_ENDPOINT, { method: "POST", headers: { Accept: "application/json" }, body: data })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || j.success === false) throw new Error(j.message || r.status); }); });
  }
  window.PPsend = send;

  // mobile menu and the Industries dropdown (hover works by CSS; this is for touch and keyboard)
  var nav = $("#nav"), links = $("#links"), btn = $("#menuBtn");
  if (btn && links) {
    btn.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("a", links).forEach(function (a) { a.addEventListener("click", function () { links.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); }); });
  }
  $$(".dd").forEach(function (dd) {
    var b = $(".dd-b", dd);
    b.addEventListener("click", function () { var o = dd.classList.toggle("open"); b.setAttribute("aria-expanded", o ? "true" : "false"); });
    document.addEventListener("click", function (e) { if (!dd.contains(e.target)) { dd.classList.remove("open"); b.setAttribute("aria-expanded", "false"); } });
    dd.addEventListener("keydown", function (e) { if (e.key === "Escape") { dd.classList.remove("open"); b.setAttribute("aria-expanded", "false"); b.focus(); } });
  });

  // scroll reveal
  var rv = $$(".rv");
  if (reduce || !("IntersectionObserver" in window)) { rv.forEach(function (e) { e.classList.add("on"); }); }
  else {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } }); }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    rv.forEach(function (e) { io.observe(e); });
  }

  // accessible tabs (homepage example answers)
  $$("[data-tabs]").forEach(function (box) {
    var tabs = $$("[role=tab]", box), panels = $$("[role=tabpanel]", box);
    function pick(i, focus) {
      tabs.forEach(function (t, j) { t.setAttribute("aria-selected", j === i ? "true" : "false"); t.tabIndex = j === i ? 0 : -1; });
      panels.forEach(function (p, j) { p.hidden = j !== i; });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { pick(i); });
      t.addEventListener("keydown", function (e) {
        var k = e.key, n = tabs.length;
        if (k === "ArrowRight") { e.preventDefault(); pick((i + 1) % n, true); }
        else if (k === "ArrowLeft") { e.preventDefault(); pick((i + n - 1) % n, true); }
        else if (k === "Home") { e.preventDefault(); pick(0, true); }
        else if (k === "End") { e.preventDefault(); pick(n - 1, true); }
      });
    });
  });

  // forms: register interest and contact
  function wire(form, subjectOf, okText) {
    if (!form) return;
    var msg = $(".msg", form.parentNode), button = $("button[type=submit]", form);
    var say = function (kind, text) { msg.className = "msg " + kind; msg.textContent = text; };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = new FormData(form);
      if (d.get("hp")) return;                                        // a bot filled the hidden field
      var email = String(d.get("email") || "").trim();
      var missing = $$("[required]", form).some(function (f) { return !String(f.value || "").trim(); });
      if (missing || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { say("err", "Please fill in the highlighted fields with a valid email address."); return; }
      d.delete("hp");
      button.disabled = true; say("ok", "Sending…");
      send(d, subjectOf(d)).then(function () { form.reset(); applySector(); say("ok", okText(email)); })
        .catch(function () { say("err", "Sorry, that did not send. Please email " + cfg.EMAIL + " instead."); })
        .then(function () { button.disabled = false; });
    });
  }
  var reg = $("#registerForm");
  function applySector() {
    var s = (new URLSearchParams(window.location.search).get("sector") || "").toLowerCase();
    var sel = reg && reg.elements.sector;
    if (!sel) return;
    var map = { healthcare: "Private healthcare", education: "Private or international education" };
    if (map[s]) sel.value = map[s];
  }
  applySector();
  wire(reg, function (d) { return "Presence Pro interest: " + (d.get("organisation") || "") + " (" + (d.get("sector") || "") + ")"; },
    function (email) { return "Thank you. We have your details and will write to " + email + " when we open for your industry."; });
  wire($("#contactForm"), function (d) { return "Presence Pro enquiry from " + (d.get("name") || ""); },
    function (email) { return "Thanks, your message has been sent. We will reply to " + email + "."; });
})();
