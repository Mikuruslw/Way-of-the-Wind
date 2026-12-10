// --- Web Audio Chiptune Synthesizer ---
let audioCtx = null;
let muted = !saveData.soundOn;
const PX_SOUND_ON = '<svg class="px-ico lg" viewBox="0 0 16 16" shape-rendering="crispEdges"><polygon points="2,6 5,6 9,3 9,13 5,10 2,10" fill="#ffe57f"/><rect x="11" y="5" width="2" height="6" fill="#8ce0ff"/><rect x="13" y="3" width="2" height="10" fill="#8ce0ff"/></svg>';
const PX_SOUND_OFF = '<svg class="px-ico lg" viewBox="0 0 16 16" shape-rendering="crispEdges"><polygon points="2,6 5,6 9,3 9,13 5,10 2,10" fill="#a8b8c8"/><rect x="11" y="5" width="2" height="2" fill="#ff6b6b"/><rect x="13" y="7" width="2" height="2" fill="#ff6b6b"/><rect x="11" y="9" width="2" height="2" fill="#ff6b6b"/><rect x="13" y="5" width="2" height="2" fill="#ff6b6b"/><rect x="13" y="9" width="2" height="2" fill="#ff6b6b"/></svg>';
function syncMuteIcon() { if (muteBtn) muteBtn.innerHTML = muted ? PX_SOUND_OFF : PX_SOUND_ON; }
syncMuteIcon();

const SKULLKID_AUDIO_URL = "assets/audio/skullkid.mp3";
let skullKidBuffer = null;
let skullKidDecoding = false;
let skullKidSource = null;
let skullKidGain = null;
let skullKidPlaying = false;
let skullKidFadeOutTimer = 0;
let lastSkullKidX = null;

function preloadSkullKidAudio() {
  if (!audioCtx || skullKidBuffer || skullKidDecoding) return;
  skullKidDecoding = true;
  try {
    fetch(SKULLKID_AUDIO_URL)
    .then((res) => res.arrayBuffer())
    .then((buf) => audioCtx.decodeAudioData(buf,
      (decoded) => {
        skullKidBuffer = decoded;
        skullKidDecoding = false;
      },
      () => {
        skullKidDecoding = false;
      }
    ))
    .catch(() => {});
  } catch (_) {
    skullKidDecoding = false;
  }
}

function stopSkullKidAudioImmediate() {
  if (skullKidGain && audioCtx) {
    try {
      skullKidGain.gain.cancelScheduledValues(audioCtx.currentTime);
      skullKidGain.gain.setValueAtTime(0, audioCtx.currentTime);
    } catch (_) {}
  }
  if (skullKidSource) {
    try { skullKidSource.stop(); } catch (_) {}
    try { skullKidSource.disconnect(); } catch (_) {}
    skullKidSource = null;
  }
  skullKidPlaying = false;
  skullKidFadeOutTimer = 0;
  lastSkullKidX = null;
}

function updateSkullKidAudio(dt = 1) {
  let targetVol = 0;
  if (!muted && gameState === STATE.PLAYING && startBiomeIdx === 0 && audioCtx && skullKidBuffer) {
    let skX = null;
    for (let i = 0; i < mapChunks.length; i++) {
      const ch = mapChunks[i];
      if (!ch.npcs || ch.npcs.length === 0) continue;
      for (let j = 0; j < ch.npcs.length; j++) {
        const npc = ch.npcs[j];
        if (npc.who === 'skullkid') {
          skX = ch.x + npc.dx + 15;
          break;
        }
      }
      if (skX !== null) break;
    }
    if (skX !== null) {
      lastSkullKidX = skX;
    } else if (lastSkullKidX !== null) {
      lastSkullKidX -= Math.min(3.55, 2.35 + score * 0.022) * dt;
      skX = lastSkullKidX;
    }
    if (skX !== null) {
      const maxDist = LOGICAL_W * 2.5;
      const dist = Math.abs(skX - player.x);
      if (dist < maxDist) {
        const t = 1 - dist / maxDist;
        const eased = t * t * (3 - 2 * t);
        targetVol = eased * 0.75;
      } else if (skX < player.x) {
        lastSkullKidX = null;
      }
    }
  }

  if (targetVol > 0.002 && audioCtx && skullKidBuffer) {
    if (!skullKidGain) {
      skullKidGain = audioCtx.createGain();
      skullKidGain.gain.setValueAtTime(0, audioCtx.currentTime);
      skullKidGain.connect(audioCtx.destination);
    }
    if (!skullKidPlaying) {
      const src = audioCtx.createBufferSource();
      src.buffer = skullKidBuffer;
      src.loop = true;
      src.loopStart = 0;
      src.loopEnd = Math.min(skullKidBuffer.duration, 32.305);
      src.connect(skullKidGain);
      skullKidGain.gain.setValueAtTime(0, audioCtx.currentTime);
      src.start(0, audioCtx.currentTime % src.loopEnd);
      skullKidSource = src;
      skullKidPlaying = true;
    }
    skullKidFadeOutTimer = 0;
    skullKidGain.gain.setTargetAtTime(targetVol, audioCtx.currentTime, 0.35);
  } else if (skullKidPlaying && skullKidGain && audioCtx) {
    skullKidGain.gain.setTargetAtTime(0, audioCtx.currentTime, muted ? 0.02 : 0.5);
    skullKidFadeOutTimer += dt;
    if (skullKidFadeOutTimer > (muted ? 6 : 120)) {
      stopSkullKidAudioImmediate();
  stopKokiriBgmImmediate();
  stopLostWoodsBgmImmediate();
  stopForestTempleBgmImmediate();
  stopGohmaBgmImmediate();
    }
  }
}

const TITLE_BGM_URL = "assets/audio/title_bgm.mp3";
let titleBgmBuffer = null;
let titleBgmDecoding = false;
let titleBgmSource = null;
let titleBgmGain = null;
let titleBgmPlaying = false;
let titleBgmFadeOutTimer = 0;

function preloadTitleBgm() {
  if (!audioCtx || titleBgmBuffer || titleBgmDecoding) return;
  titleBgmDecoding = true;
  try {
    fetch(TITLE_BGM_URL)
    .then((res) => res.arrayBuffer())
    .then((buf) => audioCtx.decodeAudioData(buf,
      (decoded) => {
        titleBgmBuffer = decoded;
        titleBgmDecoding = false;
        if (typeof updateTitleBgm === 'function') updateTitleBgm(1);
      },
      () => { titleBgmDecoding = false; }
    ))
    .catch(() => {});
  } catch (e) {
    titleBgmDecoding = false;
  }
}

function stopTitleBgmImmediate() {
  if (titleBgmSource) {
    try { titleBgmSource.stop(); } catch (e) {}
    try { titleBgmSource.disconnect(); } catch (e) {}
    titleBgmSource = null;
  }
  if (titleBgmGain) {
    try { titleBgmGain.disconnect(); } catch (e) {}
    titleBgmGain = null;
  }
  titleBgmPlaying = false;
  titleBgmFadeOutTimer = 0;
}

let titleAudioEl = null;
let titleAudioBlobUrl = null;
let titleAudioUnlocked = false;
let titleAudioFading = false;

function getTitleAudioEl() {
  if (titleAudioEl) return titleAudioEl;
  titleAudioEl = new Audio();
  titleAudioEl.loop = true;
  titleAudioEl.preload = 'auto';
  titleAudioEl.volume = 0.22;
  titleAudioEl.src = TITLE_BGM_URL;
  titleAudioEl.addEventListener('canplaythrough', () => {
    if (isOnTitleStartScreen() && !muted && titleAudioEl.paused && !titleAudioFading) {
      tryStartTitleAudio();
    }
  }, { once: true });
  titleAudioEl.addEventListener('error', () => {
    if (!titleAudioBlobUrl) {
      try {
        titleAudioEl.src = TITLE_BGM_URL;} catch (_) {}
    }
  }, { once: true });
  return titleAudioEl;
}

function isOnTitleStartScreen() {
  if (typeof gameState === 'undefined' || typeof STATE === 'undefined') return false;
  const el = document.getElementById('start-screen');
  return gameState === STATE.TITLE && !!el && !el.classList.contains('hidden') && !el.classList.contains('fading');
}

function tryStartTitleAudio() {
  if (muted || !isOnTitleStartScreen()) return;
  const el = getTitleAudioEl();
  titleAudioFading = false;
  el.muted = false;
  el.volume = 0.22;
  if (el.paused) {
    const p = el.play();
    if (p && typeof p.then === 'function') {
      p.then(() => { titleAudioUnlocked = true; }).catch(() => {});
    } else {
      titleAudioUnlocked = true;
    }
  } else {
    titleAudioUnlocked = true;
  }
}

function stopTitleAudioFade() {
  if (!titleAudioEl || titleAudioEl.paused || titleAudioFading) return;
  titleAudioFading = true;
  const step = () => {
    if (!titleAudioEl || !titleAudioFading) return;
    if (titleAudioEl.paused || titleAudioEl.volume <= 0.025) {
      titleAudioEl.pause();
      titleAudioEl.currentTime = 0;
      titleAudioFading = false;
      return;
    }
    titleAudioEl.volume = Math.max(0, titleAudioEl.volume - 0.03);
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

setTimeout(() => {
  try { if (typeof ensureAudio === 'function') ensureAudio(); } catch (_) {}
  tryStartTitleAudio();
}, 0);
window.addEventListener('load', () => {
  try { if (typeof ensureAudio === 'function') ensureAudio(); } catch (_) {}
  tryStartTitleAudio();
});
window.addEventListener('focus', tryStartTitleAudio);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) tryStartTitleAudio();
});
['pointerdown', 'keydown', 'touchstart', 'mousedown'].forEach((evt) => {
  document.addEventListener(evt, () => {
    if (isOnTitleStartScreen()) {
      tryStartTitleAudio();
    }
  }, { capture: true, passive: true });
});

function updateTitleBgm(dt = 1) {
  const onStart = isOnTitleStartScreen();
  if (titleAudioEl) {
    if (!onStart || muted) {
      if (!titleAudioEl.paused) stopTitleAudioFade();
    } else if (titleAudioEl.paused && titleAudioUnlocked && !titleAudioFading) {
      titleAudioEl.volume = 0.22;
      titleAudioEl.play().catch(() => {});
    }
  }
  let targetVol = 0;
  const onTitleOrMenu = onStart && (!titleAudioEl || titleAudioEl.paused);
  if (!muted && onTitleOrMenu && audioCtx && titleBgmBuffer) {
    targetVol = 0.24;
  }
  if (targetVol > 0) {
    if (!titleBgmPlaying && audioCtx.state === 'running') {
      try {
        const src = audioCtx.createBufferSource();
        src.buffer = titleBgmBuffer;
        src.loop = true;
        const g = audioCtx.createGain();
        g.gain.setValueAtTime(0, audioCtx.currentTime);
        src.connect(g);
        g.connect(audioCtx.destination);
        src.start(0);
        titleBgmSource = src;
        titleBgmGain = g;
        titleBgmPlaying = true;
        titleBgmFadeOutTimer = 0;
      } catch (e) {}
    }
    if (titleBgmPlaying && titleBgmGain) {
      const cur = titleBgmGain.gain.value;
      const next = cur + (targetVol - cur) * Math.min(1, 0.08 * dt);
      titleBgmGain.gain.setValueAtTime(next, audioCtx.currentTime);
      titleBgmFadeOutTimer = 0;
    }
  } else if (titleBgmPlaying && titleBgmGain) {
    const cur = titleBgmGain.gain.value;
    const next = cur + (0 - cur) * Math.min(1, 0.14 * dt);
    titleBgmGain.gain.setValueAtTime(next, audioCtx.currentTime);
    titleBgmFadeOutTimer += dt;
    if (next < 0.002 || titleBgmFadeOutTimer > 40) {
      stopTitleBgmImmediate();
    }
  }
}

const KOKIRI_BGM_URL = "assets/audio/kokiri_bgm.mp3";
let kokiriBgmBuffer = null;
let kokiriBgmDecoding = false;
let kokiriBgmSource = null;
let kokiriBgmGain = null;
let kokiriBgmPlaying = false;
let kokiriBgmFadeOutTimer = 0;

function preloadKokiriBgm() {
  if (!audioCtx || kokiriBgmBuffer || kokiriBgmDecoding) return;
  kokiriBgmDecoding = true;
  try {
    fetch(KOKIRI_BGM_URL)
    .then((res) => res.arrayBuffer())
    .then((buf) => audioCtx.decodeAudioData(buf,
      (decoded) => {
        kokiriBgmBuffer = decoded;
        kokiriBgmDecoding = false;
      },
      () => {
        kokiriBgmDecoding = false;
      }
    ))
    .catch(() => {});
  } catch (_) {
    kokiriBgmDecoding = false;
  }
}

function stopKokiriBgmImmediate() {
  if (kokiriBgmGain && audioCtx) {
    try {
      kokiriBgmGain.gain.cancelScheduledValues(audioCtx.currentTime);
      kokiriBgmGain.gain.setValueAtTime(0, audioCtx.currentTime);
    } catch (_) {}
  }
  if (kokiriBgmSource) {
    try { kokiriBgmSource.stop(); } catch (_) {}
    try { kokiriBgmSource.disconnect(); } catch (_) {}
    kokiriBgmSource = null;
  }
  kokiriBgmPlaying = false;
  kokiriBgmFadeOutTimer = 0;
}

function updateKokiriBgm(dt = 1) {
  let targetVol = 0;
  const inKokiriForest = (gameState === STATE.READY || gameState === STATE.PLAYING)
    && startBiomeIdx === 0
    && getBiome().id === 'kokiri_village';
  if (!muted && inKokiriForest && audioCtx && kokiriBgmBuffer) {
    targetVol = 0.068;
    if (skullKidPlaying && skullKidGain) {
      const skRatio = Math.min(1, Math.max(0, skullKidGain.gain.value / 0.75));
      targetVol *= Math.max(0.25, 1 - skRatio * 0.75);
    }
  }

  if (targetVol > 0.002 && audioCtx && kokiriBgmBuffer) {
    if (!kokiriBgmGain) {
      kokiriBgmGain = audioCtx.createGain();
      kokiriBgmGain.gain.setValueAtTime(0, audioCtx.currentTime);
      kokiriBgmGain.connect(audioCtx.destination);
    }
    if (!kokiriBgmPlaying) {
      const src = audioCtx.createBufferSource();
      src.buffer = kokiriBgmBuffer;
      src.loop = true;
      src.connect(kokiriBgmGain);
      kokiriBgmGain.gain.setValueAtTime(0, audioCtx.currentTime);
      src.start(0);
      kokiriBgmSource = src;
      kokiriBgmPlaying = true;
    }
    kokiriBgmFadeOutTimer = 0;
    kokiriBgmGain.gain.setTargetAtTime(targetVol, audioCtx.currentTime, 0.45);
  } else if (kokiriBgmPlaying && kokiriBgmGain && audioCtx) {
    kokiriBgmGain.gain.setTargetAtTime(0, audioCtx.currentTime, muted ? 0.02 : 0.45);
    kokiriBgmFadeOutTimer += dt;
    if (kokiriBgmFadeOutTimer > (muted ? 6 : 110)) {
      stopKokiriBgmImmediate();
    }
  }
}

const LOST_WOODS_BGM_URL = "assets/audio/lost_woods_bgm.mp3";
let lostWoodsBgmBuffer = null;
let lostWoodsBgmDecoding = false;
let lostWoodsBgmSource = null;
let lostWoodsBgmGain = null;
let lostWoodsBgmPlaying = false;
let lostWoodsBgmFadeOutTimer = 0;

function preloadLostWoodsBgm() {
  if (!audioCtx || lostWoodsBgmBuffer || lostWoodsBgmDecoding) return;
  lostWoodsBgmDecoding = true;
  try {
    fetch(LOST_WOODS_BGM_URL)
    .then((res) => res.arrayBuffer())
    .then((buf) => audioCtx.decodeAudioData(buf,
      (decoded) => {
        lostWoodsBgmBuffer = decoded;
        lostWoodsBgmDecoding = false;
      },
      () => {
        lostWoodsBgmDecoding = false;
      }
    ))
    .catch(() => {});
  } catch (_) {
    lostWoodsBgmDecoding = false;
  }
}

function stopLostWoodsBgmImmediate() {
  if (lostWoodsBgmGain && audioCtx) {
    try {
      lostWoodsBgmGain.gain.cancelScheduledValues(audioCtx.currentTime);
      lostWoodsBgmGain.gain.setValueAtTime(0, audioCtx.currentTime);
    } catch (_) {}
  }
  if (lostWoodsBgmSource) {
    try { lostWoodsBgmSource.stop(); } catch (_) {}
    try { lostWoodsBgmSource.disconnect(); } catch (_) {}
    lostWoodsBgmSource = null;
  }
  lostWoodsBgmPlaying = false;
  lostWoodsBgmFadeOutTimer = 0;
}

function updateLostWoodsBgm(dt = 1) {
  let targetVol = 0;
  const inLostWoods = (gameState === STATE.READY || gameState === STATE.PLAYING)
    && startBiomeIdx === 0
    && getBiome().id === 'kokiri_lost_woods';
  if (!muted && inLostWoods && audioCtx && lostWoodsBgmBuffer) {
    targetVol = 0.036;
    if (skullKidPlaying && skullKidGain) {
      const skRatio = Math.min(1, Math.max(0, skullKidGain.gain.value / 0.75));
      targetVol *= Math.max(0.65, 1 - skRatio * 0.35);
    }
  }

  if (targetVol > 0.002 && audioCtx && lostWoodsBgmBuffer) {
    if (!lostWoodsBgmGain) {
      lostWoodsBgmGain = audioCtx.createGain();
      lostWoodsBgmGain.gain.setValueAtTime(0, audioCtx.currentTime);
      lostWoodsBgmGain.connect(audioCtx.destination);
    }
    if (!lostWoodsBgmPlaying) {
      const src = audioCtx.createBufferSource();
      src.buffer = lostWoodsBgmBuffer;
      src.loop = true;
      src.loopStart = 0;
      src.loopEnd = Math.min(lostWoodsBgmBuffer.duration, 32.305);
      src.connect(lostWoodsBgmGain);
      lostWoodsBgmGain.gain.setValueAtTime(0, audioCtx.currentTime);
      src.start(0, audioCtx.currentTime % src.loopEnd);
      lostWoodsBgmSource = src;
      lostWoodsBgmPlaying = true;
    }
    lostWoodsBgmFadeOutTimer = 0;
    lostWoodsBgmGain.gain.setTargetAtTime(targetVol, audioCtx.currentTime, 0.45);
  } else if (lostWoodsBgmPlaying && lostWoodsBgmGain && audioCtx) {
    lostWoodsBgmGain.gain.setTargetAtTime(0, audioCtx.currentTime, muted ? 0.02 : 0.45);
    lostWoodsBgmFadeOutTimer += dt;
    if (lostWoodsBgmFadeOutTimer > (muted ? 6 : 110)) {
      stopLostWoodsBgmImmediate();
    }
  }
}

const FOREST_TEMPLE_BGM_URL = "assets/audio/forest_temple_bgm.mp3";
let forestTempleBgmBuffer = null;
let forestTempleBgmDecoding = false;
let forestTempleBgmSource = null;
let forestTempleBgmGain = null;
let forestTempleBgmPlaying = false;
let forestTempleBgmFadeOutTimer = 0;

function preloadForestTempleBgm() {
  if (!audioCtx || forestTempleBgmBuffer || forestTempleBgmDecoding) return;
  forestTempleBgmDecoding = true;
  try {
    fetch(FOREST_TEMPLE_BGM_URL)
    .then((res) => res.arrayBuffer())
    .then((buf) => audioCtx.decodeAudioData(buf,
      (decoded) => {
        forestTempleBgmBuffer = decoded;
        forestTempleBgmDecoding = false;
      },
      () => {
        forestTempleBgmDecoding = false;
      }
    ))
    .catch(() => {});
  } catch (_) {
    forestTempleBgmDecoding = false;
  }
}

function stopForestTempleBgmImmediate() {
  if (forestTempleBgmGain && audioCtx) {
    try {
      forestTempleBgmGain.gain.cancelScheduledValues(audioCtx.currentTime);
      forestTempleBgmGain.gain.setValueAtTime(0, audioCtx.currentTime);
    } catch (_) {}
  }
  if (forestTempleBgmSource) {
    try { forestTempleBgmSource.stop(); } catch (_) {}
    try { forestTempleBgmSource.disconnect(); } catch (_) {}
    forestTempleBgmSource = null;
  }
  forestTempleBgmPlaying = false;
  forestTempleBgmFadeOutTimer = 0;
}

function updateForestTempleBgm(dt = 1) {
  let targetVol = 0;
  const inForestTemple = (gameState === STATE.READY || gameState === STATE.PLAYING)
    && startBiomeIdx === 0
    && getBiome().id === 'kokiri_temple';
  if (!muted && inForestTemple && audioCtx && forestTempleBgmBuffer) {
    targetVol = 0.055;
  }

  if (targetVol > 0.002 && audioCtx && forestTempleBgmBuffer) {
    if (!forestTempleBgmGain) {
      forestTempleBgmGain = audioCtx.createGain();
      forestTempleBgmGain.gain.setValueAtTime(0, audioCtx.currentTime);
      forestTempleBgmGain.connect(audioCtx.destination);
    }
    if (!forestTempleBgmPlaying) {
      const src = audioCtx.createBufferSource();
      src.buffer = forestTempleBgmBuffer;
      src.loop = true;
      src.connect(forestTempleBgmGain);
      forestTempleBgmGain.gain.setValueAtTime(0, audioCtx.currentTime);
      src.start(0);
      forestTempleBgmSource = src;
      forestTempleBgmPlaying = true;
    }
    forestTempleBgmFadeOutTimer = 0;
    forestTempleBgmGain.gain.setTargetAtTime(targetVol, audioCtx.currentTime, 0.45);
  } else if (forestTempleBgmPlaying && forestTempleBgmGain && audioCtx) {
    forestTempleBgmGain.gain.setTargetAtTime(0, audioCtx.currentTime, muted ? 0.02 : 0.45);
    forestTempleBgmFadeOutTimer += dt;
    if (forestTempleBgmFadeOutTimer > (muted ? 6 : 110)) {
      stopForestTempleBgmImmediate();
    }
  }
}

const GOHMA_BGM_URL = "assets/audio/gohma_bgm.mp3";
let gohmaBgmBuffer = null;
let gohmaBgmDecoding = false;
let gohmaBgmSource = null;
let gohmaBgmGain = null;
let gohmaBgmPlaying = false;
let gohmaBgmFadeOutTimer = 0;

function preloadGohmaBgm() {
  if (!audioCtx || gohmaBgmBuffer || gohmaBgmDecoding) return;
  gohmaBgmDecoding = true;
  try {
    fetch(GOHMA_BGM_URL)
    .then((res) => res.arrayBuffer())
    .then((buf) => audioCtx.decodeAudioData(buf,
      (decoded) => {
        gohmaBgmBuffer = decoded;
        gohmaBgmDecoding = false;
      },
      () => {
        gohmaBgmDecoding = false;
      }
    ))
    .catch(() => {});
  } catch (_) {
    gohmaBgmDecoding = false;
  }
}

function stopGohmaBgmImmediate() {
  if (gohmaBgmGain && audioCtx) {
    try {
      gohmaBgmGain.gain.cancelScheduledValues(audioCtx.currentTime);
      gohmaBgmGain.gain.setValueAtTime(0, audioCtx.currentTime);
    } catch (_) {}
  }
  if (gohmaBgmSource) {
    try { gohmaBgmSource.stop(); } catch (_) {}
    try { gohmaBgmSource.disconnect(); } catch (_) {}
    gohmaBgmSource = null;
  }
  gohmaBgmPlaying = false;
  gohmaBgmFadeOutTimer = 0;
}

function updateGohmaBgm(dt = 1) {
  let targetVol = 0;
  const inGohmaFight = (gameState === STATE.READY || gameState === STATE.PLAYING)
    && startBiomeIdx === 0
    && getBiome().id === 'kokiri_boss'
    && !gohma.defeated;
  if (!muted && inGohmaFight && audioCtx && gohmaBgmBuffer) {
    targetVol = 0.070;
  }

  if (targetVol > 0.002 && audioCtx && gohmaBgmBuffer) {
    if (!gohmaBgmGain) {
      gohmaBgmGain = audioCtx.createGain();
      gohmaBgmGain.gain.setValueAtTime(0, audioCtx.currentTime);
      gohmaBgmGain.connect(audioCtx.destination);
    }
    if (!gohmaBgmPlaying) {
      const src = audioCtx.createBufferSource();
      src.buffer = gohmaBgmBuffer;
      src.loop = true;
      src.connect(gohmaBgmGain);
      gohmaBgmGain.gain.setValueAtTime(0, audioCtx.currentTime);
      src.start(0);
      gohmaBgmSource = src;
      gohmaBgmPlaying = true;
    }
    gohmaBgmFadeOutTimer = 0;
    gohmaBgmGain.gain.setTargetAtTime(targetVol, audioCtx.currentTime, 0.35);
  } else if (gohmaBgmPlaying && gohmaBgmGain && audioCtx) {
    gohmaBgmGain.gain.setTargetAtTime(0, audioCtx.currentTime, muted ? 0.02 : 0.45);
    gohmaBgmFadeOutTimer += dt;
    if (gohmaBgmFadeOutTimer > (muted ? 6 : 110)) {
      stopGohmaBgmImmediate();
    }
  }
}

const MENU_BGM_URL = "assets/audio/menu_bgm.mp3";
const TAP_OPEN_SFX_URL = "assets/audio/tap_open_sfx.mp3";
let menuBgmBuffer = null;
let menuBgmDecoding = false;
let menuBgmSource = null;
let menuBgmGain = null;
let menuBgmPlaying = false;
let menuBgmDesired = false;
let tapOpenSfxBuffer = null;
let tapOpenSfxDecoding = false;
const MENU_BTN_SFX_URL = "assets/audio/menu_btn_sfx.mp3";
let pendingTapOpenSfx = false;
let menuBtnSfxBuffer = null;
let menuBtnSfxDecoding = false;
const MENU_BACK_SFX_URL = "assets/audio/menu_back_sfx.mp3";
let pendingMenuBtnSfx = false;
let menuBackSfxBuffer = null;
let menuBackSfxDecoding = false;
let pendingMenuBackSfx = false;

function shouldPlayMenuBgm() {
  if (typeof STATE === 'undefined' || typeof gameState === 'undefined' || gameState !== STATE.TITLE) return false;
  const el = document.getElementById('start-screen');
  return !el || el.classList.contains('hidden') || el.classList.contains('fading');
}

function preloadMenuAudio() {
  if (!audioCtx) return;
  if (!menuBgmBuffer && !menuBgmDecoding) {
    menuBgmDecoding = true;
    try {
      fetch(MENU_BGM_URL)
    .then((res) => res.arrayBuffer())
    .then((buf) => audioCtx.decodeAudioData(buf,
        (decoded) => {
          menuBgmBuffer = decoded;
          menuBgmDecoding = false;
          if (menuBgmDesired && !muted && shouldPlayMenuBgm()) {
            playMenuBgm();
          }
        },
        () => {
          menuBgmDecoding = false;
        }
      ))
    .catch(() => {});
    } catch (_) {
      menuBgmDecoding = false;
    }
  }
  if (!menuBackSfxBuffer && !menuBackSfxDecoding) {
    menuBackSfxDecoding = true;
    try {
      fetch(MENU_BACK_SFX_URL)
    .then((res) => res.arrayBuffer())
    .then((buf) => audioCtx.decodeAudioData(buf,
        (decoded) => {
          menuBackSfxBuffer = decoded;
          menuBackSfxDecoding = false;
          if (pendingMenuBackSfx && !muted) {
            pendingMenuBackSfx = false;
            playMenuBackSfx();
          }
        },
        () => {
          menuBackSfxDecoding = false;
        }
      ))
    .catch(() => {});
    } catch (_) {
      menuBackSfxDecoding = false;
    }
  }
  if (!menuBtnSfxBuffer && !menuBtnSfxDecoding) {
    menuBtnSfxDecoding = true;
    try {
      fetch(MENU_BTN_SFX_URL)
    .then((res) => res.arrayBuffer())
    .then((buf) => audioCtx.decodeAudioData(buf,
        (decoded) => {
          menuBtnSfxBuffer = decoded;
          menuBtnSfxDecoding = false;
          if (pendingMenuBtnSfx && !muted) {
            pendingMenuBtnSfx = false;
            playMenuBtnSfx();
          }
        },
        () => {
          menuBtnSfxDecoding = false;
        }
      ))
    .catch(() => {});
    } catch (_) {
      menuBtnSfxDecoding = false;
    }
  }
  if (!tapOpenSfxBuffer && !tapOpenSfxDecoding) {
    tapOpenSfxDecoding = true;
    try {
      fetch(TAP_OPEN_SFX_URL)
    .then((res) => res.arrayBuffer())
    .then((buf) => audioCtx.decodeAudioData(buf,
        (decoded) => {
          tapOpenSfxBuffer = decoded;
          tapOpenSfxDecoding = false;
          if (pendingTapOpenSfx && !muted) {
            pendingTapOpenSfx = false;
            playTapOpenSfx();
          }
        },
        () => {
          tapOpenSfxDecoding = false;
        }
      ))
    .catch(() => {});
    } catch (_) {
      tapOpenSfxDecoding = false;
    }
  }
}

function playMenuBgm() {
  menuBgmDesired = true;
  if (muted || !shouldPlayMenuBgm()) return;
  const ac = ensureAudio();
  if (!ac || !menuBgmBuffer || menuBgmPlaying) return;
  try {
    if (!menuBgmGain) {
      menuBgmGain = ac.createGain();
      menuBgmGain.gain.setValueAtTime(0.001, ac.currentTime);
      menuBgmGain.connect(ac.destination);
    }
    const src = ac.createBufferSource();
    src.buffer = menuBgmBuffer;
    src.loop = true;
    src.connect(menuBgmGain);
    menuBgmGain.gain.cancelScheduledValues(ac.currentTime);
    menuBgmGain.gain.setValueAtTime(0.001, ac.currentTime);
    menuBgmGain.gain.setTargetAtTime(0.075, ac.currentTime, 0.35);
    src.start(0);
    menuBgmSource = src;
    menuBgmPlaying = true;
  } catch (_) {}
}

function stopMenuBgm() {
  menuBgmDesired = false;
  if (menuBgmGain && audioCtx) {
    try {
      menuBgmGain.gain.cancelScheduledValues(audioCtx.currentTime);
      menuBgmGain.gain.setValueAtTime(0, audioCtx.currentTime);
    } catch (_) {}
  }
  if (menuBgmSource) {
    try { menuBgmSource.stop(); } catch (_) {}
    try { menuBgmSource.disconnect(); } catch (_) {}
    menuBgmSource = null;
  }
  menuBgmPlaying = false;
}

function playTapOpenSfx() {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  if (!tapOpenSfxBuffer) {
    pendingTapOpenSfx = true;
    return;
  }
  try {
    const src = ac.createBufferSource();
    const gain = ac.createGain();
    src.buffer = tapOpenSfxBuffer;
    gain.gain.setValueAtTime(0.22, ac.currentTime);
    src.connect(gain);
    gain.connect(ac.destination);
    src.start(0);
  } catch (_) {}
}

function playMenuBtnSfx() {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  if (!menuBtnSfxBuffer) {
    pendingMenuBtnSfx = true;
    return;
  }
  try {
    const src = ac.createBufferSource();
    const gain = ac.createGain();
    src.buffer = menuBtnSfxBuffer;
    gain.gain.setValueAtTime(0.28, ac.currentTime);
    src.connect(gain);
    gain.connect(ac.destination);
    src.start(0);
  } catch (_) {}
}

function playMenuBackSfx() {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  if (!menuBackSfxBuffer) {
    pendingMenuBackSfx = true;
    return;
  }
  try {
    const src = ac.createBufferSource();
    const gain = ac.createGain();
    src.buffer = menuBackSfxBuffer;
    gain.gain.setValueAtTime(0.28, ac.currentTime);
    src.connect(gain);
    gain.connect(ac.destination);
    src.start(0);
  } catch (_) {}
}

function ensureAudio() {
  if (muted) return null;
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  preloadSkullKidAudio();
  preloadTitleBgm();
  preloadKokiriBgm();
  preloadLostWoodsBgm();
  preloadForestTempleBgm();
  preloadGohmaBgm();
  preloadMenuAudio();
  return audioCtx;
}

function playTone(freq, endFreq, dur, type = 'square', vol = 0.08, delay = 0) {
  const ac = ensureAudio();
  if (!ac || muted) return;
  const now = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
  }
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(now);
  osc.stop(now + dur + 0.01);
}

function sfxFlap() {
  playTone(220, 420, 0.09, 'triangle', 0.1);
}

function sfxRupee(big = false) {
  if (big) {
    playTone(660, 660, 0.07, 'square', 0.07, 0);
    playTone(880, 880, 0.07, 'square', 0.07, 0.06);
    playTone(1320, 1320, 0.14, 'square', 0.08, 0.12);
  } else {
    playTone(784, 784, 0.06, 'square', 0.06, 0);
    playTone(1175, 1175, 0.12, 'square', 0.07, 0.055);
  }
}

function sfxHeart() {
  playTone(523, 523, 0.07, 'sine', 0.11, 0);
  playTone(659, 659, 0.07, 'sine', 0.11, 0.06);
  playTone(784, 1046, 0.16, 'sine', 0.12, 0.12);
}

function sfxHeartContainer() {
  playTone(523, 523, 0.09, 'triangle', 0.11, 0);
  playTone(659, 659, 0.09, 'triangle', 0.11, 0.08);
  playTone(784, 784, 0.09, 'triangle', 0.11, 0.16);
  playTone(1046, 1046, 0.28, 'triangle', 0.13, 0.24);
}

const RUPEE_DEFS = {
  green_rupee:  { val: 1,   score: 1,  main: '#1cd44d', light: '#92ffb0', dark: '#0d8a2d', particle: '#4dff79' },
  blue_rupee:   { val: 5,   score: 3,  main: '#2299ff', light: '#9be2ff', dark: '#1155a8', particle: '#4ecbff' },
  red_rupee:    { val: 20,  score: 5,  main: '#eb3434', light: '#ff9e9e', dark: '#991515', particle: '#ff6666' },
  silver_rupee: { val: 100, score: 10, main: '#d9e4ec', light: '#ffffff', dark: '#7c8e9e', particle: '#e8f4ff' },
  gold_rupee:   { val: 200, score: 15, main: '#f5c427', light: '#fff6a8', dark: '#a67408', particle: '#ffe066' }
};

function rollRupeeType() {
  const r = Math.random();
  if (r < 0.64) return 'green_rupee';
  if (r < 0.86) return 'blue_rupee';
  if (r < 0.96) return 'red_rupee';
  if (r < 0.99) return 'silver_rupee';
  return 'gold_rupee';
}

function sfxScore() {
  playTone(587, 880, 0.08, 'triangle', 0.06);
}

function sfxHit() {
  playTone(190, 65, 0.22, 'sawtooth', 0.11);
}

function sfxGameOver() {
  playTone(392, 370, 0.18, 'triangle', 0.1, 0);
  playTone(349, 330, 0.18, 'triangle', 0.1, 0.18);
  playTone(311, 294, 0.18, 'triangle', 0.1, 0.36);
  playTone(262, 196, 0.42, 'triangle', 0.11, 0.54);
}

function setSoundEnabled(enabled) {
  saveData.soundOn = enabled;
  muted = !enabled;
  if (muted && skullKidGain && audioCtx) {
    skullKidGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.02);
  }
  if (muted && kokiriBgmGain && audioCtx) {
    kokiriBgmGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.02);
  }
  if (muted && lostWoodsBgmGain && audioCtx) {
    lostWoodsBgmGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.02);
  }
  if (muted && forestTempleBgmGain && audioCtx) {
    forestTempleBgmGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.02);
  }
  if (muted && gohmaBgmGain && audioCtx) {
    gohmaBgmGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.02);
  }
  if (muted) {
    stopMenuBgm();
  } else if (shouldPlayMenuBgm()) {
    playMenuBgm();
  }
  syncMuteIcon();
  const setSoundBtn = document.getElementById('set-sound');
  if (setSoundBtn) {
    setSoundBtn.textContent = enabled ? 'ON' : 'OFF';
    setSoundBtn.classList.toggle('off', !enabled);
  }
  persistSave();
}
