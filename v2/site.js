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

/* أدوات قراءة: تقدم، خط، نسخ رابط، طباعة، مفضلة، بحث في الأقسام، عودة لأعلى */
(function(){
"use strict";
var sections=[["الرئيسية",""],["مخاطر التدخين","smoking-risks/"],["التدخين السلبي والإلكترونية","passive-vaping/"],["أنواع المخدرات","drugs/"],["مراحل الإدمان وعلاماته","addiction/"],["أسباب الوقوع","causes/"],["الوقاية ومهارات الرفض","prevention/"],["العلاج والانتكاسة","treatment/"],["الأسرة والمدرسة","family-school/"],["القانون والعقوبات","law/"],["خرافات وحقائق","myths/"],["دليل الطالب","student-guide/"],["إنجازات الإدارة العامة لمكافحة المخدرات","anti-drug-achievements/"],["إنجازات صندوق مكافحة وعلاج الإدمان","fund-achievements/"],["الطوارئ والتبليغ","emergency/"],["أسئلة شائعة","faq/"],["معجم المصطلحات","glossary/"],["شكر وتقدير","thanks/"]];
var base=location.pathname.indexOf("/v2/")>=0?"/v2/":(document.querySelector('link[rel="stylesheet"]')||{}).getAttribute?document.querySelector('link[rel="stylesheet"]').getAttribute("href").replace("site.css",""):"";
var bar=document.createElement("div");bar.className="reader-tools";
bar.innerHTML='<input type="search" class="rt-search" placeholder="ابحث في الأقسام" aria-label="ابحث في الأقسام"><div class="rt-results" hidden></div>'
+'<button type="button" data-a="bigger" aria-label="تكبير الخط">أ+</button><button type="button" data-a="smaller" aria-label="تصغير الخط">أ−</button>'
+'<button type="button" data-a="copy">نسخ رابط الموضوع</button><button type="button" data-a="print">طباعة</button>'
+'<button type="button" data-a="fav">المفضلة ☆</button><button type="button" data-a="top">لأعلى ↑</button>';
var prog=document.createElement("div");prog.className="read-progress";
document.body.appendChild(prog);document.body.appendChild(bar);
addEventListener("scroll",function(){var h=document.documentElement;prog.style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight||1)*100)+"%";},{passive:true});
var size=parseFloat(localStorage.getItem("font-size")||"100");
function apply(){document.documentElement.style.fontSize=size+"%";localStorage.setItem("font-size",size);}
apply();
var favs=[];try{favs=JSON.parse(localStorage.getItem("favs")||"[]");}catch(e){}
function favLabel(){bar.querySelector('[data-a="fav"]').textContent="المفضلة "+(favs.indexOf(location.pathname)>=0?"★":"☆");}
favLabel();
bar.addEventListener("click",function(e){var a=e.target.getAttribute&&e.target.getAttribute("data-a");if(!a)return;
 if(a==="bigger"){size=Math.min(140,size+10);apply();}
 if(a==="smaller"){size=Math.max(80,size-10);apply();}
 if(a==="print")print();
 if(a==="top")scrollTo({top:0,behavior:"smooth"});
 if(a==="copy"&&navigator.clipboard)navigator.clipboard.writeText(location.href);
 if(a==="fav"){var i=favs.indexOf(location.pathname);if(i>=0)favs.splice(i,1);else favs.push(location.pathname);localStorage.setItem("favs",JSON.stringify(favs));favLabel();}
});
var input=bar.querySelector(".rt-search"),res=bar.querySelector(".rt-results");
input.addEventListener("input",function(){var q=input.value.trim();res.innerHTML="";
 if(!q){res.hidden=true;return;}
 sections.filter(function(s){return s[0].indexOf(q)>=0;}).forEach(function(s){
  var a=document.createElement("a");a.textContent=s[0];a.href=base+s[1];res.appendChild(a);});
 res.hidden=!res.children.length;});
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
    indicator.style.left = a.offsetLeft + "px";
    indicator.style.width = a.offsetWidth + "px";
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
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(rest); }
  requestAnimationFrame(rest);
})();
