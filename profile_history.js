// Модуль профиля игрока: сохранение всех боёв, винрейта, KDA и системы рангов
(function() {
  const STORAGE_KEY = 'soul_arena_profile_v1';

  function loadProfile() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && Array.isArray(saved.matches)) return saved;
    } catch {}
    return { stars: 0, matches: [] };
  }

  function saveProfile(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function getRankTitle(stars) {
    if (stars < 3) return `Бронза (${stars}/3 ★)`;
    if (stars < 7) return `Серебро (${stars - 3}/4 ★)`;
    if (stars < 12) return `Золото (${stars - 7}/5 ★)`;
    if (stars < 18) return `Платина (${stars - 12}/6 ★)`;
    if (stars < 25) return `Алмаз (${stars - 18}/7 ★)`;
    return `МИФИЧЕСКИЙ (${stars - 25} ★)`;
  }

  // Перехватываем завершение матча, чтобы записать статистику боя в историю
  const origGameLoop = gameLoop;
  let matchRecorded = false;

  const origStartMatch = startMatch;
  startMatch = function() {
    matchRecorded = false;
    origStartMatch();
  };

  const origUpdate = engine.update.bind(engine);
  engine.update = function(dt) {
    origUpdate(dt);
    if (this.state && this.state.winner && !matchRecorded) {
      matchRecorded = true;
      const p = getPlayerHero();
      const won = this.state.winner === p.team;
      const prof = loadProfile();
      prof.stars = Math.max(0, prof.stars + (won ? 1 : -1));
      const mins = String(Math.floor(this.state.time / 60)).padStart(2, '0');
      const secs = String(Math.floor(this.state.time % 60)).padStart(2, '0');

      prof.matches.unshift({
        date: new Date().toLocaleDateString('ru-RU'),
        won,
        heroName: p.name,
        heroId: p.heroId,
        mapName: GAME_DATA.maps[this.state.mapId]?.name || this.state.mapId,
        mode: window.botDifficulty === 'pro' ? 'Киберспорт' : 'Обычный',
        kda: `${p.kills} / ${p.deaths} / ${p.assists || 0}`,
        duration: `${mins}:${secs}`
      });
      if (prof.matches.length > 50) prof.matches.length = 50;
      saveProfile(prof);
    }
  };
  function initProfileTab() {
    const tabs = document.querySelector('.tabs');
    if (!tabs || document.getElementById('tab-btn-prof')) return;

    const btn = document.createElement('button');
    btn.id = 'tab-btn-prof';
    btn.className = 'tab-btn';
    btn.style.borderColor = '#b794f4';
    btn.textContent = 'Профиль';
    btn.onclick = () => switchProfileTab();
    tabs.appendChild(btn);

    const panel = document.createElement('div');
    panel.id = 'tab-prof';
    panel.className = 'lobby-body';
    panel.style.cssText = 'display:none; flex-direction:column; overflow-y:auto; gap:8px;';
    document.getElementById('lobby-screen').appendChild(panel);

    const origSwitch = switchLobbyTab;
    switchLobbyTab = function(tab) {
      panel.style.display = 'none';
      origSwitch(tab);
    };
  }

  function switchProfileTab() {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('tab-btn-prof').classList.add('active');
    Array.of('tab-heroes', 'tab-maps', 'tab-build', 'tab-runes', 'tab-mp').forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
    const panel = document.getElementById('tab-prof');
    panel.style.display = 'flex';
    renderProfilePanel();
  }

  function renderProfilePanel() {
    const panel = document.getElementById('tab-prof');
    const prof = loadProfile();
    const total = prof.matches.length;
    const wins = prof.matches.filter(m => m.won).length;
    const winrate = total > 0 ? Math.round((wins / total) * 100) : 0;

    let html = `
      <div style="display:flex; justify-content:space-between; align-items:center; background:#1a202c; border:2px solid #b794f4; border-radius:8px; padding:10px; flex-wrap:wrap; gap:8px;">
        <div>Ранг: <b style="color:#ecc94b; font-size:14px;">${getRankTitle(prof.stars)}</b></div>
        <div>Матчей: <b>${total}</b> | Побед: <b style="color:#68d391;">${wins}</b> | Винрейт: <b style="color:#90cdf4;">${winrate}%</b></div>
      </div>
      <div style="font-weight:bold; color:#fbd38d; font-size:12px;">История последних боёв (до 50 матчей):</div>
    `;

    if (total === 0) {
      html += `<div style="color:#a0aec0; font-size:12px; padding:10px;">Пока нет сыгранных матчей. Сыграй первый бой — результат запишется сюда автоматически!</div>`;
    } else {
      prof.matches.forEach(m => {
        const resColor = m.won ? '#48bb78' : '#f56565';
        const resText = m.won ? 'ПОБЕДА' : 'ПОРАЖЕНИЕ';
        html += `
          <div style="display:flex; justify-content:space-between; align-items:center; background:#1a202c; border-left:4px solid ${resColor}; border-radius:6px; padding:7px 10px; font-size:11px;">
            <div>
              <b style="color:${resColor};">${resText}</b> — <b style="color:#ecc94b;">${m.heroName}</b> <span style="color:#90cdf4;">(${m.mode})</span>
              <div style="color:#a0aec0; font-size:10px;">Карта: ${m.mapName} • Дата: ${m.date}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-weight:bold; font-size:12px;">K/D/A: ${m.kda}</div>
              <div style="color:#cbd5e0; font-size:10px;">Время: ${m.duration}</div>
            </div>
          </div>`;
      });
    }
    panel.innerHTML = html;
  }

  initProfileTab();
})();
