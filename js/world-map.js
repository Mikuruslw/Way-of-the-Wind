// --- Extensible World Map Registry & Progression ---
const WORLD_MAP_IMAGES = {
  hyrule: "assets/images/img_0329.jpg",
  termina: "assets/images/img_0330.jpg",
  link_head: "assets/images/img_0331.png"
};

const WORLD_MAPS = [
  {
    id: 'hyrule',
    name: 'Hyrule',
    mapSrc: WORLD_MAP_IMAGES.hyrule,
    defaultAreaId: 'kokiri_forest',
    areas: [
      { id: 'kokiri_forest', name: 'Kokiri Forest', x: 0.175, y: 0.215, stageIdx: 0, available: true, pairedWith: 'lost_woods', required: true },
      { id: 'lost_woods', name: 'Lost Woods', x: 0.390, y: 0.220, stageIdx: 1, available: true, unlockedByOwl: true, required: true },
      { id: 'hyrule_field', name: 'Hyrule Field', x: 0.360, y: 0.545, stageIdx: null, available: false, required: true },
      { id: 'lon_lon_ranch', name: 'Lon Lon Ranch', x: 0.245, y: 0.455, stageIdx: null, available: false, required: true },
      { id: 'death_mountain', name: 'Death Mountain', x: 0.745, y: 0.235, stageIdx: null, available: false, required: true },
      { id: 'zoras_domain', name: "Zora's Domain", x: 0.805, y: 0.480, stageIdx: null, available: false, pairedWith: 'lake_hylia', required: true },
      { id: 'lake_hylia', name: 'Lake Hylia', x: 0.560, y: 0.750, stageIdx: null, available: false, unlockedByOwl: true, required: true },
      { id: 'gerudo_valley', name: 'Gerudo Valley', x: 0.160, y: 0.755, stageIdx: null, available: false, required: true },
      { id: 'ganons_castle', name: "Hyrule Castle (Ganon's Castle)", x: 0.515, y: 0.455, stageIdx: null, available: false, required: true }
    ]
  },
  {
    id: 'termina',
    name: 'Termina',
    mapSrc: WORLD_MAP_IMAGES.termina,
    defaultAreaId: 'clock_town',
    areas: [
      { id: 'clock_town', name: 'Clock Town', x: 0.500, y: 0.500, stageIdx: null, available: false, required: true },
      { id: 'southern_swamp', name: 'Southern Swamp', x: 0.790, y: 0.520, stageIdx: null, available: false, required: true },
      { id: 'woodfall', name: 'Woodfall', x: 0.520, y: 0.770, stageIdx: null, available: false, required: true },
      { id: 'snowhead', name: 'Snowhead', x: 0.500, y: 0.230, stageIdx: null, available: false, required: true },
      { id: 'great_bay', name: 'Great Bay', x: 0.160, y: 0.740, stageIdx: null, available: false, required: true },
      { id: 'ikana_canyon', name: 'Ikana Canyon', x: 0.830, y: 0.210, stageIdx: null, available: false, required: true },
      { id: 'stone_tower', name: 'Stone Tower', x: 0.910, y: 0.760, stageIdx: null, available: false, required: true }
    ]
  }
];

function getWorldDef(worldId) {
  return WORLD_MAPS.find((w) => w.id === worldId) || WORLD_MAPS[0];
}

function getWorldProgress(worldId) {
  saveData.worldProgress = normalizeWorldProgress(saveData.worldProgress);
  if (!saveData.worldProgress[worldId]) {
    const wDef = getWorldDef(worldId);
    saveData.worldProgress[worldId] = {
      unlockedAreas: [],
      completedAreas: [],
      selectedAreaId: wDef.defaultAreaId || ''
    };
  }
  return saveData.worldProgress[worldId];
}

function isHyruleComplete() {
  const hyrule = getWorldDef('hyrule');
  const prog = getWorldProgress('hyrule');
  return hyrule.areas.every((a) => !a.required || (a.available && prog.completedAreas.includes(a.id)));
}

function unlockWorldArea(worldId, areaId) {
  const wDef = getWorldDef(worldId);
  const area = wDef.areas.find((a) => a.id === areaId);
  if (!area || !area.available) return false;
  const prog = getWorldProgress(worldId);
  if (!prog.unlockedAreas.includes(areaId)) {
    prog.unlockedAreas.push(areaId);
    persistSave();
    return true;
  }
  return false;
}

function completeWorldArea(worldId, areaId) {
  const wDef = getWorldDef(worldId);
  const idx = wDef.areas.findIndex((a) => a.id === areaId);
  if (idx === -1) return;
  const prog = getWorldProgress(worldId);
  if (!prog.completedAreas.includes(areaId)) {
    prog.completedAreas.push(areaId);
  }
  // Sequentially unlock next available area (skipping areas unlocked via Owl Statue)
  for (let i = idx + 1; i < wDef.areas.length; i++) {
    const nxt = wDef.areas[i];
    if (nxt.unlockedByOwl) continue;
    if (nxt.available) {
      unlockWorldArea(worldId, nxt.id);
    }
    break;
  }
  if (worldId === 'hyrule' && !saveData.terminaUnlocked && isHyruleComplete()) {
    saveData.terminaUnlocked = true;
    saveData.terminaNewlyUnlocked = true;
  }
  persistSave();
}

function showMenu() {
  startBiomeIdx = 0;
  resetGame();
  gameState = STATE.TITLE;
  syncOverlays();
}

function startGame(biomeIdx = 0) {
  ensureAudio();
  stopMenuBgm();
  startBiomeIdx = typeof biomeIdx === 'number' ? biomeIdx : 0;
  shopModal.classList.add('hidden');
  settingsModal.classList.add('hidden');
  resetGame();
  gameState = STATE.READY;
  syncOverlays();
  sfxScore();
}

function startAtKokiriStage(stageIdx) {
  const sIdx = Math.max(0, Math.min(KOKIRI_STAGES.length - 1, stageIdx | 0));
  const stageScores = [0, 25, 65, 90];
  if (typeof hideAllFileScreens === 'function') hideAllFileScreens();
  startGame(0);
  kokiriStageIdx = sIdx;
  score = stageScores[sIdx];
  mapChunks = [];
  lastFloorY = LOGICAL_H - GROUND_H;
  lastArchetype = '';
  nextChunkIdx = sIdx === 0 ? 0 : 10;
  let rx = 0;
  for (let i = 0; i < 4; i++) {
    const ch = createMapChunk(nextChunkIdx++, rx);
    mapChunks.push(ch);
    rx += ch.w;
  }
  biomeBanner = { text: KOKIRI_STAGES[kokiriStageIdx].name, timer: 130 };
  const devPanel = document.getElementById('dev-warp-panel');
  if (devPanel) devPanel.classList.add('hidden');
  syncOverlays();
}

function flap() {
  player.vy = FLAP_VEL;
  player.wingPhase = 1;
  sfxFlap();
  spawnParticles(player.x - 14, player.y + 8, '#d9f2b4', 4);
}

function triggerGameOver() {
  gameState = STATE.GAMEOVER;
  gameOverTime = performance.now();
  saveData.bankedRupees += rupees;
  const lvlSave = getLevelSave(BIOMES[startBiomeIdx].id);
  if (score > (lvlSave.bestScore || 0)) {
    lvlSave.bestScore = score;
    bestScore = score;
    isNewBest = true;
  }
  completeWorldArea('hyrule', 'kokiri_forest');
  const hProg = getWorldProgress('hyrule');
  if (hProg.unlockedAreas.includes('lost_woods')) {
    completeWorldArea('hyrule', 'lost_woods');
  }
  persistSave();
  const goTitle = gameoverOverlay.querySelector('h2');
  if (goTitle) {
    goTitle.textContent = 'GAME OVER';
    goTitle.style.color = '';
  }
  document.getElementById('go-score').textContent = String(score);
  document.getElementById('go-best').textContent = String(bestScore);
  document.getElementById('go-rupees').textContent = String(rupees);
  document.getElementById('go-bank').textContent = String(saveData.bankedRupees);
  document.getElementById('go-new-best').classList.toggle('hidden', !isNewBest);
  syncOverlays();
  sfxGameOver();
}

function triggerLevelClear() {
  gameState = STATE.GAMEOVER;
  gameOverTime = performance.now();
  saveData.bankedRupees += rupees;
  const lvlSave = getLevelSave(BIOMES[startBiomeIdx].id);
  if (score > (lvlSave.bestScore || 0)) {
    lvlSave.bestScore = score;
    bestScore = score;
    isNewBest = true;
  }
  persistSave();
  const goTitle = gameoverOverlay.querySelector('h2');
  if (goTitle) {
    goTitle.textContent = 'KOKIRI FOREST CLEARED!';
    goTitle.style.color = '#7bff98';
  }
  document.getElementById('go-score').textContent = String(score);
  document.getElementById('go-best').textContent = String(bestScore);
  document.getElementById('go-rupees').textContent = String(rupees);
  document.getElementById('go-bank').textContent = String(saveData.bankedRupees);
  document.getElementById('go-new-best').classList.toggle('hidden', !isNewBest);
  syncOverlays();
  sfxHeartContainer();
}

function damagePlayer() {
  if (player.invuln > 0 || gameState !== STATE.PLAYING) return;
  hearts -= 1;
  if (saveData.shakeOn) shakeTimer = 14;
  flashTimer = 10;
  sfxHit();
  spawnParticles(player.x, player.y, '#ff5959', 12);
  if (hearts <= 0) {
    hearts = 0;
    triggerGameOver();
  } else {
    player.invuln = 75;
    player.vy = -4.5;
  }
}

// --- Continuous 2D Side-Scroller Map Engine (Kokiri Forest) ---
function getStageForChunk(idx) {
  if (typeof kokiriStageIdx === 'number' && KOKIRI_STAGES[kokiriStageIdx]) {
    return KOKIRI_STAGES[kokiriStageIdx].id;
  }
  return 'kokiri_village';
}

function fitSpriteByH(spriteKey, targetH) {
  const img = spriteImages[spriteKey];
  const nw = (img && img.naturalWidth) ? img.naturalWidth : 80;
  const nh = (img && img.naturalHeight) ? img.naturalHeight : 100;
  const h = Math.round(targetH);
  const w = Math.max(28, Math.round(h * (nw / nh)));
  return { w, h };
}

function addChunkEnemy(chunk, dx, centerY, pool, isSkulltula = false, ceilY = 38, opts = {}) {
  if (isSkulltula) {
    const sw = opts.size || (56 + Math.floor(Math.random() * 20));
    const sh = sw;
    const baseY = Math.round(centerY - sh / 2);
    const stationary = opts.stationary !== undefined ? opts.stationary : (Math.random() < 0.38);
    const bobAmp = stationary ? 0 : (12 + Math.random() * 14);
    const bobSpeed = 0.042 + Math.random() * 0.02;
    const bobPhase = Math.random() * Math.PI * 2;
    const skHb = {
      dx: dx + 10, y: baseY + 8, baseY: baseY + 8, w: sw - 20, h: sh - 16,
      managedByEnemy: true, kind: 'enemy'
    };
    chunk.enemies.push({
      kind: 'skulltula',
      frames: ['enemy_skulltula_f1', 'enemy_skulltula_f2', 'enemy_skulltula_f3', 'enemy_skulltula_f4'],
      animRate: 6,
      animOffset: Math.floor(Math.random() * 16),
      dx, y: baseY, baseY, w: sw, h: sh,
      webFromY: ceilY, bobAmp, bobSpeed, bobPhase,
      willDrop: Math.random() < 0.65,
      dropTriggered: false,
      dropState: 'idle',
      dropTimer: 0,
      dropAmount: 55 + Math.random() * 45,
      dropStartY: baseY,
      dropTargetY: baseY,
      hitbox: skHb
    });
    chunk.hitboxes.push(skHb);
    return;
  }
  if (opts.kind === 'poe') {
    const pw = 54, ph = 60;
    const baseY = Math.round(centerY - ph / 2);
    const bobAmp = 10 + Math.random() * 8;
    const bobSpeed = 0.045 + Math.random() * 0.02;
    const bobPhase = Math.random() * Math.PI * 2;
    const driftAmp = 16 + Math.random() * 12;
    const driftSpeed = 0.028 + Math.random() * 0.015;
    const hb = {
      dx: dx + 10, baseDx: dx + 10, y: baseY + 8, baseY: baseY + 8,
      w: pw - 20, h: ph - 16,
      managedByEnemy: true, kind: 'enemy'
    };
    const poeColors = ['green', 'red', 'purple', 'blue'];
    const poeColor = poeColors[Math.floor(Math.random() * poeColors.length)];
    const en = {
      kind: 'poe',
      poeColor,
      frames: Array.from({ length: 12 }, (_, idx) => `enemy_poe_${poeColor}_f${idx + 1}`),
      animRate: 4,
      animOffset: Math.floor(Math.random() * 18),
      dx, baseDx: dx, y: baseY, baseY, w: pw, h: ph,
      bobAmp, bobSpeed, bobPhase, driftAmp, driftSpeed,
      state: 'patrol', chaseTimer: 0, facingRight: false, hitbox: hb
    };
    chunk.enemies.push(en);
    chunk.hitboxes.push(hb);
    return;
  }
  if (opts.kind === 'deku_scrub') {
    // Ground-based enemy with permanent Deku Flower directly underneath!
    const dw = 60, dh = 62;
    const groundY = opts.groundY || (LOGICAL_H - GROUND_H);
    const baseY = Math.round(groundY - dh + 6);
    const en = {
      kind: 'deku_scrub',
      frames: ['enemy_deku_f1', 'enemy_deku_f6'],
      animRate: 14,
      animOffset: Math.floor(Math.random() * 10),
      dx, y: baseY, baseY, w: dw, h: dh,
      state: 'idle', // idle -> prep -> fire -> recoil -> idle
      stateTimer: 0,
      fireCooldown: 45 + Math.floor(Math.random() * 30),
      firedOnce: false
    };
    chunk.enemies.push(en);
    chunk.hitboxes.push({
      dx: dx + 12, y: baseY + 10, baseY: baseY + 10,
      w: dw - 24, h: dh - 14,
      kind: 'enemy'
    });
    return;
  }
  const e = pool[Math.floor(Math.random() * pool.length)];
  const baseY = Math.round(centerY - e.h / 2);
  const bobAmp = 7 + Math.random() * 6;
  const bobSpeed = 0.06 + Math.random() * 0.035;
  const bobPhase = Math.random() * Math.PI * 2;
  chunk.enemies.push({
    frames: e.frames,
    animRate: e.rate,
    animOffset: Math.floor(Math.random() * 16),
    dx, y: baseY, baseY, w: e.w, h: e.h,
    bobAmp, bobSpeed, bobPhase
  });
  chunk.hitboxes.push({
    dx: dx + 7, y: baseY + 7, baseY: baseY + 7,
    w: Math.max(18, e.w - 14), h: Math.max(18, e.h - 14),
    bobAmp, bobSpeed, bobPhase, kind: 'enemy'
  });
}

function createMapChunk(idx, startX) {
  const horizon = LOGICAL_H - GROUND_H;
  const stageId = getStageForChunk(idx);
  const isIntro = idx < 2;
  const isBoss = (stageId === 'kokiri_boss');
  const w = isBoss ? 260 : (stageId === 'kokiri_lost_woods' ? (210 + Math.floor(Math.random() * 40)) : (260 + Math.floor(Math.random() * 50)));

  const SKY_FOREST = [
    { frames: ['enemy_guay_f1', 'enemy_guay_f2', 'enemy_guay_f3', 'enemy_guay_f4'],       w: 48, h: 44, rate: 5 },
    { frames: ['enemy_peahat_f1', 'enemy_peahat_f2', 'enemy_peahat_f3', 'enemy_peahat_f4'], w: 48, h: 46, rate: 4 },
    { frames: ['enemy_keese_f1', 'enemy_keese_f2', 'enemy_keese_f3', 'enemy_keese_f4'],   w: 46, h: 44, rate: 5 }
  ];
  const SKY_DUNGEON = [
    { frames: ['enemy_keese_f1', 'enemy_keese_f2', 'enemy_keese_f3', 'enemy_keese_f4'],   w: 48, h: 46, rate: 5 },
    { frames: ['enemy_peahat_f1', 'enemy_peahat_f2', 'enemy_peahat_f3', 'enemy_peahat_f4'], w: 48, h: 46, rate: 4 }
  ];

  const VILLAGE_ARCHETYPES = ['brook_bridge', 'treehouse_mound', 'lantern_terraces', 'great_tree_glade', 'wildflower_hills', 'pine_ridge'];
  const WOODS_ARCHETYPES   = ['gnarled_steps', 'hollow_wall', 'gnarled_steps', 'hollow_wall', 'mist_ravine', 'mist_pool'];
  const TEMPLE_ARCHETYPES  = [
    'stone_corridor', 'pillar_hall', 'skulltula_alcove', 'chasm_bridge', 'temple_gate', 'triforce_hall', 'crystal_conduit',
    'pillar_twin_gate', 'pillar_stair_up', 'pillar_stair_down', 'pillar_high_arch',
    'pillar_low_squeeze', 'pillar_double_colonnade', 'pillar_ceiling_gauntlet', 'pillar_monolith',
    'pillar_narrow_needle', 'pillar_split_alcove', 'pillar_twin_floor_tall', 'pillar_inverted_twin',
    'pillar_stepped_gate', 'pillar_guardian_hall', 'pillar_ruined_bridge', 'pillar_cathedral',
    'moss_sanctuary', 'webbed_vault', 'poe_gallery', 'deku_ambush'
  ];

  let pool = VILLAGE_ARCHETYPES;
  if (stageId === 'kokiri_lost_woods') pool = WOODS_ARCHETYPES;
  else if (stageId === 'kokiri_temple') pool = TEMPLE_ARCHETYPES;

  let arch = 'boss_cavern';
  if (isIntro) {
    arch = idx === 0 ? 'wildflower_hills' : 'brook_bridge';
  } else if (!isBoss) {
    if (gameState === STATE.PLAYING && stageId === 'kokiri_village' && !midoFadoSpawned && score >= 4 && lastArchetype !== 'mido_fado_clearing') {
      arch = 'mido_fado_clearing';
    } else if (gameState === STATE.PLAYING && stageId === 'kokiri_lost_woods' && !skullKidSpawned && score >= 30 && lastArchetype !== 'skullkid_plateau') {
      arch = 'skullkid_plateau';
    } else if (gameState === STATE.PLAYING && stageId === 'kokiri_lost_woods' && !owlStatueSpawned && score >= 42 && lastArchetype !== 'hollow_wall') {
      arch = 'hollow_wall';
    } else if (gameState === STATE.PLAYING && stageId === 'kokiri_village' && kokiriHouseQueue.length > 0 && lastArchetype !== 'treehouse_mound' && (idx % 4 === 0 || idx > 15)) {
      arch = 'treehouse_mound';
    } else {
      const choices = pool.filter(a => a !== lastArchetype);
      arch = choices[Math.floor(Math.random() * choices.length)];
    }
  }
  lastArchetype = arch;

  const leftY = lastFloorY;
  const rightY = horizon;

  const chunk = {
    idx,
    stageId,
    arch,
    x: startX,
    w,
    leftY,
    rightY,
    surfaceY: new Float32Array(w + 1),
    gapStart: -1,
    gapEnd: -1,
    terrainCanvas: null,
    water: null,
    bridge: null,
    overhang: null,
    props: [],
    npcs: [],
    enemies: [],
    decor: [],
    crestRange: null,
    hitboxes: [],
    passed: isIntro || isBoss
  };

  // Smooth cosine hill profile with a guaranteed flat crest [mStart..mEnd] so objects NEVER float!
  function buildSmoothHill(mStart, mEnd, crestY, endY = horizon) {
    chunk.crestRange = { start: mStart, end: mEnd, y: crestY };
    for (let x = 0; x <= w; x++) {
      let y;
      if (x <= mStart) {
        const t = mStart > 0 ? (x / mStart) : 1;
        const ease = 0.5 - 0.5 * Math.cos(Math.PI * t);
        y = leftY + (crestY - leftY) * ease;
      } else if (x <= mEnd) {
        y = crestY;
      } else {
        const span = w - mEnd;
        const t = span > 0 ? ((x - mEnd) / span) : 1;
        const ease = 0.5 - 0.5 * Math.cos(Math.PI * t);
        y = crestY + (endY - crestY) * ease;
      }
      chunk.surfaceY[x] = y;
    }
    // Sample smooth floor hitboxes every 24px
    for (let dx = 0; dx < w; dx += 24) {
      const dx1 = Math.min(w, dx + 24);
      const yMin = Math.min(chunk.surfaceY[dx], chunk.surfaceY[dx1]);
      chunk.hitboxes.push({ dx, y: yMin + 4, w: dx1 - dx, h: LOGICAL_H - yMin, kind: 'floor' });
    }
    chunk.rightY = endY;
    lastFloorY = endY;
  }

  function buildGapTerrain(bankY, gStart, gEnd, dipDepth = 42) {
    chunk.gapStart = gStart;
    chunk.gapEnd = gEnd;
    for (let x = 0; x <= w; x++) {
      if (x < gStart - 22) {
        const t = (gStart - 22) > 0 ? x / (gStart - 22) : 1;
        const ease = 0.5 - 0.5 * Math.cos(Math.PI * t);
        chunk.surfaceY[x] = leftY + (bankY - leftY) * ease;
      } else if (x <= gStart) {
        const t = (x - (gStart - 22)) / 22;
        const ease = 0.5 - 0.5 * Math.cos(Math.PI * t);
        chunk.surfaceY[x] = bankY + dipDepth * ease;
      } else if (x < gEnd) {
        chunk.surfaceY[x] = bankY + dipDepth;
      } else if (x <= gEnd + 22) {
        const t = (x - gEnd) / 22;
        const ease = 0.5 - 0.5 * Math.cos(Math.PI * t);
        chunk.surfaceY[x] = (bankY + dipDepth) - dipDepth * ease;
      } else {
        const span = w - (gEnd + 22);
        const t = span > 0 ? (x - (gEnd + 22)) / span : 1;
        const ease = 0.5 - 0.5 * Math.cos(Math.PI * t);
        chunk.surfaceY[x] = bankY + (rightY - bankY) * ease;
      }
    }
    chunk.hitboxes.push({ dx: 0, y: Math.min(leftY, bankY) + 4, w: gStart, h: LOGICAL_H - bankY, kind: 'floor' });
    chunk.hitboxes.push({ dx: gEnd, y: Math.min(rightY, bankY) + 4, w: w - gEnd, h: LOGICAL_H - bankY, kind: 'floor' });
    chunk.rightY = rightY;
    lastFloorY = rightY;
  }

  if (arch === 'boss_cavern') {
    // Strictly isolated Boss Chamber: level stone temple floor (no divots/lakes)
    buildSmoothHill(0, w, horizon, horizon);
    chunk.decor.push({ type: 'web_sprite', key: (idx % 2 === 0) ? 'web_tri_1' : 'web_tri_3', dx: Math.round(w * 0.12), y: 38, w: 68, h: 46 });
    chunk.decor.push({ type: 'temple_roots', dx: Math.round(w * 0.55), y: 38, h: 44 + (idx % 3) * 14 });
    return chunk;
  }

  // --- KOKIRI VILLAGE ARCHETYPES ---
  if (arch === 'mido_fado_clearing') {
    const hillY = horizon - 38;
    const mStart = 36;
    const mEnd = w - 36;
    buildSmoothHill(mStart, mEnd, hillY);
    midoFadoSpawned = true;
    const midX = Math.round((mStart + mEnd) * 0.5) - 42;
    chunk.npcs.push({ who: 'mido', dx: midX, y: hillY, offset: 0, flipX: false, arguing: true });
    chunk.npcs.push({ who: 'knowitall', dx: midX + 48, y: hillY, offset: 18, flipX: true });
    if (midX >= mStart + 52) chunk.decor.push({ type: 'flowers', dx: mStart + 4, y: hillY });
    if (midX + 86 <= mEnd - 44) chunk.decor.push({ type: 'mushrooms', dx: mEnd - 40, y: hillY });
    addChunkEnemy(chunk, Math.round(w * 0.5), hillY - 175, SKY_FOREST);
  } else if (arch === 'wildflower_hills') {
    const hillY = horizon - 38;
    const mStart = 46;
    const mEnd = w - 42;
    buildSmoothHill(mStart, mEnd, hillY);
    chunk.decor.push({ type: 'flowers', dx: mStart + 8, y: hillY });
    if (!isIntro) {
      const sp = fitSpriteByH('obs_tree_sapling', 110);
      const tx = mEnd - sp.w - 6;
      chunk.props.push({ sprite: 'obs_tree_sapling', dx: tx, y: hillY - sp.h + 5, w: sp.w, h: sp.h });
      chunk.hitboxes.push({ dx: tx + 8, y: hillY - sp.h + 12, w: sp.w - 16, h: sp.h - 12, kind: 'solid' });
      addChunkEnemy(chunk, Math.round(w * 0.34), hillY - 180, SKY_FOREST);
    }
  } else if (arch === 'brook_bridge') {
    const bankY = horizon - 12;
    const bStart = Math.round(w * 0.30);
    const bEnd = Math.round(w * 0.70);
    buildGapTerrain(bankY, bStart, bEnd, 46);
    chunk.water = { dx: bStart - 12, w: (bEnd - bStart) + 24, y: bankY + 20 };
    chunk.bridge = { dx: bStart - 20, w: (bEnd - bStart) + 40, y: bankY, style: 'kf_wood' };
    chunk.hitboxes.push({ dx: bStart - 18, y: bankY + 2, w: (bEnd - bStart) + 36, h: LOGICAL_H - bankY, kind: 'floor' });

    if (!isIntro) {
      addChunkEnemy(chunk, Math.round(w * 0.5), bankY - 155, SKY_FOREST);
    }
  } else if (arch === 'treehouse_mound') {
    const moundY = horizon - 48;
    const keys = ['obs_treehouse', 'obs_treehouse_stilt', 'obs_treehouse_wide'];
    const key = keys[idx % keys.length];
    const targetHouseH = (key === 'obs_treehouse_wide') ? (126 + Math.random() * 14) : (142 + Math.random() * 18);
    const sz = fitSpriteByH(key, targetHouseH);
    const mStart = 20;
    const mEnd = w - 18;
    const hx = mStart + 42;
    buildSmoothHill(mStart, mEnd, moundY);
    const hy = moundY - sz.h + 6;
    chunk.props.push({ sprite: key, dx: hx, y: hy, w: sz.w, h: sz.h });
    chunk.hitboxes.push({ dx: hx + 8, y: hy + 8, w: sz.w - 16, h: Math.round(sz.h * 0.52), kind: 'solid' });
    chunk.hitboxes.push({ dx: hx + Math.round(sz.w * 0.25), y: hy + Math.round(sz.h * 0.52), w: Math.round(sz.w * 0.5), h: Math.round(sz.h * 0.48), kind: 'solid' });
    const signNames = ['SARIA', 'MIDO', 'FADO', 'KNOW-IT-ALL', 'LINK'];
    let signLabel = signNames[idx % signNames.length];
    let placedNpc = false;
    if (gameState === STATE.PLAYING && kokiriHouseQueue.length > 0 && (hx + sz.w + 42 <= mEnd)) {
      const who = kokiriHouseQueue.shift();
      chunk.npcs.push({ who, dx: hx + sz.w + 10, y: moundY, offset: idx * 7 });
      placedNpc = true;
      if (who === 'saria') signLabel = 'SARIA';
      else if (who === 'fado') signLabel = 'FADO';
      else if (who === 'knowitall') signLabel = 'KNOW-IT-ALL';
    }
    chunk.decor.push({ type: 'signpost', dx: mStart + 2, y: moundY, label: signLabel });
    if (!placedNpc && hx + sz.w + 38 <= mEnd) {
      chunk.decor.push({ type: 'lantern', dx: mEnd - 30, y: moundY , flipX: Math.random() < 0.5 });
    }
  } else if (arch === 'lantern_terraces') {
    const hillY = horizon - 58;
    const mStart = 48;
    const mEnd = w - 48;
    buildSmoothHill(mStart, mEnd, hillY);
    chunk.decor.push({ type: 'lantern', dx: mStart + 10, y: hillY , flipX: Math.random() < 0.5 });
    chunk.decor.push({ type: 'flowers', dx: Math.round(w * 0.44), y: hillY });
    chunk.decor.push({ type: 'mushrooms', dx: mEnd - 44, y: hillY });
    addChunkEnemy(chunk, Math.round(w * 0.5), hillY - 140, SKY_FOREST);
  } else if (arch === 'great_tree_glade') {
    const platY = horizon - 28;
    const sz = fitSpriteByH('obs_massive_branch', 210 + Math.random() * 30);
    const tx = Math.round((w - sz.w) * 0.48);
    const mStart = Math.max(32, tx - 14);
    const mEnd = Math.min(w - 32, tx + sz.w + 14);
    buildSmoothHill(mStart, mEnd, platY);
    const ty = platY - sz.h + 6;
    chunk.props.push({ sprite: 'obs_massive_branch', dx: tx, y: ty, w: sz.w, h: sz.h });
    chunk.hitboxes.push({ dx: tx + 8, y: ty + 8, w: Math.round(sz.w * 0.76), h: Math.round(sz.h * 0.40), kind: 'solid' });
    chunk.hitboxes.push({ dx: tx + Math.round(sz.w * 0.22), y: ty + Math.round(sz.h * 0.42), w: Math.round(sz.w * 0.36), h: Math.round(sz.h * 0.56), kind: 'solid' });
    chunk.hitboxes.push({ dx: tx + Math.round(sz.w * 0.55), y: ty + Math.round(sz.h * 0.44), w: Math.round(sz.w * 0.42), h: Math.round(sz.h * 0.18), kind: 'solid' });
  } else if (arch === 'pine_ridge') {
    const ridgeY = horizon - 42;
    const sz1 = fitSpriteByH('obs_tree_pine', 175 + Math.random() * 25);
    const tx1 = Math.round(w * 0.32);
    const mStart = Math.max(36, tx1 - 18);
    const mEnd = Math.min(w - 36, tx1 + sz1.w + 54);
    buildSmoothHill(mStart, mEnd, ridgeY);
    chunk.props.push({ sprite: 'obs_tree_pine', dx: tx1, y: ridgeY - sz1.h + 6, w: sz1.w, h: sz1.h });
    chunk.hitboxes.push({ dx: tx1 + 8, y: ridgeY - sz1.h + 14, w: sz1.w - 16, h: sz1.h - 18, kind: 'solid' });
    chunk.decor.push({ type: 'mushrooms', dx: tx1 + sz1.w + 10, y: ridgeY });
    addChunkEnemy(chunk, Math.round(w * 0.74), ridgeY - 190, SKY_FOREST);

  // --- THE LOST WOODS ARCHETYPES ---
  } else if (arch === 'skullkid_plateau') {
    const plateauY = horizon - 74;
    const pillarW = 34;
    const pillarH = 40;
    const skDx = Math.round(w * 0.5) - 18;
    const pillarDx = skDx + 1;
    buildSmoothHill(36, w - 36, plateauY);
    skullKidSpawned = true;
    chunk.decor.push({ type: 'stone_pillar', dx: pillarDx, y: plateauY, w: pillarW, h: pillarH });
    chunk.hitboxes.push({ dx: pillarDx - 2, y: plateauY - pillarH + 2, w: pillarW + 4, h: pillarH - 2, kind: 'solid' });
    chunk.npcs.push({ who: 'skullkid', dx: skDx, y: plateauY - pillarH - 9, offset: 0 });
  } else if (arch === 'ruin_arch') {
    const floorY = horizon - 14;
    buildSmoothHill(30, w - 30, floorY);
    const archBot = 165 + Math.floor(Math.random() * 25);
    chunk.overhang = { dx: 0, w: w, bottomY: archBot, style: 'ruin_arch' };
    chunk.hitboxes.push({ dx: 6, y: 0, w: w - 12, h: archBot - 8, kind: 'ceil' });
    chunk.decor.push({ type: 'lantern', dx: 36, y: floorY , flipX: Math.random() < 0.5 });
    chunk.decor.push({ type: 'mushrooms', dx: w - 58, y: floorY });
    addChunkEnemy(chunk, Math.round(w * 0.52), Math.round((archBot + floorY) * 0.5), SKY_FOREST);
  } else if (arch === 'mist_ravine') {
    const bankY = horizon - 18;
    const rStart = Math.round(w * 0.30);
    const rEnd = Math.round(w * 0.70);
    buildGapTerrain(bankY, rStart, rEnd, 55);
    chunk.water = { dx: rStart - 12, w: (rEnd - rStart) + 24, y: bankY + 22, isMist: true };
    chunk.bridge = { dx: rStart - 20, w: (rEnd - rStart) + 40, y: bankY, style: 'lw_brick' };
    chunk.hitboxes.push({ dx: rStart - 18, y: bankY + 2, w: (rEnd - rStart) + 36, h: LOGICAL_H - bankY, kind: 'floor' });
    if (stageId === 'kokiri_lost_woods' && (rEnd - rStart) >= 50 && Math.random() < 0.85) {
      chunk.npcs.push({
        who: 'stalfos',
        dx: Math.round((rStart + rEnd) * 0.5) - 14,
        minDx: rStart + 2,
        maxDx: rEnd - 30,
        vx: (Math.random() < 0.5 ? 1 : -1) * (0.38 + Math.random() * 0.18),
        pauseTimer: 0,
        state: 'patrol',
        stateTimer: 0,
        fireCooldown: 18 + Math.random() * 24,
        firedOnce: false,
        y: bankY - 10,
        offset: Math.floor(Math.random() * 60)
      });
    }
    if (Math.random() < 0.85) {
      addChunkEnemy(chunk, Math.round(w * (0.15 + Math.random() * 0.70)), 70 + Math.random() * 90, SKY_FOREST);
    }
  } else if (arch === 'gnarled_steps') {
    const stepY = horizon - 46;
    const lwKeys = ['obs_lw_hollow', 'obs_lw_willow', 'obs_lw_spirit', 'obs_lw_shroom', 'obs_lw_twisted', 'obs_lw_lantern_tree', 'obs_lw_crystal_pine'];
    const key1 = lwKeys[idx % lwKeys.length];
    const key2 = lwKeys[(idx + 3) % lwKeys.length];
    const sz1 = fitSpriteByH(key1, 145 + Math.random() * 25);
    const sz2 = fitSpriteByH(key2, 130 + Math.random() * 25);
    const tx1 = 18;
    const tx2 = Math.max(tx1 + sz1.w + 18, w - sz2.w - 18);
    buildSmoothHill(14, w - 14, stepY);
    chunk.props.push({ sprite: key1, dx: tx1, y: stepY - sz1.h + 6, w: sz1.w, h: sz1.h });
    chunk.hitboxes.push({ dx: tx1 + 8, y: stepY - sz1.h + 12, w: sz1.w - 16, h: sz1.h - 14, kind: 'solid' });
    if (tx2 + sz2.w <= w - 8) {
      chunk.props.push({ sprite: key2, dx: tx2, y: stepY - sz2.h + 6, w: sz2.w, h: sz2.h });
      chunk.hitboxes.push({ dx: tx2 + 8, y: stepY - sz2.h + 12, w: sz2.w - 16, h: sz2.h - 14, kind: 'solid' });
    }
    const midGap = tx2 - (tx1 + sz1.w);
    if (gameState === STATE.PLAYING && stageId === 'kokiri_lost_woods' && !gossipStoneSpawned && score >= 28 && midGap >= 56) {
      gossipStoneSpawned = true;
      chunk.decor.push({ type: 'gossip_stone', dx: Math.round((tx1 + sz1.w + tx2) * 0.5) - 25, y: stepY });
    } else if (stageId === 'kokiri_lost_woods' && midGap >= 34) {
      if (Math.random() < 0.65) {
        chunk.decor.push({ type: idx % 2 === 0 ? 'mushrooms' : 'lantern', dx: Math.round((tx1 + sz1.w + tx2) * 0.5) - 14, y: stepY , flipX: Math.random() < 0.5 });
      }
    }
    if (Math.random() < 0.70) {
      const ex1 = Math.round(w * (0.14 + Math.random() * 0.34));
      addChunkEnemy(chunk, ex1, 68 + Math.random() * 82, SKY_FOREST);
      if (Math.random() < 0.40) {
        const ex2 = Math.round(w * (0.58 + Math.random() * 0.28));
        addChunkEnemy(chunk, ex2, 72 + Math.random() * 88, SKY_FOREST);
      }
    }
  } else if (arch === 'hollow_wall') {
    const floorY = horizon - 22;
    buildSmoothHill(20, w - 20, floorY);
    const lwKeys = ['obs_lw_hollow', 'obs_lw_willow', 'obs_lw_spirit', 'obs_lw_shroom', 'obs_lw_twisted', 'obs_lw_lantern_tree', 'obs_lw_crystal_pine'];
    const lwKey = lwKeys[(idx + 1) % lwKeys.length];
    const sz = fitSpriteByH(lwKey, 150 + Math.random() * 28);
    const tx = Math.min(Math.round((w - sz.w) * 0.35), w - 20 - sz.w);
    chunk.props.push({ sprite: lwKey, dx: Math.max(20, tx), y: floorY - sz.h + 6, w: sz.w, h: sz.h });
    chunk.hitboxes.push({ dx: Math.max(20, tx) + 8, y: floorY - sz.h + 12, w: sz.w - 16, h: sz.h - 14, kind: 'solid' });
    const gsX = Math.max(20, tx) + sz.w + 8;
    if (gameState === STATE.PLAYING && stageId === 'kokiri_lost_woods' && !gossipStoneSpawned && score >= 28 && gsX + 52 <= w - 20) {
      gossipStoneSpawned = true;
      chunk.decor.push({ type: 'gossip_stone', dx: gsX, y: floorY });
    } else if (stageId === 'kokiri_lost_woods' && gsX + 36 <= w - 16) {
      chunk.decor.push({ type: 'mushrooms', dx: gsX + 4, y: floorY });
    }
    if (Math.random() < 0.85) {
      const ex = Math.round(w * (0.16 + Math.random() * 0.68));
      addChunkEnemy(chunk, ex, 68 + Math.random() * 88, SKY_FOREST);
    }
  } else if (arch === 'mist_pool') {
    const bankY = horizon - 16;
    const pStart = Math.round(w * 0.24);
    const pEnd = Math.round(w * 0.76);
    buildGapTerrain(bankY, pStart, pEnd, 44);
    chunk.water = { dx: pStart - 10, w: (pEnd - pStart) + 20, y: bankY + 16, isMist: true };
    chunk.hitboxes.push({ dx: pStart, y: bankY + 16, w: pEnd - pStart, h: LOGICAL_H - bankY, kind: 'floor' });
    if (Math.random() < 0.85) {
      addChunkEnemy(chunk, Math.round(w * (0.15 + Math.random() * 0.70)), 70 + Math.random() * 90, SKY_FOREST);
    }

  // --- INSIDE THE FOREST TEMPLE ARCHETYPES (flat stone temple floors, zero lakes/divots) ---
  } else if (arch === 'stone_corridor') {
    const floorY = horizon - 12;
    buildSmoothHill(0, w, floorY, floorY);
    const vPool = ['vine_temple_1', 'vine_temple_5', 'vine_temple_6', 'vine_temple_7', 'vine_temple_9'];
    const wDrapePool = ['web_tri_3', 'web_var_2', 'web_var_5'];
    chunk.decor.push({ type: 'temple_roots', key: vPool[Math.floor(Math.random() * vPool.length)], dx: Math.round(w * 0.14), y: 34, h: 64 });
    chunk.decor.push({ type: 'web_sprite', key: wDrapePool[Math.floor(Math.random() * wDrapePool.length)], dx: w - 76, y: 34, w: 64, h: 40 });
    addChunkEnemy(chunk, Math.round(w * 0.52) - 30, floorY, SKY_DUNGEON, false, 38, { kind: 'deku_scrub', groundY: floorY });
    if (Math.random() < 0.65) {
      addChunkEnemy(chunk, Math.round(w * 0.36), 145 + Math.random() * 90, SKY_DUNGEON, false, 38, { kind: 'poe' });
    }
  } else if (arch === 'pillar_hall') {
    const floorY = horizon - 12;
    buildSmoothHill(0, w, floorY, floorY);
    const pKey = 'obs_pillar_' + (Math.floor(Math.random() * 4) + 1);
    const sz = fitSpriteByH(pKey, 150 + Math.random() * 45);
    const px = Math.round(w * 0.36 - sz.w / 2);
    chunk.props.push({ sprite: pKey, dx: px, y: floorY - sz.h + 4, w: sz.w, h: sz.h });
    chunk.hitboxes.push({ dx: px + 8, y: floorY - sz.h + 8, w: Math.max(24, sz.w - 16), h: sz.h - 10, kind: 'solid' });
    const wDrapePool = ['web_tri_3', 'web_var_2', 'web_var_5'];
    chunk.decor.push({ type: 'web_sprite', key: wDrapePool[Math.floor(Math.random() * wDrapePool.length)], dx: Math.round(w * 0.62), y: 34, w: 64, h: 40 });
    if (px + sz.w + 74 < w - 28) {
      addChunkEnemy(chunk, px + sz.w + 16, floorY, SKY_DUNGEON, false, 38, { kind: 'deku_scrub', groundY: floorY });
    }
  } else if (arch === 'skulltula_alcove') {
    const floorY = horizon - 12;
    buildSmoothHill(0, w, floorY, floorY);
    const dropY1 = 135 + Math.random() * 115;
    addChunkEnemy(chunk, Math.round(w * 0.38), dropY1, SKY_DUNGEON, true, 38, { size: 64, stationary: false });
    if (Math.random() < 0.6) {
      const dropY2 = 120 + Math.random() * 130;
      addChunkEnemy(chunk, Math.round(w * 0.72), dropY2, SKY_DUNGEON, true, 38, { size: 54, stationary: true });
    }
    const wDrapePool = ['web_tri_3', 'web_var_2', 'web_var_5'];
    const vPool = ['vine_temple_2', 'vine_temple_3', 'vine_temple_6', 'vine_temple_8'];
    chunk.decor.push({ type: 'web_sprite', key: wDrapePool[Math.floor(Math.random() * wDrapePool.length)], dx: 12, y: 34, w: 66, h: 40 });
    chunk.decor.push({ type: 'temple_roots', key: vPool[Math.floor(Math.random() * vPool.length)], dx: Math.round(w * 0.56), y: 34, h: 60 });
  } else if (arch === 'chasm_bridge') {
    const floorY = horizon - 12;
    buildSmoothHill(0, w, floorY, floorY);
    const vPool = ['vine_temple_1', 'vine_temple_3', 'vine_temple_5', 'vine_temple_7', 'vine_temple_8', 'vine_temple_9'];
    chunk.decor.push({ type: 'temple_roots', key: vPool[Math.floor(Math.random() * vPool.length)], dx: Math.round(w * 0.16), y: 34, h: 62 });
    chunk.decor.push({ type: 'temple_roots', key: vPool[Math.floor(Math.random() * vPool.length)], dx: Math.round(w * 0.78), y: 34, h: 56 });
    addChunkEnemy(chunk, Math.round(w * 0.48), floorY - 155, SKY_DUNGEON, false, 38, { kind: 'poe' });
  } else if (arch === 'temple_gate') {
    const floorY = horizon - 12;
    buildSmoothHill(0, w, floorY, floorY);
    const gapTop = 185 + Math.floor(Math.random() * 55);
    const gapH = 148;
    const pKeyTop = 'obs_pillar_' + (Math.floor(Math.random() * 4) + 1);
    const pKeyBot = 'obs_pillar_' + (Math.floor(Math.random() * 4) + 1);
    const szTop = fitSpriteByH(pKeyTop, gapTop - 38);
    const px = Math.round((w - szTop.w) / 2);
    chunk.props.push({ sprite: pKeyTop, dx: px, y: 36, w: szTop.w, h: szTop.h, flipY: true });
    chunk.hitboxes.push({ dx: px + 8, y: 38, w: Math.max(24, szTop.w - 16), h: szTop.h - 4, kind: 'ceil' });
    const botH = Math.max(95, floorY - (gapTop + gapH));
    const szBot = fitSpriteByH(pKeyBot, botH);
    chunk.props.push({ sprite: pKeyBot, dx: px, y: floorY - szBot.h + 4, w: szBot.w, h: szBot.h });
    chunk.hitboxes.push({ dx: px + 8, y: floorY - szBot.h + 8, w: Math.max(24, szBot.w - 16), h: szBot.h - 10, kind: 'solid' });
    // Anchor corner webs directly to the actual stone art edges of the ceiling pillar
    const pillarPadL = pKeyTop === 'obs_pillar_2' ? Math.round(szTop.w * 0.11) : pKeyTop === 'obs_pillar_3' ? Math.round(szTop.w * 0.06) : 2;
    const pillarPadR = pKeyTop === 'obs_pillar_3' ? Math.round(szTop.w * 0.08) : pKeyTop === 'obs_pillar_1' ? Math.round(szTop.w * 0.04) : 1;
    const leftCornerPool = ['web_tri_4', 'web_var_1_r', 'web_var_4_r'];
    const rightCornerPool = ['web_tri_1', 'web_var_1', 'web_var_4'];
    chunk.decor.push({ type: 'web_sprite', key: leftCornerPool[Math.floor(Math.random() * leftCornerPool.length)], dx: px + pillarPadL - 44, y: 34, w: 46, h: 46 });
    chunk.decor.push({ type: 'web_sprite', key: rightCornerPool[Math.floor(Math.random() * rightCornerPool.length)], dx: px + szTop.w - pillarPadR - 2, y: 34, w: 46, h: 46 });
    if (Math.random() < 0.55) {
      addChunkEnemy(chunk, Math.min(w - 64, px + szBot.w + 14), 135 + Math.random() * 95, SKY_DUNGEON, true, 38, { size: 54, stationary: true });
    }
  } else if (arch === 'triforce_hall') {
    const floorY = horizon - 12;
    buildSmoothHill(0, w, floorY, floorY);
    const wDrapePool = ['web_tri_3', 'web_var_2', 'web_var_5'];
    const vPool = ['vine_temple_4', 'vine_temple_6', 'vine_temple_7', 'vine_temple_8'];
    chunk.decor.push({ type: 'web_sprite', key: wDrapePool[Math.floor(Math.random() * wDrapePool.length)], dx: 18, y: 34, w: 66, h: 40 });
    chunk.decor.push({ type: 'temple_roots', key: vPool[Math.floor(Math.random() * vPool.length)], dx: Math.round(w * 0.70), y: 34, h: 60 });
    addChunkEnemy(chunk, Math.round(w * 0.52), floorY - 140, SKY_DUNGEON, true, 38, { size: 68, stationary: false });
  } else if (arch === 'crystal_conduit') {
    const floorY = horizon - 12;
    buildSmoothHill(0, w, floorY, floorY);
    chunk.decor.push({ type: 'temple_roots', dx: Math.round(w * 0.28), y: 38, h: 60 });
    chunk.decor.push({ type: 'temple_roots', dx: Math.round(w * 0.72), y: 38, h: 52 });
    if (Math.random() < 0.55) {
      addChunkEnemy(chunk, Math.round(w * 0.56), floorY, SKY_DUNGEON, false, 38, { kind: 'deku_scrub', groundY: floorY });
    } else {
      addChunkEnemy(chunk, Math.round(w * 0.54), floorY - 145, SKY_DUNGEON, false, 38, { kind: 'poe' });
    }
  
  } else if (
    arch.startsWith('pillar_') || arch === 'moss_sanctuary' ||
    arch === 'webbed_vault' || arch === 'poe_gallery' || arch === 'deku_ambush'
  ) {
    const floorY = horizon - 12;
    buildSmoothHill(0, w, floorY, floorY);
    const vPool = ['vine_temple_1','vine_temple_2','vine_temple_3','vine_temple_4','vine_temple_5','vine_temple_6','vine_temple_7','vine_temple_8','vine_temple_9'];
    const wDrapePool = ['web_tri_3','web_var_2','web_var_5'];
    const leftCornerPool = ['web_tri_4','web_var_1_r','web_var_4_r'];
    const rightCornerPool = ['web_tri_1','web_var_1','web_var_4'];
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    const randPillar = () => 'obs_pillar_' + (Math.floor(Math.random() * 4) + 1);

    function addFloorPillar(dx, h) {
      const pk = randPillar();
      const sz = fitSpriteByH(pk, h);
      const px = Math.round(dx - sz.w / 2);
      chunk.props.push({ sprite: pk, dx: px, y: floorY - sz.h + 4, w: sz.w, h: sz.h });
      chunk.hitboxes.push({ dx: px + 8, y: floorY - sz.h + 8, w: Math.max(24, sz.w - 16), h: sz.h - 10, kind: 'solid' });
      return { pk, px, sz };
    }
    function addCeilPillar(dx, h, addWebs = true) {
      const pk = randPillar();
      const sz = fitSpriteByH(pk, h);
      const px = Math.round(dx - sz.w / 2);
      chunk.props.push({ sprite: pk, dx: px, y: 36, w: sz.w, h: sz.h, flipY: true });
      chunk.hitboxes.push({ dx: px + 8, y: 38, w: Math.max(24, sz.w - 16), h: sz.h - 4, kind: 'ceil' });
      if (addWebs) {
        const padL = pk === 'obs_pillar_2' ? Math.round(sz.w * 0.11) : pk === 'obs_pillar_3' ? Math.round(sz.w * 0.06) : 2;
        const padR = pk === 'obs_pillar_3' ? Math.round(sz.w * 0.08) : pk === 'obs_pillar_1' ? Math.round(sz.w * 0.04) : 1;
        if (Math.random() < 0.75) chunk.decor.push({ type: 'web_sprite', key: pick(leftCornerPool), dx: px + padL - 44, y: 34, w: 46, h: 46 });
        if (Math.random() < 0.75) chunk.decor.push({ type: 'web_sprite', key: pick(rightCornerPool), dx: px + sz.w - padR - 2, y: 34, w: 46, h: 46 });
      }
      return { pk, px, sz };
    }

    if (arch === 'pillar_twin_gate') {
      const g1Top = 165, g1H = 148;
      addCeilPillar(w * 0.28, g1Top - 38);
      addFloorPillar(w * 0.28, Math.max(90, floorY - (g1Top + g1H)));
      const g2Top = 215, g2H = 148;
      addCeilPillar(w * 0.74, g2Top - 38);
      addFloorPillar(w * 0.74, Math.max(85, floorY - (g2Top + g2H)));
      chunk.decor.push({ type: 'temple_roots', key: pick(vPool), dx: Math.round(w * 0.50), y: 34, h: 56 });
    } else if (arch === 'pillar_stair_up') {
      addFloorPillar(w * 0.20, 105);
      addFloorPillar(w * 0.48, 150);
      addFloorPillar(w * 0.76, 195);
      chunk.decor.push({ type: 'web_sprite', key: pick(wDrapePool), dx: Math.round(w * 0.34), y: 34, w: 64, h: 40 });
      chunk.decor.push({ type: 'temple_roots', key: pick(vPool), dx: Math.round(w * 0.68), y: 34, h: 54 });
    } else if (arch === 'pillar_stair_down') {
      addCeilPillar(w * 0.20, 95);
      addCeilPillar(w * 0.48, 145);
      addCeilPillar(w * 0.76, 190);
      addChunkEnemy(chunk, Math.round(w * 0.50), floorY, SKY_DUNGEON, false, 38, { kind: 'deku_scrub', groundY: floorY });
    } else if (arch === 'pillar_high_arch') {
      addFloorPillar(w * 0.26, 195);
      addCeilPillar(w * 0.74, 175);
      addChunkEnemy(chunk, Math.round(w * 0.50), floorY - 150, SKY_DUNGEON, false, 38, { kind: 'poe' });
    } else if (arch === 'pillar_low_squeeze') {
      addCeilPillar(w * 0.30, 195);
      addFloorPillar(w * 0.68, 125);
      addChunkEnemy(chunk, Math.round(w * 0.84), 145 + Math.random() * 80, SKY_DUNGEON, true, 38, { size: 54, stationary: true });
    } else if (arch === 'pillar_double_colonnade') {
      addFloorPillar(w * 0.24, 170);
      addFloorPillar(w * 0.76, 170);
      addChunkEnemy(chunk, Math.round(w * 0.50), floorY, SKY_DUNGEON, false, 38, { kind: 'deku_scrub', groundY: floorY });
      chunk.decor.push({ type: 'temple_roots', key: pick(vPool), dx: Math.round(w * 0.48), y: 34, h: 58 });
    } else if (arch === 'pillar_ceiling_gauntlet') {
      addCeilPillar(w * 0.22, 165);
      addCeilPillar(w * 0.52, 115);
      addCeilPillar(w * 0.80, 170);
      chunk.decor.push({ type: 'temple_roots', key: pick(vPool), dx: Math.round(w * 0.36), y: 34, h: 48 });
    } else if (arch === 'pillar_monolith') {
      addFloorPillar(w * 0.50, 225);
      chunk.decor.push({ type: 'web_sprite', key: pick(wDrapePool), dx: 18, y: 34, w: 66, h: 40 });
      addChunkEnemy(chunk, Math.round(w * 0.78), 145 + Math.random() * 75, SKY_DUNGEON, true, 38, { size: 58, stationary: false });
    } else if (arch === 'pillar_narrow_needle') {
      const gTop = 185 + Math.floor(Math.random() * 45);
      const gH = 140;
      addCeilPillar(w * 0.44, gTop - 38);
      addFloorPillar(w * 0.44, Math.max(95, floorY - (gTop + gH)));
      addChunkEnemy(chunk, Math.round(w * 0.78), floorY - 165, SKY_DUNGEON, false, 38, { kind: 'poe' });
    } else if (arch === 'pillar_split_alcove') {
      addFloorPillar(w * 0.20, 120);
      addCeilPillar(w * 0.50, 185);
      addFloorPillar(w * 0.80, 120);
    } else if (arch === 'pillar_twin_floor_tall') {
      addFloorPillar(w * 0.32, 190);
      addFloorPillar(w * 0.68, 190);
      addChunkEnemy(chunk, Math.round(w * 0.50), 115, SKY_DUNGEON, false, 38);
      chunk.decor.push({ type: 'web_sprite', key: pick(wDrapePool), dx: Math.round(w * 0.44), y: 34, w: 62, h: 40 });
    } else if (arch === 'pillar_inverted_twin') {
      addCeilPillar(w * 0.32, 180);
      addCeilPillar(w * 0.68, 180);
      addChunkEnemy(chunk, Math.round(w * 0.50), floorY, SKY_DUNGEON, false, 38, { kind: 'deku_scrub', groundY: floorY });
    } else if (arch === 'pillar_stepped_gate') {
      const gTop = 175, gH = 148;
      addCeilPillar(w * 0.30, gTop - 38);
      addFloorPillar(w * 0.30, Math.max(95, floorY - (gTop + gH)));
      addFloorPillar(w * 0.74, 155);
      chunk.decor.push({ type: 'temple_roots', key: pick(vPool), dx: Math.round(w * 0.64), y: 34, h: 52 });
    } else if (arch === 'pillar_guardian_hall') {
      addFloorPillar(w * 0.24, 165);
      addChunkEnemy(chunk, Math.round(w * 0.50), 160 + Math.random() * 80, SKY_DUNGEON, true, 38, { size: 62, stationary: false });
      addCeilPillar(w * 0.76, 165);
    } else if (arch === 'pillar_ruined_bridge') {
      buildSmoothHill(0, w, floorY - 22, floorY - 22);
      addFloorPillar(w * 0.34, 145);
      addCeilPillar(w * 0.72, 155);
      chunk.decor.push({ type: 'temple_roots', key: pick(vPool), dx: Math.round(w * 0.14), y: 34, h: 54 });
    } else if (arch === 'pillar_cathedral') {
      addCeilPillar(w * 0.22, 185);
      addChunkEnemy(chunk, Math.round(w * 0.50), floorY - 145, SKY_DUNGEON, false, 38, { kind: 'poe' });
      addFloorPillar(w * 0.78, 185);
      chunk.decor.push({ type: 'temple_roots', key: pick(vPool), dx: Math.round(w * 0.48), y: 34, h: 60 });
    } else if (arch === 'moss_sanctuary') {
      chunk.decor.push({ type: 'temple_roots', key: 'vine_temple_7', dx: Math.round(w * 0.16), y: 34, h: 46 });
      chunk.decor.push({ type: 'temple_roots', key: 'vine_temple_6', dx: Math.round(w * 0.58), y: 34, h: 60 });
      addChunkEnemy(chunk, Math.round(w * 0.38), 150 + Math.random() * 70, SKY_DUNGEON, true, 38, { size: 58, stationary: false });
      addChunkEnemy(chunk, Math.round(w * 0.74), floorY, SKY_DUNGEON, false, 38, { kind: 'deku_scrub', groundY: floorY });
    } else if (arch === 'webbed_vault') {
      chunk.decor.push({ type: 'web_sprite', key: 'web_var_2', dx: 14, y: 34, w: 66, h: 36 });
      chunk.decor.push({ type: 'web_sprite', key: 'web_var_5', dx: Math.round(w * 0.48), y: 34, w: 64, h: 38 });
      addChunkEnemy(chunk, Math.round(w * 0.32), 140 + Math.random() * 80, SKY_DUNGEON, true, 38, { size: 60, stationary: false });
      addChunkEnemy(chunk, Math.round(w * 0.72), 175 + Math.random() * 80, SKY_DUNGEON, true, 38, { size: 54, stationary: true });
    } else if (arch === 'poe_gallery') {
      chunk.decor.push({ type: 'temple_roots', key: pick(vPool), dx: Math.round(w * 0.22), y: 34, h: 58 });
      chunk.decor.push({ type: 'web_sprite', key: pick(wDrapePool), dx: Math.round(w * 0.68), y: 34, w: 64, h: 40 });
      addChunkEnemy(chunk, Math.round(w * 0.34), floorY - 175, SKY_DUNGEON, false, 38, { kind: 'poe' });
      addChunkEnemy(chunk, Math.round(w * 0.72), floorY - 125, SKY_DUNGEON, false, 38, { kind: 'poe' });
    } else if (arch === 'deku_ambush') {
      chunk.decor.push({ type: 'temple_roots', key: 'vine_temple_2', dx: Math.round(w * 0.20), y: 34, h: 60 });
      chunk.decor.push({ type: 'temple_roots', key: 'vine_temple_8', dx: Math.round(w * 0.74), y: 34, h: 56 });
      addChunkEnemy(chunk, Math.round(w * 0.30), floorY, SKY_DUNGEON, false, 38, { kind: 'deku_scrub', groundY: floorY });
      addChunkEnemy(chunk, Math.round(w * 0.72), floorY, SKY_DUNGEON, false, 38, { kind: 'deku_scrub', groundY: floorY });
    }
  }

  // Prevent flowers and mushrooms from spawning on lake/water/bridge edges
  if (chunk.water || chunk.bridge) {
    chunk.decor = chunk.decor.filter(d => d.type !== 'flowers' && d.type !== 'mushrooms');
  }

  // Place the Owl Statue just before halfway through The Lost Woods (25..65 -> ~41..44)
  if (gameState === STATE.PLAYING && stageId === 'kokiri_lost_woods' && !owlStatueSpawned && score >= 41 && chunk.crestRange && (arch === 'hollow_wall' || arch === 'gnarled_steps')) {
    const cr = chunk.crestRange;
    const owlW = 42;
    const blocked = [];
    for (const pr of chunk.props) blocked.push([pr.dx - 6, pr.dx + pr.w + 6]);
    for (const dc of chunk.decor) blocked.push([dc.dx - 6, dc.dx + 34]);
    let clearX = -1;
    for (let cx = cr.start + 6; cx <= cr.end - owlW; cx += 4) {
      if (!blocked.some(([b0, b1]) => cx < b1 && (cx + owlW) > b0)) {
        clearX = cx;
        break;
      }
    }
    if (clearX >= 0) {
      owlStatueSpawned = true;
      const alreadyUnlocked = getWorldProgress('hyrule').unlockedAreas.includes('lost_woods');
      chunk.decor.push({ type: 'owl_statue', dx: clearX, y: cr.y, activated: alreadyUnlocked });
    }
  }

  // Place Mido & Fado arguing face-to-face in an unobstructed open clearing in Kokiri Village!
  if (gameState === STATE.PLAYING && stageId === 'kokiri_village' && !midoFadoSpawned && chunk.crestRange && (arch === 'wildflower_hills' || arch === 'lantern_terraces')) {
    const cr = chunk.crestRange;
    const pairW = 86;
    const blocked = [];
    for (const pr of chunk.props) blocked.push([pr.dx - 8, pr.dx + pr.w + 8]);
    for (const dc of chunk.decor) {
      const dw = dc.type === 'flowers' ? 44 : dc.type === 'mushrooms' ? 40 : 30;
      blocked.push([dc.dx - 8, dc.dx + dw + 8]);
    }
    let clearX = -1;
    for (let cx = cr.start + 6; cx <= cr.end - pairW; cx += 4) {
      if (!blocked.some(([b0, b1]) => cx < b1 && (cx + pairW) > b0)) {
        clearX = cx;
        break;
      }
    }
    if (clearX >= 0) {
      midoFadoSpawned = true;
      chunk.npcs.push({ who: 'mido', dx: clearX, y: cr.y, offset: 0, flipX: false, arguing: true });
      chunk.npcs.push({ who: 'knowitall', dx: clearX + 48, y: cr.y, offset: 18, flipX: true });
    }
  }

  // Spawn collectible Rupees / occasional Heart along the chunk's safe flight corridor
  if (!isIntro && !isBoss) {
    let safeTop = (stageId === 'kokiri_temple') ? 66 : 55;
    let safeBot = (chunk.bridge ? chunk.bridge.y : Math.min(leftY, rightY)) - 44;
    if (chunk.overhang && chunk.overhang.bottomY) {
      safeTop = Math.max(safeTop, chunk.overhang.bottomY + 28);
    }
    const safeMid = Math.round((safeTop + safeBot) * 0.5);
    if (Math.random() < 0.86) {
      pickups.push({
        x: startX + Math.round(w * 0.5),
        y: Math.max(safeTop, Math.min(safeBot, safeMid + (Math.random() - 0.5) * 45)),
        type: rollRupeeType(),
        collected: false,
        bob: Math.random() * Math.PI * 2
      });
    } else if (hearts < maxHearts && Math.random() < 0.5) {
      pickups.push({
        x: startX + Math.round(w * 0.5),
        y: safeMid,
        type: 'heart',
        collected: false,
        bob: Math.random() * Math.PI * 2
      });
    }
  }

  return chunk;
}

function initKokiriMap() {
  mapChunks = [];
  nextChunkIdx = 0;
  lastFloorY = LOGICAL_H - GROUND_H;
  lastArchetype = '';
  kokiriHouseQueue = ['saria', 'fado'];
  midoFadoSpawned = false;
  gossipStoneSpawned = false;
  owlStatueSpawned = false;
  skullKidSpawned = false;
  let cx = 0;
  while (cx < LOGICAL_W + 320) {
    const ch = createMapChunk(nextChunkIdx++, cx);
    mapChunks.push(ch);
    cx += ch.w;
  }
}

function spawnPipe() {
  if (startBiomeIdx === 0 && (spawnedObstacles >= KOKIRI_MAX_SCORE || getBiome().id === 'kokiri_boss')) return;
  spawnedObstacles++;
  const isKokiriLast = (startBiomeIdx === 0 && spawnedObstacles === KOKIRI_MAX_SCORE);
  const diffSpeedMod = saveData.difficulty === 'chill' ? -0.35 : saveData.difficulty === 'hero' ? 0.45 : 0;
  const diffGapMod = saveData.difficulty === 'chill' ? 20 : saveData.difficulty === 'hero' ? -14 : 0;
  const speed = Math.min(4.0, Math.max(1.8, 2.35 + diffSpeedMod + score * 0.022));
  const gap = Math.max(108, 152 + diffGapMod - score * 0.45);
  const horizon = LOGICAL_H - GROUND_H;
  const bId = getBiome().id;
  const isForest = (bId === 'kokiri' || bId === 'kokiri_village' || bId === 'kokiri_lost_woods' || bId === 'hyrule_field');
  const isDungeon = (bId === 'kokiri_temple' || bId === 'kokiri_boss' || bId === 'death_mountain' || bId === 'hyrule_castle');

  function fitByH(spriteKey, targetH) {
    const img = spriteImages[spriteKey];
    const nw = (img && img.naturalWidth) ? img.naturalWidth : 80;
    const nh = (img && img.naturalHeight) ? img.naturalHeight : 100;
    const h = Math.round(targetH);
    const w = Math.max(28, Math.round(h * (nw / nh)));
    return { w, h };
  }

  function addLivingEnemy(dx, centerY, pool) {
    const e = pool[Math.floor(Math.random() * pool.length)];
    const eh = e.h;
    const ew = e.w;
    const baseY = Math.round(centerY - eh / 2);
    const bobAmp = 7 + Math.random() * 6;
    const bobSpeed = 0.065 + Math.random() * 0.035;
    const bobPhase = Math.random() * Math.PI * 2;
    const hbPad = 7;
    const hb = {
      dx: dx + hbPad,
      y: baseY + hbPad,
      baseY: baseY + hbPad,
      w: Math.max(18, ew - hbPad * 2),
      h: Math.max(18, eh - hbPad * 2),
      bobAmp,
      bobSpeed,
      bobPhase
    };
    parts.push({
      sprite: e.frames[0],
      frames: e.frames,
      animRate: e.rate,
      animOffset: Math.floor(Math.random() * 16),
      dx,
      y: baseY,
      baseY,
      w: ew,
      h: eh,
      flipY: false,
      bobAmp,
      bobSpeed,
      bobPhase
    });
    hitboxes.push(hb);
  }

  const SKY_ENEMIES_FOREST = [
    { frames: ['enemy_guay_f1', 'enemy_guay_f2', 'enemy_guay_f3', 'enemy_guay_f4'],       w: 50, h: 46, rate: 5 },
    { frames: ['enemy_peahat_f1', 'enemy_peahat_f2', 'enemy_peahat_f3', 'enemy_peahat_f4'], w: 50, h: 48, rate: 4 },
    { frames: ['enemy_keese_f1', 'enemy_keese_f2', 'enemy_keese_f3', 'enemy_keese_f4'],   w: 48, h: 46, rate: 5 }
  ];
  const SKY_ENEMIES_DUNGEON = [
    { frames: ['enemy_keese_f1', 'enemy_keese_f2', 'enemy_keese_f3', 'enemy_keese_f4'],   w: 50, h: 48, rate: 5 },
    { frames: ['enemy_peahat_f1', 'enemy_peahat_f2', 'enemy_peahat_f3', 'enemy_peahat_f4'], w: 50, h: 48, rate: 4 }
  ];

  const TREE_SPECS = [
    { key: 'obs_tree',         minH: 130, maxH: 175, canopyRatio: 0.58, trunkRatio: 0.36 },
    { key: 'obs_tree_pine',    minH: 175, maxH: 235, canopyRatio: 0.72, trunkRatio: 0.32 },
    { key: 'obs_tree_twin',    minH: 115, maxH: 155, canopyRatio: 0.56, trunkRatio: 0.38 },
    { key: 'obs_tree_willow',  minH: 160, maxH: 215, canopyRatio: 0.65, trunkRatio: 0.34 },
    { key: 'obs_tree_gnarled', minH: 145, maxH: 195, canopyRatio: 0.52, trunkRatio: 0.44 },
    { key: 'obs_tree_sapling', minH: 95,  maxH: 135, canopyRatio: 0.68, trunkRatio: 0.34 }
  ];
  const HOUSE_SPECS = [
    { key: 'obs_treehouse',       minH: 135, maxH: 175, topRatio: 0.54, baseRatio: 0.46 },
    { key: 'obs_treehouse_stilt', minH: 175, maxH: 225, topRatio: 0.46, baseRatio: 0.48 },
    { key: 'obs_treehouse_wide',  minH: 130, maxH: 170, topRatio: 0.55, baseRatio: 0.58 }
  ];
  const PILLAR_SPECS = [
    { key: 'obs_pillar_1', minH: 145, maxH: 230 },
    { key: 'obs_pillar_2', minH: 145, maxH: 230 },
    { key: 'obs_pillar_3', minH: 145, maxH: 230 },
    { key: 'obs_pillar_4', minH: 145, maxH: 230 }
  ];

  let w = 62;
  let topH = 0;
  let bottomY = horizon;
  const parts = [];
  const hitboxes = [];

  const shapeRoll = isKokiriLast ? 0.65 : Math.random();

  if (isForest) {
    if (shapeRoll < 0.22) {
      // Ground Kokiri Treehouse firmly planted in grass (+4px)
      const spec = HOUSE_SPECS[Math.floor(Math.random() * HOUSE_SPECS.length)];
      const sz = fitByH(spec.key, spec.minH + Math.random() * (spec.maxH - spec.minH));
      w = sz.w;
      topH = 0;
      bottomY = horizon - sz.h + 2;
      parts.push({ sprite: spec.key, dx: 0, y: bottomY, w: sz.w, h: sz.h, flipY: false });
      const roofH = Math.round(sz.h * spec.topRatio);
      hitboxes.push({ dx: 6, y: bottomY + 6, w: sz.w - 12, h: roofH - 4 });
      const baseW = Math.round(sz.w * spec.baseRatio);
      hitboxes.push({ dx: Math.round((sz.w - baseW) / 2), y: bottomY + roofH, w: baseW, h: sz.h - roofH });
    } else if (shapeRoll < 0.38) {
      // Massive ancient tree with connected horizontal branch planted firmly in grass
      const sz = fitByH('obs_massive_branch', 215 + Math.random() * 65);
      w = sz.w;
      topH = 0;
      bottomY = horizon - sz.h + 2;
      parts.push({ sprite: 'obs_massive_branch', dx: 0, y: bottomY, w: sz.w, h: sz.h, flipY: false });
      const canH = Math.round(sz.h * 0.42);
      hitboxes.push({ dx: 6, y: bottomY + 6, w: Math.round(sz.w * 0.78), h: canH - 4 });
      const trunkW = Math.round(sz.w * 0.36);
      const trunkDx = Math.round(sz.w * 0.22);
      hitboxes.push({ dx: trunkDx, y: bottomY + canH, w: trunkW, h: sz.h - canH });
      hitboxes.push({ dx: trunkDx + trunkW - 4, y: bottomY + Math.round(sz.h * 0.44), w: Math.round(sz.w * 0.44), h: Math.round(sz.h * 0.20) });
    } else if (shapeRoll < 0.60) {
      // Varied ALttP Tree (6 species) firmly planted in grass
      const spec = TREE_SPECS[Math.floor(Math.random() * TREE_SPECS.length)];
      const sz = fitByH(spec.key, spec.minH + Math.random() * (spec.maxH - spec.minH));
      w = sz.w;
      topH = 0;
      bottomY = horizon - sz.h + 2;
      parts.push({ sprite: spec.key, dx: 0, y: bottomY, w: sz.w, h: sz.h, flipY: false });
      const canH = Math.round(sz.h * spec.canopyRatio);
      hitboxes.push({ dx: 6, y: bottomY + 6, w: sz.w - 12, h: canH - 4 });
      const trW = Math.round(sz.w * spec.trunkRatio);
      hitboxes.push({ dx: Math.round((sz.w - trW) / 2), y: bottomY + canH, w: trW, h: sz.h - canH });
    } else if (shapeRoll < 0.78) {
      // Living sky enemy (Guay, Keese, or Peahat) patrolling mid/upper air!
      w = 54;
      const enemyY = 105 + Math.random() * (horizon - 220);
      addLivingEnemy(2, enemyY, SKY_ENEMIES_FOREST);
      if (enemyY > 230) {
        topH = 0;
        bottomY = enemyY + 24;
      } else {
        topH = enemyY - 24;
        bottomY = horizon;
      }
    } else {
      // Paired gate: Ground Tree/Treehouse + Living Sky Enemy patrolling above the gap (NO default pipe!)
      const spec = Math.random() < 0.32
        ? HOUSE_SPECS[Math.floor(Math.random() * HOUSE_SPECS.length)]
        : TREE_SPECS[Math.floor(Math.random() * TREE_SPECS.length)];
      const sz = fitByH(spec.key, spec.minH + Math.random() * (spec.maxH - spec.minH));
      const maxAllowedH = horizon - gap - 95;
      const botH = Math.min(sz.h, maxAllowedH);
      const botW = Math.round(botH * (sz.w / sz.h));
      w = botW;
      bottomY = horizon - botH + 2;
      parts.push({ sprite: spec.key, dx: 0, y: bottomY, w: botW, h: botH, flipY: false });
      if (spec.topRatio) {
        const roofH = Math.round(botH * spec.topRatio);
        hitboxes.push({ dx: 6, y: bottomY + 6, w: botW - 12, h: roofH - 4 });
        const baseW = Math.round(botW * spec.baseRatio);
        hitboxes.push({ dx: Math.round((botW - baseW) / 2), y: bottomY + roofH, w: baseW, h: botH - roofH });
      } else {
        const canH = Math.round(botH * spec.canopyRatio);
        hitboxes.push({ dx: 6, y: bottomY + 6, w: botW - 12, h: canH - 4 });
        const trW = Math.round(botW * spec.trunkRatio);
        hitboxes.push({ dx: Math.round((botW - trW) / 2), y: bottomY + canH, w: trW, h: botH - canH });
      }
      const enemyCenterY = Math.max(76, bottomY - gap - 22);
      topH = enemyCenterY + 20;
      addLivingEnemy(Math.round((botW - 48) / 2), enemyCenterY, SKY_ENEMIES_FOREST);
    }
  } else if (isDungeon) {
    const pSpec = PILLAR_SPECS[Math.floor(Math.random() * PILLAR_SPECS.length)];
    const hasCeil = (bId === 'kokiri_temple' || bId === 'kokiri_boss');
    const ceilY = hasCeil ? 38 : 0;

    function addSkulltula(dx, dropY) {
      const sw = 68;
      const sh = 68;
      const baseY = Math.round(dropY - sh / 2);
      const bobAmp = 16 + Math.random() * 14;
      const bobSpeed = 0.045 + Math.random() * 0.02;
      const bobPhase = Math.random() * Math.PI * 2;
      const hb = {
        dx: dx + 10,
        y: baseY + 8,
        baseY: baseY + 8,
        w: sw - 20,
        h: sh - 16,
        bobAmp,
        bobSpeed,
        bobPhase
      };
      parts.push({
        sprite: 'enemy_skulltula_f1',
        frames: ['enemy_skulltula_f1', 'enemy_skulltula_f2', 'enemy_skulltula_f3', 'enemy_skulltula_f4'],
        animRate: 6,
        animOffset: Math.floor(Math.random() * 16),
        dx,
        y: baseY,
        baseY,
        w: sw,
        h: sh,
        flipY: false,
        webFromY: ceilY,
        bobAmp,
        bobSpeed,
        bobPhase
      });
      hitboxes.push(hb);
    }

    if (shapeRoll < 0.28) {
      // Big Skulltula hanging from the ceiling on a web thread!
      w = 70;
      const dropY = ceilY + 95 + Math.random() * 140;
      addSkulltula(1, dropY);
      topH = dropY + 26;
      bottomY = horizon;
    } else if (shapeRoll < 0.45) {
      // Ground pillar + Big Skulltula hanging above the gap
      const sz = fitByH(pSpec.key, 130 + Math.random() * 75);
      const botH = Math.min(sz.h, horizon - gap - 115);
      const botW = Math.round(botH * (sz.w / sz.h));
      w = Math.max(botW, 68);
      bottomY = horizon - botH + 2;
      parts.push({ sprite: pSpec.key, dx: Math.round((w - botW) / 2), y: bottomY, w: botW, h: botH, flipY: false });
      hitboxes.push({ dx: Math.round((w - botW) / 2) + 6, y: bottomY + 4, w: botW - 12, h: botH - 4 });
      const skY = Math.max(ceilY + 55, bottomY - gap - 28);
      topH = skY + 24;
      addSkulltula(Math.round((w - 68) / 2), skY);
    } else if (shapeRoll < 0.60) {
      // Animated Keese / Peahat patrolling the dungeon air
      w = 52;
      const enemyY = ceilY + 80 + Math.random() * (horizon - ceilY - 190);
      addLivingEnemy(2, enemyY, SKY_ENEMIES_DUNGEON);
      if (enemyY > 240) {
        topH = 0;
        bottomY = enemyY + 24;
      } else {
        topH = enemyY - 24;
        bottomY = horizon;
      }
    } else if (shapeRoll < 0.76) {
      const sz = fitByH(pSpec.key, pSpec.minH + Math.random() * (pSpec.maxH - pSpec.minH));
      w = sz.w;
      topH = 0;
      bottomY = horizon - sz.h + 2;
      parts.push({ sprite: pSpec.key, dx: 0, y: bottomY, w: sz.w, h: sz.h, flipY: false });
      hitboxes.push({ dx: 6, y: bottomY + 4, w: sz.w - 12, h: sz.h - 4 });
    } else {
      const sz = fitByH(pSpec.key, 140 + Math.random() * 75);
      const botH = Math.min(sz.h, horizon - ceilY - gap - 60);
      const botW = Math.round(botH * (sz.w / sz.h));
      w = botW;
      bottomY = horizon - botH + 2;
      topH = Math.max(ceilY + 50, bottomY - gap);
      parts.push({ sprite: pSpec.key, dx: 0, y: ceilY, w: botW, h: topH - ceilY, flipY: true });
      parts.push({ sprite: pSpec.key, dx: 0, y: bottomY, w: botW, h: botH, flipY: false });
      hitboxes.push({ dx: 6, y: ceilY, w: botW - 12, h: (topH - ceilY) - 4 });
      hitboxes.push({ dx: 6, y: bottomY + 4, w: botW - 12, h: botH - 4 });
    }
  } else {
    w = Math.random() < 0.3 ? Math.round(74 + Math.random() * 16) : 58;
    const minTop = 76;
    const maxTop = horizon - gap - 76;
    topH = minTop + Math.random() * (maxTop - minTop);
    bottomY = topH + gap;
    parts.push({ sprite: 'default_top', dx: 0, y: 0, w, h: topH, flipY: false });
    parts.push({ sprite: 'default_bot', dx: 0, y: bottomY, w, h: horizon - bottomY, flipY: false });
    hitboxes.push({ dx: 5, y: 0, w: w - 10, h: topH });
    hitboxes.push({ dx: 5, y: bottomY, w: w - 10, h: horizon - bottomY });
  }

  const x = LOGICAL_W + 20;

  pipes.push({
    x,
    w,
    topH,
    bottomY,
    parts,
    hitboxes,
    passed: false,
    speed,
    vineSeed: Math.random() * 100
  });

  const safeMinY = topH > 0 ? topH + 28 : 95;
  const safeMaxY = bottomY < horizon ? bottomY - 28 : horizon - 95;
  const midY = (safeMinY + safeMaxY) * 0.5;

  // Spawn a Heart Piece ONLY at the last obstacle (100) in Kokiri Forest, or milestone in other levels
  if (isKokiriLast || (startBiomeIdx !== 0 && pendingHeartContainer)) {
    pendingHeartContainer = false;
    pickups.push({
      x: x + w / 2,
      y: midY,
      type: 'heart_container',
      collected: false,
      bob: 0
    });
  } else {
    const roll = Math.random();
    if (roll < 0.82) {
      pickups.push({
        x: x + w / 2,
        y: safeMinY + Math.random() * Math.max(10, safeMaxY - safeMinY),
        type: rollRupeeType(),
        collected: false,
        bob: Math.random() * Math.PI * 2
      });
    } else if (hearts < maxHearts && Math.random() < 0.45) {
      pickups.push({
        x: x + w / 2,
        y: midY,
        type: 'heart',
        collected: false,
        bob: Math.random() * Math.PI * 2
      });
    }
  }

  // Occasional bonus rupee between obstacles
  if (Math.random() < 0.42) {
    pickups.push({
      x: x + w + 75,
      y: 130 + Math.random() * (LOGICAL_H - GROUND_H - 250),
      type: rollRupeeType(),
      collected: false,
      bob: Math.random() * Math.PI * 2
    });
  }
}
