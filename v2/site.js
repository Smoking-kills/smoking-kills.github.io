/* ملف مشترك لكل صفحات /v2/: حماية منع التحديد والنسخ، وتمييز القسم الحالي.
   المحتوى نفسه موجود في HTML، فالصفحة تعمل حتى لو توقف هذا الملف. */
(function () {
  "use strict";
  ["contextmenu", "copy", "cut", "selectstart", "dragstart"].forEach(function (ev) {
    document.addEventListener(ev, function (e) { e.preventDefault(); });
  });
  document.addEventListener("keydown", function (e) {
    var k = (e.key || "").toLowerCase();
    if ((e.ctrlKey || e.metaKey) && ["u", "s", "c", "x", "a", "p"].indexOf(k) !== -1) {
      e.preventDefault();
    }
    if (e.key === "F12") { e.preventDefault(); }
  });
  var here = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".sidebar a").forEach(function (a) {
    if (a.getAttribute("href") === here) {
      a.classList.add("current");
      a.setAttribute("aria-current", "page");
    }
  });
})();
