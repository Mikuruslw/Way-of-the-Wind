const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const wrap = document.getElementById('game-wrap');
const muteBtn = null;
const menuOverlay = document.getElementById('menu-overlay');
const gameoverOverlay = document.getElementById('gameover-overlay');
const shopModal = document.getElementById('shop-modal');
const settingsModal = document.getElementById('settings-modal');
const shopWalletEl = document.getElementById('shop-wallet');
const shopItemsEl = document.getElementById('shop-items');

// Logical coordinate system (portrait-friendly, adapts width slightly)
const LOGICAL_H = 640;
let LOGICAL_W = 380;
let scale = 1;

// Persistent 3-Slot Save System
const LEGACY_SAVE_KEY = 'flappy_link_lost_woods_save_v2';
const FILES_SAVE_KEY = 'flappy_link_file_slots_v1';
let bestScore = 0;
let activeSlotIdx = 0;

function makeDefaultWorldProgress() {
  return {
    hyrule: {
      unlockedAreas: ['kokiri_forest'],
      completedAreas: [],
      selectedAreaId: 'kokiri_forest'
    },
    termina: {
      unlockedAreas: [],
      completedAreas: [],
      selectedAreaId: 'clock_town'
    }
  };
}

function normalizeWorldProgress(wp) {
  const def = makeDefaultWorldProgress();
  const src = wp && typeof wp === 'object' ? wp : {};
  const out = {};
  for (const wid of Object.keys(def)) {
    const s = src[wid] && typeof src[wid] === 'object' ? src[wid] : {};
    out[wid] = {
      unlockedAreas: Array.isArray(s.unlockedAreas) ? Array.from(new Set(s.unlockedAreas)) : [...def[wid].unlockedAreas],
      completedAreas: Array.isArray(s.completedAreas) ? Array.from(new Set(s.completedAreas)) : [...def[wid].completedAreas],
      selectedAreaId: typeof s.selectedAreaId === 'string' && s.selectedAreaId ? s.selectedAreaId : def[wid].selectedAreaId
    };
  }
  // Only Kokiri Forest & Lost Woods can be unlocked right now in Hyrule
  if (!out.hyrule.unlockedAreas.includes('kokiri_forest')) {
    out.hyrule.unlockedAreas.unshift('kokiri_forest');
  }
  for (const extraId of Object.keys(src)) {
    if (!out[extraId] && src[extraId] && typeof src[extraId] === 'object') {
      out[extraId] = {
        unlockedAreas: Array.isArray(src[extraId].unlockedAreas) ? Array.from(new Set(src[extraId].unlockedAreas)) : [],
        completedAreas: Array.isArray(src[extraId].completedAreas) ? Array.from(new Set(src[extraId].completedAreas)) : [],
        selectedAreaId: src[extraId].selectedAreaId || ''
      };
    }
  }
  return out;
}

function makeDefaultSlot(isNew = true) {
  return {
    isNew,
    name: 'Link',
    bankedRupees: 0,
    maxHearts: 3,
    soundOn: true,
    shakeOn: true,
    difficulty: 'normal',
    levelSaves: {},
    terminaUnlocked: false,
    terminaNewlyUnlocked: false,
    activeWorldId: 'hyrule',
    worldProgress: makeDefaultWorldProgress()
  };
}

let fileStore = {
  activeSlot: 0,
  slots: [makeDefaultSlot(true), makeDefaultSlot(true), makeDefaultSlot(true)]
};

try {
  const rawFiles = localStorage.getItem(FILES_SAVE_KEY);
  if (rawFiles) {
    const parsed = JSON.parse(rawFiles);
    if (parsed && Array.isArray(parsed.slots)) {
      fileStore.activeSlot = Math.max(0, Math.min(2, Number(parsed.activeSlot) || 0));
      fileStore.slots = [0, 1, 2].map((i) => ({
        ...makeDefaultSlot(true),
        ...(parsed.slots[i] || {}),
        levelSaves: (parsed.slots[i] && parsed.slots[i].levelSaves) || {},
        worldProgress: normalizeWorldProgress(parsed.slots[i] && parsed.slots[i].worldProgress)
      }));
    }
  } else {
    const rawLegacy = localStorage.getItem(LEGACY_SAVE_KEY);
    if (rawLegacy) {
      const legacy = JSON.parse(rawLegacy);
      const hasProgress = (legacy.bankedRupees || 0) > 0 || (legacy.levelSaves && Object.keys(legacy.levelSaves).length > 0);
      fileStore.slots[0] = {
        ...makeDefaultSlot(!hasProgress),
        ...legacy,
        levelSaves: legacy.levelSaves || {}
      };
    }
  }
} catch (e) {
  // Ignore storage errors
}

activeSlotIdx = fileStore.activeSlot;
let saveData = fileStore.slots[activeSlotIdx];

function getSlotHearts(slot) {
  if (!slot) return 3;
  let h = slot.maxHearts || 3;
  if (slot.levelSaves) {
    for (const key of Object.keys(slot.levelSaves)) {
      const ls = slot.levelSaves[key];
      if (ls && typeof ls.maxHearts === 'number') {
        h = Math.max(h, ls.maxHearts);
      }
    }
  }
  return Math.max(3, Math.min(10, h));
}

function getLevelSave(biomeId) {
  if (!saveData.levelSaves[biomeId]) {
    saveData.levelSaves[biomeId] = {
      bestScore: 0,
      maxHearts: 3
    };
  }
  return saveData.levelSaves[biomeId];
}

function persistSave() {
  try {
    saveData.maxHearts = getSlotHearts(saveData);
    fileStore.activeSlot = activeSlotIdx;
    fileStore.slots[activeSlotIdx] = saveData;
    localStorage.setItem(FILES_SAVE_KEY, JSON.stringify(fileStore));
  } catch (e) {
    // Ignore storage errors
  }
}
