/* =====================================================================
   Xứ đoàn TNTT Giuse Đặng Đình Viên – mã hiển thị
   Chạy được khi mở trực tiếp file (file://) lẫn khi đưa lên máy chủ.

   Trang mở rộng (Lịch Công giáo, Đền Thánh, 3D, Kỹ năng…) đăng ký bằng
     window.TNTT_PAGES["khoa"] = function (root, T) { … }
   với "khoa" là data-page của thẻ <body>; hoặc viết sẵn nội dung tĩnh
   trong <main> – khi đó app.js chỉ vẽ phần đầu/chân trang.
   ===================================================================== */
(function () {
  "use strict";

  var SITE = window.SITE || {};
  var CATS = window.CATEGORIES || {};
  var FEASTS = window.FEASTS || [];
  var PAGE = document.body.getAttribute("data-page") || "home";
  var Q = new URLSearchParams(location.search);
  var PHOTO_DIR = "assets/img/photos/";
  var PAGE_SIZE = 12;

  function byDateDesc(a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : (a.id < b.id ? -1 : a.id > b.id ? 1 : 0); }
  /* bỏ bài trùng id – bài trong data.js nạp trước nên được ưu tiên */
  var seenId = {};
  var POSTS = (window.POSTS || []).filter(function (p) {
    if (!p || !p.id || !p.date || seenId[p.id]) return false;
    seenId[p.id] = 1; return true;
  }).sort(byDateDesc);
  var BY_ID = {};
  POSTS.forEach(function (p) { BY_ID[p.id] = p; });
  var seenSrc = {};
  var GALLERY = (window.GALLERY || []).filter(function (g) {
    if (!g || !g.src || seenSrc[g.src]) return false;
    seenSrc[g.src] = 1; return true;
  });

  /* ---------------- tiện ích ---------------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function parse(s) { var p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function ymd(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function day0(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function addDays(d, n) { var x = day0(d); x.setDate(x.getDate() + n); return x; }
  function daysUntil(s) { return Math.round((parse(s) - day0(new Date())) / 86400000); }
  var WD = ["Chúa nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
  var MONTH_SHORT = ["Th.1", "Th.2", "Th.3", "Th.4", "Th.5", "Th.6", "Th.7", "Th.8", "Th.9", "Th.10", "Th.11", "Th.12"];
  function dmy(s) { var d = parse(s); return pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + d.getFullYear(); }
  function longDate(d) { return WD[d.getDay()] + ", " + pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + d.getFullYear(); }
  function plain(h) { return String(h == null ? "" : h).replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim(); }
  function minutes(h) { return Math.max(1, Math.ceil(plain(h).split(" ").length / 180)); }
  function clip(s, n) { s = plain(s); return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, "") + "…" : s; }
  function cat(c) { return CATS[c] || "Bài viết"; }
  function url(p) { return "bai-viet.html?id=" + encodeURIComponent(p.id); }
  function fold(s) { return String(s == null ? "" : s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d"); }
  function slug(s) { return fold(s).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function byId(id) { return BY_ID[id]; }
  function yearOf(p) { return String(p.date).slice(0, 4); }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  var STRIPE = '<div class="stripe" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>';

  /* ---------------- ảnh ----------------
     Ảnh lấy từ Fanpage nằm ở assets/img/photos/fb/NĂM/… và có bản nhỏ ở
     assets/img/photos/fb/thumb/NĂM/… (rộng 480px) để trang nhẹ trên điện thoại. */
  function fullFb(src) { return String(src || "").replace("photos/fb/thumb/", "photos/fb/"); }
  function isFb(src) { return /(^|\/)photos\/fb\//.test(fullFb(src)); }
  function thumb(src) { var f = fullFb(src); return isFb(f) ? f.replace("photos/fb/", "photos/fb/thumb/") : f; }
  function photoSrc(f) { return /^(assets\/|\/|https?:)/.test(f) ? f : PHOTO_DIR + f; }
  function img(src, alt, o) {
    o = o || {};
    var full = fullFb(src);
    var a = ' alt="' + esc(alt || "") + '"' + (o.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async"' + (o.style ? ' style="' + esc(o.style) + '"' : "");
    if (isFb(full) && !o.full) {
      var th = thumb(full);
      var sizes = o.sizes || "(max-width: 640px) 92vw, 600px";
      return '<img src="' + esc(full) + '" srcset="' + esc(th) + " 480w, " + esc(full) + ' 800w" sizes="' + esc(sizes) + '"' + a + ">";
    }
    return '<img src="' + esc(full) + '"' + a + ">";
  }

  /* ảnh đại diện; bài không có ảnh thì làm bìa bằng chữ */
  function media(p, ratio, eager, sizes) {
    ratio = ratio || "r-3x2";
    if (p.image) {
      var st = p.imageFit === "contain" ? "object-fit:contain;background:var(--paper-2)" : (p.imagePos ? "object-position:" + p.imagePos : "");
      return '<div class="photo ' + ratio + '">' + img(p.image, p.caption || p.title, { eager: eager, style: st, sizes: sizes }) + "</div>";
    }
    var d = parse(p.date);
    return '<div class="photo ' + ratio + '"><div class="typo-cover"><span class="kicker">' + esc(cat(p.category)) + "</span><b>" + pad(d.getDate()) + "." + pad(d.getMonth() + 1) +
      "</b><em>" + esc(p.tags && p.tags[0] ? p.tags[0] : "Năm " + d.getFullYear()) + "</em>" + STRIPE + "</div></div>";
  }

  /* ---------------- lịch phụng vụ ---------------- */
  function easter(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
      g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
      l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, mo - 1, da);
  }
  function advent1(y) { var x = new Date(y, 11, 25), w = x.getDay(); return addDays(x, -(w === 0 ? 7 : w) - 21); }
  function christmasEnd(y) { var j = new Date(y, 0, 7); while (j.getDay() !== 0) j = addDays(j, 1); return j; }
  var SEASON = {
    advent: ["Mùa Vọng", "#6a1b9a", "Tím"], christmas: ["Mùa Giáng Sinh", "#ffffff", "Trắng"], lent: ["Mùa Chay", "#6a1b9a", "Tím"],
    triduum: ["Tam Nhật Vượt Qua", "#c62828", "Đỏ / Trắng"], easter: ["Mùa Phục Sinh", "#ffffff", "Trắng"], ordinary: ["Mùa Thường Niên", "#2e7d32", "Xanh lá"]
  };
  /* Bộ lịch đầy đủ (assets/js/lich.js → window.LICH); nếu không có thì tính đơn giản */
  function lichInfo(d) {
    if (!window.LICH || typeof window.LICH.info !== "function") return null;
    try { return window.LICH.info(d); } catch (err) { if (window.console) console.error("[LICH]", err); return null; }
  }
  function liturgy(date) {
    var I = lichInfo(date);
    if (I) {
      var evs = (I.events || []).map(function (e) { return e.name; });
      return {
        key: I.season, name: I.seasonName, color: I.colorHex, colorName: I.colorName, year: I.sundayCycle,
        feast: I.rank && I.rank !== "weekday" ? I.title : (evs[0] || ""), info: I
      };
    }
    return liturgyBasic(date);
  }
  function liturgyBasic(date) {
    var d = day0(date), y = d.getFullYear(), e = easter(y), ash = addDays(e, -46), thu = addDays(e, -3), pen = addDays(e, 49), adv = advent1(y), k;
    if (d >= adv && d < new Date(y, 11, 25)) k = "advent";
    else if (d >= new Date(y, 11, 25) || d <= christmasEnd(y)) k = "christmas";
    else if (d >= ash && d < thu) k = "lent";
    else if (d >= thu && d < e) k = "triduum";
    else if (d >= e && d <= pen) k = "easter";
    else k = "ordinary";
    var s = SEASON[k], out = { key: k, name: s[0], color: s[1], colorName: s[2], year: ["C", "A", "B"][(d >= adv ? y + 1 : y) % 3] };
    if (k === "advent" && ymd(d) === ymd(addDays(adv, 14))) { out.color = "#f48fb1"; out.colorName = "Hồng"; }
    if (k === "lent" && ymd(d) === ymd(addDays(e, -21))) { out.color = "#f48fb1"; out.colorName = "Hồng"; }
    var f = FEASTS.filter(function (x) { return x.date === ymd(d); })[0];
    if (f) { out.feast = f.name; if (f.color) { out.color = f.color; out.colorName = f.colorName; } }
    return out;
  }

  /* ---------------- khung trang ---------------- */
  var NAV_GROUPS = [
    { href: "index.html", label: "Trang chủ", keys: ["home"] },
    { href: "gioi-thieu.html", label: "Giới thiệu", keys: ["about"] },
    {
      href: "chuyen-muc.html", label: "Tin tức", keys: ["posts", "category", "article", "archive"],
      children: [
        ["chuyen-muc.html", "Tất cả bài viết", "posts"],
        ["chuyen-muc.html?c=tin-xu-doan", "Tin Xứ đoàn", "tin-xu-doan"],
        ["chuyen-muc.html?c=thong-bao", "Thông báo", "thong-bao"],
        ["chuyen-muc.html?c=phung-vu", "Phụng vụ", "phung-vu"],
        ["chuyen-muc.html?c=guong-thanh", "Gương thánh", "guong-thanh"],
        ["bien-nien.html", "Biên niên Xứ đoàn", "archive"]
      ]
    },
    { href: "lich-cong-giao.html", label: "Lịch Công giáo", keys: ["calendar"] },
    {
      href: "den-thanh.html", label: "Đền Thánh", keys: ["history", "model3d"],
      children: [
        ["den-thanh.html", "Lịch sử & Kiến trúc", "history"],
        ["den-thanh-3d.html", "Tham quan Đền Thánh 3D", "model3d"]
      ]
    },
    {
      href: "ky-nang.html", label: "Sinh hoạt", keys: ["skills", "game", "gallery"],
      children: [
        ["ky-nang.html", "Kỹ năng TNTT", "skills"],
        ["tro-choi.html", "Trò chơi: Chủ Nhật ở Bác Trạch", "game"],
        ["thu-vien-anh.html", "Thư viện ảnh", "gallery"]
      ]
    },
    { href: "lien-he.html", label: "Liên hệ", keys: ["contact"] }
  ];
  var EXPLORE = [
    ["bien-nien.html", "Biên niên Xứ đoàn"], ["lich-cong-giao.html", "Lịch Công giáo"], ["den-thanh.html", "Lịch sử Đền Thánh"],
    ["den-thanh-3d.html", "Tham quan Đền Thánh 3D"], ["tro-choi.html", "Trò chơi: Chủ Nhật ở Bác Trạch"],
    ["ky-nang.html", "Kỹ năng TNTT"]
  ];
  function navKey() {
    if (PAGE === "category" || PAGE === "article") return "posts";
    return PAGE;
  }

  function renderNavItem(item, key) {
    var active = item.keys.indexOf(PAGE) >= 0 || item.keys.indexOf(key) >= 0;
    if (!item.children) {
      return '<li><a href="' + item.href + '"' + (active ? ' aria-current="page"' : "") + ">" + item.label + "</a></li>";
    }
    var curCat = PAGE === "category" ? (Q.get("c") || "posts") : PAGE;
    var sub = item.children.map(function (c) {
      var isCur = (c[2] === curCat) || (c[2] === "posts" && PAGE === "category" && !Q.get("c"));
      return '<li><a href="' + c[0] + '"' + (isCur ? ' aria-current="page"' : "") + ">" + c[1] + "</a></li>";
    }).join("");
    return '<li class="has-sub' + (active ? " is-active" : "") + '">' +
      '<div class="nav-parent"><a href="' + item.href + '"' + (active ? ' aria-current="page"' : "") + ">" + item.label + '</a>' +
      '<button type="button" class="sub-toggle" aria-expanded="false" aria-label="Mở mục con ' + esc(item.label) + '">▾</button></div>' +
      '<ul class="subnav">' + sub + "</ul></li>";
  }

  function shell() {
    var now = new Date(), L = liturgy(now), key = navKey();
    var mastTag = PAGE === "home" ? "h1" : "span";
    $("#site-header").innerHTML =
      '<a class="skip" href="#noi-dung">Bỏ qua, đến nội dung chính</a>' +
      '<div class="utility"><div class="wrap">' +
        '<a class="lit" href="lich-cong-giao.html" title="Mở Lịch Công giáo"><span class="lit-dot" style="background:' + esc(L.color) + '"></span>' + esc(longDate(now)) +
          '<span class="hide-sm">&nbsp;·&nbsp;' + esc(L.name) + "</span></a>" +
        '<nav aria-label="Tiện ích">' +
          '<button type="button" id="btn-search" aria-expanded="false" aria-controls="searchbar">Tìm kiếm</button>' +
          '<button type="button" id="btn-theme">Nền tối</button>' +
          '<a class="hide-sm" href="' + esc(SITE.facebook) + '" target="_blank" rel="noopener">Fanpage</a>' +
        "</nav></div></div>" +
      '<header class="masthead"><a href="index.html" aria-label="Về trang chủ">' +
        '<img src="' + esc(SITE.logo) + '" alt="Logo ' + esc(SITE.fullName) + '" width="104" height="104">' +
        '<span class="mast-text">' +
          '<span class="mast-pre">' + esc(SITE.pre) + "</span>" +
          "<" + mastTag + ' class="mast-name">' + esc(SITE.name) + "</" + mastTag + ">" +
          '<span class="mast-sub">' + esc(SITE.parish) + " · Thành lập năm " + esc(SITE.founded) + "</span>" +
        "</span>" +
      "</a></header>" + STRIPE +
      '<nav class="mainnav" id="mainnav" aria-label="Menu chính"><div class="wrap">' +
        '<a class="nav-mini-logo" href="index.html" aria-label="Trang chủ" tabindex="-1"><img src="' + esc(SITE.logo) + '" alt="" width="32" height="32"></a>' +
        '<button class="nav-toggle" id="nav-toggle" aria-expanded="false" aria-controls="nav-list">Mục lục ☰</button>' +
        '<ul id="nav-list">' + NAV_GROUPS.map(function (n) { return renderNavItem(n, key); }).join("") + "</ul>" +
      "</div></nav>" +
      '<div class="searchbar" id="searchbar"><div class="wrap"><form action="chuyen-muc.html" role="search">' +
        '<label class="sr-only" for="q">Tìm bài viết</label><input id="q" name="q" type="search" autocomplete="off" placeholder="Gõ từ khóa, không cần dấu: giang sinh, ngon lua, mua vong, trai he…" value="' + esc(Q.get("q") || "") + '">' +
        '<button class="btn" type="submit">Tìm</button></form><div class="search-suggest" id="search-suggest" hidden></div></div></div>';

    $("#site-footer").innerHTML =
      '<footer class="footer">' + STRIPE + '<div class="wrap inner">' +
        '<div class="brand"><img src="' + esc(SITE.logo) + '" alt="Logo ' + esc(SITE.fullName) + '" width="72" height="72"><div><p class="name">' + esc(SITE.fullName) + "</p><p>" + esc(SITE.parish) +
          ". Thành lập năm " + esc(SITE.founded) + ".</p><p>Giáo dục, phát triển thế hệ trẻ qua học Giáo lý và hoạt động tình nguyện.</p></div></div>" +
        "<div><h4>Chuyên mục</h4><ul>" + Object.keys(CATS).map(function (k) { return '<li><a href="chuyen-muc.html?c=' + k + '">' + esc(CATS[k]) + "</a></li>"; }).join("") +
          '<li><a href="thu-vien-anh.html">Thư viện ảnh</a></li></ul></div>' +
        "<div><h4>Khám phá</h4><ul>" + EXPLORE.map(function (e) { return '<li><a href="' + e[0] + '">' + esc(e[1]) + "</a></li>"; }).join("") + "</ul></div>" +
        "<div><h4>Liên hệ</h4><ul>" +
          '<li><a href="' + esc(SITE.phoneHref) + '">' + esc(SITE.phone) + "</a></li>" +
          '<li><a href="mailto:' + esc(SITE.email) + '">' + esc(SITE.email) + "</a></li>" +
          '<li><a href="' + esc(SITE.facebook) + '" target="_blank" rel="noopener">facebook.com/tnttbactrach</a></li>' +
          (SITE.youtube ? '<li><a href="' + esc(SITE.youtube) + '" target="_blank" rel="noopener">YouTube Đền Thánh</a></li>' : "") +
          '<li><a href="lien-he.html">Gửi lời nhắn</a></li></ul></div>' +
      '</div><div class="wrap bottom"><span>© ' + now.getFullYear() + " " + esc(SITE.fullName) + " – " + esc(SITE.parish) + "</span><span>Cầu nguyện · Rước Lễ · Hy sinh · Làm việc tông đồ</span></div></footer>" +
      '<button class="to-top" id="to-top" aria-label="Lên đầu trang">↑</button><div class="toast" id="toast" role="status" aria-live="polite"></div>';

    var nav = $("#mainnav"), tg = $("#nav-toggle");
    tg.addEventListener("click", function () { var o = nav.classList.toggle("open"); tg.setAttribute("aria-expanded", o); });
    $$(".sub-toggle", nav).forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        var li = btn.closest(".has-sub"), open = li.classList.toggle("sub-open");
        btn.setAttribute("aria-expanded", open);
        $$(".has-sub.sub-open", nav).forEach(function (other) {
          if (other !== li) { other.classList.remove("sub-open"); var b = $(".sub-toggle", other); if (b) b.setAttribute("aria-expanded", "false"); }
        });
      });
    });
    var sb = $("#searchbar"), bs = $("#btn-search"), qi = $("#q"), sg = $("#search-suggest");
    bs.addEventListener("click", function () { var o = sb.classList.toggle("open"); bs.setAttribute("aria-expanded", o); if (o) qi.focus(); else if (sg) sg.hidden = true; });
    if (Q.get("q")) { sb.classList.add("open"); bs.setAttribute("aria-expanded", "true"); }

    function closeSubs() {
      $$(".has-sub.sub-open", nav).forEach(function (li) {
        li.classList.remove("sub-open");
        var b = $(".sub-toggle", li); if (b) b.setAttribute("aria-expanded", "false");
      });
    }
    function renderSuggest() {
      if (!sg) return;
      var raw = qi.value.trim(), f = fold(raw);
      if (f.length < 2) { sg.hidden = true; sg.innerHTML = ""; return; }
      var hits = POSTS.filter(function (p) { return fold(p.title + " " + p.lead + " " + (p.tags || []).join(" ")).indexOf(f) >= 0; });
      if (!hits.length) {
        sg.innerHTML = '<div class="sg-empty">Không tìm thấy bài phù hợp với “' + esc(raw) + '”.</div>';
        sg.hidden = false;
        return;
      }
      sg.innerHTML = '<ul>' + hits.slice(0, 5).map(function (p) {
        return '<li><a href="' + url(p) + '"><span class="kicker">' + esc(cat(p.category)) + ' · ' + dmy(p.date) + '</span><b>' + esc(p.title) + '</b></a></li>';
      }).join("") + '</ul>' +
        (hits.length > 5 ? '<a class="sg-all" href="chuyen-muc.html?q=' + encodeURIComponent(raw) + '">Xem tất cả ' + hits.length + ' kết quả →</a>' : "");
      sg.hidden = false;
    }
    if (qi) qi.addEventListener("input", renderSuggest);
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      if (nav.classList.contains("open")) { nav.classList.remove("open"); tg.setAttribute("aria-expanded", "false"); }
      closeSubs();
      if (sb.classList.contains("open")) { sb.classList.remove("open"); bs.setAttribute("aria-expanded", "false"); if (sg) sg.hidden = true; }
    });
    document.addEventListener("click", function (e) {
      if (!nav.contains(e.target)) {
        if (nav.classList.contains("open")) { nav.classList.remove("open"); tg.setAttribute("aria-expanded", "false"); }
        closeSubs();
      }
      if (sg && !sg.hidden && !sb.contains(e.target)) sg.hidden = true;
    });

    var bt = $("#btn-theme");
    function isDark() { var t = document.documentElement.getAttribute("data-theme"); return t === "dark" || (!t && window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches); }
    function setTheme(t) { if (t) document.documentElement.setAttribute("data-theme", t); bt.textContent = isDark() ? "Nền sáng" : "Nền tối"; }
    setTheme(store("theme"));
    bt.addEventListener("click", function () {
      var n = isDark() ? "light" : "dark"; store("theme", n); setTheme(n);
      document.dispatchEvent(new CustomEvent("tntt:theme", { detail: { dark: isDark() } }));
    });

    var top = $("#to-top"), mast = $(".masthead");
    function onScroll() {
      top.classList.toggle("show", window.scrollY > 600);
      nav.classList.toggle("stuck", mast.getBoundingClientRect().bottom < 0);
    }
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
    top.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  }

  function toast(m) { var t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove("show"); }, 2400); }

  /* ---------------- khối lề phải ---------------- */
  function upcoming(max) {
    var out = [], today = day0(new Date()), i, d, k, I;
    if (window.LICH) {
      for (i = 1; i <= 80 && out.length < max; i++) {
        d = addDays(today, i); k = ymd(d); I = lichInfo(d);
        if (!I) break;
        if (I.rank === "solemnity" || I.rank === "feast" || /Lễ Tro|Lễ Lá|Chúa nhật I Mùa Vọng/.test(I.dayName || "")) out.push({ date: k, name: I.title || I.dayName });
        (I.events || []).forEach(function (e) { out.push({ date: k, name: e.name, ev: true }); });
      }
    }
    if (!out.length) FEASTS.forEach(function (f) { if (parse(f.date) > today) out.push({ date: f.date, name: f.name }); });
    return out.slice(0, max);
  }
  function litBox() {
    var now = new Date(), L = liturgy(now), I = L.info;
    var h = '<section class="box"><h3>Lịch Phụng vụ hôm nay</h3><div class="almanac"><div class="day">' + now.getDate() + "</div><div>" +
      '<div class="wd">' + WD[now.getDay()] + " · tháng " + (now.getMonth() + 1) + "/" + now.getFullYear() + "</div>" +
      '<div class="season">' + esc(L.name) + ", năm " + esc(L.year) + "</div>" +
      '<div class="color"><i style="background:' + esc(L.color) + '"></i>Màu phụng vụ: ' + esc(L.colorName) + "</div>" +
      (I && I.lunar && I.lunar.text ? '<div class="color lunar">Âm lịch: ' + esc(I.lunar.text) + "</div>" : "") +
      "</div></div>";
    if (I) {
      var main = I.title || I.dayName;
      h += '<div class="feast-today">' + (I.rank && I.rank !== "weekday" && I.rankName ? "<small>" + esc(I.rankName) + "</small>" : "") + esc(main) +
        (I.dayName && I.dayName !== main ? "<em>" + esc(I.dayName) + "</em>" : "") + "</div>";
      if (I.saint && I.saint.bio) h += '<p class="saint-bio">' + esc(clip(I.saint.bio, 210)) + "</p>";
      (I.special || []).forEach(function (s) { h += '<div class="feast-note">' + esc(s) + "</div>"; });
      (I.events || []).forEach(function (e) { h += '<div class="feast-note ev">' + esc(e.name) + "</div>"; });
      h += '<p class="lit-more"><a class="link-arrow" href="lich-cong-giao.html">Mở Lịch Công giáo</a>' +
        (I.readingsUrl ? ' &nbsp; <a class="link-arrow" href="' + esc(I.readingsUrl) + '" target="_blank" rel="noopener">Bài đọc hôm nay</a>' : "") + "</p>";
    } else if (L.feast) h += '<div class="feast-today">' + esc(L.feast) + "</div>";
    var next = upcoming(5);
    if (next.length) h += '<ul class="upcoming">' + next.map(function (f) {
      var d = parse(f.date), n = daysUntil(f.date);
      return '<li><div class="d"><b>' + d.getDate() + "</b><span>" + MONTH_SHORT[d.getMonth()] + '</span></div><div class="n"><a href="lich-cong-giao.html?d=' + f.date + '">' + esc(f.name) +
        "</a><small>" + (n === 1 ? "Ngày mai" : "Còn " + n + " ngày") + "</small></div></li>";
    }).join("") + "</ul>";
    return h + "</section>";
  }
  function aside() {
    var h = '<aside class="aside" aria-label="Lịch và thông tin">' + litBox();
    h += '<section class="box"><h3>Lịch tháng</h3><div id="month"></div></section>';
    h += '<section class="box"><h3>Sinh hoạt thường kỳ</h3><ul class="sched">' + (SITE.schedule || []).map(function (s) {
      return "<li><b>" + esc(s.day) + (s.time ? " · " + esc(s.time) : "") + "</b>" + esc(s.text) + "</li>";
    }).join("") + '</ul><p class="byline" style="margin:10px 0 0">Giờ cụ thể được thông báo sau Thánh lễ Chúa nhật và trên Fanpage.</p></section>';
    h += '<section class="box"><h3>Theo dõi Xứ đoàn</h3><p style="margin:0 0 14px;color:var(--ink-2)">Ảnh và tin mới nhất được đăng hằng tuần trên Fanpage.</p>' +
      '<a class="btn" href="' + esc(SITE.facebook) + '" target="_blank" rel="noopener">Mở Fanpage</a></section>';
    return h + "</aside>";
  }
  function month(el, y, m) {
    var first = new Date(y, m, 1), start = addDays(first, -first.getDay()), today = ymd(new Date()), fs = {};
    FEASTS.forEach(function (f) { fs[f.date] = (fs[f.date] ? fs[f.date] + " · " : "") + f.name; });
    var h = '<div class="month-head"><button type="button" data-m="-1" aria-label="Tháng trước">‹</button><span>Tháng ' + (m + 1) + ", " + y +
      '</span><button type="button" data-m="1" aria-label="Tháng sau">›</button></div><table class="month"><caption class="sr-only">Lịch tháng ' + (m + 1) + "/" + y + "</caption><thead><tr>" +
      ["CN", "T2", "T3", "T4", "T5", "T6", "T7"].map(function (x) { return '<th scope="col">' + x + "</th>"; }).join("") + "</tr></thead><tbody>";
    for (var w = 0; w < 6; w++) {
      h += "<tr>";
      for (var i = 0; i < 7; i++) {
        var d = addDays(start, w * 7 + i), k = ymd(d), c = [], t = fs[k] || "", I = d.getMonth() === m ? lichInfo(d) : null;
        if (I) {
          var names = [];
          if (I.rank && I.rank !== "weekday") names.push(I.short || I.title);
          (I.events || []).forEach(function (e) { if (names.indexOf(e.name) < 0) names.push(e.name); });
          t = names.join(" · ");
          if (I.rank === "solemnity" || I.rank === "feast" || (I.events || []).length) c.push("f");
        } else if (fs[k]) c.push("f");
        if (d.getMonth() !== m) c.push("o");
        if (i === 0) c.push("s");
        if (k === today) c.push("t");
        h += '<td class="' + c.join(" ") + '"' + (t ? ' title="' + esc(t) + '"' : "") + '><a href="lich-cong-giao.html?d=' + k + '" aria-label="' + esc(longDate(d) + (t ? ": " + t : "")) + '">' + d.getDate() + "</a></td>";
      }
      h += "</tr>";
    }
    el.innerHTML = h + "</tbody></table>";
    $$("button[data-m]", el).forEach(function (b) { b.addEventListener("click", function () { var n = new Date(y, m + (+b.getAttribute("data-m")), 1); month(el, n.getFullYear(), n.getMonth()); }); });
  }
  function mountAside(container) {
    container.insertAdjacentHTML("beforeend", aside());
    var el = $("#month"); if (el) { var n = new Date(); month(el, n.getFullYear(), n.getMonth()); }
  }

  /* ---------------- thành phần ---------------- */
  function story(p) {
    return '<article class="story reveal"><a href="' + url(p) + '" tabindex="-1" aria-hidden="true">' + media(p, "r-3x2") + "</a>" +
      '<span class="kicker"><a href="chuyen-muc.html?c=' + p.category + '">' + esc(cat(p.category)) + "</a></span>" +
      '<h3><a href="' + url(p) + '">' + esc(p.title) + "</a></h3><p>" + esc(clip(p.lead, 220)) + '</p><div class="byline"><span>' + dmy(p.date) + "</span><span>" + minutes(p.body) + " phút đọc</span></div></article>";
  }
  function listItem(p, i, ago) {
    var extra = ago ? "<span>" + (new Date().getFullYear() - +yearOf(p)) + " năm trước</span>" : "";
    return '<li class="reveal"><span class="num">' + pad(i + 1) + '</span><div><span class="kicker">' + esc(cat(p.category)) + '</span><h3><a href="' + url(p) + '">' + esc(p.title) +
      '</a></h3><div class="byline"><span>' + dmy(p.date) + "</span>" + extra + '</div></div><a href="' + url(p) + '" tabindex="-1" aria-hidden="true">' + media(p, "r-4x3", false, "120px") + "</a></li>";
  }
  function eventBox(p, compact) {
    var d = parse(p.event.date), n = daysUntil(p.event.date);
    if (compact) {
      return '<section class="event" aria-label="Thời gian và địa điểm"><div class="event-date"><b>' + d.getDate() + "</b><span>" + MONTH_SHORT[d.getMonth()] + "</span><span>" + WD[d.getDay()] + "</span></div>" +
        '<div><span class="kicker">Thời gian &amp; địa điểm</span><h3>' + (p.event.time ? "Từ " + esc(p.event.time) + " · " : "") + esc(p.event.place || "") + "</h3></div>" +
        '<div class="event-count"><b>' + (n === 0 ? "Hôm nay" : n) + "</b><span>" + (n === 0 ? "" : "ngày nữa") + "</span></div></section>";
    }
    return '<section class="event reveal" aria-label="Sắp diễn ra"><div class="event-date"><b>' + d.getDate() + "</b><span>" + MONTH_SHORT[d.getMonth()] + "</span><span>" + WD[d.getDay()] + "</span></div>" +
      '<div><span class="kicker">Sắp diễn ra' + (p.event.time ? " · " + esc(p.event.time) : "") + " · " + esc(p.event.place || "") + '</span><h3><a href="' + url(p) + '">' + esc(p.title) + "</a></h3><p>" + esc(p.lead) + "</p></div>" +
      '<div class="event-count"><b>' + (n === 0 ? "Hôm nay" : n) + "</b><span>" + (n === 0 ? "" : "ngày nữa") + "</span></div></section>";
  }
  function upcomingEvent() {
    return POSTS.filter(function (p) { return p.event && daysUntil(p.event.date) >= 0; }).sort(function (a, b) { return a.event.date < b.event.date ? -1 : 1; })[0];
  }

  /* lightbox dùng chung */
  var LB = { list: [], i: 0, last: null };
  function lightbox() {
    if ($("#lightbox")) return;
    document.body.insertAdjacentHTML("beforeend", '<div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Xem ảnh">' +
      '<div class="stage"><img alt=""></div><div class="cap"></div>' +
      '<button class="lb-close" type="button" aria-label="Đóng">×</button><button class="lb-prev" type="button" aria-label="Ảnh trước">‹</button><button class="lb-next" type="button" aria-label="Ảnh sau">›</button></div>');
    var lb = $("#lightbox");
    $(".lb-close", lb).addEventListener("click", closeLB);
    $(".lb-prev", lb).addEventListener("click", function () { showLB(LB.i - 1); });
    $(".lb-next", lb).addEventListener("click", function () { showLB(LB.i + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("stage")) closeLB(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") closeLB(); else if (e.key === "ArrowLeft") showLB(LB.i - 1); else if (e.key === "ArrowRight") showLB(LB.i + 1);
    });
    var x0 = null;
    lb.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) showLB(LB.i + (dx < 0 ? 1 : -1)); x0 = null; });
  }
  function openLB(list, i) { if (!list || !list.length) return; lightbox(); LB.list = list; LB.last = document.activeElement; $("#lightbox").classList.add("open"); document.body.style.overflow = "hidden"; showLB(i || 0); $(".lb-close").focus(); }
  function showLB(i) {
    var n = LB.list.length; LB.i = (i + n) % n; var it = LB.list[LB.i], lb = $("#lightbox");
    $(".stage img", lb).src = it.src; $(".stage img", lb).alt = it.caption || "";
    $(".cap", lb).innerHTML = "<small>" + esc(it.album || "") + " · " + (LB.i + 1) + "/" + n + "</small>" + esc(it.caption || "") +
      (it.post && byId(it.post) ? ' <a href="' + url(byId(it.post)) + '">Đọc bài</a>' : "");
  }
  function closeLB() { $("#lightbox").classList.remove("open"); document.body.style.overflow = ""; if (LB.last) LB.last.focus(); }

  /* hiệu ứng xuất hiện khi cuộn */
  function reveal() {
    var els = $$(".reveal:not(.in)");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }); }, { rootMargin: "0px 0px -40px 0px" });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------------- album ảnh (dùng cho Thư viện ảnh) ---------------- */
  var SRC_POST = {};
  POSTS.forEach(function (p) {
    if (p.image) SRC_POST[p.image] = SRC_POST[p.image] || p;
    (p.photos || []).forEach(function (f) { var s = photoSrc(f); SRC_POST[s] = SRC_POST[s] || p; });
  });
  function dateFromSrc(src) { var m = /(\d{4}-\d{2}-\d{2})_/.exec(src); return m ? m[1] : ""; }
  function albumsAll() {
    var map = {}, order = [], seen = {};
    Object.keys(seenSrc).forEach(function (k) { seen[k] = 1; });
    function add(name, item, date, post) {
      var k = slug(name) || "anh-khac";
      if (!map[k]) { map[k] = { name: name, slug: k, items: [], date: "", post: post || null }; order.push(map[k]); }
      map[k].items.push(item);
      if (date && date > map[k].date) map[k].date = date;
      if (post && !map[k].post) map[k].post = post;
    }
    GALLERY.forEach(function (g, i) {
      var p = (g.post && byId(g.post)) || SRC_POST[g.src];
      add(g.album || "Ảnh khác", { src: g.src, caption: g.caption || "", album: g.album || "", i: i, post: p ? p.id : null }, g.date || dateFromSrc(g.src) || (p ? p.date : ""), p ? p.id : null);
    });
    POSTS.forEach(function (p) {
      var ps = (p.photos || []).map(photoSrc);
      if (p.image && isFb(p.image) && ps.indexOf(p.image) < 0) ps.unshift(p.image);
      ps = ps.filter(function (s) { return !seen[s]; });
      ps.forEach(function (s) { seen[s] = 1; add(p.title, { src: s, caption: "", album: p.title, post: p.id }, p.date, p.id); });
    });
    return order.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
  }

  /* ---------------- các trang ---------------- */
  function todayBand() {
    var now = new Date(), I = lichInfo(now);
    if (!I) return "";
    var main = I.title || I.dayName;
    var meta = [I.dayName !== main ? I.dayName : "", I.rank !== "weekday" ? I.rankName : "", I.seasonName ? I.seasonName + ", năm " + I.sundayCycle : ""].filter(Boolean);
    return '<section class="today-band reveal" aria-label="Lịch Công giáo hôm nay" style="--lc:' + esc(I.colorHex || "#2e7d32") + '">' +
      '<div class="tb-date"><b>' + now.getDate() + "</b><span>" + WD[now.getDay()] + "</span><span>Tháng " + (now.getMonth() + 1) + " · " + now.getFullYear() + "</span>" +
        (I.lunar && I.lunar.day ? '<span class="tb-lunar">' + I.lunar.day + "/" + I.lunar.month + (I.lunar.leap ? " nhuận" : "") + " âm lịch</span>" : "") + "</div>" +
      '<div class="tb-main"><span class="kicker">Lịch Công giáo hôm nay · Màu ' + esc(String(I.colorName || "").toLowerCase()) + "</span>" +
        "<h2>" + esc(main) + "</h2>" + '<p class="tb-day">' + esc(meta.join(" · ")) + "</p>" +
        (I.saint && I.saint.bio ? "<p>" + esc(clip(I.saint.bio, 330)) + "</p>" : "") +
        ((I.special || []).length ? '<p class="tb-special">' + esc(I.special.join(" · ")) + "</p>" : "") +
        ((I.events || []).length ? '<p class="tb-special">' + esc(I.events.map(function (e) { return e.name; }).join(" · ")) + "</p>" : "") +
        '<p class="tb-links"><a class="link-arrow" href="lich-cong-giao.html">Xem lịch cả tháng</a>' +
          (I.readingsUrl ? '<a class="link-arrow" href="' + esc(I.readingsUrl) + '" target="_blank" rel="noopener">Bài đọc hôm nay</a>' : "") + "</p>" +
      "</div></section>";
  }
  function exploreBand(usedImgs) {
    var years = uniq(POSTS.map(yearOf)).sort(), first = years[0] || SITE.founded;
    var cards = [
      { href: "tro-choi.html", cls: "ex-wide", img: PHOTO_DIR + "hoa-man-coi-xep-hang.jpg", alt: "Thiếu nhi Xứ đoàn xếp hàng sinh hoạt trước Đền Thánh Bác Trạch", k: "Trò chơi 3D", t: "Chủ Nhật ở Bác Trạch", p: "Game phiêu lưu 3D ngay trong sân Đền Thánh: quên khăn quàng, trốn ra cổng mua xúc xích, chạy đua với tiếng còi tập trung và gom Phiếu Bé Ngoan." },
      { href: "den-thanh-3d.html", img: PHOTO_DIR + "hoa-man-coi-tap-the.jpg", alt: "Toàn thể Xứ đoàn trước mặt tiền Đền Thánh Bác Trạch", k: "Tương tác 3D", t: "Tham quan Đền Thánh 3D", p: "Xoay quanh Đền Thánh, bước qua cửa chính và đi lên tận gian cung thánh – ngay trên điện thoại." },
      { href: "den-thanh.html", img: PHOTO_DIR + "nha-tho-cung-thanh.jpg", alt: "Gian cung thánh uy nghiêm của Đền Thánh Bác Trạch", k: "Lịch sử", t: "Đền Thánh Bác Trạch", p: "Từ giáo xứ lập năm 1720 đến Đền Thánh kính Lòng Chúa Thương Xót – ngôi thánh đường thứ sáu, khánh thành năm 2013." },
      { href: "bien-nien.html", img: PHOTO_DIR + "hoa-man-coi-tap-the-2.jpg", alt: "Ảnh lưu niệm tập thể Xứ đoàn trong Biên niên", k: "Biên niên", t: POSTS.length + " bài viết từ năm " + first, p: "Mọi sinh hoạt của Xứ đoàn qua từng năm, từ những ngày đầu đến hôm nay." },
      { href: "ky-nang.html", morse: true, k: "7 kỹ năng", t: "Morse, Semaphore, mật thư", p: "Học và chơi các kỹ năng sinh hoạt của Thiếu Nhi Thánh Thể." }
    ];
    if (usedImgs) cards.forEach(function (c) { if (c.img) usedImgs[fullFb(c.img)] = 1; });
    return '<section class="section explore"><div class="sec-head"><h2><small>Khám phá</small>Đền Thánh Bác Trạch &amp; Xứ đoàn</h2></div><div class="explore-grid">' +
      cards.map(function (c) {
        return '<a class="ex-card reveal ' + (c.cls || "") + '" href="' + c.href + '">' +
          (c.img ? '<div class="photo">' + img(c.img, c.alt || c.t, { sizes: "(max-width: 860px) 84vw, 480px" }) + "</div>" : '<div class="ex-morse" aria-hidden="true">−&nbsp;&nbsp;−·&nbsp;&nbsp;−&nbsp;&nbsp;−<span>T N T T</span></div>') +
          '<div class="ex-text"><span class="kicker">' + esc(c.k) + "</span><h3>" + esc(c.t) + "</h3><p>" + esc(c.p) + "</p></div></a>";
      }).join("") + "</div></section>";
  }
  function onThisDay(exclude) {
    var now = day0(new Date()), y = String(now.getFullYear()), md = ymd(now).slice(5), mo = md.slice(0, 2);
    function clean(arr) {
      var seenTitle = {};
      return arr.filter(function (p) {
        if (exclude && exclude.indexOf(p) >= 0) return false;
        var tk = fold(p.title).slice(0, 40);
        if (seenTitle[tk]) return false;
        seenTitle[tk] = 1;
        return true;
      });
    }
    var list = clean(POSTS.filter(function (p) { return yearOf(p) < y && p.date.slice(5) === md; })), label = "Ngày này năm xưa";
    if (list.length < 2) {
      list = clean(POSTS.filter(function (p) {
        if (yearOf(p) >= y) return false;
        var d = parse(y + p.date.slice(4));
        return Math.abs(d - now) <= 5 * 86400000;
      }));
      label = "Tuần này năm xưa";
    }
    if (!list.length) {
      list = clean(POSTS.filter(function (p) { return yearOf(p) < y && p.date.slice(5, 7) === mo; }));
      label = "Ký ức tháng " + (+mo) + " năm xưa";
    }
    if (!list.length) return "";
    return '<div class="section onthisday"><div class="sec-head"><h2><small>' + label + '</small>Kỷ niệm của Xứ đoàn</h2><a class="link-arrow" href="bien-nien.html">Biên niên</a></div>' +
      '<ol class="list-stories">' + list.slice(0, 4).map(function (p, i) { return listItem(p, i, true); }).join("") + "</ol></div>";
  }

  function home(root) {
    var ev = upcomingEvent();
    var lead = POSTS.filter(function (p) { return p.featured; })[0] || POSTS[0];
    var used = [lead, ev], usedImgs = {};
    if (lead && lead.image) usedImgs[fullFb(lead.image)] = 1;
    var three = POSTS.filter(function (p) {
      if (used.indexOf(p) >= 0 || !p.image) return false;
      return !usedImgs[fullFb(p.image)];
    }).slice(0, 3);
    three.forEach(function (p) { usedImgs[fullFb(p.image)] = 1; });
    used = used.concat(three);
    var rest = POSTS.filter(function (p) { return used.indexOf(p) < 0; }).slice(0, 6);
    var pillars = [["01", "Cầu nguyện", "Gặp gỡ Chúa mỗi ngày bằng lời kinh và sự thinh lặng.", "var(--n-la)"],
      ["02", "Rước Lễ", "Kết hợp với Chúa Giêsu Thánh Thể, trung tâm đời sống đoàn sinh.", "var(--red)"],
      ["03", "Hy sinh", "Tập từ bỏ mình vì yêu Chúa và yêu người.", "var(--n-duong)"],
      ["04", "Làm việc tông đồ", "Mang Chúa đến cho bạn bè, gia đình và xóm làng.", "var(--n-nau)"]];

    var h = "";
    if (ev) h += eventBox(ev);
    h += '<section class="lead reveal"><figure><a href="' + url(lead) + '" tabindex="-1" aria-hidden="true">' + media(lead, "r-3x2", true, "(max-width: 860px) 100vw, 760px") + "</a>" +
      (lead.caption ? "<figcaption>" + esc(lead.caption) + "</figcaption>" : "") + "</figure>" +
      '<div class="lead-text"><span class="kicker">' + esc(cat(lead.category)) + '</span><h2><a href="' + url(lead) + '">' + esc(lead.title) + "</a></h2>" +
      "<p>" + esc(lead.lead) + '</p><div class="byline" style="margin-bottom:18px"><span>' + dmy(lead.date) + "</span><span>" + esc(lead.author || "") + '</span></div>' +
      '<div class="lead-actions"><a class="btn" href="' + url(lead) + '">Đọc bài viết</a>' +
      (lead.photos && lead.photos.length > 1 ? '<a class="btn ghost" href="thu-vien-anh.html">Xem thư viện ảnh</a>' : "") + "</div></div></section>";
    h += '<section class="cols-3" style="margin-top:32px">' + three.map(story).join("") + "</section>";
    h += todayBand();

    function recentMosaic(limit) {
      var albs = albumsAll(), picks = [], seenM = {};
      function pull(skipHero) {
        albs.forEach(function (a) {
          if (picks.length >= limit) return;
          var cap = a.items.length > 3 ? 2 : 1, taken = 0;
          for (var i = 0; i < a.items.length && taken < cap && picks.length < limit; i++) {
            var it = a.items[i], keySrc = it && it.src ? fullFb(it.src) : "";
            if (!keySrc || seenM[keySrc] || (skipHero && usedImgs[keySrc])) continue;
            seenM[keySrc] = 1;
            usedImgs[keySrc] = 1;
            picks.push({ src: it.src, caption: it.caption || a.name, album: a.name, slug: a.slug });
            taken++;
          }
        });
      }
      pull(true);
      if (picks.length < limit) pull(false);
      return picks;
    }
    var mos = recentMosaic(6);
    if (mos.length) {
      h += '<section class="section"><div class="sec-head"><h2><small>Khoảnh khắc</small>Ảnh sinh hoạt gần đây</h2><a class="link-arrow" href="thu-vien-anh.html">Xem thư viện</a></div><div class="mosaic">' +
        mos.map(function (g) {
          return '<a href="thu-vien-anh.html#album=' + esc(g.slug) + '">' + img(g.src, g.caption, { sizes: "(max-width: 860px) 84vw, 520px" }) + "<span>" + esc(g.caption) + "</span></a>";
        }).join("") + "</div></section>";
    }
    h += exploreBand(usedImgs);

    h += '<div class="split section"><div><div class="sec-head"><h2><small>Đọc thêm</small>Bài viết khác</h2><a class="link-arrow" href="chuyen-muc.html">Tất cả bài</a></div>' +
      '<ol class="list-stories home-rest" id="home-rest">' + rest.map(function (p, i) { return listItem(p, i); }).join("") + "</ol>" +
      (rest.length > 4 ? '<div class="rest-more-wrap"><button type="button" class="btn ghost" id="rest-more">Xem thêm bài viết</button></div>' : "") +
      onThisDay(used.concat(rest)) +
      "</div></div>";

    h += '<section class="section pillars-band"><div class="sec-head"><h2><small>Tinh thần Thiếu Nhi Thánh Thể</small>Bốn khẩu hiệu</h2></div><div class="pillars">' +
      pillars.map(function (x) { return '<div class="pillar reveal" style="--pc:' + x[3] + '"><b>' + x[0] + "</b><h3>" + x[1] + "</h3><p>" + x[2] + "</p></div>"; }).join("") +
      "</div></section>";

    root.innerHTML = h;
    var rm = $("#rest-more", root);
    if (rm) rm.addEventListener("click", function () { $("#home-rest", root).classList.add("expanded"); rm.parentNode.remove(); });
    mountAside($(".split", root));
    root.insertAdjacentHTML("afterend", quoteBlock());
  }

  function quoteBlock() {
    return '<section class="bigquote"><div class="wrap"><img src="' + esc(SITE.logoLarge) + '" alt="Biểu trưng Xứ đoàn với hình Cha thánh Giuse Đặng Đình Viên" loading="lazy">' +
      "<div><blockquote>“Chết thì chết, tôi không khóa quá. Tôi là đạo trưởng mà khóa quá thì còn ai theo đạo nữa.”</blockquote>" +
      '<cite>Thánh Giuse Đặng Đình Viên · Bổn mạng Xứ đoàn</cite><p style="margin:16px 0 0"><a class="link-arrow" href="bai-viet.html?id=cha-thanh-giuse-dang-dinh-vien">Câu chuyện của Cha thánh</a></p></div></div></section>';
  }

  function category(root) {
    var c = Q.get("c"), q = (Q.get("q") || "").trim(), yr = Q.get("y") || "", list, title, sub;
    if (q) {
      var f = fold(q);
      list = POSTS.filter(function (p) { return fold(p.title + " " + p.lead + " " + (p.tags || []).join(" ") + " " + plain(p.body)).indexOf(f) >= 0; });
      title = "“" + q + "”";
    } else if (c && CATS[c]) { list = POSTS.filter(function (p) { return p.category === c; }); title = CATS[c]; }
    else { list = POSTS; title = "Tất cả bài viết"; }
    var years = uniq(list.map(yearOf)).sort().reverse();
    if (yr) list = list.filter(function (p) { return yearOf(p) === yr; });
    sub = list.length + (q ? " kết quả tìm kiếm" : " bài viết") + (yr ? " trong năm " + yr : "");
    document.title = (q ? "Tìm: " + q : title) + " | " + SITE.fullName;
    function link(o) {
      var u = new URLSearchParams();
      if (o.c) u.set("c", o.c); if (o.q) u.set("q", o.q); if (o.y) u.set("y", o.y);
      var s = u.toString(); return "chuyen-muc.html" + (s ? "?" + s : "");
    }
    var tabs = '<nav class="cat-tabs" aria-label="Chuyên mục"><a href="chuyen-muc.html"' + (!c && !q ? ' aria-current="page"' : "") + ">Tất cả</a>" +
      Object.keys(CATS).map(function (k) { return '<a href="' + link({ c: k, y: yr }) + '"' + (k === c && !q ? ' aria-current="page"' : "") + ">" + esc(CATS[k]) + "</a>"; }).join("") + "</nav>";
    var ychips = years.length > 1 ? '<nav class="year-chips" aria-label="Lọc theo năm"><a href="' + link({ c: c, q: q }) + '"' + (!yr ? ' aria-current="page"' : "") + ">Mọi năm</a>" +
      years.map(function (y) { return '<a href="' + link({ c: c, q: q, y: y }) + '"' + (y === yr ? ' aria-current="page"' : "") + ">" + y + "</a>"; }).join("") + "</nav>" : "";
    var h = '<header class="page-title"><span class="kicker">' + (q ? "Tìm kiếm" : "Chuyên mục") + "</span><h1>" + esc(title) + "</h1><p>" + esc(sub) + "</p>" + tabs + ychips + "</header>";
    h += '<div class="split"><div><div class="feed" id="feed"></div><div class="pager" id="pager"></div></div></div>';
    root.innerHTML = h;
    var feed = $("#feed", root), pager = $("#pager", root), shown = 0;
    function row(p) {
      return '<article class="reveal"><a href="' + url(p) + '" tabindex="-1" aria-hidden="true">' + media(p, "r-3x2", false, "(max-width: 860px) 100vw, 300px") + '</a><div><span class="kicker">' + esc(cat(p.category)) +
        '</span><h2><a href="' + url(p) + '">' + esc(p.title) + "</a></h2><p>" + esc(clip(p.lead, 260)) + '</p><div class="byline"><span>' + dmy(p.date) + "</span><span>" + minutes(p.body) + " phút đọc</span></div></div></article>";
    }
    function more() {
      var next = list.slice(shown, shown + PAGE_SIZE);
      feed.insertAdjacentHTML("beforeend", next.map(row).join(""));
      shown += next.length;
      pager.innerHTML = shown < list.length ? '<button class="btn ghost" type="button" id="more">Xem thêm ' + Math.min(PAGE_SIZE, list.length - shown) + " bài · còn " + (list.length - shown) + "</button>" : "";
      var b = $("#more", pager); if (b) b.addEventListener("click", function () { more(); reveal(); });
    }
    if (list.length) more();
    else feed.innerHTML = '<div class="empty"><p>Chưa có bài phù hợp. Thử: <a class="link-arrow" href="chuyen-muc.html?q=mua vong">mùa vọng</a> &nbsp; <a class="link-arrow" href="chuyen-muc.html?q=hoa man coi">hoa mân côi</a> &nbsp; <a class="link-arrow" href="bien-nien.html">biên niên</a></p></div>';
    mountAside($(".split", root));
  }

  function article(root) {
    var p = byId(Q.get("id"));
    if (!p) return notFound(root);
    document.title = p.title + " | " + SITE.fullName;
    var md = $('meta[name="description"]'); if (md) md.setAttribute("content", clip(p.lead, 200));
    var allPhotos = [], seenP = {};
    if (p.image) {
      var heroSrc = photoSrc(p.image);
      seenP[heroSrc] = 1;
      allPhotos.push({ src: heroSrc, caption: p.caption || p.title, album: p.title });
    }
    (p.photos || []).forEach(function (f) {
      var src = photoSrc(f);
      if (seenP[src]) return;
      seenP[src] = 1;
      var g = GALLERY.filter(function (x) { return x.src === src; })[0];
      allPhotos.push({ src: src, caption: g ? g.caption : "", album: p.title });
    });
    var gridOffset = p.image ? 1 : 0;
    var gridPhotos = allPhotos.slice(gridOffset);
    var idx = POSTS.indexOf(p), newer = POSTS[idx - 1], older = POSTS[idx + 1], pd = parse(p.date);
    var related = POSTS.filter(function (x) { return x !== p; }).map(function (x) {
      var gap = Math.abs(parse(x.date) - pd) / 86400000;
      return { x: x, s: (x.category === p.category ? 2 : 0) + (x.image ? 3 : 0) + (yearOf(x) === yearOf(p) ? 1.5 : 0) - Math.min(3, gap / 150) };
    }).sort(function (a, b) { return b.s - a.s; }).slice(0, 3).map(function (o) { return o.x; });
    var videoHtml = p.video && p.video.url
      ? '<div class="video-card"><span class="vc-play" aria-hidden="true">▶</span><div class="vc-info"><span class="kicker">Thước phim · Facebook Reel</span><b>' + esc(p.video.note || p.title) + '</b></div>' +
        '<a class="btn" href="' + esc(p.video.url) + '" target="_blank" rel="noopener">' + esc(p.video.label || "Xem video trên Facebook") + "</a></div>"
      : "";
    var h = '<article class="article">' +
      '<nav class="crumbs" aria-label="Đường dẫn"><a href="index.html">Trang chủ</a> / <a href="chuyen-muc.html?c=' + p.category + '">' + esc(cat(p.category)) + '</a> / <a href="bien-nien.html#nam-' + yearOf(p) + '">' + yearOf(p) + "</a></nav>" +
      '<span class="kicker">' + esc(cat(p.category)) + "</span><h1>" + esc(p.title) + '</h1><p class="dek">' + esc(p.lead) + "</p>" +
      '<div class="byline"><span>' + longDate(pd) + "</span><span>" + esc(p.author || "") + "</span><span>" + minutes(p.body) + " phút đọc</span></div>" +
      (p.event && daysUntil(p.event.date) >= 0 ? '<div style="margin-top:22px">' + eventBox(p, true) + "</div>" : "") +
      (p.image ? '<figure class="article-figure wide"><button type="button" class="hero-zoom" aria-label="Phóng to ảnh đại diện">' + media(p, p.imageFit === "contain" ? "r-4x3" : "r-16x9", true, "(max-width: 1100px) 100vw, 1100px") + "</button>" + (p.caption ? "<figcaption>" + esc(p.caption) + "</figcaption>" : "") + "</figure>" : "") +
      videoHtml +
      '<div class="prose">' + p.body + "</div>" +
      (gridPhotos.length ? '<div class="photo-grid" data-n="' + gridPhotos.length + '">' + gridPhotos.map(function (ph, i) {
        return '<button type="button" data-i="' + (gridOffset + i) + '" aria-label="Xem ảnh ' + (gridOffset + i + 1) + (ph.caption ? ": " + esc(ph.caption) : "") + '">' + img(ph.src, ph.caption, { sizes: i === 0 ? "(max-width: 600px) 100vw, 500px" : "(max-width: 600px) 50vw, 250px" }) + "</button>";
      }).join("") + "</div>" : "") +
      (p.source ? '<p class="source">' + esc(p.source.text) + (p.source.url ? ' <a href="' + esc(p.source.url) + '" target="_blank" rel="noopener">Xem nguồn</a>' : "") + "</p>" : "") +
      (p.fb ? '<p class="source fb-src">Bài đăng gốc trên Fanpage của Xứ đoàn' + (p.fbDate ? " (" + esc(p.fbDate) + ")" : "") + ': <a href="' + esc(p.fb) + '" target="_blank" rel="noopener">xem trên Facebook</a></p>' : "") +
      ((p.tags || []).length ? '<div class="tags">' + p.tags.map(function (t) { return '<a href="chuyen-muc.html?q=' + encodeURIComponent(t) + '">' + esc(t) + "</a>"; }).join("") + "</div>" : "") +
      '<div class="share"><span>Chia sẻ</span><button class="btn ghost" type="button" id="sh-fb">Facebook</button><button class="btn ghost" type="button" id="sh-copy">Sao chép liên kết</button><button class="btn ghost" type="button" id="sh-print">In bài</button></div>' +
      ((older || newer) ? '<nav class="prevnext" aria-label="Bài trước, bài sau">' +
        (older ? '<a class="pn-old" href="' + url(older) + '"><small>← Bài trước · ' + dmy(older.date) + "</small><b>" + esc(older.title) + "</b></a>" : "<span></span>") +
        (newer ? '<a class="pn-new" href="' + url(newer) + '"><small>Bài sau · ' + dmy(newer.date) + " →</small><b>" + esc(newer.title) + "</b></a>" : "<span></span>") + "</nav>" : "") +
      "</article>" +
      '<section class="section"><div class="sec-head"><h2><small>Đọc tiếp</small>Bài viết liên quan</h2></div><div class="cols-3">' + related.map(story).join("") + "</div></section>";
    root.innerHTML = h;
    var hz = $(".hero-zoom", root);
    if (hz) hz.addEventListener("click", function () { openLB(allPhotos, 0); });
    $$(".photo-grid button", root).forEach(function (b) { b.addEventListener("click", function () { openLB(allPhotos, +b.getAttribute("data-i")); }); });
    var artEl = $(".article", root);
    if (artEl && !$("#read-progress")) {
      document.body.insertAdjacentHTML("beforeend", '<div class="read-progress" id="read-progress" aria-hidden="true"><i></i></div>');
      var bar = $("#read-progress i");
      function updProg() {
        var r = artEl.getBoundingClientRect(), total = Math.max(1, artEl.offsetHeight - window.innerHeight * 0.65);
        var pct = Math.max(0, Math.min(1, (-r.top + 80) / total));
        bar.style.transform = "scaleX(" + pct.toFixed(4) + ")";
      }
      window.addEventListener("scroll", updProg, { passive: true });
      updProg();
    }
    var link = location.href;
    $("#sh-fb").addEventListener("click", function () {
      if (/^https?:/.test(link) && !/localhost|127\.0\.0\.1/.test(link)) window.open("https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(link), "_blank", "noopener,width=640,height=560");
      else toast("Website cần được đưa lên mạng thì mới chia sẻ lên Facebook được.");
    });
    $("#sh-copy").addEventListener("click", function () {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(function () { toast("Đã sao chép liên kết"); }, function () { toast(link); });
      else toast(link);
    });
    $("#sh-print").addEventListener("click", function () { window.print(); });
  }

  function about(root) {
    var a = byId("gioi-thieu-xu-doan");
    var nganh = [["Chiên Con", "var(--n-hong)", "Các em nhỏ nhất, bắt đầu làm quen với Chúa Giêsu."],
      ["Ấu Nhi", "var(--n-la)", "Học yêu mến Chúa qua lời kinh, bài hát, trò chơi."],
      ["Thiếu Nhi", "var(--n-duong)", "Tập sống bốn khẩu hiệu trong đời thường."],
      ["Nghĩa Sĩ", "var(--n-vang)", "Rèn luyện tinh thần trách nhiệm và phục vụ."],
      ["Hiệp Sĩ", "var(--n-nau)", "Chuẩn bị trở thành người dẫn dắt các em."]];
    var miles = POSTS.filter(function (p) { return p.milestone; }).slice().sort(function (x, y) { return x.date < y.date ? -1 : 1; });
    var years = uniq(POSTS.map(yearOf)).sort();
    var timeline = miles.length >= 3
      ? miles.map(function (p) { return "<li><time>" + dmy(p.date) + '</time><span><a href="' + url(p) + '">' + esc(p.milestoneText || p.title) + "</a></span></li>"; }).join("")
      : [["06/09/2026", "Khai giảng năm học Giáo lý và Thăng cấp Xứ đoàn"], ["12/09/2026", "Mừng sinh nhật Cha xứ Vinh Sơn"], ["13/09/2026", "Tri ân và chia tay Thầy xứ Gioakim"],
        ["Tháng 10/2026", "Chiến dịch “Hoa mân côi dâng Mẹ”, giờ kinh thắp nến bên đài Đức Mẹ"], ["15/11/2026", "Ngày hội “Ngọn lửa tri ân”"],
        ["22/11/2026", "Lễ Chúa Kitô Vua, Bổn mạng Phong trào"], ["29/11/2026", "Bắt đầu Mùa Vọng"]].map(function (t) { return "<li><time>" + t[0] + "</time><span>" + t[1] + "</span></li>"; }).join("");
    var h = '<section class="about-hero"><img src="' + esc(SITE.logoLarge) + '" alt="Logo ' + esc(SITE.fullName) + '">' +
      '<div><span class="kicker">Giới thiệu</span><h1>' + esc(SITE.fullName) + "</h1>" +
      "<p>" + (a ? esc(a.lead) : "") + "</p><p>Biểu trưng của Xứ đoàn gồm Đền Thánh Bác Trạch, hình Cha thánh Giuse Đặng Đình Viên và năm hình người nhỏ mang năm màu khác nhau, cùng vươn lên trên thảm cỏ xanh.</p></div></section>" +
      '<div class="facts"><div><b>' + SITE.founded + "</b><span>Năm thành lập</span></div><div><b>" + (new Date().getFullYear() - SITE.founded) + "</b><span>Năm đồng hành cùng thiếu nhi</span></div>" +
      '<div><b>' + POSTS.length + '</b><span>Bài viết lưu trong <a href="bien-nien.html">Biên niên</a>' + (years.length > 1 ? " (" + years[0] + "–" + years[years.length - 1] + ")" : "") + "</span></div>" +
      "<div><b>" + esc(SITE.followers || "3.400+") + "</b><span>Người theo dõi Fanpage</span></div></div>" +
      '<div class="split"><div>' +
      (a ? '<div class="prose">' + a.body + "</div>" : "") +
      '<div class="section"><div class="sec-head"><h2><small>Năm màu trên biểu trưng</small>Các ngành sinh hoạt</h2></div><div class="nganh">' +
      nganh.map(function (n) { return '<div style="--c:' + n[1] + '"><h3>' + n[0] + "</h3><p>" + n[2] + "</p></div>"; }).join("") + "</div></div>" +
      '<div class="section"><div class="sec-head"><h2><small>' + (miles.length >= 3 ? "Từ năm " + yearOf(miles[0]) + " đến nay" : "Năm học 2026–2027") + '</small>Những dấu mốc</h2><a class="link-arrow" href="bien-nien.html">Biên niên đầy đủ</a></div><ol class="timeline">' +
      timeline + "</ol></div></div></div>";
    root.innerHTML = h;
    mountAside($(".split", root));
    root.insertAdjacentHTML("afterend", quoteBlock());
  }

  function gallery(root) {
    var albums = albumsAll(), total = 0;
    albums.forEach(function (a) { total += a.items.length; });
    var years = uniq(albums.map(function (a) { return a.date.slice(0, 4); }).filter(Boolean)).sort().reverse();
    var h = '<header class="page-title"><span class="kicker">Thư viện ảnh</span><h1>Khoảnh khắc Xứ đoàn</h1><p>' + total + " ảnh · " + albums.length +
      " album · Bấm vào album để xem, dùng phím mũi tên để chuyển ảnh</p>" +
      (years.length > 1 ? '<nav class="year-chips" aria-label="Lọc theo năm"><button type="button" data-y="" aria-pressed="true">Mọi năm</button>' +
        years.map(function (y) { return '<button type="button" data-y="' + y + '" aria-pressed="false">' + y + "</button>"; }).join("") + "</nav>" : "") + "</header>" +
      '<div id="album-view" hidden></div><div class="album-grid" id="album-grid">' + albums.map(function (a) {
        var cover = a.items[0];
        return '<a class="album-card reveal" href="#album=' + a.slug + '" data-y="' + a.date.slice(0, 4) + '"><div class="photo r-4x3">' + img(cover.src, a.name, { sizes: "(max-width: 600px) 50vw, 300px" }) +
          "<span class=\"count\">" + a.items.length + " ảnh</span></div><h3>" + esc(a.name) + "</h3><p>" + (a.date ? dmy(a.date) : "") + "</p></a>";
      }).join("") + "</div>" +
      '<p style="text-align:center;margin-top:30px"><a class="btn ghost" href="' + esc(SITE.facebook) + '" target="_blank" rel="noopener">Xem thêm album trên Fanpage</a></p>';
    root.innerHTML = h;
    var grid = $("#album-grid", root), view = $("#album-view", root), bySlug = {};
    albums.forEach(function (a) { bySlug[a.slug] = a; });
    $$(".year-chips button", root).forEach(function (b) {
      b.addEventListener("click", function () {
        var y = b.getAttribute("data-y");
        $$(".year-chips button", root).forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
        $$(".album-card", grid).forEach(function (c) { c.hidden = !!y && c.getAttribute("data-y") !== y; });
        if (!view.hidden) location.hash = "";
      });
    });
    function showAlbum(a) {
      grid.hidden = true; view.hidden = false;
      var p = a.post && byId(a.post);
      view.innerHTML = '<div class="album-head"><button class="btn ghost" type="button" id="album-back">← Tất cả album</button><div><h2>' + esc(a.name) + "</h2><p>" +
        (a.date ? dmy(a.date) + " · " : "") + a.items.length + " ảnh" + (p ? ' · <a class="link-arrow" href="' + url(p) + '">Đọc bài</a>' : "") + "</p></div></div>" +
        '<div class="masonry">' + a.items.map(function (g, i) {
          return '<figure><button type="button" data-i="' + i + '" aria-label="Xem ảnh ' + (i + 1) + (g.caption ? ": " + esc(g.caption) : "") + '">' + img(g.src, g.caption, { sizes: "(max-width: 600px) 100vw, 380px" }) + "</button>" +
            (g.caption ? "<figcaption>" + esc(g.caption) + "</figcaption>" : "") + "</figure>";
        }).join("") + "</div>";
      $("#album-back", view).addEventListener("click", function () { location.hash = ""; });
      $$(".masonry button", view).forEach(function (b) { b.addEventListener("click", function () { openLB(a.items, +b.getAttribute("data-i")); }); });
      window.scrollTo(0, Math.max(0, root.offsetTop - 60));
    }
    function route() {
      var m = /^#album=([\w-]+)$/.exec(location.hash);
      if (m && bySlug[m[1]]) { showAlbum(bySlug[m[1]]); return; }
      view.hidden = true; view.innerHTML = ""; grid.hidden = false;
      var k = /^#anh-(\d+)$/.exec(location.hash);
      if (k && GALLERY[+k[1]]) setTimeout(function () { openLB(GALLERY, +k[1]); }, 200);
    }
    window.addEventListener("hashchange", route);
    route();
  }

  function archive(root) {
    var groups = {}, years = [];
    POSTS.forEach(function (p) { var y = yearOf(p); if (!groups[y]) { groups[y] = []; years.push(y); } groups[y].push(p); });
    years.sort().reverse();
    var nPhotos = 0, srcs = {};
    POSTS.forEach(function (p) { [p.image].concat((p.photos || []).map(photoSrc)).forEach(function (s) { if (s && !srcs[s]) { srcs[s] = 1; nPhotos++; } }); });
    var first = years[years.length - 1] || SITE.founded;
    document.title = "Biên niên | " + SITE.fullName;
    var h = '<header class="page-title"><span class="kicker">Biên niên</span><h1>Hành trình Xứ đoàn qua từng năm</h1><p>' + POSTS.length + " bài viết · " + nPhotos + " ảnh · từ năm " + first + " đến nay</p>" +
      '<nav class="year-chips arch-sticky-years" aria-label="Chọn năm">' + years.map(function (y, idx) { return '<a href="#nam-' + y + '" data-yr="' + y + '"' + (idx === 0 ? ' aria-current="true"' : "") + ">" + y + " <small>" + groups[y].length + "</small></a>"; }).join("") +
      '<button type="button" id="arch-toggle-all" class="arch-all-btn">Mở tất cả năm</button></nav></header>' +
      '<div class="arch-tools" role="search"><label class="sr-only" for="arch-q">Tìm trong biên niên</label><input id="arch-q" type="search" placeholder="Tìm trong biên niên – không cần dấu: giang sinh, trai he, trung thu…" autocomplete="off">' +
      '<label class="sr-only" for="arch-c">Chuyên mục</label><select id="arch-c"><option value="">Mọi chuyên mục</option>' + Object.keys(CATS).map(function (k) { return '<option value="' + k + '">' + esc(CATS[k]) + "</option>"; }).join("") + "</select>" +
      '<label class="arch-chk"><input type="checkbox" id="arch-i"> Chỉ bài có ảnh</label><span class="arch-count" id="arch-count" role="status"></span></div>';
    h += '<div class="arch">' + years.map(function (y, idx) {
      var months = {}, mo = [], yPhotos = 0;
      groups[y].forEach(function (p) {
        var m = +p.date.slice(5, 7); if (!months[m]) { months[m] = []; mo.push(m); } months[m].push(p);
        yPhotos += (p.photos && p.photos.length ? p.photos.length : (p.image ? 1 : 0));
      });
      var isOpen = idx === 0;
      return '<details class="arch-year" id="nam-' + y + '"' + (isOpen ? " open" : "") + '><summary class="arch-year-head"><b>' + y + "</b><span>" + groups[y].length + " bài viết · " + yPhotos + ' ảnh</span><em class="arch-chev" aria-hidden="true">▾</em></summary>' +
        '<div class="arch-year-body">' + mo.map(function (m) {
          return '<div class="arch-month"><h3>Tháng ' + m + '</h3><ol class="arch-list">' + months[m].map(function (p) {
            var d = parse(p.date);
            return '<li data-s="' + esc(fold(p.title + " " + p.lead + " " + (p.tags || []).join(" "))) + '" data-c="' + esc(p.category) + '" data-i="' + (p.image ? 1 : 0) + '">' +
              '<time datetime="' + p.date + '"><b>' + pad(d.getDate()) + "</b>" + MONTH_SHORT[d.getMonth()] + "</time>" +
              '<a class="arch-thumb" href="' + url(p) + '" tabindex="-1" aria-hidden="true">' + media(p, "r-4x3", false, "160px") + "</a>" +
              '<div><span class="kicker">' + esc(cat(p.category)) + '</span><h4><a href="' + url(p) + '">' + esc(p.title) + "</a></h4><p>" + esc(clip(p.lead, 150)) + "</p></div></li>";
          }).join("") + "</ol></div>";
        }).join("") + "</div></details>";
    }).join("") + "</div>" + '<div class="empty" id="arch-empty" hidden><p>Không có bài nào khớp bộ lọc.</p></div>';
    root.innerHTML = h;
    var qi = $("#arch-q", root), ci = $("#arch-c", root), ii = $("#arch-i", root), out = $("#arch-count", root);
    var ta = $("#arch-toggle-all", root), allExpanded = false;
    if (ta) ta.addEventListener("click", function () {
      allExpanded = !allExpanded;
      $$(".arch-year", root).forEach(function (d, i) { d.open = allExpanded || i === 0; });
      ta.textContent = allExpanded ? "Thu gọn năm cũ" : "Mở tất cả năm";
    });
    $$(".arch-sticky-years a[data-yr]", root).forEach(function (a) {
      a.addEventListener("click", function () {
        var det = $("#nam-" + a.getAttribute("data-yr"), root);
        if (det) det.open = true;
      });
    });
    if (/^#nam-\d{4}$/.test(location.hash)) {
      var targetDet = $(location.hash, root);
      if (targetDet) targetDet.open = true;
    }
    function apply() {
      var f = fold(qi.value.trim()), c = ci.value, onlyImg = ii.checked, filtering = !!(f || c || onlyImg), n = 0;
      $$(".arch-list li", root).forEach(function (li) {
        var ok = (!f || li.getAttribute("data-s").indexOf(f) >= 0) && (!c || li.getAttribute("data-c") === c) && (!onlyImg || li.getAttribute("data-i") === "1");
        li.hidden = !ok; if (ok) n++;
      });
      $$(".arch-month", root).forEach(function (m) { m.hidden = !$$(".arch-list li", m).some(function (li) { return !li.hidden; }); });
      $$(".arch-year", root).forEach(function (s, idx) {
        var has = $$(".arch-month", s).some(function (m) { return !m.hidden; });
        s.hidden = !has;
        if (filtering && has) s.open = true;
        else if (!filtering && !allExpanded) s.open = (idx === 0);
      });
      out.textContent = filtering ? n + " bài phù hợp" : "";
      $("#arch-empty", root).hidden = n > 0;
    }
    qi.addEventListener("input", apply); ci.addEventListener("change", apply); ii.addEventListener("change", apply);
    if (Q.get("q")) { qi.value = Q.get("q"); apply(); }
  }

  function contact(root) {
    var h = '<header class="page-title"><span class="kicker">Liên hệ</span><h1>Kết nối với Xứ đoàn</h1><p>Đăng ký sinh hoạt cho con em, hỏi lịch học Giáo lý hoặc góp ý cho Xứ đoàn</p></header>' +
      '<div class="contact"><dl>' +
        '<dt>Điện thoại</dt><dd><a href="' + esc(SITE.phoneHref) + '">' + esc(SITE.phone) + "</a></dd>" +
        '<dt>Email</dt><dd><a href="mailto:' + esc(SITE.email) + '">' + esc(SITE.email) + "</a></dd>" +
        '<dt>Fanpage</dt><dd><a href="' + esc(SITE.facebook) + '" target="_blank" rel="noopener">facebook.com/tnttbactrach</a></dd>' +
        (SITE.youtube ? '<dt>YouTube</dt><dd><a href="' + esc(SITE.youtube) + '" target="_blank" rel="noopener">Đền Thánh Bác Trạch</a></dd>' : "") +
        "<dt>Nơi sinh hoạt</dt><dd>" + esc(SITE.parish) + (SITE.address ? '<br><small style="font-size:15px;color:var(--ink-2)">' + esc(SITE.address) + "</small>" : "") + '<br><a class="link-arrow" href="den-thanh.html#den-thanh-ban-do" style="font-size:12px">Xem bản đồ</a></dd></dl>' +
      '<form id="cf" novalidate><div class="field"><label for="cf-name">Họ và tên</label><input id="cf-name" autocomplete="name" required></div>' +
        '<div class="field"><label for="cf-type">Bạn cần</label><select id="cf-type"><option>Đăng ký sinh hoạt cho con em</option><option>Hỏi về lịch học Giáo lý</option><option>Góp ý cho Xứ đoàn</option><option>Việc khác</option></select></div>' +
        '<div class="field"><label for="cf-msg">Lời nhắn</label><textarea id="cf-msg" required></textarea></div>' +
        '<button class="btn" type="submit">Soạn email gửi Xứ đoàn</button><p class="form-msg" id="cf-msg-out" role="status"></p>' +
        '<p class="byline">Nút này mở ứng dụng email trên máy bạn với nội dung đã điền sẵn; bạn kiểm tra rồi bấm gửi.</p></form></div>';
    root.innerHTML = h;
    $("#cf").addEventListener("submit", function (e) {
      e.preventDefault();
      var n = $("#cf-name").value.trim(), m = $("#cf-msg").value.trim(), t = $("#cf-type").value, o = $("#cf-msg-out");
      if (!n || !m) { o.textContent = "Bạn vui lòng điền họ tên và lời nhắn."; o.style.color = "var(--red)"; return; }
      location.href = "mailto:" + SITE.email + "?subject=" + encodeURIComponent("[Website] " + t) + "&body=" + encodeURIComponent("Họ tên: " + n + "\n\n" + m);
      o.textContent = "Đang mở ứng dụng email…"; o.style.color = "var(--ink-2)";
    });
  }

  function notFound(root) {
    document.title = "Không tìm thấy | " + SITE.fullName;
    root.innerHTML = '<div class="empty"><div class="big">404</div><p>Trang hoặc bài viết này không tồn tại, hoặc đã được đổi địa chỉ.</p><p><a class="btn" href="index.html">Về trang chủ</a> &nbsp; <a class="btn ghost" href="bien-nien.html">Xem Biên niên</a></p></div>';
  }

  /* ---------------- khởi động ---------------- */
  var BUILTIN = { home: home, category: category, article: article, about: about, gallery: gallery, contact: contact, archive: archive };
  function hasStatic(root) {
    return Array.prototype.some.call(root.children, function (el) { return el.tagName !== "NOSCRIPT"; });
  }
  var API = {
    SITE: SITE, CATS: CATS, FEASTS: FEASTS, GALLERY: GALLERY, POSTS: POSTS, PAGE: PAGE, Q: Q, PHOTO_DIR: PHOTO_DIR, STRIPE: STRIPE, WD: WD, MONTH_SHORT: MONTH_SHORT,
    $: $, $$: $$, esc: esc, pad: pad, parse: parse, ymd: ymd, day0: day0, addDays: addDays, daysUntil: daysUntil, dmy: dmy, longDate: longDate,
    plain: plain, minutes: minutes, clip: clip, cat: cat, url: url, fold: fold, slug: slug, store: store, byId: byId, img: img, thumb: thumb, photoSrc: photoSrc,
    media: media, story: story, listItem: listItem, liturgy: liturgy, lichInfo: lichInfo, easter: easter, advent1: advent1,
    mountAside: mountAside, openLB: openLB, reveal: reveal, toast: toast, quoteBlock: quoteBlock, albums: albumsAll
  };
  function boot() {
    try {
      shell();
      var root = $("#noi-dung");
      var ext = window.TNTT_PAGES || {};
      var fn = BUILTIN[PAGE] || ext[PAGE];
      if (fn) fn(root, API);
      else if (!hasStatic(root)) notFound(root);
      reveal();
      document.dispatchEvent(new CustomEvent("tntt:ready", { detail: API }));
    } catch (err) {
      var r = $("#noi-dung"); if (r) r.innerHTML = '<div class="empty"><p>Có lỗi khi hiển thị trang. Vui lòng tải lại.</p></div>';
      if (window.console) console.error("[TNTT]", err);
    }
  }
  window.__TNTT = API;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
