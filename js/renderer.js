// --- Pixel-Art Drawing Helpers ---
function drawScrollingLayer(buf, scrollX, alpha = 1) {
  const w = buf.width;
  if (w <= 0) return;
  ctx.save();
  if (alpha < 1) ctx.globalAlpha = alpha;
  if (w > LOGICAL_W + 20) {
    // Seamless forward-wrapping wide panorama (zero mirror seams!)
    const off = ((scrollX % w) + w) % w;
    for (let x = -off; x < LOGICAL_W; x += w) {
      ctx.drawImage(buf, Math.round(x), 0);
    }
  } else {
    // Static indoor room / portrait backdrop
    ctx.drawImage(buf, 0, 0);
  }
  ctx.restore();
}

function drawMidgroundBlend(b, horizon) {
  const mid = bgScroll * 1.85;
  if (b.id === 'kokiri_village' || b.id === 'kokiri') {
    ctx.fillStyle = 'rgba(255, 242, 175, 0.06)';
    for (let i = 0; i < 3; i++) {
      const rx = ((i * 155 - (mid * 0.6)) % (LOGICAL_W + 180) + (LOGICAL_W + 180)) % (LOGICAL_W + 180) - 60;
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx + 48, 0);
      ctx.lineTo(rx - 76, horizon);
      ctx.lineTo(rx - 132, horizon);
      ctx.closePath();
      ctx.fill();
    }
  } else if (b.id === 'kokiri_temple' || b.id === 'kokiri_boss') {
    const isBoss = (b.id === 'kokiri_boss');
    ctx.fillStyle = isBoss ? 'rgba(245, 238, 200, 0.032)' : 'rgba(245, 240, 205, 0.042)';
    for (let i = 0; i < 3; i++) {
      const rx = ((i * 150 - (mid * 0.4)) % (LOGICAL_W + 180) + (LOGICAL_W + 180)) % (LOGICAL_W + 180) - 50;
      ctx.beginPath();
      ctx.moveTo(rx, 38);
      ctx.lineTo(rx + 36, 38);
      ctx.lineTo(rx - 74, horizon);
      ctx.lineTo(rx - 118, horizon);
      ctx.closePath();
      ctx.fill();
    }
  } else if (b.id === 'kokiri_lost_woods') {
    ctx.fillStyle = 'rgba(185, 250, 200, 0.07)';
    for (let i = 0; i < 3; i++) {
      const rx = ((i * 145 - (mid * 0.5)) % (LOGICAL_W + 180) + (LOGICAL_W + 180)) % (LOGICAL_W + 180) - 50;
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx + 40, 0);
      ctx.lineTo(rx - 82, horizon);
      ctx.lineTo(rx - 128, horizon);
      ctx.closePath();
      ctx.fill();
    }
    // Soft forest floor mist blending background into foreground ground
    const mist = ctx.createLinearGradient(0, horizon - 58, 0, horizon);
    mist.addColorStop(0, 'rgba(130, 225, 185, 0)');
    mist.addColorStop(1, 'rgba(130, 225, 185, 0.24)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, horizon - 58, LOGICAL_W, 58);
    // Drifting bioluminescent Lost Woods fireflies & wisps
    for (let i = 0; i < 14; i++) {
      const fx = ((i * 59 + frameCount * (0.28 + (i % 3) * 0.12) - mid * 0.35) % (LOGICAL_W + 40) + (LOGICAL_W + 40)) % (LOGICAL_W + 40) - 20;
      const fy = 48 + ((i * 83) % Math.max(80, horizon - 90)) + Math.sin(frameCount * 0.045 + i * 1.3) * 10;
      const pulse = 0.25 + 0.75 * Math.max(0, Math.sin(frameCount * 0.07 + i * 1.9));
      ctx.fillStyle = i % 3 === 0
        ? `rgba(255, 236, 130, ${(pulse * 0.55).toFixed(2)})`
        : `rgba(145, 255, 195, ${(pulse * 0.6).toFixed(2)})`;
      ctx.fillRect(Math.round(fx), Math.round(fy), 2, 2);
      if (pulse > 0.75) {
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 248, 195, 0.25)' : 'rgba(180, 255, 220, 0.24)';
        ctx.fillRect(Math.round(fx) - 1, Math.round(fy) - 1, 4, 4);
      }
    }
  }
}

function drawLostWoodsBackground() {
  const b = getBiome();
  const horizon = LOGICAL_H - GROUND_H;
  if (startBiomeIdx === 0) {
    drawSideScrollerBackdrop(b, horizon);
    return;
  }
  if (ensureBgCache(b, horizon)) {
    if (bgFadeAlpha < 1 && prevBgCache.width > 0) {
      drawScrollingLayer(prevBgCache, bgScroll * 0.45, 1);
      drawScrollingLayer(bgCache, bgScroll * 0.45, bgFadeAlpha);
    } else {
      drawScrollingLayer(bgCache, bgScroll * 0.45, 1);
    }
    drawMidgroundBlend(b, horizon);
    for (const f of fireflies) {
      const alpha = 0.45 + 0.55 * Math.sin(f.phase * 1.4);
      ctx.fillStyle = `${b.particleColor}${alpha.toFixed(2)})`;
      ctx.fillRect(Math.round(f.x), Math.round(f.y), Math.ceil(f.r), Math.ceil(f.r));
    }
    return;
  }
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, b.sky[0]);
  sky.addColorStop(0.55, b.sky[1]);
  sky.addColorStop(1, b.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, LOGICAL_W, horizon);

  if (b.id === 'kokiri') {
    ctx.save();
    ctx.fillStyle = 'rgba(232, 245, 178, 0.07)';
    for (let i = 0; i < 4; i++) {
      const rx = ((i * 130 - bgScroll * 0.3) % (LOGICAL_W + 160)) - 60;
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx + 46, 0);
      ctx.lineTo(rx - 70, horizon);
      ctx.lineTo(rx - 125, horizon);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    const ruinX = ((LOGICAL_W * 0.72 - bgScroll * 0.45) % (LOGICAL_W + 220)) - 40;
    const baseRuinY = horizon - 135;
    ctx.fillStyle = '#2e4c41';
    ctx.fillRect(ruinX - 48, baseRuinY + 30, 96, 105);
    ctx.fillRect(ruinX - 30, baseRuinY + 8, 60, 26);
    ctx.fillRect(ruinX - 18, baseRuinY - 12, 36, 22);
    ctx.fillStyle = '#1b312a';
    ctx.fillRect(ruinX - 12, baseRuinY + 46, 24, 48);
    ctx.fillRect(ruinX - 36, baseRuinY + 56, 14, 34);
    ctx.fillRect(ruinX + 22, baseRuinY + 56, 14, 34);
    ctx.fillStyle = '#477348';
    ctx.fillRect(ruinX - 48, baseRuinY + 28, 96, 5);
    ctx.fillRect(ruinX - 30, baseRuinY + 6, 60, 5);

    const wfX = ruinX - 10;
    ctx.fillStyle = '#7ec7c4';
    ctx.fillRect(wfX, baseRuinY + 94, 20, 42);
    ctx.fillStyle = '#c8f5ef';
    const wfOff = (frameCount * 2) % 14;
    for (let y = 0; y < 40; y += 14) {
      ctx.fillRect(wfX + 3, baseRuinY + 94 + ((y + wfOff) % 38), 4, 6);
      ctx.fillRect(wfX + 12, baseRuinY + 94 + ((y + wfOff + 7) % 38), 3, 5);
    }

    ctx.fillStyle = 'rgba(180, 220, 195, 0.14)';
    ctx.fillRect(0, horizon - 42, LOGICAL_W, 42);

    ctx.fillStyle = '#1b352a';
    for (let i = 0; i < 6; i++) {
      const tx = ((i * 95 - bgScroll * 0.7) % (LOGICAL_W + 95)) - 45;
      ctx.fillRect(tx, 54, 24, horizon - 54);
      ctx.beginPath();
      ctx.arc(tx + 12, 48 + (i % 2) * 16, 48, 0, Math.PI * 2);
      ctx.arc(tx - 16, 68 + (i % 2) * 14, 34, 0, Math.PI * 2);
      ctx.arc(tx + 40, 68 + (i % 2) * 14, 34, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (b.id === 'hyrule_field') {
    // Clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 140 - bgScroll * 0.35) % (LOGICAL_W + 140)) - 50;
      const cy = 75 + (i % 2) * 45;
      ctx.fillRect(cx, cy, 52, 16);
      ctx.fillRect(cx + 10, cy - 10, 30, 12);
    }
    // Distant rolling hills & castle silhouette
    ctx.fillStyle = '#4e914d';
    for (let i = 0; i < 4; i++) {
      const hx = ((i * 150 - bgScroll * 0.45) % (LOGICAL_W + 160)) - 60;
      ctx.beginPath();
      ctx.arc(hx + 60, horizon + 10, 82, Math.PI, 0);
      ctx.fill();
    }
    const rx = ((LOGICAL_W * 0.7 - bgScroll * 0.3) % (LOGICAL_W + 180)) - 40;
    ctx.fillStyle = '#6d8299';
    ctx.fillRect(rx - 22, horizon - 95, 44, 95);
    ctx.fillRect(rx - 8, horizon - 122, 16, 28);
    ctx.fillStyle = '#335c9c';
    ctx.fillRect(rx - 10, horizon - 134, 20, 12);
  } else if (b.id === 'kakariko') {
    // Distant Death Mountain shadow + Village cottages & windmill
    ctx.fillStyle = '#4f3557';
    ctx.beginPath();
    ctx.moveTo(-20, horizon);
    ctx.lineTo(100, horizon - 140);
    ctx.lineTo(230, horizon);
    ctx.fill();
    const vx = ((LOGICAL_W * 0.65 - bgScroll * 0.45) % (LOGICAL_W + 200)) - 50;
    // Windmill tower
    ctx.fillStyle = '#6e4e3a';
    ctx.fillRect(vx - 16, horizon - 110, 32, 110);
    ctx.fillStyle = '#b34b3b';
    ctx.fillRect(vx - 20, horizon - 124, 40, 16);
    // Cottage windows
    ctx.fillStyle = '#ffd56b';
    ctx.fillRect(vx - 6, horizon - 75, 12, 14);
    ctx.fillRect(vx + 36, horizon - 46, 10, 10);
    ctx.fillStyle = '#5c3f2e';
    ctx.fillRect(vx + 26, horizon - 62, 46, 62);
    ctx.fillStyle = '#ffd56b';
    ctx.fillRect(vx + 42, horizon - 42, 12, 12);
  } else if (b.id === 'death_mountain') {
    // Volcano silhouette + glowing crater
    const mx = ((LOGICAL_W * 0.55 - bgScroll * 0.25) % (LOGICAL_W + 240)) - 60;
    ctx.fillStyle = '#381512';
    ctx.beginPath();
    ctx.moveTo(mx - 120, horizon);
    ctx.lineTo(mx - 28, horizon - 190);
    ctx.lineTo(mx + 28, horizon - 190);
    ctx.lineTo(mx + 120, horizon);
    ctx.fill();
    // Glowing lava ring & smoke ring
    ctx.fillStyle = '#ff5e1a';
    ctx.fillRect(mx - 24, horizon - 192, 48, 8);
    ctx.strokeStyle = 'rgba(210, 160, 140, 0.28)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(mx, horizon - 216 - ((frameCount * 0.4) % 30), 34, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (b.id === 'zoras_domain') {
    // Cavern arches & glowing waterfall
    ctx.fillStyle = '#0d364d';
    for (let i = 0; i < 3; i++) {
      const ax = ((i * 165 - bgScroll * 0.4) % (LOGICAL_W + 170)) - 50;
      ctx.fillRect(ax, 30, 34, horizon - 30);
      ctx.fillStyle = '#6cf0ff';
      ctx.fillRect(ax + 12, 95, 10, 22);
      ctx.fillStyle = '#0d364d';
    }
    const zwx = ((LOGICAL_W * 0.7 - bgScroll * 0.5) % (LOGICAL_W + 180)) - 40;
    ctx.fillStyle = '#4ad0e8';
    ctx.fillRect(zwx, horizon - 165, 36, 165);
    ctx.fillStyle = '#baf9ff';
    const zoff = (frameCount * 2.5) % 18;
    for (let y = 0; y < 155; y += 18) {
      ctx.fillRect(zwx + 6, horizon - 165 + ((y + zoff) % 155), 5, 9);
      ctx.fillRect(zwx + 22, horizon - 165 + ((y + zoff + 9) % 155), 4, 8);
    }
  } else if (b.id === 'gerudo_valley') {
    // Desert mesas & sun
    ctx.fillStyle = '#ffd06b';
    ctx.beginPath();
    ctx.arc(LOGICAL_W * 0.78, 120, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#873d29';
    for (let i = 0; i < 3; i++) {
      const gx = ((i * 170 - bgScroll * 0.35) % (LOGICAL_W + 180)) - 60;
      ctx.fillRect(gx, horizon - 110, 96, 110);
      ctx.fillRect(gx + 16, horizon - 138, 64, 30);
    }
  } else if (b.id === 'hyrule_castle') {
    // Starry sky + Castle spires
    ctx.fillStyle = '#fff5b8';
    for (let i = 0; i < 18; i++) {
      const sx = (i * 53 + 17) % LOGICAL_W;
      const sy = (i * 37 + 29) % (horizon - 170);
      ctx.fillRect(sx, sy, 2, 2);
    }
    const cx = ((LOGICAL_W * 0.55 - bgScroll * 0.35) % (LOGICAL_W + 220)) - 50;
    ctx.fillStyle = '#252d4f';
    ctx.fillRect(cx - 56, horizon - 120, 112, 120);
    ctx.fillRect(cx - 34, horizon - 165, 68, 45);
    ctx.fillRect(cx - 12, horizon - 210, 24, 50);
    ctx.fillStyle = '#335c9c';
    ctx.fillRect(cx - 16, horizon - 226, 32, 18);
    ctx.fillStyle = '#ffd56b';
    ctx.fillRect(cx - 20, horizon - 140, 8, 12);
    ctx.fillRect(cx + 12, horizon - 140, 8, 12);
  }

  // Ambient particles (fireflies / embers / bubbles / stars)
  for (const f of fireflies) {
    const alpha = 0.45 + 0.55 * Math.sin(f.phase * 1.4);
    ctx.fillStyle = `${b.particleColor}${alpha.toFixed(2)})`;
    ctx.fillRect(Math.round(f.x), Math.round(f.y), Math.ceil(f.r), Math.ceil(f.r));
  }
}

function drawTreeObstacle(p) {
  const x = Math.round(p.x);
  if (!p.parts) {
    drawTrunkSegment(x, 0, p.w, p.topH, true, p.vineSeed);
    drawTrunkSegment(x, p.bottomY, p.w, LOGICAL_H - GROUND_H - p.bottomY, false, p.vineSeed + 7);
    return;
  }
  for (const pt of p.parts) {
    const px = x + pt.dx;
    if (pt.webFromY !== undefined && pt.y > pt.webFromY) {
      const wx = Math.round(px + pt.w / 2);
      ctx.fillStyle = '#7c95a8';
      ctx.fillRect(wx - 1, pt.webFromY, 3, Math.round(pt.y - pt.webFromY + 12));
      ctx.fillStyle = '#e4f0f7';
      ctx.fillRect(wx, pt.webFromY, 1, Math.round(pt.y - pt.webFromY + 12));
    }
    if (pt.sprite === 'default_top') {
      drawTrunkSegment(px, pt.y, pt.w, pt.h, true, p.vineSeed);
    } else if (pt.sprite === 'default_bot') {
      drawTrunkSegment(px, pt.y, pt.w, pt.h, false, p.vineSeed + 7);
    } else {
      let spriteKey = pt.sprite;
      if (pt.frames && pt.frames.length) {
        const fIdx = Math.floor((frameCount + (pt.animOffset || 0)) / (pt.animRate || 5)) % pt.frames.length;
        spriteKey = pt.frames[fIdx];
      }
      const img = spriteImages[spriteKey];
      if (img && img.complete && img.naturalWidth > 0) {
        if (pt.flipY) {
          ctx.save();
          ctx.translate(px + pt.w / 2, pt.y + pt.h / 2);
          ctx.scale(1, -1);
          ctx.drawImage(img, -pt.w / 2, -pt.h / 2, pt.w, pt.h);
          ctx.restore();
        } else {
          ctx.drawImage(img, px, pt.y, pt.w, pt.h);
        }
      } else {
        drawTrunkSegment(px, pt.y, pt.w, pt.h, pt.flipY, p.vineSeed);
      }
    }
  }
}

function drawTrunkSegment(x, y, w, h, isTop, seed) {
  if (h <= 0) return;
  const bId = getBiome().id;

  if (bId === 'zoras_domain') {
    // WATER OBSTACLE: Animated cascading waterfall / water geyser column
    ctx.fillStyle = 'rgba(28, 138, 176, 0.88)';
    ctx.fillRect(x + 3, y, w - 6, h);
    ctx.fillStyle = 'rgba(72, 198, 232, 0.78)';
    ctx.fillRect(x + 9, y, w - 18, h);
    // Animated falling/rising water streaks
    const dir = isTop ? 1 : -1;
    const off = (frameCount * 3 * dir) % 24;
    ctx.fillStyle = 'rgba(215, 252, 255, 0.72)';
    for (let sy = -24; sy < h + 24; sy += 24) {
      const ry = y + ((sy + off + 2400) % Math.max(1, h));
      const sh = Math.min(10, y + h - ry);
      if (sh > 0) {
        ctx.fillRect(x + 10, ry, 4, sh);
        ctx.fillRect(x + w - 18, (ry + 10) < y + h ? ry + 10 : y, 3, Math.min(8, sh));
      }
    }
    // Frothy foam cap at gap edge
    const foamY = isTop ? y + h - 12 : y;
    ctx.fillStyle = '#d4fbff';
    ctx.fillRect(x, foamY, w, 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 4, foamY + 2, w - 8, 5);
    ctx.strokeStyle = '#0e4966';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 3, y, w - 6, h);
    return;
  }

  if (bId === 'kakariko') {
    // HOUSE OBSTACLE: Timber-framed cottage / village tower with shingled roof & glowing windows
    ctx.fillStyle = '#d9c6a5';
    ctx.fillRect(x + 4, y, w - 8, h);
    // Timber beams
    ctx.fillStyle = '#5c3b20';
    ctx.fillRect(x + 3, y, 6, h);
    ctx.fillRect(x + w - 9, y, 6, h);
    for (let by = y + 26; by < y + h - 18; by += 36) {
      ctx.fillRect(x + 4, by, w - 8, 5);
    }
    // Glowing warm windows
    for (let wy = y + 36; wy < y + h - 26; wy += 36) {
      ctx.fillStyle = '#3b2412';
      ctx.fillRect(x + 18, wy, 22, 16);
      ctx.fillStyle = '#ffd56b';
      ctx.fillRect(x + 20, wy + 2, 18, 12);
      ctx.fillStyle = '#5c3b20';
      ctx.fillRect(x + 28, wy + 2, 2, 12);
    }
    // Terracotta / shingled roof lip at gap edge
    const roofY = isTop ? y + h - 22 : y;
    ctx.fillStyle = '#9e3b2b';
    ctx.fillRect(x - 2, roofY, w + 4, 22);
    ctx.fillStyle = '#c9533c';
    ctx.fillRect(x, roofY + 3, w, 7);
    ctx.strokeStyle = '#241209';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 2, roofY, w + 4, 22);
    return;
  }

  if (bId === 'death_mountain' || bId === 'gerudo_valley' || bId === 'hyrule_castle') {
    // STONE OBSTACLES: Basalt magma rock (Death Mtn), Sandstone masonry (Gerudo), Ganon-corrupted Castle tower (Castle)
    let base = '#2e2636', hi = '#4a3d57', sh = '#18121d', trim = '#9e1c40', accent = '#ff477e';
    if (bId === 'death_mountain') {
      base = '#382220'; hi = '#59332e'; sh = '#1f1110'; trim = '#d94814'; accent = '#ff8a2b';
    } else if (bId === 'gerudo_valley') {
      base = '#b87c44'; hi = '#db9e60'; sh = '#7d4d23'; trim = '#a62639'; accent = '#e8586c';
    }
    ctx.fillStyle = base;
    ctx.fillRect(x + 3, y, w - 6, h);
    ctx.fillStyle = hi;
    ctx.fillRect(x + 6, y, 10, h);
    ctx.fillStyle = sh;
    ctx.fillRect(x + w - 13, y, 10, h);
    // Stone brick mortar lines / magma cracks
    ctx.fillStyle = bId === 'death_mountain' ? '#ff6a1f' : sh;
    for (let sy = y + 18; sy < y + h - 18; sy += 22) {
      ctx.fillRect(x + 5, sy, w - 10, bId === 'death_mountain' ? 2 : 3);
    }
    // Crenellated stone cap at gap edge
    const capY = isTop ? y + h - 20 : y;
    ctx.fillStyle = base;
    ctx.fillRect(x - 1, capY, w + 2, 20);
    ctx.fillStyle = trim;
    ctx.fillRect(x - 1, isTop ? capY + 13 : capY, w + 2, 7);
    ctx.fillStyle = accent;
    ctx.fillRect(x + 3, isTop ? capY + 13 : capY, w - 6, 3);
    ctx.strokeStyle = '#14100d';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 3, y, w - 6, h);
    ctx.strokeRect(x - 1, capY, w + 2, 20);
    return;
  }

  if (bId === 'kokiri_temple' || bId === 'kokiri_boss') {
    // GREAT DEKU TREE INTERIOR & BOSS CHAMBER OBSTACLES
    const isBoss = bId === 'kokiri_boss';
    const base = isBoss ? '#2e161d' : '#3d281a';
    const hi = isBoss ? '#4d222e' : '#5c3d28';
    const sh = isBoss ? '#1a0b10' : '#21150d';
    const accent = isBoss ? '#ff477e' : '#4ec9ff';
    ctx.fillStyle = base;
    ctx.fillRect(x + 3, y, w - 6, h);
    ctx.fillStyle = hi;
    ctx.fillRect(x + 6, y, 10, h);
    ctx.fillStyle = sh;
    ctx.fillRect(x + w - 13, y, 10, h);
    ctx.fillStyle = sh;
    for (let sy = y + 20; sy < y + h - 20; sy += 26) {
      ctx.fillRect(x + 5, sy, w - 10, 3);
    }
    const capY = isTop ? y + h - 20 : y;
    ctx.fillStyle = base;
    ctx.fillRect(x - 1, capY, w + 2, 20);
    ctx.fillStyle = accent;
    ctx.fillRect(x + 2, isTop ? capY + 14 : capY + 2, w - 4, 4);
    ctx.strokeStyle = '#120a08';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 3, y, w - 6, h);
    ctx.strokeRect(x - 1, capY, w + 2, 20);
    return;
  }

  // WOOD OBSTACLES (Kokiri Forest & Hyrule Field): Gnarled tree trunks / stacked timber posts
  const isField = bId === 'hyrule_field';
  const mainCol = isField ? '#7a5230' : '#4e331f';
  const hiCol = isField ? '#9e6b3f' : '#6c472c';
  const shCol = isField ? '#4f331b' : '#332012';
  const capCol = isField ? '#52a638' : '#4c8c38';
  const capHi = isField ? '#82d959' : '#73bd4a';

  ctx.fillStyle = mainCol;
  ctx.fillRect(x + 4, y, w - 8, h);
  ctx.fillStyle = hiCol;
  ctx.fillRect(x + 8, y, 10, h);
  ctx.fillStyle = shCol;
  ctx.fillRect(x + w - 12, y, 8, h);
  // Wood grain / iron bands
  ctx.fillStyle = isField ? '#3b424d' : shCol;
  for (let wy = y + 20; wy < y + h - 20; wy += 32) {
    ctx.fillRect(x + 4, wy, w - 8, isField ? 4 : 2);
  }
  ctx.fillStyle = '#14100d';
  ctx.fillRect(x + 2, y, 3, h);
  ctx.fillRect(x + w - 5, y, 3, h);

  const lipY = isTop ? y + h - 18 : y;
  ctx.fillStyle = mainCol;
  ctx.fillRect(x, lipY, w, 18);
  ctx.fillStyle = hiCol;
  ctx.fillRect(x + 4, lipY + 2, w - 14, 6);
  ctx.fillStyle = '#14100d';
  ctx.strokeRect(x + 0.5, lipY + 0.5, w - 1, 17);

  ctx.fillStyle = capCol;
  ctx.fillRect(x - 1, isTop ? lipY + 12 : lipY - 2, w + 2, 7);
  ctx.fillStyle = capHi;
  ctx.fillRect(x + 3, isTop ? lipY + 12 : lipY - 2, w - 8, 3);

  if (isTop && !isField) {
    const v1 = 10 + Math.floor((Math.sin(seed) + 1) * 9);
    const v2 = 8 + Math.floor((Math.cos(seed) + 1) * 7);
    ctx.fillStyle = capCol;
    ctx.fillRect(x + 10, y + h, 4, v1);
    ctx.fillRect(x + w - 15, y + h, 4, v2);
    ctx.fillStyle = capHi;
    ctx.fillRect(x + 10, y + h + v1 - 4, 4, 4);
  }
}

function drawCeiling() {
  const b = getBiome();
  if (b.id !== 'kokiri_temple' && b.id !== 'kokiri_boss') return;
  const ceilH = 38;
  const gSpr = (b.id === 'kokiri_boss') ? spriteImages.ceiling_boss : spriteImages.ceiling_temple;
  if (gSpr && gSpr.complete && gSpr.naturalWidth > 0) {
    const tileW = 140;
    const off = Math.round(fgScroll) % tileW;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    for (let gx = -off; gx < LOGICAL_W + tileW; gx += tileW) {
      ctx.drawImage(gSpr, gx, 0, tileW, ceilH);
    }
    ctx.restore();
  } else {
    ctx.fillStyle = '#261810';
    ctx.fillRect(0, 0, LOGICAL_W, ceilH);
    ctx.fillStyle = '#14100d';
    ctx.fillRect(0, ceilH - 2, LOGICAL_W, 2);
  }
}

function drawPixelSparkle(x, y, phase, colorCore, colorOuter, maxArm = 3) {
  const pulse = Math.sin(frameCount * 0.11 + phase);
  if (pulse < -0.15) return;
  const px = Math.round(x);
  const py = Math.round(y);
  const arm = pulse > 0.68 ? maxArm : (pulse > 0.2 ? Math.max(1, maxArm - 1) : 0);
  if (arm === 0) {
    ctx.fillStyle = colorOuter;
    ctx.fillRect(px, py, 2, 2);
    return;
  }
  ctx.fillStyle = colorOuter;
  ctx.fillRect(px - arm, py, arm * 2 + 1, 1);
  ctx.fillRect(px, py - arm, 1, arm * 2 + 1);
  ctx.fillStyle = colorCore;
  ctx.fillRect(px, py, 1, 1);
}

function drawMiniFairy(x, y, phase, wingColor = '#d8fff4', coreColor = '#a8ff9e') {
  const fx = Math.round(x);
  const fy = Math.round(y);
  const flap = Math.sin(frameCount * 0.45 + phase) > 0 ? 1 : 0;
  ctx.fillStyle = 'rgba(170, 255, 210, 0.24)';
  ctx.fillRect(fx - 3, fy - 3, 7, 7);
  ctx.fillStyle = wingColor;
  ctx.fillRect(fx - 3, fy - 1 - flap, 2, 2);
  ctx.fillRect(fx + 2, fy - 1 - flap, 2, 2);
  ctx.fillStyle = coreColor;
  ctx.fillRect(fx - 1, fy - 1, 3, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(fx, fy, 1, 1);
}

function getBridgeSurfaceY(br, dxCenter) {
  if (!br) return 0;
  if (br.style === 'kf_wood' || br.style === 'lw_brick') {
    const sprKey = br.style === 'lw_brick' ? 'bridge_lw_brick' : 'bridge_kf_wood';
    const bImg = spriteImages[sprKey];
    const aspect = (bImg && bImg.naturalWidth > 0) ? (bImg.naturalHeight / bImg.naturalWidth) : (55 / 168);
    const dh = Math.round(br.w * aspect);
    const bridgeTopY = Math.round(br.y) - Math.round(dh * 0.50);
    const t = Math.max(0.14, Math.min(0.86, (dxCenter - br.dx) / br.w));
    const u = (t - 0.14) / 0.72;
    const archFrac = 0.255 - 0.200 * Math.sin(u * Math.PI);
    return Math.round(bridgeTopY + dh * archFrac) + 2;
  }
  return Math.round(br.y) + 1;
}

function drawStalfos(x, y, offset, facingLeft, isPaused, state = 'patrol', stateTimer = 0) {
  const sx = Math.round(x);
  const sy = Math.round(y);
  const dir = facingLeft ? 'left' : 'right';
  let sprKey;
  if (state === 'prep') {
    const sIdx = stateTimer > 18 ? 0 : stateTimer > 9 ? 1 : 2;
    sprKey = `stalfos_shoot_${dir}_${sIdx}`;
  } else if (state === 'fire' || state === 'recoil') {
    sprKey = `stalfos_shoot_${dir}_3`;
  } else {
    const fIdx = isPaused ? 0 : Math.floor((frameCount + offset) / 6) % 8;
    sprKey = `stalfos_${dir}_${fIdx}`;
  }
  const spr = spriteImages[sprKey];
  if (spr && spr.complete && spr.naturalWidth > 0) {
    const sw = spr.naturalWidth;
    const sh = spr.naturalHeight;
    ctx.fillStyle = 'rgba(8, 20, 12, 0.34)';
    ctx.fillRect(sx + 4, sy - 4, sw - 8, 4);
    ctx.drawImage(spr, sx, sy - sh, sw, sh);
  }
}

function ensureChunkTerrain(ch) {
  if (ch.terrainCanvas) return ch.terrainCanvas;
  const isTemple = (ch.stageId === 'kokiri_temple' || ch.stageId === 'kokiri_boss');
  const gSpr = (ch.stageId === 'kokiri_boss') ? spriteImages.ground_boss : (ch.stageId === 'kokiri_temple') ? spriteImages.ground_temple : (ch.stageId === 'kokiri_lost_woods' && spriteImages.ground_lost_woods) ? spriteImages.ground_lost_woods : spriteImages.ground_forest;
  if (!gSpr || !gSpr.complete || gSpr.naturalWidth === 0) return null;

  const c = document.createElement('canvas');
  c.width = ch.w + 2;
  c.height = LOGICAL_H;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;

  // 1. Build smooth continuous terrain polygon
  g.save();
  const bossBumpPad = (ch.stageId === 'kokiri_boss') ? 8 : 0;
  g.beginPath();
  g.moveTo(0, ch.surfaceY[0] - bossBumpPad);
  for (let x = 2; x <= ch.w; x += 2) {
    g.lineTo(x, ch.surfaceY[x] - bossBumpPad);
  }
  g.lineTo(ch.w, ch.surfaceY[ch.w] - bossBumpPad);
  g.lineTo(ch.w, LOGICAL_H);
  g.lineTo(0, LOGICAL_H);
  g.closePath();
  g.clip();

  // 2. Sample ONLY the pure dirt/stone texture (no grass, no shadow!) from ground_forest (y=38..66) / ground_temple (y=22..54)
  const srcY = isTemple ? 22 : 38;
  const srcH = isTemple ? 32 : 28;
  const tileH = srcH;
  let minY = LOGICAL_H;
  for (let x = 0; x <= ch.w; x++) if (ch.surfaceY[x] < minY) minY = ch.surfaceY[x];
  const startFillY = Math.floor(minY) + 50;
  let rowIdx = 0;
  for (let dy = startFillY; dy < LOGICAL_H; dy += tileH) {
    for (let dx = 0; dx < ch.w + 140; dx += 140) {
      if (rowIdx % 2 === 1) {
        g.save();
        g.translate(dx, dy + tileH);
        g.scale(1, -1);
        g.drawImage(gSpr, 0, srcY, gSpr.naturalWidth, srcH, 0, 0, 140, tileH);
        g.restore();
      } else {
        g.drawImage(gSpr, 0, srcY, gSpr.naturalWidth, srcH, dx, dy, 140, tileH);
      }
    }
    rowIdx++;
  }

  // 3. Draw the actual Minish Cap ground_forest / ground_temple tile ONCE along the smooth contour (column-by-column in 2px slices so it hugs slopes with ZERO jitter!)
  const tileW = 140;
  const sliceW = 2;
  for (let x = 0; x < ch.w; x += sliceW) {
    const sy = Math.round(ch.surfaceY[x]);
    const srcX = Math.floor(((x % tileW) / tileW) * gSpr.naturalWidth);
    const srcW = Math.max(1, Math.floor((sliceW / tileW) * gSpr.naturalWidth));
    g.drawImage(gSpr, srcX, 0, srcW, gSpr.naturalHeight, x, sy - bossBumpPad, sliceW, 68 + bossBumpPad);
  }
  g.restore();

  // 4. Crisp 2px dark Minish Cap contour outline along the top of the hill (skip for bumpy boss floor & water pools)
  if (ch.stageId !== 'kokiri_boss') {
    g.fillStyle = '#14100d';
    for (let x = 0; x <= ch.w; x += 2) {
      if ((ch.water && x >= ch.water.dx - 12 && x <= ch.water.dx + ch.water.w + 12) || (ch.gapStart != null && x >= ch.gapStart - 4 && x <= ch.gapEnd + 4)) continue;
      g.fillRect(x, Math.round(ch.surfaceY[x]) - 1, 2, 2);
    }
  }

  ch.terrainCanvas = c;
  return c;
}

function drawMapChunks() {
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  for (const ch of mapChunks) {
    const x0 = Math.round(ch.x);
    const isTemple = (ch.stageId === 'kokiri_temple' || ch.stageId === 'kokiri_boss');

    // 1. Anchored Stone Ruin Arches only
    if (ch.overhang && ch.overhang.style === 'ruin_arch') {
      const oh = ch.overhang;
      const ox = x0 + oh.dx;
      ctx.fillStyle = '#14241c';
      ctx.fillRect(ox, 0, oh.w, oh.bottomY);
      ctx.fillStyle = '#2d4a3c';
      ctx.fillRect(ox + 2, 0, oh.w - 4, oh.bottomY - 4);
      for (let bx = 6; bx < oh.w - 16; bx += 28) {
        ctx.fillStyle = '#436b57';
        ctx.fillRect(ox + bx, oh.bottomY - 22, 24, 16);
        ctx.fillStyle = '#609177';
        ctx.fillRect(ox + bx, oh.bottomY - 22, 24, 4);
      }
    }

    // 2. Water / Mist Pools (drawn behind the smoothed terrain banks)
    if (ch.water) {
      const wt = ch.water;
      const wx = Math.round(x0 + wt.dx);
      const wy = Math.round(wt.y);
      const ww = Math.round(wt.w);
      const wh = LOGICAL_H - wy;
      // Lightly animated vector water (clean vibrant blue/teal, zero dark bars)
      const bob = Math.round(Math.sin(frameCount * 0.055));
      ctx.fillStyle = wt.isMist ? '#1e7366' : '#1e669c';
      ctx.fillRect(wx, wy, ww, wh);
      ctx.fillStyle = wt.isMist ? '#2ca18f' : '#288ec2';
      ctx.fillRect(wx, wy, ww, 8);
      ctx.fillStyle = wt.isMist ? '#6ef0db' : '#6be0f7';
      ctx.fillRect(wx, wy, ww, 2);
      // Gentle scrolling 2px pixel wave crests along top edge
      const waveOff = Math.floor(frameCount * 0.18) % 16;
      for (let sx = -16 + waveOff; sx < ww - 6; sx += 16) {
        if (sx >= 2) {
          ctx.fillStyle = wt.isMist ? '#96ffee' : '#9cf5ff';
          ctx.fillRect(wx + sx, wy - 1 + (bob > 0 ? 0 : 1), 6, 2);
        }
      }
      // Animated surface dashes (2 staggered rows with gentle bob)
      const flow1 = Math.floor(frameCount * 0.22) % 24;
      const flow2 = Math.floor(frameCount * 0.14) % 32;
      ctx.fillStyle = wt.isMist ? '#b2ffef' : '#a6f6ff';
      for (let sx = -24 + flow1; sx < ww - 4; sx += 24) {
        const dy = Math.round(Math.sin(frameCount * 0.065 + sx * 0.12));
        if (sx >= 2) ctx.fillRect(wx + sx, wy + 4 + dy, 6, 2);
      }
      ctx.fillStyle = wt.isMist ? '#6ef0db' : '#6be0f7';
      for (let sx = -32 + flow2; sx < ww - 4; sx += 32) {
        const dy = Math.round(Math.cos(frameCount * 0.055 + sx * 0.1));
        if (sx >= 4) ctx.fillRect(wx + sx, wy + 9 + dy, 8, 2);
      }
      // Soft underwater shimmer & occasional 2px surface glint
      ctx.fillStyle = wt.isMist ? '#258a7a' : '#257ab5';
      for (let sx = -36 + ((flow2 * 2) % 36); sx < ww - 8; sx += 36) {
        if (sx >= 4 && wy + 18 < LOGICAL_H) ctx.fillRect(wx + sx, wy + 18, 10, 2);
      }
      for (let gi = 0; gi < 3; gi++) {
        const gx = 10 + ((gi * 47 + Math.floor(frameCount * 0.12)) % Math.max(12, ww - 16));
        if (Math.sin(frameCount * 0.11 + gi * 2.3) > 0.65) {
          ctx.fillStyle = wt.isMist ? '#dcfff8' : '#e0fdff';
          ctx.fillRect(wx + gx, wy + 2, 2, 2);
        }
      }
    }

    // 3. Pre-baked Smooth Rolling Hill Terrain (ZERO jitter, authentic Minish Cap floor!)
    const tc = ensureChunkTerrain(ch);
    if (tc) {
      ctx.drawImage(tc, x0, 0);
    }

    // 4. Pixel & Vector Bridges
    if (ch.bridge) {
      const br = ch.bridge;
      const bx = x0 + br.dx;
      if (br.style === 'kf_wood' || br.style === 'lw_brick') {
        const sprKey = br.style === 'lw_brick' ? 'bridge_lw_brick' : 'bridge_kf_wood';
        const bImg = spriteImages[sprKey];
        if (bImg && bImg.complete && bImg.naturalWidth > 0) {
          const dh = Math.round(br.w * (bImg.naturalHeight / bImg.naturalWidth));
          const deckOffset = Math.round(dh * 0.50);
          ctx.drawImage(bImg, Math.round(bx), Math.round(br.y) - deckOffset, Math.round(br.w), dh);
        }
      } else if (br.style === 'stone') {
        ctx.fillStyle = '#0f1f18'; ctx.fillRect(bx, br.y - 2, br.w, 16);
        ctx.fillStyle = '#3d6e57'; ctx.fillRect(bx + 2, br.y, br.w - 4, 12);
        ctx.fillStyle = '#6ab38e'; ctx.fillRect(bx + 2, br.y, br.w - 4, 4);
      } else {
        ctx.fillStyle = '#2e180b'; ctx.fillRect(bx, br.y - 18, 6, 30);
        ctx.fillStyle = '#7a4928'; ctx.fillRect(bx + 2, br.y - 16, 2, 26);
        ctx.fillStyle = '#2e180b'; ctx.fillRect(bx + br.w - 6, br.y - 18, 6, 30);
        ctx.fillStyle = '#7a4928'; ctx.fillRect(bx + br.w - 4, br.y - 16, 2, 26);
        ctx.fillStyle = '#c48d54'; ctx.fillRect(bx + 4, br.y - 12, br.w - 8, 2);
        for (let px0 = 0; px0 < br.w; px0 += 12) {
          ctx.fillStyle = '#2e180b'; ctx.fillRect(bx + px0, br.y - 2, 12, 10);
          ctx.fillStyle = '#965e36'; ctx.fillRect(bx + px0 + 2, br.y, 8, 6);
          ctx.fillStyle = '#bf804d'; ctx.fillRect(bx + px0 + 2, br.y, 8, 2);
        }
      }
    }

    // 4b. Bridge-walking Stalfos (drawn ON TOP of bridges, BEFORE foreground branches/props)
    if (ch.npcs && ch.npcs.length) {
      for (const np of ch.npcs) {
        if (np.who !== 'stalfos') continue;
        let stalfosY = np.y + 11;
        if (ch.bridge) {
          stalfosY = getBridgeSurfaceY(ch.bridge, np.dx + 15);
        }
        drawStalfos(x0 + np.dx, stalfosY, np.offset || 0, !!np.flipX, (np.pauseTimer || 0) > 0, np.state || 'patrol', np.stateTimer || 0);
      }
    }

    // 5. High-Res Minish Cap Props & Grounded Decor (seated 4px into the flat crest!)
    for (const d of ch.decor) {
      const dx = x0 + d.dx;
      const dy = d.type === 'gossip_stone' ? d.y + 12 : d.y + 4;
      const propMap = {
        signpost: { key: 'prop_signpost', h: 46 },
        lantern:  { key: 'prop_lantern',  h: 58 },
        flowers:  { key: 'prop_flowers',  h: 28 },
        mushrooms:{ key: 'prop_mushrooms',h: 34 },
        fence:    { key: 'prop_fence',    h: 32 },
        shrine:   { key: 'prop_shrine',   h: 52 },
        gossip_stone: { key: 'prop_gossip_stone', h: 46 }
      };
      const pm = propMap[d.type];
      if (pm && spriteImages[pm.key] && spriteImages[pm.key].complete && spriteImages[pm.key].naturalWidth > 0) {
        const pImg = spriteImages[pm.key];
        const pw = Math.round(pm.h * (pImg.naturalWidth / pImg.naturalHeight));
        if (d.type === 'lantern' && d.flipX) {
          ctx.save();
          ctx.translate(dx + pw, dy - pm.h);
          ctx.scale(-1, 1);
          ctx.drawImage(pImg, 0, 0, pw, pm.h);
          ctx.restore();
        } else {
          ctx.drawImage(pImg, dx, dy - pm.h, pw, pm.h);
        }
        if (d.type === 'lantern') {
          const flick = 0.24 + 0.08 * Math.sin(frameCount * 0.25 + dx * 0.1);
          const lx = dx + pw * (d.flipX ? 0.688 : 0.312);
          const ly = dy - pm.h * 0.49;
          const lGrad = ctx.createRadialGradient(lx, ly, 1, lx, ly, 14);
          lGrad.addColorStop(0, `rgba(255, 230, 140, ${(flick * 1.25).toFixed(2)})`);
          lGrad.addColorStop(0.55, `rgba(255, 195, 80, ${flick.toFixed(2)})`);
          lGrad.addColorStop(1, 'rgba(255, 180, 60, 0)');
          ctx.fillStyle = lGrad;
          ctx.beginPath();
          ctx.arc(lx, ly, 14, 0, Math.PI * 2);
          ctx.fill();
          drawPixelSparkle(lx + Math.sin(frameCount * 0.08 + dx) * 4, ly - 5 - ((frameCount * 0.35 + dx) % 10), dx, '#fff6c2', '#ffb84d', 1);
        } else if (d.type === 'gossip_stone') {
          const aura = 0.18 + 0.1 * Math.sin(frameCount * 0.09 + dx);
          ctx.fillStyle = `rgba(110, 245, 220, ${aura.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(dx + pw * 0.5, dy - pm.h * 0.5, 16, 0, Math.PI * 2);
          ctx.fill();
          drawPixelSparkle(dx + pw * 0.5 + Math.cos(frameCount * 0.06) * 14, dy - pm.h * 0.55 + Math.sin(frameCount * 0.08) * 8, dx, '#ffffff', '#7effea', 3);
          drawPixelSparkle(dx + pw * 0.5 - Math.cos(frameCount * 0.06) * 13, dy - pm.h * 0.4 + Math.cos(frameCount * 0.07) * 7, dx + 2.2, '#fff5b8', '#70ffd2', 2);
        } else if (d.type === 'shrine') {
          drawPixelSparkle(dx + pw * 0.3, dy - pm.h * 0.65 - ((frameCount * 0.2 + dx) % 12), dx, '#ffffff', '#ffe57f', 2);
          drawPixelSparkle(dx + pw * 0.72, dy - pm.h * 0.45 - ((frameCount * 0.25 + dx + 5) % 14), dx + 1.8, '#e0fff0', '#80ffaa', 2);
        } else if (d.type === 'mushrooms') {
          const spY = dy - pm.h * 0.6 - ((frameCount * 0.22 + dx) % 14);
          const spX = dx + pw * 0.5 + Math.sin(frameCount * 0.07 + dx) * 6;
          drawPixelSparkle(spX, spY, dx * 0.1, '#e8fff8', '#7fffe0', 2);
        }
        if (d.type === 'signpost' && d.label) {
          ctx.save();
          ctx.fillStyle = '#3b1e0a';
          ctx.font = 'bold 6px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(d.label, dx + pw * 0.5, dy - pm.h * 0.62, pw - 8);
          ctx.restore();
        }
      } else if (d.type === 'npc') {
        const f = (Math.floor((frameCount + (d.offset || 0)) / 18) % 2) + 1;
        const nKey = `npc_${d.who}_${f}`;
        const nImg = spriteImages[nKey];
        if (nImg && nImg.complete && nImg.naturalWidth > 0) {
          const nh = 38;
          const nw = Math.round(nh * (nImg.naturalWidth / nImg.naturalHeight));
          const hopY = f === 2 ? -3 : 0;
          ctx.fillStyle = 'rgba(10, 24, 14, 0.25)';
          ctx.fillRect(dx + 4, dy - 6, nw - 8, 4);
          ctx.drawImage(nImg, dx, dy - nh + hopY, nw, nh);
          // Fluttering Kokiri fairy hovering beside the villager
          const fx = dx + nw - 2 + Math.sin((frameCount + (d.offset || 0)) * 0.1) * 5;
          const fy = dy - nh - 5 + Math.cos((frameCount + (d.offset || 0)) * 0.13) * 4;
          drawMiniFairy(fx, fy, d.offset || 0, '#e8fff6', d.who === 'saria' ? '#9effa8' : '#ffe878');
        }
      } else if (d.type === 'owl_statue') {
        const oKey = d.activated ? 'owl_statue_open' : 'owl_statue_closed';
        const oImg = spriteImages[oKey];
        if (oImg && oImg.complete && oImg.naturalWidth > 0) {
          const oh = d.activated ? 46 : 42;
          const ow = Math.round(oh * (oImg.naturalWidth / oImg.naturalHeight));
          const ox = Math.round(dx - (ow - 35) * 0.5);
          if (d.activated) {
            const aura = 0.24 + 0.1 * Math.sin(frameCount * 0.1 + dx);
            const oGrad = ctx.createRadialGradient(ox + ow * 0.5, dy - oh * 0.55, 2, ox + ow * 0.5, dy - oh * 0.55, 28);
            oGrad.addColorStop(0, `rgba(255, 238, 130, ${aura.toFixed(2)})`);
            oGrad.addColorStop(1, 'rgba(255, 210, 80, 0)');
            ctx.fillStyle = oGrad;
            ctx.beginPath();
            ctx.arc(ox + ow * 0.5, dy - oh * 0.55, 28, 0, Math.PI * 2);
            ctx.fill();
            drawPixelSparkle(ox + ow * 0.2, dy - oh * 0.8 + Math.sin(frameCount * 0.08) * 4, dx, '#ffffff', '#ffe57f', 2);
            drawPixelSparkle(ox + ow * 0.8, dy - oh * 0.7 + Math.cos(frameCount * 0.09) * 4, dx + 1.5, '#ffffff', '#9effcb', 2);
          }
          ctx.drawImage(oImg, ox, dy - oh + 3, ow, oh);
        }
      } else if (d.type === 'stone_pillar') {
        const pw = d.w || 34;
        const ph = d.h || 40;
        const px = Math.round(dx);
        const topY = Math.round(dy - ph);
        // Simple pixel stone pillar
        ctx.fillStyle = '#1b1d20';
        ctx.fillRect(px - 1, topY + 6, pw + 2, ph - 8);
        ctx.fillStyle = '#687076';
        ctx.fillRect(px, topY + 7, pw, ph - 10);
        ctx.fillStyle = '#848e96';
        ctx.fillRect(px + 2, topY + 7, 6, ph - 10);
        ctx.fillStyle = '#4c5358';
        ctx.fillRect(px + pw - 6, topY + 7, 6, ph - 10);
        // Simple top stone cap & base
        ctx.fillStyle = '#1b1d20';
        ctx.fillRect(px - 3, topY, pw + 6, 7);
        ctx.fillStyle = '#848e96';
        ctx.fillRect(px - 2, topY + 1, pw + 4, 5);
        ctx.fillStyle = '#1b1d20';
        ctx.fillRect(px - 3, dy - 5, pw + 6, 7);
        ctx.fillStyle = '#586066';
        ctx.fillRect(px - 2, dy - 4, pw + 4, 5);
        // Mossy green pixels matching Lost Woods
        ctx.fillStyle = '#2e6e4e';
        ctx.fillRect(px - 2, topY + 1, 8, 3);
        ctx.fillRect(px + pw - 8, topY + 7, 6, 4);
        ctx.fillRect(px + 3, topY + 18, 5, 4);
        ctx.fillRect(px + pw - 9, dy - 10, 7, 5);
        ctx.fillRect(px, dy - 5, 8, 3);
        ctx.fillStyle = '#4ea662';
        ctx.fillRect(px - 1, topY + 1, 5, 2);
        ctx.fillRect(px + pw - 7, topY + 7, 3, 2);
        ctx.fillRect(px + 4, topY + 18, 3, 2);
        ctx.fillRect(px + 1, dy - 5, 5, 2);
      } else if (d.type === 'crystal') {
        ctx.fillStyle = '#142b20'; ctx.fillRect(dx - 8, dy - 24, 8, 24);
        ctx.fillStyle = d.color || '#4fffa8'; ctx.fillRect(dx - 6, dy - 22, 4, 20);
        ctx.fillStyle = '#142b20'; ctx.fillRect(dx + 2, dy - 16, 6, 16);
        ctx.fillStyle = d.color || '#4fffa8'; ctx.fillRect(dx + 4, dy - 14, 2, 12);
        drawPixelSparkle(dx - 4, dy - 23, dx * 0.2, '#ffffff', d.color || '#4fffa8', 2);
        drawPixelSparkle(dx + 5, dy - 15, dx * 0.2 + 2.1, '#ffffff', d.color || '#4fffa8', 2);
      } else if (d.type === 'cobweb') {
        const wImg = spriteImages.web_tri_1;
        if (wImg && wImg.complete && wImg.naturalWidth > 0) {
          ctx.drawImage(wImg, dx, d.y, 44, 44);
        }
      } else if (d.type === 'web_sprite') {
        const wImg = spriteImages[d.key];
        if (wImg && wImg.complete && wImg.naturalWidth > 0) {
          ctx.drawImage(wImg, dx, d.y, d.w || 56, d.h || 44);
        }
      } else if (d.type === 'temple_roots') {
        const vKey = d.key || 'vine_temple_2';
        const vImg = spriteImages[vKey] || spriteImages.vine_temple_2;
        if (vImg && vImg.complete && vImg.naturalWidth > 0) {
          ctx.drawImage(vImg, dx, d.y, vImg.naturalWidth, Math.min(d.h || vImg.naturalHeight, vImg.naturalHeight));
        }
      }
    }

    // 6. Grounded Minish Cap Trees, Treehouses & Pillars
    for (const pr of ch.props) {
      const px0 = x0 + pr.dx;
      const img = spriteImages[pr.sprite];
      if (img && img.complete && img.naturalWidth > 0) {
        if (pr.flipY) {
          ctx.save();
          ctx.translate(px0 + pr.w / 2, pr.y + pr.h / 2);
          ctx.scale(1, -1);
          ctx.drawImage(img, -pr.w / 2, -pr.h / 2, pr.w, pr.h);
          ctx.restore();
        } else {
          ctx.drawImage(img, px0, pr.y, pr.w, pr.h);
          if (pr.sprite === 'obs_lw_spirit') {
            drawPixelSparkle(px0 + pr.w * 0.26 + Math.sin(frameCount * 0.05) * 4, pr.y + pr.h * 0.28, pr.dx, '#ffffff', '#9effcb', 3);
            drawPixelSparkle(px0 + pr.w * 0.72 + Math.cos(frameCount * 0.06) * 4, pr.y + pr.h * 0.36, pr.dx + 2.1, '#fff5b8', '#80ffdb', 2);
            drawMiniFairy(px0 + pr.w * 0.52 + Math.sin(frameCount * 0.08 + pr.dx) * 8, pr.y + pr.h * 0.22 + Math.cos(frameCount * 0.1) * 5, pr.dx, '#e8fff8', '#a8ffbc');
          } else if (pr.sprite === 'obs_lw_crystal_pine') {
            drawPixelSparkle(px0 + pr.w * 0.42, pr.y + pr.h * 0.26, pr.dx, '#ffffff', '#75f7ff', 3);
            drawPixelSparkle(px0 + pr.w * 0.64, pr.y + pr.h * 0.52, pr.dx + 1.7, '#ffffff', '#8effd2', 2);
            drawPixelSparkle(px0 + pr.w * 0.34, pr.y + pr.h * 0.68, pr.dx + 3.4, '#e0ffff', '#75f7ff', 2);
          } else if (pr.sprite === 'obs_lw_lantern_tree') {
            const lGlow = 0.24 + 0.08 * Math.sin(frameCount * 0.22 + pr.dx);
            const tlx = px0 + pr.w * 0.886;
            const tly = pr.y + pr.h * 0.557;
            const tlGrad = ctx.createRadialGradient(tlx, tly, 1, tlx, tly, 15);
            tlGrad.addColorStop(0, `rgba(195, 255, 240, ${(lGlow * 1.25).toFixed(2)})`);
            tlGrad.addColorStop(0.55, `rgba(125, 240, 215, ${lGlow.toFixed(2)})`);
            tlGrad.addColorStop(1, 'rgba(110, 235, 205, 0)');
            ctx.fillStyle = tlGrad;
            ctx.beginPath();
            ctx.arc(tlx, tly, 15, 0, Math.PI * 2);
            ctx.fill();
            drawPixelSparkle(tlx + Math.sin(frameCount * 0.07) * 3, tly - 4 - ((frameCount * 0.3 + pr.dx) % 12), pr.dx, '#e8fffb', '#7effea', 2);
          }
        }
      }
    }

    // 6b. Unique 6-Frame Animated Kokiri Villagers (drawn unobstructed in front of props!)
    if (ch.npcs && ch.npcs.length) {
      for (const np of ch.npcs) {
        if (np.who === 'stalfos') {
          continue; // Drawn in Step 4b on top of bridges and behind foreground branches
        }
        const numFrames = (np.who === 'skullkid') ? 8 : 16;
        const fIdx = Math.floor((frameCount + (np.offset || 0)) / 5) % numFrames;
        const nImg = spriteImages[`kokiri_${np.who}_${fIdx}`];
        if (nImg && nImg.complete && nImg.naturalWidth > 0) {
          const nw = nImg.naturalWidth;
          const nh = nImg.naturalHeight;
          const nx = x0 + np.dx;
          const ny = np.y + 11;
          if (np.flipX) {
            ctx.save();
            ctx.translate(nx + nw / 2, ny - nh / 2);
            ctx.scale(-1, 1);
            ctx.drawImage(nImg, -nw / 2, -nh / 2, nw, nh);
            ctx.restore();
          } else {
            ctx.drawImage(nImg, nx, ny - nh, nw, nh);
          }
          if (np.who === 'skullkid') {
            drawPixelSparkle(nx - 4 + Math.sin(frameCount * 0.09) * 6, ny - nh - 4 - ((frameCount * 0.3) % 14), 0.5, '#fff5b8', '#b88cff', 2);
            drawPixelSparkle(nx + nw + 3 + Math.cos(frameCount * 0.08) * 5, ny - nh * 0.7 - ((frameCount * 0.25 + 7) % 14), 2.4, '#e0fff2', '#80ffc8', 2);
          }
          if (np.arguing && Math.floor(frameCount / 16) % 2 === 0) {
            const ax = nx + nw + 4;
            const ay = ny - nh - 10;
            ctx.fillStyle = '#fff5cc';
            ctx.fillRect(ax - 7, ay - 8, 14, 12);
            ctx.fillStyle = '#1b0d06';
            ctx.fillRect(ax - 7, ay - 9, 14, 1);
            ctx.fillRect(ax - 7, ay + 4, 14, 1);
            ctx.fillStyle = '#e03b2b';
            ctx.fillRect(ax - 1, ay - 6, 2, 5);
            ctx.fillRect(ax - 1, ay + 1, 2, 2);
          }
        }
      }
    }

    // 7. Living Animated Enemies
    for (const en of ch.enemies) {
      const ex = x0 + en.dx;
      if (en.webFromY !== undefined && en.y > en.webFromY) {
        const wx = Math.round(ex + en.w / 2);
        ctx.fillStyle = '#6c8799'; ctx.fillRect(wx - 1, en.webFromY, 3, Math.round(en.y - en.webFromY + 14));
        ctx.fillStyle = '#e4f0f7'; ctx.fillRect(wx, en.webFromY, 1, Math.round(en.y - en.webFromY + 14));
        // Visible web attachment anchor at ceiling/arch
        ctx.fillStyle = '#c4d8e6'; ctx.fillRect(wx - 5, en.webFromY, 11, 3);
        ctx.fillStyle = '#eef7fc'; ctx.fillRect(wx - 3, en.webFromY + 3, 7, 2);
      }
      if (en.kind === 'poe') {
        // Warm lantern glow (intensifies when chasing Link)
        const chasing = en.state === 'chase';
        const glowR = (chasing ? 17 : 13) + Math.sin(frameCount * (chasing ? 0.28 : 0.16) + (en.bobPhase || 0)) * 2.5;
        const poeGlowMap = {
          green:  chasing ? 'rgba(90, 255, 165, 0.40)' : 'rgba(80, 240, 150, 0.24)',
          red:    chasing ? 'rgba(255, 110, 55, 0.42)' : 'rgba(255, 145, 70, 0.25)',
          purple: chasing ? 'rgba(210, 95, 255, 0.40)' : 'rgba(185, 85, 245, 0.24)',
          blue:   chasing ? 'rgba(85, 195, 255, 0.40)' : 'rgba(75, 175, 250, 0.24)'
        };
        ctx.fillStyle = poeGlowMap[en.poeColor || 'green'] || 'rgba(80, 240, 150, 0.24)';
        ctx.beginPath();
        ctx.arc(en.facingRight ? (ex + en.w * 0.86) : (ex + en.w * 0.14), en.y + en.h * 0.633, glowR, 0, Math.PI * 2);
        ctx.fill();
        // Supernatural pulsing/flickering eye glow
        const eyePulse = 0.22 + 0.16 * Math.sin(frameCount * 0.18 + (en.bobPhase || 0)) + (frameCount % 11 === 0 ? 0.12 : 0);
        const eyeColMap = {
          green:  `rgba(150, 255, 210, ${eyePulse.toFixed(2)})`,
          red:    `rgba(255, 165, 95, ${eyePulse.toFixed(2)})`,
          purple: `rgba(235, 145, 255, ${eyePulse.toFixed(2)})`,
          blue:   `rgba(145, 220, 255, ${eyePulse.toFixed(2)})`
        };
        ctx.fillStyle = eyeColMap[en.poeColor || 'green'] || eyeColMap.green;
        ctx.beginPath();
        ctx.arc(en.facingRight ? (ex + en.w * 0.45) : (ex + en.w * 0.55), en.y + en.h * 0.31, 9, 0, Math.PI * 2);
        ctx.fill();
      }
      let eKey;
      if (en.kind === 'deku_scrub') {
        if (en.state === 'prep') eKey = 'enemy_deku_f5';
        else if (en.state === 'fire') eKey = (Math.floor(frameCount / 4) % 2 === 0) ? 'enemy_deku_f2' : 'enemy_deku_f4';
        else if (en.state === 'recoil') eKey = 'enemy_deku_f3';
        else eKey = (Math.floor((frameCount + (en.animOffset || 0)) / 14) % 2 === 0) ? 'enemy_deku_f1' : 'enemy_deku_f6';
      } else {
        const fIdx = Math.floor((frameCount + (en.animOffset || 0)) / (en.animRate || 5)) % en.frames.length;
        eKey = en.frames[fIdx];
      }
      const eImg = spriteImages[eKey];
      if (eImg && eImg.complete && eImg.naturalWidth > 0) {
        if (en.kind === 'poe' && en.facingRight) {
          ctx.save();
          ctx.translate(ex + en.w, en.y);
          ctx.scale(-1, 1);
          ctx.drawImage(eImg, 0, 0, en.w, en.h);
          ctx.restore();
        } else {
          ctx.drawImage(eImg, ex, en.y, en.w, en.h);
        }
      }
    }
  }
  ctx.restore();
}

function drawGround() {
  const b = getBiome();
  const gy = LOGICAL_H - GROUND_H;
  const isForestGround = (b.id === 'kokiri' || b.id === 'kokiri_village' || b.id === 'kokiri_lost_woods' || b.id === 'hyrule_field');
  const isTempleGround = (b.id === 'kokiri_temple' || b.id === 'kokiri_boss');
  const gSpr = isForestGround ? spriteImages.ground_forest : (b.id === 'kokiri_boss') ? spriteImages.ground_boss : isTempleGround ? spriteImages.ground_temple : null;
  if (gSpr && gSpr.complete && gSpr.naturalWidth > 0) {
    const tileW = 140;
    const bumpPad = (b.id === 'kokiri_boss') ? 8 : 0;
    const off = Math.round(fgScroll) % tileW;
    for (let gx = -off; gx < LOGICAL_W + tileW; gx += tileW) {
      ctx.drawImage(gSpr, gx, gy - bumpPad, tileW, GROUND_H + bumpPad);
    }
    if (b.id !== 'kokiri_boss') {
      ctx.fillStyle = '#14100d';
      ctx.fillRect(0, gy, LOGICAL_W, 2);
    }
    return;
  }
  ctx.fillStyle = b.groundBase;
  ctx.fillRect(0, gy, LOGICAL_W, GROUND_H);

  ctx.fillStyle = b.groundTop;
  ctx.fillRect(0, gy, LOGICAL_W, 16);
  ctx.fillStyle = b.groundHighlight;
  ctx.fillRect(0, gy, LOGICAL_W, 6);

  for (let gx = -fgScroll; gx < LOGICAL_W + 48; gx += 24) {
    ctx.fillStyle = b.groundHighlight;
    ctx.fillRect(Math.round(gx), gy - 3, 6, 4);
    ctx.fillRect(Math.round(gx + 10), gy - 2, 4, 3);
    if (b.id === 'kokiri' || b.id === 'kokiri_village' || b.id === 'kokiri_lost_woods' || b.id === 'hyrule_field') {
      if (Math.round(gx / 24) % 2 === 0) {
        ctx.fillStyle = '#f2c8e8';
        ctx.fillRect(Math.round(gx + 16), gy + 5, 4, 4);
      }
    }
  }
}

function drawRupeeSprite(type, x, y, size = 24) {
  const spr = spriteImages[type];
  if (spr && spr.complete && spr.naturalWidth > 0) {
    const w = Math.round(size * (spr.naturalWidth / spr.naturalHeight));
    ctx.drawImage(spr, Math.round(x - w / 2), Math.round(y - size / 2), w, size);
    return true;
  }
  return false;
}

function drawRupee(x, y, colorMain, colorLight, colorDark) {
  const px = Math.round(x);
  const py = Math.round(y);
  // Outer dark border
  ctx.fillStyle = '#0c2114';
  ctx.beginPath();
  ctx.moveTo(px, py - 12);
  ctx.lineTo(px + 8, py - 5);
  ctx.lineTo(px + 8, py + 5);
  ctx.lineTo(px, py + 12);
  ctx.lineTo(px - 8, py + 5);
  ctx.lineTo(px - 8, py - 5);
  ctx.closePath();
  ctx.fill();

  // Main gem body
  ctx.fillStyle = colorMain;
  ctx.beginPath();
  ctx.moveTo(px, py - 10);
  ctx.lineTo(px + 6, py - 4);
  ctx.lineTo(px + 6, py + 4);
  ctx.lineTo(px, py + 10);
  ctx.lineTo(px - 6, py + 4);
  ctx.lineTo(px - 6, py - 4);
  ctx.closePath();
  ctx.fill();

  // Highlight facet
  ctx.fillStyle = colorLight;
  ctx.fillRect(px - 3, py - 5, 3, 8);
  // Shadow facet
  ctx.fillStyle = colorDark;
  ctx.fillRect(px + 2, py - 3, 3, 7);
}

function drawHeartIcon(x, y, filled, size = 1) {
  const px = Math.round(x);
  const py = Math.round(y);
  const s = size;
  // 1px dark outline (Heart #1 silhouette)
  ctx.fillStyle = '#1a0a0a';
  ctx.fillRect(px - 6 * s, py - 6 * s, 4 * s, 1 * s);
  ctx.fillRect(px + 2 * s, py - 6 * s, 4 * s, 1 * s);
  ctx.fillRect(px - 7 * s, py - 5 * s, 14 * s, 8 * s);
  ctx.fillRect(px - 6 * s, py + 3 * s, 12 * s, 2 * s);
  ctx.fillRect(px - 4 * s, py + 5 * s, 8 * s, 2 * s);
  ctx.fillRect(px - 2 * s, py + 7 * s, 4 * s, 2 * s);

  if (filled) {
    // Main glossy crimson body
    ctx.fillStyle = '#d61e2e';
    ctx.fillRect(px - 6 * s, py - 5 * s, 5 * s, 7 * s);
    ctx.fillRect(px + 1 * s, py - 5 * s, 5 * s, 7 * s);
    ctx.fillRect(px - 5 * s, py - 3 * s, 10 * s, 6 * s);
    ctx.fillRect(px - 4 * s, py + 3 * s, 8 * s, 2 * s);
    ctx.fillRect(px - 2 * s, py + 5 * s, 4 * s, 2 * s);
    // Bottom-right crimson shadow rim
    ctx.fillStyle = '#9e101f';
    ctx.fillRect(px + 4 * s, py - 3 * s, 2 * s, 5 * s);
    ctx.fillRect(px + 2 * s, py + 2 * s, 3 * s, 2 * s);
    ctx.fillRect(px + 0 * s, py + 4 * s, 3 * s, 2 * s);
    ctx.fillRect(px - 1 * s, py + 6 * s, 2 * s, 1 * s);
    // Soft pink bevel & crisp white glossy top-left highlight
    ctx.fillStyle = '#ff8e99';
    ctx.fillRect(px - 5 * s, py - 4 * s, 2 * s, 1 * s);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px - 5 * s, py - 3 * s, 2 * s, 2 * s);
  } else {
    ctx.fillStyle = '#361f24';
    ctx.fillRect(px - 5 * s, py - 4 * s, 4 * s, 6 * s);
    ctx.fillRect(px + 1 * s, py - 4 * s, 4 * s, 6 * s);
    ctx.fillRect(px - 4 * s, py - 2 * s, 8 * s, 5 * s);
    ctx.fillRect(px - 2 * s, py + 3 * s, 4 * s, 2 * s);
  }
}

function drawPlayer() {
  if (player.invuln > 0 && Math.floor(player.invuln / 4) % 2 === 0) {
    return;
  }

  const owlKeys = ['owl_up', 'owl_mid_down', 'owl_down', 'owl_mid_up'];
  const owlCycleIdx = Math.floor(((player.wingPhase % (Math.PI * 2)) + Math.PI * 2) / (Math.PI / 2)) % 4;
  const spr = spriteImages[owlKeys[owlCycleIdx]];
  if (spr && spr.complete && spr.naturalWidth > 0) {
    ctx.save();
    ctx.translate(Math.round(player.x), Math.round(player.y));
    ctx.rotate(player.tilt);
    const s = 62 / 76;
    const drawW = Math.round(spr.naturalWidth * s);
    const drawH = Math.round(spr.naturalHeight * s);
    ctx.drawImage(spr, -Math.round(drawW / 2), -Math.round(drawH / 2), drawW, drawH);
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.translate(Math.round(player.x), Math.round(player.y));
  ctx.rotate(player.tilt);

  const flapY = Math.sin(player.wingPhase) * 7;

  const isGoldOwl = saveData.equippedOwl === 'owl_gold';
  const owlDark = isGoldOwl ? '#a37710' : '#5e4228';
  const owlBody = isGoldOwl ? '#e0ae24' : '#8b633c';
  const owlBelly = isGoldOwl ? '#fff0a8' : '#e5cfa8';
  const owlHead = isGoldOwl ? '#f0c237' : '#996f44';
  const owlWing = isGoldOwl ? '#c9971a' : '#785432';

  const tunicCol = saveData.equippedTunic === 'tunic_blue' ? '#1e78d6' : saveData.equippedTunic === 'tunic_red' ? '#c92e2e' : '#259c3c';
  const capCol = saveData.equippedTunic === 'tunic_blue' ? '#1762b0' : saveData.equippedTunic === 'tunic_red' ? '#a62121' : '#228c36';

  // Back wing
  ctx.fillStyle = owlDark;
  ctx.beginPath();
  ctx.ellipse(-6, -4 - flapY * 0.7, 16, 7, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Owl body
  ctx.fillStyle = owlBody;
  ctx.beginPath();
  ctx.ellipse(2, 4, 17, 11, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#24170c';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Owl belly feathers
  ctx.fillStyle = owlBelly;
  ctx.beginPath();
  ctx.ellipse(5, 7, 10, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Owl tail
  ctx.fillStyle = owlDark;
  ctx.fillRect(-19, 3, 8, 5);

  // Owl head
  ctx.fillStyle = owlHead;
  ctx.beginPath();
  ctx.arc(16, -2, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Owl eyes & beak
  ctx.fillStyle = '#f8e27a';
  ctx.fillRect(17, -6, 5, 5);
  ctx.fillStyle = '#111';
  ctx.fillRect(19, -5, 2, 3);
  ctx.fillStyle = '#f2a72b';
  ctx.fillRect(23, -2, 5, 4);

  // Hero riding on top (Tunic + Cap + Shield)
  // Tunic body
  ctx.fillStyle = tunicCol;
  ctx.fillRect(-5, -13, 11, 10);
  // Shield on back
  ctx.fillStyle = '#2b67c4';
  ctx.fillRect(-9, -12, 6, 8);
  ctx.fillStyle = '#d4af37';
  ctx.fillRect(-8, -10, 4, 2);
  // Hero head
  ctx.fillStyle = '#f5c799';
  ctx.fillRect(-3, -21, 9, 8);
  // Eye
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(3, -18, 2, 2);
  // Iconic pointed cap
  ctx.fillStyle = capCol;
  ctx.fillRect(-6, -24, 12, 4);
  ctx.fillRect(-11, -22, 6, 4);
  ctx.fillRect(-14, -20, 4, 3);

  // Front wing (flapping)
  ctx.fillStyle = owlWing;
  ctx.beginPath();
  ctx.ellipse(-2, 2 + flapY, 15, 6, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#24170c';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.restore();
}

const locTitleCanvas = document.createElement('canvas');
locTitleCanvas.width = LOGICAL_W;
locTitleCanvas.height = 64;
const locTitleCtx = locTitleCanvas.getContext('2d');
function drawCleanLocationTitle(text, cx, cy, font, fillCol, strokeCol, strokeW, alpha = 1) {
  if (!locTitleCtx) return;
  locTitleCtx.clearRect(0, 0, locTitleCanvas.width, locTitleCanvas.height);
  locTitleCtx.save();
  locTitleCtx.font = font;
  locTitleCtx.textAlign = 'center';
  locTitleCtx.textBaseline = 'middle';
  locTitleCtx.lineJoin = 'round';
  locTitleCtx.lineCap = 'round';
  locTitleCtx.miterLimit = 2;
  const tx = Math.round(locTitleCanvas.width / 2);
  const ty = 32;
  locTitleCtx.lineWidth = strokeW;
  locTitleCtx.strokeStyle = strokeCol;
  locTitleCtx.strokeText(text, tx, ty);
  locTitleCtx.fillStyle = fillCol;
  locTitleCtx.fillText(text, tx, ty);
  locTitleCtx.restore();

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.drawImage(locTitleCanvas, Math.round(cx - locTitleCanvas.width / 2), Math.round(cy - 32));
  ctx.restore();
}

function drawHUD() {
  // Hearts top-left (2 rows of 5 for up to 10 hearts)
  for (let i = 0; i < maxHearts; i++) {
    const col = i % 5;
    const row = Math.floor(i / 5);
    drawHeartIcon(20 + col * 22, 20 + row * 20, i < hearts, 1.1);
  }

  // Rupee counter below hearts
  const rupeeY = maxHearts > 5 ? 66 : 48;
  if (!drawRupeeSprite('green_rupee', 20, rupeeY, 22)) {
    drawRupee(20, rupeeY, '#1cd44d', '#92ffb0', '#0d8a2d');
  }
  ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#0c1610';
  ctx.strokeText(String(rupees), 35, rupeeY + 6);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(String(rupees), 35, rupeeY + 6);

  // Location banner during gameplay (rendered via clean offscreen buffer to prevent stroke/alpha artifacts)
  if (gameState === STATE.PLAYING && biomeBanner.timer > 0 && biomeBanner.text) {
    const alpha = Math.min(1, biomeBanner.timer / 25);
    drawCleanLocationTitle(`— ${biomeBanner.text} —`, Math.round(LOGICAL_W / 2), 112, 'bold 14px Georgia, serif', '#f6e28b', '#0c1610', 4, alpha);
  }
}

function drawTriforce(cx, cy, size) {
  const h = size * 0.866;
  ctx.fillStyle = '#f5cb42';
  ctx.strokeStyle = '#4a3208';
  ctx.lineWidth = 1.5;

  const tris = [
    [cx, cy - h, cx - size / 2, cy, cx + size / 2, cy],
    [cx - size / 2, cy, cx - size, cy + h, cx, cy + h],
    [cx + size / 2, cy, cx, cy + h, cx + size, cy + h]
  ];

  for (const [x1, y1, x2, y2, x3, y3] of tris) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

function drawReadyOverlay() {
  const b = getBiome();
  drawCleanLocationTitle(b.name, Math.round(LOGICAL_W / 2), 138, '900 22px Georgia, serif', '#ffe270', '#0c1610', 5, 1);

  const pulse = 0.6 + 0.4 * Math.sin(frameCount * 0.12);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.font = 'bold 18px "Courier New", monospace';
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#0c1610';
  ctx.strokeText('▲ TAP TO FLAP ▲', LOGICAL_W / 2, LOGICAL_H - 135);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('▲ TAP TO FLAP ▲', LOGICAL_W / 2, LOGICAL_H - 135);
  ctx.restore();
}

function drawTitleOverlay() {
  // Wooden signpost on left grass
  const sx = 34;
  const sy = LOGICAL_H - GROUND_H - 36;
  ctx.fillStyle = '#5c3b20';
  ctx.fillRect(sx + 10, sy + 18, 6, 18);
  ctx.fillStyle = '#7c512d';
  ctx.fillRect(sx, sy, 26, 20);
  ctx.strokeStyle = '#241509';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(sx, sy, 26, 20);
  drawTriforce(sx + 13, sy + 10, 6);

  const cy = 156;
  drawTriforce(LOGICAL_W / 2, cy - 50, 16);

  ctx.textAlign = 'center';
  ctx.font = '900 36px Georgia, serif';
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#1b0d06';
  ctx.strokeText('ZELDA', LOGICAL_W / 2, cy);
  ctx.fillStyle = '#e0422d';
  ctx.fillText('ZELDA', LOGICAL_W / 2, cy);

  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.lineWidth = 4;
  ctx.strokeText('— ADVENTURES ABOVE —', LOGICAL_W / 2, cy + 24);
  ctx.fillStyle = '#f6e28b';
  ctx.fillText('— ADVENTURES ABOVE —', LOGICAL_W / 2, cy + 24);
}

function drawGameOverOverlay() {
  ctx.fillStyle = 'rgba(8, 16, 12, 0.68)';
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  const pw = 280;
  const ph = 240;
  const px = (LOGICAL_W - pw) / 2;
  const py = (LOGICAL_H - ph) / 2 - 20;

  // Wooden/gold card
  ctx.fillStyle = '#1b2e23';
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 4;
  ctx.strokeRect(px, py, pw, ph);

  ctx.textAlign = 'center';
  ctx.font = '900 28px Georgia, serif';
  ctx.fillStyle = '#ff6b57';
  ctx.fillText('GAME OVER', LOGICAL_W / 2, py + 44);

  if (isNewBest) {
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#7bff98';
    ctx.fillText('★ NEW HIGH SCORE! ★', LOGICAL_W / 2, py + 66);
  }

  ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#e8f0e4';
  ctx.fillText(`SCORE: ${score}`, LOGICAL_W / 2, py + 100);
  ctx.fillStyle = '#7dff9f';
  ctx.fillText(`RUPEES: ${rupees}`, LOGICAL_W / 2, py + 130);
  ctx.fillStyle = '#f6e28b';
  ctx.fillText(`BEST: ${bestScore}`, LOGICAL_W / 2, py + 160);

  // Tap to restart button
  const bx = LOGICAL_W / 2 - 92;
  const by = py + 180;
  ctx.fillStyle = '#2d8a42';
  ctx.fillRect(bx, by, 184, 42);
  ctx.strokeStyle = '#f6e28b';
  ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, 184, 42);

  ctx.font = 'bold 17px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('TAP TO FLY AGAIN', LOGICAL_W / 2, by + 27);
}

// --- Main Render ---
function render() {
  ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
  ctx.save();
  if (shakeTimer > 0) {
    const sx = (Math.random() - 0.5) * 8;
    const sy = (Math.random() - 0.5) * 8;
    ctx.translate(sx, sy);
  }

  drawLostWoodsBackground();

  if (startBiomeIdx === 0) {
    drawMapChunks();
  } else {
    for (const p of pipes) {
      drawTreeObstacle(p);
    }
  }

  // Render Deku Seed & Stalfos Arrow Projectiles
  for (const sd of dekuSeeds) {
    if (sd.kind === 'arrow') {
      ctx.save();
      ctx.translate(Math.round(sd.x), Math.round(sd.y));
      ctx.rotate(Math.atan2(sd.vy || 0, sd.vx));
      // Dark outline
      ctx.fillStyle = '#241409';
      ctx.fillRect(-10, -2, 18, 4);
      // Wooden shaft
      ctx.fillStyle = '#9c622d';
      ctx.fillRect(-8, -1, 13, 2);
      // Red/cream fletching
      ctx.fillStyle = '#d93829';
      ctx.fillRect(-10, -3, 3, 2);
      ctx.fillRect(-10, 1, 3, 2);
      ctx.fillStyle = '#f2ead0';
      ctx.fillRect(-9, -1, 2, 2);
      // Bone arrowhead
      ctx.fillStyle = '#f5f0dc';
      ctx.fillRect(5, -2, 3, 4);
      ctx.fillRect(8, -1, 3, 2);
      ctx.restore();
      continue;
    }
    const sfIdx = (Math.floor(frameCount / 4) % 3) + 1;
    const sImg = spriteImages['deku_seed_' + sfIdx];
    if (sImg && sImg.complete && sImg.naturalWidth > 0) {
      ctx.save();
      ctx.translate(Math.round(sd.x), Math.round(sd.y));
      ctx.rotate(Math.atan2(sd.vy || 0, sd.vx) + Math.PI);
      ctx.drawImage(sImg, -14, -8, 28, 16);
      ctx.restore();
    } else {
      ctx.fillStyle = '#c88c3c';
      ctx.beginPath(); ctx.arc(sd.x, sd.y, sd.r, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Render Boss Chamber Web Network, Gohma, Fireballs & Falling Debris
  if (gohma.active) {
    if (bossWebs.length) {
      ctx.save();
      // Ceiling horizontal silk rail connecting all hanging webs
      ctx.fillStyle = '#6e5663';
      ctx.fillRect(0, 36, LOGICAL_W, 3);
      ctx.fillStyle = '#e2ced8';
      ctx.fillRect(0, 37, LOGICAL_W, 1);

      for (let wi = 0; wi < bossWebs.length; wi++) {
        const wb = bossWebs[wi];
        const vis = wb.vis !== undefined ? wb.vis : 1;
        if (vis <= 0.02) continue;
        const wx = Math.round(wb.x);
        ctx.save();
        ctx.globalAlpha = vis;
        // Web triangular ceiling anchor
        const triImg = spriteImages[wb.tri];
        if (triImg && triImg.complete && triImg.naturalWidth > 0) {
          ctx.drawImage(triImg, wx - 28, wb.topY - 3, 56, Math.round(44 * (0.4 + 0.6 * vis)));
        }
        // Hanging silk strand extends from ceiling anchor down to Gohma as she climbs/drops down it
        const isGohmaOnThisWeb = (wi === gohma.webIdx && gohma.state !== 'ceil_crawl' && gohma.state !== 'w2c' && gohma.state !== 'enter');
        const strandLen = isGohmaOnThisWeb ? Math.max(0, Math.round(((gohma.y - 27) - (wb.topY + 12)) * vis)) : 0;
        ctx.fillStyle = '#6e5663';
        ctx.fillRect(wx - 1, wb.topY + 12, 3, strandLen);
        ctx.fillStyle = '#e8d8df';
        ctx.fillRect(wx, wb.topY + 12, 1, strandLen);
        ctx.restore();
      }
      ctx.restore();
    }

    if (!gohma.crumbled) {
      let gKey = 'gohma_web_2';
      if (gohma.defeated) {
        const df = Math.min(12, Math.floor(gohma.defeatTimer / 4) + 1);
        gKey = 'gohma_death_' + df;
      } else if (gohma.state === 'climb_up') {
        gKey = 'gohma_web_' + ((Math.floor(frameCount / 2) % 12) + 1);
      } else if (gohma.state === 'climb_down') {
        gKey = 'gohma_web_' + (12 - (Math.floor(frameCount / 2) % 12));
      } else if (gohma.state === 'w2c') {
        const wf = Math.min(12, Math.floor((18 - gohma.stateTimer) / 1.5) + 1);
        gKey = 'gohma_ceil_' + wf;
      } else if (gohma.state === 'ceil_crawl' || gohma.state === 'enter') {
        gKey = 'gohma_ceil_' + ((Math.floor(frameCount / 2) % 12) + 1);
      } else if (gohma.state === 'c2w') {
        const cf = Math.min(12, Math.floor((16 - gohma.stateTimer) / 1.35) + 1);
        gKey = 'gohma_web_' + cf;
      } else if (gohma.state === 'prepare') {
        const pf = (Math.floor(frameCount / 3) % 3) + 1;
        gKey = (gohma.attackKind === 'lunge')
          ? ('gohma_drop_' + pf)
          : ('gohma_spit_' + pf);
      } else if (gohma.state === 'attack_eye' || gohma.state === 'attack_multi') {
        const sf = Math.min(12, Math.floor((28 - Math.max(0, gohma.stateTimer)) / 2.25) + 1);
        gKey = 'gohma_spit_' + sf;
      } else if (gohma.state === 'lunge') {
        if (gohma.stateTimer > 18) {
          const df = Math.min(12, Math.floor((46 - gohma.stateTimer) / 2.25) + 1);
          gKey = 'gohma_drop_' + df;
        } else {
          gKey = 'gohma_web_' + ((Math.floor(frameCount / 2) % 12) + 1);
        }
      } else {
        // Gentle breathing/blinking idle on web instead of frantic climbing
        gKey = 'gohma_web_' + ((Math.floor(frameCount / 7) % 12) + 1);
      }

      const gImg = spriteImages[gKey] || spriteImages.gohma_web_1;
      if (gImg && gImg.complete && gImg.naturalWidth > 0) {
        const gw = 126;
        const gh = 126;
        const shakeX = gohma.defeated ? Math.round((Math.random() - 0.5) * 6) : 0;
        const shakeY = gohma.defeated ? Math.round((Math.random() - 0.5) * 4) : 0;
        ctx.save();
        ctx.translate(Math.round(gohma.x + shakeX), Math.round(gohma.y + shakeY));
        if (gohma.tilt) ctx.rotate(gohma.tilt);
        if (gohma.facing > 0) ctx.scale(-1, 1);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(gImg, -Math.round(gw / 2), -Math.round(gh / 2), gw, gh);
        ctx.restore();
      }
    }

    // Gohma Fireball Projectiles (animated pulse, flicker aura & directional spin)
    const fbImg = spriteImages.gohma_fireball;
    for (const orb of gohmaOrbs) {
      if (orb.r <= 0) continue;
      const age = orb.age || frameCount;
      const pulse = 1 + Math.sin(age * 0.45) * 0.16;
      const flickerR = (orb.r + 5) * (0.9 + Math.sin(age * 0.65) * 0.15);
      ctx.save();
      ctx.translate(Math.round(orb.x), Math.round(orb.y));
      ctx.fillStyle = (Math.floor(age / 3) % 2 === 0) ? 'rgba(255, 110, 20, 0.34)' : 'rgba(255, 195, 50, 0.30)';
      ctx.beginPath();
      ctx.arc(0, 0, flickerR, 0, Math.PI * 2);
      ctx.fill();
      if (fbImg && fbImg.complete && fbImg.naturalWidth > 0) {
        const ang = Math.atan2(orb.vy, orb.vx) + Math.PI + Math.sin(age * 0.5) * 0.22;
        ctx.rotate(ang);
        ctx.scale(pulse, (Math.floor(age / 4) % 2 === 0 ? 1 : -1) * pulse);
        ctx.drawImage(fbImg, -15, -15, 30, 30);
      } else {
        ctx.fillStyle = '#ff6a1a';
        ctx.beginPath(); ctx.arc(0, 0, orb.r * pulse, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

    }

    // Boss Ground Crimson Pillars (varied pixel-art dungeon pillars + red liquid + red mist)
    const horizon = LOGICAL_H - GROUND_H;
    for (const sp of bossSpikes) {
      const spImg = spriteImages['boss_pillar_' + (sp.variant || 1)] || spriteImages.boss_pillar_1;
      const sx = Math.round(sp.x);
      if (sp.state === 'warn') {
        const pulse = Math.floor(frameCount / 4) % 2 === 0;
        // Red mist telegraph aura
        const mistGrad = ctx.createRadialGradient(sx, horizon - 2, 2, sx, horizon - 4, 24);
        mistGrad.addColorStop(0, pulse ? 'rgba(215, 52, 78, 0.48)' : 'rgba(155, 34, 56, 0.34)');
        mistGrad.addColorStop(1, 'rgba(136, 59, 73, 0)');
        ctx.fillStyle = mistGrad;
        ctx.fillRect(sx - 24, horizon - 24, 48, 24);
        // Squishy pulsing fissure mound
        const hw = Math.round(sp.w * 0.48);
        ctx.fillStyle = '#180b14';
        ctx.fillRect(sx - hw - 2, horizon - 6, (hw + 2) * 2, 7);
        ctx.fillStyle = '#4a2633';
        ctx.fillRect(sx - hw, horizon - 5, hw * 2, 5);
        ctx.fillStyle = pulse ? '#d94862' : '#883b49';
        ctx.fillRect(sx - hw + 4, horizon - 4, Math.max(8, hw * 2 - 8), 3);
        ctx.fillStyle = '#b04e5c';
        ctx.fillRect(sx - hw + 2, horizon - 7, 6, 2);
        ctx.fillRect(sx + hw - 8, horizon - 7, 6, 2);
      } else if (sp.h > 1) {
        const h = Math.round(sp.h);
        // Subtle red mist glow around erupting spike
        const mist = ctx.createRadialGradient(sx, horizon - Math.min(h * 0.45, 36), 4, sx, horizon - 12, 34);
        mist.addColorStop(0, 'rgba(185, 42, 66, 0.28)');
        mist.addColorStop(1, 'rgba(136, 59, 73, 0)');
        ctx.fillStyle = mist;
        ctx.fillRect(sx - 34, horizon - h - 10, 68, h + 14);

        if (spImg && spImg.complete && spImg.naturalWidth > 0) {
          const drawW = sp.w;
          const drawH = sp.maxH;
          const drawX = Math.round(sx - drawW / 2);
          const drawY = Math.round(horizon - h);
          ctx.save();
          ctx.beginPath();
          ctx.rect(drawX - 4, 0, drawW + 8, horizon + 2);
          ctx.clip();
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(spImg, drawX, drawY, drawW, drawH);
          ctx.restore();
        } else {
          ctx.fillStyle = '#683442';
          ctx.fillRect(sx - 12, horizon - h, 24, h);
        }
      }
    }
  }

  for (const pk of pickups) {
    const py = pk.y + Math.sin(pk.bob) * 5;
    if (RUPEE_DEFS[pk.type]) {
      const def = RUPEE_DEFS[pk.type];
      if (pk.type === 'silver_rupee' || pk.type === 'gold_rupee') {
        ctx.fillStyle = pk.type === 'gold_rupee' ? 'rgba(255, 224, 90, 0.28)' : 'rgba(230, 245, 255, 0.24)';
        ctx.beginPath();
        ctx.arc(pk.x, py, 16 + Math.sin(frameCount * 0.2) * 2, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!drawRupeeSprite(pk.type, pk.x, py, 26)) {
        drawRupee(pk.x, py, def.main, def.light, def.dark);
      }
      drawPixelSparkle(pk.x + Math.sin(frameCount * 0.09 + pk.x) * 8, py - 9 + Math.cos(frameCount * 0.11 + pk.x) * 3, pk.x * 0.1, '#ffffff', def.light || '#fff49e', 2);
    } else if (pk.type === 'heart') {
      drawHeartIcon(pk.x, py, true, 1.25);
    } else if (pk.type === 'heart_container') {
      const glow = 18 + Math.sin(frameCount * 0.16) * 3;
      ctx.fillStyle = 'rgba(255, 215, 90, 0.30)';
      ctx.beginPath();
      ctx.arc(pk.x, py, glow, 0, Math.PI * 2);
      ctx.fill();
      const hcs = spriteImages.heart_container;
      if (hcs && hcs.complete && hcs.naturalWidth > 0) {
        ctx.drawImage(hcs, Math.round(pk.x - 15), Math.round(py - 14), 30, 28);
      } else {
        drawHeartIcon(pk.x, py, true, 1.45);
      }
      drawPixelSparkle(pk.x - 11, py - 9, 0.4, '#ffffff', '#ffe57f', 3);
      drawPixelSparkle(pk.x + 11, py + 7, 2.5, '#ffffff', '#ff9ebb', 2);
    }
  }

  if (startBiomeIdx !== 0) drawGround();
  drawCeiling();
  drawPlayer();



  // Particles
  for (const pt of particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
  }
  ctx.globalAlpha = 1;

  // Floating texts
  for (const ft of floatingTexts) {
    ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#1b0d06';
    ctx.strokeText(ft.text, Math.round(ft.x), Math.round(ft.y));
    ctx.fillStyle = '#ffe270';
    ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
  }
  ctx.globalAlpha = 1;

  if (flashTimer > 0) {
    ctx.fillStyle = `rgba(255, 70, 70, ${(flashTimer / 24).toFixed(2)})`;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
  }

  drawHUD();

  if (gameState === STATE.TITLE) {
    drawTitleOverlay();
  } else if (gameState === STATE.READY) {
    drawReadyOverlay();
  }

  ctx.restore();
}

let gamePaused = false;
let inventoryOpenedFromPause = false;
let activeInvCategory = 'all';
const INVENTORY_CATALOG = {};

function renderInventoryGrid() {
  const gridEl = document.getElementById('inv-grid');
  const emptyEl = document.getElementById('inv-empty-note');
  if (!gridEl) return;
  gridEl.innerHTML = '';
  const owned = Array.isArray(saveData.inventory) ? saveData.inventory : [];
  const filtered = owned.filter(entry => {
    const meta = INVENTORY_CATALOG[entry.id] || entry;
    return activeInvCategory === 'all' || meta.category === activeInvCategory;
  });
  const totalSlots = Math.max(12, Math.ceil(filtered.length / 4) * 4);
  for (let i = 0; i < totalSlots; i++) {
    const slot = document.createElement('div');
    slot.className = 'inv-slot';
    const item = filtered[i];
    if (item) {
      const meta = INVENTORY_CATALOG[item.id] || item;
      slot.textContent = meta.name || item.id;
    }
    gridEl.appendChild(slot);
  }
  if (emptyEl) emptyEl.classList.toggle('hidden', filtered.length > 0);
}

function setGamePaused(paused, showModal = true) {
  if (paused && gameState !== STATE.READY && gameState !== STATE.PLAYING) return;
  gamePaused = !!paused;
  const pm = document.getElementById('pause-modal');
  if (pm) pm.classList.toggle('hidden', !(gamePaused && showModal));
  if (!gamePaused) {
    lastFrameTime = performance.now();
  }
}

function openInventoryModal(fromPause = false) {
  if (gameState !== STATE.READY && gameState !== STATE.PLAYING) return;
  inventoryOpenedFromPause = !!fromPause;
  setGamePaused(true, false);
  renderInventoryGrid();
  const im = document.getElementById('inventory-modal');
  if (im) im.classList.remove('hidden');
}

function closeInventoryModal() {
  const im = document.getElementById('inventory-modal');
  if (im) im.classList.add('hidden');
  if (inventoryOpenedFromPause) {
    setGamePaused(true, true);
  } else {
    setGamePaused(false, false);
  }
  inventoryOpenedFromPause = false;
}

const pauseBtnEl = document.getElementById('pause-btn');
if (pauseBtnEl) {
  pauseBtnEl.addEventListener('click', (e) => {
    e.stopPropagation();
    if (gamePaused) setGamePaused(false);
    else setGamePaused(true, true);
  });
}
const invBtnEl = document.getElementById('inventory-btn');
if (invBtnEl) {
  invBtnEl.addEventListener('click', (e) => {
    e.stopPropagation();
    openInventoryModal(false);
  });
}
const resumeBtnEl = document.getElementById('btn-resume-game');
if (resumeBtnEl) resumeBtnEl.addEventListener('click', () => setGamePaused(false));
const pauseInvBtnEl = document.getElementById('btn-pause-inventory');
if (pauseInvBtnEl) pauseInvBtnEl.addEventListener('click', () => openInventoryModal(true));
const pauseSetBtnEl = document.getElementById('btn-pause-settings');
if (pauseSetBtnEl) {
  pauseSetBtnEl.addEventListener('click', () => {
    const pm = document.getElementById('pause-modal');
    if (pm) pm.classList.add('hidden');
    renderSettings();
    settingsModal.classList.remove('hidden');
  });
}
const pauseMenuBtnEl = document.getElementById('btn-pause-menu');
if (pauseMenuBtnEl) {
  pauseMenuBtnEl.addEventListener('click', () => {
    setGamePaused(false, false);
    showMenu();
    openWorldMap();
  });
}
const closeInvBtnEl = document.getElementById('btn-close-inventory');
if (closeInvBtnEl) closeInvBtnEl.addEventListener('click', closeInventoryModal);
const invTabsEl = document.getElementById('inv-tabs');
if (invTabsEl) {
  invTabsEl.addEventListener('click', (e) => {
    const tab = e.target.closest('.inv-tab-btn');
    if (!tab) return;
    activeInvCategory = tab.dataset.cat || 'all';
    invTabsEl.querySelectorAll('.inv-tab-btn').forEach(b => b.classList.toggle('active', b === tab));
    renderInventoryGrid();
  });
}

let rafId = null;
let lastFrameTime = 0;
function loop(now = performance.now()) {
  if (!lastFrameTime) lastFrameTime = now;
  const dt = Math.min(2.0, Math.max(0.25, (now - lastFrameTime) / 16.6667));
  lastFrameTime = now;
  if (!gamePaused) {
    update(dt);
  }
  render();
  rafId = requestAnimationFrame(loop);
}
