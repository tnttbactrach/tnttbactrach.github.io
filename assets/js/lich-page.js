/* =====================================================================
   Trang Lịch Công giáo (body data-page="calendar")
   Dùng window.LICH (lich.js) và tiện ích T của app.js. ES5, không cần build.
   Mở một ngày cụ thể: lich-cong-giao.html?d=YYYY-MM-DD
   ===================================================================== */
(function () {
  "use strict";
  window.TNTT_PAGES = window.TNTT_PAGES || {};
  window.TNTT_PAGES.calendar = function (root, T) {
    var L = window.LICH;
    if (!L || typeof L.info !== "function") {
      root.innerHTML = '<div class="empty"><p>Không tải được bộ lịch phụng vụ. Vui lòng tải lại trang.</p></div>';
      return;
    }
    var esc = T.esc, pad = T.pad, $ = T.$;
    var WDS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
    var WDL = ["Chúa nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
    var TODAY = L.info(new Date()).ymd;
    var BASE_TITLE = document.title;

    /* ---------- tiện ích ngày ---------- */
    function parse(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
    function ymd(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
    function addDays(s, n) { var d = parse(s); d.setDate(d.getDate() + n); return ymd(d); }
    function addMonths(s, n) {
      var d = parse(s), day = d.getDate(), t = new Date(d.getFullYear(), d.getMonth() + n, 1),
        last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
      t.setDate(Math.min(day, last));
      return ymd(t);
    }
    function dmy(s) { var p = s.split("-"); return p[2] + "/" + p[1] + "/" + p[0]; }
    function dm(s) { var p = s.split("-"); return p[2] + "/" + p[1]; }
    function diff(a, b) { return Math.round((parse(b) - parse(a)) / 86400000); }
    function validYmd(s) {
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
      if (!m) return null;
      var y = +m[1], mo = +m[2], d = +m[3], t = new Date(y, mo - 1, d);
      if (y < 1901 || y > 2199 || t.getMonth() !== mo - 1 || t.getDate() !== d) return null;
      return s;
    }
    function lc(s) { return String(s || "").toLowerCase(); }
    function sw(I) {
      return '<span class="lc-sw lc-sw-' + esc(I.color) + '" style="background:' + esc(I.colorHex) + '" aria-hidden="true"></span>';
    }
    function nonLit(e) { return e && !e.liturgical; }
    function relDay(s) {
      var n = diff(TODAY, s);
      return n === 0 ? "Hôm nay" : n === 1 ? "Ngày mai" : n === -1 ? "Hôm qua" : n > 0 ? "Còn " + n + " ngày" : n + " ngày trước";
    }

    var qd = validYmd(T.Q.get("d"));
    var state = { sel: qd || TODAY, y: 0, m: 0, yr: 0 };

    /* ---------- khung trang ---------- */
    var COLORS_INFO = [
      ["green", "Xanh lá", "Mùa Thường Niên", "Màu của hy vọng và sự lớn lên, như cây lá xanh tươi. Chúng ta theo Chúa Giêsu qua từng trang Tin Mừng mỗi Chúa nhật."],
      ["violet", "Tím", "Mùa Vọng, Mùa Chay", "Màu của chờ đợi và sám hối: dọn lòng đón Chúa đến, tập hy sinh và làm việc bác ái."],
      ["white", "Trắng", "Giáng Sinh, Phục Sinh, lễ Chúa, Đức Mẹ, các thánh", "Màu của niềm vui, ánh sáng và sự trong sạch. Vàng kim cũng có thể thay cho trắng trong những ngày lễ lớn."],
      ["red", "Đỏ", "Lễ Lá, Thứ Sáu Tuần Thánh, Hiện Xuống, Tông đồ, tử đạo", "Màu của lửa Chúa Thánh Thần và máu các thánh tử đạo đã yêu Chúa đến cùng."],
      ["rose", "Hồng", "Chúa nhật III Mùa Vọng, Chúa nhật IV Mùa Chay", "Niềm vui nhỏ giữa mùa chờ đợi: Chúa đã gần đến, lễ đã gần kề!"],
      ["black", "Đen", "Lễ cầu cho người qua đời (tùy nơi)", "Có thể dùng trong lễ cầu hồn; ở Việt Nam thường dùng màu tím."]
    ];
    var SEASONS_INFO = [
      ["violet", "Mùa Vọng", "Bốn tuần trước Giáng Sinh, mở đầu năm Phụng vụ. Vòng hoa Mùa Vọng có bốn cây nến, mỗi Chúa nhật thắp thêm một cây."],
      ["white", "Mùa Giáng Sinh", "Từ lễ Giáng Sinh (25/12) đến lễ Chúa Giêsu chịu Phép Rửa: mừng Con Thiên Chúa làm người."],
      ["green", "Mùa Thường Niên", "Gồm hai đợt: sau lễ Chúa chịu Phép Rửa đến trước Lễ Tro, và sau lễ Hiện Xuống đến hết lễ Chúa Kitô Vua. Có tối đa 34 tuần."],
      ["violet", "Mùa Chay", "Bốn mươi ngày từ Thứ Tư Lễ Tro: cầu nguyện, ăn chay, làm việc bác ái để chuẩn bị mừng Phục Sinh."],
      ["red", "Tam Nhật Vượt Qua", "Từ chiều Thứ Năm Tuần Thánh đến chiều Chúa nhật Phục Sinh: đỉnh cao của cả năm Phụng vụ."],
      ["white", "Mùa Phục Sinh", "Năm mươi ngày vui mừng vì Chúa sống lại, kết thúc bằng lễ Chúa Thánh Thần Hiện Xuống."]
    ];
    var h = '<header class="page-title lc-head"><span class="kicker">Lịch Công giáo</span><h1>Lịch Phụng vụ</h1>' +
      "<p>Theo Lịch Rôma và thực hành của Giáo hội Việt Nam · kèm âm lịch và sinh hoạt của Xứ đoàn</p></header>" +
      '<section id="lc-day" class="lc-day-wrap" aria-labelledby="lc-day-h"></section>' +
      '<p id="lc-live" class="sr-only" aria-live="polite"></p>' +
      '<section class="section lc-month" aria-labelledby="lc-mtitle">' +
        '<div class="sec-head"><h2><small>Lịch tháng</small><span id="lc-mtitle"></span></h2>' +
        '<div class="lc-mnav"><button type="button" class="lc-nb" data-nav="-1" aria-label="Tháng trước">‹</button>' +
        '<button type="button" class="lc-nb lc-nb-t" data-nav="0">Hôm nay</button>' +
        '<button type="button" class="lc-nb" data-nav="1" aria-label="Tháng sau">›</button></div></div>' +
        '<p class="lc-msub" id="lc-msub"></p>' +
        '<div id="lc-grid" class="lc-gridwrap"></div>' +
        '<div class="lc-under"><ul class="lc-legend" aria-label="Chú thích màu áo lễ">' +
          COLORS_INFO.slice(0, 5).map(function (c) { var C = L.colors[c[0]]; return '<li><span class="lc-sw lc-sw-' + c[0] + '" style="background:' + C.hex + '" aria-hidden="true"></span>' + c[1] + "</li>"; }).join("") +
          '<li><span class="lc-key lc-key-sol" aria-hidden="true"></span>Lễ trọng</li><li><span class="lc-key lc-key-ev" aria-hidden="true"></span>Sinh hoạt Xứ đoàn</li></ul>' +
          '<form class="lc-go" id="lc-go"><label for="lc-go-d">Xem ngày</label><input type="date" id="lc-go-d" min="1901-01-01" max="2199-12-31"><button type="submit" class="btn ghost">Xem</button>' +
          '<button type="button" class="btn ghost" id="lc-print">In lịch</button></form></div>' +
      "</section>" +
      '<div class="lc-cols section">' +
        '<section aria-labelledby="lc-up-h"><div class="sec-head"><h2 id="lc-up-h"><small>Sắp tới</small>Lễ lớn và sinh hoạt</h2></div><ol id="lc-up" class="lc-up"></ol></section>' +
        '<section aria-labelledby="lc-yr-h"><div class="sec-head"><h2 id="lc-yr-h"><small>Tổng quan</small><span id="lc-yr-title"></span></h2>' +
        '<div class="lc-mnav"><button type="button" class="lc-nb" data-yr="-1" aria-label="Năm trước">‹</button><button type="button" class="lc-nb" data-yr="1" aria-label="Năm sau">›</button></div></div>' +
        '<div id="lc-yr"></div></section>' +
      "</div>" +
      '<section class="section lc-learn" aria-labelledby="lc-learn-h"><div class="sec-head"><h2 id="lc-learn-h"><small>Cho các em thiếu nhi</small>Năm Phụng vụ và màu áo lễ</h2></div>' +
        '<div id="lc-ribbon"></div>' +
        '<div class="lc-learn-cols"><div><h3 class="lc-h3">Các mùa trong năm</h3><ol class="lc-seasons">' +
          SEASONS_INFO.map(function (s) { var C = L.colors[s[0]]; return '<li><span class="lc-sw lc-sw-' + s[0] + '" style="background:' + C.hex + '" aria-hidden="true"></span><div><b>' + s[1] + "</b><p>" + s[2] + "</p></div></li>"; }).join("") +
        '</ol></div><div><h3 class="lc-h3">Màu áo lễ nói gì?</h3><ul class="lc-colors">' +
          COLORS_INFO.map(function (c) { var C = L.colors[c[0]]; return '<li><span class="lc-chip lc-sw-' + c[0] + '" style="background:' + C.hex + '" aria-hidden="true"></span><div><b>' + c[1] + "</b> <small>" + c[2] + "</small><p>" + c[3] + "</p></div></li>"; }).join("") +
        "</ul></div></div>" +
        '<div class="lc-learn-cols lc-facts"><div><h3 class="lc-h3">Năm A, B, C và năm I, II</h3><p>Các Chúa nhật đọc Tin Mừng theo chu kỳ ba năm: <b>năm A</b> Thánh Mátthêu, <b>năm B</b> Thánh Máccô, <b>năm C</b> Thánh Luca; Tin Mừng Thánh Gioan được đọc vào những dịp đặc biệt. Ngày thường có hai năm: <b>năm I</b> (năm lẻ) và <b>năm II</b> (năm chẵn). Năm Phụng vụ mới bắt đầu từ Chúa nhật I Mùa Vọng.</p></div>' +
        '<div><h3 class="lc-h3">Bậc lễ</h3><p><b>Lễ trọng</b> là bậc cao nhất (như Giáng Sinh, Phục Sinh, Các Thánh Tử Đạo Việt Nam); rồi đến <b>lễ kính</b> (các Tông đồ, một số lễ Đức Mẹ), <b>lễ nhớ</b> (bắt buộc) và <b>lễ nhớ tùy ý</b>. Khi hai lễ trùng ngày, lễ bậc cao hơn được cử hành; lễ trọng bị trùng thường được dời sang ngày khác.</p></div></div>' +
      "</section>" +
      '<section class="section lc-src" aria-labelledby="lc-src-h"><div class="sec-head"><h2 id="lc-src-h"><small>Ghi chú</small>Cách tính và nguồn tham khảo</h2></div>' +
        '<div class="lc-src-body"><p>Lịch được tính tự động theo Quy luật tổng quát về Năm Phụng vụ và Lịch Rôma chung (đã cập nhật Thánh Têrêsa Calcutta năm 2025 và Thánh Gioan Henry Newman năm 2026), cùng thực hành của Giáo hội Việt Nam: lễ Hiển Linh mừng vào Chúa nhật từ 2 đến 8 tháng Giêng; lễ Thăng Thiên và lễ Mình Máu Thánh Chúa mừng vào Chúa nhật; lễ trọng Các Thánh Tử Đạo Việt Nam ngày 24/11 (năm 2024 trùng lễ Chúa Kitô Vua nên được mừng trọng thể vào Chúa nhật 17/11); các Thánh lễ Tết theo âm lịch. Âm lịch tính theo thuật toán thiên văn của Hồ Ngọc Đức với múi giờ Việt Nam (UTC+7). Lịch giáo phận, giáo xứ có thể có thêm lễ riêng; xin theo thông báo của cha xứ.</p>' +
        '<ul class="lc-srcs">' + (L.sources || []).map(function (s) { return '<li><a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.text) + "</a></li>"; }).join("") + "</ul></div></section>";
    root.innerHTML = h;

    var dayEl = $("#lc-day", root), gridEl = $("#lc-grid", root), live = $("#lc-live", root);

    /* ---------- thẻ ngày ---------- */
    function celItem(c) {
      var C = L.colors[c.color] || L.colors.white;
      var head = '<span class="lc-sw lc-sw-' + esc(c.color) + '" style="background:' + C.hex + '" aria-hidden="true"></span><span class="lc-it-n">' + esc(c.name) + "</span>" +
        '<span class="lc-it-r">' + esc(c.rankName) + (c.reason ? " · " + esc(c.reason) : "") + (c.note ? " · " + esc(c.note) : "") + "</span>";
      if (c.bio) return '<li><details><summary>' + head + "</summary><p>" + esc(c.bio) + "</p></details></li>";
      return '<li><div class="lc-it-plain">' + head + "</div></li>";
    }
    function renderDay(s) {
      var I = L.info(s), main = I.celebrations[0], d = I.date, n = diff(TODAY, s);
      var tag = n === 0 ? "Hôm nay" : n === 1 ? "Ngày mai" : n === -1 ? "Hôm qua" : "Ngày đang xem";
      var others = I.celebrations.slice(1), evs = I.events.filter(nonLit), litEvs = I.events.filter(function (e) { return e.liturgical; });
      var x = '<article class="lc-day lc-c-' + esc(I.color) + '" style="--lc:' + esc(I.colorHex) + '">';
      x += '<div class="lc-day-date"><span class="kicker" id="lc-day-h">' + tag + "</span>" +
        '<b class="lc-dnum">' + d.getDate() + "</b>" +
        '<span class="lc-wd">' + esc(I.weekdayName) + "</span>" +
        '<span class="lc-my">Tháng ' + (d.getMonth() + 1) + " · " + d.getFullYear() + "</span>" +
        '<span class="lc-lunar"><small>Âm lịch</small>' + esc(I.lunar.long) + "</span>" +
        '<span class="lc-canchi">Ngày ' + esc(I.lunar.dayCanChi) + ", tháng " + esc(I.lunar.monthCanChi) + "</span>" +
        (n !== 0 ? '<button type="button" class="lc-back" data-nav="0">↺ Về hôm nay</button>' : "") + "</div>";
      x += '<div class="lc-day-body">';
      x += '<p class="lc-dayname">' + esc(I.dayName) + "</p>";
      x += '<h2 class="lc-title">' + esc(main.name) + "</h2>";
      x += '<p class="lc-meta"><span class="lc-rank">' + esc(main.rankName) + "</span>" +
        '<span class="lc-col">' + sw(I) + "Màu " + esc(lc(I.colorName)) + "</span>" +
        "<span>" + esc(I.seasonName) + "</span>" +
        "<span>Chúa nhật năm " + esc(I.sundayCycle) + " · ngày thường năm " + esc(I.weekdayCycle) + "</span></p>";
      if (main.note) x += '<p class="lc-note">' + esc(main.note) + "</p>";
      if (main.bio) x += '<p class="lc-bio">' + esc(main.bio) + "</p>";
      else if (I.saint) x += '<div class="lc-saint"><h3 class="lc-h3">Kính nhớ ' + esc(I.saint.name) + '</h3><p class="lc-bio">' + esc(I.saint.bio) + "</p></div>";
      if (I.special.length) x += '<ul class="lc-special" aria-label="Ngày đặc biệt">' + I.special.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
      if (evs.length || litEvs.length) {
        x += '<div class="lc-events"><span class="kicker">Xứ đoàn</span><ul>' +
          evs.concat(litEvs).map(function (e) { return "<li>" + esc(e.name) + (e.time ? " · " + esc(e.time) : "") + (e.place ? " · " + esc(e.place) : "") + "</li>"; }).join("") + "</ul></div>";
      }
      if (others.length) x += '<div class="lc-more"><h3 class="lc-h3">Cũng trong ngày này</h3><ul class="lc-list">' + others.map(celItem).join("") + "</ul></div>";
      if (I.omitted.length) x += '<div class="lc-more lc-omit"><h3 class="lc-h3">Năm nay không cử hành</h3><ul class="lc-list">' + I.omitted.map(celItem).join("") + "</ul></div>";
      x += '<div class="lc-read"><h3 class="lc-h3">Lời Chúa</h3>';
      if (I.readings) {
        var R = I.readings, rows = [["Bài đọc I", R.r1], ["Đáp ca", R.ps], ["Bài đọc II", R.r2], ["Tin Mừng", R.gospel]];
        x += '<dl class="lc-rd">' + rows.filter(function (r) { return r[1]; }).map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd>"; }).join("") + "</dl>" +
          (R.note ? '<p class="lc-small">' + esc(R.note) + "</p>" : "");
      }
      if (I.readingsUrl) x += '<a class="link-arrow" href="' + esc(I.readingsUrl) + '" target="_blank" rel="noopener">Đọc Lời Chúa ngày ' + dm(s) + " trên Vatican News</a>";
      else x += '<p class="lc-small">Bài đọc đầy đủ được đăng trên <a href="https://www.vaticannews.va/vi/loi-chua-hang-ngay.html" target="_blank" rel="noopener">Vatican News tiếng Việt</a> khoảng vài tuần trước ngày lễ.</p>';
      x += "</div>";
      x += '<div class="lc-actions"><button type="button" class="btn" id="lc-card">✦ Tạo thiệp ngày lễ (PNG)</button><button type="button" class="btn ghost" id="lc-copy">Sao chép liên kết ngày này</button></div>';
      x += "</div></article>";
      dayEl.classList.remove("lc-flip");
      void dayEl.offsetWidth;
      dayEl.innerHTML = x;
      dayEl.classList.add("lc-flip");
      $("#lc-card", dayEl).addEventListener("click", function () {
        var cv = document.createElement("canvas");
        cv.width = 1080; cv.height = 1080;
        var ctx = cv.getContext("2d");
        ctx.fillStyle = "#fbf8f3"; ctx.fillRect(0, 0, 1080, 1080);
        ctx.fillStyle = I.colorHex || "#c8161d"; ctx.fillRect(0, 0, 1080, 34);
        ctx.strokeStyle = "#d8cdbd"; ctx.lineWidth = 4; ctx.strokeRect(46, 70, 988, 964);
        ctx.fillStyle = "#8e0e13"; ctx.font = "700 26px 'Be Vietnam Pro', sans-serif";
        ctx.fillText("LỊCH PHỤNG VỤ · XỨ ĐOÀN TNTT BÁC TRẠCH", 92, 148);
        ctx.fillStyle = "#1f1b17"; ctx.font = "700 132px Georgia, serif";
        ctx.fillText(String(d.getDate()), 92, 300);
        ctx.font = "600 32px 'Be Vietnam Pro', sans-serif"; ctx.fillStyle = "#514940";
        ctx.fillText(I.weekdayName + ", " + dmy(s), 260, 232);
        ctx.fillText("Âm lịch: " + I.lunar.long, 260, 282);
        ctx.fillStyle = I.colorHex || "#c8161d"; ctx.beginPath(); ctx.arc(276, 330, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#514940"; ctx.font = "600 26px 'Be Vietnam Pro', sans-serif";
        ctx.fillText(I.seasonName + " · Màu " + lc(I.colorName) + " · Năm " + I.sundayCycle, 302, 339);
        ctx.strokeStyle = "#c9972b"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(92, 386); ctx.lineTo(988, 386); ctx.stroke();
        function wrapText(text, x0, y0, maxW, lineH, maxLines) {
          var words = String(text || "").split(/\s+/), line = "", y = y0, lines = 0;
          for (var i = 0; i < words.length; i++) {
            var test = line ? line + " " + words[i] : words[i];
            if (ctx.measureText(test).width > maxW && line) {
              ctx.fillText(line, x0, y); line = words[i]; y += lineH; lines++;
              if (lines >= maxLines) return y;
            } else line = test;
          }
          if (line) { ctx.fillText(line, x0, y); y += lineH; }
          return y;
        }
        ctx.fillStyle = "#1f1b17"; ctx.font = "700 54px Georgia, serif";
        var ny = wrapText(main.name, 92, 468, 896, 68, 4);
        ctx.fillStyle = "#514940"; ctx.font = "italic 400 30px Georgia, serif";
        var desc = main.bio || (I.saint && I.saint.bio) || (I.readings && I.readings.gospel ? "Tin Mừng: " + I.readings.gospel : "Cầu nguyện · Rước Lễ · Hy sinh · Làm việc tông đồ");
        wrapText(desc, 92, ny + 32, 896, 46, 6);
        var cols = ["#f19bb2", "#79b832", "#2b3990", "#e6b800", "#5a2d17"];
        for (var ci = 0; ci < 5; ci++) { ctx.fillStyle = cols[ci]; ctx.fillRect(92 + ci * 179, 920, 179, 10); }
        ctx.fillStyle = "#6c6359"; ctx.font = "600 24px 'Be Vietnam Pro', sans-serif";
        ctx.fillText("Xứ Đoàn TNTT Giuse Đặng Đình Viên · tnttbactrach.github.io", 92, 978);
        var a = document.createElement("a");
        a.download = "thiep-phung-vu-" + s + ".png";
        a.href = cv.toDataURL("image/png");
        a.click();
        T.toast("Đã tạo và tải thiệp ngày lễ " + dmy(s));
      });
      $("#lc-copy", dayEl).addEventListener("click", function () {
        var link = location.href.split("?")[0].split("#")[0] + "?d=" + s;
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(function () { T.toast("Đã sao chép liên kết ngày " + dmy(s)); }, function () { T.toast(link); });
        else T.toast(link);
      });
      document.title = (n === 0 ? "Lịch Công giáo hôm nay" : "Lịch Công giáo " + dmy(s)) + " – " + main.name + " | Xứ Đoàn TNTT Giuse Đặng Đình Viên";
      return I;
    }

    /* ---------- lịch tháng ---------- */
    function renderMonth(y, m, focusS) {
      state.y = y; state.m = m;
      var first = new Date(y, m, 1), lead = first.getDay(), dim = new Date(y, m + 1, 0).getDate(),
        weeks = Math.ceil((lead + dim) / 7), start = ymd(new Date(y, m, 1 - lead)), list = L.range(start, weeks * 7);
      var inM = list.filter(function (I) { return I.date.getMonth() === m; });
      var lm = [], i;
      for (i = 0; i < inM.length; i++) { var key = inM[i].lunar.month + (inM[i].lunar.leap ? " nhuận" : ""); if (lm.indexOf(key) < 0) lm.push(key); }
      $("#lc-mtitle", root).textContent = "Tháng " + (m + 1) + " năm " + y;
      $("#lc-msub", root).textContent = "Âm lịch: tháng " + lm.join(" – ") + " năm " + inM[inM.length - 1].lunar.yearName +
        (inM[0].lunar.yearName !== inM[inM.length - 1].lunar.yearName ? " (đầu tháng còn năm " + inM[0].lunar.yearName + ")" : "");
      var tab = focusS && parse(focusS).getMonth() === m && parse(focusS).getFullYear() === y ? focusS :
        (parse(state.sel).getMonth() === m && parse(state.sel).getFullYear() === y ? state.sel :
          (parse(TODAY).getMonth() === m && parse(TODAY).getFullYear() === y ? TODAY : ymd(first)));
      var g = '<table class="lc-grid" role="grid" aria-labelledby="lc-mtitle"><thead><tr role="row">' +
        WDS.map(function (w, k) { return '<th scope="col" role="columnheader" abbr="' + WDL[k] + '">' + w + "</th>"; }).join("") + "</tr></thead><tbody>";
      for (var w = 0; w < weeks; w++) {
        g += '<tr role="row">';
        for (var k = 0; k < 7; k++) g += cell(list[w * 7 + k], m, tab);
        g += "</tr>";
      }
      gridEl.innerHTML = g + "</tbody></table>";
    }
    function cell(I, m, tab) {
      var c = I.celebrations[0], d = I.date, inMonth = d.getMonth() === m, cls = ["lc-cell"],
        evs = I.events.filter(nonLit), isT = I.ymd === TODAY, isS = I.ymd === state.sel;
      if (!inMonth) cls.push("lc-o");
      if (I.weekday === 0) cls.push("lc-sun");
      if (I.rank === "solemnity" || I.rank === "triduum") cls.push("lc-sol");
      else if (I.rank === "feast") cls.push("lc-fea");
      if (isT) cls.push("lc-today");
      if (evs.length) cls.push("lc-hasev");
      var ld = I.lunar.day === 1 || d.getDate() === 1 ? I.lunar.day + "/" + I.lunar.month + (I.lunar.leap ? "n" : "") : String(I.lunar.day);
      var short = c.rank === "weekday" ? "" : c.short;
      var label = I.weekdayName + " " + dmy(I.ymd) + ". " + c.name + (c.rank !== "weekday" ? " – " + c.rankName : "") + ", màu " + lc(I.colorName) +
        ". Âm lịch " + I.lunar.day + " tháng " + I.lunar.month + (I.lunar.leap ? " nhuận" : "") +
        (evs.length ? ". Xứ đoàn: " + evs.map(function (e) { return e.name; }).join("; ") : "") + (isT ? ". Hôm nay" : "");
      return '<td role="gridcell" aria-selected="' + isS + '"' + (isS ? ' class="lc-selcell"' : "") + '><button type="button" class="' + cls.join(" ") + '" data-d="' + I.ymd + '" tabindex="' + (I.ymd === tab ? 0 : -1) + '"' +
        (isT ? ' aria-current="date"' : "") + ' aria-label="' + esc(label) + '">' +
        '<span class="lc-top"><span class="lc-n">' + d.getDate() + '</span><span class="lc-l">' + ld + "</span></span>" +
        '<span class="lc-dot lc-sw-' + esc(I.color) + '" style="background:' + esc(I.colorHex) + '"></span>' +
        (short ? '<span class="lc-t">' + esc(short) + "</span>" : "") +
        (evs.length ? '<span class="lc-evt">' + esc(evs[0].name) + "</span>" : "") +
        "</button></td>";
    }
    function markSel() {
      Array.prototype.forEach.call(gridEl.querySelectorAll("td[role=gridcell]"), function (td) {
        var b = td.firstChild, on = b.getAttribute("data-d") === state.sel;
        td.setAttribute("aria-selected", on); td.className = on ? "lc-selcell" : "";
        b.tabIndex = on ? 0 : -1;
      });
    }
    function focusDate(s) {
      var d = parse(s);
      if (d.getFullYear() !== state.y || d.getMonth() !== state.m) renderMonth(d.getFullYear(), d.getMonth(), s);
      var b = gridEl.querySelector('button[data-d="' + s + '"]');
      if (!b) return;
      Array.prototype.forEach.call(gridEl.querySelectorAll("button[data-d]"), function (x) { x.tabIndex = -1; });
      b.tabIndex = 0;
      b.focus();
    }

    /* ---------- chọn ngày ---------- */
    function setURL(s, push) {
      try {
        var base = location.pathname + (s ? "?d=" + s : "") + location.hash;
        history[push ? "pushState" : "replaceState"]({ d: s || null }, "", base);
      } catch (e) { /* file:// hoặc trình duyệt cũ */ }
    }
    function select(s, opt) {
      opt = opt || {};
      state.sel = s;
      var d = parse(s);
      if (d.getFullYear() !== state.y || d.getMonth() !== state.m) renderMonth(d.getFullYear(), d.getMonth(), s);
      else markSel();
      var I = renderDay(s);
      if (d.getFullYear() !== state.yr) renderYear(d.getFullYear());
      if (opt.push) setURL(opt.clear ? null : s, true);
      live.textContent = (s === TODAY ? "Hôm nay, " : "") + I.weekdayName + " " + dmy(s) + ": " + I.title;
      if (opt.scroll) {
        var r = dayEl.getBoundingClientRect();
        if (r.top < 0 || r.top > window.innerHeight * 0.6) dayEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
    root.addEventListener("click", function (e) {
      var t = e.target, b = t.closest ? t.closest("[data-d],[data-nav],[data-yr]") : null;
      if (!b || !root.contains(b)) return;
      if (b.hasAttribute("data-d")) {
        e.preventDefault();
        var inGrid = gridEl.contains(b);
        select(b.getAttribute("data-d"), { push: true, scroll: !inGrid || window.innerWidth < 1024 });
        return;
      }
      if (b.hasAttribute("data-nav")) {
        var n = +b.getAttribute("data-nav");
        if (n === 0) { select(TODAY, { push: true, clear: true }); focusDate(TODAY); return; }
        var t2 = new Date(state.y, state.m + n, 1);
        renderMonth(t2.getFullYear(), t2.getMonth());
        return;
      }
      if (b.hasAttribute("data-yr")) renderYear(state.yr + (+b.getAttribute("data-yr")));
    });
    gridEl.addEventListener("keydown", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("button[data-d]") : null;
      if (!b) return;
      var cur = b.getAttribute("data-d"), wdN = parse(cur).getDay(), next = null;
      switch (e.key) {
        case "ArrowLeft": next = addDays(cur, -1); break;
        case "ArrowRight": next = addDays(cur, 1); break;
        case "ArrowUp": next = addDays(cur, -7); break;
        case "ArrowDown": next = addDays(cur, 7); break;
        case "Home": next = addDays(cur, -wdN); break;
        case "End": next = addDays(cur, 6 - wdN); break;
        case "PageUp": next = addMonths(cur, -1); break;
        case "PageDown": next = addMonths(cur, 1); break;
        default: return;
      }
      e.preventDefault();
      focusDate(next);
    });
    $("#lc-go", root).addEventListener("submit", function (e) {
      e.preventDefault();
      var v = validYmd($("#lc-go-d", root).value);
      if (v) { select(v, { push: true, scroll: true }); }
      else T.toast("Vui lòng chọn một ngày hợp lệ.");
    });
    $("#lc-print", root).addEventListener("click", function () { window.print(); });
    window.addEventListener("popstate", function () {
      var v = null;
      try { v = validYmd(new URLSearchParams(location.search).get("d")); } catch (e) { v = null; }
      select(v || TODAY, {});
    });

    /* ---------- sắp tới ---------- */
    function renderUpcoming() {
      var out = [], list = L.range(TODAY, 160), i, j;
      for (i = 0; i < list.length && out.length < 12; i++) {
        var I = list[i], c = I.celebrations[0], evs = I.events.filter(nonLit);
        var big = I.rank === "solemnity" || I.rank === "triduum" || I.rank === "feast" || I.rank === "tet" ||
          c.id === "le-tro" || c.id === "le-la" || c.id === "cn-vong-1";
        if (big) out.push({ I: I, name: c.name, rank: c.rankName, ev: false });
        for (j = 0; j < evs.length; j++) out.push({ I: I, name: evs[j].name, rank: "Sinh hoạt Xứ đoàn", ev: true });
      }
      $("#lc-up", root).innerHTML = out.slice(0, 12).map(function (o) {
        var d = o.I.date;
        return '<li class="' + (o.ev ? "lc-up-ev" : "") + '"><a href="?d=' + o.I.ymd + '" data-d="' + o.I.ymd + '">' +
          '<span class="lc-ud"><b>' + d.getDate() + "</b><span>" + T.MONTH_SHORT[d.getMonth()] + "</span></span>" +
          '<span class="lc-un"><span class="lc-un-t">' + esc(o.name) + "</span>" +
          "<small>" + (o.ev ? '<span class="lc-key lc-key-ev" aria-hidden="true"></span>' : sw(o.I)) + (o.rank && o.rank !== o.I.weekdayName ? esc(o.rank) + " · " : "") + esc(o.I.weekdayName) + ' · <em>' + relDay(o.I.ymd) + "</em></small></span></a></li>";
      }).join("") || '<li class="lc-small">Chưa có lễ lớn trong những tuần tới.</li>';
    }

    /* ---------- tổng quan năm ---------- */
    function renderYear(y) {
      state.yr = y;
      var Y = L.year(y);
      $("#lc-yr-title", root).textContent = "Năm " + y;
      var x = '<p class="lc-small">Từ 1/1 đến trước Chúa nhật I Mùa Vọng (' + dm(Y.dates.advent1) + "): <b>Chúa nhật năm " + Y.sundayCycle + "</b>, <b>ngày thường năm " + Y.weekdayCycle +
        "</b>. Từ " + dmy(Y.dates.advent1) + ": năm " + ["C", "A", "B"][(y + 1) % 3] + ", năm " + ((y + 1) % 2 ? "I" : "II") + ". Âm lịch: năm " + esc(L.lunar(Y.dates.tet).yearName) + ".</p>";
      x += '<table class="lc-ytab"><caption class="sr-only">Các ngày lễ di động năm ' + y + '</caption><thead><tr><th scope="col">Ngày</th><th scope="col">Thứ</th><th scope="col">Lễ</th></tr></thead><tbody>' +
        Y.list.map(function (k) {
          return '<tr><td><a href="?d=' + k.ymd + '" data-d="' + k.ymd + '">' + dmy(k.ymd) + "</a></td><td>" + esc(k.weekday) + "</td><td>" + esc(k.name) + "</td></tr>";
        }).join("") + "</tbody></table>";
      $("#lc-yr", root).innerHTML = x;
    }

    /* ---------- dải năm Phụng vụ ---------- */
    function renderRibbon() {
      var ty = parse(TODAY).getFullYear(), LY = TODAY >= L.year(ty).dates.advent1 ? ty + 1 : ty;
      var A = L.year(LY - 1).dates, B = L.year(LY).dates;
      var start = A.advent1, end = addDays(B.advent1, -1), total = diff(start, end) + 1;
      var seg = [
        ["violet", "Mùa Vọng", start, addDays(A.christmas, -1)],
        ["white", "Giáng Sinh", A.christmas, B.baptism],
        ["green", "Thường Niên", addDays(B.baptism, 1), addDays(B.ashWednesday, -1)],
        ["violet", "Mùa Chay", B.ashWednesday, addDays(B.holyThursday, -1)],
        ["red", "Tam Nhật", B.holyThursday, addDays(B.easter, -1)],
        ["white", "Phục Sinh", B.easter, B.pentecost],
        ["green", "Thường Niên", addDays(B.pentecost, 1), end]
      ];
      var pos = Math.max(0, Math.min(100, diff(start, TODAY) / total * 100));
      var x = '<figure class="lc-ribbon"><figcaption>Năm Phụng vụ ' + (LY - 1) + "–" + LY + " (Chúa nhật năm " + ["C", "A", "B"][LY % 3] + "): từ " + dmy(start) + " đến " + dmy(end) + "</figcaption>" +
        '<div class="lc-rb" aria-hidden="true">' + seg.map(function (s) {
          var w = (diff(s[2], s[3]) + 1) / total * 100, C = L.colors[s[0]];
          return '<span class="lc-rb-s lc-sw-' + s[0] + '" style="width:' + w.toFixed(2) + "%;background:" + C.hex + '" title="' + s[1] + '"></span>';
        }).join("") + '<span class="lc-rb-now' + (pos < 10 ? " lc-rb-l" : pos > 90 ? " lc-rb-r" : "") + '" style="left:' + pos.toFixed(2) + '%"><i>Hôm nay</i></span></div>' +
        '<ol class="lc-rb-list">' + seg.map(function (s) {
          var C = L.colors[s[0]];
          return '<li><span class="lc-sw lc-sw-' + s[0] + '" style="background:' + C.hex + '" aria-hidden="true"></span><b>' + s[1] + "</b> " + dm(s[2]) + (s[2] !== s[3] ? "–" + dm(s[3]) : "") + "</li>";
        }).join("") + "</ol></figure>";
      $("#lc-ribbon", root).innerHTML = x;
    }

    /* ---------- khởi động ---------- */
    var d0 = parse(state.sel);
    renderMonth(d0.getFullYear(), d0.getMonth(), state.sel);
    renderDay(state.sel);
    renderYear(d0.getFullYear());
    renderUpcoming();
    renderRibbon();
    if (qd) {
      setTimeout(function () { try { dayEl.scrollIntoView({ block: "start" }); } catch (e) { /* bỏ qua */ } }, 60);
    }
  };
})();
