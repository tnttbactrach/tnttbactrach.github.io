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
    ["ky-nang.html", "Kỹ năng TNTT"], ["feed.xml", "Bản tin RSS"]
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

  var STRIPE_INTERACTIVE = '<div class="stripe-interactive" role="region" aria-label="Năm màu ngành Thiếu Nhi Thánh Thể">' +
    [
      ["Chiên Con", "Hiền lành"],
      ["Ấu Nhi", "Ngoan"],
      ["Thiếu Nhi", "Hy sinh"],
      ["Nghĩa Sĩ", "Chinh phục"],
      ["Hiệp Sĩ", "Dấn thân"]
    ].map(function (b) {
      return '<a class="st-seg" href="gioi-thieu.html#cac-nganh" aria-label="Ngành ' + b[0] + ' – ' + b[1] + '"><span class="st-tip">' + b[0] + " · " + b[1] + "</span></a>";
    }).join("") + "</div>";
  var SACRED_DIV = '<div class="sacred-div" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M16 4v24M8 12h16"/><circle cx="16" cy="12" r="2.2" fill="currentColor" stroke="none"/><path d="M12 22l4-3 4 3" opacity=".7"/></svg></div>';
  var BASILICA_SILHOUETTE = '<svg class="footer-silhouette" viewBox="0 0 1200 90" preserveAspectRatio="xMidYMax slice" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">' +
    '<path d="M0 88H430V58L444 46V26L450 8L456 26V46L470 58V48H530V38L560 16L590 38V48H650V58L664 46V26L670 8L676 26V46L690 58V88H1200"/>' +
    '<path d="M450 2V9M447 5H453M670 2V9M667 5H673M560 9V16M557 12H563" stroke-width="1.4"/>' +
    '<circle cx="560" cy="48" r="8"/><path d="M510 88V68A12 12 0 0 1 534 68V88M548 88V64A12 12 0 0 1 572 64V88M586 88V68A12 12 0 0 1 610 68V88"/>' +
    '</svg>';
  var CAT_COLOR = { "tin-xu-doan": "var(--red)", "thong-bao": "var(--gold)", "phung-vu": "var(--season-accent)", "guong-thanh": "var(--n-duong)", "gioi-thieu": "var(--n-la)" };

  function shell() {
    var now = new Date(), L = liturgy(now), key = navKey();
    var mastTag = PAGE === "home" ? "h1" : "span";
    document.documentElement.setAttribute("data-season", L.key || "ordinary");
    $("#site-header").innerHTML =
      '<a class="skip" href="#noi-dung">Bỏ qua, đến nội dung chính</a>' +
      '<div class="utility"><div class="wrap">' +
        '<a class="lit" href="lich-cong-giao.html" title="Mở Lịch Công giáo"><span class="lit-dot" style="background:' + esc(L.color) + '"></span>' + esc(longDate(now)) +
          '<span class="hide-sm">&nbsp;·&nbsp;' + esc(L.name) + "</span></a>" +
        '<nav aria-label="Tiện ích">' +
          '<button type="button" id="btn-fx" class="btn-fx hide-sm" title="Bật/tắt hiệu ứng không khí mùa lễ">✦ Mùa lễ</button>' +
          '<button type="button" id="btn-bm" title="Bài viết đã lưu đọc sau">★ Đã lưu <span class="bm-cnt" id="bm-cnt" hidden>0</span></button>' +
          '<button type="button" id="btn-search" aria-expanded="false" aria-controls="searchbar" title="Tìm kiếm nhanh (Ctrl+K)">Tìm kiếm</button>' +
          '<button type="button" id="btn-theme" title="Chuyển nền sáng/tối (D)">Nền tối</button>' +
          '<a class="hide-sm" href="' + esc(SITE.facebook) + '" target="_blank" rel="noopener">Fanpage</a>' +
        "</nav></div></div>" +
      '<header class="masthead"><div class="wrap mast-wrap">' +
        '<span class="mast-side left">Thành lập ' + esc(SITE.founded) + "</span>" +
        '<a href="index.html" aria-label="Về trang chủ">' +
          '<span class="mast-emblem"><img src="' + esc(SITE.logo) + '" alt="Logo ' + esc(SITE.fullName) + '" width="104" height="104"></span>' +
          '<span class="mast-text">' +
            '<span class="mast-pre">' + esc(SITE.pre) + "</span>" +
            "<" + mastTag + ' class="mast-name">' + esc(SITE.name) + "</" + mastTag + ">" +
            '<span class="mast-sub">' + esc(SITE.parish) + " · Thành lập năm " + esc(SITE.founded) + "</span>" +
          "</span>" +
        "</a>" +
        '<span class="mast-side right">Giáo phận Thái Bình</span>' +
      "</div></header>" + STRIPE_INTERACTIVE +
      '<nav class="mainnav" id="mainnav" aria-label="Menu chính"><div class="wrap">' +
        '<a class="nav-mini-logo" href="index.html" aria-label="Trang chủ" tabindex="-1"><img src="' + esc(SITE.logo) + '" alt="" width="32" height="32"></a>' +
        '<button class="nav-toggle" id="nav-toggle" aria-expanded="false" aria-controls="nav-list">Mục lục ☰</button>' +
        '<ul id="nav-list">' + NAV_GROUPS.map(function (n) { return renderNavItem(n, key); }).join("") + "</ul>" +
      "</div></nav>" +
      '<div class="searchbar" id="searchbar"><div class="wrap"><form action="chuyen-muc.html" role="search">' +
        '<label class="sr-only" for="q">Tìm bài viết</label><input id="q" name="q" type="search" autocomplete="off" placeholder="Gõ từ khóa, không cần dấu: giang sinh, ngon lua, mua vong, trai he…" value="' + esc(Q.get("q") || "") + '">' +
        '<button class="btn" type="submit">Tìm</button></form><div class="search-suggest" id="search-suggest" hidden></div></div></div>';

    $("#site-footer").innerHTML =
      '<footer class="footer">' + STRIPE + BASILICA_SILHOUETTE + '<div class="wrap inner">' +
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
      '<button class="to-top" id="to-top" aria-label="Lên đầu trang"><svg viewBox="0 0 44 44" aria-hidden="true"><circle class="tt-bg" cx="22" cy="22" r="20"/><circle class="tt-fg" id="tt-ring" cx="22" cy="22" r="20"/></svg><span>↑</span></button>' +
      '<div class="toast" id="toast" role="status" aria-live="polite"></div>';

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
    function toggleTheme(ev) {
      var n = isDark() ? "light" : "dark";
      var applyTheme = function () {
        store("theme", n);
        setTheme(n);
        document.dispatchEvent(new CustomEvent("tntt:theme", { detail: { dark: isDark() } }));
      };
      var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!reduce && document.startViewTransition && ev && ev.clientX) {
        var x = ev.clientX, y = ev.clientY;
        var endR = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        var vt = document.startViewTransition(applyTheme);
        vt.ready.then(function () {
          document.documentElement.animate(
            { clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + endR + "px at " + x + "px " + y + "px)"] },
            { duration: 480, easing: "cubic-bezier(0.16, 1, 0.3, 1)", pseudoElement: "::view-transition-new(root)" }
          );
        }).catch(function () {});
      } else {
        applyTheme();
      }
    }
    bt.addEventListener("click", toggleTheme);

    var top = $("#to-top"), ring = $("#tt-ring"), mast = $(".masthead");
    function onScroll() {
      var sy = window.scrollY;
      top.classList.toggle("show", sy > 480);
      nav.classList.toggle("stuck", mast.getBoundingClientRect().bottom < 0);
      if (ring) {
        var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        var pct = Math.max(0, Math.min(1, sy / max));
        ring.style.strokeDashoffset = (126 * (1 - pct)).toFixed(1);
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
    top.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
    initSeasonCanvas(L.key);
    initCmdK();
  }

  function toast(m) { var t = $("#toast"); t.innerHTML = '<span aria-hidden="true">✓</span> ' + esc(m); t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove("show"); }, 2600); }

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
  function countdownBox() {
    var next = upcoming(1)[0];
    if (!next) return "";
    var n = daysUntil(next.date), d = parse(next.date);
    return '<section class="box cd-box" aria-label="Đếm ngược ngày lễ sắp tới"><h3>Đếm ngược sắp tới</h3>' +
      '<div class="cd-card"><div class="cd-num"><b>' + (n <= 0 ? "0" : n) + '</b><span>ngày nữa</span></div>' +
      '<div><a class="cd-title" href="lich-cong-giao.html?d=' + next.date + '">' + esc(next.name) + "</a>" +
      '<small class="cd-date">' + WD[d.getDay()] + ", " + dmy(next.date) + "</small></div></div></section>";
  }
  function aside() {
    var h = '<aside class="aside" aria-label="Lịch và thông tin">' + countdownBox() + litBox();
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
  function postBadge(p) {
    if (p.video && p.video.url) return '<span class="photo-badge is-video">▶ Video</span>';
    if (p.photos && p.photos.length > 1) return '<span class="photo-badge">📷 ' + p.photos.length + " ảnh</span>";
    return "";
  }
  function story(p) {
    var kc = CAT_COLOR[p.category] || "var(--red)";
    var m = media(p, "r-3x2").replace("</div>", postBadge(p) + "</div>");
    return '<article class="story reveal"><a href="' + url(p) + '" tabindex="-1" aria-hidden="true">' + m + "</a>" +
      '<span class="kicker"><i class="kicker-dot" style="--kc:' + kc + '"></i><a href="chuyen-muc.html?c=' + p.category + '">' + esc(cat(p.category)) + "</a></span>" +
      '<h3><a href="' + url(p) + '">' + esc(p.title) + "</a></h3><p>" + esc(clip(p.lead, 200)) + '</p><div class="byline"><span>' + dmy(p.date) + "</span><span>" + minutes(p.body) + " phút đọc</span></div></article>";
  }
  function listItem(p, i, ago) {
    var extra = ago ? "<span>" + (new Date().getFullYear() - +yearOf(p)) + " năm trước</span>" : "";
    var hp = p.image ? ' data-preview="' + esc(photoSrc(p.image)) + '"' : "";
    return '<li class="reveal"' + hp + '><span class="num">' + pad(i + 1) + '</span><div><span class="kicker">' + esc(cat(p.category)) + '</span><h3><a href="' + url(p) + '">' + esc(p.title) +
      '</a></h3><div class="byline"><span>' + dmy(p.date) + "</span>" + extra + '</div></div><a href="' + url(p) + '" tabindex="-1" aria-hidden="true">' + media(p, "r-4x3", false, "160px") + "</a></li>";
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

  /* lightbox chuẩn điện ảnh (Mục 55: kính mờ, dải phim, tải ảnh, sao chép link) */
  var LB = { list: [], i: 0, last: null };
  function lightbox() {
    if ($("#lightbox")) return;
    document.body.insertAdjacentHTML("beforeend", '<div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Xem ảnh">' +
      '<div class="lb-bar"><button class="lb-act" type="button" id="lb-play">▶ Trình chiếu</button><a class="lb-act" id="lb-dl" download>↓ Tải ảnh</a><button class="lb-act" type="button" id="lb-link">Sao chép link</button></div>' +
      '<div class="stage"><img alt=""></div><div class="cap"></div><div class="lb-strip" id="lb-strip"></div>' +
      '<button class="lb-close" type="button" aria-label="Đóng">×</button><button class="lb-prev" type="button" aria-label="Ảnh trước">‹</button><button class="lb-next" type="button" aria-label="Ảnh sau">›</button></div>');
    var lb = $("#lightbox");
    function stopSlide() { clearInterval(LB.timer); LB.timer = null; var bp = $("#lb-play", lb); if (bp) bp.textContent = "▶ Trình chiếu"; }
    LB.stopSlide = stopSlide;
    $("#lb-play", lb).addEventListener("click", function () {
      if (LB.timer) { stopSlide(); return; }
      this.textContent = "⏸ Dừng";
      LB.timer = setInterval(function () { showLB(LB.i + 1); }, 3800);
    });
    $(".lb-close", lb).addEventListener("click", closeLB);
    $(".lb-prev", lb).addEventListener("click", function () { stopSlide(); showLB(LB.i - 1); });
    $(".lb-next", lb).addEventListener("click", function () { stopSlide(); showLB(LB.i + 1); });
    $("#lb-link", lb).addEventListener("click", function () {
      var it = LB.list[LB.i], shareUrl = location.origin + location.pathname.replace(/[^/]*$/, "") + "thu-vien-anh.html?photo=" + encodeURIComponent(it.src);
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(shareUrl).then(function () { toast("Đã sao chép link ảnh"); });
      else toast(shareUrl);
    });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("stage")) closeLB(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") closeLB(); else if (e.key === "ArrowLeft") showLB(LB.i - 1); else if (e.key === "ArrowRight") showLB(LB.i + 1);
    });
    var x0 = null;
    lb.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) showLB(LB.i + (dx < 0 ? 1 : -1)); x0 = null; });
  }
  function openLB(list, i) {
    if (!list || !list.length) return;
    lightbox();
    LB.list = list;
    LB.last = document.activeElement;
    var strip = $("#lb-strip");
    if (strip) {
      if (list.length > 1 && list.length <= 60) {
        strip.hidden = false;
        strip.innerHTML = list.map(function (it, idx) {
          return '<button type="button" data-idx="' + idx + '" aria-label="Ảnh ' + (idx + 1) + '"><img src="' + esc(thumb(it.src)) + '" alt="" loading="lazy"></button>';
        }).join("");
        $$("button", strip).forEach(function (b) { b.addEventListener("click", function () { showLB(+b.getAttribute("data-idx")); }); });
      } else {
        strip.hidden = true;
        strip.innerHTML = "";
      }
    }
    $("#lightbox").classList.add("open");
    document.body.style.overflow = "hidden";
    showLB(i || 0);
    $(".lb-close").focus();
  }
  function showLB(i) {
    var n = LB.list.length; LB.i = (i + n) % n; var it = LB.list[LB.i], lb = $("#lightbox");
    $(".stage img", lb).src = fullFb(it.src); $(".stage img", lb).alt = it.caption || "";
    var dl = $("#lb-dl", lb); if (dl) dl.href = fullFb(it.src);
    $(".cap", lb).innerHTML = "<small>" + esc(it.album || "") + " · " + (LB.i + 1) + " / " + n + "</small>" + esc(it.caption || "") +
      (it.post && byId(it.post) ? ' <a href="' + url(byId(it.post)) + '">Đọc bài gốc →</a>' : "");
    var strip = $("#lb-strip", lb);
    if (strip && !strip.hidden) {
      $$("button", strip).forEach(function (b, idx) {
        b.classList.toggle("on", idx === LB.i);
        if (idx === LB.i && b.scrollIntoView) b.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      });
    }
  }
  function closeLB() { if (LB.stopSlide) LB.stopSlide(); $("#lightbox").classList.remove("open"); document.body.style.overflow = ""; if (LB.last) LB.last.focus(); }

  /* hiệu ứng xuất hiện đa tầng có nhịp điệu (Mục 38) */
  function reveal() {
    $$(".cols-3, .pillars, .explore-grid, .album-grid").forEach(function (wrap) {
      $$(".reveal", wrap).forEach(function (el, idx) { el.style.setProperty("--rv-d", Math.min(idx, 5) * 75 + "ms"); });
    });
    var els = $$(".reveal:not(.in)");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }); }, { rootMargin: "0px 0px -36px 0px" });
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
        return '<a class="ex-card tilt-card reveal ' + (c.cls || "") + '" href="' + c.href + '">' +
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
    var heroSlides = [lead].concat(POSTS.filter(function (p) { return p !== lead && p.image; })).slice(0, 4);
    var used = [lead, ev], usedImgs = {};
    if (lead && lead.image) usedImgs[fullFb(lead.image)] = 1;
    var three = POSTS.filter(function (p) {
      if (used.indexOf(p) >= 0 || !p.image) return false;
      return !usedImgs[fullFb(p.image)];
    }).slice(0, 3);
    three.forEach(function (p) { usedImgs[fullFb(p.image)] = 1; });
    used = used.concat(three);
    var rest = POSTS.filter(function (p) { return used.indexOf(p) < 0; }).slice(0, 6);
    var pillars = [
      ["I", "Cầu nguyện", "Gặp gỡ Chúa mỗi ngày bằng lời kinh và sự thinh lặng.", "var(--n-la)",
        '<svg class="pl-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 3v18M7 8h10"/><circle cx="12" cy="8" r="2"/></svg>',
        "“Anh em hãy cầu nguyện không ngừng.” (1 Tx 5,17)"],
      ["II", "Rước Lễ", "Kết hợp với Chúa Giêsu Thánh Thể, trung tâm đời sống đoàn sinh.", "var(--red)",
        '<svg class="pl-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 4h12v4a6 6 0 0 1-12 0V4zM12 14v6M8 20h8"/></svg>',
        "“Tôi là bánh hằng sống từ trời xuống.” (Ga 6,51)"],
      ["III", "Hy sinh", "Tập từ bỏ mình vì yêu Chúa và yêu người.", "var(--n-duong)",
        '<svg class="pl-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z"/></svg>',
        "“Ai muốn theo Thầy, phải từ bỏ chính mình.” (Mt 16,24)"],
      ["IV", "Làm việc tông đồ", "Mang Chúa đến cho bạn bè, gia đình và xóm làng.", "var(--n-nau)",
        '<svg class="pl-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18"/></svg>',
        "“Chính anh em là ánh sáng cho trần gian.” (Mt 5,14)"]
    ];

    function renderLeadInner(p) {
      var m = media(p, "r-3x2", true, "(max-width: 860px) 100vw, 760px").replace("</div>", postBadge(p) + "</div>");
      var kc = CAT_COLOR[p.category] || "var(--red)";
      return '<figure><div class="lead-frame"><a href="' + url(p) + '" tabindex="-1" aria-hidden="true">' + m + "</a></div>" +
        (p.caption ? "<figcaption>" + esc(p.caption) + "</figcaption>" : "") + "</figure>" +
        '<div class="lead-text"><span class="kicker"><i class="kicker-dot" style="--kc:' + kc + '"></i>' + esc(cat(p.category)) + '</span><h2><a href="' + url(p) + '">' + esc(p.title) + "</a></h2>" +
        "<p>" + esc(p.lead) + '</p><div class="byline" style="margin-bottom:18px"><span>' + dmy(p.date) + "</span><span>" + minutes(p.body) + ' phút đọc</span></div>' +
        '<div class="lead-actions"><a class="btn" href="' + url(p) + '">Đọc bài viết</a>' +
        (p.photos && p.photos.length > 1 ? '<button type="button" class="btn ghost" id="hero-quick-lb">Xem nhanh ' + p.photos.length + ' ảnh</button>' : "") + "</div></div>";
    }

    var h = "";
    if (ev) h += eventBox(ev);
    h += '<section class="lead-wrap reveal" aria-label="Tin tiêu điểm"><div class="lead" id="hero-stage">' + renderLeadInner(lead) + "</div>" +
      (heroSlides.length > 1 ? '<div class="hero-switcher" role="tablist" aria-label="Chuyển tin tiêu điểm">' +
        heroSlides.map(function (sp, idx) {
          return '<button type="button" class="hs-tab" role="tab" data-hi="' + idx + '" aria-selected="' + (idx === 0 ? "true" : "false") + '">' +
            "<small>" + dmy(sp.date) + " · " + esc(cat(sp.category)) + "</small><b>" + esc(sp.title) + '</b><span class="hs-bar" aria-hidden="true"></span></button>';
        }).join("") + "</div>" : "") + "</section>";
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
            picks.push({ src: it.src, caption: it.caption || a.name, album: a.name, slug: a.slug, count: a.items.length });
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
      h += SACRED_DIV + '<section class="section" style="margin-top:16px"><div class="sec-head"><h2><small>Khoảnh khắc</small>Ảnh sinh hoạt gần đây</h2><a class="link-arrow" href="thu-vien-anh.html">Xem thư viện</a></div><div class="mosaic">' +
        mos.map(function (g) {
          return '<a href="thu-vien-anh.html#album=' + esc(g.slug) + '">' + img(g.src, g.caption, { sizes: "(max-width: 860px) 84vw, 520px" }) + "<span>" + esc(g.caption) + "</span></a>";
        }).join("") + "</div></section>";
    }
    h += exploreBand(usedImgs);

    h += SACRED_DIV + '<div class="split section" style="margin-top:16px"><div><div class="sec-head"><h2><small>Đọc thêm</small>Bài viết khác</h2><a class="link-arrow" href="chuyen-muc.html">Tất cả bài</a></div>' +
      '<ol class="list-stories home-rest" id="home-rest">' + rest.map(function (p, i) { return listItem(p, i); }).join("") + "</ol>" +
      (rest.length > 4 ? '<div class="rest-more-wrap"><button type="button" class="btn ghost" id="rest-more">Xem thêm bài viết</button></div>' : "") +
      onThisDay(used.concat(rest)) +
      "</div></div>";

    h += SACRED_DIV + '<section class="section pillars-band" style="margin-top:16px"><div class="sec-head"><h2><small>Tinh thần Thiếu Nhi Thánh Thể</small>Bốn khẩu hiệu</h2></div><div class="pillars">' +
      pillars.map(function (x) {
        return '<div class="pillar tilt-card reveal" tabindex="0" style="--pc:' + x[3] + '"><div class="pl-top"><span class="pl-roman">' + x[0] + "</span>" + x[4] + "</div><h3>" + x[1] + "</h3><p>" + x[2] + '</p><p class="pl-verse">' + x[5] + "</p></div>";
      }).join("") +
      "</div></section>";

    root.innerHTML = h;

    /* Interactive Hero Switcher & Quick Lightbox */
    var curHero = 0, heroTimer = null, stage = $("#hero-stage", root), hTabs = $$(".hs-tab", root);
    function bindQuickLB(p) {
      var btn = $("#hero-quick-lb", stage);
      if (!btn || !p.photos) return;
      btn.addEventListener("click", function () {
        var list = p.photos.map(function (f) { return { src: photoSrc(f), caption: p.caption || p.title, album: p.title, post: p.id }; });
        openLB(list, 0);
      });
    }
    function setHero(idx) {
      curHero = (idx + heroSlides.length) % heroSlides.length;
      stage.innerHTML = renderLeadInner(heroSlides[curHero]);
      bindQuickLB(heroSlides[curHero]);
      hTabs.forEach(function (t, i) { t.setAttribute("aria-selected", i === curHero ? "true" : "false"); });
    }
    bindQuickLB(heroSlides[0]);
    hTabs.forEach(function (t) {
      t.addEventListener("click", function () {
        clearInterval(heroTimer);
        setHero(+t.getAttribute("data-hi"));
        startHeroTimer();
      });
    });
    var reduceMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    function startHeroTimer() {
      if (reduceMotion || heroSlides.length < 2) return;
      clearInterval(heroTimer);
      heroTimer = setInterval(function () { setHero(curHero + 1); }, 7500);
    }
    startHeroTimer();
    var lw = $(".lead-wrap", root);
    if (lw) {
      lw.addEventListener("mouseenter", function () { clearInterval(heroTimer); });
      lw.addEventListener("mouseleave", startHeroTimer);
    }

    $$(".pillar", root).forEach(function (pl) {
      pl.addEventListener("click", function () { pl.classList.toggle("is-open"); });
    });

    var rm = $("#rest-more", root);
    if (rm) rm.addEventListener("click", function () { $("#home-rest", root).classList.add("expanded"); rm.parentNode.remove(); });
    mountAside($(".split", root));
    root.insertAdjacentHTML("afterend", quoteBlock());
  }

  function quoteBlock() {
    return '<section class="bigquote"><div class="wrap"><img src="' + esc(SITE.logoLarge) + '" alt="Biểu trưng Xứ đoàn với hình Cha thánh Giuse Đặng Đình Viên" width="170" height="170" decoding="async">' +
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
      '<div class="read-tools" aria-label="Tùy chỉnh đọc bài">' +
        '<div class="rt-group"><span>Cỡ chữ:</span><button type="button" id="rt-dec" aria-label="Giảm cỡ chữ">A−</button><button type="button" id="rt-inc" aria-label="Tăng cỡ chữ">A+</button></div>' +
        '<div class="rt-group"><span>Nền đọc:</span><button type="button" data-rtbg="warm">Giấy ấm</button><button type="button" data-rtbg="white">Trắng</button><button type="button" data-rtbg="dark">Đêm</button></div>' +
        '<button type="button" class="rt-bm" id="rt-bm" aria-pressed="false">☆ Lưu đọc sau</button>' +
      "</div>" +
      (p.event && daysUntil(p.event.date) >= 0 ? '<div style="margin-top:22px">' + eventBox(p, true) + "</div>" : "") +
      (p.image ? '<figure class="article-figure wide"><button type="button" class="hero-zoom" aria-label="Phóng to ảnh đại diện">' + media(p, p.imageFit === "contain" ? "r-4x3" : "r-16x9", true, "(max-width: 1100px) 100vw, 1100px") + "</button>" + (p.caption ? "<figcaption>" + esc(p.caption) + "</figcaption>" : "") + "</figure>" : "") +
      videoHtml +
      '<div class="prose" id="art-prose">' + p.body + "</div>" +
      (gridPhotos.length ? '<div class="photo-grid" data-n="' + gridPhotos.length + '">' + gridPhotos.map(function (ph, i) {
        return '<button type="button" data-i="' + (gridOffset + i) + '" aria-label="Xem ảnh ' + (gridOffset + i + 1) + (ph.caption ? ": " + esc(ph.caption) : "") + '">' + img(ph.src, ph.caption, { sizes: i === 0 ? "(max-width: 600px) 100vw, 500px" : "(max-width: 600px) 50vw, 250px" }) + "</button>";
      }).join("") + "</div>" : "") +
      (p.source ? '<p class="source">' + esc(p.source.text) + (p.source.url ? ' <a href="' + esc(p.source.url) + '" target="_blank" rel="noopener">Xem nguồn</a>' : "") + "</p>" : "") +
      (p.fb ? '<p class="source fb-src">Bài đăng gốc trên Fanpage của Xứ đoàn' + (p.fbDate ? " (" + esc(p.fbDate) + ")" : "") + ': <a href="' + esc(p.fb) + '" target="_blank" rel="noopener">xem trên Facebook</a></p>' : "") +
      ((p.tags || []).length ? '<div class="tags">' + p.tags.map(function (t) { return '<a href="chuyen-muc.html?q=' + encodeURIComponent(t) + '">' + esc(t) + "</a>"; }).join("") + "</div>" : "") +
      '<div class="share"><span>Chia sẻ</span>' + (navigator.share ? '<button class="btn" type="button" id="sh-native">Chia sẻ nhanh</button>' : "") +
        '<button class="btn ghost" type="button" id="sh-fb">Facebook</button><button class="btn ghost" type="button" id="sh-copy">Sao chép liên kết</button><button class="btn ghost" type="button" id="sh-print">In bài A4</button></div>' +
      ((older || newer) ? '<nav class="prevnext" aria-label="Bài trước, bài sau">' +
        (older ? '<a class="pn-old" href="' + url(older) + '"><small>← Bài trước · ' + dmy(older.date) + "</small><b>" + esc(older.title) + "</b></a>" : "<span></span>") +
        (newer ? '<a class="pn-new" href="' + url(newer) + '"><small>Bài sau · ' + dmy(newer.date) + " →</small><b>" + esc(newer.title) + "</b></a>" : "<span></span>") + "</nav>" : "") +
      "</article>" +
      '<section class="section"><div class="sec-head"><h2><small>Đọc tiếp</small>Bài viết liên quan</h2></div><div class="cols-3">' + related.map(story).join("") + "</div></section>";
    root.innerHTML = h;

    /* Thanh công cụ đọc bài (Mục 85 + 105 + 106) */
    var proseEl = $("#art-prose", root), fsz = +(store("readSize") || 18.5);
    function applyFsz() { if (proseEl) proseEl.style.fontSize = fsz + "px"; store("readSize", String(fsz)); }
    applyFsz();
    $("#rt-dec", root).addEventListener("click", function () { fsz = Math.max(15, fsz - 1.5); applyFsz(); });
    $("#rt-inc", root).addEventListener("click", function () { fsz = Math.min(25, fsz + 1.5); applyFsz(); });
    $$("[data-rtbg]", root).forEach(function (b) {
      b.addEventListener("click", function () {
        var m = b.getAttribute("data-rtbg");
        if (m === "dark") { document.documentElement.setAttribute("data-theme", "dark"); store("theme", "dark"); }
        else { document.documentElement.setAttribute("data-theme", "light"); store("theme", "light"); }
        document.body.classList.toggle("read-white", m === "white");
        toast("Đã chuyển nền đọc: " + b.textContent);
      });
    });
    function getBookmarks() { try { return JSON.parse(store("bookmarks") || "[]"); } catch (e) { return []; } }
    var bmBtn = $("#rt-bm", root);
    function syncBm() {
      var saved = getBookmarks().indexOf(p.id) >= 0;
      bmBtn.setAttribute("aria-pressed", saved ? "true" : "false");
      bmBtn.textContent = saved ? "★ Đã lưu đọc sau" : "☆ Lưu đọc sau";
      bmBtn.classList.toggle("is-saved", saved);
    }
    syncBm();
    bmBtn.addEventListener("click", function () {
      var list = getBookmarks(), ix = list.indexOf(p.id);
      if (ix >= 0) { list.splice(ix, 1); toast("Đã bỏ khỏi danh sách đọc sau"); }
      else { list.unshift(p.id); toast("Đã lưu vào danh sách đọc sau"); }
      store("bookmarks", JSON.stringify(list.slice(0, 40)));
      syncBm();
      document.dispatchEvent(new CustomEvent("tntt:bookmarks"));
    });
    var sn = $("#sh-native", root);
    if (sn && navigator.share) sn.addEventListener("click", function () { navigator.share({ title: p.title, text: p.lead, url: location.href }).catch(function () {}); });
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
    var nganh = [
      ["Chiên Con", "var(--n-hong)", "5 – 6 tuổi", "Hiền lành", "Các em nhỏ nhất, bắt đầu làm quen với Chúa Giêsu qua lời kinh đơn sơ và niềm vui nhà Chúa.", "Chiên Con Ngoan Hiền"],
      ["Ấu Nhi", "var(--n-la)", "7 – 9 tuổi", "Ngoan", "Học yêu mến Chúa Giêsu Thánh Thể qua lời kinh, bài hát, trò chơi và chuẩn bị Rước Lễ lần đầu.", "Ấu Nhi Ca"],
      ["Thiếu Nhi", "var(--n-duong)", "10 – 12 tuổi", "Hy sinh", "Tập sống bốn khẩu hiệu Cầu nguyện – Rước Lễ – Hy sinh – Làm việc tông đồ trong đời thường.", "Thiếu Nhi Tân Hành Ca"],
      ["Nghĩa Sĩ", "var(--n-vang)", "13 – 15 tuổi", "Chinh phục", "Rèn luyện tinh thần trách nhiệm, dấn thân phục vụ và sống chứng nhân Tin Mừng giữa bạn bè.", "Nghĩa Sĩ Ca"],
      ["Hiệp Sĩ", "var(--n-nau)", "16 – 18 tuổi", "Dấn thân", "Trưởng thành trong đức tin và chuẩn bị bước vào hành trình Dự trưởng, Huynh trưởng dẫn dắt đàn em.", "Hiệp Sĩ Ca"]
    ];
    var emblemPts = [
      { x: 29, y: 42, t: "Đền Thánh Bác Trạch", d: "Hai tháp chuông cao 61m của Đền Thánh kính Lòng Chúa Thương Xót – ngôi nhà đức tin chung của toàn Xứ đoàn." },
      { x: 64, y: 42, t: "Cha Thánh Giuse Đặng Đình Viên", d: "Vị mục tử tử đạo (1787–1838) dám tự bước ra nộp mình cứu cậu bé – Bổn mạng và gương sống của Xứ đoàn." },
      { x: 50, y: 20, t: "Thánh Giá TNTT", d: "Chúa Giêsu Thánh Thể là trung tâm, nguồn sức sống và định hướng cho mọi sinh hoạt của đoàn sinh." },
      { x: 50, y: 76, t: "Năm sắc màu các ngành", d: "Năm hình thiếu nhi mang 5 màu khăn quàng cùng vươn lên trên thảm cỏ xanh – biểu tượng tình hiệp nhất." }
    ];
    var miles = POSTS.filter(function (p) { return p.milestone; }).slice().sort(function (x, y) { return x.date < y.date ? -1 : 1; });
    var years = uniq(POSTS.map(yearOf)).sort();
    var timeline = miles.length >= 3
      ? miles.map(function (p) { return "<li><time>" + dmy(p.date) + '</time><span><a href="' + url(p) + '">' + esc(p.milestoneText || p.title) + "</a></span></li>"; }).join("")
      : [["06/09/2026", "Khai giảng năm học Giáo lý và Thăng cấp Xứ đoàn"], ["15/11/2026", "Ngày hội “Ngọn lửa tri ân”"], ["25/12/2026", "Giáng Sinh 2026 – Hang đá Chiikawa"]].map(function (t) { return "<li><time>" + t[0] + "</time><span>" + t[1] + "</span></li>"; }).join("");
    var h = '<section class="about-hero"><div class="emblem-stage"><img src="' + esc(SITE.logoLarge) + '" alt="Logo ' + esc(SITE.fullName) + '" width="300" height="300">' +
      emblemPts.map(function (pt, i) {
        return '<button type="button" class="em-dot' + (i === 0 ? " on" : "") + '" style="left:' + pt.x + "%;top:" + pt.y + '%" data-ei="' + i + '" aria-label="Khám phá: ' + esc(pt.t) + '">' + (i + 1) + "</button>";
      }).join("") +
      '</div><div><span class="kicker">Giới thiệu</span><h1>' + esc(SITE.fullName) + "</h1>" +
      "<p>" + (a ? esc(a.lead) : "") + "</p>" +
      '<div class="em-card" id="em-card"><span class="kicker">Ý nghĩa biểu trưng · Bấm các chấm số trên logo</span><h3>' + esc(emblemPts[0].t) + "</h3><p>" + esc(emblemPts[0].d) + "</p></div></div></section>" +
      '<div class="facts"><div><b>' + SITE.founded + "</b><span>Năm thành lập</span></div><div><b>" + (new Date().getFullYear() - SITE.founded) + "</b><span>Năm đồng hành cùng thiếu nhi</span></div>" +
      '<div><b>' + POSTS.length + '</b><span>Bài viết lưu trong <a href="bien-nien.html">Biên niên</a>' + (years.length > 1 ? " (" + years[0] + "–" + years[years.length - 1] + ")" : "") + "</span></div>" +
      "<div><b>" + esc(SITE.followers || "3.500+") + "</b><span>Người theo dõi Fanpage</span></div></div>" +
      '<div class="split"><div>' +
      (a ? '<div class="prose">' + a.body + "</div>" : "") +
      '<div class="section" id="cac-nganh"><div class="sec-head"><h2><small>Năm màu trên biểu trưng · Bấm chọn từng ngành</small>Các ngành sinh hoạt</h2></div>' +
      '<div class="nganh-tabs" role="tablist">' + nganh.map(function (n, i) {
        return '<button type="button" role="tab" data-ni="' + i + '" aria-selected="' + (i === 0 ? "true" : "false") + '" style="--c:' + n[1] + '"><i></i>' + n[0] + "</button>";
      }).join("") + '</div><div class="nganh-detail" id="nganh-detail"></div>' +
      '<div class="nganh">' + nganh.map(function (n) { return '<div style="--c:' + n[1] + '"><h3>' + n[0] + "</h3><p>" + n[4] + "</p></div>"; }).join("") + "</div></div>" +
      '<div class="section"><div class="sec-head"><h2><small>' + (miles.length >= 3 ? "Từ năm " + yearOf(miles[0]) + " đến nay" : "Năm học 2026–2027") + '</small>Những dấu mốc</h2><a class="link-arrow" href="bien-nien.html">Biên niên đầy đủ</a></div><ol class="timeline">' +
      timeline + "</ol></div></div></div>";
    root.innerHTML = h;
    var emCard = $("#em-card", root);
    $$(".em-dot", root).forEach(function (dot) {
      dot.addEventListener("click", function () {
        var pt = emblemPts[+dot.getAttribute("data-ei")];
        $$(".em-dot", root).forEach(function (d) { d.classList.toggle("on", d === dot); });
        emCard.innerHTML = '<span class="kicker">Ý nghĩa biểu trưng</span><h3>' + esc(pt.t) + "</h3><p>" + esc(pt.d) + "</p>";
      });
    });
    var nd = $("#nganh-detail", root);
    function showNganh(i) {
      var n = nganh[i];
      nd.style.setProperty("--c", n[1]);
      nd.innerHTML = '<div class="nd-head"><h3>Ngành ' + esc(n[0]) + '</h3><span class="nd-badge">Độ tuổi: ' + esc(n[2]) + '</span><span class="nd-badge">Châm ngôn: ' + esc(n[3]) + '</span></div>' +
        "<p>" + esc(n[4]) + '</p><p class="byline" style="margin:8px 0 0">Bài hát truyền thống: <strong>' + esc(n[5]) + "</strong></p>";
      $$(".nganh-tabs button", root).forEach(function (b, idx) { b.setAttribute("aria-selected", idx === i ? "true" : "false"); });
    }
    showNganh(0);
    $$(".nganh-tabs button", root).forEach(function (b) { b.addEventListener("click", function () { showNganh(+b.getAttribute("data-ni")); }); });
    mountAside($(".split", root));
    root.insertAdjacentHTML("afterend", quoteBlock());
  }

  function gallery(root) {
    var albums = albumsAll(), allItems = [], yearCounts = {};
    albums.forEach(function (a) {
      var y = a.date.slice(0, 4);
      if (y) yearCounts[y] = (yearCounts[y] || 0) + a.items.length;
      a.items.forEach(function (it) { allItems.push(it); });
    });
    var total = allItems.length;
    var years = Object.keys(yearCounts).sort().reverse();
    var maxYC = Math.max.apply(null, years.map(function (y) { return yearCounts[y]; }).concat([1]));
    var topics = [
      ["", "Mọi chủ đề"],
      ["giang sinh|noel|hang da", "Giáng Sinh"],
      ["trung thu|den ong sao|ruoc den", "Trung Thu"],
      ["man coi|dang hoa|duc me", "Mân Côi"],
      ["phuc sinh|tuan thanh|chay", "Phục Sinh"],
      ["trai he|sa mac|hoi thao|sinh hoat he", "Trại & Hè"],
      ["tri an|20/11|bao tuong|bon mang", "Tri ân & Bổn mạng"]
    ];
    var densityHtml = years.length > 1
      ? '<div class="gal-density" aria-label="Mật độ ảnh theo năm">' + years.slice().reverse().map(function (y) {
          var hPct = Math.max(18, Math.round((yearCounts[y] / maxYC) * 100));
          return '<button type="button" class="gd-bar" data-y="' + y + '" title="Năm ' + y + ': ' + yearCounts[y] + ' ảnh">' +
            '<span class="gd-col"><i style="height:' + hPct + '%"></i></span><b>' + y + "</b><small>" + yearCounts[y] + "</small></button>";
        }).join("") + "</div>"
      : "";
    var h = '<header class="page-title"><span class="kicker">Thư viện ảnh</span><h1>Khoảnh khắc Xứ đoàn</h1><p>' + total + " ảnh · " + albums.length +
      " album · Chọn chế độ xem, lọc theo năm/chủ đề hoặc mở ký ức ngẫu nhiên</p>" +
      densityHtml +
      '<div class="gal-bar">' +
        '<div class="gal-modes" role="tablist"><button type="button" data-mode="albums" aria-selected="true">Theo ' + albums.length + ' Album</button><button type="button" data-mode="all" aria-selected="false">Tất cả ' + total + ' ảnh</button></div>' +
        '<button type="button" class="btn ghost" id="gal-random">✦ Ký ức ngẫu nhiên</button>' +
      "</div>" +
      (years.length > 1 ? '<nav class="year-chips" id="gal-years" aria-label="Lọc theo năm"><button type="button" data-y="" aria-pressed="true">Mọi năm</button>' +
        years.map(function (y) { return '<button type="button" data-y="' + y + '" aria-pressed="false">' + y + "</button>"; }).join("") + "</nav>" : "") +
      '<nav class="year-chips gal-topics" id="gal-topics" aria-label="Lọc theo chủ đề">' +
        topics.map(function (t, i) { return '<button type="button" data-t="' + esc(t[0]) + '" aria-pressed="' + (i === 0 ? "true" : "false") + '">' + esc(t[1]) + "</button>"; }).join("") +
      "</nav></header>" +
      '<div id="album-view" hidden></div>' +
      '<div class="album-grid" id="album-grid">' + albums.map(function (a) {
        var c0 = a.items[0], c1 = a.items[1], c2 = a.items[2];
        var hay = fold(a.name + " " + (c0 ? c0.caption : ""));
        return '<a class="album-card album-stack reveal" href="#album=' + a.slug + '" data-y="' + a.date.slice(0, 4) + '" data-hay="' + esc(hay) + '">' +
          '<div class="stack-wrap">' +
            (c2 ? '<span class="st-back st-b2" aria-hidden="true">' + img(c2.src, "", { sizes: "200px" }) + "</span>" : "") +
            (c1 ? '<span class="st-back st-b1" aria-hidden="true">' + img(c1.src, "", { sizes: "200px" }) + "</span>" : "") +
            '<div class="photo r-4x3">' + img(c0.src, a.name, { sizes: "(max-width: 600px) 50vw, 320px" }) +
            '<span class="count">' + a.items.length + " ảnh</span></div></div>" +
          "<h3>" + esc(a.name) + "</h3><p>" + (a.date ? dmy(a.date) : "") + "</p></a>";
      }).join("") + "</div>" +
      '<div id="all-photos-wrap" hidden><div class="masonry" id="all-masonry"></div><div class="pager" id="all-pager"></div></div>' +
      '<p style="text-align:center;margin-top:30px"><a class="btn ghost" href="' + esc(SITE.facebook) + '" target="_blank" rel="noopener">Xem thêm album trên Fanpage</a></p>';
    root.innerHTML = h;
    var grid = $("#album-grid", root), view = $("#album-view", root), allWrap = $("#all-photos-wrap", root), allMas = $("#all-masonry", root), allPager = $("#all-pager", root), bySlug = {};
    albums.forEach(function (a) { bySlug[a.slug] = a; });
    var curY = "", curT = "", curMode = "albums", allShown = 0, filteredAll = allItems;

    function applyFilter() {
      var rx = curT ? new RegExp(curT, "i") : null;
      $$(".album-card", grid).forEach(function (c) {
        var okY = !curY || c.getAttribute("data-y") === curY;
        var okT = !rx || rx.test(c.getAttribute("data-hay") || "");
        c.hidden = !(okY && okT);
      });
      $$("#gal-years button", root).forEach(function (x) { x.setAttribute("aria-pressed", x.getAttribute("data-y") === curY ? "true" : "false"); });
      $$(".gd-bar", root).forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-y") === curY); });
      if (curMode === "all") {
        filteredAll = allItems.filter(function (it) {
          var y = dateFromSrc(it.src).slice(0, 4) || (it.post && byId(it.post) ? yearOf(byId(it.post)) : "");
          var okY = !curY || y === curY;
          var okT = !rx || rx.test(fold((it.album || "") + " " + (it.caption || "")));
          return okY && okT;
        });
        allMas.innerHTML = "";
        allShown = 0;
        moreAll();
      }
      if (!view.hidden) location.hash = "";
    }
    function moreAll() {
      var chunk = filteredAll.slice(allShown, allShown + 36);
      chunk.forEach(function (g, offset) {
        var idx = allShown + offset;
        var fig = document.createElement("figure");
        fig.innerHTML = '<button type="button" data-i="' + idx + '" aria-label="Xem ảnh: ' + esc(g.caption || g.album) + '">' + img(g.src, g.caption || g.album, { sizes: "(max-width: 600px) 50vw, 380px" }) + "</button>" +
          (g.caption ? "<figcaption>" + esc(g.caption) + "</figcaption>" : "");
        $("button", fig).addEventListener("click", function () { openLB(filteredAll, idx); });
        allMas.appendChild(fig);
      });
      allShown += chunk.length;
      allPager.innerHTML = allShown < filteredAll.length
        ? '<button type="button" class="btn ghost" id="all-more">Xem thêm ảnh · còn ' + (filteredAll.length - allShown) + "</button>"
        : (filteredAll.length === 0 ? '<div class="empty"><p>Không có ảnh nào khớp bộ lọc.</p></div>' : "");
      var mb = $("#all-more", allPager);
      if (mb) mb.addEventListener("click", moreAll);
    }

    $$("#gal-years button, .gd-bar", root).forEach(function (b) {
      b.addEventListener("click", function () {
        var y = b.getAttribute("data-y");
        curY = (b.classList.contains("gd-bar") && curY === y) ? "" : y;
        applyFilter();
      });
    });
    $$("#gal-topics button", root).forEach(function (b) {
      b.addEventListener("click", function () {
        curT = b.getAttribute("data-t");
        $$("#gal-topics button", root).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        applyFilter();
      });
    });
    $$(".gal-modes button", root).forEach(function (b) {
      b.addEventListener("click", function () {
        curMode = b.getAttribute("data-mode");
        $$(".gal-modes button", root).forEach(function (x) { x.setAttribute("aria-selected", x === b ? "true" : "false"); });
        view.hidden = true;
        grid.hidden = curMode !== "albums";
        allWrap.hidden = curMode !== "all";
        if (curMode === "all") applyFilter();
      });
    });
    $("#gal-random", root).addEventListener("click", function () {
      var pick = Math.floor(Math.random() * allItems.length);
      openLB(allItems, pick);
    });

    function showAlbum(a) {
      grid.hidden = true; allWrap.hidden = true; view.hidden = false;
      var p = a.post && byId(a.post);
      view.innerHTML = '<div class="album-head"><button class="btn ghost" type="button" id="album-back">← Tất cả album</button><div><h2>' + esc(a.name) + "</h2><p>" +
        (a.date ? dmy(a.date) + " · " : "") + a.items.length + " ảnh" + (p ? ' · <a class="link-arrow" href="' + url(p) + '">Đọc bài</a>' : "") + '</p></div><button type="button" class="btn" id="album-slide">▶ Trình chiếu</button></div>' +
        '<div class="masonry">' + a.items.map(function (g, i) {
          return '<figure><button type="button" data-i="' + i + '" aria-label="Xem ảnh ' + (i + 1) + (g.caption ? ": " + esc(g.caption) : "") + '">' + img(g.src, g.caption, { sizes: "(max-width: 600px) 100vw, 380px" }) + "</button>" +
            (g.caption ? "<figcaption>" + esc(g.caption) + "</figcaption>" : "") + "</figure>";
        }).join("") + "</div>";
      $("#album-back", view).addEventListener("click", function () { location.hash = ""; });
      $("#album-slide", view).addEventListener("click", function () { openLB(a.items, 0); var pbtn = $("#lb-play"); if (pbtn) pbtn.click(); });
      $$(".masonry button", view).forEach(function (b) { b.addEventListener("click", function () { openLB(a.items, +b.getAttribute("data-i")); }); });
      window.scrollTo(0, Math.max(0, root.offsetTop - 60));
    }
    function route() {
      var qPhoto = Q.get("photo");
      if (qPhoto) {
        var foundIdx = -1;
        for (var i = 0; i < allItems.length; i++) { if (fullFb(allItems[i].src) === fullFb(qPhoto)) { foundIdx = i; break; } }
        if (foundIdx >= 0) setTimeout(function () { openLB(allItems, foundIdx); }, 180);
      }
      var m = /^#album=([\w-]+)$/.exec(location.hash);
      if (m && bySlug[m[1]]) { showAlbum(bySlug[m[1]]); return; }
      view.hidden = true; view.innerHTML = "";
      grid.hidden = curMode !== "albums";
      allWrap.hidden = curMode !== "all";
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
    var faq = [
      ["Con em muốn tham gia Xứ đoàn cần đăng ký như thế nào?", "Quý phụ huynh có thể đưa các em đến Đền Thánh vào chiều Chúa nhật hằng tuần gặp Ban Điều hành hoặc quý Thầy/quý Dì, hoặc nhắn trước qua Facebook Messenger của Xứ đoàn."],
      ["Các em cần chuẩn bị đồng phục gì khi sinh hoạt?", "Đồng phục gồm áo sơ mi trắng có phù hiệu TNTT, quần/váy tối màu và khăn quàng đúng màu ngành (Chiên Con hồng, Ấu Nhi xanh lá, Thiếu Nhi xanh dương, Nghĩa Sĩ vàng, Hiệp Sĩ nâu)."],
      ["Lịch sinh hoạt và học Giáo lý diễn ra vào lúc nào?", "Các lớp Giáo lý và sinh hoạt ngành diễn ra định kỳ mỗi Chúa nhật tại khuôn viên Đền Thánh Bác Trạch. Giờ cụ thể từng mùa lễ được thông báo sau Thánh lễ và trên Fanpage."],
      ["Gia đình muốn gửi ảnh sinh hoạt hoặc góp ý cho Ban Truyền thông?", "Quý vị có thể gửi tin nhắn trực tiếp qua Messenger facebook.com/tnttbactrach hoặc soạn email ngay biểu mẫu phía trên."]
    ];
    var h = '<header class="page-title"><span class="kicker">Liên hệ</span><h1>Kết nối với Xứ đoàn</h1><p>Đăng ký sinh hoạt cho con em, hỏi lịch học Giáo lý hoặc góp ý cho Xứ đoàn</p>' +
      '<div class="ct-quick"><a class="btn" href="https://m.me/tnttbactrach" target="_blank" rel="noopener">Nhắn Facebook Messenger</a>' +
      '<a class="btn ghost" href="' + esc(SITE.phoneHref) + '">Gọi ' + esc(SITE.phone) + '</a>' +
      '<a class="btn ghost" href="https://www.google.com/maps/search/?api=1&query=20.4646,106.5697" target="_blank" rel="noopener">Chỉ đường Google Maps</a></div></header>' +
      '<div class="contact"><div><dl>' +
        '<dt>Điện thoại</dt><dd><a href="' + esc(SITE.phoneHref) + '">' + esc(SITE.phone) + "</a></dd>" +
        '<dt>Email</dt><dd><a href="mailto:' + esc(SITE.email) + '">' + esc(SITE.email) + "</a></dd>" +
        '<dt>Fanpage &amp; Messenger</dt><dd><a href="' + esc(SITE.facebook) + '" target="_blank" rel="noopener">facebook.com/tnttbactrach</a></dd>' +
        (SITE.youtube ? '<dt>YouTube</dt><dd><a href="' + esc(SITE.youtube) + '" target="_blank" rel="noopener">Đền Thánh Bác Trạch</a></dd>' : "") +
        "<dt>Nơi sinh hoạt</dt><dd>" + esc(SITE.parish) + (SITE.address ? '<br><small style="font-size:15px;color:var(--ink-2)">' + esc(SITE.address) + "</small>" : "") + '<br><a class="link-arrow" href="den-thanh.html#den-thanh-ban-do" style="font-size:12px">Xem bản đồ chi tiết</a></dd></dl>' +
        '<div class="box" style="margin-top:24px"><h3>Lịch sinh hoạt hằng tuần</h3><ul class="sched">' + (SITE.schedule || []).map(function (s) {
          return "<li><b>" + esc(s.day) + (s.time ? " · " + esc(s.time) : "") + "</b>" + esc(s.text) + "</li>";
        }).join("") + "</ul></div></div>" +
      '<form id="cf" novalidate><div class="field"><label for="cf-name">Họ và tên</label><input id="cf-name" autocomplete="name" required></div>' +
        '<div class="field"><label for="cf-type">Bạn cần</label><select id="cf-type"><option>Đăng ký sinh hoạt cho con em</option><option>Hỏi về lịch học Giáo lý</option><option>Góp ý cho Xứ đoàn</option><option>Việc khác</option></select></div>' +
        '<div class="field"><label for="cf-msg">Lời nhắn</label><textarea id="cf-msg" required></textarea></div>' +
        '<div class="lead-actions"><button class="btn" type="submit">Soạn email gửi Xứ đoàn</button><button class="btn ghost" type="button" id="cf-copy">Sao chép lời nhắn</button></div><p class="form-msg" id="cf-msg-out" role="status"></p>' +
        '<p class="byline">Nút sao chép giúp bạn dán nhanh lời nhắn sang Messenger hoặc Zalo.</p></form></div>' +
      '<section class="section ct-faq"><div class="sec-head"><h2><small>Dành cho phụ huynh mới</small>Câu hỏi thường gặp</h2></div>' +
        faq.map(function (q, i) { return '<details class="faq-item"' + (i === 0 ? " open" : "") + "><summary>" + esc(q[0]) + "</summary><p>" + esc(q[1]) + "</p></details>"; }).join("") +
      "</section>";
    root.innerHTML = h;
    $("#cf").addEventListener("submit", function (e) {
      e.preventDefault();
      var n = $("#cf-name").value.trim(), m = $("#cf-msg").value.trim(), t = $("#cf-type").value, o = $("#cf-msg-out");
      if (!n || !m) { o.textContent = "Bạn vui lòng điền họ tên và lời nhắn."; o.style.color = "var(--red)"; return; }
      location.href = "mailto:" + SITE.email + "?subject=" + encodeURIComponent("[Website] " + t) + "&body=" + encodeURIComponent("Họ tên: " + n + "\n\n" + m);
      o.textContent = "Đang mở ứng dụng email…"; o.style.color = "var(--ink-2)";
    });
    $("#cf-copy").addEventListener("click", function () {
      var n = $("#cf-name").value.trim() || "(Chưa ghi tên)", m = $("#cf-msg").value.trim(), t = $("#cf-type").value;
      if (!m) { toast("Bạn vui lòng viết lời nhắn trước khi sao chép"); return; }
      var txt = "[" + t + "]\nHọ tên: " + n + "\nNội dung: " + m;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { toast("Đã sao chép lời nhắn – bạn có thể dán vào Messenger!"); });
      else toast(txt);
    });
  }

  function notFound(root) {
    document.title = "Lạc đường rồi! | " + SITE.fullName;
    root.innerHTML = '<div class="empty empty-404">' +
      '<svg class="trail-404" viewBox="0 0 180 72" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="28" cy="36" r="16"/><circle cx="28" cy="36" r="5" fill="currentColor"/><path d="M56 36h68m-16-14 18 14-18 14" stroke="var(--red)"/><path d="M148 16v40M136 28h24"/></svg>' +
      '<div class="big">404</div><h2>Ôi, lạc đường rồi!</h2>' +
      '<p>Theo dấu đi đường TNTT này để trở về lại sân Đền Thánh Bác Trạch nhé.</p>' +
      '<form class="e404-search" action="chuyen-muc.html" role="search"><input name="q" type="search" placeholder="Tìm nhanh bài viết bạn cần…"><button class="btn" type="submit">Tìm</button></form>' +
      '<p style="margin-top:20px"><a class="btn" href="index.html">Về sân Đền Thánh</a> &nbsp; <a class="btn ghost" href="bien-nien.html">Xem Biên niên</a></p></div>';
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
  /* ---------------- các bộ tăng cường tương tác Đợt 2 ---------------- */
  /* Mục 42: 3D Tilt + Glare trên desktop */
  function initTilt() {
    if (window.matchMedia && (matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(pointer: coarse)").matches)) return;
    $$(".tilt-card").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
        card.style.transform = "perspective(800px) rotateX(" + ((0.5 - py) * 5).toFixed(2) + "deg) rotateY(" + ((px - 0.5) * 5).toFixed(2) + "deg) translateY(-2px)";
      });
      card.addEventListener("mouseleave", function () { card.style.transform = ""; });
    });
  }

  /* Mục 44: Animated Number Counters */
  function initCounters() {
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var els = $$(".facts b, .dt-facts b");
    if (!els.length || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var el = en.target, txt = el.textContent.trim();
        var m = /^([\d.,]+)(.*)$/.exec(txt);
        if (!m) return;
        var hasDot = m[1].indexOf(".") >= 0, target = parseInt(m[1].replace(/[.,]/g, ""), 10), suffix = m[2] || "";
        if (!target || target < 3) return;
        var start = performance.now(), dur = 900;
        function tick(now) {
          var p = Math.min(1, (now - start) / dur), ease = 1 - Math.pow(1 - p, 3);
          var val = Math.round(target * ease);
          el.textContent = (hasDot ? val.toLocaleString("vi-VN") : String(val)) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.3 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* Mục 49: Floating Hover Thumbnail trên desktop */
  function initHoverPreview() {
    if (window.matchMedia && (matchMedia("(pointer: coarse)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    var items = $$("[data-preview]");
    if (!items.length) return;
    var box = document.createElement("div");
    box.className = "hover-preview";
    box.innerHTML = '<img alt="">';
    document.body.appendChild(box);
    var im = $("img", box);
    items.forEach(function (li) {
      var src = li.getAttribute("data-preview");
      li.addEventListener("mouseenter", function () { im.src = thumb(src); box.classList.add("show"); });
      li.addEventListener("mousemove", function (e) {
        var x = Math.min(window.innerWidth - 230, e.clientX + 20);
        var y = Math.max(16, Math.min(window.innerHeight - 175, e.clientY - 70));
        box.style.transform = "translate3d(" + x + "px," + y + "px,0) rotate(-1.5deg)";
      });
      li.addEventListener("mouseleave", function () { box.classList.remove("show"); });
    });
  }

  /* Mục 45: Seasonal Atmospheric Canvas (có công tắc tắt/bật) */
  function initSeasonCanvas(season) {
    var btn = $("#btn-fx");
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var enabled = !reduce && store("fx") !== "off";
    function updateBtn() {
      if (!btn) return;
      btn.classList.toggle("off", !enabled);
      btn.setAttribute("aria-pressed", enabled ? "true" : "false");
    }
    updateBtn();
    var raf = null, cv = null;
    function stop() { if (raf) cancelAnimationFrame(raf); raf = null; if (cv) { cv.remove(); cv = null; } }
    function start() {
      stop();
      if (!enabled || reduce) return;
      var mo = new Date().getMonth() + 1;
      var mode = season === "christmas" ? "snow" : (mo === 1 || mo === 2) ? "tet" : season === "easter" ? "rise" : "mote";
      cv = document.createElement("canvas");
      cv.id = "season-canvas";
      cv.setAttribute("aria-hidden", "true");
      document.body.appendChild(cv);
      var ctx = cv.getContext("2d"), W, H;
      function resize() { W = cv.width = window.innerWidth; H = cv.height = window.innerHeight; }
      resize();
      window.addEventListener("resize", resize, { passive: true });
      var N = mode === "snow" ? 24 : mode === "tet" ? 16 : 14;
      var pts = [];
      for (var i = 0; i < N; i++) {
        pts.push({
          x: Math.random() * W, y: Math.random() * H,
          r: 1.5 + Math.random() * 2.4,
          vy: (mode === "rise" ? -1 : 1) * (0.25 + Math.random() * 0.55),
          vx: (Math.random() - 0.5) * 0.35,
          a: 0.25 + Math.random() * 0.45,
          gold: Math.random() < 0.45
        });
      }
      function frame() {
        if (document.hidden) { raf = requestAnimationFrame(frame); return; }
        ctx.clearRect(0, 0, W, H);
        for (var i = 0; i < pts.length; i++) {
          var p = pts[i];
          p.x += p.vx + Math.sin(p.y * 0.015) * 0.22;
          p.y += p.vy;
          if (p.y > H + 8) { p.y = -8; p.x = Math.random() * W; }
          if (p.y < -8) { p.y = H + 8; p.x = Math.random() * W; }
          if (p.x > W + 8) p.x = -8;
          if (p.x < -8) p.x = W + 8;
          ctx.beginPath();
          if (mode === "tet") {
            ctx.fillStyle = p.gold ? "rgba(235,188,42," + p.a + ")" : "rgba(241,155,178," + p.a + ")";
            ctx.ellipse(p.x, p.y, p.r * 1.3, p.r * 0.7, p.y * 0.03, 0, Math.PI * 2);
          } else {
            ctx.fillStyle = p.gold ? "rgba(227,184,87," + p.a + ")" : "rgba(255,250,240," + (p.a * 0.8) + ")";
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          }
          ctx.fill();
        }
        raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);
    }
    if (btn) {
      btn.addEventListener("click", function () {
        enabled = !enabled;
        store("fx", enabled ? "on" : "off");
        updateBtn();
        if (enabled) { start(); toast("Đã bật hiệu ứng mùa lễ"); } else { stop(); toast("Đã tắt hiệu ứng mùa lễ"); }
      });
    }
    if (enabled) start();
  }

  /* Mục 50 & 111: Command Palette Tìm kiếm toàn trang (Ctrl+K / ⌘K / phím '/') */
  function initCmdK() {
    if ($("#cmdk")) return;
    document.body.insertAdjacentHTML("beforeend",
      '<div class="cmdk-backdrop" id="cmdk" role="dialog" aria-modal="true" aria-label="Tìm kiếm nhanh">' +
      '<div class="cmdk-box"><div class="cmdk-head"><span aria-hidden="true">⌕</span>' +
      '<input id="cmdk-in" type="search" autocomplete="off" placeholder="Tìm bài viết, album ảnh, kỹ năng, trang… (không cần dấu)">' +
      '<kbd>ESC</kbd></div><ul class="cmdk-list" id="cmdk-list"></ul>' +
      '<div class="cmdk-foot"><span>↑↓ di chuyển · Enter mở · Esc đóng</span><span>Ctrl+K</span></div></div></div>');
    var wrap = $("#cmdk"), inp = $("#cmdk-in"), ul = $("#cmdk-list"), sel = 0, curItems = [];
    var quickPages = [
      { k: "Trang", t: "Lịch Công giáo hằng ngày", h: "lich-cong-giao.html" },
      { k: "Trang", t: "Tham quan Đền Thánh Bác Trạch 3D", h: "den-thanh-3d.html" },
      { k: "Trò chơi", t: "Chủ Nhật ở Bác Trạch (Game 3D)", h: "tro-choi.html" },
      { k: "Kỹ năng", t: "Morse, Semaphore, Mật thư, Nút dây, Dấu đi đường", h: "ky-nang.html" },
      { k: "Thư viện", t: "Thư viện ảnh Xứ đoàn (2019–2026)", h: "thu-vien-anh.html" },
      { k: "Biên niên", t: "Biên niên hành trình Xứ đoàn", h: "bien-nien.html" },
      { k: "Lịch sử", t: "Lịch sử & Kiến trúc Đền Thánh Bác Trạch", h: "den-thanh.html" }
    ];
    function render(q) {
      var f = fold(q.trim());
      curItems = [];
      if (!f) {
        curItems = quickPages.slice(0, 5).concat(POSTS.slice(0, 4).map(function (p) { return { k: cat(p.category) + " · " + dmy(p.date), t: p.title, h: url(p) }; }));
      } else {
        quickPages.forEach(function (pg) { if (fold(pg.t + " " + pg.k).indexOf(f) >= 0) curItems.push(pg); });
        POSTS.forEach(function (p) {
          if (curItems.length >= 10) return;
          if (fold(p.title + " " + p.lead + " " + (p.tags || []).join(" ")).indexOf(f) >= 0) {
            curItems.push({ k: cat(p.category) + " · " + dmy(p.date), t: p.title, h: url(p) });
          }
        });
      }
      sel = 0;
      if (!curItems.length) {
        ul.innerHTML = '<li style="padding:16px;color:var(--ink-2);text-align:center">Không tìm thấy kết quả cho “' + esc(q) + '”.</li>';
        return;
      }
      ul.innerHTML = curItems.map(function (it, idx) {
        return '<li class="' + (idx === 0 ? "is-sel" : "") + '"><a href="' + it.h + '"><div><span class="ck-meta">' + esc(it.k) + '</span><span class="ck-title">' + esc(it.t) + '</span></div><span aria-hidden="true">→</span></a></li>';
      }).join("");
    }
    function openCmdK() { wrap.classList.add("open"); inp.value = ""; render(""); setTimeout(function () { inp.focus(); }, 20); }
    function closeCmdK() { wrap.classList.remove("open"); }
    inp.addEventListener("input", function () { render(inp.value); });
    wrap.addEventListener("click", function (e) { if (e.target === wrap) closeCmdK(); });
    document.addEventListener("keydown", function (e) {
      var tag = (e.target && e.target.tagName) || "";
      var typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target && e.target.isContentEditable);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); wrap.classList.contains("open") ? closeCmdK() : openCmdK(); return; }
      if (!typing && e.key === "/" && !wrap.classList.contains("open")) { e.preventDefault(); openCmdK(); return; }
      if (!typing && e.key.toLowerCase() === "d" && !e.ctrlKey && !e.metaKey && !e.altKey) { var bt = $("#btn-theme"); if (bt) bt.click(); return; }
      if (!wrap.classList.contains("open")) return;
      if (e.key === "Escape") { closeCmdK(); return; }
      var lis = $$("li", ul);
      if (e.key === "ArrowDown" && lis.length) { e.preventDefault(); sel = (sel + 1) % lis.length; lis.forEach(function (l, i) { l.classList.toggle("is-sel", i === sel); }); }
      else if (e.key === "ArrowUp" && lis.length) { e.preventDefault(); sel = (sel - 1 + lis.length) % lis.length; lis.forEach(function (l, i) { l.classList.toggle("is-sel", i === sel); }); }
      else if (e.key === "Enter" && curItems[sel]) { e.preventDefault(); location.href = curItems[sel].h; }
    });
  }

  /* Mục 96, 97, 106, 111: Bookmark Drawer, JSON-LD, Shortcuts Help & PWA SW */
  function initBookmarkDrawer() {
    if ($("#bm-drawer")) return;
    document.body.insertAdjacentHTML("beforeend",
      '<div class="bm-backdrop" id="bm-drawer" role="dialog" aria-modal="true" aria-label="Bài viết đã lưu" hidden>' +
      '<div class="bm-panel"><div class="bm-head"><h3>★ Bài viết đã lưu đọc sau</h3><button type="button" id="bm-close" aria-label="Đóng">×</button></div>' +
      '<div class="bm-body" id="bm-body"></div></div></div>');
    var wrap = $("#bm-drawer"), body = $("#bm-body"), btn = $("#btn-bm"), cnt = $("#bm-cnt");
    function getList() { try { return JSON.parse(store("bookmarks") || "[]"); } catch (e) { return []; } }
    function sync() {
      var ids = getList().filter(function (id) { return !!byId(id); });
      if (cnt) { cnt.textContent = ids.length; cnt.hidden = ids.length === 0; }
      if (!ids.length) {
        body.innerHTML = '<p class="bm-empty">Chưa có bài nào được lưu. Khi đọc bài viết, bấm <strong>☆ Lưu đọc sau</strong> để lưu tại đây.</p>';
        return;
      }
      body.innerHTML = '<ul class="bm-list">' + ids.map(function (id) {
        var p = byId(id);
        return '<li><a href="' + url(p) + '"><small>' + esc(cat(p.category)) + " · " + dmy(p.date) + "</small><b>" + esc(p.title) + '</b></a>' +
          '<button type="button" class="bm-del" data-id="' + esc(id) + '" aria-label="Bỏ lưu">×</button></li>';
      }).join("") + "</ul>";
      $$(".bm-del", body).forEach(function (d) {
        d.addEventListener("click", function () {
          var arr = getList().filter(function (x) { return x !== d.getAttribute("data-id"); });
          store("bookmarks", JSON.stringify(arr));
          sync();
        });
      });
    }
    sync();
    document.addEventListener("tntt:bookmarks", sync);
    if (btn) btn.addEventListener("click", function () { sync(); wrap.hidden = false; });
    $("#bm-close").addEventListener("click", function () { wrap.hidden = true; });
    wrap.addEventListener("click", function (e) { if (e.target === wrap) wrap.hidden = true; });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !wrap.hidden) wrap.hidden = true; });
  }

  function initShortcutsHelp() {
    if ($("#sc-modal")) return;
    document.body.insertAdjacentHTML("beforeend",
      '<div class="cmdk-backdrop" id="sc-modal" role="dialog" aria-modal="true" aria-label="Phím tắt bàn phím">' +
      '<div class="cmdk-box" style="max-width:460px"><div class="cmdk-head"><b style="font:700 18px/1 var(--serif)">Phím tắt tiện ích</b><kbd>ESC</kbd></div>' +
      '<ul class="sc-list">' +
        '<li><span>Mở hộp tìm kiếm toàn trang</span><kbd>Ctrl+K</kbd> hoặc <kbd>/</kbd></li>' +
        '<li><span>Đổi Chế độ Sáng / Đêm ánh nến</span><kbd>D</kbd></li>' +
        '<li><span>Chuyển ảnh trong Lightbox</span><kbd>←</kbd> <kbd>→</kbd></li>' +
        '<li><span>Đóng hộp thoại / Menu</span><kbd>Esc</kbd></li>' +
        '<li><span>Hiện bảng phím tắt này</span><kbd>?</kbd></li>' +
      '</ul></div></div>');
    var m = $("#sc-modal");
    m.addEventListener("click", function (e) { if (e.target === m) m.classList.remove("open"); });
    document.addEventListener("keydown", function (e) {
      var tag = (e.target && e.target.tagName) || "";
      var typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target && e.target.isContentEditable);
      if (e.key === "Escape" && m.classList.contains("open")) { m.classList.remove("open"); return; }
      if (!typing && e.key === "?" && !e.ctrlKey && !e.metaKey) { e.preventDefault(); m.classList.toggle("open"); }
    });
  }

  function injectSchema() {
    var base = SITE.website || "https://tnttbactrach.github.io";
    var graph = [{
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": SITE.fullName,
      "url": base + "/",
      "logo": base + "/" + SITE.logo,
      "sameAs": [SITE.facebook, SITE.youtube].filter(Boolean)
    }];
    if (PAGE === "article") {
      var p = byId(Q.get("id"));
      if (p) {
        graph.push({
          "@context": "https://schema.org",
          "@type": "Article",
          "headline": p.title,
          "description": p.lead,
          "datePublished": p.date,
          "author": { "@type": "Organization", "name": p.author || SITE.fullName },
          "image": p.image ? base + "/" + fullFb(p.image) : base + "/" + SITE.logo
        });
      }
    } else if (PAGE === "history") {
      graph.push({
        "@context": "https://schema.org",
        "@type": "PlaceOfWorship",
        "name": SITE.shrine,
        "address": SITE.address,
        "geo": { "@type": "GeoCoordinates", "latitude": 20.4646, "longitude": 106.5697 }
      });
    }
    var s = document.createElement("script");
    s.type = "application/ld+json";
    s.textContent = JSON.stringify(graph.length === 1 ? graph[0] : graph);
    document.head.appendChild(s);
  }

  function registerPWA() {
    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "127.0.0.1" || location.hostname === "localhost")) {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    }
  }

  function boot() {
    try {
      shell();
      var root = $("#noi-dung");
      var ext = window.TNTT_PAGES || {};
      var fn = BUILTIN[PAGE] || ext[PAGE];
      if (fn) fn(root, API);
      else if (!hasStatic(root)) notFound(root);
      reveal();
      initTilt();
      initCounters();
      initHoverPreview();
      initBookmarkDrawer();
      initShortcutsHelp();
      injectSchema();
      registerPWA();
      document.dispatchEvent(new CustomEvent("tntt:ready", { detail: API }));
    } catch (err) {
      var r = $("#noi-dung"); if (r) r.innerHTML = '<div class="empty"><p>Có lỗi khi hiển thị trang. Vui lòng tải lại.</p></div>';
      if (window.console) console.error("[TNTT]", err);
    }
  }
  window.__TNTT = API;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
