(function() {
  let spectateIdx = 0;

  const origRenderHeroDetails = renderHeroDetails;
  renderHeroDetails = function() {
    origRenderHeroDetails();
    const panel = document.getElementById('hero-details');
    const port = PixelSprites.getHeroPortrait(lobbyState.heroId);
    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:flex; justify-content:center; margin-bottom:8px; border:2px solid #d53f8c; border-radius:8px; overflow:hidden; background:#190f26;';
    wrap.appendChild(port);
    panel.insertBefore(wrap, panel.firstChild);
  };

  const origRenderBuildEditor = renderBuildEditor;
  renderBuildEditor = function() {
    origRenderBuildEditor();
    document.querySelectorAll('#lobby-build-slots .slot-box.filled').forEach((box, idx) => {
      const id = lobbyState.build.at(idx);
      if (id) { box.style.flexDirection = 'column'; box.prepend(PixelSprites.getItemIcon(id, 24)); }
    });
    document.querySelectorAll('#lobby-item-catalog .item-card').forEach((card, idx) => {
      const it = GAME_DATA.items.at(idx);
      if (it) { card.style.display = 'flex'; card.style.gap = '6px'; card.style.alignItems = 'center'; card.prepend(PixelSprites.getItemIcon(it.id, 30)); }
    });
  };

  const origRenderIngameShop = renderIngameShop;
  renderIngameShop = function() {
    origRenderIngameShop();
    const p = getPlayerHero();
    document.querySelectorAll('#ingame-slots .slot-box.filled').forEach((box, idx) => {
      const id = p.items.at(idx);
      if (id) { box.style.flexDirection = 'column'; box.prepend(PixelSprites.getItemIcon(id, 24)); }
    });
    document.querySelectorAll('#ingame-catalog .item-card').forEach((card, idx) => {
      const it = GAME_DATA.items.at(idx);
      if (it) { card.style.display = 'flex'; card.style.gap = '6px'; card.style.alignItems = 'center'; card.prepend(PixelSprites.getItemIcon(it.id, 30)); }
    });
  };

  const origSendPlayerInput = sendPlayerInput;
  sendPlayerInput = function(cmd) {
    const p = getPlayerHero();
    if (p && cmd.type === 'attack' && p.atkTimer <= 0) {
      p.animAtk = 0.22;
      if (typeof SoundFX !== 'undefined') SoundFX.playAttack();
    } else if (p && cmd.type === 'skill') {
      const sk = p.skills.at(cmd.index);
      if (sk && sk.cdLeft <= 0) {
        p.animCast = 0.32;
        if (typeof SoundFX !== 'undefined') {
          if (cmd.index === p.skills.length - 1) SoundFX.playUlt();
          else if (sk.aim === 'line') SoundFX.playDash();
          else SoundFX.playSkill();
        }
      }
    } else if (cmd.type === 'buy' && typeof SoundFX !== 'undefined') {
      SoundFX.playBuy();
    }
    origSendPlayerInput(cmd);
  };
  const origDealDamage = engine._dealDamage.bind(engine);
  engine._dealDamage = function(attacker, target, rawDmg, isSkill) {
    if (attacker && attacker.heroId) attacker.animAtk = 0.2;
    if (attacker && target && attacker.team !== target.team) {
      if (attacker.heroId && (target.heroId || target.lane)) attacker.revealTimer = 3.5;
      if (target.heroId && attacker.heroId) target.revealTimer = 3.5;
    }
    origDealDamage(attacker, target, rawDmg, isSkill);
  };

  const origOnEntityKilled = engine._onEntityKilled.bind(engine);
  engine._onEntityKilled = function(killer, victim) {
    if (victim && victim.heroId) {
      victim.deathX = victim.x; victim.deathY = victim.y; victim.deathAnim = 1.2;
      if (typeof SoundFX !== 'undefined') {
        if (victim.isPlayer) SoundFX.playDeath();
        else if (killer && killer.isPlayer) SoundFX.playKill();
      }
    } else if (victim && victim.isLord && typeof SoundFX !== 'undefined') {
      SoundFX.playLord();
    }
    origOnEntityKilled(killer, victim);
  };

  function isEnemyVisibleToBlue(enemy) {
    const st = engine.state;
    if (enemy.spottedTimer > 0 || enemy.revealTimer > 0) return true;
    const blueHeroes = st.heroes.filter(h => h.team === 'blue' && h.deadTimer <= 0);
    if (enemy.inBush) {
      const bush = st.bushes.find(b => Math.hypot(enemy.x - b.x, enemy.y - b.y) <= b.r);
      if (!bush) return false;
      return blueHeroes.some(bh => Math.hypot(bh.x - bush.x, bh.y - bush.y) <= bush.r);
    }
    if (enemy.stealthed) return false;
    const nearHero = blueHeroes.some(bh => Math.hypot(bh.x - enemy.x, bh.y - enemy.y) <= 340);
    const nearTower = st.towers.some(t => t.team === 'blue' && t.hp > 0 && Math.hypot(t.x - enemy.x, t.y - enemy.y) <= 360);
    const nearThrone = st.thrones.some(t => t.team === 'blue' && t.hp > 0 && Math.hypot(t.x - enemy.x, t.y - enemy.y) <= 380);
    return nearHero || nearTower || nearThrone;
  }

  const origUpdate = engine.update.bind(engine);
  engine.update = function(dt) {
    origUpdate(dt);
    this.state.heroes.forEach(h => {
      if (h.revealTimer > 0) h.revealTimer = Math.max(0, h.revealTimer - dt);
      if (h.animAtk > 0) h.animAtk = Math.max(0, h.animAtk - dt);
      if (h.animCast > 0) h.animCast = Math.max(0, h.animCast - dt);
      if (h.deathAnim > 0) h.deathAnim = Math.max(0, h.deathAnim - dt);
      if (Math.hypot(h.input.mx, h.input.my) > 0.05 && h.deadTimer <= 0) h.walkCycle = (h.walkCycle || 0) + dt * 14;
      else h.walkCycle = 0;
      h.skills.forEach(sk => {
        if (sk.recastActive && sk.recastTimer > 0) {
          sk.recastTimer -= dt;
          if (sk.recastTimer <= 0) { sk.recastActive = false; sk.cdLeft = sk.cd * (1 - this.getHeroStats(h).cdr); }
        }
      });
    });
    updateSpectateUI();
  };

  function updateSpectateUI() {
    const p = getPlayerHero();
    let bar = document.getElementById('spectate-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'spectate-bar';
      bar.style.cssText = 'position:fixed; bottom:18px; left:50%; transform:translateX(-50%); background:rgba(16,20,26,0.92); border:2px solid #f56565; border-radius:8px; padding:6px 14px; font-size:12px; z-index:35; display:none; align-items:center; gap:10px;';
      bar.innerHTML = `<span id="spec-label" style="color:#feb2b2; font-weight:bold;"></span><button class="btn-mini" style="background:#3182ce; color:#fff;" id="spec-next-btn">Союзник ▶</button>`;
      document.body.appendChild(bar);
      document.getElementById('spec-next-btn').onclick = () => { spectateIdx++; };
    }
    if (p && p.deadTimer > 0) {
      const aliveAllies = engine.state.heroes.filter(h => h.team === p.team && h.deadTimer <= 0);
      const target = aliveAllies.length > 0 ? aliveAllies.at(spectateIdx % aliveAllies.length) : p;
      bar.style.display = 'flex';
      document.getElementById('spec-label').textContent = `ВЫ ПОВЕРЖЕНЫ (${Math.ceil(p.deadTimer)}с) | Камера: ${target.name}`;
    } else bar.style.display = 'none';
  }

  renderWorld = function() {
    const st = engine.state, p = getPlayerHero(), S = engine.MAP_SIZE, lp = st.lordPos;
    const theme = GAME_DATA.maps[st.mapId].theme, W = canvas.width, H = canvas.height;
    let camTarget = p;
    if (p.deadTimer > 0) {
      const aliveAllies = st.heroes.filter(h => h.team === p.team && h.deadTimer <= 0);
      if (aliveAllies.length > 0) camTarget = aliveAllies.at(spectateIdx % aliveAllies.length);
    }
    const camX = Math.max(0, Math.min(S - W, camTarget.x - W / 2));
    const camY = Math.max(0, Math.min(S - H, camTarget.y - H / 2));

    ctx.save(); ctx.translate(-camX, -camY);
    ctx.fillStyle = theme.bg; ctx.fillRect(camX, camY, W, H);
    ctx.fillStyle = theme.tile;
    for (let x = Math.floor(camX / 64) * 64; x < camX + W + 64; x += 64) {
      for (let y = Math.floor(camY / 64) * 64; y < camY + H + 64; y += 64) {
        if (((x + y) / 64) % 2 === 0) ctx.fillRect(x, y, 64, 64);
      }
    }

    ctx.strokeStyle = theme.road; ctx.lineWidth = 180; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(240, S - 240); ctx.lineTo(240, 240); ctx.lineTo(S - 240, 240); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(240, S - 240); ctx.lineTo(S - 240, S - 240); ctx.lineTo(S - 240, 240); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(240, S - 240); ctx.lineTo(S - 240, 240); ctx.stroke();

    ctx.fillStyle = '#2c303c'; ctx.beginPath(); ctx.arc(lp.x, lp.y, 220, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#805ad5'; ctx.lineWidth = 4; ctx.stroke();

    st.portals.forEach(pt => { ctx.fillStyle = pt.kind === 'teleport' ? 'rgba(66,153,225,0.35)' : 'rgba(159,122,234,0.35)'; ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill(); });
    if (st.shadowAltar) { const al = st.shadowAltar; ctx.fillStyle = al.timer > 0 ? 'rgba(183,148,244,0.45)' : 'rgba(74,85,104,0.4)'; ctx.beginPath(); ctx.arc(al.x, al.y, al.r, 0, Math.PI * 2); ctx.fill(); }
    st.zones.forEach(z => { ctx.fillStyle = z.color; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2); ctx.fill(); if (z.blockDash) { ctx.strokeStyle = '#ecc94b'; ctx.lineWidth = 3; ctx.stroke(); } });

    if (aimState.active && !aimState.cancelled && p.deadTimer <= 0) {
      const sk = p.skills.at(aimState.skillIdx), maxR = sk.range || sk.dist || 240;
      const dx = Math.hypot(aimState.aimX, aimState.aimY) > 0.08 ? aimState.aimX : Math.cos(p.facing);
      const dy = Math.hypot(aimState.aimX, aimState.aimY) > 0.08 ? aimState.aimY : Math.sin(p.facing);
      const ang = Math.atan2(dy, dx), dist = Math.min(1, Math.hypot(aimState.aimX, aimState.aimY) || 0.7) * maxR;
      ctx.strokeStyle = 'rgba(236,201,75,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, maxR, 0, Math.PI * 2); ctx.stroke();
      if (sk.aim === 'point') {
        ctx.fillStyle = 'rgba(99,179,237,0.35)'; ctx.beginPath(); ctx.arc(p.x + Math.cos(ang) * dist, p.y + Math.sin(ang) * dist, sk.radius || 120, 0, Math.PI * 2); ctx.fill();
      } else if (sk.aim === 'line') {
        if (sk.dashMode === 'end_point') {
          const lx = p.x + Math.cos(ang) * dist, ly = p.y + Math.sin(ang) * dist;
          ctx.strokeStyle = 'rgba(99,179,237,0.55)'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(lx, ly); ctx.stroke();
          ctx.fillStyle = 'rgba(236,201,75,0.65)'; ctx.beginPath(); ctx.arc(lx, ly, sk.hitRadius || 26, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.strokeStyle = 'rgba(99,179,237,0.75)'; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + Math.cos(ang) * maxR, p.y + Math.sin(ang) * maxR); ctx.stroke();
        }
      } else {
        ctx.fillStyle = 'rgba(99,179,237,0.3)'; ctx.beginPath(); ctx.arc(p.x, p.y, sk.radius || 140, 0, Math.PI * 2); ctx.fill();
      }
    }

    st.thrones.forEach(t => { if (t.hp > 0) { const sp = PixelSprites.getEntitySprite('throne', t.team, 4); ctx.drawImage(sp, t.x - sp.width / 2, t.y - sp.height / 2); drawHpBar(t.x, t.y - 68, 84, t.hp, t.maxHp, t.team === 'blue' ? '#4299e1' : '#f56565'); } });
    st.towers.forEach(t => { const sp = PixelSprites.getEntitySprite('tower', t.team, 3); ctx.drawImage(sp, t.x - sp.width / 2, t.y - sp.height / 2); drawHpBar(t.x, t.y - 52, 64, t.hp, t.maxHp, t.team === 'blue' ? '#4299e1' : '#f56565'); });

    st.jungleCamps.forEach(c => {
      if (!c.alive) {
        ctx.fillStyle = 'rgba(203,213,224,0.65)'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
        ctx.fillText(`${c.name} (${Math.ceil(c.respawn)}с)`, c.x, c.y);
        return;
      }
      const sc = c.kind === 'ancient' ? 4 : (c.kind === 'small' ? 2 : 3);
      const sp = PixelSprites.getEntitySprite(c.kind === 'ancient' ? 'lord' : 'creep', c.kind === 'ancient' ? 'lord' : c.kind, sc);
      ctx.drawImage(sp, c.x - sp.width / 2, c.y - sp.height / 2);
      const col = c.kind === 'buff_cdr' ? '#63b3ed' : (c.kind === 'buff_atk' ? '#fc8181' : (c.kind === 'ancient' ? '#ecc94b' : '#68d391'));
      drawHpBar(c.x, c.y - (sc * 10), sc * 16, c.hp, c.maxHp, col);
    });

    if (st.lord && st.lord.alive) { const sp = PixelSprites.getEntitySprite('lord', 'lord', 4); ctx.drawImage(sp, st.lord.x - sp.width / 2, st.lord.y - sp.height / 2); drawHpBar(st.lord.x, st.lord.y - 60, 84, st.lord.hp, st.lord.maxHp, '#b794f4'); }
    st.minions.forEach(m => { const sp = m.isSummonedLord ? PixelSprites.getEntitySprite('lord', m.team, 3) : PixelSprites.getEntitySprite('minion', m.team, 2); ctx.drawImage(sp, m.x - sp.width / 2, m.y - sp.height / 2); drawHpBar(m.x, m.y - 22, m.isSummonedLord ? 64 : 28, m.hp, m.maxHp, m.team === 'blue' ? '#63b3ed' : '#fc8181'); });

    st.heroes.forEach(h => {
      if (h.deadTimer > 0 && h.deathAnim > 0) {
        ctx.save(); ctx.translate(h.deathX, h.deathY); ctx.rotate((1.2 - h.deathAnim) * 1.4); ctx.globalAlpha = Math.max(0, h.deathAnim / 1.2);
        const sp = PixelSprites.getHeroSprite(h.heroId, h.team, 2); ctx.drawImage(sp, -sp.width / 2, -sp.height / 2); ctx.restore();
      }
    });

    Array.of(...st.decoys, ...st.heroes).forEach(h => {
      if (h.deadTimer > 0) return;
      if (h.team !== p.team && !isEnemyVisibleToBlue(h)) return;
      const bobY = h.walkCycle ? Math.abs(Math.sin(h.walkCycle)) * -5 : 0;
      const tilt = h.walkCycle ? Math.sin(h.walkCycle) * 0.08 : 0;
      ctx.save(); ctx.translate(h.x, h.y + bobY); ctx.rotate(tilt);
      if (h.stealthed) ctx.globalAlpha = 0.45;
      const sp = PixelSprites.getHeroSprite(h.heroId, h.team, 2); ctx.drawImage(sp, -sp.width / 2, -sp.height / 2); ctx.restore();
      if (h.animAtk > 0) { ctx.strokeStyle = h.team === 'blue' ? '#90cdf4' : '#feb2b2'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(h.x, h.y, 32, h.facing - 0.8, h.facing + 0.8); ctx.stroke(); }
      if (h.animCast > 0) { ctx.strokeStyle = '#ecc94b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(h.x, h.y, 26 + (0.32 - h.animCast) * 60, 0, Math.PI * 2); ctx.stroke(); }
      if (h.maxHp) drawHpBar(h.x, h.y - 32, 48, h.hp, h.maxHp, h.team === 'blue' ? '#48bb78' : '#f56565');
      ctx.fillStyle = '#fff'; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
      ctx.fillText(h.level ? `${h.name} [${h.level}]` : h.name, h.x, h.y - 38);
    });


    st.bushes.forEach(b => {
      if (b.x < camX - 120 || b.x > camX + W + 120 || b.y < camY - 120 || b.y > camY + H + 120) return;
      ctx.fillStyle = theme.bush;
      ctx.fillRect(b.x - 64, b.y - 48, 128, 96);
      ctx.fillRect(b.x - 48, b.y - 64, 96, 128);
    });

    st.projectiles.forEach(pr => { ctx.fillStyle = pr.color; ctx.beginPath(); ctx.arc(pr.x, pr.y, 6, 0, Math.PI * 2); ctx.fill(); });
    st.texts.forEach(tx => { ctx.fillStyle = tx.color; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center'; ctx.fillText(tx.text, tx.x, tx.y); });

    ctx.restore();
    drawMinimapFog();
  };

  function drawMinimapFog() {
    const st = engine.state, S = engine.MAP_SIZE, lp = st.lordPos, size = 124, pad = 8, scale = size / S;
    ctx.save(); ctx.translate(pad, pad);
    ctx.fillStyle = 'rgba(15, 22, 20, 0.90)'; ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#ecc94b'; ctx.lineWidth = 2; ctx.strokeRect(0, 0, size, size);

    ctx.strokeStyle = '#4a5568'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(8, size - 8); ctx.lineTo(8, 8); ctx.lineTo(size - 8, 8);
    ctx.moveTo(8, size - 8); ctx.lineTo(size - 8, size - 8); ctx.lineTo(size - 8, 8);
    ctx.moveTo(8, size - 8); ctx.lineTo(size - 8, 8); ctx.stroke();

    st.jungleCamps.forEach(c => {
      const mx = c.x * scale, my = c.y * scale;
      if (c.alive) {
        ctx.fillStyle = c.kind === 'buff_cdr' ? '#63b3ed' : (c.kind === 'buff_atk' ? '#fc8181' : (c.kind === 'ancient' ? '#ecc94b' : '#68d391'));
        ctx.beginPath(); ctx.arc(mx, my, c.kind === 'ancient' ? 4 : 2.5, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = '#cbd5e0'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center';
        ctx.fillText(Math.ceil(c.respawn), mx, my + 3);
      }
    });
    st.towers.forEach(t => { ctx.fillStyle = t.team === 'blue' ? '#63b3ed' : '#fc8181'; ctx.fillRect(t.x * scale - 2, t.y * scale - 2, 4, 4); });

    const lordAlive = st.lord && st.lord.alive;
    ctx.fillStyle = lordAlive ? '#b794f4' : '#718096';
    ctx.beginPath(); ctx.arc(lp.x * scale, lp.y * scale, lordAlive ? 6 : 4, 0, Math.PI * 2); ctx.fill();

    st.heroes.forEach(h => {
      if (h.deadTimer > 0) return;
      if (h.team !== 'blue' && !isEnemyVisibleToBlue(h)) return;
      ctx.fillStyle = h.isPlayer ? '#ecc94b' : (h.team === 'blue' ? '#48bb78' : '#f56565');
      ctx.beginPath(); ctx.arc(h.x * scale, h.y * scale, h.isPlayer ? 4.5 : 3.5, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }

  const origCastSkill = engine._tryCastSkill.bind(engine);
  engine._tryCastSkill = function(h, idx, aimX, aimY) {
    const skill = h.skills.at(idx);
    if (!skill || skill.dashMode !== 'end_point') return origCastSkill(h, idx, aimX, aimY);
    if (h.deadTimer > 0 || skill.cdLeft > 0) return;
    const st = this.getHeroStats(h);
    if (st.stunned) return;

    const blocked = this.state.zones.some(z => z.blockDash && z.ownerTeam !== h.team && Math.hypot(h.x - z.x, h.y - z.y) <= z.r);
    if (blocked) { if (h.isPlayer) this._addFloatText(h.x, h.y - 30, 'РЫВОК ЗАБЛОКИРОВАН!', '#fc8181'); return; }

    const maxD = skill.dist || 110;
    const hasAim = aimX !== undefined && aimY !== undefined && Math.hypot(aimX, aimY) > 0.08;
    let dashDist = maxD * 0.88;
    if (hasAim) { h.facing = Math.atan2(aimY, aimX); dashDist = Math.max(20, Math.min(1, Math.hypot(aimX, aimY)) * maxD); }
    else { const t = this._findNearestTarget(h, maxD + 20, true); if (t) { h.facing = Math.atan2(t.y - h.y, t.x - h.x); dashDist = Math.min(maxD, Math.hypot(t.x - h.x, t.y - h.y)); } }

    const endX = this._clampMap(h.x + Math.cos(h.facing) * dashDist);
    const endY = this._clampMap(h.y + Math.sin(h.facing) * dashDist);
    this.state.zones.push({ x: (h.x + endX) / 2, y: (h.y + endY) / 2, r: 16, color: 'rgba(183,148,244,0.3)', dur: 0.2 });
    this.state.zones.push({ x: endX, y: endY, r: (skill.hitRadius || 26) + 6, color: 'rgba(236,201,75,0.55)', dur: 0.25 });
    h.x = endX; h.y = endY;

    const dmg = (skill.dmg || 100) * (1 + st.skillDmg + st.dashDmg + ((h.inBush || h.stealthed) ? st.ambushDmg : 0));
    this._getEnemiesInRadius(h, endX, endY, skill.hitRadius || 26).forEach(hit => {
      this._dealDamage(h, hit, dmg, true);
      if (hit.buffs && skill.markBonus) hit.buffs.push({ type: 'shidoMark', ownerId: h.id, val: skill.markBonus, dur: skill.markDur || 2 });
    });

    if (skill.recast && !skill.recastActive) {
      skill.recastActive = true; skill.recastTimer = 4.0; skill.cdLeft = 0;
      if (h.isPlayer) this._addFloatText(h.x, h.y - 34, '2-Й РЫВОК (4с)', '#ecc94b');
    } else {
      skill.recastActive = false; skill.recastTimer = 0; skill.cdLeft = skill.cd * (1 - st.cdr);
    }
  };

  initLobby();
})();
