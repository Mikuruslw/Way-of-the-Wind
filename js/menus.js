// --- Menu, Shop (Levels) & Settings Logic ---
const LEVEL_CATALOG = [
  { biomeIdx: 0, name: 'Kokiri Forest', desc: '4 stages • 100 pts', price: 0 },
  { biomeIdx: 1, name: 'Hyrule Field', desc: 'Ranch timber • 50+ pts', price: 0 },
  { biomeIdx: 2, name: 'Kakariko Village', desc: 'Village houses • 100+ pts', price: 0 },
  { biomeIdx: 3, name: 'Death Mountain', desc: 'Magma stone • 150+ pts', price: 0 },
  { biomeIdx: 4, name: "Zora's Domain", desc: 'Waterfalls • 200+ pts', price: 0 },
  { biomeIdx: 5, name: 'Gerudo Valley', desc: 'Sandstone • 250+ pts', price: 0 },
  { biomeIdx: 6, name: 'Hyrule Castle', desc: "Ganon's towers • 300+ pts", price: 0 }
];

let activeCarouselIdx = 0;
const carouselDotsEl = document.getElementById('carousel-dots');

function scrollToLevel(idx) {
  activeCarouselIdx = Math.max(0, Math.min(LEVEL_CATALOG.length - 1, idx));
  const card = shopItemsEl.children[activeCarouselIdx];
  if (card) {
    shopItemsEl.scrollTo({ left: card.offsetLeft - shopItemsEl.offsetLeft, behavior: 'smooth' });
  }
  updateCarouselDots();
}

function updateCarouselDots() {
  const dots = carouselDotsEl.children;
  for (let i = 0; i < dots.length; i++) {
    dots[i].classList.toggle('active', i === activeCarouselIdx);
  }
}

document.getElementById('carousel-prev').addEventListener('click', () => {
  scrollToLevel(activeCarouselIdx - 1);
});
document.getElementById('carousel-next').addEventListener('click', () => {
  scrollToLevel(activeCarouselIdx + 1);
});
shopItemsEl.addEventListener('scroll', () => {
  if (!shopItemsEl.clientWidth) return;
  const idx = Math.round(shopItemsEl.scrollLeft / shopItemsEl.clientWidth);
  if (idx !== activeCarouselIdx && idx >= 0 && idx < LEVEL_CATALOG.length) {
    activeCarouselIdx = idx;
    updateCarouselDots();
  }
});

function renderShop() {
  shopWalletEl.innerHTML = `<svg class="px-ico" viewBox="0 0 16 16" shape-rendering="crispEdges"><polygon points="8,0 13,4 13,12 8,16 3,12 3,4" fill="#082411"/><polygon points="8,1 12,4 12,12 8,15 4,12 4,4" fill="#1cd44d"/><polygon points="8,1 12,4 8,4 5,6 4,4" fill="#92ffb0"/><rect x="5" y="3" width="2" height="2" fill="#d6ffe2"/><polygon points="10,4 12,4 12,12 8,15 8,12 10,10" fill="#0d8a2d"/><polygon points="8,4 10,5 10,11 8,12 6,11 6,5" fill="#2be85d"/><rect x="7" y="5" width="1" height="4" fill="#92ffb0"/></svg><span>${saveData.bankedRupees}</span>`;
  shopItemsEl.innerHTML = '';
  carouselDotsEl.innerHTML = '';

  LEVEL_CATALOG.forEach((lvl, idx) => {
    const card = document.createElement('div');
    card.className = 'level-card';

    const img = document.createElement('img');
    img.className = 'level-art';
    img.src = BIOMES[lvl.biomeIdx].bgSrc;
    img.alt = lvl.name;

    const title = document.createElement('h4');
    title.textContent = lvl.name;

    const lvlSave = getLevelSave(BIOMES[lvl.biomeIdx].id);
    const desc = document.createElement('p');
    desc.textContent = lvl.desc;

    const metaRow = document.createElement('div');
    metaRow.className = 'level-meta-row';
    const hBadge = document.createElement('span');
    hBadge.className = 'level-badge hearts';
    hBadge.innerHTML = `<svg class="px-ico" viewBox="0 0 16 16" shape-rendering="crispEdges"><path d="M3,2 H6 V3 H7 V4 H9 V3 H10 V2 H13 V3 H14 V4 H15 V8 H14 V9 H13 V10 H12 V11 H11 V12 H10 V13 H9 V14 H7 V13 H6 V12 H5 V11 H4 V10 H3 V9 H2 V8 H1 V4 H2 V3 H3 Z" fill="#1a0a0a"/><path d="M3,3 H6 V4 H7 V5 H9 V4 H10 V3 H13 V4 H14 V8 H13 V9 H12 V10 H11 V11 H10 V12 H9 V13 H7 V12 H6 V11 H5 V10 H4 V9 H3 V8 H2 V4 H3 Z" fill="#d61e2e"/><path d="M12,4 H14 V8 H13 V9 H12 V10 H11 V11 H10 V12 H9 V13 H8 V12 H9 V11 H10 V10 H11 V9 H12 V8 H13 V5 H12 Z" fill="#9e101f"/><rect x="3" y="4" width="2" height="1" fill="#ff8e99"/><rect x="3" y="5" width="2" height="2" fill="#ffffff"/><rect x="4" y="4" width="1" height="1" fill="#ffffff"/></svg><span>${lvlSave.maxHearts}/10</span>`;
    const bBadge = document.createElement('span');
    bBadge.className = 'level-badge';
    bBadge.textContent = `★ BEST ${lvlSave.bestScore}`;
    metaRow.appendChild(hBadge);
    metaRow.appendChild(bBadge);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pixel-btn primary';
    btn.style.width = '100%';
    btn.style.fontSize = '14px';
    btn.style.padding = '10px';
    btn.textContent = 'FREE • PLAY';
    btn.addEventListener('click', () => {
      startGame(lvl.biomeIdx);
    });

    card.appendChild(img);
    card.appendChild(title);
    card.appendChild(desc);
    card.appendChild(metaRow);
    card.appendChild(btn);
    shopItemsEl.appendChild(card);

    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'carousel-dot' + (idx === activeCarouselIdx ? ' active' : '');
    dot.setAttribute('aria-label', lvl.name);
    dot.addEventListener('click', () => scrollToLevel(idx));
    carouselDotsEl.appendChild(dot);
  });
}

let resetConfirmTimer = null;
function renderSettings() {
  const sBtn = document.getElementById('set-sound');
  sBtn.textContent = saveData.soundOn ? 'ON' : 'OFF';
  sBtn.classList.toggle('off', !saveData.soundOn);

  const shBtn = document.getElementById('set-shake');
  shBtn.textContent = saveData.shakeOn ? 'ON' : 'OFF';
  shBtn.classList.toggle('off', !saveData.shakeOn);

  const dBtn = document.getElementById('set-diff');
  const dDesc = document.getElementById('set-diff-desc');
  dBtn.textContent = saveData.difficulty.toUpperCase();
  dDesc.textContent =
    saveData.difficulty === 'chill' ? 'Wider gaps & gentler speed' :
    saveData.difficulty === 'hero' ? 'Faster speed & tighter gaps' :
    'Balanced arcade physics';
}

document.getElementById('btn-play').addEventListener('click', () => startGame(0));
(function wireDevWarp() {
  const devBtn = document.getElementById('dev-warp-btn');
  const devPanel = document.getElementById('dev-warp-panel');
  if (devBtn && devPanel) {
    devBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      devPanel.classList.toggle('hidden');
    });
    devPanel.querySelectorAll('.dev-stage-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        startAtKokiriStage(Number(btn.dataset.stage || 0));
      });
    });
  }
})();
document.getElementById('btn-retry').addEventListener('click', () => startGame(startBiomeIdx));
document.getElementById('btn-go-menu').addEventListener('click', () => {
  ensureAudio();
  showMenu();
  openWorldMap();
});

document.getElementById('btn-shop').addEventListener('click', () => {
  ensureAudio();
  renderShop();
  openModalAnimated(shopModal);
});
document.getElementById('btn-close-shop').addEventListener('click', () => {
  closeModalAnimated(shopModal);
});

document.getElementById('btn-settings').addEventListener('click', () => {
  ensureAudio();
  renderSettings();
  openModalAnimated(settingsModal);
});
document.getElementById('btn-close-settings').addEventListener('click', () => {
  closeModalAnimated(settingsModal);
});

document.getElementById('set-sound').addEventListener('click', () => {
  setSoundEnabled(!saveData.soundOn);
  if (!muted) {
    ensureAudio();
  }
});

document.getElementById('set-shake').addEventListener('click', () => {
  saveData.shakeOn = !saveData.shakeOn;
  persistSave();
  renderSettings();
});

document.getElementById('set-diff').addEventListener('click', () => {
  const order = ['chill', 'normal', 'hero'];
  const next = order[(order.indexOf(saveData.difficulty) + 1) % order.length];
  saveData.difficulty = next;
  persistSave();
  renderSettings();
});

const resetBtn = document.getElementById('set-reset');
resetBtn.addEventListener('click', () => {
  if (resetBtn.dataset.confirm === '1') {
    bestScore = 0;
    saveData = {
      ...makeDefaultSlot(true),
      soundOn: saveData.soundOn,
      shakeOn: saveData.shakeOn,
      difficulty: saveData.difficulty
    };
    persistSave();
    resetGame();
    syncOverlays();
    resetBtn.dataset.confirm = '0';
    resetBtn.textContent = 'CLEARED!';
    setTimeout(() => { resetBtn.textContent = 'RESET'; }, 1200);
  } else {
    resetBtn.dataset.confirm = '1';
    resetBtn.textContent = 'CONFIRM?';
    clearTimeout(resetConfirmTimer);
    resetConfirmTimer = setTimeout(() => {
      resetBtn.dataset.confirm = '0';
      resetBtn.textContent = 'RESET';
    }, 2500);
  }
});

// --- Ocarina of Time Collage Start Screen ---
const startScreenEl = document.getElementById('start-screen');
const titleBgCanvas = document.getElementById('title-bg-canvas');
const titleBgCtx = titleBgCanvas ? titleBgCanvas.getContext('2d') : null;
let titleAnimRaf = null;
const titleLogoImg = new Image();
titleLogoImg.src = "assets/images/img_0332.png";
const LOGO_LEAVES = [
  { x: 32, y: 66, vx: 16, vy: 9, phase: 0.2, size: 4 },
  { x: 305, y: 120, vx: 14, vy: 7, phase: 1.7, size: 4 },
  { x: 66, y: 245, vx: 19, vy: 8, phase: 2.9, size: 3.5 },
  { x: 275, y: 258, vx: 15, vy: 10, phase: 4.1, size: 4 },
  { x: 175, y: 38, vx: 13, vy: 6, phase: 5.0, size: 3 },
  { x: 110, y: 288, vx: 17, vy: 7, phase: 3.4, size: 3.5 }
];
const LOGO_SPARKLES = [
  { x: 180, y: 52, phase: 0.0, gold: true },
  { x: 78, y: 102, phase: 0.9, gold: true },
  { x: 286, y: 98, phase: 1.8, gold: false },
  { x: 44, y: 186, phase: 2.5, gold: true },
  { x: 316, y: 184, phase: 3.2, gold: false },
  { x: 136, y: 172, phase: 4.1, gold: true },
  { x: 228, y: 162, phase: 5.0, gold: true },
  { x: 94, y: 272, phase: 1.3, gold: false },
  { x: 268, y: 274, phase: 2.8, gold: true },
  { x: 180, y: 306, phase: 4.6, gold: true }
];

function drawLogoFx(t) {
  if (!titleBgCtx) return;
  const w = titleBgCanvas.width;
  const logoW = 332;
  const logoH = Math.round(logoW * 660 / 790);
  const lx0 = Math.round((w - logoW) * 0.5);
  const ly0 = Math.round(58 + Math.sin(t * 1.5) * 4);

  // Draw transparent pixel-art Way of the Wind logo directly on titleBgCanvas
  if (titleLogoImg.complete && titleLogoImg.naturalWidth > 0) {
    titleBgCtx.drawImage(titleLogoImg, lx0, ly0, logoW, logoH);
  }

  // 1. Animated pixel wind swirls curling around the emblem
  const gusts = [
    { yBase: 172, dir: 1, speed: 0.65, phase: 0.0, color: '110, 236, 214' },
    { yBase: 224, dir: -1, speed: 0.55, phase: 2.1, color: '140, 248, 224' },
    { yBase: 84, dir: 1, speed: 0.45, phase: 4.2, color: '155, 242, 232' }
  ];
  for (const g of gusts) {
    const prog = ((t * g.speed + g.phase) % 2.4) / 2.4;
    const fade = Math.sin(prog * Math.PI);
    if (fade <= 0.04) continue;
    const startX = g.dir > 0 ? -16 + prog * (w + 32) : w + 16 - prog * (w + 32);
    for (let s = 0; s < 16; s++) {
      const frac = s / 16;
      const px = Math.round((startX - g.dir * s * 4.5) / 2) * 2;
      const curl = s > 11 ? Math.sin((s - 11) * 0.9) * 5 : 0;
      const py = Math.round((g.yBase + Math.sin(t * 3.2 + s * 0.45 + g.phase) * 7 + curl) / 2) * 2;
      const a = fade * (1 - frac * 0.85) * 0.55;
      titleBgCtx.fillStyle = `rgba(${g.color}, ${a.toFixed(2)})`;
      titleBgCtx.fillRect(px, py, 3, 2);
    }
  }

  // 2. Drifting pixel-art green leaves
  for (const lf of LOGO_LEAVES) {
    const fx = ((lf.x + t * lf.vx) % (w + 24)) - 12;
    const fy = ((lf.y + t * lf.vy + Math.sin(t * 2.4 + lf.phase) * 9) % 360) + 12;
    const rot = Math.sin(t * 2.8 + lf.phase) * 0.7;
    titleBgCtx.save();
    titleBgCtx.translate(fx, fy);
    titleBgCtx.rotate(rot);
    titleBgCtx.fillStyle = '#2d6e2e';
    titleBgCtx.fillRect(-lf.size, -lf.size * 0.45, lf.size * 2, lf.size * 0.9);
    titleBgCtx.fillStyle = '#7cd458';
    titleBgCtx.fillRect(-lf.size + 1, -lf.size * 0.3, lf.size * 1.5, lf.size * 0.55);
    titleBgCtx.restore();
  }

  // 3. Twinkling 4-point pixel sparkles
  for (const sp of LOGO_SPARKLES) {
    const pulse = Math.max(0, Math.sin(t * 3.1 + sp.phase));
    if (pulse < 0.25) continue;
    const sz = Math.round(pulse * 4);
    const cx = Math.round(sp.x);
    const cy = Math.round(sp.y + Math.sin(t * 1.8 + sp.phase) * 2);
    titleBgCtx.fillStyle = sp.gold
      ? `rgba(255, 240, 145, ${(pulse * 0.92).toFixed(2)})`
      : `rgba(175, 255, 238, ${(pulse * 0.88).toFixed(2)})`;
    titleBgCtx.fillRect(cx - sz, cy - 1, sz * 2 + 1, 2);
    titleBgCtx.fillRect(cx - 1, cy - sz, 2, sz * 2 + 1);
  }
}

const TITLE_MOTES = Array.from({ length: 26 }, (_, i) => ({
  x: ((i * 73) % 360),
  y: ((i * 137) % 640),
  r: 1.4 + (i % 4) * 0.75,
  speedY: 12 + (i % 5) * 5,
  swayAmp: 8 + (i % 4) * 5,
  phase: i * 0.65,
  gold: i % 3 === 0
}));

function drawTitleBackground(now) {
  if (!titleBgCtx || startScreenEl.classList.contains('hidden')) {
    titleAnimRaf = null;
    return;
  }
  const t = now * 0.001;
  const w = titleBgCanvas.width;
  const h = titleBgCanvas.height;

  // 1. Minish Cap sunlit sky & Kokiri canopy backdrop
  const skyGrad = titleBgCtx.createLinearGradient(0, 0, 0, h);
  skyGrad.addColorStop(0, '#133824');
  skyGrad.addColorStop(0.45, '#1d5432');
  skyGrad.addColorStop(1, '#0c1f14');
  titleBgCtx.fillStyle = skyGrad;
  titleBgCtx.fillRect(0, 0, w, h);

  const kokiriBg = bgImages['kokiri'];
  if (kokiriBg && kokiriBg.complete && kokiriBg.naturalWidth > 0) {
    const scale = Math.max((w + 48) / kokiriBg.naturalWidth, h / kokiriBg.naturalHeight);
    const drawW = kokiriBg.naturalWidth * scale;
    const drawH = kokiriBg.naturalHeight * scale;
    const panX = -((t * 14) % (drawW - w)) - 0;
    const panY = (h - drawH) * 0.5 + Math.sin(t * 0.45) * 4;
    titleBgCtx.save();
    titleBgCtx.globalAlpha = 1;
    titleBgCtx.drawImage(kokiriBg, Math.min(0, Math.max(w - drawW, panX)), panY, drawW, drawH);
    titleBgCtx.restore();
  }

  // 2. Diagonal shimmering forest sunbeams
  titleBgCtx.save();
  for (let i = 0; i < 4; i++) {
    const beamX = 35 + i * 95 + Math.sin(t * 0.4 + i) * 14;
    const pulse = 0.08 + 0.05 * Math.sin(t * 0.9 + i * 1.4);
    const beamGrad = titleBgCtx.createLinearGradient(beamX, 0, beamX + 120, h * 0.85);
    beamGrad.addColorStop(0, `rgba(255, 244, 178, ${pulse * 1.4})`);
    beamGrad.addColorStop(0.6, `rgba(218, 248, 162, ${pulse * 0.7})`);
    beamGrad.addColorStop(1, 'rgba(218, 248, 162, 0)');
    titleBgCtx.fillStyle = beamGrad;
    titleBgCtx.beginPath();
    titleBgCtx.moveTo(beamX - 24, 0);
    titleBgCtx.lineTo(beamX + 36, 0);
    titleBgCtx.lineTo(beamX + 175, h * 0.9);
    titleBgCtx.lineTo(beamX + 85, h * 0.9);
    titleBgCtx.closePath();
    titleBgCtx.fill();
  }
  titleBgCtx.restore();

  // 3. Gliding Link & Owl across the sunlit canopy
  const owlKeys = ['owl_up', 'owl_mid_down', 'owl_down', 'owl_mid_up'];
  const frameIdx = Math.floor(t * 6.5) % 4;
  const spr = spriteImages[owlKeys[frameIdx]];
  const glideProgress = (t * 0.11) % 1;
  const birdX = -56 + glideProgress * (w + 112);
  const birdY = h * 0.56 + Math.sin(t * 2.1) * 16 + Math.cos(t * 0.85) * 8;
  const birdTilt = Math.cos(t * 2.1) * 0.1;

  if (spr && spr.complete && spr.naturalWidth > 0) {
    titleBgCtx.save();
    titleBgCtx.translate(birdX, birdY);
    titleBgCtx.rotate(birdTilt);
    const glow = titleBgCtx.createRadialGradient(0, 0, 6, 0, 0, 44);
    glow.addColorStop(0, 'rgba(255, 232, 145, 0.32)');
    glow.addColorStop(1, 'rgba(255, 232, 145, 0)');
    titleBgCtx.fillStyle = glow;
    titleBgCtx.beginPath();
    titleBgCtx.arc(0, 0, 44, 0, Math.PI * 2);
    titleBgCtx.fill();

    const s = 68 / 76;
    const dw = Math.round(spr.naturalWidth * s);
    const dh = Math.round(spr.naturalHeight * s);
    titleBgCtx.drawImage(spr, -dw / 2, -dh / 2, dw, dh);
    titleBgCtx.restore();
  }

  // 4. Drifting forest motes / fairy sparkles
  titleBgCtx.save();
  for (const m of TITLE_MOTES) {
    const my = ((m.y - t * m.speedY) % h + h) % h;
    const mx = m.x + Math.sin(t * 1.1 + m.phase) * m.swayAmp;
    const alpha = 0.35 + 0.4 * Math.sin(t * 2.2 + m.phase);
    titleBgCtx.fillStyle = m.gold
      ? `rgba(255, 232, 130, ${alpha.toFixed(2)})`
      : `rgba(170, 255, 195, ${alpha.toFixed(2)})`;
    titleBgCtx.beginPath();
    titleBgCtx.arc(mx, my, m.r, 0, Math.PI * 2);
    titleBgCtx.fill();
  }
  titleBgCtx.restore();

  drawLogoFx(t);
  titleAnimRaf = requestAnimationFrame(drawTitleBackground);
}

function initStartTitleBg() {
  if (titleAnimRaf) cancelAnimationFrame(titleAnimRaf);
  titleAnimRaf = requestAnimationFrame(drawTitleBackground);
}

const fileSelectEl = document.getElementById('file-select-screen');
const fsSlotsListEl = document.getElementById('fs-slots-list');
const changeFileBtn = document.getElementById('btn-change-file');
const nameEntryEl = document.getElementById('name-entry-screen');
const neNameBarEl = document.getElementById('ne-name-bar');
const neKeyboardEl = document.getElementById('ne-keyboard');
const fileDetailEl = document.getElementById('file-detail-screen');
const fdSlotPreviewEl = document.getElementById('fd-slot-preview');
const fdCopyPickerEl = document.getElementById('fd-copy-picker');
const fdCopyTargetsEl = document.getElementById('fd-copy-targets');
const modeSelectEl = document.getElementById('mode-select-screen');
const msSlotPreviewEl = document.getElementById('ms-slot-preview');
const msSoonToastEl = document.getElementById('ms-soon-toast');
const whiteFadeEl = document.getElementById('white-fade-overlay');

let pendingSlotIdx = 0;
let neText = '';
let neCaps = false;
let neShift = false;
let neMode = 'alpha';
let fdEraseTimer = null;
let msSoonTimer = null;

const skyUiCanvas = document.getElementById('sky-ui-bg');
const skyUiCtx = skyUiCanvas ? skyUiCanvas.getContext('2d') : null;
let skyUiRaf = null;
const SKY_CLOUDS = [
  { x: 18, y: 74, w: 96, s: 8.5, layer: 1 },
  { x: 210, y: 122, w: 118, s: 11.5, layer: 2 },
  { x: 84, y: 278, w: 134, s: 14.0, layer: 2 },
  { x: 248, y: 416, w: 108, s: 10.0, layer: 1 },
  { x: 28, y: 526, w: 126, s: 15.5, layer: 2 }
];
const SKY_FEATHERS = Array.from({ length: 14 }, (_, i) => ({
  x: (i * 47) % 360,
  y: (i * 71) % 640,
  speedX: 11 + (i % 3) * 5,
  speedY: 7 + (i % 2) * 5,
  phase: i * 0.85
}));

function drawZeldaSkyIsland(ctx, x, y, w, hasRuins, hasWaterfall, t) {
  // Lush emerald grass top with pixel overhangs
  ctx.fillStyle = '#73d448';
  ctx.fillRect(x, y, w, 5);
  ctx.fillStyle = '#4ea632';
  ctx.fillRect(x + 2, y + 5, w - 4, 4);
  for (let gx = x + 4; gx < x + w - 6; gx += 10) {
    ctx.fillRect(gx, y + 9, 4, 3);
  }

  // Tapered rocky cliff underside
  ctx.fillStyle = '#9c7146';
  ctx.fillRect(x + 4, y + 9, w - 8, 8);
  ctx.fillStyle = '#75502c';
  ctx.fillRect(x + 10, y + 17, w - 20, 8);
  ctx.fillStyle = '#523419';
  ctx.fillRect(x + 18, y + 25, w - 36, 7);
  if (w > 56) {
    ctx.fillRect(x + 26, y + 32, w - 52, 6);
  }

  // Ancient Hylian stone temple pillars & Triforce arch
  if (hasRuins) {
    const rx = x + Math.round(w * 0.28);
    ctx.fillStyle = '#d9d3bc';
    ctx.fillRect(rx, y - 18, 6, 18);
    ctx.fillRect(rx + 20, y - 18, 6, 18);
    ctx.fillStyle = '#b5ae96';
    ctx.fillRect(rx - 2, y - 22, 30, 5);
    // Golden Triforce crest atop ruin
    ctx.fillStyle = '#ffe57f';
    ctx.fillRect(rx + 11, y - 30, 4, 3);
    ctx.fillRect(rx + 9, y - 27, 8, 3);
    // Tiny emerald pine tree beside ruin
    const tx = x + Math.round(w * 0.72);
    ctx.fillStyle = '#593b1c';
    ctx.fillRect(tx + 2, y - 6, 3, 6);
    ctx.fillStyle = '#2d7a36';
    ctx.fillRect(tx, y - 13, 7, 7);
    ctx.fillStyle = '#52b848';
    ctx.fillRect(tx + 1, y - 17, 5, 4);
  }

  // Shimmering pixel waterfall cascading into the clouds
  if (hasWaterfall) {
    const wx = x + Math.round(w * 0.56);
    const flowShift = Math.floor(t * 10) % 6;
    ctx.fillStyle = '#6be2ff';
    ctx.fillRect(wx, y + 4, 6, 56);
    ctx.fillStyle = '#ffffff';
    for (let wy = y + 6 + flowShift; wy < y + 58; wy += 8) {
      ctx.fillRect(wx + 1, wy, 2, 4);
    }
    // Waterfall mist puffs
    ctx.fillStyle = '#e8faff';
    ctx.fillRect(wx - 4, y + 56, 14, 4);
  }
}

function drawSkyCloud(ctx, cx, cy, w, layer) {
  const topCol = layer === 1 ? '#e8f8ff' : '#ffffff';
  const midCol = layer === 1 ? '#cbeeff' : '#e6f7ff';
  const botCol = layer === 1 ? '#9bd4f5' : '#b8e5fa';
  // Sunlit rim & fluffy stepped lobes
  ctx.fillStyle = '#fffce0';
  ctx.fillRect(cx + 16, cy - 2, Math.round(w * 0.38), 2);
  ctx.fillStyle = topCol;
  ctx.fillRect(cx + 14, cy, Math.round(w * 0.44), 10);
  ctx.fillRect(cx + Math.round(w * 0.48), cy + 4, Math.round(w * 0.34), 10);
  ctx.fillRect(cx + 4, cy + 8, w - 8, 12);
  ctx.fillStyle = midCol;
  ctx.fillRect(cx, cy + 14, w, 10);
  ctx.fillStyle = botCol;
  ctx.fillRect(cx + 4, cy + 23, w - 8, 5);
}

function drawSkyUiBg(now) {
  if (!skyUiCtx || !skyUiCanvas || skyUiCanvas.classList.contains('hidden')) {
    skyUiRaf = null;
    return;
  }
  const t = now * 0.001;
  const w = skyUiCanvas.width;
  const h = skyUiCanvas.height;

  // Crisp 12-band airy Hylian sky gradient
  const bands = [
    '#2775cc', '#3489db', '#469ee8', '#5db4f2',
    '#77c7f7', '#94d9fa', '#b3e7fc', '#cff2ff',
    '#e3f8ff', '#eefbff', '#d9f4ff', '#bfe8fc'
  ];
  const bandH = Math.ceil(h / bands.length);
  bands.forEach((col, i) => {
    skyUiCtx.fillStyle = col;
    skyUiCtx.fillRect(0, i * bandH, w, bandH);
  });

  // Radiant pixel sun & subtle Triforce glow in upper right
  const sunX = 292;
  const sunY = 74;
  skyUiCtx.fillStyle = 'rgba(255, 248, 196, 0.24)';
  skyUiCtx.fillRect(sunX - 36, sunY - 36, 72, 72);
  skyUiCtx.fillStyle = 'rgba(255, 248, 196, 0.42)';
  skyUiCtx.fillRect(sunX - 22, sunY - 22, 44, 44);
  skyUiCtx.fillStyle = '#fff8cf';
  skyUiCtx.fillRect(sunX - 12, sunY - 12, 24, 24);

  // Distant horizon cloud sea
  for (let hx = 0; hx < w; hx += 28) {
    const hy = 574 + Math.round(Math.sin(hx * 0.1 + t * 0.8) * 3);
    skyUiCtx.fillStyle = '#ffffff';
    skyUiCtx.fillRect(hx, hy, 30, 68);
    skyUiCtx.fillStyle = '#d4f1ff';
    skyUiCtx.fillRect(hx + 4, hy + 16, 26, 52);
  }

  // Far cloud layer
  SKY_CLOUDS.filter((c) => c.layer === 1).forEach((c) => {
    const cx = Math.round(((c.x + t * c.s) % (w + c.w + 40)) - c.w);
    drawSkyCloud(skyUiCtx, cx, c.y, c.w, 1);
  });

  // Floating Zelda Sky Islands with Hylian ruins & waterfall
  const isl1Y = Math.round(186 + Math.sin(t * 0.9) * 3);
  const isl2Y = Math.round(356 + Math.sin(t * 0.75 + 1.8) * 3);
  drawZeldaSkyIsland(skyUiCtx, 28, isl1Y, 84, true, true, t);
  drawZeldaSkyIsland(skyUiCtx, 244, isl2Y, 72, true, false, t);

  // Foreground cloud layer
  SKY_CLOUDS.filter((c) => c.layer === 2).forEach((c) => {
    const cx = Math.round(((c.x + t * c.s) % (w + c.w + 40)) - c.w);
    drawSkyCloud(skyUiCtx, cx, c.y, c.w, 2);
  });

  // Crimson & gold Loftwing-style birds gliding across the sky
  const birdColors = ['#c93232', '#2d72d9', '#e6a817'];
  for (let b = 0; b < 3; b++) {
    const bx = Math.round(((t * (26 + b * 7) + b * 118) % (w + 48)) - 24);
    const by = Math.round(118 + b * 116 + Math.sin(t * 2.5 + b) * 7);
    const flapUp = Math.floor(t * 5.5 + b) % 2 === 0;
    skyUiCtx.fillStyle = birdColors[b];
    skyUiCtx.fillRect(bx, by, 8, 3);
    skyUiCtx.fillStyle = '#fff3b0';
    skyUiCtx.fillRect(bx + 8, by + 1, 2, 2);
    skyUiCtx.fillStyle = birdColors[b];
    if (flapUp) {
      skyUiCtx.fillRect(bx - 4, by - 4, 4, 4);
      skyUiCtx.fillRect(bx + 6, by - 4, 4, 4);
    } else {
      skyUiCtx.fillRect(bx - 4, by + 3, 4, 4);
      skyUiCtx.fillRect(bx + 6, by + 3, 4, 4);
    }
  }

  // Golden sky feathers / fairy wind wisps
  SKY_FEATHERS.forEach((f) => {
    const fx = Math.round((f.x + t * f.speedX) % w);
    const fy = Math.round((f.y + t * f.speedY + Math.sin(t * 2 + f.phase) * 6) % h);
    skyUiCtx.fillStyle = '#ffe57f';
    skyUiCtx.fillRect(fx, fy, 4, 2);
    skyUiCtx.fillStyle = '#ffffff';
    skyUiCtx.fillRect(fx + 3, fy + 1, 3, 2);
  });

  skyUiRaf = requestAnimationFrame(drawSkyUiBg);
}

function showSkyUiBg() {
  if (muteBtn) muteBtn.classList.add('hidden');
  if (!skyUiCanvas) return;
  skyUiCanvas.classList.remove('hidden');
  if (!skyUiRaf) skyUiRaf = requestAnimationFrame(drawSkyUiBg);
}

function hideSkyUiBg() {
  if (muteBtn) muteBtn.classList.remove('hidden');
  if (skyUiCanvas) skyUiCanvas.classList.add('hidden');
  if (skyUiRaf) {
    cancelAnimationFrame(skyUiRaf);
    skyUiRaf = null;
  }
}

function hideAllFileScreens() {
  [fileSelectEl, nameEntryEl, fileDetailEl, modeSelectEl, document.getElementById('world-map-screen')].forEach((el) => {
    if (el) {
      el.classList.add('hidden');
      el.classList.remove('st-entering', 'st-leaving', 'st-dir-fwd', 'st-dir-back');
    }
  });
  hideSkyUiBg();
}

let stTransitionTimer = null;
function applyStaggerIndices(screenEl) {
  if (!screenEl) return;
  screenEl.classList.add('st-anim-screen');
  const centerItems = screenEl.querySelectorAll('.file-slot-card, .zds-center-stack > *, .ne-name-bar, .ne-tabs-row, .ne-keyboard-board, .ne-actions-row');
  centerItems.forEach((item, idx) => {
    item.style.setProperty('--st-idx', String(Math.min(idx, 5)));
  });
  const topEl = screenEl.querySelector('.fs-header-banner, #fd-slot-preview, #ms-slot-preview');
  if (topEl) topEl.style.setProperty('--st-idx', '0');
  const botEl = screenEl.querySelector('.zds-bottom-bar');
  if (botEl) botEl.style.setProperty('--st-idx', '1');
}

function showDsScreenAnimated(toEl, dir = 'forward', prepFn = null) {
  if (!toEl) return;
  if (prepFn) prepFn();
  applyStaggerIndices(toEl);
  const dirCls = dir === 'back' ? 'st-dir-back' : 'st-dir-fwd';
  toEl.classList.remove('hidden', 'st-leaving', 'st-dir-fwd', 'st-dir-back');
  toEl.classList.add('st-entering', dirCls);
  void toEl.offsetWidth;
  requestAnimationFrame(() => {
    toEl.classList.remove('st-entering');
  });
}

function transitionDsScreen(fromEl, toEl, dir = 'forward', prepFn = null) {
  clearTimeout(stTransitionTimer);
  if (!fromEl || fromEl === toEl || fromEl.classList.contains('hidden')) {
    showDsScreenAnimated(toEl, dir, prepFn);
    return;
  }
  applyStaggerIndices(fromEl);
  const dirCls = dir === 'back' ? 'st-dir-back' : 'st-dir-fwd';
  fromEl.classList.remove('st-entering', 'st-dir-fwd', 'st-dir-back');
  fromEl.classList.add('st-leaving', dirCls);
  stTransitionTimer = setTimeout(() => {
    fromEl.classList.add('hidden');
    fromEl.classList.remove('st-leaving', 'st-dir-fwd', 'st-dir-back');
    showDsScreenAnimated(toEl, dir, prepFn);
  }, 220);
}

function openModalAnimated(modalEl) {
  if (!modalEl) return;
  modalEl.classList.remove('hidden', 'st-modal-leaving');
  modalEl.classList.add('st-modal-entering');
  void modalEl.offsetWidth;
  requestAnimationFrame(() => {
    modalEl.classList.remove('st-modal-entering');
  });
}

function closeModalAnimated(modalEl) {
  if (!modalEl || modalEl.classList.contains('hidden')) return;
  modalEl.classList.add('st-modal-leaving');
  setTimeout(() => {
    modalEl.classList.add('hidden');
    modalEl.classList.remove('st-modal-leaving');
  }, 210);
}

const worldMapScreenEl = document.getElementById('world-map-screen');
const blackFadeEl = document.getElementById('black-fade-overlay');
const wmWorldTitleEl = document.getElementById('wm-world-title');
const wmSwitchBtnEl = document.getElementById('wm-switch-btn');
const wmSwitchLabelEl = document.getElementById('wm-switch-label');
const wmMapImgEl = document.getElementById('wm-map-img');
const wmNodesLayerEl = document.getElementById('wm-nodes-layer');
const wmLinkCursorEl = document.getElementById('wm-link-cursor');
const wmAreaNameEl = document.getElementById('wm-area-name');
const wmAreaHintEl = document.getElementById('wm-area-hint');
const wmUnlockToastEl = document.getElementById('wm-unlock-toast');
const wmBackBtnEl = document.getElementById('wm-back-btn');
let wmLaunching = false;
let wmUnlockToastTimer = null;

if (wmLinkCursorEl) {
  wmLinkCursorEl.src = WORLD_MAP_IMAGES.link_head;
}

function renderWorldMap() {
  if (!worldMapScreenEl) return;
  const activeWorldId = saveData.terminaUnlocked ? (saveData.activeWorldId || 'hyrule') : 'hyrule';
  saveData.activeWorldId = activeWorldId;
  const wDef = getWorldDef(activeWorldId);
  const prog = getWorldProgress(activeWorldId);

  if (wmWorldTitleEl) wmWorldTitleEl.textContent = wDef.name.toUpperCase();
  if (wmMapImgEl) wmMapImgEl.src = wDef.mapSrc;

  // Map-switching button: hidden while Termina is locked
  if (wmSwitchBtnEl) {
    wmSwitchBtnEl.classList.toggle('hidden', !saveData.terminaUnlocked);
    const nextIdx = (WORLD_MAPS.findIndex((w) => w.id === activeWorldId) + 1) % WORLD_MAPS.length;
    const nextWorld = WORLD_MAPS[nextIdx];
    if (wmSwitchLabelEl && nextWorld) {
      wmSwitchLabelEl.textContent = nextWorld.name.toUpperCase();
    }
    wmSwitchBtnEl.classList.toggle('newly-unlocked', !!saveData.terminaNewlyUnlocked);
  }

  if (wmUnlockToastEl) {
    if (saveData.terminaUnlocked && saveData.terminaNewlyUnlocked) {
      wmUnlockToastEl.classList.remove('hidden');
      clearTimeout(wmUnlockToastTimer);
      wmUnlockToastTimer = setTimeout(() => {
        wmUnlockToastEl.classList.add('hidden');
        saveData.terminaNewlyUnlocked = false;
        if (wmSwitchBtnEl) wmSwitchBtnEl.classList.remove('newly-unlocked');
        persistSave();
      }, 3400);
    } else {
      wmUnlockToastEl.classList.add('hidden');
    }
  }

  // Ensure selectedAreaId points to a valid area in this world
  let selectedArea = wDef.areas.find((a) => a.id === prog.selectedAreaId);
  if (!selectedArea) {
    selectedArea = wDef.areas.find((a) => prog.unlockedAreas.includes(a.id)) || wDef.areas[0];
    prog.selectedAreaId = selectedArea ? selectedArea.id : '';
  }

  if (wmNodesLayerEl) {
    wmNodesLayerEl.innerHTML = '';
    wDef.areas.forEach((area) => {
      const isUnlocked = area.available && prog.unlockedAreas.includes(area.id);
      const isCompleted = prog.completedAreas.includes(area.id);
      const isSelected = selectedArea && selectedArea.id === area.id;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'wm-node'
        + (isUnlocked ? ' unlocked' : ' locked')
        + (isCompleted ? ' completed' : '')
        + (isSelected ? ' selected' : '');
      btn.style.left = `${(area.x * 100).toFixed(2)}%`;
      btn.style.top = `${(area.y * 100).toFixed(2)}%`;
      btn.setAttribute('aria-label', `${area.name}${isUnlocked ? '' : ' (Locked)'}`);

      btn.addEventListener('click', () => {
        if (wmLaunching) return;
        ensureAudio();
        if (!isUnlocked) {
          playMenuBackSfx();
          btn.classList.remove('shake');
          void btn.offsetWidth;
          btn.classList.add('shake');
          if (wmAreaNameEl) wmAreaNameEl.textContent = area.name.toUpperCase();
          if (wmAreaHintEl) wmAreaHintEl.textContent = area.unlockedByOwl ? 'FIND THE OWL STATUE TO UNLOCK' : 'LOCKED — COMING SOON';
          return;
        }
        if (prog.selectedAreaId === area.id) {
          // Second tap on selected unlocked area: fade to black and launch
          playMenuBtnSfx();
          fadeToBlackAndLaunchArea(area);
        } else {
          // First tap on unlocked area: move Link's head to select it
          playMenuBtnSfx();
          prog.selectedAreaId = area.id;
          persistSave();
          renderWorldMap();
        }
      });

      wmNodesLayerEl.appendChild(btn);
    });
  }

  if (wmLinkCursorEl && selectedArea) {
    wmLinkCursorEl.style.left = `${(selectedArea.x * 100).toFixed(2)}%`;
    wmLinkCursorEl.style.top = `${(selectedArea.y * 100).toFixed(2)}%`;
    wmLinkCursorEl.classList.toggle('hidden', !prog.unlockedAreas.length && activeWorldId === 'termina' ? false : false);
  }

  if (selectedArea) {
    const selUnlocked = selectedArea.available && prog.unlockedAreas.includes(selectedArea.id);
    if (wmAreaNameEl) wmAreaNameEl.textContent = selectedArea.name.toUpperCase();
    if (wmAreaHintEl) {
      wmAreaHintEl.textContent = selUnlocked ? 'TAP AGAIN TO ENTER' : 'LOCKED';
    }
  }
}

function openWorldMap(forceWorldId = null) {
  if (forceWorldId && (forceWorldId === 'hyrule' || saveData.terminaUnlocked)) {
    saveData.activeWorldId = forceWorldId;
    persistSave();
  } else if (!saveData.terminaUnlocked) {
    saveData.activeWorldId = 'hyrule';
  }
  hideAllFileScreens();
  showSkyUiBg();
  if (worldMapScreenEl) {
    worldMapScreenEl.classList.remove('hidden');
  }
  renderWorldMap();
  if (typeof playMenuBgm === 'function' && !muted) playMenuBgm();
}

function fadeToBlackAndLaunchArea(area) {
  if (!area || area.stageIdx == null || wmLaunching) return;
  wmLaunching = true;
  const launch = () => {
    hideAllFileScreens();
    startAtKokiriStage(area.stageIdx);
  };
  if (!blackFadeEl) {
    launch();
    wmLaunching = false;
    return;
  }
  blackFadeEl.classList.add('active');
  setTimeout(() => {
    launch();
    setTimeout(() => {
      blackFadeEl.classList.remove('active');
      wmLaunching = false;
    }, 90);
  }, 440);
}

if (wmSwitchBtnEl) {
  wmSwitchBtnEl.addEventListener('click', () => {
    if (!saveData.terminaUnlocked || wmLaunching) return;
    ensureAudio();
    playMenuBtnSfx();
    const curIdx = WORLD_MAPS.findIndex((w) => w.id === (saveData.activeWorldId || 'hyrule'));
    const nextIdx = (curIdx + 1) % WORLD_MAPS.length;
    saveData.activeWorldId = WORLD_MAPS[nextIdx].id;
    saveData.terminaNewlyUnlocked = false;
    persistSave();
    renderWorldMap();
  });
}

if (wmBackBtnEl) {
  wmBackBtnEl.addEventListener('click', () => {
    if (wmLaunching) return;
    ensureAudio();
    playMenuBackSfx();
    if (worldMapScreenEl) worldMapScreenEl.classList.add('hidden');
    openModeSelect(activeSlotIdx);
  });
}

function fadeToWhiteAndStart(slotIdx) {
  activeSlotIdx = slotIdx;
  saveData = fileStore.slots[slotIdx];
  saveData.activeWorldId = 'hyrule';
  setSoundEnabled(saveData.soundOn !== false);
  persistSave();
  renderSettings();

  if (!whiteFadeEl) {
    openWorldMap('hyrule');
    return;
  }
  whiteFadeEl.classList.add('active');
  setTimeout(() => {
    openWorldMap('hyrule');
    setTimeout(() => {
      whiteFadeEl.classList.remove('active');
    }, 80);
  }, 460);
}

function buildSlotPlaqueElement(slot, idx, interactive) {
  const card = document.createElement('div');
  card.className = 'file-slot-card' + (interactive && idx === activeSlotIdx && !slot.isNew ? ' active-slot' : '');
  if (interactive) {
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
  } else {
    card.style.cursor = 'default';
  }

  const diamond = document.createElement('div');
  diamond.className = `fs-diamond slot-${idx + 1}`;
  const numSpan = document.createElement('span');
  numSpan.textContent = String(idx + 1);
  diamond.appendChild(numSpan);
  card.appendChild(diamond);

  const parchment = document.createElement('div');
  parchment.className = 'fs-parchment';

  if (slot.isNew) {
    const newEl = document.createElement('div');
    newEl.className = 'fs-new-game';
    newEl.textContent = 'New Game!';
    parchment.appendChild(newEl);
  } else {
    const topRow = document.createElement('div');
    topRow.className = 'fs-slot-top';
    const nameEl = document.createElement('div');
    nameEl.className = 'fs-slot-name';
    nameEl.textContent = slot.name || 'Link';
    topRow.appendChild(nameEl);
    parchment.appendChild(topRow);

    const bottomRow = document.createElement('div');
    bottomRow.className = 'fs-slot-bottom';

    const heartsRow = document.createElement('div');
    heartsRow.className = 'fs-hearts-row';
    const totalHearts = getSlotHearts(slot);
    for (let h = 0; h < totalHearts; h++) {
      const heart = document.createElement('span');
      heart.innerHTML = '<svg class="px-ico" viewBox="0 0 16 16" shape-rendering="crispEdges"><path d="M3,2 H6 V3 H7 V4 H9 V3 H10 V2 H13 V3 H14 V4 H15 V8 H14 V9 H13 V10 H12 V11 H11 V12 H10 V13 H9 V14 H7 V13 H6 V12 H5 V11 H4 V10 H3 V9 H2 V8 H1 V4 H2 V3 H3 Z" fill="#1a0a0a"/><path d="M3,3 H6 V4 H7 V5 H9 V4 H10 V3 H13 V4 H14 V8 H13 V9 H12 V10 H11 V11 H10 V12 H9 V13 H7 V12 H6 V11 H5 V10 H4 V9 H3 V8 H2 V4 H3 Z" fill="#d61e2e"/><path d="M12,4 H14 V8 H13 V9 H12 V10 H11 V11 H10 V12 H9 V13 H8 V12 H9 V11 H10 V10 H11 V9 H12 V8 H13 V5 H12 Z" fill="#9e101f"/><rect x="3" y="4" width="2" height="1" fill="#ff8e99"/><rect x="3" y="5" width="2" height="2" fill="#ffffff"/><rect x="4" y="4" width="1" height="1" fill="#ffffff"/></svg>';
      heartsRow.appendChild(heart);
    }
    bottomRow.appendChild(heartsRow);

    const rupeesEl = document.createElement('div');
    rupeesEl.className = 'fs-rupees-pill';
    rupeesEl.innerHTML = `<svg class="px-ico" viewBox="0 0 16 16" shape-rendering="crispEdges"><polygon points="8,0 13,4 13,12 8,16 3,12 3,4" fill="#082411"/><polygon points="8,1 12,4 12,12 8,15 4,12 4,4" fill="#1cd44d"/><polygon points="8,1 12,4 8,4 5,6 4,4" fill="#92ffb0"/><rect x="5" y="3" width="2" height="2" fill="#d6ffe2"/><polygon points="10,4 12,4 12,12 8,15 8,12 10,10" fill="#0d8a2d"/><polygon points="8,4 10,5 10,11 8,12 6,11 6,5" fill="#2be85d"/><rect x="7" y="5" width="1" height="4" fill="#92ffb0"/></svg><span>${slot.bankedRupees || 0}</span>`;
    bottomRow.appendChild(rupeesEl);

    parchment.appendChild(bottomRow);
  }

  card.appendChild(parchment);
  return card;
}

function renderNameEntryBar() {
  if (!neNameBarEl) return;
  neNameBarEl.innerHTML = '';
  const showPlaceholder = neText.length === 0;
  const placeholderWord = 'LINK';
  for (let i = 0; i < 8; i++) {
    const cell = document.createElement('div');
    const isCursor = (i === Math.min(neText.length, 7) && neText.length < 8);
    const isPlaceholder = showPlaceholder && i < placeholderWord.length;
    cell.className = 'ne-char-cell' + (isCursor ? ' cursor' : '') + (isPlaceholder ? ' placeholder' : '');
    cell.textContent = showPlaceholder ? (placeholderWord[i] || '') : (neText[i] || '');
    neNameBarEl.appendChild(cell);
  }
}

function renderNameKeyboard() {
  if (!neKeyboardEl) return;
  neKeyboardEl.innerHTML = '';
  const upper = neCaps !== neShift;

  let rows;
  if (neMode === 'accent') {
    rows = [
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
      ['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü', 'ç', 'BACK'],
      ['CAPS', 'à', 'è', 'ì', 'ò', 'ù', 'ä', 'ö', 'ß'],
      ['SHIFT', 'â', 'ê', 'î', 'ô', 'û', 'ã', 'õ', 'ÿ'],
      ['!', '?', 'SPACE', '-', '_']
    ];
  } else if (neMode === 'sym') {
    rows = [
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
      ['!', '@', '#', '$', '%', '^', '&', '*', 'BACK'],
      ['(', ')', '-', '_', '+', '=', '[', ']', '{', '}'],
      [':', ';', '"', "'", '<', '>', ',', '.', '?'],
      ['~', '`', 'SPACE', '/', '★']
    ];
  } else {
    rows = [
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='],
      ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', 'BACK'],
      ['CAPS', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
      ['SHIFT', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'],
      [';', "'", 'SPACE', '[', ']']
    ];
  }

  rows.forEach((row) => {
    const rowEl = document.createElement('div');
    rowEl.className = 'ne-kb-row';
    row.forEach((keyVal) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ne-key';
      if (keyVal === 'BACK') {
        btn.classList.add('green-key');
        btn.textContent = '←';
        btn.addEventListener('click', () => {
          sfxFlap();
          neText = neText.slice(0, -1);
          renderNameEntryBar();
        });
      } else if (keyVal === 'CAPS') {
        btn.classList.add('green-key');
        if (neCaps) btn.classList.add('toggled');
        btn.textContent = 'CAPS';
        btn.addEventListener('click', () => {
          sfxScore();
          neCaps = !neCaps;
          renderNameKeyboard();
        });
      } else if (keyVal === 'SHIFT') {
        btn.classList.add('green-key');
        if (neShift) btn.classList.add('toggled');
        btn.textContent = 'SHIFT';
        btn.addEventListener('click', () => {
          sfxScore();
          neShift = !neShift;
          renderNameKeyboard();
        });
      } else if (keyVal === 'SPACE') {
        btn.classList.add('green-key', 'space-key');
        btn.textContent = '';
        btn.setAttribute('aria-label', 'Space');
        btn.addEventListener('click', () => {
          if (neText.length < 8) {
            sfxFlap();
            neText += ' ';
            renderNameEntryBar();
          }
        });
      } else {
        const ch = upper ? keyVal.toUpperCase() : keyVal;
        btn.textContent = ch;
        btn.addEventListener('click', () => {
          if (neText.length < 8) {
            sfxFlap();
            neText += ch;
            if (neShift) {
              neShift = false;
              renderNameKeyboard();
            }
            renderNameEntryBar();
          }
        });
      }
      rowEl.appendChild(btn);
    });
    neKeyboardEl.appendChild(rowEl);
  });
}

function getVisibleDsScreen() {
  return [fileSelectEl, nameEntryEl, fileDetailEl, modeSelectEl].find(
    (el) => el && !el.classList.contains('hidden')
  ) || null;
}

function openNameEntry(slotIdx) {
  transitionDsScreen(getVisibleDsScreen(), nameEntryEl, 'forward', () => {
    pendingSlotIdx = slotIdx;
    neText = '';
    neCaps = false;
    neShift = false;
    neMode = 'alpha';
    document.querySelectorAll('.ne-tab-btn').forEach((b) => b.classList.remove('active'));
    const alphaBtn = document.getElementById('ne-tab-alpha');
    if (alphaBtn) alphaBtn.classList.add('active');
    renderNameEntryBar();
    renderNameKeyboard();
  });
}

function openFileDetail(slotIdx, dir = 'forward') {
  transitionDsScreen(getVisibleDsScreen(), fileDetailEl, dir, () => {
    pendingSlotIdx = slotIdx;
    const slot = fileStore.slots[slotIdx];
    if (fdSlotPreviewEl) {
      fdSlotPreviewEl.innerHTML = '';
      fdSlotPreviewEl.appendChild(buildSlotPlaqueElement(slot, slotIdx, false));
    }
    const eraseBtn = document.getElementById('fd-erase-btn');
    if (eraseBtn) {
      eraseBtn.dataset.confirm = '0';
      eraseBtn.classList.remove('confirming');
      eraseBtn.innerHTML = '<svg class="px-ico" viewBox="0 0 16 16" shape-rendering="crispEdges"><polygon points="3,10 9,3 14,7 8,14 3,14" fill="#4f93e8" stroke="#182b47" stroke-width="1.2"/><rect x="3" y="10" width="5" height="4" fill="#e8eef7"/></svg><span>Erase</span>';
    }
    if (fdCopyPickerEl) fdCopyPickerEl.classList.add('hidden');
  });
}

function openModeSelect(slotIdx) {
  transitionDsScreen(getVisibleDsScreen(), modeSelectEl, 'forward', () => {
    pendingSlotIdx = slotIdx;
    activeSlotIdx = slotIdx;
    saveData = fileStore.slots[slotIdx];
    setSoundEnabled(saveData.soundOn !== false);
    persistSave();
    const slot = fileStore.slots[slotIdx];
    if (msSlotPreviewEl) {
      msSlotPreviewEl.innerHTML = '';
      msSlotPreviewEl.appendChild(buildSlotPlaqueElement(slot, slotIdx, false));
    }
    if (msSoonToastEl) msSoonToastEl.classList.add('hidden');
  });
}

function renderFileSelect() {
  if (!fsSlotsListEl) return;
  fsSlotsListEl.innerHTML = '';
  fileStore.slots.forEach((slot, idx) => {
    const card = buildSlotPlaqueElement(slot, idx, true);
    const onPick = () => {
      ensureAudio();
      if (slot.isNew) {
        openNameEntry(idx);
      } else {
        openFileDetail(idx);
      }
    };
    card.addEventListener('click', onPick);
    card.addEventListener('keydown', (e) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        onPick();
      }
    });
    fsSlotsListEl.appendChild(card);
  });
}

// Wire Name Entry controls
const neTabs = [
  ['ne-tab-alpha', 'alpha'],
  ['ne-tab-accent', 'accent'],
  ['ne-tab-sym', 'sym']
];
neTabs.forEach(([id, mode]) => {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener('click', () => {
      neMode = mode;
      document.querySelectorAll('.ne-tab-btn').forEach((b) => b.classList.remove('active'));
      el.classList.add('active');
      renderNameKeyboard();
    });
  }
});
const neClearBtn = document.getElementById('ne-tab-clear');
if (neClearBtn) {
  neClearBtn.addEventListener('click', () => {
    neText = '';
    renderNameEntryBar();
  });
}
const neCancelBtn = document.getElementById('ne-cancel-btn');
if (neCancelBtn) {
  neCancelBtn.addEventListener('click', () => {
    transitionDsScreen(nameEntryEl, fileSelectEl, 'back', renderFileSelect);
  });
}
const neOkBtn = document.getElementById('ne-ok-btn');
if (neOkBtn) {
  neOkBtn.addEventListener('click', () => {
    ensureAudio();
    const finalName = neText.trim() || 'LINK';
    fileStore.slots[pendingSlotIdx] = {
      ...makeDefaultSlot(false),
      name: finalName,
      soundOn: saveData.soundOn,
      shakeOn: saveData.shakeOn,
      difficulty: saveData.difficulty
    };
    fadeToWhiteAndStart(pendingSlotIdx);
  });
}

// Wire File Detail controls (5120.png)
const fdBackBtn = document.getElementById('fd-back-btn');
if (fdBackBtn) {
  fdBackBtn.addEventListener('click', () => {
    transitionDsScreen(fileDetailEl, fileSelectEl, 'back', renderFileSelect);
  });
}
const fdStartBtn = document.getElementById('fd-start-btn');
if (fdStartBtn) {
  fdStartBtn.addEventListener('click', () => {
    ensureAudio();
    openModeSelect(pendingSlotIdx);
  });
}
const fdCopyBtn = document.getElementById('fd-copy-btn');
if (fdCopyBtn && fdCopyPickerEl && fdCopyTargetsEl) {
  fdCopyBtn.addEventListener('click', () => {
    fdCopyTargetsEl.innerHTML = '';
    [0, 1, 2].forEach((targetIdx) => {
      if (targetIdx === pendingSlotIdx) return;
      const tBtn = document.createElement('button');
      tBtn.type = 'button';
      tBtn.className = 'zds-copy-target-btn';
      tBtn.textContent = `File ${targetIdx + 1}`;
      tBtn.addEventListener('click', () => {
        const src = fileStore.slots[pendingSlotIdx];
        fileStore.slots[targetIdx] = JSON.parse(JSON.stringify(src));
        fileStore.slots[targetIdx].isNew = false;
        try {
          localStorage.setItem(FILES_SAVE_KEY, JSON.stringify(fileStore));
        } catch (e) {}
        fdCopyPickerEl.classList.add('hidden');
        transitionDsScreen(fileDetailEl, fileSelectEl, 'back', renderFileSelect);
      });
      fdCopyTargetsEl.appendChild(tBtn);
    });
    fdCopyPickerEl.classList.toggle('hidden');
  });
}
const fdEraseBtn = document.getElementById('fd-erase-btn');
if (fdEraseBtn) {
  fdEraseBtn.addEventListener('click', () => {
    if (fdEraseBtn.dataset.confirm === '1') {
      const slot = fileStore.slots[pendingSlotIdx];
      fileStore.slots[pendingSlotIdx] = {
        ...makeDefaultSlot(true),
        soundOn: slot.soundOn !== false,
        shakeOn: slot.shakeOn !== false,
        difficulty: slot.difficulty || 'normal'
      };
      if (pendingSlotIdx === activeSlotIdx) {
        saveData = fileStore.slots[pendingSlotIdx];
        resetGame();
        syncOverlays();
      }
      try {
        localStorage.setItem(FILES_SAVE_KEY, JSON.stringify(fileStore));
      } catch (e) {}
      transitionDsScreen(fileDetailEl, fileSelectEl, 'back', renderFileSelect);
    } else {
      fdEraseBtn.dataset.confirm = '1';
      fdEraseBtn.classList.add('confirming');
      fdEraseBtn.textContent = 'Confirm?';
      clearTimeout(fdEraseTimer);
      fdEraseTimer = setTimeout(() => {
        if (fdEraseBtn.isConnected) {
          fdEraseBtn.dataset.confirm = '0';
          fdEraseBtn.classList.remove('confirming');
          fdEraseBtn.innerHTML = '<svg class="px-ico" viewBox="0 0 16 16" shape-rendering="crispEdges"><polygon points="3,10 9,3 14,7 8,14 3,14" fill="#4f93e8" stroke="#182b47" stroke-width="1.2"/><rect x="3" y="10" width="5" height="4" fill="#e8eef7"/></svg><span>Erase</span>';
        }
      }, 2400);
    }
  });
}

// Wire Mode Select controls (5121.png)
const msBackBtn = document.getElementById('ms-back-btn');
if (msBackBtn) {
  msBackBtn.addEventListener('click', () => {
    openFileDetail(pendingSlotIdx, 'back');
  });
}
const msAdventureBtn = document.getElementById('ms-adventure-btn');
if (msAdventureBtn) {
  msAdventureBtn.addEventListener('click', () => {
    ensureAudio();
    fadeToWhiteAndStart(pendingSlotIdx);
  });
}
const msInfiniteBtn = document.getElementById('ms-infinite-btn');
if (msInfiniteBtn && msSoonToastEl) {
  msInfiniteBtn.addEventListener('click', () => {
    ensureAudio();
    msSoonToastEl.classList.remove('hidden');
    clearTimeout(msSoonTimer);
    msSoonTimer = setTimeout(() => {
      msSoonToastEl.classList.add('hidden');
    }, 2200);
  });
}
const msShopBtn = document.getElementById('ms-shop-btn');
if (msShopBtn) {
  msShopBtn.addEventListener('click', () => {
    ensureAudio();
    renderShop();
    openModalAnimated(shopModal);
  });
}
const msOptionsBtn = document.getElementById('ms-options-btn');
if (msOptionsBtn) {
  msOptionsBtn.addEventListener('click', () => {
    ensureAudio();
    renderSettings();
    openModalAnimated(settingsModal);
  });
}

// Physical keyboard support while Name Entry is visible
window.addEventListener('keydown', (e) => {
  if (!nameEntryEl || nameEntryEl.classList.contains('hidden')) return;
  if (e.key === 'Backspace') {
    e.preventDefault();
    neText = neText.slice(0, -1);
    renderNameEntryBar();
  } else if (e.key === 'Enter') {
    e.preventDefault();
    if (neOkBtn) neOkBtn.click();
  } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
    if (neText.length < 8) {
      neText += e.key;
      renderNameEntryBar();
    }
  }
});

if (changeFileBtn) {
  changeFileBtn.addEventListener('click', () => {
    ensureAudio();
    showSkyUiBg();
    showDsScreenAnimated(fileSelectEl, 'forward', renderFileSelect);
  });
}

let startDismissing = false;
function dismissStartScreen() {
  if (startScreenEl.classList.contains('hidden') || startScreenEl.classList.contains('fading') || startDismissing) return;
  startDismissing = true;
  startScreenEl.style.pointerEvents = 'none';
  ensureAudio();
  playTapOpenSfx();
  if (whiteFadeEl) {
    whiteFadeEl.classList.add('active');
    setTimeout(() => {
      if (titleAnimRaf) {
        cancelAnimationFrame(titleAnimRaf);
        titleAnimRaf = null;
      }
      startScreenEl.classList.add('hidden');
      startScreenEl.classList.remove('fading');
      showSkyUiBg();
      showDsScreenAnimated(fileSelectEl, 'forward', renderFileSelect);
      playMenuBgm();
      setTimeout(() => {
        whiteFadeEl.classList.remove('active');
        startDismissing = false;
      }, 80);
    }, 500);
  } else {
    startScreenEl.classList.add('fading');
    showSkyUiBg();
    showDsScreenAnimated(fileSelectEl, 'forward', renderFileSelect);
    playMenuBgm();
    setTimeout(() => {
      if (titleAnimRaf) {
        cancelAnimationFrame(titleAnimRaf);
        titleAnimRaf = null;
      }
      startScreenEl.classList.add('hidden');
      startScreenEl.classList.remove('fading');
      startDismissing = false;
    }, 650);
  }
}

let titlePromptRevealed = false;
let lastTitleTapMs = 0;
function handleStartScreenActivate(fromPointerDown = false) {
  const now = performance.now();
  if (!titlePromptRevealed) {
    titlePromptRevealed = true;
    lastTitleTapMs = now;
    const badge = document.getElementById('tap-start-badge');
    if (badge) badge.classList.remove('awaiting-first-tap');
    try {
      const ac = (typeof ensureAudio === 'function') ? ensureAudio() : null;
      if (ac && ac.state === 'suspended') {
        ac.resume().then(() => {
          if (typeof preloadTitleBgm === 'function') preloadTitleBgm();
          if (typeof updateTitleBgm === 'function') updateTitleBgm(1);
        }).catch(() => {});
      } else {
        if (typeof preloadTitleBgm === 'function') preloadTitleBgm();
        if (typeof updateTitleBgm === 'function') updateTitleBgm(1);
      }
    } catch (_) {}
    tryStartTitleAudio();
    return;
  }
  // Prevent the synthetic click from the very first tap from immediately dismissing
  if (!fromPointerDown && (now - lastTitleTapMs) < 450) return;
  dismissStartScreen();
}

startScreenEl.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  handleStartScreenActivate(true);
});
document.addEventListener('click', (e) => {
  const btn = e.target && e.target.closest ? e.target.closest('button, .file-slot-card') : null;
  if (!btn) return;
  if (btn.closest('#ne-keyboard')) return;
  if (btn.id === 'mute-btn' || btn.id === 'pause-btn' || btn.id === 'inventory-btn') return;
  if (btn.matches('#fd-back-btn, #ms-back-btn, #ne-cancel-btn, #btn-close-shop, #btn-close-settings, #btn-go-menu')) {
    playMenuBackSfx();
  } else if (btn.closest('#menu-overlay, #file-select-screen, #file-detail-screen, #mode-select-screen, #name-entry-screen, #shop-modal, #settings-modal')) {
    playMenuBtnSfx();
  }
}, true);

startScreenEl.addEventListener('click', () => handleStartScreenActivate(false));
startScreenEl.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'Enter') {
    e.preventDefault();
    handleStartScreenActivate(true);
  }
});

document.addEventListener('pointerdown', () => {
  if (!muted && shouldPlayMenuBgm() && !menuBgmPlaying) {
    playMenuBgm();
  }
}, { passive: true });

function initGame() {
  initStartTitleBg();
  handleResize();
  showMenu();
  renderSettings();
  if (rafId) cancelAnimationFrame(rafId);
  lastFrameTime = 0;
  loop();
}

if (document.readyState === 'complete' || document.readyState === 'interactive') {
  initGame();
} else {
  window.addEventListener('load', initGame);
}
