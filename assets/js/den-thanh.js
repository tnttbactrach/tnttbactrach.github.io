/* =====================================================================
   Trang "Đền Thánh" (den-thanh.html): xem ảnh lớn, mục lục theo vị trí đọc,
   sao chép tọa độ. Nội dung trang viết tĩnh trong <main>; file này chỉ
   thêm tiện ích sau khi app.js dựng xong khung (sự kiện "tntt:ready").
   ===================================================================== */
(function () {
  "use strict";

  document.addEventListener("tntt:ready", function (e) {
    var T = e.detail;
    if (!T || document.body.getAttribute("data-page") !== "history") return;
    var root = document.getElementById("noi-dung");
    if (!root) return;

    /* Ảnh: bấm để xem lớn bằng lightbox chung của website */
    var btns = Array.prototype.slice.call(root.querySelectorAll(".dt-zoom"));
    var list = btns.map(function (b) {
      var img = b.querySelector("img");
      return { src: img ? img.getAttribute("src") : "", caption: b.getAttribute("data-caption") || (img ? img.alt : ""), album: "Đền Thánh Bác Trạch" };
    });
    btns.forEach(function (b, i) {
      b.setAttribute("aria-label", "Xem ảnh lớn: " + list[i].caption);
      b.addEventListener("click", function () { T.openLB(list, i); });
    });

    /* Sao chép tọa độ */
    var cp = document.getElementById("dt-copy");
    if (cp) {
      cp.addEventListener("click", function () {
        var v = cp.getAttribute("data-coords");
        var ok = function () { T.toast("Đã sao chép tọa độ: " + v); };
        var fail = function () { T.toast("Tọa độ: " + v); };
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(ok, fail);
          else fail();
        } catch (err) { fail(); }
      });
    }

    /* Thanh kéo so sánh Ngày & Đêm (Mục 70) */
    var cmp = document.getElementById("dt-compare");
    if (cmp) {
      var st = cmp.querySelector(".dt-cmp-stage"), rg = cmp.querySelector(".dt-cmp-range");
      if (st && rg) rg.addEventListener("input", function () { st.style.setProperty("--pos", rg.value + "%"); });
    }

    /* Mục lục: tô đậm mục đang đọc */
    var links = Array.prototype.slice.call(root.querySelectorAll(".dt-toc a[href^='#']"));
    if (!links.length || !("IntersectionObserver" in window)) return;
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.removeAttribute("aria-current"); });
        var a = byId[en.target.id];
        if (a) a.setAttribute("aria-current", "location");
      });
    }, { rootMargin: "-15% 0px -75% 0px" });
    Object.keys(byId).forEach(function (id) {
      var s = document.getElementById(id);
      if (s) io.observe(s);
    });
  });
})();
