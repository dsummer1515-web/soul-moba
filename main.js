const engine = new MobaEngine();
let gameRunning = false;
let lastTime = 0;

const aimState = {
  active: false,
  skillIdx: -1,
  aimX: 0,
  aimY: 0,
  cancelled: false
};

const lobbyState = {
  heroId: 'shido',
  mapId: 'emerald',
  build: Array.of('it_61', 'it_21', 'it_25', 'it_41', 'it_1', 'it_22', 'it_43', 'it_42'),
  runes: Array.of('mod_spd', 'mod_cdr', 'mod_vamp')
};

function initLobby() {
  renderHeroList();
  renderHeroDetails();
  renderMapSelector();
  renderBuildEditor();
  renderRuneEditor();
}

function switchLobbyTab(tab) {
  const names = Array.of('heroes', 'maps', 'build', 'runes');
  document.querySelectorAll('.tab-btn').forEach((b, i) => {
    b.classList.toggle('active', names.at(i) === tab);
  });
  document.getElementById('tab-heroes').style.display = tab === 'heroes' ? 'flex' : 'none';
  document.getElementById('tab-maps').style.display = tab === 'maps' ? 'flex' : 'none';
  document.getElementById('tab-build').style.display = tab === 'build' ? 'flex' : 'none';
  document.getElementById('tab-runes').style.display = tab === 'runes' ? 'flex' : 'none';
}

function renderMapSelector() {
  const container = document.getElementById('tab-maps');
  container.innerHTML = '';
  Object.values(GAME_DATA.maps).forEach(m => {
    const card = document.createElement('div');
    card.className = 'map-card' + (lobbyState.mapId === m.id ? ' selected' : '');
    card.innerHTML = `<div style="font-size:15px; font-weight:bold; color:#ecc94b; margin-bottom:4px;">${m.name}</div><div style="font-size:12px; color:#cbd5e0;">${m.desc}</div>`;
    card.onclick = () => {
      lobbyState.mapId = m.id;
      renderMapSelector();
    };
    container.appendChild(card);
  });
}

function renderHeroList() {
  const container = document.getElementById('hero-list');
  container.innerHTML = '';
  Object.values(GAME_DATA.heroes).forEach(h => {
    const card = document.createElement('div');
    card.className = 'hero-card' + (lobbyState.heroId === h.id ? ' selected' : '');
    const sprite = PixelSprites.getHeroSprite(h.id, 'blue', 2);
    const clone = sprite.cloneNode(true);
    clone.getContext('2d').drawImage(sprite, 0, 0);
    card.appendChild(clone);

    const title = document.createElement('div');
    title.style.fontWeight = 'bold';
    title.style.fontSize = '12px';
    title.textContent = h.name;
    card.appendChild(title);

    const role = document.createElement('div');
    role.className = 'hero-role';
    role.textContent = `${h.role}${h.isJungler ? ' (5 ум.)' : ''}`;
    card.appendChild(role);

    card.onclick = () => {
      lobbyState.heroId = h.id;
      renderHeroList();
      renderHeroDetails();
      renderRuneEditor();
    };
    container.appendChild(card);
  });
}

function renderHeroDetails() {
  const h = GAME_DATA.heroes[lobbyState.heroId];
  const panel = document.getElementById('hero-details');
  let html = `<div style="font-size:15px; font-weight:bold; color:#ecc94b; margin-bottom:4px;">${h.name} — ${h.role}</div>
    <div style="font-size:11px; color:#cbd5e0; margin-bottom:8px;">ХП: ${h.hp} | Атака: ${h.atk} | Скорость: ${h.speed} | Дальность: ${h.atkRange}</div>`;
  h.skills.forEach(s => {
    html += `<div class="skill-row"><div class="skill-title">${s.name} <span style="color:#90cdf4; font-weight:normal;">(КД: ${s.cd}с)</span></div><div>${s.desc}</div></div>`;
  });
  panel.innerHTML = html;
}
function renderBuildEditor() {
  const slotsEl = document.getElementById('lobby-build-slots');
  slotsEl.innerHTML = '';
  for (let i = 0; i < 8; i++) {
    const item = GAME_DATA.items.find(x => x.id === lobbyState.build.at(i));
    const box = document.createElement('div');
    box.className = 'slot-box' + (item ? ' filled' : '');
    box.textContent = item ? `${item.name}\n(${item.cost}g)` : `Слот ${i + 1}`;
    box.onclick = () => { if (item) { lobbyState.build.splice(i, 1); renderBuildEditor(); } };
    slotsEl.appendChild(box);
  }
  const catEl = document.getElementById('lobby-item-catalog');
  catEl.innerHTML = '';
  GAME_DATA.items.forEach(it => {
    const card = document.createElement('div');
    card.className = 'item-card';
    card.innerHTML = `<div style="font-weight:bold; color:#fbd38d;">${it.name} (${it.cost}g)</div><div>${it.desc}</div>`;
    card.onclick = () => { if (lobbyState.build.length < 8) { lobbyState.build.push(it.id); renderBuildEditor(); } };
    catEl.appendChild(card);
  });
}

function renderRuneEditor() {
  const hero = GAME_DATA.heroes[lobbyState.heroId];
  const caps = GAME_DATA.roleRuneCaps[hero.role] || {};
  document.getElementById('rune-class-hint').textContent =
    `Класс: ${hero.role}. Лимиты рун: Бег макс ${(caps.spdPct * 100).toFixed(0)}%, КД макс ${(caps.cdr * 100).toFixed(0)}%, Броня макс ${(caps.dr * 100).toFixed(0)}%, ХП макс ${caps.hp}, Вампиризм макс ${(caps.vamp * 100).toFixed(0)}%, Ск.Атаки макс ${(caps.atkSpd * 100).toFixed(0)}%.`;

  const slotsEl = document.getElementById('lobby-rune-slots');
  slotsEl.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const mod = GAME_DATA.runeModules.find(m => m.id === lobbyState.runes.at(i));
    const box = document.createElement('div');
    box.className = 'slot-box' + (mod ? ' filled' : '');
    box.textContent = mod ? `${mod.name}\n(${mod.label})` : `Руна ${i + 1}`;
    box.onclick = () => { if (mod) { lobbyState.runes.splice(i, 1); renderRuneEditor(); } };
    slotsEl.appendChild(box);
  }

  const final = engine.calcRuneStats(lobbyState.heroId, lobbyState.runes);
  document.getElementById('rune-summary').textContent =
    `Итоговый бонус: +${(final.spdPct * 100).toFixed(0)}% Бег | +${(final.cdr * 100).toFixed(0)}% КД | +${final.hp} ХП | +${(final.dr * 100).toFixed(0)}% Защита | +${(final.vamp * 100).toFixed(0)}% Вампиризм | +${(final.atkSpd * 100).toFixed(0)}% Ск.Атаки`;

  const catEl = document.getElementById('lobby-rune-catalog');
  catEl.innerHTML = '';
  GAME_DATA.runeModules.forEach(mod => {
    const card = document.createElement('div');
    card.className = 'item-card';
    card.innerHTML = `<div style="font-weight:bold; color:#90cdf4;">${mod.name}</div><div>${mod.label}</div>`;
    card.onclick = () => { if (lobbyState.runes.length < 3) { lobbyState.runes.push(mod.id); renderRuneEditor(); } };
    catEl.appendChild(card);
  });
}

function startMatch() {
  document.getElementById('lobby-screen').classList.remove('active');
  engine.initMatch({
    heroId: lobbyState.heroId,
    mapId: lobbyState.mapId,
    build: lobbyState.build,
    runes: lobbyState.runes
  });

  const player = getPlayerHero();
  document.getElementById('btn-s4').style.display = player.skills.length >= 5 ? 'flex' : 'none';

  setupTouchControls();
  gameRunning = true;
  lastTime = performance.now();
  requestAnimationFrame(gameLoop);
}

function getPlayerHero() { return engine.state.heroes.find(h => h.isPlayer); }
function sendPlayerInput(cmd) { const p = getPlayerHero(); if (p) engine.handleInput(p.id, cmd); }

function setupTouchControls() {
  const joyZone = document.getElementById('joy-zone');
  const joyKnob = document.getElementById('joy-knob');
  let joyTouchId = null;

  joyZone.addEventListener('touchstart', e => {
    e.preventDefault();
    const t = e.changedTouches.item(0);
    joyTouchId = t.identifier;
    updateJoystick(t.clientX, t.clientY);
  }, { passive: false });

  joyZone.addEventListener('touchmove', e => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === joyTouchId) updateJoystick(t.clientX, t.clientY);
    }
  }, { passive: false });

  const resetJoy = e => {
    for (const t of e.changedTouches) {
      if (t.identifier === joyTouchId) {
        joyTouchId = null;
        joyKnob.style.transform = 'translate(0px, 0px)';
        sendPlayerInput({ type: 'move', mx: 0, my: 0 });
      }
    }
  };
  joyZone.addEventListener('touchend', resetJoy);
  joyZone.addEventListener('touchcancel', resetJoy);

  function updateJoystick(cx, cy) {
    const rect = joyZone.getBoundingClientRect();
    let dx = cx - (rect.left + rect.width / 2);
    let dy = cy - (rect.top + rect.height / 2);
    const maxR = 42, dist = Math.hypot(dx, dy);
    if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
    joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    sendPlayerInput({ type: 'move', mx: dx / maxR, my: dy / maxR });
  }

  const atkBtn = document.getElementById('btn-atk');
  atkBtn.addEventListener('touchstart', e => { e.preventDefault(); sendPlayerInput({ type: 'attack' }); });
  atkBtn.addEventListener('mousedown', () => sendPlayerInput({ type: 'attack' }));

  const p = getPlayerHero();
  const ultIndex = p.skills.length - 1;
  const cancelZone = document.getElementById('cancel-aim-zone');

  const bindSkill = (elId, skillIdx) => {
    const el = document.getElementById(elId);
    let touchId = null;

    el.addEventListener('touchstart', e => {
      e.preventDefault();
      const t = e.changedTouches.item(0);
      touchId = t.identifier;
      aimState.active = true;
      aimState.skillIdx = skillIdx;
      aimState.aimX = 0; aimState.aimY = 0; aimState.cancelled = false;
      cancelZone.style.display = 'block';
    }, { passive: false });

    el.addEventListener('touchmove', e => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (t.identifier === touchId) {
          const rect = el.getBoundingClientRect();
          const dx = t.clientX - (rect.left + rect.width / 2);
          const dy = t.clientY - (rect.top + rect.height / 2);
          const maxAim = 55;
          aimState.aimX = Math.max(-1, Math.min(1, dx / maxAim));
          aimState.aimY = Math.max(-1, Math.min(1, dy / maxAim));

          const cRect = cancelZone.getBoundingClientRect();
          aimState.cancelled = (t.clientX >= cRect.left && t.clientX <= cRect.right && t.clientY >= cRect.top && t.clientY <= cRect.bottom);
          cancelZone.style.background = aimState.cancelled ? '#e53e3e' : 'rgba(229, 62, 62, 0.65)';
        }
      }
    }, { passive: false });

    const releaseSkill = e => {
      for (const t of e.changedTouches) {
        if (t.identifier === touchId) {
          touchId = null;
          cancelZone.style.display = 'none';
          if (aimState.active && !aimState.cancelled) {
            sendPlayerInput({ type: 'skill', index: skillIdx, aimX: aimState.aimX, aimY: aimState.aimY });
          }
          aimState.active = false;
        }
      }
    };
    el.addEventListener('touchend', releaseSkill);
    el.addEventListener('touchcancel', releaseSkill);
    el.addEventListener('mousedown', () => sendPlayerInput({ type: 'skill', index: skillIdx }));
  };

  bindSkill('btn-s1', 0);
  bindSkill('btn-s2', 1);
  bindSkill('btn-s3', 2);
  if (p.skills.length >= 5) bindSkill('btn-s4', 3);
  bindSkill('btn-ult', ultIndex);
}
function toggleShop() {
  const modal = document.getElementById('shop-modal');
  modal.classList.toggle('open');
  if (modal.classList.contains('open')) renderIngameShop();
}

function quickBuy() {
  const p = getPlayerHero();
  if (!p || p.items.length >= 8) return;
  const nextId = p.plannedBuild.find(id => !p.items.includes(id)) || p.plannedBuild.at(p.items.length);
  if (nextId) sendPlayerInput({ type: 'buy', itemId: nextId });
}

function renderIngameShop() {
  const p = getPlayerHero();
  document.getElementById('shop-gold-label').textContent = `Золото: ${Math.floor(p.gold)} | Слоты: ${p.items.length}/8`;
  const slotsEl = document.getElementById('ingame-slots');
  slotsEl.innerHTML = '';
  for (let i = 0; i < 8; i++) {
    const item = GAME_DATA.items.find(x => x.id === p.items.at(i));
    const box = document.createElement('div');
    box.className = 'slot-box' + (item ? ' filled' : '');
    box.textContent = item ? `${item.name}\n[Продать]` : `Пусто`;
    box.onclick = () => { if (item) { sendPlayerInput({ type: 'sell', slot: i }); renderIngameShop(); } };
    slotsEl.appendChild(box);
  }
  const catEl = document.getElementById('ingame-catalog');
  catEl.innerHTML = '';
  GAME_DATA.items.forEach(it => {
    const canBuy = p.gold >= it.cost && p.items.length < 8;
    const card = document.createElement('div');
    card.className = 'item-card' + (canBuy ? ' active' : '');
    card.innerHTML = `<div style="font-weight:bold; color:#fbd38d;">${it.name} (${it.cost}g)</div><div>${it.desc}</div>`;
    card.onclick = () => { if (canBuy) { sendPlayerInput({ type: 'buy', itemId: it.id }); renderIngameShop(); } };
    catEl.appendChild(card);
  });
}

function toggleStatsModal() {
  const modal = document.getElementById('stats-modal');
  const isOpen = modal.style.display === 'flex';
  modal.style.display = isOpen ? 'none' : 'flex';
  if (!isOpen) renderStatsModal();
}

function renderStatsModal() {
  const p = getPlayerHero();
  const st = engine.getHeroStats(p);
  let html = `
    <div style="display:grid; grid-template-columns:repeat(2,1fr); gap:5px; background:#1a202c; padding:8px; border-radius:6px; margin-bottom:8px;">
      <div>Герой: <b style="color:#ecc94b;">${p.name} (LVL ${p.level})</b></div>
      <div>K / D / A: <b style="color:#68d391;">${p.kills} / ${p.deaths} / ${p.assists || 0}</b></div>
      <div>Макс. ХП: <b>${Math.round(st.maxHp)}</b></div>
      <div>Атака: <b>${Math.round(st.atk)}</b></div>
      <div>Скорость атаки: <b>${(1 / st.finalAtkCd).toFixed(2)} уд/с</b></div>
      <div>Скорость бега: <b>${Math.round(st.finalSpeed)}</b></div>
      <div>Сокращение КД: <b>${Math.round(st.cdr * 100)}%</b></div>
      <div>Защита: <b>${Math.round(st.dr * 100)}%</b></div>
      <div>Вампиризм: <b>${Math.round(st.vamp * 100)}%</b></div>
      <div>Урон навыков: <b>+${Math.round(st.skillDmg * 100)}%</b></div>
    </div>
    <div style="font-weight:bold; color:#90cdf4; margin-bottom:4px;">Таблица игроков (K / D / A | Золото):</div>
  `;
  engine.state.heroes.forEach(h => {
    const color = h.team === 'blue' ? '#63b3ed' : '#fc8181';
    html += `<div style="display:flex; justify-content:space-between; padding:3px 6px; border-bottom:1px solid #2d3748; color:${color};">
      <span>${h.isPlayer ? '★ ' : ''}${h.name} (LVL ${h.level})</span>
      <span>${h.kills} / ${h.deaths} / ${h.assists || 0} | ${Math.floor(h.gold)}g</span>
    </div>`;
  });
  document.getElementById('stats-content').innerHTML = html;
}
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  ctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function gameLoop(now) {
  if (!gameRunning) return;
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  engine.update(dt);
  renderWorld();
  updateHUD();

  if (engine.state.winner) {
    gameRunning = false;
    setTimeout(() => {
      alert(engine.state.winner === 'blue' ? 'ПОБЕДА СИНЕЙ КОМАНДЫ!' : 'ПОРАЖЕНИЕ! ТРОН РАЗРУШЕН.');
      location.reload();
    }, 300);
    return;
  }
  requestAnimationFrame(gameLoop);
}

function updateHUD() {
  const st = engine.state;
  const p = getPlayerHero();
  const mins = String(Math.floor(st.time / 60)).padStart(2, '0');
  const secs = String(Math.floor(st.time % 60)).padStart(2, '0');

  document.getElementById('hud-score').textContent = `Синие ${st.score.blue} : ${st.score.red} Красные | ${mins}:${secs} | K/D/A: ${p.kills}/${p.deaths}/${p.assists || 0}`;
  document.getElementById('hud-gold').textContent = `${Math.floor(p.gold)}g`;
  document.getElementById('hud-lvl').textContent = `LVL ${p.level}`;

  const hpRatio = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));
  document.getElementById('player-hp-fill').style.width = `${hpRatio}%`;
  document.getElementById('player-hp-text').textContent = `${Math.max(0, Math.round(p.hp))} / ${Math.round(p.maxHp)}`;

  const lordEl = document.getElementById('hud-lord-status');
  if (st.lord && st.lord.alive) { lordEl.textContent = 'ЛОРД В ЛЕСУ!'; lordEl.style.color = '#ecc94b'; }
  else { lordEl.textContent = `Лорд: ${Math.ceil(st.lordRespawnTimer)}с`; lordEl.style.color = '#d6bcfa'; }

  const nextId = p.plannedBuild.find(id => !p.items.includes(id)) || p.plannedBuild.at(p.items.length);
  const nextItem = GAME_DATA.items.find(x => x.id === nextId);
  const qBtn = document.getElementById('quick-buy-btn');
  if (nextItem && p.items.length < 8) {
    qBtn.textContent = `${nextItem.name} (${nextItem.cost}g)`;
    qBtn.style.opacity = p.gold >= nextItem.cost ? '1' : '0.5';
  } else qBtn.textContent = 'Сборка 8/8';

  const ultIndex = p.skills.length - 1;
  p.skills.forEach((s, idx) => {
    const mask = document.getElementById(idx === ultIndex ? 'cd-ult' : `cd-${idx}`);
    if (!mask) return;
    if (s.cdLeft > 0) { mask.style.display = 'flex'; mask.textContent = Math.ceil(s.cdLeft); }
    else mask.style.display = 'none';
  });
}

function renderWorld() {
  const st = engine.state;
  const p = getPlayerHero();
  const S = engine.MAP_SIZE;
  const lp = st.lordPos;
  const theme = GAME_DATA.maps[st.mapId].theme;
  const W = canvas.width, H = canvas.height;

  const camX = Math.max(0, Math.min(S - W, p.x - W / 2));
  const camY = Math.max(0, Math.min(S - H, p.y - H / 2));

  ctx.save();
  ctx.translate(-camX, -camY);

  ctx.fillStyle = theme.bg;
  ctx.fillRect(camX, camY, W, H);

  ctx.fillStyle = theme.tile;
  const tile = 64;
  for (let x = Math.floor(camX / tile) * tile; x < camX + W + tile; x += tile) {
    for (let y = Math.floor(camY / tile) * tile; y < camY + H + tile; y += tile) {
      if (((x + y) / tile) % 2 === 0) ctx.fillRect(x, y, tile, tile);
    }
  }

  ctx.strokeStyle = theme.road;
  ctx.lineWidth = 180; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(240, S - 240); ctx.lineTo(240, 240); ctx.lineTo(S - 240, 240); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(240, S - 240); ctx.lineTo(S - 240, S - 240); ctx.lineTo(S - 240, 240); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(240, S - 240); ctx.lineTo(S - 240, 240); ctx.stroke();

  ctx.fillStyle = '#2c303c';
  ctx.beginPath(); ctx.arc(lp.x, lp.y, 220, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#805ad5'; ctx.lineWidth = 4; ctx.stroke();

  st.portals.forEach(pt => {
    ctx.fillStyle = pt.kind === 'teleport' ? 'rgba(66, 153, 225, 0.35)' : 'rgba(159, 122, 234, 0.35)';
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = pt.kind === 'teleport' ? '#90cdf4' : '#d6bcfa';
    ctx.lineWidth = 3; ctx.stroke();
  });

  if (st.shadowAltar) {
    const al = st.shadowAltar;
    ctx.fillStyle = al.timer > 0 ? 'rgba(183, 148, 244, 0.45)' : 'rgba(74, 85, 104, 0.4)';
    ctx.beginPath(); ctx.arc(al.x, al.y, al.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ecc94b'; ctx.lineWidth = 2; ctx.stroke();
  }

  st.zones.forEach(z => {
    ctx.fillStyle = z.color;
    ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2); ctx.fill();
  });
  if (aimState.active && !aimState.cancelled && p.deadTimer <= 0) {
    const sk = p.skills.at(aimState.skillIdx);
    const maxR = sk.range || sk.dist || 240;
    const dx = Math.hypot(aimState.aimX, aimState.aimY) > 0.08 ? aimState.aimX : Math.cos(p.facing);
    const dy = Math.hypot(aimState.aimX, aimState.aimY) > 0.08 ? aimState.aimY : Math.sin(p.facing);
    const ang = Math.atan2(dy, dx);
    const dist = Math.min(1, Math.hypot(aimState.aimX, aimState.aimY) || 0.7) * maxR;
    const tx = p.x + Math.cos(ang) * dist;
    const ty = p.y + Math.sin(ang) * dist;

    ctx.strokeStyle = 'rgba(236, 201, 75, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(p.x, p.y, maxR, 0, Math.PI * 2); ctx.stroke();

    if (sk.aim === 'point') {
      ctx.fillStyle = 'rgba(99, 179, 237, 0.35)';
      ctx.beginPath(); ctx.arc(tx, ty, sk.radius || 120, 0, Math.PI * 2); ctx.fill();
    } else if (sk.aim === 'line') {
      ctx.strokeStyle = 'rgba(99, 179, 237, 0.75)';
      ctx.lineWidth = 26;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + Math.cos(ang) * maxR, p.y + Math.sin(ang) * maxR); ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(99, 179, 237, 0.3)';
      ctx.beginPath(); ctx.arc(p.x, p.y, sk.radius || 140, 0, Math.PI * 2); ctx.fill();
    }
  }

  st.thrones.forEach(t => {
    if (t.hp <= 0) return;
    const sp = PixelSprites.getEntitySprite('throne', t.team, 4);
    ctx.drawImage(sp, t.x - sp.width / 2, t.y - sp.height / 2);
    drawHpBar(t.x, t.y - 68, 84, t.hp, t.maxHp, t.team === 'blue' ? '#4299e1' : '#f56565');
  });

  st.towers.forEach(t => {
    const sp = PixelSprites.getEntitySprite('tower', t.team, 3);
    ctx.drawImage(sp, t.x - sp.width / 2, t.y - sp.height / 2);
    drawHpBar(t.x, t.y - 52, 64, t.hp, t.maxHp, t.team === 'blue' ? '#4299e1' : '#f56565');
  });

  st.jungleCamps.forEach(c => {
    if (!c.alive) return;
    const sc = c.kind === 'ancient' ? 4 : (c.kind === 'small' ? 2 : 3);
    const sp = PixelSprites.getEntitySprite(c.kind === 'ancient' ? 'lord' : 'creep', c.kind === 'ancient' ? 'lord' : c.kind, sc);
    ctx.drawImage(sp, c.x - sp.width / 2, c.y - sp.height / 2);
    const col = c.kind === 'buff_cdr' ? '#63b3ed' : (c.kind === 'buff_atk' ? '#fc8181' : (c.kind === 'ancient' ? '#ecc94b' : '#68d391'));
    drawHpBar(c.x, c.y - (sc * 10), sc * 16, c.hp, c.maxHp, col);
  });

  if (st.lord && st.lord.alive) {
    const sp = PixelSprites.getEntitySprite('lord', 'lord', 4);
    ctx.drawImage(sp, st.lord.x - sp.width / 2, st.lord.y - sp.height / 2);
    drawHpBar(st.lord.x, st.lord.y - 60, 84, st.lord.hp, st.lord.maxHp, '#b794f4');
  }

  st.minions.forEach(m => {
    const sp = m.isSummonedLord ? PixelSprites.getEntitySprite('lord', m.team, 3) : PixelSprites.getEntitySprite('minion', m.team, 2);
    ctx.drawImage(sp, m.x - sp.width / 2, m.y - sp.height / 2);
    drawHpBar(m.x, m.y - 22, m.isSummonedLord ? 64 : 28, m.hp, m.maxHp, m.team === 'blue' ? '#63b3ed' : '#fc8181');
  });

  Array.of(...st.decoys, ...st.heroes).forEach(h => {
    if (h.deadTimer > 0) return;
    if (h.team !== p.team && h.stealthed && !(h.spottedTimer > 0) && Math.hypot(h.x - p.x, h.y - p.y) > 130) return;
    ctx.save();
    if (h.stealthed) ctx.globalAlpha = 0.45;
    const sp = PixelSprites.getHeroSprite(h.heroId, h.team, 2);
    ctx.drawImage(sp, h.x - sp.width / 2, h.y - sp.height / 2);
    ctx.restore();
    if (h.maxHp) drawHpBar(h.x, h.y - 30, 48, h.hp, h.maxHp, h.team === 'blue' ? '#48bb78' : '#f56565');
    ctx.fillStyle = '#fff'; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
    ctx.fillText(h.level ? `${h.name} [${h.level}]` : h.name, h.x, h.y - 36);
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
  drawMinimap();
}

function drawHpBar(x, y, w, hp, maxHp, color) {
  const ratio = Math.max(0, Math.min(1, hp / maxHp));
  ctx.fillStyle = '#11161d'; ctx.fillRect(x - w / 2 - 1, y - 1, w + 2, 7);
  ctx.fillStyle = color; ctx.fillRect(x - w / 2, y, w * ratio, 5);
}

function drawMinimap() {
  const st = engine.state, S = engine.MAP_SIZE, lp = st.lordPos, size = 124, pad = 10, scale = size / S;
  ctx.save(); ctx.translate(pad, pad);
  ctx.fillStyle = 'rgba(15, 22, 20, 0.88)'; ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = '#ecc94b'; ctx.lineWidth = 2; ctx.strokeRect(0, 0, size, size);

  ctx.strokeStyle = '#4a5568'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(8, size - 8); ctx.lineTo(8, 8); ctx.lineTo(size - 8, 8);
  ctx.moveTo(8, size - 8); ctx.lineTo(size - 8, size - 8); ctx.lineTo(size - 8, 8);
  ctx.moveTo(8, size - 8); ctx.lineTo(size - 8, 8); ctx.stroke();

  st.towers.forEach(t => { ctx.fillStyle = t.team === 'blue' ? '#63b3ed' : '#fc8181'; ctx.fillRect(t.x * scale - 2, t.y * scale - 2, 4, 4); });

  const lordAlive = st.lord && st.lord.alive;
  ctx.fillStyle = lordAlive ? '#b794f4' : '#718096';
  ctx.beginPath(); ctx.arc(lp.x * scale, lp.y * scale, lordAlive ? 6 : 4, 0, Math.PI * 2); ctx.fill();

  const pTeam = getPlayerHero().team;
  st.heroes.forEach(h => {
    if (h.deadTimer > 0) return;
    if (h.team !== pTeam && h.stealthed && !(h.spottedTimer > 0)) return;
    ctx.fillStyle = h.isPlayer ? '#ecc94b' : (h.team === 'blue' ? '#48bb78' : '#f56565');
    ctx.beginPath(); ctx.arc(h.x * scale, h.y * scale, h.isPlayer ? 4.5 : 3.5, 0, Math.PI * 2); ctx.fill();
    if (h.spottedTimer > 0) { ctx.strokeStyle = '#fefcbf'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(h.x * scale, h.y * scale, 7, 0, Math.PI * 2); ctx.stroke(); }
  });
  ctx.restore();
}

initLobby();
