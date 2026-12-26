// Ứng dụng xem 3D: renderer, 2 chế độ (ngắm ngoài / đi trong), điểm tham quan, vẽ khi cần
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { D, nextFrame, clamp, lerp, ease } from './util.js';
import * as T from './textures.js';
import { makeMaterials } from './materials.js';
import { buildExterior, buildMainDoor } from './exterior.js';
import { buildSite } from './site.js';
import { buildInterior } from './interior.js';
import { Walker } from './walk.js';
import { HOTSPOTS } from './info.js';

const F = D.F;
const $ = (id) => document.getElementById(id);

function pickQuality() {
  let saved = null; try { saved = localStorage.getItem('c3d-quality'); } catch (e) { /* bỏ qua */ }
  if (saved === 'low' || saved === 'high') return saved;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const small = Math.min(screen.width, screen.height) < 820;
  const mem = navigator.deviceMemory || 4;
  return (coarse && small) || mem <= 2 ? 'low' : 'high';
}

export async function start(root) {
  const stage = $('c3d-stage');
  const TM = (window.__c3dT = { t0: performance.now(), marks: [] });
  const progress = (p, txt) => { TM.marks.push([Math.round(performance.now() - TM.t0), p]); const b = $('c3d-load-bar'); if (b) b.style.width = Math.round(p * 100) + '%'; if (txt) $('c3d-load-text').textContent = txt; };
  let quality = pickQuality();
  progress(0.08, 'Đang chuẩn bị khung vẽ…');
  await nextFrame();

  const renderer = new THREE.WebGLRenderer({ antialias: quality === 'high', powerPreference: 'high-performance' });
  const dpr = () => Math.min(window.devicePixelRatio || 1, quality === 'low' ? 1.25 : 1.75);
  renderer.setPixelRatio(dpr());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  stage.appendChild(renderer.domElement);
  renderer.domElement.setAttribute('aria-label', 'Khung xem 3D Đền Thánh Bác Trạch. Dùng các nút bên dưới để đến từng điểm tham quan.');
  renderer.domElement.setAttribute('role', 'img');
  renderer.domElement.tabIndex = 0;
  T.setAniso(Math.min(8, renderer.capabilities.getMaxAnisotropy()));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1600);
  camera.position.set(-48, 13, 82);
  const skyTex = T.sky();
  scene.background = skyTex;
  scene.fog = new THREE.Fog(0xc9d8e2, 160, 640);
  const fogExt = scene.fog;
  const bgInt = new THREE.Color(0x221b15);

  // ánh sáng ngoài trời
  const hemi = new THREE.HemisphereLight(0xd6e4f5, 0x6f6352, 1.05);
  const sun = new THREE.DirectionalLight(0xfff0dc, 2.5);
  sun.position.set(-70, 95, 85); sun.target.position.set(0, 0, -35);
  sun.castShadow = true;
  const sm = quality === 'low' ? 1024 : 2048;
  sun.shadow.mapSize.set(sm, sm);
  Object.assign(sun.shadow.camera, { left: -90, right: 90, top: 90, bottom: -90, near: 10, far: 330 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05;
  scene.add(hemi, sun, sun.target);

  progress(0.16, 'Đang vẽ hoạ tiết…');
  await nextFrame();
  const M = makeMaterials(quality);
  const envExt = null, envInt = null;

  progress(0.28, 'Đang dựng mặt tiền và hai tháp chuông…');
  await nextFrame();
  const ext = buildExterior(M);
  scene.add(ext.group);
  const door = buildMainDoor(M); scene.add(door);

  progress(0.5, 'Đang dựng khuôn viên, quảng trường…');
  await nextFrame();
  const site = buildSite(M); scene.add(site);

  progress(0.66, 'Đang dựng lòng nhà thờ và gian cung thánh…');
  await nextFrame();
  const int = buildInterior(M, quality);
  scene.add(int.group);
  { // giá vẽ trưng ảnh của Xứ đoàn ở tiền đường (ảnh của chính Xứ đoàn)
    const g = new THREE.Group(); g.position.set(-4.3, F, -8.2); g.rotation.y = 0.55;
    const wood = M.pew, gold = M.gold;
    const leg = new THREE.BoxGeometry(0.07, 2.5, 0.07);
    for (const [x, z, r] of [[-0.55, 0, 0.12], [0.55, 0, -0.12], [0, -0.5, 0]]) { const m = new THREE.Mesh(leg, wood); m.position.set(x, 1.2, z); m.rotation.set(z ? 0.35 : -0.08, 0, r); g.add(m); }
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.86, 1.3, 0.06), gold); frame.position.set(0, 1.75, 0.1); frame.rotation.x = -0.08; g.add(frame);
    const photoMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.13), photoMat); pic.position.set(0, 1.75, 0.135); pic.rotation.x = -0.08; g.add(pic);
    const cap = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.22), new THREE.MeshLambertMaterial({ map: T.plaque('Xứ đoàn TNTT Giuse Đặng Đình Viên', 512, 64, '#7a1f17', '#f3e3b0') }));
    cap.position.set(0, 1.0, 0.16); cap.rotation.x = -0.08; g.add(cap);
    int.group.add(g);
    new THREE.TextureLoader().load('assets/img/photos/hoa-man-coi-tap-the.jpg', (t) => { t.colorSpace = THREE.SRGBColorSpace; photoMat.map = t; photoMat.needsUpdate = true; try { invalidate(); } catch (e) { /* chưa sẵn sàng */ } });
    int.colliders.rects.push([-5.3, -9.0, -3.3, -7.4]);
  }
  // bộ đèn cố định cho cả hai chế độ (đổi cường độ/màu, không bật tắt → không phải biên dịch lại shader)
  const pls = int.lights.map((d) => { const p = new THREE.PointLight(d.color, 0, d.distance, 1.5); p.position.set(...d.pos); p.userData.base = d.intensity; scene.add(p); return p; });
  const LX = { sky: new THREE.Color(0xd6e4f5), gnd: new THREE.Color(0x7d7262), hi: 1.25, sc: new THREE.Color(0xfff0dc), si: 2.5, sp: new THREE.Vector3(-70, 95, 85), st: new THREE.Vector3(0, 0, -35), ex: 0.88 };
  const LI = { sky: new THREE.Color(0xfff3df), gnd: new THREE.Color(0x8a6a4e), hi: 1.45, sc: new THREE.Color(0xfff1d8), si: 1.2, sp: new THREE.Vector3(8, 40, -22), st: new THREE.Vector3(0, 0, -45), ex: 1.0 };

  progress(0.8, 'Đang chuẩn bị đồ hoạ (lần đầu có thể mất vài giây)…');
  await nextFrame();
  int.group.visible = true;
  try { if (renderer.compileAsync) await renderer.compileAsync(scene, camera); else renderer.compile(scene, camera); } catch (e) { /* bỏ qua */ }
  int.group.visible = false;

  // điều khiển ngắm ngoài
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.minDistance = 9; controls.maxDistance = 240;
  controls.maxPolarAngle = 1.5; controls.autoRotateSpeed = 0.5;
  controls.target.set(0, 20, -16);
  controls.zoomSpeed = 0.9; controls.panSpeed = 0.8;
  controls.update();

  const walker = new Walker(camera, renderer.domElement, $('c3d-joy'));
  walker.col = int.colliders;

  // ---- vòng vẽ (chỉ vẽ khi cần) ----
  let needs = 3, running = false, raf = 0, last = 0, dragging = false, mode = 'orbit', busy = false, anims = [], visible = true;
  // độ phân giải tự thích ứng: máy yếu thì giảm pixel ratio khi đang tương tác
  let dprScale = 1, fAcc = 0, fN = 0, adaptive = true;
  const adapt = (ms) => {
    if (!adaptive || ms > 250 || document.visibilityState !== 'visible') return;
    fAcc += ms; fN++;
    if (fN < 24) return;
    const avg = fAcc / fN; fAcc = fN = 0;
    const old = dprScale;
    if (avg > 31 && dprScale > 0.55) dprScale = Math.max(0.55, dprScale - 0.15);
    else if (avg < 19 && dprScale < 1) dprScale = Math.min(1, dprScale + 0.1);
    if (old !== dprScale) { renderer.setPixelRatio(dpr() * dprScale); resize(); }
  };
  const loop = (now) => {
    const rawMs = now - last;
    const dt = Math.min(0.05, rawMs / 1000 || 0.016); last = now;
    if (needs > 0 || anims.length || dragging) adapt(rawMs);
    let active = false;
    if (anims.length) { active = true; anims = anims.filter((a) => a.step(dt)); }
    if (mode === 'orbit' && !busy) { if (controls.update()) active = true; if (controls.autoRotate) active = true; clampOrbit(); }
    else if (mode === 'walk' && !busy) { if (walker.update(dt)) active = true; if (walker.active) active = true; }
    if (active || dragging) needs = Math.max(needs, 2);
    if (needs > 0) { renderer.render(scene, camera); needs--; }
    if ((needs > 0 || active || dragging) && visible && !document.hidden) raf = requestAnimationFrame(loop); else running = false;
  };
  const invalidate = (n = 2) => { needs = Math.max(needs, n); if (!running && visible && !document.hidden) { running = true; last = performance.now(); raf = requestAnimationFrame(loop); } };
  controls.addEventListener('change', () => invalidate());
  controls.addEventListener('start', () => { dragging = true; invalidate(); });
  controls.addEventListener('end', () => { dragging = false; invalidate(); });
  walker.onChange = () => invalidate();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) invalidate(); });
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) invalidate(); }).observe(root);

  function clampOrbit() {
    const t = controls.target;
    t.x = clamp(t.x, -70, 70); t.y = clamp(t.y, 1, 48); t.z = clamp(t.z, -120, 110);
    if (camera.position.y < 1.6) camera.position.y = 1.6;
  }

  const resize = () => {
    const w = stage.clientWidth || 1, h = stage.clientHeight || 1;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? (mode === 'walk' ? 70 : 62) : (mode === 'walk' ? 58 : 50);
    camera.updateProjectionMatrix(); invalidate();
  };
  new ResizeObserver(resize).observe(stage); resize();

  // ---- hoạt cảnh ----
  const animate = (dur, fn) => new Promise((res) => {
    let t = 0; fn(0);
    anims.push({ step: (dt) => { t = Math.min(1, t + dt / dur); fn(t); if (t >= 1) { res(); return false; } return true; } });
    invalidate();
  });
  const fade = (on) => new Promise((res) => { $('c3d-fade').classList.toggle('on', on); setTimeout(res, matchMedia('(prefers-reduced-motion: reduce)').matches ? 30 : 360); });
  const tweenOrbit = (pos, target, dur = 1.6) => {
    const p0 = camera.position.clone(), t0 = controls.target.clone(), p1 = new THREE.Vector3(...pos), t1 = new THREE.Vector3(...target);
    return animate(dur, (t) => { const k = ease(t); camera.position.lerpVectors(p0, p1, k); controls.target.lerpVectors(t0, t1, k); camera.lookAt(controls.target); });
  };
  const tweenWalk = (x, z, yaw, pitch, dur = 1.8) => {
    const x0 = walker.x, z0 = walker.z, y0 = walker.yaw, p0 = walker.pitch;
    let dy = yaw - y0; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    const dist = Math.hypot(x - x0, z - z0); dur = clamp(dist / 9, 0.9, 4.5);
    return animate(dur, (t) => { const k = ease(t); walker.x = lerp(x0, x, k); walker.z = lerp(z0, z, k); walker.yaw = y0 + dy * k; walker.pitch = lerp(p0, pitch, k); walker.update(0.016); walker.apply(); });
  };

  // ánh sáng trong/ngoài: k=0 ngoài, 1 trong
  const setLightMix = (k) => {
    hemi.color.lerpColors(LX.sky, LI.sky, k); hemi.groundColor.lerpColors(LX.gnd, LI.gnd, k); hemi.intensity = lerp(LX.hi, LI.hi, k);
    sun.color.lerpColors(LX.sc, LI.sc, k); sun.intensity = lerp(LX.si, LI.si, k);
    sun.position.lerpVectors(LX.sp, LI.sp, k); sun.target.position.lerpVectors(LX.st, LI.st, k); sun.target.updateMatrixWorld();
    for (const p of pls) p.intensity = p.userData.base * k;
    renderer.toneMappingExposure = lerp(LX.ex, LI.ex, k);
  };
  const setOrbitScene = () => {
    mode = 'orbit'; root.dataset.mode = 'orbit';
    ext.group.visible = true; site.visible = true; door.visible = true; int.group.visible = false;
    setLightMix(0); scene.environment = envExt; scene.background = skyTex; fogExt.near = 160; fogExt.far = 640;
    walker.disable(); controls.enabled = true; door.userData.setOpen(0);
    if (sun.castShadow) renderer.shadowMap.needsUpdate = true;
    updateModeButtons(); resize();
  };
  const setWalkScene = () => {
    mode = 'walk'; root.dataset.mode = 'walk';
    ext.group.visible = false; site.visible = false; int.group.visible = true;
    setLightMix(1); scene.environment = envInt; scene.background = bgInt; fogExt.near = 1e4; fogExt.far = 2e4;
    controls.enabled = false; controls.autoRotate = false; updateRotate();
    door.userData.setOpen(0);
    walker.enable(); updateModeButtons(); resize();
  };

  async function enterChurch() {
    if (mode === 'walk' || busy) return;
    busy = true; controls.autoRotate = false; updateRotate(); controls.enabled = false;
    int.group.visible = true; scene.environment = envExt;
    await tweenOrbit([0, F + 1.7, 24], [0, F + 1.75, -20], 1.7);
    await animate(1.2, (t) => { const k = ease(t); door.userData.setOpen(k); camera.position.set(0, F + 1.7, lerp(24, 7, k)); camera.lookAt(0, F + 1.72, -20); });
    await animate(1.6, (t) => {
      const k = ease(t), z = lerp(7, -4.5, k);
      camera.position.set(0, F + 1.66, z); camera.lookAt(0, F + 1.7 + k * 0.6, -20);
      const m = clamp((2.5 - z) / 4.5, 0, 1); setLightMix(m); scene.environment = m > 0.5 ? envInt : envExt;
      if (m > 0.5) { scene.background = bgInt; fogExt.near = 1e4; fogExt.far = 2e4; }
    });
    walker.setPose(0, -4.5, 0, Math.atan2(0.6, 24.5));
    setWalkScene();
    busy = false; invalidate();
  }
  async function exitChurch(pose) {
    if (mode === 'orbit' || busy) return;
    busy = true; await fade(true);
    setOrbitScene();
    const hs = pose || HOTSPOTS.find((h) => h.id === 'cua-chinh');
    camera.position.set(...hs.cam); controls.target.set(...hs.target); controls.update();
    invalidate(3); await nextFrame(); await fade(false);
    busy = false; invalidate();
  }

  // ---- giao diện ----
  const info = $('c3d-info');
  const showInfo = (h) => {
    if (!h) { info.hidden = true; root.classList.remove('has-info'); return; }
    $('c3d-info-title').textContent = h.title; $('c3d-info-text').textContent = h.text;
    info.hidden = false; root.classList.add('has-info');
  };
  $('c3d-info-close').addEventListener('click', () => { showInfo(null); markHot(null); });
  const hot = $('c3d-hot'); const chips = {};
  for (const h of HOTSPOTS) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'c3d-chip'; b.dataset.mode = h.mode;
    b.innerHTML = '<span class="k" aria-hidden="true"></span>' + h.label;
    b.setAttribute('aria-label', h.label + (h.mode === 'walk' ? ' (bên trong)' : ' (bên ngoài)'));
    b.addEventListener('click', () => goHotspot(h));
    hot.appendChild(b); chips[h.id] = b;
  }
  const markHot = (id) => { for (const k in chips) chips[k].setAttribute('aria-current', k === id ? 'true' : 'false'); };
  async function goHotspot(h) {
    if (busy) return;
    markHot(h.id); showInfo(h);
    if (h.mode === 'orbit') {
      if (mode === 'walk') await exitChurch(h);
      else { busy = true; controls.enabled = false; await tweenOrbit(h.cam, h.target, 1.8); controls.enabled = true; busy = false; }
    } else {
      if (mode === 'orbit') await enterChurch();
      busy = true; await tweenWalk(h.pos[0], h.pos[1], h.yaw, h.pitch); busy = false;
    }
    invalidate();
  }
  const modeBtns = root.querySelectorAll('[data-mode]');
  function updateModeButtons() { modeBtns.forEach((b) => { if (b.classList.contains('c3d-btn')) b.setAttribute('aria-pressed', b.dataset.mode === mode ? 'true' : 'false'); }); $('c3d-rotate').hidden = mode !== 'orbit'; }
  modeBtns.forEach((b) => { if (!b.classList.contains('c3d-btn')) return; b.addEventListener('click', () => {
    if (b.dataset.mode === 'walk') { if (mode === 'orbit') { markHot('long-nha-tho'); showInfo(HOTSPOTS.find((h) => h.id === 'long-nha-tho')); enterChurch(); } }
    else if (mode === 'walk') { markHot(null); showInfo(null); exitChurch(HOTSPOTS[0]); }
  }); });
  const rot = $('c3d-rotate');
  function updateRotate() { rot.setAttribute('aria-pressed', controls.autoRotate ? 'true' : 'false'); }
  rot.addEventListener('click', () => { controls.autoRotate = !controls.autoRotate; updateRotate(); invalidate(); });

  // Mục 73: Đổi ánh sáng thời gian (Ban ngày / Hoàng hôn / Đêm đèn hoa)
  const timeBtn = $('c3d-time');
  const TOD = [
    { key: 'day', label: '☀ Ban ngày', sky: 0xd6e4f5, gnd: 0x7d7262, hi: 1.25, sc: 0xfff0dc, si: 2.5, fog: 0xc9d8e2, bg: null, ex: 0.88, plMul: 0 },
    { key: 'sunset', label: '🌅 Hoàng hôn', sky: 0xffb38a, gnd: 0x4d342b, hi: 0.95, sc: 0xff9452, si: 2.1, fog: 0xd99b7c, bg: 0x3b242c, ex: 0.92, plMul: 0.55 },
    { key: 'night', label: '🌙 Đêm đèn hoa', sky: 0x1b2742, gnd: 0x12151e, hi: 0.55, sc: 0x7ea2dc, si: 0.65, fog: 0x131a2a, bg: 0x0e1424, ex: 0.98, plMul: 1.35 }
  ];
  let todIdx = 0;
  function applyTod(i) {
    todIdx = i % TOD.length;
    const t = TOD[todIdx];
    if (timeBtn) { timeBtn.textContent = t.label; timeBtn.dataset.tod = t.key; }
    if (mode === 'orbit') {
      scene.background = t.bg ? new THREE.Color(t.bg) : skyTex;
      if (fogExt) fogExt.color.setHex(t.fog);
      hemi.color.setHex(t.sky); hemi.groundColor.setHex(t.gnd); hemi.intensity = t.hi;
      sun.color.setHex(t.sc); sun.intensity = t.si;
      renderer.toneMappingExposure = t.ex;
      pls.forEach((p) => { p.intensity = (p.userData.base || 1) * t.plMul; });
      invalidate(4);
    }
  }
  if (timeBtn) timeBtn.addEventListener('click', () => applyTod(todIdx + 1));

  // Mục 76: Chụp bưu thiếp 3D (PNG Postcard)
  const snapBtn = $('c3d-snap');
  if (snapBtn) snapBtn.addEventListener('click', () => {
    renderer.render(scene, camera);
    const src = renderer.domElement;
    const out = document.createElement('canvas');
    out.width = src.width; out.height = src.height + 76;
    const ctx = out.getContext('2d');
    ctx.fillStyle = '#fbf8f3'; ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(src, 0, 0);
    ctx.fillStyle = '#c8161d'; ctx.fillRect(0, src.height, out.width, 5);
    ctx.fillStyle = '#1f1b17'; ctx.font = '700 ' + Math.max(18, Math.round(out.width * 0.022)) + 'px Georgia, serif';
    ctx.fillText('Đền Thánh kính Lòng Chúa Thương Xót Bác Trạch · Mô hình 3D', 24, src.height + 46);
    const a = document.createElement('a');
    a.download = 'buu-thiep-den-thanh-bac-trach-3d.png';
    a.href = out.toDataURL('image/png');
    a.click();
    if (window.__TNTT && window.__TNTT.toast) window.__TNTT.toast('Đã lưu bưu thiếp Đền Thánh 3D!');
  });
  // toàn màn hình (iOS: giả lập bằng CSS)
  $('c3d-fs').addEventListener('click', () => {
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (fsEl) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    if (root.classList.contains('is-fs')) { root.classList.remove('is-fs'); document.documentElement.style.overflow = ''; fsChange(); return; }
    const req = root.requestFullscreen || root.webkitRequestFullscreen;
    const pseudo = () => { root.classList.add('is-fs'); document.documentElement.style.overflow = 'hidden'; fsChange(); };
    if (req) { try { const p = req.call(root); if (p && p.catch) p.catch(pseudo); } catch (e) { pseudo(); } } else pseudo();
  });
  const fsChange = () => { const on = !!(document.fullscreenElement || document.webkitFullscreenElement) || root.classList.contains('is-fs'); $('c3d-fs').setAttribute('aria-label', on ? 'Thoát toàn màn hình' : 'Toàn màn hình'); setTimeout(resize, 60); };
  document.addEventListener('fullscreenchange', fsChange); document.addEventListener('webkitfullscreenchange', fsChange);
  // hướng dẫn
  const help = $('c3d-help');
  const openHelp = (on) => { help.hidden = !on; if (on) $('c3d-help-close').focus(); else $('c3d-help-btn').focus(); };
  $('c3d-help-btn').addEventListener('click', () => openHelp(help.hidden));
  $('c3d-help-close').addEventListener('click', () => openHelp(false));
  help.addEventListener('click', (e) => { if (e.target === help) openHelp(false); });
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!help.hidden) openHelp(false); else if (root.classList.contains('is-fs')) $('c3d-fs').click(); } });
  const qb = $('c3d-quality');
  const setQ = (q) => {
    quality = q; qb.setAttribute('aria-pressed', q === 'low' ? 'true' : 'false');
    dprScale = 1; renderer.setPixelRatio(dpr()); resize();
    try { localStorage.setItem('c3d-quality', q); } catch (e) { /* bỏ qua */ }
    invalidate();
  };
  qb.addEventListener('click', () => setQ(quality === 'low' ? 'high' : 'low'));
  qb.setAttribute('aria-pressed', quality === 'low' ? 'true' : 'false');

  // khởi đầu
  setOrbitScene();
  renderer.shadowMap.needsUpdate = true;
  try { renderer.compile(scene, camera); } catch (e) { /* bỏ qua */ }
  progress(1, 'Xong');
  root.dataset.state = 'ready';
  const touch = matchMedia('(pointer: coarse)').matches;
  showInfo({ title: 'Chào mừng bạn đến Đền Thánh Bác Trạch', text: touch ? 'Vuốt để xoay, chụm hai ngón để phóng to. Chọn điểm tham quan bên dưới hoặc bấm “Vào bên trong”.' : 'Kéo chuột để xoay, lăn chuột để phóng to. Chọn một điểm tham quan bên dưới, hoặc bấm “Vào bên trong” để bước qua cửa chính.' });
  if (touch) setTimeout(() => { if ($('c3d-info-title').textContent.startsWith('Chào mừng')) showInfo(null); }, 9000);
  invalidate(4);

  // dùng cho kiểm thử tự động
  window.__c3d = {
    renderer, scene, camera, controls, walker, M,
    get mode() { return mode; }, get busy() { return busy; },
    go: (id) => goHotspot(HOTSPOTS.find((h) => h.id === id)),
    enter: enterChurch, exit: exitChurch,
    view: (pos, target) => { camera.position.set(...pos); controls.target.set(...target); controls.update(); invalidate(3); },
    walkTo: (x, z, yaw = 0, pitch = 0) => { walker.setPose(x, z, yaw, pitch); invalidate(3); },
    stats: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geos: renderer.info.memory.geometries, tex: renderer.info.memory.textures, extTris: ext.tris, intTris: int.tris }),
    render: () => { renderer.render(scene, camera); return renderer.info.render.calls; },
    fixDpr: () => { adaptive = false; dprScale = 1; renderer.setPixelRatio(dpr()); resize(); },
  };
}
