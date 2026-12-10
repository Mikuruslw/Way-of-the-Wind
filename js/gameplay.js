// --- Resize & Scaling ---
function handleResize() {
  const vw = wrap.clientWidth || window.innerWidth || 380;
  const vh = wrap.clientHeight || window.innerHeight || 640;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  let targetW = vw;
  let targetH = vh;
  // On wide desktop screens, constrain to a nice mobile-arcade frame
  if (vw > 520) {
    targetH = Math.min(vh - 24, 780);
    targetW = Math.round(targetH * (380 / 640));
  }

  LOGICAL_W = Math.max(320, Math.min(440, Math.round(LOGICAL_H * (targetW / targetH))));
  scale = targetH / LOGICAL_H;

  canvas.style.width = `${targetW}px`;
  canvas.style.height = `${targetH}px`;
  canvas.width = Math.round(targetW * dpr);
  canvas.height = Math.round(targetH * dpr);
  ctx.setTransform((targetW * dpr) / LOGICAL_W, 0, 0, (targetH * dpr) / LOGICAL_H, 0, 0);
  ctx.imageSmoothingEnabled = false;

  player.x = Math.round(LOGICAL_W * 0.27);
  initFireflies();
}

window.addEventListener('resize', handleResize);

// --- Input Handling ---
function handleTap(e) {
  if (gamePaused) return;
  if (e && e.target !== canvas) return;
  if (!startScreenEl.classList.contains('hidden')) return;
  if (!shopModal.classList.contains('hidden') || !settingsModal.classList.contains('hidden')) return;
  if (gameState === STATE.READY) {
    gameState = STATE.PLAYING;
    flap();
  } else if (gameState === STATE.PLAYING) {
    flap();
  }
}

canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  handleTap(e);
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
    e.preventDefault();
    handleTap();
  }
});

// --- Update Loop ---
function update(dt = 1) {
  frameCount++;
  updateSkullKidAudio(dt);
  updateTitleBgm(dt);
  updateKokiriBgm(dt);
  updateLostWoodsBgm(dt);
  updateForestTempleBgm(dt);
  updateGohmaBgm(dt);
  if (shakeTimer > 0) shakeTimer--;
  if (flashTimer > 0) flashTimer--;

  // Fireflies always drift
  for (const f of fireflies) {
    f.phase += 0.045;
    f.x += f.speedX;
    f.y += Math.sin(f.phase) * f.amp;
    if (f.x < -10) {
      f.x = LOGICAL_W + 10;
      f.y = 60 + Math.random() * (LOGICAL_H - GROUND_H - 90);
    }
  }

  // Particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.06;
    p.life--;
    if (p.life <= 0) particles.splice(i, 1);
  }

  // Floating texts
  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    ft.y -= 0.75;
    ft.life--;
    if (ft.life <= 0) floatingTexts.splice(i, 1);
  }

  if (gameState === STATE.TITLE || gameState === STATE.READY) {
    const idleSpd = gameState === STATE.READY ? 1.8 : 1.2;
    bgScroll = (bgScroll + (gameState === STATE.READY ? 0.9 : 0.4)) % (LOGICAL_W * 8);
    fgScroll = (fgScroll + idleSpd) % 140;
    if (startBiomeIdx === 0 && mapChunks.length > 0) {
      for (const ch of mapChunks) ch.x -= idleSpd * 0.8;
      while (mapChunks.length > 0 && mapChunks[0].x + mapChunks[0].w < -60) {
        mapChunks.shift();
      }
      let rightEdge = mapChunks.length ? mapChunks[mapChunks.length - 1].x + mapChunks[mapChunks.length - 1].w : 0;
      while (rightEdge < LOGICAL_W + 320) {
        const ch = createMapChunk(nextChunkIdx++, rightEdge);
        mapChunks.push(ch);
        rightEdge += ch.w;
      }
      // Keep intro chunks safe and prevent pickups accumulating on title screen
      pickups = [];
    }
    player.y = Math.round((LOGICAL_H - GROUND_H) * 0.48 + Math.sin(frameCount * 0.07) * 8);
    player.wingPhase = Math.sin(frameCount * 0.18);
    player.tilt = 0;
    if (biomeBanner.timer > 0) biomeBanner.timer--;
    return;
  }

  if (biomeBanner.timer > 0) biomeBanner.timer--;
  if (bgFadeAlpha < 1) bgFadeAlpha = Math.min(1, bgFadeAlpha + dt / 60);

  if (gameState !== STATE.PLAYING) return;

  if (startBiomeIdx === 0) {
    const targetStage = score < 25 ? 0 : score < 65 ? 1 : score < 90 ? 2 : 3;
    if (targetStage > kokiriStageIdx) {
      kokiriStageIdx = targetStage;
      biomeBanner = { text: KOKIRI_STAGES[kokiriStageIdx].name, timer: 130 };
      sfxHeartContainer();
    }
  } else {
    const targetBiome = Math.min(BIOMES.length - 1, startBiomeIdx + Math.floor(score / 50));
    if (targetBiome > currentBiomeIdx) {
      currentBiomeIdx = targetBiome;
      biomeBanner = { text: BIOMES[currentBiomeIdx].name, timer: 130 };
      sfxHeartContainer();
    }
  }

  // Scroll backgrounds (stand still during Gohma boss chamber)
  const inBossCave = (startBiomeIdx === 0 && getBiome().id === 'kokiri_boss');
  const bossRoomFrozen = inBossCave && (gohma.state !== 'enter' || mapChunks.some(c => c.stageId === 'kokiri_boss' && c.x <= 60));
  const currentSpeed = Math.min(3.55, 2.35 + score * 0.022);
  if (!bossRoomFrozen) {
    bgScroll = (bgScroll + currentSpeed * 0.25 * dt) % (LOGICAL_W * 8);
    fgScroll = (fgScroll + currentSpeed * dt) % 140;
  }

  // Player physics
  player.vy = Math.min(MAX_FALL, player.vy + GRAVITY * dt);
  player.y += player.vy * dt;
  player.tilt = Math.max(-0.42, Math.min(0.65, player.vy * 0.075));
  player.wingPhase += (player.vy < 0 ? 0.35 : 0.14) * dt;
  if (player.invuln > 0) player.invuln = Math.max(0, player.invuln - dt);

  // Ceiling clamp (accounts for dungeon/cave ceiling)
  const curId = getBiome().id;
  const ceilMinY = (curId === 'kokiri_temple' || curId === 'kokiri_boss') ? 54 : 24;
  if (player.y < ceilMinY) {
    player.y = ceilMinY;
    player.vy = 0;
  }

  // Ground collision
  if (player.y + player.radius >= LOGICAL_H - GROUND_H) {
    player.y = LOGICAL_H - GROUND_H - player.radius;
    if (hearts > 1) {
      damagePlayer();
      player.vy = -5.8;
    } else {
      hearts = 0;
      sfxHit();
      triggerGameOver();
    }
  }

  // inBossCave already computed above
  if (inBossCave && !gohma.active) {
    initBossWebs();
    gohma.active = true;
    gohma.webIdx = 2;
    gohma.targetWebIdx = 2;
    gohma.x = LOGICAL_W + 70;
    gohma.y = 56;
    gohma.facing = -1;
    gohma.state = 'enter';
    gohma.attackTimer = 55;
    gohma.stateTimer = 0;
    gohma.defeated = false;
    gohma.defeatTimer = 0;
    gohma.crumbled = false;
    gohma.rewardSpawned = false;
  }

  // CRITICAL: Isolate Boss Room from all regular Forest Temple enemies, seeds, & obstacles
  if (inBossCave && !gohma.isolated) {
    gohma.isolated = true;
    dekuSeeds = [];
    pipes = [];
    for (const ch of mapChunks) {
      if (ch.stageId !== 'kokiri_boss') {
        // Strip enemies and solid/ceil obstacles ahead of or near player so nothing enters Boss Room
        if (ch.x + ch.w > player.x - 20) {
          ch.enemies = [];
          ch.props = [];
          ch.hitboxes = ch.hitboxes.filter(hb => hb.kind === 'floor');
        }
      }
    }
  }

  // Continuous 2D Side-Scroller Map update (Kokiri Forest) vs Pipes (Other Levels)
  if (startBiomeIdx === 0) {
    for (let i = mapChunks.length - 1; i >= 0; i--) {
      const ch = mapChunks[i];
      if (!bossRoomFrozen) ch.x -= currentSpeed * dt;
      if (inBossCave && ch.stageId !== 'kokiri_boss' && ch.x + ch.w > player.x - 10) {
        ch.enemies = [];
        ch.hitboxes = ch.hitboxes.filter(hb => hb.kind === 'floor');
      }
      if (ch.npcs && ch.npcs.length) {
        for (const np of ch.npcs) {
          if (np.who !== 'stalfos') continue;
          const worldX = ch.x + np.dx + 14;
          if (np.state === 'prep') {
            np.flipX = player.x < worldX;
            np.stateTimer -= dt;
            if (np.stateTimer <= 0) {
              if (worldX <= player.x + 85) {
                np.state = 'patrol';
                np.fireCooldown = 40;
                continue;
              }
              np.state = 'fire';
              np.stateTimer = 14;
              np.firedOnce = true;
              const sx = worldX + (np.flipX ? -10 : 10);
              const sy = (ch.bridge ? getBridgeSurfaceY(ch.bridge, np.dx + 15) - 22 : np.y - 12);
              const dxP = Math.min(-140, player.x - sx);
              const dyP = player.y - sy;
              const arrowG = 0.042;
              const distP = Math.max(140, Math.hypot(dxP, dyP));
              const aSpd = 6.0 + currentSpeed * 0.3;
              const flightT = Math.max(24, Math.min(96, distP / aSpd));
              const jitter = (Math.random() - 0.5) * 0.28;
              const vx = (dxP / flightT) + jitter * 0.3;
              const vy = (dyP / flightT) - 0.5 * arrowG * flightT + jitter;
              dekuSeeds.push({
                kind: 'arrow',
                x: sx,
                y: sy,
                vx,
                vy,
                gravity: arrowG,
                r: 6
              });
              sfxFlap();
            }
            continue;
          } else if (np.state === 'fire') {
            np.stateTimer -= dt;
            if (np.stateTimer <= 0) {
              np.state = 'recoil';
              np.stateTimer = 12;
            }
            continue;
          } else if (np.state === 'recoil') {
            np.stateTimer -= dt;
            if (np.stateTimer <= 0) {
              np.state = 'patrol';
              np.fireCooldown = 80;
            }
            continue;
          }

          // Patrol state
          if (np.fireCooldown > 0) np.fireCooldown -= dt;
          if (gameState === STATE.PLAYING && np.fireCooldown <= 0 && !np.firedOnce && worldX < LOGICAL_W + 240 && worldX > player.x + 220) {
            np.state = 'prep';
            np.stateTimer = 27;
            np.flipX = player.x < worldX;
            continue;
          }
          if (np.pauseTimer > 0) {
            np.pauseTimer -= dt;
            continue;
          }
          np.dx += np.vx * dt;
          if (np.dx <= np.minDx) {
            np.dx = np.minDx;
            np.vx = Math.abs(np.vx);
            np.pauseTimer = 16 + Math.random() * 16;
          } else if (np.dx >= np.maxDx) {
            np.dx = np.maxDx;
            np.vx = -Math.abs(np.vx);
            np.pauseTimer = 16 + Math.random() * 16;
          }
          np.flipX = np.vx < 0;
        }
      }
      for (const en of ch.enemies) {
        if (en.kind === 'poe') {
          const worldX = ch.x + en.dx + en.w * 0.5;
          const centerY = en.y + en.h * 0.5;
          const dxP = player.x - worldX;
          const dyP = player.y - centerY;
          const dist = Math.hypot(dxP, dyP) || 1;
          if (en.state === 'patrol') {
            if (en.bobAmp) en.y = en.baseY + Math.round(Math.sin(frameCount * en.bobSpeed + en.bobPhase) * en.bobAmp);
            if (en.driftAmp) en.dx = en.baseDx + Math.round(Math.sin(frameCount * en.driftSpeed + en.bobPhase) * en.driftAmp);
            if (worldX < LOGICAL_W - 18 && worldX > player.x + 24 && dist < 240) {
              en.state = 'chase';
              en.chaseTimer = 75;
            }
          } else if (en.state === 'chase') {
            en.chaseTimer -= dt;
            en.facingRight = dxP > 0;
            const chaseSpd = 1.05 + currentSpeed * 0.05;
            en.dx += ((dxP / dist) * chaseSpd + currentSpeed * 0.40) * dt;
            en.y += (dyP / dist) * chaseSpd * dt;
            en.y = Math.max(44, Math.min(LOGICAL_H - GROUND_H - en.h - 8, en.y));
            if (en.chaseTimer <= 0 || dist < 24) {
              en.state = 'done';
              en.baseDx = en.dx;
              en.baseY = en.y;
              en.bobPhase = 0;
            }
          } else {
            if (en.bobAmp) en.y = en.baseY + Math.round(Math.sin(frameCount * en.bobSpeed + en.bobPhase) * en.bobAmp);
          }
          if (en.hitbox) {
            en.hitbox.dx = en.dx + 10;
            en.hitbox.y = en.y + 8;
          }
        } else if (en.kind === 'skulltula') {
          const worldX = ch.x + en.dx + en.w * 0.5;
          if (en.dropState === 'idle') {
            if (en.bobAmp) en.y = en.baseY + Math.round(Math.sin(frameCount * en.bobSpeed + en.bobPhase) * en.bobAmp);
            if (en.willDrop && !en.dropTriggered && worldX < LOGICAL_W - 20 && worldX > player.x + 28 && (worldX - player.x) < 175) {
              en.dropTriggered = true;
              en.dropState = 'drop';
              en.dropStartY = en.y;
              const maxSafeY = LOGICAL_H - GROUND_H - en.h - 68;
              en.dropTargetY = Math.max(en.y + 24, Math.min(maxSafeY, en.y + en.dropAmount));
              en.dropTimer = 0;
            }
          } else if (en.dropState === 'drop') {
            en.dropTimer += dt;
            const p = Math.min(1, en.dropTimer / 18);
            en.y = en.dropStartY + (en.dropTargetY - en.dropStartY) * (p * p);
            if (p >= 1) {
              en.dropState = 'hold';
              en.dropTimer = 26;
            }
          } else if (en.dropState === 'hold') {
            en.dropTimer -= dt;
            if (en.dropTimer <= 0) {
              en.dropState = 'retract';
              en.dropTimer = 0;
            }
          } else if (en.dropState === 'retract') {
            en.dropTimer += dt;
            const p = Math.min(1, en.dropTimer / 28);
            en.y = en.dropTargetY + (en.baseY - en.dropTargetY) * p;
            if (p >= 1) {
              en.dropState = 'done';
              en.y = en.baseY;
            }
          } else {
            if (en.bobAmp) en.y = en.baseY + Math.round(Math.sin(frameCount * en.bobSpeed + en.bobPhase) * en.bobAmp);
          }
          if (en.hitbox) {
            en.hitbox.dx = en.dx + 10;
            en.hitbox.y = en.y + 8;
          }
        } else {
          if (en.bobAmp) en.y = en.baseY + Math.round(Math.sin(frameCount * en.bobSpeed + en.bobPhase) * en.bobAmp);
          if (en.driftAmp) en.dx = en.baseDx + Math.round(Math.sin(frameCount * en.driftSpeed + en.bobPhase) * en.driftAmp);
        }
        // Deku Scrub ground AI: idle -> prep -> fire horizontal seed -> recoil -> idle
        if (en.kind === 'deku_scrub') {
          const worldX = ch.x + en.dx + en.w * 0.5;
          if (en.state === 'idle') {
            en.fireCooldown -= dt;
            if (en.fireCooldown <= 0 && !en.firedOnce && worldX < LOGICAL_W - 24 && worldX > player.x + 70) {
              en.state = 'prep';
              en.stateTimer = 22;
            }
          } else if (en.state === 'prep') {
            en.stateTimer -= dt;
            if (en.stateTimer <= 0) {
              en.state = 'fire';
              en.stateTimer = 14;
              en.firedOnce = true;
              const sx = ch.x + en.dx + 8;
              const sy = en.y + en.h - 16; // bottom-left origin
              const dxP = player.x - sx;
              const dyP = player.y - sy;
              const aimAngle = Math.atan2(dyP, dxP) + (Math.random() - 0.5) * 0.42;
              const sSpd = 2.9 + currentSpeed * 0.24;
              dekuSeeds.push({
                x: sx,
                y: sy,
                vx: Math.cos(aimAngle) * sSpd,
                vy: Math.sin(aimAngle) * sSpd,
                r: 8
              });
              const burstCols = ['#8cffd4', '#4ee8a8', '#c89450', '#6ab85c'];
              for (let p = 0; p < 10; p++) {
                const ang = Math.PI + (Math.random() - 0.5) * 1.1;
                const spd = 1.4 + Math.random() * 2.8;
                particles.push({
                  x: sx + (Math.random() - 0.5) * 4,
                  y: sy + (Math.random() - 0.5) * 4,
                  vx: Math.cos(ang) * spd,
                  vy: Math.sin(ang) * spd - 0.4,
                  life: 16 + Math.floor(Math.random() * 12),
                  maxLife: 28,
                  size: (p % 3 === 0) ? 4 : 3,
                  color: burstCols[p % burstCols.length]
                });
              }
              sfxFlap();
            }
          } else if (en.state === 'fire') {
            if (frameCount % 3 === 0) {
              particles.push({
                x: ch.x + en.dx + 6 + (Math.random() - 0.5) * 4,
                y: en.y + en.h - 16 + (Math.random() - 0.5) * 4,
                vx: -1.6 - Math.random() * 1.4,
                vy: (Math.random() - 0.5) * 1.2 - 0.3,
                life: 12 + Math.floor(Math.random() * 8),
                maxLife: 20,
                size: 3,
                color: (Math.random() < 0.6) ? '#8cffd4' : '#73c760'
              });
            }
            en.stateTimer -= dt;
            if (en.stateTimer <= 0) {
              en.state = 'recoil';
              en.stateTimer = 14;
            }
          } else if (en.state === 'recoil') {
            en.stateTimer -= dt;
            if (en.stateTimer <= 0) {
              en.state = 'idle';
              en.fireCooldown = 75;
            }
          }
        }
      }
      for (const hb of ch.hitboxes) {
        if (hb.managedByEnemy) continue;
        if (hb.bobAmp) hb.y = hb.baseY + Math.round(Math.sin(frameCount * hb.bobSpeed + hb.bobPhase) * hb.bobAmp);
        if (hb.driftAmp) hb.dx = hb.baseDx + Math.round(Math.sin(frameCount * hb.driftSpeed + hb.bobPhase) * hb.driftAmp);
      }
      if (ch.decor && ch.decor.length) {
        for (const dc of ch.decor) {
          if (dc.type === 'owl_statue' && !dc.activated && player.x >= ch.x + dc.dx + 14) {
            dc.activated = true;
            const unlockedNow = unlockWorldArea('hyrule', 'lost_woods');
            sfxHeart();
            spawnParticles(ch.x + dc.dx + 16, dc.y - 24, '#ffe57f', 12);
            if (unlockedNow) {
              biomeBanner = { text: 'LOST WOODS UNLOCKED!', timer: 135 };
            }
          }
        }
      }
      if (!ch.passed && ch.x + ch.w * 0.55 < player.x) {
        ch.passed = true;
        if (!inBossCave) {
          score++;
          if (score >= KOKIRI_MAX_SCORE) {
            triggerLevelClear();
            return;
          }
          if (score % 5 === 0) sfxScore();
        }
      }
      const hitR = player.radius - 5;
      for (const hb of ch.hitboxes) {
        const rx = ch.x + hb.dx;
        if (player.x + hitR > rx && player.x - hitR < rx + hb.w &&
            player.y + hitR > hb.y && player.y - hitR < hb.y + hb.h) {
          damagePlayer();
          if (hb.kind === 'floor') {
            player.y = hb.y - player.radius;
            player.vy = -5.5;
          } else if (hb.kind === 'ceil') {
            player.y = hb.y + hb.h + player.radius;
            player.vy = 2.4;
          }
          break;
        }
      }
      if (ch.x + ch.w < -80) {
        mapChunks.splice(i, 1);
      }
    }
    let rightEdge = mapChunks.length ? mapChunks[mapChunks.length - 1].x + mapChunks[mapChunks.length - 1].w : 0;
    while (rightEdge < LOGICAL_W * 2.8) {
      const ch = createMapChunk(nextChunkIdx++, rightEdge);
      mapChunks.push(ch);
      rightEdge += ch.w;
    }
  } else if (!inBossCave) {
    pipeTimer -= dt;
    if (pipeTimer <= 0) {
      spawnPipe();
      pipeTimer = Math.max(78, 108 - Math.floor(score * 0.55));
    }
  }

  // Deku Scrub Seed Projectiles (regular Forest Temple)
  for (let i = dekuSeeds.length - 1; i >= 0; i--) {
    const sd = dekuSeeds[i];
    if (sd.gravity) sd.vy = (sd.vy || 0) + sd.gravity * dt;
    sd.x += sd.vx * dt;
    sd.y += (sd.vy || 0) * dt;
    if (sd.kind !== 'arrow' && frameCount % 2 === 0) {
      particles.push({
        x: sd.x - 10 + (Math.random() - 0.5) * 3,
        y: sd.y + (Math.random() - 0.5) * 4,
        vx: sd.vx * 0.35 - 0.8 - Math.random() * 0.7,
        vy: (Math.random() - 0.5) * 0.9,
        life: 10 + Math.floor(Math.random() * 6),
        maxLife: 16,
        size: 3,
        color: (Math.random() < 0.65) ? '#8cffd4' : '#6ab85c'
      });
    }
    if (sd.kind === 'arrow' && sd.y > LOGICAL_H - GROUND_H + 8) {
      spawnParticles(sd.x, LOGICAL_H - GROUND_H + 4, '#d6c79c', 3);
      dekuSeeds.splice(i, 1);
      continue;
    }
    const dx = player.x - sd.x;
    const dy = player.y - sd.y;
    const hitDist = player.radius - 5 + sd.r;
    if (dx * dx + dy * dy < hitDist * hitDist) {
      damagePlayer();
      spawnParticles(sd.x, sd.y, '#d69c49', 6);
      dekuSeeds.splice(i, 1);
      continue;
    }
    const maxSeedX = sd.kind === 'arrow' ? LOGICAL_W + 340 : LOGICAL_W + 40;
    const minSeedY = sd.kind === 'arrow' ? -160 : -30;
    if (sd.x < -30 || sd.x > maxSeedX || sd.y < minSeedY || sd.y > LOGICAL_H + 30) dekuSeeds.splice(i, 1);
  }

  // Gohma Boss AI: Connected Web Network, Movement Transitions, Survival Attacks & Progression
  if (gohma.active) {
    const horizon = LOGICAL_H - GROUND_H;
    if (!bossWebs.length) initBossWebs();
    const bossProg = Math.max(0, Math.min(10, score - 90));
    const aggroScale = 1 + bossProg * 0.065;

    function completeBossSequence(seqId) {
      if (gohma.defeated || seqId <= 0 || gohma.seqCounted === seqId) return;
      gohma.seqCounted = seqId;
      score++;
      if (score >= KOKIRI_MAX_SCORE) {
        gohma.defeated = true;
        gohma.state = 'defeat';
        gohma.defeatTimer = 0;
        gohma.crumbled = false;
        gohma.rewardSpawned = false;
        gohmaOrbs = [];
        bossDebris = [];
        shakeTimer = 26;
        sfxHeartContainer();
        spawnParticles(gohma.x, gohma.y, '#ff5478', 22);
      } else if (score % 5 === 0) {
        sfxScore();
      }
    }

    if (gohma.defeated) {
      for (const wb of bossWebs) wb.vis = Math.max(0, (wb.vis || 0) - 0.05 * dt);
      gohma.defeatTimer += dt;
      if (gohma.defeatTimer < 42 && Math.random() < 0.35) {
        spawnParticles(gohma.x + (Math.random() - 0.5) * 44, gohma.y + (Math.random() - 0.5) * 34, '#b8c4d0', 2);
      }
      if (gohma.defeatTimer >= 44 && !gohma.crumbled) {
        gohma.crumbled = true;
        spawnParticles(gohma.x, gohma.y, '#d8e4f0', 28);
        spawnParticles(gohma.x, gohma.y, '#8c3b2b', 18);
      }
      if (gohma.defeatTimer >= 52 && !gohma.rewardSpawned) {
        gohma.rewardSpawned = true;
        const rx = Math.max(player.x + 120, Math.min(LOGICAL_W - 40, gohma.x));
        const ry = Math.round(horizon * 0.48);
        pickups.push({
          x: rx,
          y: ry,
          floatStartX: rx,
          floatStartY: ry,
          floatTimer: 0,
          floatDuration: 240,
          type: 'heart_container',
          collected: false,
          bob: 0
        });
      }
      const heartStillFloating = pickups.some(p => p.type === 'heart_container');
      if ((gohma.defeatTimer > 175 && !heartStillFloating) || gohma.defeatTimer > 340) {
        triggerLevelClear();
        return;
      }
    } else {
      const curWeb = bossWebs[gohma.webIdx];
      const tgtWeb = bossWebs[gohma.targetWebIdx];
      const ceilRailY = 56;
      for (let wi = 0; wi < bossWebs.length; wi++) {
        const wb = bossWebs[wi];
        const isCur = (wi === gohma.webIdx && gohma.state !== 'ceil_crawl' && gohma.state !== 'w2c' && gohma.state !== 'enter');
        const isTgt = (wi === gohma.targetWebIdx && (gohma.state === 'ceil_crawl' || gohma.state === 'c2w' || gohma.state === 'climb_down'));
        if (isCur || isTgt) {
          wb.vis = Math.min(1, (wb.vis || 0) + 0.065 * dt);
        } else {
          wb.vis = Math.max(0, (wb.vis || 0) - 0.065 * dt);
        }
      }

      let targetTilt = 0;
      if (gohma.state === 'enter') {
        const dxE = curWeb.x - gohma.x;
        const spdE = Math.max(1.2, Math.min(2.8, Math.abs(dxE) * 0.08));
        gohma.x = Math.max(curWeb.x, gohma.x - spdE * dt);
        gohma.y += (ceilRailY - gohma.y) * Math.min(1, 0.2 * dt);
        targetTilt = Math.sin(frameCount * 0.14) * 0.05;
        if (gohma.x <= curWeb.x + 1.5) {
          gohma.x = curWeb.x;
          gohma.state = 'c2w';
          gohma.stateTimer = 14;
        }
      } else if (gohma.state === 'hang_idle') {
        gohma.facing = (player.x < gohma.x) ? -1 : 1;
        const idleX = curWeb.x + Math.sin(frameCount * 0.032 + curWeb.sway) * 3.5;
        const idleY = curWeb.hangY + Math.sin(frameCount * 0.048 + curWeb.sway) * 5;
        gohma.x += (idleX - gohma.x) * Math.min(1, 0.12 * dt);
        gohma.y += (idleY - gohma.y) * Math.min(1, 0.14 * dt);
        targetTilt = Math.cos(frameCount * 0.032 + curWeb.sway) * 0.045;
        gohma.attackTimer -= dt;
        if (gohma.attackTimer <= 0) {
          if (gohma.webIdx === 0 || Math.abs(gohma.x - player.x) < 110) {
            gohma.attackKind = 'lunge';
          } else {
            const roll = Math.random();
            if (roll < 0.34 && bossProg >= 1) {
              gohma.attackKind = 'multi';
            } else if (roll < 0.62) {
              gohma.attackKind = 'lunge';
            } else {
              gohma.attackKind = 'eye';
            }
          }
          gohma.state = 'prepare';
          gohma.stateTimer = Math.max(20, Math.round(30 / aggroScale));
        }
      } else if (gohma.state === 'prepare') {
        gohma.facing = (player.x < gohma.x) ? -1 : 1;
        const dirX = gohma.facing;
        targetTilt = (gohma.attackKind === 'lunge') ? 0 : (-dirX * 0.07);
        gohma.stateTimer -= dt;
        if (gohma.stateTimer <= 0) {
          bossAttackSeqId++;
          gohma.seqId = bossAttackSeqId;
          if (gohma.attackKind === 'lunge') {
            gohma.state = 'lunge';
            gohma.lungeStartY = curWeb.hangY;
            gohma.lungeTargetY = (gohma.webIdx === 0 || Math.abs(gohma.x - player.x) < 40) ? 330 : Math.min(horizon - 74, Math.max(190, player.y));
            gohma.stateTimer = 46;
            sfxFlap();
          } else if (gohma.attackKind === 'multi') {
            gohma.state = 'attack_multi';
            gohma.stateTimer = 28;
            sfxFlap();
            const mouthX = gohma.x + dirX * 14;
            const mouthY = Math.max(80, Math.min(horizon - 74, gohma.y + 18));
            const dxP = player.x - mouthX;
            const dyP = player.y - mouthY;
            const dist = Math.hypot(dxP, dyP) || 1;
            const fx = mouthX + (dxP / dist) * 14;
            const fy = Math.max(80, Math.min(horizon - 68, mouthY + (dyP / dist) * 14));
            const baseAng = Math.atan2(player.y - fy, player.x - fx);
            const spd = 3.2 + bossProg * 0.15;
            const spread = 0.24;
            gohmaOrbs.push({ x: fx, y: fy, vx: Math.cos(baseAng - spread) * spd, vy: Math.sin(baseAng - spread) * spd, r: 11, seqId: gohma.seqId });
            gohmaOrbs.push({ x: fx, y: fy, vx: Math.cos(baseAng + spread) * spd, vy: Math.sin(baseAng + spread) * spd, r: 11, seqId: gohma.seqId });
            if (bossProg >= 4) {
              gohmaOrbs.push({ x: fx, y: fy, vx: Math.cos(baseAng) * spd * 1.1, vy: Math.sin(baseAng) * spd * 1.1, r: 10, seqId: gohma.seqId });
            }
          } else {
            gohma.state = 'attack_eye';
            gohma.stateTimer = 26;
            sfxFlap();
            const mouthX = gohma.x + dirX * 14;
            const mouthY = Math.max(80, Math.min(horizon - 74, gohma.y + 18));
            const dxP = player.x - mouthX;
            const dyP = player.y - mouthY;
            const dist = Math.hypot(dxP, dyP) || 1;
            const fx = mouthX + (dxP / dist) * 14;
            const fy = Math.max(80, Math.min(horizon - 68, mouthY + (dyP / dist) * 14));
            const spd = 3.55 + bossProg * 0.16;
            gohmaOrbs.push({ x: fx, y: fy, vx: (dxP / dist) * spd, vy: (dyP / dist) * spd, r: 12, seqId: gohma.seqId });
          }
        }
      } else if (gohma.state === 'attack_eye' || gohma.state === 'attack_multi') {
        gohma.facing = (player.x < gohma.x) ? -1 : 1;
        targetTilt = gohma.facing * 0.22;
        gohma.stateTimer -= dt;
        if (gohma.stateTimer <= 0) {
          const choices = [0, 1, 2, 3].filter(idx0 => idx0 !== gohma.webIdx);
          gohma.targetWebIdx = choices[Math.floor(Math.random() * choices.length)];
          gohma.state = 'climb_up';
        }
      } else if (gohma.state === 'lunge') {
        gohma.stateTimer -= dt;
        if (gohma.stateTimer > 18) {
          gohma.y += (gohma.lungeTargetY - gohma.y) * 0.22 * dt;
          targetTilt = gohma.facing * 0.08;
        } else {
          gohma.y += (gohma.lungeStartY - gohma.y) * 0.18 * dt;
        }
        if (gohma.stateTimer <= 0) {
          completeBossSequence(gohma.seqId);
          const choices = [0, 1, 2, 3].filter(idx0 => idx0 !== gohma.webIdx);
          gohma.targetWebIdx = choices[Math.floor(Math.random() * choices.length)];
          gohma.state = 'climb_up';
        }
      } else if (gohma.state === 'climb_up') {
        const distUp = gohma.y - ceilRailY;
        const spdUp = Math.max(1.2, Math.min(2.8 * aggroScale, distUp * 0.08 + 0.9));
        gohma.y -= spdUp * dt;
        gohma.x += (curWeb.x - gohma.x) * Math.min(1, 0.12 * dt);
        targetTilt = Math.sin(frameCount * 0.16) * 0.05;
        if (gohma.y <= ceilRailY + 10) {
          gohma.state = 'w2c';
          gohma.stateTimer = 18;
        }
      } else if (gohma.state === 'w2c') {
        gohma.stateTimer -= dt;
        gohma.y += (ceilRailY - gohma.y) * Math.min(1, 0.22 * dt);
        if (gohma.stateTimer <= 0) {
          gohma.y = ceilRailY;
          gohma.state = 'ceil_crawl';
          gohma.facing = (tgtWeb.x < gohma.x) ? -1 : 1;
        }
      } else if (gohma.state === 'ceil_crawl') {
        const dxT = tgtWeb.x - gohma.x;
        const crawlSpd = Math.max(1.1, Math.min(3.0 * aggroScale, Math.abs(dxT) * 0.09 + 0.8));
        gohma.facing = dxT < 0 ? -1 : 1;
        gohma.y = ceilRailY + Math.sin(frameCount * 0.18) * 1.5;
        targetTilt = Math.sin(frameCount * 0.14) * 0.05;
        if (Math.abs(dxT) <= crawlSpd * dt + 2) {
          gohma.x = tgtWeb.x;
          gohma.webIdx = gohma.targetWebIdx;
          gohma.state = 'c2w';
          gohma.stateTimer = 16;
        } else {
          gohma.x += Math.sign(dxT) * crawlSpd * dt;
        }
      } else if (gohma.state === 'c2w') {
        gohma.stateTimer -= dt;
        gohma.y += (ceilRailY + 10 - gohma.y) * Math.min(1, 0.15 * dt);
        if (gohma.stateTimer <= 0) {
          gohma.state = 'climb_down';
        }
      } else if (gohma.state === 'climb_down') {
        const distDn = curWeb.hangY - gohma.y;
        const spdDn = Math.max(1.1, Math.min(2.8 * aggroScale, Math.abs(distDn) * 0.08 + 0.9));
        gohma.y += spdDn * dt;
        gohma.x += (curWeb.x + Math.sin(frameCount * 0.032 + curWeb.sway) * 3.5 - gohma.x) * Math.min(1, 0.12 * dt);
        targetTilt = Math.sin(frameCount * 0.16) * 0.05;
        if (gohma.y >= curWeb.hangY - 2) {
          gohma.state = 'hang_idle';
          gohma.attackTimer = Math.max(18, Math.round(34 / aggroScale));
        }
      }
      gohma.tilt = (gohma.tilt || 0) + (targetTilt - (gohma.tilt || 0)) * Math.min(1, 0.22 * dt);

      // Gohma body collision (fair hitbox during encounter)
      if (!gohma.defeated) {
        const gdx = player.x - gohma.x;
        const gdy = player.y - gohma.y;
        if (gdx * gdx + gdy * gdy < 38 * 38) {
          damagePlayer();
        }
      }
    }

    // Update Gohma projectiles & count completed attack sequences ONCE
    const activeSeqIds = new Set();
    for (let i = gohmaOrbs.length - 1; i >= 0; i--) {
      const orb = gohmaOrbs[i];
      orb.x += orb.vx * dt;
      orb.y += orb.vy * dt;
      orb.age = (orb.age || 0) + dt;
      if (Math.random() < 0.55) {
        particles.push({
          x: orb.x + (Math.random() - 0.5) * 8,
          y: orb.y + (Math.random() - 0.5) * 8,
          vx: -orb.vx * 0.2 + (Math.random() - 0.5) * 0.8,
          vy: -orb.vy * 0.2 + (Math.random() - 0.5) * 0.8,
          life: 10 + Math.random() * 6,
          maxLife: 16,
          color: Math.random() < 0.5 ? '#ffaa22' : '#ff4d1a',
          size: Math.random() < 0.5 ? 4 : 3
        });
      }
      if (orb.r > 0) {
        const dx = player.x - orb.x;
        const dy = player.y - orb.y;
        const hitDist = player.radius - 4 + orb.r;
        if (dx * dx + dy * dy < hitDist * hitDist) {
          damagePlayer();
          spawnParticles(orb.x, orb.y, '#ff8833', 10);
          gohmaOrbs.splice(i, 1);
          continue;
        }
      }
      if (orb.x < -40 || orb.x > LOGICAL_W + 40 || orb.y < -40 || orb.y > LOGICAL_H + 40) {
        const sid = orb.seqId;
        gohmaOrbs.splice(i, 1);
        if (sid && !gohmaOrbs.some(o => o.seqId === sid)) {
          completeBossSequence(sid);
        }
      } else if (orb.seqId) {
        activeSeqIds.add(orb.seqId);
      }
    }

    // Boss Ground Stone Spikes (randomly erupt from ground and retract)
    if (!gohma.defeated) {
      bossSpikeTimer -= dt;
      if (bossSpikeTimer <= 0 && bossSpikes.length < 2) {
        let sx = 54 + Math.random() * (LOGICAL_W - 108);
        if (Math.random() < 0.45) {
          sx = Math.max(48, Math.min(LOGICAL_W - 48, player.x + (Math.random() - 0.5) * 110));
        }
        const tooClose = bossSpikes.some(s => Math.abs(s.x - sx) < 78);
        if (!tooClose) {
          bossSpikes.push({
            x: Math.round(sx),
            w: 58 + Math.floor(Math.random() * 8),
            variant: Math.floor(Math.random() * 3) + 1,
            maxH: 155 + Math.floor(Math.random() * 90),
            h: 0,
            state: 'warn',
            timer: 34,
            holdTime: 44
          });
        }
        bossSpikeTimer = 85 + Math.floor(Math.random() * 75);
      }
    }
    for (let i = bossSpikes.length - 1; i >= 0; i--) {
      const sp = bossSpikes[i];
      if (gohma.defeated && sp.state !== 'retract') {
        sp.state = 'retract';
      }
      if (sp.state === 'warn') {
        sp.timer -= dt;
        if (Math.random() < 0.25) {
          spawnParticles(sp.x + (Math.random() - 0.5) * 18, horizon - 3, Math.random() < 0.5 ? '#a8384b' : '#592d38', 1);
        }
        if (sp.timer <= 0) {
          sp.state = 'rise';
          spawnParticles(sp.x, horizon - 4, '#b84456', 8);
          sfxFlap();
        }
      } else if (sp.state === 'rise') {
        sp.h = Math.min(sp.maxH, sp.h + 11.2 * dt);
        if (sp.h >= sp.maxH) {
          sp.state = 'hold';
          sp.timer = sp.holdTime;
        }
      } else if (sp.state === 'hold') {
        sp.timer -= dt;
        if (sp.timer <= 0) {
          sp.state = 'retract';
        }
      } else if (sp.state === 'retract') {
        sp.h = Math.max(0, sp.h - 6.5 * dt);
        if (sp.h <= 0) {
          bossSpikes.splice(i, 1);
          continue;
        }
      }
      if (!gohma.defeated && sp.h > 10) {
        const hitR = player.radius - 4;
        const halfW = sp.w * 0.40;
        const topY = horizon - sp.h + 6;
        if (player.x + hitR > sp.x - halfW && player.x - hitR < sp.x + halfW &&
            player.y + hitR > topY && player.y - hitR < horizon) {
          damagePlayer();
          player.vy = -5.0;
        }
      }
    }
  }

  // Pipes update & collision
  for (let i = pipes.length - 1; i >= 0; i--) {
    const p = pipes[i];
    p.x -= p.speed * dt;
    if (p.parts) {
      for (const pt of p.parts) {
        if (pt.bobAmp) {
          pt.y = pt.baseY + Math.round(Math.sin(frameCount * pt.bobSpeed + pt.bobPhase) * pt.bobAmp);
        }
      }
    }
    if (p.hitboxes) {
      for (const hb of p.hitboxes) {
        if (hb.bobAmp) {
          hb.y = hb.baseY + Math.round(Math.sin(frameCount * hb.bobSpeed + hb.bobPhase) * hb.bobAmp);
        }
      }
    }

    if (!p.passed && p.x + p.w < player.x) {
      p.passed = true;
      score++;
      if (startBiomeIdx === 0 && score >= KOKIRI_MAX_SCORE) {
        triggerLevelClear();
        return;
      }
      if (score % 5 === 0) sfxScore();
    }

    // Unique per-obstacle hitbox collision
    const hitR = player.radius - 5;
    if (p.hitboxes) {
      for (const hb of p.hitboxes) {
        const rx = p.x + hb.dx;
        if (player.x + hitR > rx && player.x - hitR < rx + hb.w &&
            player.y + hitR > hb.y && player.y - hitR < hb.y + hb.h) {
          damagePlayer();
          break;
        }
      }
    }

    if (p.x + p.w < -40) {
      pipes.splice(i, 1);
    }
  }

  // Pickups update & collection
  for (let i = pickups.length - 1; i >= 0; i--) {
    const pk = pickups[i];
    pk.bob += 0.09 * dt;
    if (pk.type === 'heart_container') {
      if (pk.floatStartX === undefined) pk.floatStartX = pk.x;
      if (pk.floatStartY === undefined) pk.floatStartY = pk.y;
      const dur = pk.floatDuration || 240;
      const approachDur = dur * 0.75;
      if (!pk.magnetized) {
        pk.floatTimer = (pk.floatTimer || 0) + dt;
        const t = Math.min(1, pk.floatTimer / approachDur);
        pk.x = pk.floatStartX + (player.x - pk.floatStartX) * t;
        pk.y = pk.floatStartY;
        if (Math.abs(player.x - pk.x) <= 85 || t >= 1) {
          pk.magnetized = true;
          pk.magnetTimer = 0;
        }
      }
      if (pk.magnetized) {
        pk.magnetTimer = (pk.magnetTimer || 0) + dt;
        const mdx = player.x - pk.x;
        const mdy = player.y - pk.y;
        const dist = Math.hypot(mdx, mdy);
        const magnetSpeed = Math.min(18, 4.5 + pk.magnetTimer * 0.45);
        if (dist > 0.001) {
          const step = Math.min(dist, magnetSpeed * dt);
          pk.x += (mdx / dist) * step;
          pk.y += (mdy / dist) * step;
        }
      }
    } else {
      pk.x -= currentSpeed * dt;
    }
    const py = pk.y + Math.sin(pk.bob) * 5;

    const dx = player.x - pk.x;
    const dy = player.y - py;
    const grabR = saveData.rupeeMagnet ? 40 : 27;
    if (!pk.collected && dx * dx + dy * dy < grabR * grabR) {
      pk.collected = true;
      if (RUPEE_DEFS[pk.type]) {
        const def = RUPEE_DEFS[pk.type];
        rupees += def.val;
        sfxRupee(def.val >= 5);
        spawnParticles(pk.x, py, def.particle, def.val >= 20 ? 15 : 8);
        if (def.val >= 20) {
          floatingTexts.push({
            x: pk.x,
            y: py - 12,
            text: `+${def.val} RUPEES!`,
            life: 44,
            maxLife: 44
          });
        }
      } else if (pk.type === 'heart') {
        hearts = Math.min(maxHearts, hearts + 1);
        sfxHeart();
        spawnParticles(pk.x, py, '#ff5c7c', 12);
      } else if (pk.type === 'heart_container') {
        if (maxHearts < MAX_HEARTS_CAP) {
          maxHearts += 1;
          const lvlSave = getLevelSave(getBiome().id);
          lvlSave.maxHearts = Math.max(lvlSave.maxHearts || STARTING_HEARTS, maxHearts);
          saveData.maxHearts = Math.max(saveData.maxHearts || STARTING_HEARTS, lvlSave.maxHearts);
          persistSave();
        }
        hearts = maxHearts;
        sfxHeartContainer();
        spawnParticles(pk.x, py, '#ffd95e', 18);
        floatingTexts.push({
          x: pk.x,
          y: py - 14,
          text: startBiomeIdx === 0 ? '+1 HEART PIECE!' : '+1 HEART CONTAINER!',
          life: 58,
          maxLife: 58
        });
      }
      if (startBiomeIdx !== 0 && rupees >= nextHeartContainerAt) {
        pendingHeartContainer = true;
        nextHeartContainerAt = (Math.floor(rupees / 20) + 1) * 20;
      }
      pickups.splice(i, 1);
      continue;
    }

    if (pk.x < -30) {
      pickups.splice(i, 1);
    }
  }
}

// --- Offscreen Background Cache (eliminates per-frame scaling lag) ---
const bgCache = document.createElement('canvas');
const bgCacheCtx = bgCache.getContext('2d');
const prevBgCache = document.createElement('canvas');
const prevBgCacheCtx = prevBgCache.getContext('2d');
let cachedBiomeKey = '';
let lastBgId = '';
let bgFadeAlpha = 1;
let prevSideBiome = null;

const mcSkyCache = {};
function getMcBackdropLayer(stageId, horizon) {
  const key = `${stageId}_${horizon}`;
  if (mcSkyCache[key]) return mcSkyCache[key];
  const tileW = 360;
  const c = document.createElement('canvas');
  c.width = tileW;
  c.height = horizon;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  const P = 2; // 2px GBA pixel grid

  function px(x, y, w, h, col) {
    g.fillStyle = col;
    g.fillRect(Math.round(x / P) * P, Math.round(y / P) * P, Math.max(P, Math.round(w / P) * P), Math.max(P, Math.round(h / P) * P));
  }

  // Pixel-art sky / depth gradient in banded Minish Cap tones
  const bands = stageId === 'kokiri_village'
    ? ['#68b8e0', '#7ecae6', '#9cdba8', '#bce8b0', '#d6f2bd']
    : stageId === 'kokiri_lost_woods'
    ? ['#0d241c', '#123328', '#174536', '#1f5944', '#296e54']
    : stageId === 'kokiri_temple'
    ? ['#2b3136', '#333a40', '#3b434a', '#434c54', '#4b555e']
    : ['#23282d', '#2a3036', '#31383f', '#384048', '#3f4850'];

  const bandH = Math.ceil(horizon / bands.length);
  for (let i = 0; i < bands.length; i++) {
    g.fillStyle = bands[i];
    g.fillRect(0, i * bandH, tileW, bandH + 2);
  }

  if (stageId === 'kokiri_village') {
    // Minish Cap pixel clouds with warm cream highlights and soft teal-blue under-shading
    const clouds = [[28, 52, 64], [148, 86, 52], [260, 44, 72]];
    for (const [cx, cy, cw] of clouds) {
      px(cx + 8, cy - 10, cw - 16, 10, '#ffffff');
      px(cx, cy, cw, 12, '#f2fce8');
      px(cx + 4, cy + 10, cw - 8, 6, '#c4e6c9');
    }
    // Distant Minish Cap pixel forest canopy ridge (seamless across tileW=360)
    for (let tx = 0; tx < tileW; tx += 30) {
      const hBase = horizon - 58 - ((tx * 13) % 24);
      px(tx - 6, hBase + 8, 42, horizon - hBase, '#2d6e3a');
      px(tx, hBase, 30, 20, '#469649');
      px(tx + 4, hBase - 6, 22, 12, '#69bd55');
      px(tx + 8, hBase - 6, 12, 4, '#92db6b');
    }
  } else if (stageId === 'kokiri_lost_woods') {
    // Distant misty pixel-art giant tree trunks & dark mossy foliage
    for (let tx = 0; tx < tileW; tx += 60) {
      px(tx + 16, 18, 28, horizon - 18, '#102b21');
      px(tx + 20, 18, 10, horizon - 18, '#183d2f');
      px(tx, 24 + ((tx * 7) % 20), 58, 38, '#15382a');
      px(tx + 6, 20 + ((tx * 7) % 20), 44, 16, '#1f4f3c');
    }
    // Soft pixel mist band
    g.fillStyle = 'rgba(110, 215, 175, 0.14)';
    g.fillRect(0, horizon - 72, tileW, 72);
  } else if (stageId === 'kokiri_temple') {
    // Minish Cap / Adult Forest Temple: dry weathered grey stone bricks, timber beams, creeping vines & forest alcoves
    const bw = 45, bh = 32;
    for (let r = 0; r < Math.ceil(horizon / bh); r++) {
      const off = (r % 2) * 22;
      const y = r * bh;
      for (let c0 = -1; c0 < Math.ceil(tileW / bw) + 1; c0++) {
        const x = (c0 * bw + off);
        px(x, y, bw - 2, bh - 2, '#434b52');
        px(x, y, bw - 2, 2, '#5a646d');
        px(x, y, 2, bh - 2, '#4f5861');
        px(x, y + bh - 4, bw - 2, 2, '#2b3035');
        if ((r + c0) % 5 === 0) {
          px(x + 6, y + 6, 14, 6, '#3b7341'); // natural moss patch
          px(x + 8, y + 4, 8, 4, '#509452');
        } else if ((r * 3 + c0) % 7 === 0) {
          px(x + 12, y + 10, 12, 2, '#2b3035'); // weathered crack
          px(x + 22, y + 12, 2, 8, '#2b3035');
        }
      }
    }
    // Recessed wooded temple arches looking into quiet forest foliage (no neon glow)
    for (let ax = 30; ax < tileW; ax += 180) {
      px(ax, 76, 84, horizon - 76, '#363d43');
      px(ax + 6, 82, 72, 16, '#4f5861');
      px(ax + 16, 98, 52, 86, '#1c2b21'); // shaded forest opening
      px(ax + 20, 104, 44, 34, '#294a31'); // distant canopy leaves
      px(ax + 10, 76, 64, 6, '#478249'); // vine/moss ledge
    }
    // Warm wooden temple beams & hanging green vines
    for (let rx = 0; rx < tileW; rx += 120) {
      px(rx + 10, 38, 14, horizon - 38, '#4d3522');
      px(rx + 14, 38, 4, horizon - 38, '#694930');
      px(rx + 6, 108, 24, 10, '#3d291a');
      // Hanging vine strands
      px(rx + 48, 38, 4, 78, '#2f6b36');
      px(rx + 52, 56, 6, 8, '#4a944d');
      px(rx + 44, 84, 6, 8, '#4a944d');
      px(rx + 88, 38, 4, 54, '#2f6b36');
      px(rx + 86, 64, 6, 6, '#56a858');
    }
  } else {
    // Gohma's Wooded Temple Sanctum: grand weathered grey stone masonry, timber beams & creeping vines
    const bw = 45, bh = 36;
    for (let r = 0; r < Math.ceil(horizon / bh); r++) {
      const off = (r % 2) * 20;
      for (let c0 = -1; c0 < Math.ceil(tileW / bw) + 1; c0++) {
        const x = c0 * bw + off;
        const y = r * bh;
        px(x, y, bw - 2, bh - 2, '#343b42');
        px(x + 2, y + 2, bw - 8, 4, '#475059');
        px(x, y + bh - 4, bw - 2, 2, '#20252a');
        if ((r + c0) % 6 === 0) {
          px(x + 8, y + 8, 12, 6, '#36693c');
        }
      }
    }
    // Background grey stone columns, wooden rafters & creeping ivy
    for (let ax = 18; ax < tileW; ax += 120) {
      px(ax, 38, 34, horizon - 38, '#292f35');
      px(ax + 4, 38, 10, horizon - 38, '#3f474f');
      px(ax + 16, 86, 6, 24, '#1b1f23');
      px(ax - 8, 38, 50, 14, '#4b545e');
      px(ax + 24, 38, 8, 130, '#4d3522'); // temple timber
      px(ax + 4, 48, 4, 66, '#2f6b36'); // vine
      px(ax + 8, 72, 6, 8, '#4a944d');
    }
  }

  mcSkyCache[key] = c;
  return c;
}

function renderSingleSideBackdrop(biomeObj, horizon, alpha = 1) {
  const img = bgImages[biomeObj.id];
  ctx.save();
  if (alpha < 1) ctx.globalAlpha = alpha;
  ctx.imageSmoothingEnabled = false;
  if ((biomeObj.id === 'kokiri_temple' || biomeObj.id === 'kokiri_boss') && img && img.complete && img.naturalWidth > 0) {
    const drawH = LOGICAL_H - 12;
    const drawW = Math.round(drawH * (img.naturalWidth / img.naturalHeight));
    const off = ((Math.round(bgScroll * 0.3) % drawW) + drawW) % drawW;
    for (let x = -off; x < LOGICAL_W; x += drawW) {
      ctx.drawImage(img, Math.round(x), 0, drawW, drawH);
    }
  } else {
    const layer = getMcBackdropLayer(biomeObj.id, horizon);
    const w = layer.width;
    const off = ((Math.round(bgScroll * 0.35) % w) + w) % w;
    for (let x = -off; x < LOGICAL_W; x += w) {
      ctx.drawImage(layer, Math.round(x), 0);
    }
    drawMidgroundBlend(biomeObj, horizon);
  }
  ctx.restore();
}

function drawSideScrollerBackdrop(b, horizon) {
  ctx.fillStyle = (b.sky && b.sky[2]) ? b.sky[2] : '#4a7a5c';
  ctx.fillRect(0, horizon - 2, LOGICAL_W, GROUND_H + 2);
  if (lastBgId && lastBgId !== b.id) {
    prevSideBiome = KOKIRI_STAGES.find(s => s.id === lastBgId) || BIOMES.find(s => s.id === lastBgId) || null;
    bgFadeAlpha = 0;
  }
  lastBgId = b.id;

  if (bgFadeAlpha < 1 && prevSideBiome) {
    const easeAlpha = bgFadeAlpha * bgFadeAlpha * (3 - 2 * bgFadeAlpha);
    renderSingleSideBackdrop(prevSideBiome, horizon, 1);
    renderSingleSideBackdrop(b, horizon, easeAlpha);
  } else {
    renderSingleSideBackdrop(b, horizon, 1);
  }

  for (const f of fireflies) {
    const alpha = 0.45 + 0.55 * Math.sin(f.phase * 1.4);
    ctx.fillStyle = `${b.particleColor}${alpha.toFixed(2)})`;
    ctx.fillRect(Math.round(f.x), Math.round(f.y), Math.ceil(f.r), Math.ceil(f.r));
  }
}

function ensureBgCache(b, horizon) {
  const key = `${b.id}_${LOGICAL_W}_${horizon}`;
  const img = bgImages[b.id];
  if (!img || !img.complete || img.naturalWidth === 0) return false;
  if (cachedBiomeKey === key) return true;
  if (lastBgId && lastBgId !== b.id && bgCache.width > 0 && bgCache.height > 0) {
    prevBgCache.width = bgCache.width;
    prevBgCache.height = bgCache.height;
    prevBgCacheCtx.drawImage(bgCache, 0, 0);
    bgFadeAlpha = 0;
  }
  lastBgId = b.id;
  const isWidePano = img.naturalWidth > img.naturalHeight;
  if (isWidePano) {
    const drawH = horizon;
    const drawW = Math.max(LOGICAL_W, Math.round(horizon * (img.naturalWidth / img.naturalHeight)));
    bgCache.width = drawW;
    bgCache.height = drawH;
    bgCacheCtx.drawImage(img, 0, 0, drawW, drawH);
    bgCacheCtx.fillStyle = 'rgba(8, 14, 12, 0.12)';
    bgCacheCtx.fillRect(0, 0, drawW, drawH);
  } else {
    bgCache.width = LOGICAL_W;
    bgCache.height = horizon;
    const scaleFactor = Math.max(LOGICAL_W / img.naturalWidth, horizon / img.naturalHeight);
    const drawW = Math.ceil(img.naturalWidth * scaleFactor);
    const drawH = Math.ceil(img.naturalHeight * scaleFactor);
    const drawX = Math.round((LOGICAL_W - drawW) / 2);
    const drawY = Math.round((horizon - drawH) / 2);
    bgCacheCtx.drawImage(img, drawX, drawY, drawW, drawH);
    bgCacheCtx.fillStyle = 'rgba(8, 14, 12, 0.16)';
    bgCacheCtx.fillRect(0, 0, LOGICAL_W, horizon);
  }
  cachedBiomeKey = key;
  return true;
}
