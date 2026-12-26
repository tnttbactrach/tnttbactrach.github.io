/* Kỹ năng TNTT – công cụ học và chơi. Không dùng thư viện ngoài.
   Phần 1: logic thuần (window.KN, có kiểm thử ở _test/kn-test.html).
   Phần 2: giao diện (chỉ chạy khi trang có #kn-root). */
(function () {
  "use strict";
  var KN = window.KN = {};

  /* =============== MORSE =============== */
  var MORSE = {
    A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---",
    K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-",
    U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..",
    "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-", "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.",
    ".": ".-.-.-", ",": "--..--", "?": "..--..", "!": "-.-.--", ":": "---...", "-": "-....-", "(": "-.--.", ")": "-.--.-", "'": ".----.", "\"": ".-..-."
  };
  var MORSE_REV = {};
  Object.keys(MORSE).forEach(function (k) { MORSE_REV[MORSE[k]] = k; });
  KN.MORSE = MORSE;

  /* =============== TELEX (chữ Việt <-> chữ Latinh) ===============
     Quy ước: AA=Â AW=Ă DD=Đ EE=Ê OO=Ô OW=Ơ UW=Ư ; dấu: S sắc, F huyền, R hỏi, X ngã, J nặng.
     Chữ dấu thanh viết CUỐI TỪ (như gõ Telex): VIỆT = VIEETJ. Khi giải mã cũng nhận dấu thanh
     đặt ngay sau nguyên âm (VIEEJT), vì không âm tiết tiếng Việt nào kết thúc bằng S F R X J. */
  var TONE_COMB = { s: "́", f: "̀", r: "̉", x: "̃", j: "̣" };
  var TONE_FROM = { "́": "S", "̀": "F", "̉": "R", "̃": "X", "̣": "J" };

  function telexEncode(text) {
    var out = "", word = "", tone = "";
    function flush() { out += word + tone; word = ""; tone = ""; }
    Array.from(String(text).normalize("NFC").toUpperCase()).forEach(function (ch) {
      if (ch === "Đ") { word += "DD"; return; }
      var d = ch.normalize("NFD"), base = d.charAt(0);
      if (!/[A-Z]/.test(base)) { flush(); out += ch; return; }
      for (var i = 1; i < d.length; i++) {
        var m = d.charAt(i);
        if (m === "̂") base = base + base;
        else if (m === "̆" || m === "̛") base = base + "W";
        else if (TONE_FROM[m] && !tone) tone = TONE_FROM[m];
      }
      word += base;
    });
    flush();
    return out;
  }

  var VOW = "aăâeêioôơuưy", MODS = "ăâêôơư";
  function placeTone(w, tone) {
    var idx = [], i;
    for (i = 0; i < w.length; i++) {
      if (VOW.indexOf(w[i]) < 0) continue;
      if (w[i] === "u" && i > 0 && w[i - 1] === "q") continue;
      if (w[i] === "i" && i === 1 && w[0] === "g" && i + 1 < w.length && VOW.indexOf(w[i + 1]) >= 0) continue;
      idx.push(i);
    }
    if (!idx.length) return w;
    var run = [idx[0]];
    for (i = 1; i < idx.length; i++) { if (idx[i] === run[run.length - 1] + 1) run.push(idx[i]); else break; }
    var hasFinal = run[run.length - 1] < w.length - 1, pick;
    var mods = run.filter(function (k) { return MODS.indexOf(w[k]) >= 0; });
    if (mods.length) {
      pick = mods.filter(function (k) { return "êơ".indexOf(w[k]) >= 0; })[0];
      if (pick === undefined) pick = mods[mods.length - 1];
    } else if (run.length === 1) pick = run[0];
    else if (run.length === 2) {
      var p = w[run[0]] + w[run[1]];
      pick = hasFinal ? run[1] : run[0]; /* kiểu mới: hòa, thủy, mía */
    } else pick = run[1];
    return w.slice(0, pick) + (w[pick] + TONE_COMB[tone]).normalize("NFC") + w.slice(pick + 1);
  }

  function telexWord(raw) {
    var w = raw.toLowerCase(), tone = "", m;
    if (w.length > 1 && /[sfrxj]$/.test(w) && /[aeiouwy]/.test(w.slice(0, -1))) { tone = w.slice(-1); w = w.slice(0, -1); }
    else if ((m = w.match(/^(.*?[aeiouwy])([sfrxj])(?=(?:c|ch|m|n|ng|nh|p|t)$)/))) { tone = m[2]; w = m[1] + w.slice(m[0].length); }
    w = w.replace(/uow/g, "ươ").replace(/aa/g, "â").replace(/aw/g, "ă").replace(/ee/g, "ê")
         .replace(/oo/g, "ô").replace(/ow/g, "ơ").replace(/uw/g, "ư").replace(/dd/g, "đ");
    if (tone) w = placeTone(w, tone);
    return w.toUpperCase();
  }
  function telexDecode(str) {
    return String(str).replace(/[A-Za-z]+/g, telexWord);
  }
  KN.telexEncode = telexEncode;
  KN.telexDecode = telexDecode;

  /* =============== MORSE: mã hoá / giải mã / thời gian =============== */
  function morseEncode(text) {
    var telex = telexEncode(text);
    var words = telex.split(/\s+/).filter(Boolean).map(function (w) {
      return Array.from(w).map(function (c) { return MORSE[c]; }).filter(Boolean).join(" ");
    }).filter(Boolean);
    return { telex: telex.replace(/\s+/g, " ").trim(), morse: words.join(" / ") };
  }
  function morseDecode(str) {
    var s = String(str).replace(/[·•∙]/g, ".").replace(/[–—−‒_]/g, "-");
    var words = s.split(/[\/|\n\r]+/).map(function (w) {
      return w.trim().split(/\s+/).filter(Boolean).map(function (code) {
        return MORSE_REV[code] || "?";
      }).join("");
    }).filter(function (w) { return w.length; });
    var telex = words.join(" ");
    return { telex: telex, vn: telexDecode(telex) };
  }
  /* trả về { events:[{t,d}] (giây, đoạn phát tiếng), total } ; unit = độ dài một chấm (giây) */
  function morseTimings(morse, unit) {
    var ev = [], t = 0;
    String(morse).split("/").forEach(function (word, wi) {
      if (wi > 0) t += 4 * unit;
      word.trim().split(/\s+/).filter(Boolean).forEach(function (letter, li) {
        if (li > 0) t += 2 * unit;
        Array.from(letter).forEach(function (s) {
          var d = s === "-" ? 3 * unit : unit;
          ev.push({ t: t, d: d }); t += d + unit;
        });
      });
    });
    return { events: ev, total: t };
  }
  KN.morseEncode = morseEncode; KN.morseDecode = morseDecode; KN.morseTimings = morseTimings;

  /* =============== SEMAPHORE ===============
     Vị trí cánh tay 0..7: 0 = xuống thẳng, tăng dần 45° qua trái người xem, 4 = thẳng lên. */
  var SEMA = {
    A: [0, 1], B: [0, 2], C: [0, 3], D: [0, 4], E: [0, 5], F: [0, 6], G: [0, 7],
    H: [1, 2], I: [1, 3], K: [1, 4], L: [1, 5], M: [1, 6], N: [1, 7],
    O: [2, 3], P: [2, 4], Q: [2, 5], R: [2, 6], S: [2, 7],
    T: [3, 4], U: [3, 5], Y: [3, 6],
    J: [4, 6], V: [4, 7], W: [5, 6], X: [5, 7], Z: [6, 7]
  };
  KN.SEMA = SEMA;
  function semaSvg(letter, size) {
    var pr = SEMA[letter] || [0, 0], sx = 100, sy = 80, out = "";
    var pole = 62, fl = 36;
    function flag(p, col) {
      var a = p * Math.PI / 4, dx = -Math.sin(a), dy = Math.cos(a), nx = -dy, ny = dx;
      var ex = sx + dx * pole, ey = sy + dy * pole;
      var bx = sx + dx * (pole - fl), by = sy + dy * (pole - fl);
      var P = function (x, y) { return x.toFixed(1) + "," + y.toFixed(1); };
      var s = "<line x1='" + sx + "' y1='" + sy + "' x2='" + P(ex, ey).replace(",", "' y2='") + "' class='sm-pole'/>";
      s += "<polygon points='" + P(bx, by) + " " + P(ex, ey) + " " + P(ex + nx * fl, ey + ny * fl) + "' class='sm-fr'/>";
      s += "<polygon points='" + P(bx, by) + " " + P(ex + nx * fl, ey + ny * fl) + " " + P(bx + nx * fl, by + ny * fl) + "' class='sm-fy'/>";
      return s;
    }
    out += "<line x1='100' y1='80' x2='100' y2='150' class='sm-body'/><line x1='100' y1='150' x2='84' y2='205' class='sm-body'/><line x1='100' y1='150' x2='116' y2='205' class='sm-body'/>";
    out += "<circle cx='100' cy='56' r='15' class='sm-head'/>";
    out += flag(pr[0]) + flag(pr[1]);
    out += "<circle cx='100' cy='80' r='4' class='sm-body-dot'/>";
    var w = size || 200;
    return "<svg class='sm-svg' viewBox='0 0 200 215' width='" + w + "' height='" + Math.round(w * 1.075) + "' role='img' aria-label='Semaphore chữ " + letter + "'>" + out + "</svg>";
  }
  KN.semaSvg = semaSvg;

  /* =============== MẬT THƯ =============== */
  function stripTone(s) {
    return String(s).normalize("NFD").replace(/[̣̀́̃̉]/g, "").normalize("NFC");
  }
  function stripAccents(s) {
    return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D");
  }
  function caesar(text, k) {
    k = ((k % 26) + 26) % 26;
    return stripAccents(text).toUpperCase().replace(/[A-Z]/g, function (c) {
      return String.fromCharCode((c.charCodeAt(0) - 65 + k) % 26 + 65);
    });
  }
  function reverseText(text, mode) {
    function rev(w) { return Array.from(w).reverse().join(""); }
    return mode === "words" ? String(text).replace(/\S+/g, rev) : rev(String(text));
  }
  var VNA = ["A", "Ă", "Â", "B", "C", "D", "Đ", "E", "Ê", "G", "H", "I", "K", "L", "M", "N", "O", "Ô", "Ơ", "P", "Q", "R", "S", "T", "U", "Ư", "V", "X", "Y"];
  function vnWords(text) {
    return stripTone(text).toUpperCase().split(/\s+/).map(function (w) {
      return Array.from(w).filter(function (c) { return VNA.indexOf(c) >= 0; });
    }).filter(function (w) { return w.length; });
  }
  function numEncode(text) {
    return vnWords(text).map(function (w) { return w.map(function (l) { return VNA.indexOf(l) + 1; }).join("-"); }).join(" / ");
  }
  function numDecode(s) {
    return String(s).split("/").map(function (wd) {
      return (wd.match(/\d+/g) || []).map(function (n) { return VNA[+n - 1] || "?"; }).join("");
    }).filter(Boolean).join(" ");
  }
  function polyEncode(text) {
    return vnWords(text).map(function (w) {
      return w.map(function (l) { var i = VNA.indexOf(l); return (Math.floor(i / 5) + 1) + "" + (i % 5 + 1); }).join(" ");
    }).join(" / ");
  }
  function polyDecode(s) {
    return String(s).split("/").map(function (wd) {
      var d = wd.replace(/\D/g, ""), r = "";
      for (var i = 0; i + 1 < d.length; i += 2) r += VNA[(+d[i] - 1) * 5 + (+d[i + 1] - 1)] || "?";
      return r;
    }).filter(Boolean).join(" ");
  }
  /* chuồng heo: chữ cái Latinh A–Z (bỏ dấu) */
  function pigpenGlyph(L, size) {
    var i = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".indexOf(L);
    if (i < 0) return "";
    var dot = (i >= 9 && i < 18) || i >= 22, d = "", k;
    if (i < 18) {
      k = i % 9; var r = Math.floor(k / 3), c = k % 3;
      if (r > 0) d += "M5 5H25"; if (r < 2) d += "M5 25H25"; if (c > 0) d += "M5 5V25"; if (c < 2) d += "M25 5V25";
      // chỉ vẽ cạnh của ô
      d = ""; var x0 = 5, y0 = 5, x1 = 25, y1 = 25;
      if (r > 0) d += "M" + x0 + " " + y0 + "H" + x1;
      if (r < 2) d += "M" + x0 + " " + y1 + "H" + x1;
      if (c > 0) d += "M" + x0 + " " + y0 + "V" + y1;
      if (c < 2) d += "M" + x1 + " " + y0 + "V" + y1;
    } else {
      k = (i - 18) % 4;
      d = ["M5 5L15 15L25 5", "M5 5L15 15L5 25", "M25 5L15 15L25 25", "M5 25L15 15L25 25"][k];
    }
    var s = size || 30;
    return "<svg class='pp-svg' viewBox='0 0 30 30' width='" + s + "' height='" + s + "' role='img' aria-label='" + L + "'><path d='" + d + "' fill='none' stroke='currentColor' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/>" + (dot ? "<circle cx='15' cy='15' r='2.6' fill='currentColor'/>" : "") + "</svg>";
  }
  KN.caesar = caesar; KN.reverseText = reverseText; KN.numEncode = numEncode; KN.numDecode = numDecode;
  KN.polyEncode = polyEncode; KN.polyDecode = polyDecode; KN.stripAccents = stripAccents; KN.stripTone = stripTone;
  KN.VNA = VNA; KN.pigpenGlyph = pigpenGlyph;

  /* =============== GIAO DIỆN =============== */
  var root = document.getElementById("kn-root");
  if (!root) return;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; }); }
  function $(sel, el) { return (el || document).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function morseDots(code) { return code.replace(/\./g, "<i class='dt'></i>").replace(/-/g, "<i class='dh'></i>"); }
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  /* --- bộ câu hỏi trắc nghiệm dùng chung --- */
  function quiz(host, gen, total) {
    var score = 0, n = 0, streak = 0, cur = null, done = false;
    host.classList.add("kn-quiz");
    host.innerHTML = "<div class='kq-top'><span class='kq-score' aria-live='polite'></span><button type='button' class='kn-link kq-reset'>Chơi lại</button></div><div class='kq-body'></div>";
    var body = $(".kq-body", host), sc = $(".kq-score", host);
    function upd() { sc.textContent = "Đúng " + score + "/" + n + (total ? " (câu " + Math.min(n + 1, total) + "/" + total + ")" : "") + (streak > 1 ? " · chuỗi " + streak : ""); }
    function next() {
      if (total && n >= total) {
        done = true;
        var msg = score === total ? "Tuyệt vời, đúng hết!" : score >= total * 0.7 ? "Giỏi lắm!" : score >= total * 0.4 ? "Khá rồi, thử lại để giỏi hơn nhé." : "Cố gắng lên, đọc lại phần hướng dẫn rồi chơi lại nhé.";
        body.innerHTML = "<p class='kq-end'><b>Kết quả: " + score + "/" + total + ".</b> " + msg + "</p><button type='button' class='btn kq-again'>Chơi lại</button>";
        $(".kq-again", body).addEventListener("click", reset);
        upd(); return;
      }
      cur = gen(); done = false;
      body.innerHTML = "<div class='kq-prompt'>" + cur.prompt + "</div><div class='kq-opts' role='group' aria-label='Các lựa chọn'>" +
        cur.options.map(function (o, i) { return "<button type='button' class='kq-opt' data-i='" + i + "'>" + o + "</button>"; }).join("") +
        "</div><p class='kq-fb' role='status' aria-live='polite'></p>";
      $$(".kq-opt", body).forEach(function (b) { b.addEventListener("click", answer); });
      upd();
    }
    function answer(e) {
      if (done) return; done = true;
      var i = +e.currentTarget.getAttribute("data-i"), ok = i === cur.answer;
      n++; if (ok) { score++; streak++; } else streak = 0;
      $$(".kq-opt", body).forEach(function (b, k) { b.disabled = true; if (k === cur.answer) b.classList.add("ok"); else if (k === i) b.classList.add("bad"); });
      $(".kq-fb", body).innerHTML = (ok ? "<b>Đúng rồi!</b> " : "<b>Chưa đúng.</b> ") + (cur.explain || "") +
        " <button type='button' class='btn kq-next'>" + (total && n >= total ? "Xem kết quả" : "Câu tiếp") + "</button>";
      var nb = $(".kq-next", body); nb.addEventListener("click", next); nb.focus();
      upd();
    }
    function reset() { score = 0; n = 0; streak = 0; next(); }
    $(".kq-reset", host).addEventListener("click", reset);
    next();
  }

  /* --- phát âm thanh / nháy sáng theo lịch --- */
  var audio = { ctx: null, timers: [], stop: function () {
    this.timers.forEach(clearTimeout); this.timers = [];
    if (this.ctx) { try { this.ctx.close(); } catch (e) {} this.ctx = null; }
    if (this.onstop) { var f = this.onstop; this.onstop = null; f(); }
  } };
  function AC() { return window.AudioContext || window.webkitAudioContext; }
  /* events: [{t,d}] ; opts: {freq, flashEl, done} */
  function playEvents(tm, opts) {
    audio.stop();
    var Ctx = AC(), t0 = 0, ctx = null;
    if (Ctx && opts.sound !== false) {
      try {
        ctx = new Ctx(); audio.ctx = ctx; t0 = ctx.currentTime + 0.08;
        tm.events.forEach(function (e) {
          var o = ctx.createOscillator(), g = ctx.createGain();
          o.type = opts.type || "sine"; o.frequency.value = opts.freq || 620;
          g.gain.setValueAtTime(0, t0 + e.t);
          g.gain.linearRampToValueAtTime(0.35, t0 + e.t + 0.01);
          g.gain.setValueAtTime(0.35, t0 + e.t + e.d - 0.012);
          g.gain.linearRampToValueAtTime(0, t0 + e.t + e.d);
          o.connect(g); g.connect(ctx.destination); o.start(t0 + e.t); o.stop(t0 + e.t + e.d + 0.02);
        });
      } catch (err) { ctx = null; audio.ctx = null; }
    }
    var fl = opts.flashEl;
    if (fl) tm.events.forEach(function (e) {
      audio.timers.push(setTimeout(function () { fl.classList.add("on"); }, 80 + e.t * 1000));
      audio.timers.push(setTimeout(function () { fl.classList.remove("on"); }, 80 + (e.t + e.d) * 1000));
    });
    audio.onstop = function () { if (fl) fl.classList.remove("on"); if (opts.done) opts.done(); };
    audio.timers.push(setTimeout(function () { audio.stop(); }, 120 + tm.total * 1000));
  }

  var SECTIONS = [];
  function section(id, title, build) { SECTIONS.push({ id: id, title: title, build: build, built: false }); }

  /* ---------- 1. MORSE ---------- */
  section("morse", "Morse", function (p) {
    var letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789".split("");
    p.innerHTML =
      "<p class='kn-lead'>Mã Morse dùng hai tín hiệu: <b>chấm</b> (ngắn) và <b>gạch</b> (dài). Mỗi chữ cái là một dãy chấm gạch. Có thể gửi bằng đèn pin, còi, cờ hoặc gõ nhẹ lên bàn. Trong mật thư, các chữ cách nhau một khoảng trống, các từ cách nhau dấu <code>/</code>.</p>" +
      "<div class='kn-note'><b>Viết tiếng Việt có dấu theo kiểu Telex.</b> Morse chỉ có chữ Latinh nên: <code>AA=Â · AW=Ă · DD=Đ · EE=Ê · OO=Ô · OW=Ơ · UW=Ư</code>; dấu thanh viết <b>sau cùng của từ</b>: <code>S</code> sắc, <code>F</code> huyền, <code>R</code> hỏi, <code>X</code> ngã, <code>J</code> nặng. Ví dụ: <b>Việt</b> = VIEETJ, <b>Thánh Thể</b> = THANHS THEER. Mỗi đoàn có thể quy ước hơi khác, hãy thống nhất trước khi chơi.</div>" +
      "<h3>Bảng chữ cái Morse</h3><div class='mo-table'>" + letters.map(function (c) {
        return "<button type='button' class='mo-cell' data-c='" + c + "' aria-label='Chữ " + c + ": nghe thử'><b>" + c + "</b><span class='mo-dots'>" + morseDots(MORSE[c]) + "</span><span class='sr-only'>" + MORSE[c] + "</span></button>";
      }).join("") + "</div><p class='kn-hint'>Bấm vào một ô để nghe chữ đó.</p>" +
      "<div class='kn-cols'>" +
      "<div class='kn-card'><h3>Chữ → Morse</h3><label for='mo-in'>Gõ chữ (có dấu cũng được)</label><textarea id='mo-in' rows='3' maxlength='300'>Thiếu Nhi Thánh Thể</textarea>" +
      "<p class='kn-out-l'>Dạng Telex</p><div class='kn-out' id='mo-telex'></div><p class='kn-out-l'>Morse</p><div class='kn-out mono' id='mo-morse'></div>" +
      "<div class='kn-row'><label for='mo-wpm'>Tốc độ <output id='mo-wpmv'>10</output> từ/phút</label><input type='range' id='mo-wpm' min='4' max='25' value='10'></div>" +
      "<div class='kn-row'><label><input type='checkbox' id='mo-snd' checked> Âm thanh</label><label><input type='checkbox' id='mo-flash' checked> Nháy sáng</label></div>" +
      "<div class='kn-row'><button type='button' class='btn' id='mo-play'>Phát</button><button type='button' class='btn ghost' id='mo-stop'>Dừng</button><button type='button' class='btn ghost' id='mo-copy'>Chép Morse</button></div>" +
      "<div id='mo-lamp' class='kn-lamp' role='img' aria-label='Đèn nháy theo Morse'></div></div>" +
      "<div class='kn-card'><h3>Morse → chữ</h3><label for='mo-din'>Dán hoặc gõ Morse (dùng . và -, cách chữ bằng dấu cách, cách từ bằng /)</label><textarea id='mo-din' rows='3' class='mono'>- .... .. . .-.. / .... ..- --. -. ..--.. </textarea>" +
      "<p class='kn-out-l'>Chữ đọc được (Telex)</p><div class='kn-out' id='mo-dtelex'></div><p class='kn-out-l'>Chuyển sang tiếng Việt có dấu</p><div class='kn-out big' id='mo-dvn'></div>" +
      "<p class='kn-hint'>Gạch có thể gõ là - hoặc – ; chấm có thể là . hoặc •. Nhiều dấu cách liên tiếp được coi như một. Ô hiện <b>?</b> là dãy không có trong bảng.</p></div></div>" +
      "<h3>Luyện tập</h3><div class='kn-card'><div class='kn-row'><label><input type='radio' name='mo-qm' value='dec' checked> Cho Morse, chọn chữ</label><label><input type='radio' name='mo-qm' value='enc'> Cho chữ, chọn Morse</label><label><input type='checkbox' id='mo-qd'> Có cả chữ số</label></div><div id='mo-quiz'></div></div>";
    var $in = $("#mo-in", p), telex = $("#mo-telex", p), mout = $("#mo-morse", p), lamp = $("#mo-lamp", p);
    function enc() { var r = morseEncode($in.value); telex.textContent = r.telex || "–"; mout.textContent = r.morse || "–"; return r; }
    $in.addEventListener("input", enc); enc();
    var wpm = $("#mo-wpm", p); wpm.addEventListener("input", function () { $("#mo-wpmv", p).textContent = wpm.value; });
    function unit() { return 1.2 / +wpm.value; }
    $("#mo-play", p).addEventListener("click", function () {
      var r = enc(); if (!r.morse) return;
      var btn = $("#mo-play", p); btn.disabled = true;
      playEvents(morseTimings(r.morse, unit()), { sound: $("#mo-snd", p).checked, flashEl: $("#mo-flash", p).checked ? lamp : null, done: function () { btn.disabled = false; } });
    });
    $("#mo-stop", p).addEventListener("click", function () { audio.stop(); });
    $("#mo-copy", p).addEventListener("click", function () {
      var t = mout.textContent;
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { toast("Đã chép Morse"); }, function () { toast("Không chép được"); });
    });
    var din = $("#mo-din", p);
    function dec() { var r = morseDecode(din.value); $("#mo-dtelex", p).textContent = r.telex || "–"; $("#mo-dvn", p).textContent = r.vn || "–"; }
    din.addEventListener("input", dec); dec();
    $$(".mo-cell", p).forEach(function (b) {
      b.addEventListener("click", function () {
        var c = b.getAttribute("data-c"); playEvents(morseTimings(MORSE[c], unit()), { sound: true });
        $$(".mo-cell", p).forEach(function (x) { x.classList.remove("cur"); }); b.classList.add("cur");
      });
    });
    function gen() {
      var pool = letters.slice(0, $("#mo-qd", p).checked ? 36 : 26), mode = $("input[name=mo-qm]:checked", p).value;
      var ans = pick(pool), opts = [ans]; while (opts.length < 4) { var o = pick(pool); if (opts.indexOf(o) < 0) opts.push(o); }
      opts = shuffle(opts);
      if (mode === "dec") return { prompt: "Morse này là chữ nào?<div class='kq-big'>" + morseDots(MORSE[ans]) + "<span class='sr-only'>" + MORSE[ans] + "</span></div>", options: opts, answer: opts.indexOf(ans), explain: ans + " = " + MORSE[ans] };
      return { prompt: "Chữ <b class='kq-letter'>" + ans + "</b> viết bằng Morse thế nào?", options: opts.map(function (o) { return "<span class='mo-dots'>" + morseDots(MORSE[o]) + "</span><span class='sr-only'>" + MORSE[o] + "</span>"; }), answer: opts.indexOf(ans), explain: ans + " = " + MORSE[ans] };
    }
    var qh = $("#mo-quiz", p), startQ = function () { quiz(qh, gen); };
    $$("input[name=mo-qm], #mo-qd", p).forEach(function (i) { i.addEventListener("change", startQ); });
    startQ();
  });

  function toast(msg) {
    if (window.__TNTT && window.__TNTT.toast) { window.__TNTT.toast(msg); return; }
    var t = $("#kn-toast"); if (!t) { t = document.createElement("div"); t.id = "kn-toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show"); setTimeout(function () { t.classList.remove("show"); }, 1800);
  }

  /* ---------- 2. SEMAPHORE ---------- */
  section("semaphore", "Semaphore", function (p) {
    var L = Object.keys(SEMA).sort();
    p.innerHTML =
      "<p class='kn-lead'>Semaphore là cách “nói” bằng <b>hai lá cờ</b> cầm trên hai tay. Mỗi chữ cái ứng với một thế của hai cánh tay, mỗi cánh tay chỉ ở một trong 8 hướng cách nhau 45°. Dùng khi ở xa nhau, nhìn thấy nhưng không nghe được.</p>" +
      "<div class='kn-note'>Hình vẽ người ký hiệu nhìn từ phía trước (người xem đối diện). Chữ có dấu tiếng Việt viết theo Telex như ở phần Morse; mỗi chữ Latinh là một thế cờ. Các thế dưới đây theo bảng semaphore quốc tế; chữ số cần thêm ký hiệu “số”, ở đây chỉ dùng chữ cái.</div>" +
      "<div class='kn-cols'><div class='kn-card'><h3>Gõ chữ, xem thế cờ</h3><label for='sm-in'>Từ hoặc câu ngắn</label><input id='sm-in' type='text' value='Chúa yêu em' maxlength='40' autocomplete='off'>" +
      "<p class='kn-out-l'>Dạng Telex</p><div class='kn-out' id='sm-telex'></div>" +
      "<div class='kn-row'><label for='sm-spd'>Chậm / nhanh</label><input type='range' id='sm-spd' min='400' max='1800' step='100' value='1000'></div>" +
      "<div class='kn-row'><button type='button' class='btn' id='sm-play'>Phát từng chữ</button><button type='button' class='btn ghost' id='sm-stop'>Dừng</button></div>" +
      "<div class='sm-stage' aria-live='polite'><div id='sm-fig'></div><div id='sm-cap' class='sm-cap'>–</div></div></div>" +
      "<div class='kn-card'><h3>Cả câu theo từng chữ</h3><div id='sm-strip' class='sm-strip'></div></div></div>" +
      "<h3>Bảng Semaphore</h3><div class='sm-chart'>" + L.map(function (c) { return "<figure class='sm-ch'>" + semaSvg(c, 76) + "<figcaption>" + c + "</figcaption></figure>"; }).join("") + "</div>" +
      "<h3>Luyện tập</h3><div class='kn-card'><div id='sm-quiz'></div></div>";
    var inp = $("#sm-in", p), timer = null, seq = [];
    function chars() { return telexEncode(inp.value).replace(/[^A-Z ]/g, "").replace(/\s+/g, " ").trim(); }
    function render() {
      var s = chars(); $("#sm-telex", p).textContent = s || "–";
      $("#sm-strip", p).innerHTML = Array.from(s).map(function (c) { return c === " " ? "<span class='sm-sp' aria-hidden='true'></span>" : "<figure class='sm-ch'>" + semaSvg(c, 64) + "<figcaption>" + c + "</figcaption></figure>"; }).join("");
    }
    function show(c) { $("#sm-fig", p).innerHTML = semaSvg(c, 190); $("#sm-cap", p).textContent = c; }
    function stop() { clearTimeout(timer); timer = null; $("#sm-play", p).disabled = false; }
    $("#sm-stop", p).addEventListener("click", function () { stop(); $("#sm-cap", p).textContent = "–"; });
    $("#sm-play", p).addEventListener("click", function () {
      seq = Array.from(chars()); if (!seq.length) return;
      $("#sm-play", p).disabled = true; var i = 0, sp = +$("#sm-spd", p).value;
      (function step() {
        if (i >= seq.length) { stop(); return; }
        var c = seq[i++];
        if (c === " ") { $("#sm-fig", p).innerHTML = semaSvg("?", 190); $("#sm-cap", p).textContent = "(hết từ)"; } else show(c);
        timer = setTimeout(step, sp);
      })();
    });
    inp.addEventListener("input", function () { stop(); render(); }); render(); show("A");
    quiz($("#sm-quiz", p), function () {
      var ans = pick(L), o = [ans]; while (o.length < 4) { var x = pick(L); if (o.indexOf(x) < 0) o.push(x); }
      o = shuffle(o);
      return { prompt: "Người này đang ra hiệu chữ nào?<div class='kq-fig'>" + semaSvg(ans, 170) + "</div>", options: o, answer: o.indexOf(ans), explain: "Đó là chữ " + ans + "." };
    }, 10);
  });

  /* ---------- 3. MẬT THƯ ---------- */
  var CIPHERS = {
    caesar: { name: "Dời chữ (Caesar)", help: "Mỗi chữ cái được dời đi một số bước cố định trong bảng chữ cái. Ví dụ dời 3: A thành D, B thành E… Chữ có dấu được bỏ dấu trước khi dời. Muốn đọc, dời ngược lại.", shift: true,
      enc: function (t, o) { return caesar(t, o.k); }, dec: function (t, o) { return caesar(t, -o.k); } },
    reverse: { name: "Đọc ngược", help: "Viết ngược từ cuối về đầu. Có hai kiểu: đảo cả câu, hoặc chỉ đảo từng từ (từ nào vẫn đứng đúng chỗ của từ đó).", mode: true,
      enc: function (t, o) { return reverseText(t, o.mode); }, dec: function (t, o) { return reverseText(t, o.mode); } },
    num: { name: "Số thứ tự chữ cái", help: "Mỗi chữ được thay bằng số thứ tự trong bảng 29 chữ cái tiếng Việt: A=1, Ă=2, Â=3, B=4, C=5, D=6, Đ=7, E=8, Ê=9, G=10, H=11, I=12, K=13, L=14, M=15, N=16, O=17, Ô=18, Ơ=19, P=20, Q=21, R=22, S=23, T=24, U=25, Ư=26, V=27, X=28, Y=29. Chữ cách nhau dấu gạch, từ cách nhau dấu /. Dấu thanh bị bỏ, người đọc tự thêm.",
      enc: function (t) { return numEncode(t); }, dec: function (t) { return numDecode(t); } },
    poly: { name: "Toạ độ (hàng-cột)", help: "Xếp 29 chữ cái vào bảng 6 hàng, 5 cột. Mỗi chữ viết bằng hai số: số hàng rồi số cột. Ví dụ A là 11, Y là 64. Các cặp số cách nhau dấu cách, từ cách nhau dấu /. Dấu thanh bị bỏ.", grid: true,
      enc: function (t) { return polyEncode(t); }, dec: function (t) { return polyDecode(t); } },
    pig: { name: "Chuồng heo (pigpen)", help: "Mỗi chữ cái là hình của ô chứa nó trong hai bảng ô vuông (#) và hai bảng chữ X. Chấm trong ô nghĩa là chữ thuộc nhóm thứ hai. Chữ có dấu được bỏ dấu. Dùng bảng bên dưới để mã hoá và đọc.", pig: true,
      enc: function (t) { return stripAccents(t).toUpperCase().replace(/[^A-Z ]/g, "").replace(/\s+/g, " ").trim(); }, dec: null }
  };
  var PIG_WORDS = ["THIEU NHI", "THANH THE", "DOAN KET", "HUYNH TRUONG", "CHUA YEU EM", "HOC HOI", "BAC TRACH", "TAP HOP"];

  section("matthu", "Mật thư", function (p) {
    p.innerHTML =
      "<p class='kn-lead'>Mật thư là tin nhắn viết kín để đội bạn phải suy nghĩ mới đọc được. Trò chơi mật thư thường gặp trong trại, hành quân và đố vui. Dưới đây là năm kiểu hay dùng, kèm công cụ mã hoá và giải mã để các em luyện tập.</p>" +
      "<div class='kn-card'><h3>Công cụ mã hoá, giải mã</h3>" +
      "<label for='mt-m'>Kiểu mật thư</label><select id='mt-m'>" + Object.keys(CIPHERS).map(function (k) { return "<option value='" + k + "'>" + CIPHERS[k].name + "</option>"; }).join("") + "</select>" +
      "<p class='kn-hint' id='mt-help'></p>" +
      "<div class='kn-row' id='mt-opt'></div>" +
      "<label for='mt-in'>Nội dung</label><textarea id='mt-in' rows='3' maxlength='300'>Tập hợp ở sân nhà thờ</textarea>" +
      "<div class='kn-row'><button type='button' class='btn' id='mt-enc'>Mã hoá</button><button type='button' class='btn ghost' id='mt-dec'>Giải mã</button><button type='button' class='btn ghost' id='mt-all' hidden>Thử cả 25 khoá</button></div>" +
      "<p class='kn-out-l'>Kết quả</p><div class='kn-out' id='mt-out' aria-live='polite'>–</div></div>" +
      "<div id='mt-pigbox'></div>" +
      "<h3>Ba mật thư mẫu</h3><p class='kn-hint'>Tự giải trước, rồi mới bấm xem đáp án nhé.</p><div id='mt-samples' class='kn-cols three'></div>" +
      "<h3>Thử đọc chuồng heo</h3><div class='kn-card' id='mt-pigq'></div>";
    var sel = $("#mt-m", p), out = $("#mt-out", p), opt = $("#mt-opt", p), inp = $("#mt-in", p);
    function o() {
      var k = $("#mt-k", p), md = $("input[name=mt-md]:checked", p);
      return { k: k ? +k.value : 3, mode: md ? md.value : "all" };
    }
    function setup() {
      var c = CIPHERS[sel.value];
      $("#mt-help", p).textContent = c.help;
      opt.innerHTML = c.shift ? "<label for='mt-k'>Số bước dời</label><input type='number' id='mt-k' min='1' max='25' value='3' style='width:90px'>" :
        c.mode ? "<label><input type='radio' name='mt-md' value='all' checked> Đảo cả câu</label><label><input type='radio' name='mt-md' value='words'> Đảo từng từ</label>" : "";
      opt.hidden = !opt.innerHTML;
      $("#mt-all", p).hidden = !c.shift;
      $("#mt-dec", p).hidden = !!c.pig;
      $("#mt-enc", p).textContent = c.pig ? "Vẽ chuồng heo" : "Mã hoá";
      $("#mt-pigbox", p).innerHTML = c.pig ? pigChart() : "";
      out.textContent = "–";
    }
    function pigChart() {
      var L = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
      return "<h3>Bảng chuồng heo</h3><div class='pp-chart'>" + L.map(function (c) { return "<figure class='pp-ch'>" + pigpenGlyph(c, 40) + "<figcaption>" + c + "</figcaption></figure>"; }).join("") + "</div>";
    }
    sel.addEventListener("change", setup); setup();
    $("#mt-enc", p).addEventListener("click", function () {
      var c = CIPHERS[sel.value], r = c.enc(inp.value, o());
      if (c.pig) out.innerHTML = r ? "<div class='pp-row'>" + Array.from(r).map(function (ch) { return ch === " " ? "<span class='pp-sp'></span>" : pigpenGlyph(ch, 34); }).join("") + "</div>" : "–";
      else out.textContent = r || "–";
    });
    $("#mt-dec", p).addEventListener("click", function () { var c = CIPHERS[sel.value]; if (c.dec) out.textContent = c.dec(inp.value, o()) || "–"; });
    $("#mt-all", p).addEventListener("click", function () {
      var h = ""; for (var k = 1; k <= 25; k++) h += "<div><b>" + (k < 10 ? "0" : "") + k + "</b> " + esc(caesar(inp.value, -k)) + "</div>";
      out.innerHTML = h;
    });

    var SAMPLES = [
      { t: "Mật thư số 1 · Đọc ngược", plain: "Tập hợp ở sân nhà thờ", hint: "Gợi ý: hãy đọc từ chữ cuối cùng về chữ đầu tiên.", cipher: reverseText("Tập hợp ở sân nhà thờ", "all"), ans: function () { return "Tập hợp ở sân nhà thờ"; } },
      { t: "Mật thư số 2 · Dời chữ", plain: "Tim thu duoi goc cay", hint: "Gợi ý: mỗi chữ đã bị dời 2 bước về phía sau trong bảng chữ cái (A thành C).", cipher: caesar("Tim thu duoi goc cay", 2), ans: function () { return "TIM THU DUOI GOC CAY (tìm thư dưới gốc cây)"; } },
      { t: "Mật thư số 3 · Toạ độ", plain: "Gặp nhau ở cổng đền", hint: "Gợi ý: hai số là (hàng, cột) trong bảng 6 hàng, 5 cột của 29 chữ cái. Dấu thanh tự thêm vào.", cipher: polyEncode("Gặp nhau ở cổng đền"), ans: function () { return polyDecode(polyEncode("Gặp nhau ở cổng đền")) + " (gặp nhau ở cổng đền)"; } }
    ];
    var sh = "";
    SAMPLES.forEach(function (s, i) {
      sh += "<div class='kn-card mt-sample'><h3>" + s.t + "</h3><div class='kn-out mono'>" + esc(s.cipher) + "</div><p class='kn-hint'>" + s.hint + "</p>" +
        "<button type='button' class='btn ghost mt-show' aria-expanded='false' aria-controls='mt-a" + i + "'>Xem đáp án</button><p class='mt-ans' id='mt-a" + i + "' hidden><b>" + esc(s.ans()) + "</b></p></div>";
    });
    $("#mt-samples", p).innerHTML = sh;
    $$(".mt-show", p).forEach(function (b) {
      b.addEventListener("click", function () {
        var a = $("#" + b.getAttribute("aria-controls"), p), show = a.hidden;
        a.hidden = !show; b.setAttribute("aria-expanded", show); b.textContent = show ? "Ẩn đáp án" : "Xem đáp án";
      });
    });

    /* thử đọc chuồng heo */
    var pq = $("#mt-pigq", p), cur = "";
    function newPig() {
      var w; do { w = pick(PIG_WORDS); } while (w === cur); cur = w;
      pq.innerHTML = "<p>Hãy đọc mật thư chuồng heo này (không dấu), dùng bảng ở trên:</p><div class='pp-row'>" +
        Array.from(cur).map(function (ch) { return ch === " " ? "<span class='pp-sp'></span>" : pigpenGlyph(ch, 40); }).join("") + "</div>" +
        "<div class='kn-row'><label for='pq-in' class='sr-only'>Câu trả lời</label><input type='text' id='pq-in' placeholder='Gõ lời giải' autocomplete='off' style='max-width:260px'><button type='button' class='btn' id='pq-ok'>Kiểm tra</button><button type='button' class='btn ghost' id='pq-new'>Từ khác</button></div><p class='kq-fb' id='pq-fb' role='status'></p>";
      function check() {
        var v = stripAccents($("#pq-in", pq).value).toUpperCase().replace(/\s+/g, " ").trim();
        $("#pq-fb", pq).innerHTML = v === cur ? "<b>Đúng rồi!</b> Đó là “" + cur + "”." : "<b>Chưa đúng.</b> Thử lại nhé.";
      }
      $("#pq-ok", pq).addEventListener("click", check);
      $("#pq-in", pq).addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
      $("#pq-new", pq).addEventListener("click", newPig);
    }
    newPig();
  });

  /* ---------- 4. DẤU ĐI ĐƯỜNG ---------- */
  var SIGNS = [
    { id: "thang", name: "Đi thẳng", d: "<path d='M50 88V22'/><path d='M34 38L50 20L66 38'/>", txt: "Đường đi tiếp thẳng về phía mũi tên." },
    { id: "phai", name: "Rẽ phải", d: "<path d='M28 88V46H74'/><path d='M60 30L76 46L60 62'/>", txt: "Đến chỗ này thì rẽ sang tay phải." },
    { id: "trai", name: "Rẽ trái", d: "<path d='M72 88V46H26'/><path d='M40 30L24 46L40 62'/>", txt: "Đến chỗ này thì rẽ sang tay trái." },
    { id: "cam", name: "Không đi lối này", d: "<path d='M24 24L76 76M76 24L24 76'/>", txt: "Đường sai, đừng đi theo. Quay lại tìm lối khác." },
    { id: "thu", name: "Thư giấu gần đây", d: "<circle cx='50' cy='70' r='15'/><circle cx='50' cy='42' r='10'/><circle cx='20' cy='74' r='7'/><path d='M30 82H8M16 90L8 82L16 74' stroke-width='3'/>", txt: "Hòn đá nhỏ đặt trên hòn đá lớn: có thư giấu gần đây, nhìn về phía hòn đá nhỏ bên cạnh." },
    { id: "nguyhiem", name: "Nguy hiểm, cẩn thận", d: "<circle cx='20' cy='62' r='9'/><circle cx='50' cy='62' r='9'/><circle cx='80' cy='62' r='9'/><path d='M50 18V38M50 46V48' stroke-width='6'/>", txt: "Phía trước có chỗ nguy hiểm (dốc, vực, nước sâu). Đi chậm và cẩn thận." },
    { id: "nuoc", name: "Có nước gần đây", d: "<path d='M10 38q10-10 20 0t20 0t20 0t20 0'/><path d='M10 56q10-10 20 0t20 0t20 0t20 0'/><path d='M10 74q10-10 20 0t20 0t20 0t20 0'/>", txt: "Gần đây có nguồn nước (suối, giếng)." },
    { id: "ve", name: "Đã về, kết thúc", d: "<circle cx='50' cy='50' r='30'/><circle cx='50' cy='50' r='4' fill='currentColor'/>", txt: "Vòng tròn có chấm giữa: đã đến nơi hoặc đã về. Đoàn không đi tiếp nữa." }
  ];
  function signSvg(s, w) {
    return "<svg class='tr-svg' viewBox='0 0 100 100' width='" + (w || 96) + "' height='" + (w || 96) + "' role='img' aria-label='Dấu: " + esc(s.name) + "'><rect x='1' y='1' width='98' height='98' rx='6' class='tr-bg'/><g fill='none' stroke='currentColor' stroke-width='6' stroke-linecap='round' stroke-linejoin='round'>" + s.d + "</g></svg>";
  }
  section("dau", "Dấu đi đường", function (p) {
    p.innerHTML =
      "<p class='kn-lead'>Khi đi hành quân hoặc chơi trò đuổi dấu, đội đi trước để lại <b>dấu đi đường</b> cho đội sau theo. Dấu làm từ những thứ có sẵn: cành cây, đá, vạch đất, phấn, và không làm hại cây cối. Nhớ nguyên tắc: <b>đi đâu, để dấu đấy, rồi dọn dấu khi xong trò</b>.</p>" +
      "<div class='kn-note'>Các dấu dưới đây là bộ dấu thông dụng trong sinh hoạt Hướng đạo và TNTT. Mỗi đoàn có thể quy ước thêm hoặc khác đôi chút, hãy thống nhất với huynh trưởng trước khi chơi.</div>" +
      "<div class='tr-grid'>" + SIGNS.map(function (s) { return "<figure class='tr-card'>" + signSvg(s, 92) + "<figcaption><b>" + s.name + "</b><span>" + s.txt + "</span></figcaption></figure>"; }).join("") + "</div>" +
      "<h3>Trò chơi ghép dấu</h3><div class='kn-card'><div class='kn-row'><label><input type='radio' name='tr-m' value='a' checked> Thấy dấu, chọn nghĩa</label><label><input type='radio' name='tr-m' value='b'> Thấy nghĩa, chọn dấu</label></div><div id='tr-quiz'></div></div>";
    var qh = $("#tr-quiz", p);
    function gen() {
      var mode = $("input[name=tr-m]:checked", p).value, ans = pick(SIGNS), o = [ans];
      while (o.length < 4) { var x = pick(SIGNS); if (o.indexOf(x) < 0) o.push(x); }
      o = shuffle(o);
      if (mode === "a") return { prompt: "Dấu này nghĩa là gì?<div class='kq-fig'>" + signSvg(ans, 120) + "</div>", options: o.map(function (s) { return s.name; }), answer: o.indexOf(ans), explain: ans.txt };
      return { prompt: "Dấu nào nghĩa là <b>“" + ans.name + "”</b>?", options: o.map(function (s) { return signSvg(s, 84); }), answer: o.indexOf(ans), explain: ans.txt };
    }
    function start() { quiz(qh, gen, 10); }
    $$("input[name=tr-m]", p).forEach(function (r) { r.addEventListener("change", start); });
    start();
  });

  /* ---------- 5. CÒI VÀ HIỆU LỆNH ---------- */
  var WHISTLES = [
    { name: "Chú ý, im lặng", seq: "L", txt: "Một hồi dài: mọi người dừng việc, đứng yên, nhìn và nghe huynh trưởng." },
    { name: "Tập hợp", seq: "S L S L S L", txt: "Ngắn, dài xen kẽ: về chỗ tập trung ngay." },
    { name: "Các đội trưởng đến gặp", seq: "S S S L", txt: "Ba hồi ngắn rồi một hồi dài: các đội trưởng chạy đến chỗ huynh trưởng." },
    { name: "Giải tán, tản ra", seq: "L L L", txt: "Nhiều hồi dài chậm: kết thúc, các em tản ra theo hướng dẫn." },
    { name: "Báo động, nguy hiểm", seq: "S S S S S S S S", txt: "Nhiều hồi ngắn liên tiếp: có việc khẩn, dừng mọi thứ và chú ý." }
  ];
  function whistleTimings(seq) {
    var ev = [], t = 0;
    seq.split(" ").forEach(function (c) { var d = c === "L" ? 0.9 : 0.22; ev.push({ t: t, d: d }); t += d + (c === "L" ? 0.35 : 0.16); });
    return { events: ev, total: t };
  }
  KN.whistleTimings = whistleTimings;
  function stickFig(a, b, extra) {
    function arm(pp) { var q = pp * Math.PI / 4; return "<line x1='60' y1='52' x2='" + (60 - Math.sin(q) * 38).toFixed(1) + "' y2='" + (52 + Math.cos(q) * 38).toFixed(1) + "' class='sm-body'/>"; }
    return "<svg class='sm-svg' viewBox='0 0 120 130' width='96' height='104' role='img' aria-hidden='true'><line x1='60' y1='52' x2='60' y2='92' class='sm-body'/><line x1='60' y1='92' x2='48' y2='124' class='sm-body'/><line x1='60' y1='92' x2='72' y2='124' class='sm-body'/><circle cx='60' cy='32' r='13' class='sm-head'/>" + arm(a) + arm(b) + (extra || "") + "</svg>";
  }
  var HANDS = [
    { name: "Chú ý, im lặng", fig: function () { return stickFig(4, 0); }, txt: "Giơ một tay thẳng lên cao, bàn tay mở. Ai thấy trước thì giơ tay theo và im lặng." },
    { name: "Tập hợp lại", fig: function () { return stickFig(4, 0, "<path d='M42 6a18 8 0 1 1 36 0' fill='none' stroke='currentColor' stroke-width='3' stroke-linecap='round'/>"); }, txt: "Giơ tay lên cao rồi vẫy thành vòng tròn trên đầu: về gần huynh trưởng." },
    { name: "Tản ra, giãn cách", fig: function () { return stickFig(2, 6); }, txt: "Hai tay dang ngang vai: các em đứng giãn ra một sải tay." },
    { name: "Nghiêm", fig: function () { return stickFig(0, 0); }, txt: "Hai tay xuôi thẳng, đứng thẳng, nhìn về phía trước chờ lệnh." }
  ];
  function dotsSvg(pts, lead, extra) {
    var s = "<svg class='fm-svg' viewBox='0 0 120 100' role='img' aria-hidden='true'>" + (extra || "");
    pts.forEach(function (q) { s += "<circle cx='" + q[0].toFixed(1) + "' cy='" + q[1].toFixed(1) + "' r='5.2' class='fm-kid'/>"; });
    return s + "<path d='M" + lead[0] + " " + (lead[1] - 6.5) + "l6 11h-12z' class='fm-lead'/></svg>";
  }
  var FORMS = [
    { name: "Hàng dọc", cmd: "“Hàng dọc, tập hợp!”", txt: "Đứng nối nhau thành một hàng thẳng từ trước ra sau, người đầu hàng là đội trưởng. Dùng khi đi đường, di chuyển.", pts: function () { var a = []; for (var i = 0; i < 6; i++) a.push([60, 28 + i * 13]); return a; }, lead: [60, 10] },
    { name: "Hàng ngang", cmd: "“Hàng ngang, tập hợp!”", txt: "Đứng cạnh nhau thành một hàng ngang, quay mặt về huynh trưởng. Dùng khi điểm danh, nghe phổ biến.", pts: function () { var a = []; for (var i = 0; i < 7; i++) a.push([15 + i * 15, 56]); return a; }, lead: [60, 20] },
    { name: "Hàng đôi", cmd: "“Hàng đôi, tập hợp!”", txt: "Hai hàng dọc song song, mỗi hàng đứng cạnh một bạn. Gọn gàng khi vào nhà thờ hoặc đi diễu hành.", pts: function () { var a = []; for (var i = 0; i < 5; i++) { a.push([46, 30 + i * 14]); a.push([74, 30 + i * 14]); } return a; }, lead: [60, 10] },
    { name: "Vòng tròn", cmd: "“Vòng tròn, tập hợp!”", txt: "Mọi người đứng thành vòng, ai cũng nhìn thấy nhau. Dùng khi sinh hoạt, hát, chơi trò, cầu nguyện.", pts: function () { var a = []; for (var i = 0; i < 10; i++) { var t = i / 10 * Math.PI * 2; a.push([60 + 36 * Math.cos(t), 50 + 36 * Math.sin(t)]); } return a; }, lead: [60, 50] },
    { name: "Chữ U (móng ngựa)", cmd: "“Hình chữ U, tập hợp!”", txt: "Xếp thành hình móng ngựa, huynh trưởng đứng ở chỗ hở. Tiện khi hướng dẫn, ai cũng nhìn rõ.", pts: function () { var a = [], i; for (i = 0; i < 4; i++) { a.push([20, 14 + i * 13]); a.push([100, 14 + i * 13]); } for (i = 1; i < 5; i++) a.push([20 + i * 16, 62 + 14]); return a; }, lead: [60, 30] }
  ];
  section("coi", "Còi và hiệu lệnh", function (p) {
    p.innerHTML =
      "<p class='kn-lead'>Giữa sân rộng hay trên đường hành quân, tiếng nói rất khó nghe. Vì thế huynh trưởng dùng <b>tiếng còi</b> và <b>dấu tay</b> để ra lệnh. Thiếu nhi nghe và nhìn đúng thì cả đội đi nhịp nhàng.</p>" +
      "<div class='kn-note'>Quy ước dưới đây lấy theo cách dùng còi phổ biến trong Hướng đạo. Mỗi đoàn có thể dùng khác, nên hỏi huynh trưởng quy ước của đoàn mình. Chữ <b>S</b> là hồi ngắn, <b>L</b> là hồi dài.</div>" +
      "<h3>Tiếng còi</h3><div class='wh-list'>" + WHISTLES.map(function (w, i) {
        return "<div class='wh-item'><div><b>" + w.name + "</b><div class='mo-dots wh-dots' aria-label='" + w.seq.replace(/L/g, "dài").replace(/S/g, "ngắn") + "'>" + w.seq.split(" ").map(function (c) { return c === "L" ? "<i class='dh'></i>" : "<i class='dt'></i>"; }).join("") + "</div><p>" + w.txt + "</p></div><button type='button' class='btn' data-w='" + i + "' aria-label='Nghe còi: " + w.name + "'>Nghe</button></div>";
      }).join("") + "</div>" +
      "<h3>Dấu tay</h3><div class='tr-grid'>" + HANDS.map(function (h) { return "<figure class='tr-card'>" + h.fig() + "<figcaption><b>" + h.name + "</b><span>" + h.txt + "</span></figcaption></figure>"; }).join("") + "</div>" +
      "<h3>Đội hình</h3><p class='kn-hint'>Hình nhìn từ trên xuống: chấm đỏ tam giác là huynh trưởng, chấm tròn là các em.</p><div class='tr-grid'>" +
      FORMS.map(function (f) { return "<figure class='tr-card'>" + dotsSvg(f.pts(), f.lead) + "<figcaption><b>" + f.name + "</b><span>Khẩu lệnh: " + f.cmd + "</span><span>" + f.txt + "</span></figcaption></figure>"; }).join("") + "</div>" +
      "<h3>Đố nhanh: nghe còi đoán lệnh</h3><div class='kn-card'><p class='kn-hint'>Bấm “Nghe” rồi chọn lệnh đúng.</p><div id='wh-quiz'></div></div>";
    $$(".wh-item .btn", p).forEach(function (b) {
      b.addEventListener("click", function () { playEvents(whistleTimings(WHISTLES[+b.getAttribute("data-w")].seq), { freq: 2700, type: "triangle" }); });
    });
    var curW = null;
    quiz($("#wh-quiz", p), function () {
      curW = pick(WHISTLES);
      var o = [curW]; while (o.length < 4) { var x = pick(WHISTLES); if (o.indexOf(x) < 0) o.push(x); }
      o = shuffle(o);
      var w = curW;
      setTimeout(function () { var b = $(".wh-play", p); if (b) b.onclick = function () { playEvents(whistleTimings(w.seq), { freq: 2700, type: "triangle" }); }; }, 0);
      return { prompt: "<button type='button' class='btn wh-play'>Nghe còi</button> Còi này ra lệnh gì?", options: o.map(function (s) { return s.name; }), answer: o.indexOf(w), explain: w.txt };
    }, 8);
  });

  /* ---------- 6. NÚT DÂY ---------- */
  function rope(d, cls) { return "<path d='" + d + "' class='kt-o'/><path d='" + d + "' class='kt-r " + (cls || "a") + "'/>"; }
  function ropeOver(d, cls) { return rope(d, cls); }
  var KNOTS = [
    { name: "Nút dẹt", use: "Nối hai đầu dây cùng cỡ; buộc băng cứu thương; buộc gói đồ. Không dùng cho việc chịu lực lớn.",
      steps: ["Cầm mỗi tay một đầu dây. Đặt đầu bên phải đè lên đầu bên trái, luồn qua và kéo nhẹ cho thành một nút đơn.", "Bây giờ đầu nào đang ở bên trái thì đè lên đầu bên phải, rồi luồn qua.", "Kéo cả bốn đầu cho chặt. Nút đúng sẽ nằm phẳng, hai đầu của mỗi sợi dây nằm cùng một phía.", "Nếu hai đầu của một sợi chạy chéo sang hai phía thì nút bị sai (nút ngu), dễ tuột. Gỡ ra làm lại."],
      svg: function () { return rope("M8 34H72Q86 34 86 46Q86 58 72 58H8", "a") + rope("M112 40H50Q36 40 36 46Q36 52 50 52H112", "b") + rope("M78 40H96", "b") + rope("M86 46Q86 58 72 58", "a"); } },
    { name: "Nút ghế đơn", use: "Làm một vòng cố định không bị trượt hay siết lại: buộc dây vào cây, cứu người rơi xuống nước, buộc thuyền.",
      steps: ["Làm một vòng nhỏ ở khoảng giữa dây, đầu dây nằm trên (gọi là “cái hang”).", "Đưa đầu dây từ dưới lên qua cái hang (“con thỏ chui lên khỏi hang”).", "Vòng đầu dây ra phía sau phần dây chính (“đi quanh cái cây”).", "Cho đầu dây chui trở lại xuống hang. Giữ đầu dây ở trong vòng lớn, kéo chặt phần dây chính và vòng."],
      svg: function () { return rope("M64 88V52", "a") + rope("M64 52C64 28 22 18 22 48C22 76 58 74 64 58", "a") + rope("M64 58C80 50 84 30 70 28C54 26 54 46 64 52", "b").replace("class='kt-r b'", "class='kt-r b'"); } },
    { name: "Nút thợ dệt", use: "Nối hai sợi dây khác cỡ hoặc khác chất liệu; buộc dây vào một vòng. Chắc hơn nút dẹt khi hai dây khác nhau.",
      steps: ["Gập đầu sợi dây to thành chữ U (một vòng hở).", "Đưa đầu sợi dây nhỏ từ dưới lên, luồn qua chữ U.", "Vòng đầu dây nhỏ ra sau cả hai chân của chữ U.", "Luồn đầu dây nhỏ xuống dưới chính nó, rồi kéo chặt. Hai đầu dây nên nằm cùng một phía."],
      svg: function () { return rope("M8 30H56Q72 30 72 46Q72 62 56 62H8", "a") + rope("M112 74H48C26 74 28 28 52 30C72 32 78 50 60 52H46", "b") ; } },
    { name: "Nút số 8", use: "Làm nút chặn ở đầu dây để dây không tuột khỏi lỗ, ròng rọc; nền tảng của nhiều nút leo núi.",
      steps: ["Tạo một vòng, để đầu dây bắt chéo lên trên phần dây chính.", "Vòng đầu dây ra phía sau phần dây chính.", "Đưa đầu dây xuống luồn qua vòng đã tạo ở bước 1.", "Kéo chặt. Nút trông như con số 8 và dễ tháo sau khi dùng."],
      svg: function () { var d = "", i, t, x, y, den; for (i = 0; i <= 60; i++) { t = i / 60 * Math.PI * 2; den = 1 + Math.sin(t) * Math.sin(t); x = 60 + 38 * Math.cos(t) / den; y = 44 + 36 * Math.sin(t) * Math.cos(t) / den; d += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1); }
        var half = ""; for (i = 12; i <= 18; i++) { t = i / 60 * Math.PI * 2; den = 1 + Math.sin(t) * Math.sin(t); half += (i > 12 ? "L" : "M") + (60 + 38 * Math.cos(t) / den).toFixed(1) + " " + (44 + 36 * Math.sin(t) * Math.cos(t) / den).toFixed(1); }
        return rope(d, "a") + rope("M22 44L8 80", "a") + rope("M98 44L112 8", "a") + rope(half, "a"); } },
    { name: "Nút thòng lọng", use: "Tạo vòng tự siết khi kéo, để kéo hoặc xách đồ vật (bó củi, thùng). Không bao giờ choàng vào cổ người hay vật nuôi.",
      steps: ["Thắt một nút thắt đơn (nút một vòng) gần đầu dây.", "Luồn phần dây chính qua nút thắt đó để tạo thành vòng.", "Đặt vòng quanh vật cần kéo.", "Kéo phần dây chính, vòng sẽ siết lại. Nới nút để tháo ra."],
      svg: function () { return rope("M60 4V30", "a") + "<circle cx='60' cy='60' r='24' class='kt-o' fill='none'/><circle cx='60' cy='60' r='24' class='kt-r a' fill='none'/>" + "<circle cx='60' cy='32' r='8' class='kt-knot'/>"; } },
    { name: "Nút chạy", use: "Giữ dây lều hay dây căng: trượt được để chỉnh độ căng, siết lại thì giữ chắc.",
      steps: ["Vòng dây quanh cọc hoặc cây, đầu dây quay lại ôm phần dây chính.", "Quấn đầu dây quanh phần dây chính hai vòng, nằm phía trong, về phía cọc.", "Quấn thêm một vòng phía ngoài hai vòng trước rồi luồn đầu dây qua.", "Kéo chặt. Muốn chỉnh căng thì trượt nút dọc theo dây, nới tay thì nút sẽ giữ."],
      svg: function () { return "<circle cx='100' cy='46' r='13' class='kt-peg'/>" + rope("M8 46H86", "a") + rope("M86 46C70 46 60 34 60 34", "b") + rope("M44 38Q50 46 44 54", "b") + rope("M54 38Q60 46 54 54", "b") + rope("M64 38Q70 46 64 54", "b"); } },
    { name: "Nút buộc cọc", use: "Buộc dây vào cọc, cột, thân cây; bắt đầu và kết thúc các kiểu buộc giàn (buộc chéo, buộc vuông).",
      steps: ["Quấn dây một vòng quanh cọc, để dây bắt chéo lên phần đầu dây.", "Quấn tiếp vòng thứ hai quanh cọc theo cùng chiều, song song vòng thứ nhất.", "Luồn đầu dây xuống dưới vòng thứ hai (ngay chỗ hai vòng gặp nhau).", "Kéo chặt cả hai đầu. Hai vòng nằm song song phía trước, đầu dây ra cùng một phía."],
      svg: function () { return "<rect x='44' y='4' width='32' height='84' rx='4' class='kt-peg'/>" + rope("M6 14L44 22", "a") + rope("M44 22L76 38", "a") + rope("M44 46L76 62", "a") + rope("M76 38L112 26", "a").replace("kt-r a", "kt-r a") + rope("M76 62L44 76L8 80", "b"); } }
  ];
  section("nut", "Nút dây", function (p) {
    p.innerHTML =
      "<p class='kn-lead'>Biết thắt nút đúng giúp dựng lều, buộc giàn, cứu hộ và gọn gàng khi đi trại. Mỗi nút có một việc riêng. Hãy lấy một sợi dây (hoặc dây giày) và thắt theo từng bước.</p>" +
      "<div class='kn-note'>Hình vẽ là sơ đồ đơn giản của nút đã thắt xong, giúp nhận ra dáng nút. Các bước bên cạnh mới là phần chỉ cách làm. Tên nút có thể khác nhau chút ít giữa các đoàn.</div>" +
      "<div class='kt-list'>" + KNOTS.map(function (k, i) {
        return "<article class='kn-card kt-card'><div class='kt-fig'><svg viewBox='0 0 120 92' role='img' aria-label='Sơ đồ " + k.name + "'>" + k.svg() + "</svg></div><div class='kt-body'><h3>" + (i + 1) + ". " + k.name + "</h3><p><b>Dùng để:</b> " + k.use + "</p><ol>" + k.steps.map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ol></div></article>";
      }).join("") + "</div>";
  });

  /* ---------- 7. ĐỐ VUI GIÁO LÝ ---------- */
  var GL = [
    ["Thiên Chúa là mấy ngôi?", ["Ba ngôi: Cha, Con và Thánh Thần", "Một ngôi", "Hai ngôi", "Bốn ngôi"], "Chúng ta tin một Thiên Chúa duy nhất trong Ba Ngôi: Cha, Con và Thánh Thần."],
    ["Chúa Giêsu sinh ra tại thành nào?", ["Bêlem", "Nadarét", "Giêrusalem", "Cana"], "Chúa sinh ra tại Bêlem. Người lớn lên ở Nadarét."],
    ["Mẹ của Chúa Giêsu tên là gì?", ["Maria", "Elisabét", "Mácta", "Anna"], "Đức Maria là Mẹ Chúa Giêsu và cũng là Mẹ của chúng ta."],
    ["Ai là người cha nuôi của Chúa Giêsu?", ["Thánh Giuse", "Thánh Phêrô", "Thánh Gioan", "Thánh Phaolô"], "Thánh Giuse là bạn trăm năm của Đức Maria và là người cha nuôi của Chúa Giêsu."],
    ["Hội Thánh Công giáo có mấy Bí tích?", ["7", "5", "10", "12"], "Bảy Bí tích: Rửa tội, Thêm sức, Thánh Thể, Hòa giải, Xức dầu bệnh nhân, Truyền chức thánh, Hôn phối."],
    ["Bí tích nào làm ta trở thành con Thiên Chúa và thành viên của Hội Thánh?", ["Rửa tội", "Hôn phối", "Xức dầu bệnh nhân", "Truyền chức thánh"], "Nhờ bí tích Rửa tội, chúng ta được sinh ra trong đời sống mới."],
    ["Trong Thánh Lễ, bánh và rượu trở nên gì?", ["Mình và Máu Thánh Chúa Giêsu", "Bánh và rượu bình thường", "Nước thánh", "Dầu thánh"], "Khi linh mục đọc lời truyền phép, bánh và rượu trở nên Mình và Máu Chúa Kitô."],
    ["Ai đã nhận Mười Điều Răn từ Thiên Chúa trên núi Sinai?", ["Môsê", "Áp-ra-ham", "Đa-vít", "Giosuê"], "Thiên Chúa trao Mười Điều Răn cho ông Môsê trên núi Sinai."],
    ["Sau cơn nước lụt thời ông Nôê, Thiên Chúa đặt gì trên trời làm dấu giao ước?", ["Cầu vồng", "Ngôi sao", "Mặt trăng", "Đám mây lửa"], "Cầu vồng là dấu Thiên Chúa hứa sẽ không bao giờ hủy diệt mặt đất bằng nước lụt nữa."],
    ["Ngôn sứ nào đã bị cá lớn nuốt vào bụng?", ["Giôna", "Êlia", "Isaia", "Đanien"], "Ông Giôna ở trong bụng cá ba ngày ba đêm rồi được cứu."],
    ["Cậu bé Đavít đã đánh ngã người khổng lồ Gôliát bằng gì?", ["Một hòn đá ném từ dây ná", "Một thanh gươm", "Một cây giáo", "Một cây cung"], "Đavít dùng dây ná và một hòn đá, tin tưởng vào sự giúp đỡ của Chúa."],
    ["Chúa Giêsu chọn bao nhiêu Tông đồ?", ["12", "7", "10", "40"], "Mười hai Tông đồ, trong đó có Phêrô, Anrê, Giacôbê và Gioan."],
    ["Ai đã dạy chúng ta kinh Lạy Cha?", ["Chúa Giêsu", "Thánh Phêrô", "Đức Maria", "Ông Môsê"], "Các môn đệ xin Chúa dạy cầu nguyện, và Người dạy kinh Lạy Cha."],
    ["Chúa nhật Phục Sinh mừng biến cố nào?", ["Chúa Giêsu sống lại", "Chúa Giêsu giáng sinh", "Chúa Giêsu lên trời", "Chúa Thánh Thần hiện xuống"], "Chúa Giêsu đã chiến thắng sự chết và sống lại vào ngày thứ nhất trong tuần."],
    ["Khi lễ Hiện Xuống, Chúa Thánh Thần ngự xuống trên các Tông đồ dưới hình ảnh nào?", ["Những lưỡi lửa", "Một con chim bồ câu trắng", "Một ngôi sao", "Một cơn mưa"], "Sách Công vụ Tông đồ kể về những hình lưỡi như lửa đậu trên mỗi người."],
    ["Mùa Vọng là thời gian chuẩn bị mừng lễ nào?", ["Lễ Giáng Sinh", "Lễ Phục Sinh", "Lễ Hiện Xuống", "Lễ Các Thánh"], "Mùa Vọng nhắc ta chờ đón Chúa Giêsu đến."],
    ["Mùa Chay bắt đầu bằng ngày nào?", ["Thứ Tư Lễ Tro", "Chúa nhật Phục Sinh", "Lễ Giáng Sinh", "Thứ Sáu Tuần Thánh"], "Ngày Thứ Tư Lễ Tro mở đầu bốn mươi ngày Mùa Chay."],
    ["Điều răn trọng nhất mà Chúa Giêsu nói là gì?", ["Mến Chúa hết lòng và yêu người như chính mình", "Giữ ngày Sabát", "Dâng của lễ thật nhiều", "Đọc kinh thật dài"], "Mến Chúa và yêu người là tóm tắt cả lề luật và các ngôn sứ."],
    ["Ai được Chúa Giêsu chọn làm người đứng đầu các Tông đồ?", ["Phêrô", "Giuđa", "Tôma", "Philípphê"], "Chúa nói với Simon: “Anh là Phêrô, trên tảng đá này Thầy sẽ xây Hội Thánh của Thầy.”"],
    ["Theo sách Sáng Thế, Thiên Chúa dựng nên trời đất trong mấy ngày rồi nghỉ ngày thứ mấy?", ["Sáu ngày, nghỉ ngày thứ bảy", "Ba ngày, nghỉ ngày thứ tư", "Bảy ngày, không nghỉ", "Mười ngày, nghỉ ngày thứ mười một"], "Sách Sáng Thế kể sáu ngày tạo dựng và ngày thứ bảy là ngày nghỉ."],
    ["Phép lạ đầu tiên của Chúa Giêsu xảy ra ở đâu?", ["Tiệc cưới Cana", "Biển hồ Galilê", "Đền thờ Giêrusalem", "Bêtania"], "Tại Cana, Chúa biến nước thành rượu theo lời Đức Maria thưa."],
    ["Chúa Giêsu làm cho khoảng năm ngàn người ăn no với bao nhiêu bánh và cá?", ["5 chiếc bánh và 2 con cá", "12 chiếc bánh và 5 con cá", "2 chiếc bánh và 5 con cá", "7 chiếc bánh và 7 con cá"], "Một em bé dâng năm chiếc bánh và hai con cá, Chúa chúc phúc và bẻ ra cho mọi người."],
    ["Thiên thần nào đã báo tin cho Đức Maria sẽ làm Mẹ Đấng Cứu Thế?", ["Thiên thần Gabrien", "Thiên thần Mikael", "Thiên thần Raphael", "Thiên thần Luxiphe"], "Thiên thần Gabrien chào: “Mừng vui lên, hỡi Đấng đầy ân sủng.”"],
    ["Sách Thánh gồm hai phần lớn nào?", ["Cựu Ước và Tân Ước", "Tin Mừng và Thư", "Luật và Thánh vịnh", "Sáng Thế và Khải Huyền"], "Cựu Ước kể trước khi Chúa Giêsu đến, Tân Ước kể về Chúa Giêsu và Hội Thánh."],
    ["Có mấy sách Tin Mừng trong Tân Ước?", ["Bốn", "Hai", "Ba", "Mười hai"], "Bốn sách Tin Mừng: Mátthêu, Máccô, Luca và Gioan."],
    ["Chúa Giêsu chịu chết trên thập giá vào ngày nào trong Tuần Thánh?", ["Thứ Sáu", "Thứ Hai", "Thứ Tư", "Chúa nhật"], "Giáo hội kính nhớ cuộc Khổ Nạn và cái chết của Chúa vào Thứ Sáu Tuần Thánh."],
    ["Ông Giakêu leo lên cây nào để nhìn thấy Chúa Giêsu?", ["Cây sung", "Cây dừa", "Cây ô-liu", "Cây tuyết tùng"], "Ông Giakêu thấp bé nên leo lên cây sung, rồi được Chúa đến nhà."],
    ["Vua Salômôn xin Chúa ban cho điều gì?", ["Lòng khôn ngoan", "Của cải nhiều", "Sống lâu", "Chiến thắng kẻ thù"], "Chúa hài lòng vì Salômôn xin sự khôn ngoan để phục vụ dân."],
    ["Thánh Lễ có hai phần chính nào?", ["Phụng vụ Lời Chúa và Phụng vụ Thánh Thể", "Phần mở đầu và phần bế mạc", "Phần hát và phần đọc", "Phần xưng tội và phần rước lễ"], "Chúng ta lắng nghe Lời Chúa rồi cử hành và rước Mình Máu Thánh Chúa."]
  ];
  var glQueue = [];
  section("giaoly", "Đố vui Giáo lý", function (p) {
    p.innerHTML = "<p class='kn-lead'>Đố vui về đức tin và các câu chuyện Kinh Thánh. Mỗi lượt gồm 10 câu rút ngẫu nhiên từ " + GL.length + " câu. Đọc lời giải thích sau mỗi câu để nhớ lâu hơn.</p><div class='kn-card'><div id='gl-quiz'></div></div>";
    quiz($("#gl-quiz", p), function () {
      if (!glQueue.length) glQueue = shuffle(GL);
      var q = glQueue.pop(), o = shuffle(q[1]);
      return { prompt: esc(q[0]), options: o.map(esc), answer: o.indexOf(q[1][0]), explain: esc(q[2]) };
    }, 10);
  });

  /* Mục 81, 83, 84: Thẻ lật 3D Dấu đi đường / Giáo lý, Thử thách 60s & Thẻ Chứng Nhận PNG */
  section("thuthach", "Thẻ lật & Thử thách 60s", function (p) {
    var cards = [
      ["Dấu đi đường: Mũi tên thẳng", "Tiếp tục đi thẳng theo hướng mũi tên chỉ."],
      ["Dấu đi đường: Vòng tròn có chấm giữa", "Đã về đến đích / Đã hoàn thành chặng đường."],
      ["Dấu đi đường: Chữ X gạch chéo", "Đường cấm / Không đi lối này."],
      ["Morse: · · ·  — — —  · · ·", "Tín hiệu cấp cứu quốc tế SOS."],
      ["Khẩu hiệu Thiếu Nhi Thánh Thể", "Cầu nguyện – Rước Lễ – Hy sinh – Làm việc tông đồ."],
      ["Bổn mạng Phong trào TNTT", "Chúa Giêsu Kitô, Vua Vũ Trụ."],
      ["Bổn mạng Xứ đoàn Bác Trạch", "Cha Thánh Giuse Đặng Đình Viên (lễ 21/8)."],
      ["Nút dẹt (Square Knot)", "Dùng để nối hai đầu dây có tiết diện bằng nhau, dễ tháo."]
    ];
    var best = 0; try { best = +(localStorage.getItem("kn_best60") || 0); } catch (e) {}
    p.innerHTML =
      "<p class='kn-lead'>Bấm vào từng thẻ để xoay lật 3D ôn nhanh kiến thức, hoặc thử sức <strong>Thử thách 60 giây</strong> để nhận <strong>Thẻ Chứng Nhận Kỹ Năng</strong> tải về máy!</p>" +
      "<div class='kn-card'><h3>Thẻ ghi nhớ lật 3D (chạm để lật)</h3><div class='kn-flash-grid'>" +
      cards.map(function (c) {
        return "<button type='button' class='kn-fc' aria-pressed='false'><span class='kn-fc-in'><span class='kn-fc-f'><b>" + esc(c[0]) + "</b><small>Bấm để xem đáp án ↻</small></span><span class='kn-fc-b'>" + esc(c[1]) + "</span></span></button>";
      }).join("") + "</div></div>" +
      "<div class='kn-card' style='margin-top:18px'><h3>Thử thách 60 giây · Kỷ lục: <b id='kn-best'>" + best + "</b> điểm</h3>" +
      "<div id='kn-60-box'><p>Trả lời nhanh thật nhiều câu hỏi Giáo lý trong 60 giây. Đạt từ 5 câu đúng trở lên sẽ mở khóa <strong>Thẻ Chứng Nhận Kỹ Năng</strong>!</p>" +
      "<div style='display:flex;gap:8px;flex-wrap:wrap;align-items:center'><input id='kn-cert-name' type='text' placeholder='Tên đoàn sinh in trên thẻ (vd: Giuse Minh)' style='padding:9px 12px;border:1px solid var(--rule);background:var(--paper);color:var(--ink);min-width:240px'>" +
      "<button type='button' class='btn' id='kn-60-start'>Bắt đầu 60 giây</button></div></div></div>";
    $$(".kn-fc", p).forEach(function (fc) {
      fc.addEventListener("click", function () {
        var on = fc.classList.toggle("flipped");
        fc.setAttribute("aria-pressed", on ? "true" : "false");
      });
    });
    var box = $("#kn-60-box", p);
    function downloadCert(name, score) {
      var cv = document.createElement("canvas"); cv.width = 1000; cv.height = 640;
      var ctx = cv.getContext("2d");
      ctx.fillStyle = "#fbf8f3"; ctx.fillRect(0, 0, 1000, 640);
      ctx.strokeStyle = "#c9972b"; ctx.lineWidth = 8; ctx.strokeRect(24, 24, 952, 592);
      ctx.strokeStyle = "#c8161d"; ctx.lineWidth = 2; ctx.strokeRect(38, 38, 924, 564);
      var cols = ["#f19bb2", "#79b832", "#2b3990", "#e6b800", "#5a2d17"];
      for (var i = 0; i < 5; i++) { ctx.fillStyle = cols[i]; ctx.fillRect(38 + i * 184.8, 38, 184.8, 12); }
      ctx.textAlign = "center";
      ctx.fillStyle = "#8e0e13"; ctx.font = "700 22px 'Be Vietnam Pro', sans-serif";
      ctx.fillText("XỨ ĐOÀN TNTT GIUSE ĐẶNG ĐÌNH VIÊN · ĐỀN THÁNH BÁC TRẠCH", 500, 118);
      ctx.fillStyle = "#1f1b17"; ctx.font = "700 46px Georgia, serif";
      ctx.fillText("CHỨNG NHẬN KỸ NĂNG TNTT", 500, 195);
      ctx.fillStyle = "#514940"; ctx.font = "italic 24px Georgia, serif";
      ctx.fillText("Chúc mừng đoàn sinh", 500, 255);
      ctx.fillStyle = "#c8161d"; ctx.font = "700 44px Georgia, serif";
      ctx.fillText(name || "Đoàn sinh Xứ đoàn Bác Trạch", 500, 326);
      ctx.fillStyle = "#1f1b17"; ctx.font = "600 26px 'Be Vietnam Pro', sans-serif";
      ctx.fillText("Đã hoàn thành Thử thách 60 giây với số điểm: " + score + " câu đúng", 500, 405);
      ctx.fillStyle = "#6c6359"; ctx.font = "500 20px 'Be Vietnam Pro', sans-serif";
      var d = new Date();
      ctx.fillText("Ngày " + d.getDate() + "/" + (d.getMonth() + 1) + "/" + d.getFullYear() + " · tnttbactrach.github.io", 500, 520);
      var a = document.createElement("a");
      a.download = "chung-nhan-ky-nang-tntt.png";
      a.href = cv.toDataURL("image/png");
      a.click();
    }
    $("#kn-60-start", p).addEventListener("click", function () {
      var childName = ($("#kn-cert-name", p).value || "").trim() || "Đoàn sinh Bác Trạch";
      var left = 60, score = 0, streak = 0, pool = shuffle(GL.slice()), timer = null;
      function nextQ() {
        if (!pool.length) pool = shuffle(GL.slice());
        var q = pool.pop(), opts = shuffle(q[1].slice()), ans = opts.indexOf(q[1][0]);
        box.innerHTML =
          "<div class='kn-60-bar'><span>⏱ Còn <b id='kn-60-t'>" + left + "</b>s</span><span>Điểm: <b>" + score + "</b></span><span>Chuỗi đúng: <b>🔥 " + streak + "</b></span></div>" +
          "<p style='font:700 18px/1.4 var(--serif);margin:12px 0'>" + esc(q[0]) + "</p>" +
          "<div class='kn-60-opts'>" + opts.map(function (o, i) { return "<button type='button' class='btn ghost' data-i='" + i + "'>" + esc(o) + "</button>"; }).join("") + "</div>";
        $$(".kn-60-opts button", box).forEach(function (b) {
          b.addEventListener("click", function () {
            if (+b.getAttribute("data-i") === ans) { score++; streak++; } else { streak = 0; }
            nextQ();
          });
        });
      }
      function finish() {
        clearInterval(timer);
        if (score > best) { best = score; try { localStorage.setItem("kn_best60", String(best)); } catch (e) {} var be = $("#kn-best", p); if (be) be.textContent = best; }
        box.innerHTML =
          "<p style='font:700 22px/1.3 var(--serif);color:var(--red)'>Hết giờ! Bạn đạt " + score + " điểm!</p>" +
          "<p>Đoàn sinh: <strong>" + esc(childName) + "</strong> · Kỷ lục cá nhân: <strong>" + best + "</strong></p>" +
          "<div style='display:flex;gap:10px;flex-wrap:wrap;margin-top:14px'>" +
          "<button type='button' class='btn' id='kn-dl-cert'>↓ Tải Thẻ Chứng Nhận (PNG)</button>" +
          "<button type='button' class='btn ghost' id='kn-60-again'>Chơi lại 60s</button></div>";
        $("#kn-dl-cert", box).addEventListener("click", function () { downloadCert(childName, score); if (window.__TNTT) window.__TNTT.toast("Đã tải Thẻ Chứng Nhận!"); });
        $("#kn-60-again", box).addEventListener("click", function () { location.reload(); });
      }
      nextQ();
      timer = setInterval(function () {
        left--;
        var te = $("#kn-60-t", box); if (te) te.textContent = left;
        if (left <= 0) finish();
      }, 1000);
    });
  });

  /*@@MORE@@*/

  /* ---------- Khung tab ---------- */
  function boot() {
    var nav = "<div class='kn-tabs' role='tablist' aria-label='Các kỹ năng'>" + SECTIONS.map(function (s) {
      return "<button type='button' role='tab' class='kn-tab' id='tab-" + s.id + "' aria-controls='kn-" + s.id + "' aria-selected='false' tabindex='-1' data-id='" + s.id + "'>" + esc(s.title) + "</button>";
    }).join("") + "</div>";
    root.innerHTML = nav + SECTIONS.map(function (s) {
      return "<section class='kn-panel' role='tabpanel' id='kn-" + s.id + "' aria-labelledby='tab-" + s.id + "' hidden tabindex='0'></section>";
    }).join("");
    var tabs = $$(".kn-tab", root);
    function open(id, focus, noHash) {
      var s = SECTIONS.filter(function (x) { return x.id === id; })[0] || SECTIONS[0];
      audio.stop();
      tabs.forEach(function (t) { var on = t.getAttribute("data-id") === s.id; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
      $$(".kn-panel", root).forEach(function (pn) { pn.hidden = pn.id !== "kn-" + s.id; });
      if (!s.built) { s.built = true; try { s.build($("#kn-" + s.id, root)); } catch (e) { if (window.console) console.error(e); } }
      if (!noHash && history.replaceState) { try { history.replaceState(null, "", "#" + s.id); } catch (e) {} }
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { open(t.getAttribute("data-id")); });
      t.addEventListener("keydown", function (e) {
        var k = e.key, j = -1;
        if (k === "ArrowRight") j = (i + 1) % tabs.length; else if (k === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
        else if (k === "Home") j = 0; else if (k === "End") j = tabs.length - 1;
        if (j >= 0) { e.preventDefault(); open(tabs[j].getAttribute("data-id"), true); }
      });
    });
    function fromHash() { var h = location.hash.replace("#", ""); open(h, false, true); }
    window.addEventListener("hashchange", fromHash);
    fromHash();
  }
  boot();
})();

