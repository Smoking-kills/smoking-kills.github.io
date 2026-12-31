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

/* زر فتح وقفل الشريط الجانبي (طلب محمد ٧٢٧، تكليف سباعي ٧٢٨).
   يضاف الزر في الهيدر من هنا حتى تأخذه كل الصفحات من غير تعديلها.
   على الموبايل يبدأ الشريط مقفولًا، والحالة تُحفظ بين الصفحات. */
(function () {
  "use strict";
  var sidebar = document.querySelector(".sidebar");
  var header = document.querySelector(".header-inner");
  if (!sidebar || !header) { return; }
  if (!sidebar.id) { sidebar.id = "site-sidebar"; }
  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "sidebar-toggle";
  btn.setAttribute("aria-controls", sidebar.id);
  var bars = document.createElement("span");
  bars.className = "bars";
  bars.setAttribute("aria-hidden", "true");
  bars.textContent = "☰";
  var label = document.createElement("span");
  btn.appendChild(bars);
  btn.appendChild(label);
  header.insertBefore(btn, header.firstChild);
  var saved = null;
  try { saved = localStorage.getItem("sidebar-state"); } catch (e) { saved = null; }
  var open = saved ? saved === "open" : window.innerWidth > 860;
  function apply() {
    document.body.classList.toggle("sidebar-closed", !open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    label.textContent = open ? "إغلاق الأقسام" : "فتح الأقسام";
    try { localStorage.setItem("sidebar-state", open ? "open" : "closed"); } catch (e) {}
  }
  btn.addEventListener("click", function () { open = !open; apply(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && open && window.innerWidth <= 860) {
      open = false; apply(); btn.focus();
    }
  });
  sidebar.addEventListener("click", function (e) {
    if (window.innerWidth <= 860 && e.target.closest("a")) { open = false; apply(); }
  });
  apply();
})();

/* شريط تقدم القراءة الرفيع أعلى الصفحة فقط.
   الشريط العائم السفلي (بحث/خط/نسخ/طباعة/مفضلة/أعلى) أزيل
   بطلب محمد (٨٥٢) من كل الصفحات. */
(function(){
"use strict";
var prog=document.createElement("div");prog.className="read-progress";
document.body.appendChild(prog);
addEventListener("scroll",function(){var h=document.documentElement;prog.style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight||1)*100)+"%";},{passive:true});
})();

/* صفحة المخدرات: ملخص ظاهر وتفاصيل كل مادة تُفتح بالضغط */
(function(){
"use strict";
if(location.pathname.indexOf("/drugs")<0)return;
document.querySelectorAll("main h2[id^='part-']").forEach(function(h2){
 var d=document.createElement("details");d.className="drug-details";
 var s=document.createElement("summary");s.textContent=h2.textContent+" — التفاصيل";
 d.appendChild(s);
 var n=h2.nextSibling;
 while(n&&!(n.nodeType===1&&n.tagName==="H2")){var nx=n.nextSibling;d.appendChild(n);n=nx;}
 h2.after(d);
});
})();

/* 3D animations في الانتقالات — طلب محمد (٨٣٥):
   ظهور الأقسام والبطاقات بميل ثلاثي الأبعاد عند التمرير،
   ميل البطاقة مع المؤشر، وقلبة خروج قبل الانتقال لصفحة داخلية.
   روابط الهاتف والروابط الخارجية والمرساة لا تتأخر أبدًا. */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) { return; }

  /* ظهور عند التمرير، بتأخير متدرج داخل كل مجموعة */
  var targets = document.querySelectorAll(
    "main section, main .card, main .emergency-bar a, main details, main .banner-smoke, main .video-card"
  );
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("inview");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    targets.forEach(function (el, i) {
      el.classList.add("reveal-3d");
      el.style.setProperty("--reveal-delay", ((i % 4) * 70) + "ms");
      io.observe(el);
    });
  }

  /* ميل البطاقة مع المؤشر (أجهزة بمؤشر دقيق فقط) */
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll("a.card").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          "translateY(-6px) rotateX(" + (-y * 10).toFixed(2) + "deg) rotateY(" +
          (x * 12).toFixed(2) + "deg) translateZ(14px)";
      });
      card.addEventListener("pointerleave", function () {
        card.style.transform = "";
      });
    });
  }

  /* قلبة خروج ثلاثية الأبعاد قبل الانتقال الداخلي */
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey ||
        e.shiftKey || e.altKey) { return; }
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || a.target === "_blank" || a.hasAttribute("download")) { return; }
    var url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    if (url.origin !== location.origin) { return; }        /* خارجي وهاتف: فورًا */
    if (url.pathname === location.pathname && url.hash) { return; } /* مرساة */
    if (url.href === location.href) { return; }
    e.preventDefault();
    document.body.classList.add("page-leaving");
    setTimeout(function () { location.href = url.href; }, 270);
  });
  /* الرجوع من ذاكرة المتصفح: أعد الصفحة لوضعها الطبيعي */
  window.addEventListener("pageshow", function () {
    document.body.classList.remove("page-leaving");
  });
})();

/* شريط تنقل زجاجي بمؤشر منزلق — طلب محمد (٨٣٩):
   يبني الشريط في أول المحتوى ويخفي الشريط العلوي القديم،
   والمؤشر ينزلق للرابط الحالي ويرجع إليه بعد المرور. */
(function () {
  "use strict";
  var main = document.querySelector("main");
  if (!main) { return; }
  var css = document.querySelector('link[rel="stylesheet"]');
  var base = css ? css.getAttribute("href").replace("site.css", "") : "";
  var items = [
    ["الرئيسية", base + "./"],
    ["كل الأقسام", base + "./#sections"],
    ["مخاطر التدخين", base + "smoking-risks/"],
    ["الوقاية", base + "prevention/"],
    ["القانون", base + "law/"],
    ["الطوارئ", base + "emergency/"],
    ["أسئلة شائعة", base + "faq/"]
  ];
  var nav = document.createElement("nav");
  nav.className = "navbar";
  nav.setAttribute("aria-label", "التنقل الرئيسي");
  var ul = document.createElement("ul");
  var indicator = document.createElement("div");
  indicator.className = "indicator";
  indicator.setAttribute("aria-hidden", "true");
  ul.appendChild(indicator);
  var here = location.pathname;
  var links = items.map(function (it) {
    var li = document.createElement("li");
    var a = document.createElement("a");
    a.textContent = it[0];
    a.href = it[1];
    li.appendChild(a);
    ul.appendChild(li);
    return a;
  });
  nav.appendChild(ul);
  var topbar = main.querySelector(".topbar");
  if (topbar) { topbar.replaceWith(nav); } else { main.insertBefore(nav, main.firstChild); }

  function currentLink() {
    var found = null;
    links.forEach(function (a) {
      var u = new URL(a.href);
      if (u.hash) { return; }
      var p = u.pathname;
      if (p === here || (p.endsWith("/") && here === p + "index.html")) { found = a; }
    });
    /* الرئيسية وأقسامها على نفس المسار: الرئيسية هي الحالية */
    return found || links[0];
  }
  var current = currentLink();
  current.classList.add("active");
  current.setAttribute("aria-current", "page");
  function move(a) {
    /* حساب بالمستطيلات الفعلية لا offsetLeft: في RTL ومع تمرير
       الشريط كان المؤشر ينزاح عن النص ويقصّه (صورة محمد ٨٦٧). */
    var ur = ul.getBoundingClientRect();
    var ar = a.getBoundingClientRect();
    indicator.style.left = (ar.left - ur.left) + "px";
    indicator.style.width = ar.width + "px";
    indicator.style.opacity = "1";
    links.forEach(function (x) { x.classList.toggle("active", x === a); });
  }
  function rest() { move(current); }
  links.forEach(function (a) {
    a.addEventListener("mouseenter", function () { move(a); });
    a.addEventListener("focus", function () { move(a); });
    a.addEventListener("mouseleave", rest);
    a.addEventListener("blur", rest);
  });
  window.addEventListener("resize", rest);
  window.addEventListener("load", rest);
  nav.addEventListener("scroll", rest, { passive: true });
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(rest); }
  requestAnimationFrame(rest);
  setTimeout(rest, 350);
})();

/* إصلاحات محمد (٨٤٩) + تبويبات فيسبوك (٨٥٠):
   زر «☰ الأقسام» ثابت يفتح قائمة كل الأقسام من أي مكان،
   شريط تبويبات بأيقونات على طراز فيسبوك، وصف ناقص لكروت
   الطوارئ، وعلامة صفحة الرئيسية/الطوارئ لشريط الطوارئ المضغوط. */
(function () {
  "use strict";
  var css = document.querySelector('link[rel="stylesheet"]');
  var base = css ? css.getAttribute("href").replace("site.css", "") : "";
  var path = location.pathname;
  var isHome = /(^|\/)(index\.html)?$/.test(path) && !/\/(smoking-risks|passive-vaping|drugs|addiction|causes|prevention|treatment|family-school|law|myths|student-guide|anti-drug-achievements|fund-achievements|emergency|faq|glossary|thanks)\//.test(path);
  if (isHome) { document.body.classList.add("page-home"); }
  if (/\/emergency(\/|\.html|$)/.test(path)) { document.body.classList.add("page-emergency"); }

  /* وصف موحّد لكروت الطوارئ + اسم قصير للشريط المضغوط */
  var desc = {"tel:123":"في حالة الطوارئ","tel:122":"للتبليغ","tel:115":"الإبلاغ عن الترويج"};
  var short = {"tel:16023":"الخط الساخن","tel:123":"الإسعاف","tel:122":"النجدة","tel:115":"الأمن العام"};
  document.querySelectorAll(".emergency-bar a").forEach(function (a) {
    var href = a.getAttribute("href");
    if (short[href]) { a.setAttribute("data-short", short[href]); }
    if (desc[href] && a.textContent.indexOf(desc[href]) < 0) {
      a.appendChild(document.createTextNode(desc[href]));
    }
  });

  var sections = [["الرئيسية",""],["مخاطر التدخين","smoking-risks/"],["التدخين السلبي والإلكترونية","passive-vaping/"],["أنواع المخدرات","drugs/"],["مراحل الإدمان وعلاماته","addiction/"],["أسباب الوقوع","causes/"],["الوقاية ومهارات الرفض","prevention/"],["العلاج والانتكاسة","treatment/"],["الأسرة والمدرسة","family-school/"],["القانون والعقوبات","law/"],["خرافات وحقائق","myths/"],["دليل الطالب","student-guide/"],["إنجازات الإدارة العامة لمكافحة المخدرات","anti-drug-achievements/"],["إنجازات صندوق مكافحة وعلاج الإدمان","fund-achievements/"],["الطوارئ والتبليغ","emergency/"],["أسئلة شائعة","faq/"],["معجم المصطلحات","glossary/"],["شكر وتقدير","thanks/"]];

  /* زر الأقسام الثابت + لوحة كل الأقسام */
  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "sections-btn";
  btn.textContent = "☰ الأقسام";
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-controls", "sections-panel");
  var panel = document.createElement("nav");
  panel.className = "sections-panel";
  panel.id = "sections-panel";
  panel.setAttribute("aria-label", "كل الأقسام");
  panel.hidden = true;
  var h = document.createElement("h2");
  h.textContent = "أقسام الموقع";
  panel.appendChild(h);
  sections.forEach(function (s) {
    var a = document.createElement("a");
    a.textContent = s[0];
    a.href = base + (s[1] || "./");
    if (s[1] && path.indexOf("/" + s[1]) >= 0) { a.className = "current"; a.setAttribute("aria-current", "page"); }
    panel.appendChild(a);
  });
  var header = document.querySelector(".header-inner");
  if (header) { header.insertBefore(btn, header.firstChild); btn.classList.add("in-header"); }
  else { document.body.appendChild(btn); }
  document.body.appendChild(panel);
  function setOpen(open) {
    panel.hidden = !open;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("sections-open", open);
  }
  btn.addEventListener("click", function (e) { e.stopPropagation(); setOpen(panel.hidden); });
  document.addEventListener("click", function (e) {
    if (!panel.hidden && !panel.contains(e.target)) { setOpen(false); }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !panel.hidden) { setOpen(false); btn.focus(); }
  });

  /* تبويبات على طراز فيسبوك: أيقونة فوق الاسم وخط أزرق تحت الحالي */
  var icons = {
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 12 3l9 8v10a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1z"/></svg>',
    grid: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/></svg>',
    alert: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 22 20H2z"/><rect x="11" y="10" width="2" height="6"/><circle cx="12" cy="18" r="1.2"/></svg>',
    shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 20 5v7c0 5-3.5 8.5-8 10C7.5 20.5 4 17 4 12V5z"/></svg>',
    scale: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M5 21h14M12 6 5 6m7 0 7 0M5 6l-3 7a4 4 0 0 0 6 0zM19 6l-3 7a4 4 0 0 0 6 0z" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h4l2 6-3 2a13 13 0 0 0 5 5l2-3 6 2v4a2 2 0 0 1-2 2A18 18 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>',
    help: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9.5 9a2.5 2.5 0 1 1 3.4 2.3c-.8.3-.9 1-.9 1.7" fill="none" stroke="#fff" stroke-width="2"/><circle cx="12" cy="17" r="1.3" fill="#fff"/></svg>'
  };
  var tabs = [
    ["الرئيسية", base + "./", icons.home, isHome],
    ["الأقسام", base + "./#sections", icons.grid, false],
    ["المخاطر", base + "smoking-risks/", icons.alert, path.indexOf("/smoking-risks") >= 0],
    ["الوقاية", base + "prevention/", icons.shield, path.indexOf("/prevention") >= 0],
    ["القانون", base + "law/", icons.scale, path.indexOf("/law") >= 0],
    ["الطوارئ", base + "emergency/", icons.phone, /\/emergency(\/|\.html|$)/.test(path)],
    ["أسئلة", base + "faq/", icons.help, path.indexOf("/faq") >= 0]
  ];
  var bar = document.createElement("nav");
  bar.className = "fb-tabs";
  bar.setAttribute("aria-label", "تبويبات الأقسام");
  tabs.forEach(function (t) {
    var a = document.createElement("a");
    a.href = t[1];
    a.innerHTML = t[2] + "<span></span>";
    a.querySelector("span").textContent = t[0];
    if (t[3]) { a.className = "active"; a.setAttribute("aria-current", "page"); }
    bar.appendChild(a);
  });
  var main = document.querySelector("main");
  if (main) {
    var nav = main.querySelector(".navbar, .topbar");
    if (nav && nav.nextSibling) { main.insertBefore(bar, nav.nextSibling); }
    else if (nav) { main.appendChild(bar); }
    else { main.insertBefore(bar, main.firstChild); }
  } else {
    document.body.appendChild(bar);
  }
})();
