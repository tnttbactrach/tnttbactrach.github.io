// ============================================================================
//  GIAO DIỆN — HUD, các màn hình, và mini-game
// ============================================================================
//  Bố cục HUD (tài liệu mục 11.10):
//    Trên trái : 5 khăn quàng (Sao Kỷ Luật), thanh Thể lực, số dòng bị ghi sổ
//    Trên phải : bản đồ nhỏ, đồng hồ trong game, Phiếu Bé Ngoan, tiền tiêu vặt
//    Giữa trên : mục tiêu hiện tại, đồng hồ đếm ngược
//    Dưới      : 4 ô vật phẩm nhanh, hộp thoại, Bó Hoa Thiêng
// ============================================================================

import * as THREE from 'three';
import { VAT_PHAM, CAU_CHEP_PHAT, HOA_MOI_BO, SO_DONG_GHI_SO, DANH_HIEU, NGANH } from './noidung/cauhinh.js';
import { CAU_DO, SO_CAU_MOI_BUOI, PHIEU_MOI_CAU_DUNG } from './noidung/cau-do.js';

const $ = (id) => document.getElementById(id);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const cho = (ms) => new Promise((r) => setTimeout(r, ms));

export class GiaoDien {
  constructor(G) {
    this.G = G;
    this.bongs = [];
    this.tinMat = 0;
    this.chiDan = null;
    this._v = new THREE.Vector3();
    this.nhacs = [];
    this.khoaMoDau = true;

    this.e = {
      root: $('g-root'), hud: $('g-hud'),
      sao: $('g-sao'), theLuc: $('g-theluc-i'), ghiSo: $('g-ghiso'), hoa: $('g-hoa'),
      gio: $('g-gio'), tenKhung: $('g-tenkhung'),
      phieu: $('g-phieu'), phieuGui: $('g-phieugui'), tien: $('g-tien'),
      mucTieu: $('g-muctieu'), buoc: $('g-buoc'), dongHo: $('g-dongho'),
      oNhanh: $('g-onhanh'), banDo: $('g-bando'),
      trangNghiem: $('g-trangnghiem'), trangNghiemI: $('g-trangnghiem-i'),
      dem: $('g-dem'), pin: $('g-pin-i'), tim: $('g-tim-i'),
      nhac: $('g-nhac'), bong: $('g-bong'), chiDan: $('g-chidan'),
      tuongTac: $('g-tuongtac'),
      man: $('g-man'), modal: $('g-modal'), chu: $('g-chu'),
      baoDong: $('g-baodong'),
      thoai: {
        hop: $('g-thoai'), ten: $('g-thoai-ten'), loi: $('g-thoai-loi'),
        hd: $('g-thoai-hd'), chon: $('g-thoai-chon'), tiepTuc: $('g-thoai-tiep'), chu: $('g-chu'),
      },
    };
    this.ctxBanDo = this.e.banDo ? this.e.banDo.getContext('2d') : null;
    this._dungONhanh();
  }

  // =========================================================================
  //  HUD
  // =========================================================================
  capNhatSao(n) {
    if (!this.e.sao) return;
    const ks = this.e.sao.children;
    for (let i = 0; i < ks.length; i++) ks[i].classList.toggle('on', i < n);
    this.e.sao.dataset.sao = n;
    this.e.root.classList.toggle('bi-duoi', n >= 3);
  }

  capNhatTheLuc(v, max) {
    if (this.e.theLuc) this.e.theLuc.style.width = Math.max(0, Math.min(100, (v / max) * 100)) + '%';
    if (this.e.theLuc) this.e.theLuc.classList.toggle('canh', v / max < 0.25);
  }

  capNhatGhiSo(n) {
    if (!this.e.ghiSo) return;
    this.e.ghiSo.textContent = n > 0 ? 'Sổ điểm danh: ' + n + '/' + SO_DONG_GHI_SO : '';
    this.e.ghiSo.hidden = n <= 0;
  }

  capNhatHoa(n) {
    if (!this.e.hoa) return;
    const ds = this.e.hoa.children;
    for (let i = 0; i < ds.length; i++) ds[i].classList.toggle('on', i < n);
    this.e.hoa.title = 'Bó Hoa Thiêng: ' + n + '/' + HOA_MOI_BO + ' bông';
  }

  capNhatGio(chuoi, ten) {
    if (this.e.gio) this.e.gio.textContent = chuoi;
    if (this.e.tenKhung) this.e.tenKhung.textContent = ten || '';
  }

  capNhatTien(phieu, gui, tien) {
    if (this.e.phieu) this.e.phieu.textContent = phieu;
    if (this.e.phieuGui) { this.e.phieuGui.textContent = gui > 0 ? '(gửi ' + gui + ')' : ''; }
    if (this.e.tien) this.e.tien.textContent = tien + 'k';
  }

  capNhatMucTieu(s, i, n) {
    if (!this.e.mucTieu) return;
    this.e.mucTieu.textContent = s || '';
    this.e.mucTieu.parentElement.hidden = !s;
    if (this.e.buoc) this.e.buoc.textContent = (s && i) ? i + '/' + n : '';
  }

  dongHoNguoc(giay) {
    if (!this.e.dongHo) return;
    if (giay === null || giay === undefined) { this.e.dongHo.hidden = true; return; }
    const m = Math.floor(giay / 60), s = Math.floor(giay % 60);
    this.e.dongHo.hidden = false;
    this.e.dongHo.textContent = m + ':' + String(s).padStart(2, '0');
    this.e.dongHo.classList.toggle('gap', giay < 30);
  }

  batThanhTrangNghiem(on) { if (this.e.trangNghiem) this.e.trangNghiem.hidden = !on; }
  capNhatTrangNghiem(v) {
    if (!this.e.trangNghiemI) return;
    this.e.trangNghiemI.style.width = Math.max(0, Math.min(100, v)) + '%';
    this.e.trangNghiemI.classList.toggle('canh', v < 40);
  }

  batThanhDem(on) { if (this.e.dem) this.e.dem.hidden = !on; }
  capNhatThanhDem(pin, tim) {
    if (this.e.pin) this.e.pin.style.width = Math.max(0, pin) + '%';
    if (this.e.tim) this.e.tim.style.width = Math.max(0, tim) + '%';
    if (this.e.pin) this.e.pin.classList.toggle('canh', pin < 25);
    if (this.e.tim) this.e.tim.classList.toggle('canh', tim > 70);
  }

  baoDongDo(on) {
    if (this.e.baoDong) this.e.baoDong.hidden = !on;
    this.e.root.classList.toggle('bao-dong', on);
  }

  // Thông báo ngắn ở góc
  nhacNgan(s) {
    if (!this.e.nhac || !s) return;
    const d = el('div', 'g-nhac-item', s);
    this.e.nhac.appendChild(d);
    requestAnimationFrame(() => d.classList.add('on'));
    setTimeout(() => { d.classList.remove('on'); setTimeout(() => d.remove(), 400); }, 3800);
    while (this.e.nhac.children.length > 4) this.e.nhac.firstChild.remove();
  }

  baoViPham(tenViPham, sao) {
    this.nhacNgan('⚠ ' + tenViPham + ' — ' + '★'.repeat(sao) + ' (' + sao + ' sao)');
  }

  khoeDanhHieu(ten) {
    const d = el('div', 'g-danhhieu', '<b>Danh hiệu mới</b><span>' + ten + '</span>');
    this.e.nhac.appendChild(d);
    requestAnimationFrame(() => d.classList.add('on'));
    setTimeout(() => { d.classList.remove('on'); setTimeout(() => d.remove(), 500); }, 5000);
    if (this.G.audio) this.G.audio.thuong();
  }

  batTinMat(giay) { this.tinMat = giay; }

  thayTen(s) { return this.G.dialogue ? this.G.dialogue.thayTen(s) : s; }

  // Gợi ý bấm E
  datGoiYTuongTac(nhan) {
    if (!this.e.tuongTac) return;
    this.e.tuongTac.hidden = !nhan;
    if (nhan) this.e.tuongTac.innerHTML = '<kbd>E</kbd> ' + nhan;
  }

  // =========================================================================
  //  BONG BÓNG THOẠI TRÊN ĐẦU NPC
  // =========================================================================
  bongNoi(npc, cau) {
    if (!this.e.bong || !cau) return;
    const d = el('div', 'g-bong-item', cau);
    this.e.bong.appendChild(d);
    const b = { el: d, npc, con: 3.2 + cau.length * 0.035 };
    this.bongs.push(b);
    requestAnimationFrame(() => d.classList.add('on'));
  }

  capNhatBongs(dt, camera, w, h) {
    for (let i = this.bongs.length - 1; i >= 0; i--) {
      const b = this.bongs[i];
      b.con -= dt;
      if (b.con <= 0) {
        b.el.classList.remove('on');
        const e2 = b.el; setTimeout(() => e2.remove(), 300);
        this.bongs.splice(i, 1);
        continue;
      }
      const n = b.npc;
      const y = (n.y || 0) + (n.loai === 'CHO' ? 0.9 : 1.95);
      this._v.set(n.x, y, n.z).project(camera);
      if (this._v.z > 1 || this._v.z < -1) { b.el.style.opacity = '0'; continue; }
      const sx = (this._v.x * 0.5 + 0.5) * w;
      const sy = (-this._v.y * 0.5 + 0.5) * h;
      b.el.style.transform = 'translate(-50%,-100%) translate(' + sx.toFixed(0) + 'px,' + sy.toFixed(0) + 'px)';
      b.el.style.opacity = '1';
    }
  }

  // =========================================================================
  //  MỐC CHỈ DẪN (mũi tên tới mục tiêu)
  // =========================================================================
  datMocChiDan(m) { this.chiDan = m ? { x: m[0], z: m[1] } : null; }

  capNhatChiDan(camera, w, h) {
    const c = this.e.chiDan;
    if (!c) return;
    if (!this.chiDan) { c.hidden = true; return; }
    const p = this.G.player;
    const d = Math.hypot(p.x - this.chiDan.x, p.z - this.chiDan.z);
    c.hidden = false;
    this._v.set(this.chiDan.x, this.G.theGioi.sanCaoNhat(this.chiDan.x, this.chiDan.z) + 2.2, this.chiDan.z).project(camera);
    const trongManHinh = this._v.z < 1 && Math.abs(this._v.x) < 1 && Math.abs(this._v.y) < 1;
    if (trongManHinh) {
      const sx = (this._v.x * 0.5 + 0.5) * w, sy = (-this._v.y * 0.5 + 0.5) * h;
      c.style.transform = 'translate(-50%,-50%) translate(' + sx.toFixed(0) + 'px,' + sy.toFixed(0) + 'px)';
      c.classList.remove('ngoai');
    } else {
      // kẹp vào mép màn hình, chỉ hướng
      const ang = Math.atan2(this.chiDan.x - p.x, this.chiDan.z - p.z) - this.G.cam.yaw;
      const rx = Math.sin(ang), ry = Math.cos(ang);
      const cx = w / 2 + rx * (w * 0.36), cy = h / 2 - ry * (h * 0.33);
      c.style.transform = 'translate(-50%,-50%) translate(' + cx.toFixed(0) + 'px,' + cy.toFixed(0) + 'px)';
      c.classList.add('ngoai');
    }
    c.dataset.xa = Math.round(d) + ' m';
  }

  // =========================================================================
  //  BẢN ĐỒ NHỎ
  // =========================================================================
  veBanDo(dt) {
    const c = this.ctxBanDo;
    if (!c) return;
    this.tinMat = Math.max(0, this.tinMat - dt);
    const W = this.e.banDo.width, H = this.e.banDo.height;
    // vùng thế giới hiển thị: x -70..70, z 8..140
    const x0 = -70, x1 = 70, z0 = 8, z1 = 140;
    const tx = (x) => ((x - x0) / (x1 - x0)) * W;
    const tz = (z) => H - ((z - z0) / (z1 - z0)) * H;

    c.clearRect(0, 0, W, H);
    c.fillStyle = '#4e6b3a'; c.fillRect(0, 0, W, H);
    // quảng trường
    c.fillStyle = '#8c9094';
    c.fillRect(tx(-34), tz(132), tx(34) - tx(-34), tz(12) - tz(132));
    // nhà thờ
    c.fillStyle = '#c9ccd0';
    c.fillRect(tx(-21), tz(12), tx(21) - tx(-21), 12);
    // các khối nhà
    c.fillStyle = '#b9a98c';
    const khoi = [[46, 40, 58, 94], [44, 102, 58, 120], [-56, 46, -44, 60], [-58, 64, -50, 72], [-56, 98, -44, 116], [-74, 78, -66, 88]];
    for (const k of khoi) c.fillRect(tx(k[0]), tz(k[3]), tx(k[2]) - tx(k[0]), tz(k[1]) - tz(k[3]));
    // tường rào
    c.strokeStyle = '#6a6256'; c.lineWidth = 2;
    c.strokeRect(tx(-62), tz(134), tx(62) - tx(-62), tz(15) - tz(134));
    // cổng
    c.strokeStyle = '#e8c22a'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(tx(-9), tz(134)); c.lineTo(tx(9), tz(134)); c.stroke();
    c.beginPath(); c.moveTo(tx(-62), tz(80)); c.lineTo(tx(-62), tz(86)); c.stroke();

    // mục tiêu
    if (this.chiDan) {
      c.fillStyle = '#4fe08a';
      c.beginPath(); c.arc(tx(this.chiDan.x), tz(this.chiDan.z), 4, 0, 7); c.fill();
    }
    // Huynh trưởng — chỉ hiện khi đã mua Tin mật của cô Xúc Xích
    if (this.tinMat > 0 && this.G.npc) {
      c.fillStyle = '#e8262c';
      for (const n of this.G.npc.ds) {
        if (n.loai !== 'HUYNH_TRUONG' && n.loai !== 'BAN_HANH_GIAO') continue;
        if (!n.hienThi) continue;
        c.beginPath(); c.arc(tx(n.x), tz(n.z), 3, 0, 7); c.fill();
      }
    }
    // người chơi + hướng nhìn
    const p = this.G.player;
    if (p) {
      const px = tx(p.x), pz = tz(p.z);
      c.strokeStyle = '#ffffff'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(px, pz);
      c.lineTo(px + Math.sin(p.yaw) * 9, pz - Math.cos(p.yaw) * 9); c.stroke();
      c.fillStyle = '#2f62b5';
      c.beginPath(); c.arc(px, pz, 4, 0, 7); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke();
    }
  }

  // =========================================================================
  //  Ô VẬT PHẨM NHANH
  // =========================================================================
  _dungONhanh() {
    if (!this.e.oNhanh) return;
    this.e.oNhanh.innerHTML = '';
    const inv = this.G.inv;
    for (let i = 0; i < 4; i++) {
      const b = el('button', 'g-o', '');
      b.type = 'button';
      b.dataset.g = 'vp' + (i + 1);
      b.innerHTML = '<span class="g-o-so">' + (i + 1) + '</span><span class="g-o-ten"></span><span class="g-o-dem"></span>';
      this.e.oNhanh.appendChild(b);
    }
  }

  capNhatONhanh() {
    if (!this.e.oNhanh || !this.G.inv) return;
    const inv = this.G.inv;
    for (let i = 0; i < 4; i++) {
      const b = this.e.oNhanh.children[i];
      if (!b) continue;
      const ma = inv.oNhanh[i];
      const vp = VAT_PHAM[ma];
      const co = ma && inv.co(ma);
      b.classList.toggle('trong', !co);
      b.querySelector('.g-o-ten').textContent = vp ? vp.ten.split(' ').slice(0, 2).join(' ') : '—';
      const n = ma === 'SUNG_NUOC' ? inv.danSungNuoc : (ma ? inv.dem(ma) : 0);
      b.querySelector('.g-o-dem').textContent = co && n > 1 ? n : '';
    }
  }

  // =========================================================================
  //  MÀN HÌNH LỚN
  // =========================================================================
  _man(html, cls) {
    const m = this.e.man;
    m.className = 'g-man ' + (cls || '');
    m.innerHTML = html;
    m.hidden = false;
    requestAnimationFrame(() => m.classList.add('on'));
    return m;
  }
  _dongMan() {
    const m = this.e.man;
    m.classList.remove('on');
    return cho(380).then(() => { m.hidden = true; m.innerHTML = ''; });
  }

  // --- BỊ TÓM: chép phạt 100 lần ---
  manHinhBiTom(matPhieu) {
    const cau = CAU_CHEP_PHAT[Math.floor(Math.random() * CAU_CHEP_PHAT.length)];
    this._man(
      '<div class="g-man-in g-tom">'
      + '<h2>ĐÃ BỊ PHẠT QUỲ<br>CHÉP PHẠT 100 LẦN</h2>'
      + (matPhieu > 0 ? '<p class="g-mat">Mất ' + matPhieu + ' Phiếu đang mang theo. (Phiếu gửi chị Sổ vẫn an toàn.)</p>' : '')
      + '<p class="g-cau">“' + cau + '”</p>'
      + '<div class="g-chep" id="g-chep"></div>'
      + '<p class="g-dem-chep">lần <b id="g-chep-so">0</b>/100</p>'
      + '<button type="button" class="g-nut g-nut-to" id="g-chep-bam">Bấm liên tục để chép</button>'
      + '</div>', 'tom');

    return new Promise((xong) => {
      let n = 0;
      const soEl = $('g-chep-so'), chepEl = $('g-chep'), bam = $('g-chep-bam');
      const them = () => {
        n += 1 + Math.floor(Math.random() * 3);
        if (soEl) soEl.textContent = Math.min(100, n);
        if (chepEl && chepEl.children.length < 10) {
          const d = el('div', 'g-chep-dong', cau);
          d.style.transform = 'rotate(' + (Math.random() * 2 - 1).toFixed(2) + 'deg)';
          chepEl.appendChild(d);
        }
        if (this.G.audio) this.G.audio.thoai();
        if (chepEl && chepEl.children.length >= 10) ket();
      };
      const onKey = (e) => { if (!this.e.man.hidden) { e.preventDefault(); them(); } };
      const ket = async () => {
        window.removeEventListener('keydown', onKey);
        if (bam) bam.remove();
        const d = $('g-chep');
        if (d) d.insertAdjacentHTML('afterend', '<p class="g-tha">Chị Sổ thở dài: “Thôi, tha. Chữ xấu quá chị không đọc nổi.”</p>');
        await cho(2600);
        await this._dongMan();
        xong();
      };
      if (bam) bam.addEventListener('pointerdown', (e) => { e.preventDefault(); them(); });
      window.addEventListener('keydown', onKey);
    });
  }

  manThatBai(tenNV, vi) {
    this._man(
      '<div class="g-man-in g-thua">'
      + '<p class="g-kicker">Nhiệm vụ thất bại</p>'
      + '<h2>' + tenNV + '</h2>'
      + '<p class="g-vi">' + vi + '</p>'
      + '<button type="button" class="g-nut g-nut-to" id="g-thua-ok">Thử lại</button>'
      + '</div>', 'thua');
    return new Promise((xong) => {
      const b = $('g-thua-ok');
      const ket = async () => { await this._dongMan(); xong(); };
      if (b) b.addEventListener('click', ket);
      setTimeout(ket, 9000);
    });
  }

  xongNhiemVu(ten, phieu, themMoTa, moKhoa) {
    this._man(
      '<div class="g-man-in g-xong">'
      + '<p class="g-kicker">Hoàn thành</p>'
      + '<h2>' + ten + '</h2>'
      + '<p class="g-thuong">+' + phieu + ' Phiếu Bé Ngoan</p>'
      + (themMoTa ? '<p class="g-them">' + themMoTa + '</p>' : '')
      + (moKhoa ? '<p class="g-mokhoa">' + moKhoa + '</p>' : '')
      + '<button type="button" class="g-nut g-nut-to" id="g-xong-ok">Tiếp tục</button>'
      + '</div>', 'xong');
    return new Promise((xong) => {
      const ket = async () => { await this._dongMan(); xong(); };
      const b = $('g-xong-ok');
      if (b) b.addEventListener('click', ket);
      setTimeout(ket, 11000);
    });
  }

  moNhiemVu(ten) { this.nhacNgan('Nhiệm vụ: ' + ten); }

  manChuyenCanh(tieuDe, loi) {
    this._man('<div class="g-man-in g-canh"><h2>' + tieuDe + '</h2><p>' + loi + '</p></div>', 'canh');
    return cho(2800).then(() => this._dongMan());
  }

  // =========================================================================
  //  MODAL / MINI-GAME
  // =========================================================================
  _modal(html, cls) {
    const m = this.e.modal;
    m.className = 'g-modal ' + (cls || '');
    m.innerHTML = '<div class="g-modal-in">' + html + '</div>';
    m.hidden = false;
    if (this.G.dk) this.G.dk.tat();
    if (this.G.player) this.G.player.dangBiKhoa = true;
    requestAnimationFrame(() => m.classList.add('on'));
    return m.querySelector('.g-modal-in');
  }

  _dongModal() {
    const m = this.e.modal;
    m.classList.remove('on');
    return cho(300).then(() => {
      m.hidden = true; m.innerHTML = '';
      if (this.G.player) this.G.player.dangBiKhoa = false;
      if (this.G.dk && !this.G.tamDung) this.G.dk.bat();
    });
  }

  // --- Mini-game 1: nhớ đơn hàng ở quán ---
  mgDonHang(yeuCau) {
    const ten = { XIEN: 'Xiên cá viên', COC: 'Cốc trà tắc' };
    const dang = { XIEN: 0, COC: 0 };
    const in2 = this._modal(
      '<h3>Đơn của tổ</h3>'
      + '<p class="g-mg-vi">Tổ trưởng Na dặn: <b>' + yeuCau.XIEN + ' xiên cá viên</b> và <b>' + yeuCau.COC + ' cốc trà tắc</b>. Cô Xúc Xích hỏi liên tục, đừng để lẫn.</p>'
      + '<div class="g-mg-dem">'
      + ['XIEN', 'COC'].map((k) => '<div class="g-mg-row"><span>' + ten[k] + '</span>'
        + '<button type="button" class="g-nut" data-tru="' + k + '">−</button>'
        + '<b id="g-mg-' + k + '">0</b>'
        + '<button type="button" class="g-nut" data-them="' + k + '">+</button></div>').join('')
      + '</div>'
      + '<div class="g-mg-nut"><button type="button" class="g-nut g-nut-to" id="g-mg-ok">Gọi món</button></div>', 'donhang');

    return new Promise((xong) => {
      const ve = () => { for (const k of ['XIEN', 'COC']) $('g-mg-' + k).textContent = dang[k]; };
      in2.addEventListener('click', async (e) => {
        const t = e.target.closest('button');
        if (!t) return;
        if (t.dataset.them) { dang[t.dataset.them] = Math.min(20, dang[t.dataset.them] + 1); ve(); if (this.G.audio) this.G.audio.thoai(); }
        else if (t.dataset.tru) { dang[t.dataset.tru] = Math.max(0, dang[t.dataset.tru] - 1); ve(); }
        else if (t.id === 'g-mg-ok') {
          const ok = dang.XIEN === yeuCau.XIEN && dang.COC === yeuCau.COC;
          if (this.G.audio) ok ? this.G.audio.mua() : this.G.audio.biTom();
          await this._dongModal();
          xong(ok);
        }
      });
    });
  }

  // --- Mini-game 2: giấu đồ vào 6 chiếc cặp trong 20 giây ---
  mgGiauDo(giay) {
    const mon = [];
    for (let i = 0; i < 10; i++) mon.push({ loai: 'XIEN', id: 'x' + i, dung: false });
    // một số cốc ban đầu bị đặt nằm ngang — phải bấm để dựng đứng lên
    for (let i = 0; i < 5; i++) mon.push({ loai: 'COC', id: 'c' + i, dung: false, dung2: i === 0 });
    const in2 = this._modal(
      '<h3>Giấu đồ trước khi chị Sổ vào</h3>'
      + '<p class="g-mg-vi">Nhét 10 xiên và 5 cốc vào 6 chiếc cặp. <b>Cốc phải để đứng</b> — đặt nằm ngang là rò nước ra sàn. Bấm vào cốc để dựng nó lên.</p>'
      + '<p class="g-mg-gio">Còn <b id="g-mg-t">' + giay + '</b> giây</p>'
      + '<div class="g-mg-mon" id="g-mg-mon"></div>'
      + '<div class="g-mg-nut"><button type="button" class="g-nut g-nut-to" id="g-mg-ok">Đóng cặp</button></div>', 'giaudo');

    const kho = $('g-mg-mon');
    const ve = () => {
      kho.innerHTML = mon.map((m) => '<button type="button" class="g-mg-i '
        + (m.loai === 'COC' ? 'coc' : 'xien') + (m.dung ? ' vao' : '') + (m.loai === 'COC' && !m.dung2 ? ' nam' : '')
        + '" data-id="' + m.id + '">' + (m.loai === 'COC' ? '🥤' : '🍢') + '</button>').join('');
    };
    ve();

    return new Promise((xong) => {
      let t = giay;
      const dh = setInterval(() => {
        t -= 1;
        const e2 = $('g-mg-t'); if (e2) e2.textContent = Math.max(0, t);
        if (t <= 0) ket();
      }, 1000);

      kho.addEventListener('click', (e) => {
        const b = e.target.closest('.g-mg-i');
        if (!b) return;
        const m = mon.find((x) => x.id === b.dataset.id);
        if (!m) return;
        if (m.loai === 'COC' && !m.dung2) { m.dung2 = true; }
        else { m.dung = !m.dung; }
        if (this.G.audio) this.G.audio.thoai();
        ve();
      });

      const ket = async () => {
        clearInterval(dh);
        const vao = mon.filter((m) => m.dung);
        const sot = mon.length - vao.length;
        const cocNam = vao.filter((m) => m.loai === 'COC' && !m.dung2).length;
        const cocDo = cocNam + Math.min(5, sot);
        if (this.G.audio) cocDo === 0 ? this.G.audio.thuong() : this.G.audio.banNuoc();
        this.nhacNgan(cocDo === 0 ? 'Giấu gọn hết! Chị Sổ không thấy gì.' : 'Sót ' + sot + ' món, ' + cocNam + ' cốc rò nước.');
        await this._dongModal();
        xong({ cocDo, sot });
      };
      const b2 = $('g-mg-ok');
      if (b2) b2.addEventListener('click', ket);
    });
  }

  // --- Mini-game 3: bấm đúng nhịp (trống, đá cầu, kéo co, xâu xiên) ---
  mgNhipDieu(soNhip, mucDo, tieuDe) {
    const nhip = 1.05 - mucDo * 0.16;
    const in2 = this._modal(
      '<h3>' + (tieuDe || 'Bấm đúng nhịp') + '</h3>'
      + '<p class="g-mg-vi">Bấm <kbd>Space</kbd> hoặc chạm vào vòng khi vạch chạy qua tâm.</p>'
      + '<div class="g-nhip" id="g-nhip"><div class="g-nhip-vong"></div><div class="g-nhip-kim" id="g-nhip-kim"></div><b id="g-nhip-diem">0</b></div>'
      + '<p class="g-mg-gio">Nhịp <b id="g-nhip-so">0</b>/' + soNhip + '</p>', 'nhip');

    return new Promise((xong) => {
      let i = 0, dung = 0, t = 0, dangCho = false, daBam = false;
      const kim = $('g-nhip-kim'), soEl = $('g-nhip-so'), diemEl = $('g-nhip-diem');
      let raf = 0, t0 = performance.now();

      const vong = () => {
        const now = performance.now();
        const dt = (now - t0) / 1000; t0 = now;
        t += dt;
        const ph = (t % nhip) / nhip;
        if (kim) kim.style.transform = 'rotate(' + (ph * 360).toFixed(1) + 'deg)';
        if (ph < 0.5 && !dangCho) { dangCho = true; daBam = false; }
        if (ph >= 0.5 && dangCho) {
          dangCho = false;
          i++;
          if (soEl) soEl.textContent = i;
          if (i >= soNhip) return ket();
        }
        raf = requestAnimationFrame(vong);
      };
      raf = requestAnimationFrame(vong);

      const bam = () => {
        if (daBam) return;
        daBam = true;
        const ph = (t % nhip) / nhip;
        // đúng nhịp là lúc vạch qua tâm (ph gần 0 hoặc gần 1)
        const lech = Math.min(ph, 1 - ph);
        if (lech < 0.14) {
          dung++;
          if (diemEl) diemEl.textContent = dung;
          if (this.G.audio) this.G.audio.trong();
          const g = $('g-nhip'); if (g) { g.classList.add('tot'); setTimeout(() => g.classList.remove('tot'), 120); }
        } else {
          if (this.G.audio) this.G.audio.thoai();
          const g = $('g-nhip'); if (g) { g.classList.add('te'); setTimeout(() => g.classList.remove('te'), 120); }
        }
      };
      const onKey = (e) => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); bam(); } };
      window.addEventListener('keydown', onKey);
      const g2 = $('g-nhip');
      if (g2) g2.addEventListener('pointerdown', (e) => { e.preventDefault(); bam(); });

      const ket = async () => {
        cancelAnimationFrame(raf);
        window.removeEventListener('keydown', onKey);
        const diem = soNhip > 0 ? dung / soNhip : 0;
        await this._dongModal();
        xong(diem);
      };
    });
  }

  // --- Mini-game 4: gạt 4 cầu dao đúng thứ tự ---
  mgCauDao(thuTu) {
    const nhan = ['Cầu dao 1', 'Cầu dao 2', 'Cầu dao 3', 'Cầu dao 4'];
    const in2 = this._modal(
      '<h3>Hộp cầu dao chân tháp chuông</h3>'
      + '<p class="g-mg-vi">Mảnh giấy dán cạnh hộp, chữ bác bảo vệ rất khó đọc. Soi đèn đúng góc thì ra: '
      + '<span class="g-giay">' + thuTu.map((i) => i + 1).join(' → ') + '</span></p>'
      + '<p class="g-mg-vi g-nho">Bác dặn: “Cầu dao thứ ba hay nhảy lắm, gạt nó sau cùng.”</p>'
      + '<div class="g-caudao" id="g-caudao">'
      + nhan.map((n, i) => '<button type="button" class="g-cd" data-i="' + i + '"><span></span>' + n + '</button>').join('')
      + '</div>', 'caudao');

    return new Promise((xong) => {
      let b = 0;
      const box = $('g-caudao');
      box.addEventListener('click', async (e) => {
        const t = e.target.closest('.g-cd');
        if (!t || t.classList.contains('bat')) return;
        const i = parseInt(t.dataset.i, 10);
        if (i === thuTu[b]) {
          t.classList.add('bat');
          b++;
          if (this.G.audio) this.G.audio.cauDaoGat();
          if (b >= thuTu.length) { await cho(500); await this._dongModal(); xong({ ok: true }); }
        } else {
          t.classList.add('sai');
          if (this.G.audio) this.G.audio.giatMinh();
          await cho(700);
          await this._dongModal();
          xong({ ok: false });
        }
      });
    });
  }

  // --- Mini-game 5: câu đố Giáo lý của chị Sổ ---
  async mgCauDoGiaoLy(nganh) {
    const kho = CAU_DO.filter((c) => c.nganh === 'CHUNG' || c.nganh === nganh);
    const chon = [];
    const tam = kho.slice();
    for (let i = 0; i < Math.min(SO_CAU_MOI_BUOI, tam.length); i++) {
      chon.push(tam.splice(Math.floor(Math.random() * tam.length), 1)[0]);
    }
    let dung = 0;
    for (let k = 0; k < chon.length; k++) {
      const c = chon[k];
      const in2 = this._modal(
        '<h3>Câu đố Giáo lý <small>' + (k + 1) + '/' + chon.length + '</small></h3>'
        + '<p class="g-hoi">' + c.hoi + '</p>'
        + '<div class="g-dapan" id="g-dapan">'
        + c.chon.map((a, i) => '<button type="button" class="g-nut g-dapan-nut" data-i="' + i + '">' + a + '</button>').join('')
        + '</div><p class="g-giai" id="g-giai" hidden></p>', 'caudo');

      const ok = await new Promise((xong) => {
        $('g-dapan').addEventListener('click', async (e) => {
          const t = e.target.closest('.g-dapan-nut');
          if (!t) return;
          const i = parseInt(t.dataset.i, 10);
          const d = i === c.dung;
          Array.from($('g-dapan').children).forEach((b, j) => {
            b.disabled = true;
            if (j === c.dung) b.classList.add('dung');
            else if (j === i) b.classList.add('sai');
          });
          const g = $('g-giai');
          if (g) { g.hidden = false; g.textContent = c.giai || (d ? 'Đúng rồi!' : 'Chưa đúng.'); }
          if (this.G.audio) d ? this.G.audio.viecTot() : this.G.audio.thoai();
          await cho(1800);
          xong(d);
        });
      });
      if (ok) dung++;
      await this._dongModal();
      await cho(180);
    }
    const phieu = dung * PHIEU_MOI_CAU_DUNG;
    if (this.G.inv) this.G.inv.themPhieu(phieu);
    if (this.G.save) {
      this.G.save.d.cauDoDung = (this.G.save.d.cauDoDung || 0) + dung;
      this.G.save.demDanhHieu('GIOI_GIAO_LY', this.G.save.d.cauDoDung);
      this.G.save.luu();
    }
    this.nhacNgan('Đúng ' + dung + '/' + chon.length + ' câu. +' + phieu + ' Phiếu.');
    return dung;
  }

  // --- Mini-game 6: tìm đúng đôi dép tổ ong ---
  mgChonDep(manhMoi) {
    const N = 12;
    const dung = Math.floor(Math.random() * N);
    const in2 = this._modal(
      '<h3>30 đôi dép tổ ong giống hệt nhau</h3>'
      + '<p class="g-mg-vi">Manh mối của Tí Sún:</p>'
      + '<ul class="g-manhmoi">' + manhMoi.map((m) => '<li>' + m + '</li>').join('') + '</ul>'
      + '<p class="g-mg-vi g-nho">Bấm vào từng đôi để soi. Chỉ đôi nào đủ cả ba dấu hiệu mới đúng.</p>'
      + '<div class="g-dep" id="g-dep">'
      + Array.from({ length: N }, (_, i) => '<button type="button" class="g-dep-i" data-i="' + i + '">🩴</button>').join('')
      + '</div><p class="g-soi" id="g-soi"></p>', 'dep');

    return new Promise((xong) => {
      $('g-dep').addEventListener('click', async (e) => {
        const t = e.target.closest('.g-dep-i');
        if (!t) return;
        const i = parseInt(t.dataset.i, 10);
        const soi = $('g-soi');
        if (i === dung) {
          t.classList.add('dung');
          if (soi) soi.textContent = 'Quai khắc "TS", trái mòn gót, phải dính kẹo cao su. Đúng đôi này!';
          if (this.G.audio) this.G.audio.thuong();
          await cho(1600); await this._dongModal(); xong(true);
        } else {
          t.classList.add('sai'); t.disabled = true;
          const thieu = ['không có chữ "TS"', 'gót còn mới', 'không dính kẹo cao su'][i % 3];
          if (soi) soi.textContent = 'Đôi này ' + thieu + '. Không phải.';
          if (this.G.audio) this.G.audio.thoai();
          const conLai = Array.from($('g-dep').children).filter((b) => !b.disabled).length;
          if (conLai <= 1) { await cho(1200); await this._dongModal(); xong(false); }
        }
      });
    });
  }

  // --- Mini-game 7: bấm nhanh trong vài giây ---
  mgBamNhanh(giay, canBam, tieuDe) {
    const in2 = this._modal(
      '<h3>' + (tieuDe || 'Bấm nhanh!') + '</h3>'
      + '<p class="g-mg-vi">Bấm <kbd>Space</kbd> hoặc chạm vào nút liên tục trong ' + giay + ' giây.</p>'
      + '<div class="g-bam-thanh"><i id="g-bam-i"></i></div>'
      + '<button type="button" class="g-nut g-nut-to g-bam-nut" id="g-bam">BẤM!</button>'
      + '<p class="g-mg-gio"><b id="g-bam-so">0</b>/' + canBam + '</p>', 'bam');

    return new Promise((xong) => {
      let n = 0, het = false;
      const soEl = $('g-bam-so'), thanh = $('g-bam-i');
      const bam = () => {
        if (het) return;
        n++;
        if (soEl) soEl.textContent = n;
        if (thanh) thanh.style.width = Math.min(100, (n / canBam) * 100) + '%';
        if (this.G.audio) this.G.audio.thoai();
        if (n >= canBam) ket();
      };
      const onKey = (e) => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); bam(); } };
      window.addEventListener('keydown', onKey);
      const b = $('g-bam');
      if (b) b.addEventListener('pointerdown', (e) => { e.preventDefault(); bam(); });
      const dh = setTimeout(() => ket(), giay * 1000);

      const ket = async () => {
        if (het) return;
        het = true;
        clearTimeout(dh);
        window.removeEventListener('keydown', onKey);
        const ok = n >= canBam;
        if (this.G.audio) ok ? this.G.audio.viecTot() : this.G.audio.biTom();
        await this._dongModal();
        xong(ok);
      };
    });
  }

  // =========================================================================
  //  CẶP SÁCH VÀ CỬA HÀNG
  // =========================================================================
  moCapSach() {
    const inv = this.G.inv;
    const dem = {};
    for (const m of inv.mon) dem[m] = (dem[m] || 0) + 1;
    const ds = Object.keys(dem);
    this._modal(
      '<h3>Cặp sách <small>' + inv.mon.length + '/8</small></h3>'
      + (ds.length ? '<div class="g-cap">' + ds.map((ma) => {
        const vp = VAT_PHAM[ma];
        return '<button type="button" class="g-cap-i" data-ma="' + ma + '">'
          + '<b>' + vp.ten + (dem[ma] > 1 ? ' ×' + dem[ma] : '') + '</b>'
          + '<span>' + vp.mo_ta + '</span></button>';
      }).join('') + '</div>' : '<p class="g-mg-vi">Cặp trống trơn. Ra quán cô Xúc Xích hoặc đổi Phiếu ở bàn chị Sổ.</p>')
      + '<p class="g-mg-vi g-nho">Phiếu đang mang: <b>' + inv.phieu + '</b> · Gửi chị Sổ: <b>' + inv.phieuGui + '</b> · Tiền: <b>' + inv.tien + 'k</b></p>'
      + '<div class="g-mg-nut"><button type="button" class="g-nut g-nut-to" id="g-cap-dong">Đóng cặp</button></div>', 'cap');

    const dong = $('g-cap-dong');
    if (dong) dong.addEventListener('click', () => this._dongModal());
    const box = this.e.modal.querySelector('.g-cap');
    if (box) box.addEventListener('click', async (e) => {
      const b = e.target.closest('.g-cap-i');
      if (!b) return;
      await this._dongModal();
      this.G.inv.dungVatPham(b.dataset.ma);
      this.capNhatONhanh();
    });
  }

  // oQuan = true: quán cô Xúc Xích (tiền). false: bàn chị Sổ (Phiếu).
  moCuaHang(oQuan) {
    const inv = this.G.inv;
    const ds = Object.keys(VAT_PHAM).filter((ma) => (oQuan ? VAT_PHAM[ma].gia_tien !== undefined : VAT_PHAM[ma].gia_phieu !== undefined));
    const khoa = (ma) => !oQuan && ma === 'KHAN_DU_PHONG' && !this.G.save.daMoKhoa('KHAN_DU_PHONG');

    const ve = () => '<div class="g-shop">' + ds.map((ma) => {
      const vp = VAT_PHAM[ma];
      const gia = oQuan ? vp.gia_tien + 'k' : vp.gia_phieu + ' Phiếu';
      const k = khoa(ma);
      return '<button type="button" class="g-shop-i' + (k ? ' khoa' : '') + '" data-ma="' + ma + '"' + (k ? ' disabled' : '') + '>'
        + '<b>' + vp.ten + '</b><span>' + vp.mo_ta + '</span>'
        + '<em>' + (k ? 'Chưa mở' : gia) + '</em></button>';
    }).join('') + '</div>';

    this._modal(
      '<h3>' + (oQuan ? 'Quán cô Xúc Xích' : 'Bàn chị Sổ') + '</h3>'
      + '<p class="g-mg-vi">' + (oQuan
        ? 'Cô bán chịu, nhưng cuối tháng cô gặp mẹ con.'
        : 'Đổi Phiếu Bé Ngoan lấy vật phẩm và phương tiện. Gửi Phiếu ở đây thì bị tóm cũng không mất.') + '</p>'
      + ve()
      + (oQuan ? '' : '<div class="g-shop-bank">'
        + '<button type="button" class="g-nut" id="g-gui">Gửi hết Phiếu cho chị Sổ</button>'
        + '<button type="button" class="g-nut" id="g-rut">Rút về</button>'
        + (this.G.wanted.coBoHoaDayDu() ? '<button type="button" class="g-nut g-nut-to" id="g-nophoa">Nộp Bó Hoa Thiêng</button>' : '')
        + '<button type="button" class="g-nut" id="g-caudo">Trả lời câu đố Giáo lý</button>'
        + '</div>')
      + '<p class="g-mg-vi g-nho" id="g-shop-vi">Phiếu mang theo: <b>' + inv.phieu + '</b> · Gửi: <b>' + inv.phieuGui + '</b> · Tiền: <b>' + inv.tien + 'k</b></p>'
      + '<div class="g-mg-nut"><button type="button" class="g-nut g-nut-to" id="g-shop-dong">Xong</button></div>', 'shop');

    const capNhatVi = (s) => { const v = $('g-shop-vi'); if (v) v.innerHTML = s || ('Phiếu mang theo: <b>' + inv.phieu + '</b> · Gửi: <b>' + inv.phieuGui + '</b> · Tiền: <b>' + inv.tien + 'k</b>'); };

    const inRoot = this.e.modal.querySelector('.g-modal-in');
    inRoot.addEventListener('click', async (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.id === 'g-shop-dong') { await this._dongModal(); this.capNhatONhanh(); return; }
      if (b.id === 'g-gui') { const n = inv.guiChiSo(inv.phieu); capNhatVi('Đã gửi ' + n + ' Phiếu.'); return; }
      if (b.id === 'g-rut') { const n = inv.rutVe(inv.phieuGui); capNhatVi('Đã rút ' + n + ' Phiếu.'); return; }
      if (b.id === 'g-nophoa') { this.G.wanted.nopBoHoa(); b.remove(); capNhatVi(); return; }
      if (b.id === 'g-caudo') {
        await this._dongModal();
        await this.mgCauDoGiaoLy(this.G.save.d.nganh);
        return;
      }
      if (b.dataset.ma) {
        const kq = inv.mua(b.dataset.ma, oQuan);
        capNhatVi(kq.vi);
        this.capNhatONhanh();
      }
    });
  }

  // =========================================================================
  //  HỒ SƠ NHÂN VẬT / DANH HIỆU
  // =========================================================================
  moHoSo() {
    const S = this.G.save.d;
    const co = (ma) => S.danhHieu.includes(ma);
    this._modal(
      '<h3>Hồ sơ đoàn sinh</h3>'
      + '<p class="g-mg-vi"><b>' + (S.tenThanh || '') + ' ' + (S.ten || '') + '</b> — ngành '
      + ((NGANH[S.nganh] && NGANH[S.nganh].ten) || '') + ', khăn ' + ((NGANH[S.nganh] && NGANH[S.nganh].ten_mau) || '') + '</p>'
      + '<p class="g-mg-vi g-nho">Nhiệm vụ cốt truyện đã xong: ' + S.nhiemVuXong.filter((i) => i[0] === 'Q').length + '/4'
      + ' · Bó Hoa Thiêng đã nộp: ' + (S.boHoaDaNop || 0)
      + ' · Câu đố đúng: ' + (S.cauDoDung || 0) + '</p>'
      + '<div class="g-dh-ds">' + Object.keys(DANH_HIEU).map((ma) => '<div class="g-dh-i' + (co(ma) ? ' co' : '') + '">'
        + '<b>' + DANH_HIEU[ma].ten + '</b><span>' + DANH_HIEU[ma].dk + '</span></div>').join('') + '</div>'
      + '<div class="g-mg-nut"><button type="button" class="g-nut g-nut-to" id="g-hs-dong">Đóng</button></div>', 'hoso');
    const d = $('g-hs-dong');
    if (d) d.addEventListener('click', () => this._dongModal());
  }

  // =========================================================================
  //  MÀN BẮT ĐẦU — nhập tên, chọn tên thánh và ngành
  // =========================================================================
  manBatDau(TEN_THANH, GIOI_THIEU, coBanLuu) {
    const nganhChon = Object.keys(NGANH).filter((k) => NGANH[k].choi_duoc);
    const bd = $('g-batdau');
    const quickSaints = TEN_THANH.slice(0, 5);
    bd.innerHTML =
      '<div class="g-bd-in">'
      + '<p class="g-bd-kicker">Khởi hành sáng Chủ Nhật · Đền Thánh Bác Trạch</p>'
      + '<h2>Tạo nhân vật đoàn sinh</h2>'
      + '<p class="g-bd-gt">Nghịch thì nghịch, nhưng xứ đoàn cần là có mặt!</p>'
      + '<div class="g-bd-form">'
      + '<label>Tên của bạn<input type="text" id="g-bd-ten" maxlength="18" placeholder="Nhập tên gọi (vd: Tèo, Bông, Minh…)" autocomplete="off"></label>'
      + '<label>Tên thánh<select id="g-bd-tt">' + TEN_THANH.map((t) => '<option>' + t + '</option>').join('') + '</select>'
      + '<span class="g-bd-chips">' + quickSaints.map((t) => '<button type="button" class="g-chip" data-tt="' + t + '">' + t + '</button>').join('') + '</span></label>'
      + '<fieldset><legend>Chọn ngành</legend><div class="g-bd-nganh">'
      + nganhChon.map((k, i) => {
        const n = NGANH[k];
        return '<label class="g-bd-ng"><input type="radio" name="nganh" value="' + k + '"' + (i === 0 ? ' checked' : '') + '>'
          + '<span class="g-bd-khan" style="--khan:#' + n.mau_khan.toString(16).padStart(6, '0') + '"></span>'
          + '<b>' + n.ten + '</b><em>khăn ' + n.ten_mau + '</em>'
          + '<span class="g-bd-uu">' + (n.uu_the || '') + '</span>'
          + '<span class="g-bd-yeu">' + (n.diem_yeu || '') + '</span></label>';
      }).join('')
      + '</div></fieldset></div>'
      + '<div class="g-bd-nut">'
      + '<button type="button" class="g-nut g-nut-to" id="g-bd-ok">Vào sân Đền Thánh</button>'
      + (coBanLuu ? '<button type="button" class="g-nut" id="g-bd-tiep">Chơi tiếp buổi trước</button>' : '')
      + '</div>'
      + '<p class="g-bd-dk">Máy tính: <kbd>W A S D</kbd> đi · chuột xoay · <kbd>Shift</kbd> chạy · <kbd>C</kbd> ngồi thụp · <kbd>E</kbd> tương tác · <kbd>Q</kbd> cặp sách · <kbd>M</kbd> bản đồ<br>Điện thoại: cần ảo bên trái, vuốt bên phải để xoay.</p>'
      + '</div>';
    bd.hidden = false;

    bd.querySelectorAll('.g-chip').forEach((ch) => {
      ch.addEventListener('click', () => {
        const sel = $('g-bd-tt');
        if (sel) sel.value = ch.dataset.tt;
        bd.querySelectorAll('.g-chip').forEach((x) => x.classList.toggle('on', x === ch));
      });
    });

    return new Promise((xong) => {
      const ok = $('g-bd-ok');
      ok.addEventListener('click', () => {
        const ten = ($('g-bd-ten').value || '').trim() || 'Tèo';
        const tt = $('g-bd-tt').value;
        const ng = (bd.querySelector('input[name=nganh]:checked') || {}).value || 'THIEU_NHI';
        bd.classList.add('di');
        setTimeout(() => { bd.hidden = true; }, 500);
        xong({ moi: true, ten, tenThanh: tt, nganh: ng });
      });
      const tiep = $('g-bd-tiep');
      if (tiep) tiep.addEventListener('click', () => {
        bd.classList.add('di');
        setTimeout(() => { bd.hidden = true; }, 500);
        xong({ moi: false });
      });
      const inp = $('g-bd-ten');
      if (inp) { inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') ok.click(); }); }
    });
  }

  // =========================================================================
  //  TẠM DỪNG
  // =========================================================================
  moTamDung(on) {
    const t = $('g-tamdung');
    if (!t) return;
    t.hidden = !on;
    if (on) {
      t.innerHTML = '<div class="g-td-in"><h2>Tạm dừng</h2>'
        + '<div class="g-td-nut">'
        + '<button type="button" class="g-nut g-nut-to" data-td="tiep">Chơi tiếp</button>'
        + '<button type="button" class="g-nut" data-td="hoso">Hồ sơ và danh hiệu</button>'
        + '<button type="button" class="g-nut" data-td="am">' + (this.G.audio.bat ? 'Tắt âm thanh' : 'Bật âm thanh') + '</button>'
        + '<button type="button" class="g-nut" data-td="luu">Lưu ngay</button>'
        + '<button type="button" class="g-nut g-nut-canh" data-td="xoa">Xoá tiến trình và chơi lại</button>'
        + '<a class="g-nut" href="den-thanh-3d.html">Sang trang tham quan 3D</a>'
        + '</div>'
        + '<p class="g-td-vi">' + (this.G.save.coLuuDuoc ? 'Tiến trình được lưu trong trình duyệt này.' : 'Trình duyệt đang chặn lưu — tiến trình sẽ không giữ được.') + '</p>'
        + '</div>';
    }
  }
}
