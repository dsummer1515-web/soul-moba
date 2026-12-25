// Режим сложности ботов: 'normal' (Обычный) и 'pro' (Киберспорт)
(function() {
  window.botDifficulty = 'normal';

  // Добавляем кнопку переключения сложности прямо в шапку лобби рядом с "В БОЙ 5x5"
  const headerBar = document.querySelector('#lobby-screen .header-bar');
  const playBtn = document.querySelector('#lobby-screen .play-btn');
  if (headerBar && playBtn && !document.getElementById('btn-bot-diff')) {
    const diffBtn = document.createElement('button');
    diffBtn.id = 'btn-bot-diff';
    diffBtn.className = 'tab-btn';
    diffBtn.style.cssText = 'border-color:#68d391; color:#68d391;';
    diffBtn.textContent = 'ИИ: Обычный';
    diffBtn.onclick = () => {
      window.botDifficulty = window.botDifficulty === 'normal' ? 'pro' : 'normal';
      diffBtn.textContent = window.botDifficulty === 'pro' ? 'ИИ: КИБЕРСПОРТ' : 'ИИ: Обычный';
      diffBtn.style.borderColor = window.botDifficulty === 'pro' ? '#f56565' : '#68d391';
      diffBtn.style.color = window.botDifficulty === 'pro' ? '#fc8181' : '#68d391';
      diffBtn.style.background = window.botDifficulty === 'pro' ? '#4a1d1d' : '#2d3748';
    };
    headerBar.insertBefore(diffBtn, playBtn);
  }

  // Приоритетный фокус целей для киберспорт-ботов (тонкие герои и цели с низким ХП)
  function findProTarget(bot, range) {
    const enemies = engine._getAllEnemies(bot).filter(e => Math.hypot(e.x - bot.x, e.y - bot.y) <= range + (e.r || 15));
    if (!enemies.length) return null;

    enemies.sort((a, b) => {
      const score = ent => {
        let s = Math.hypot(ent.x - bot.x, ent.y - bot.y);
        if (ent.heroId) {
          s -= 400; // Герои всегда важнее миньонов
          if (ent.role === 'Стрелок' || ent.role === 'Маг') s -= 180; // Фокус в керри и мидера
          if (ent.hp / ent.maxHp < 0.35) s -= 250; // Добивание подранков
        }
        return s;
      };
      return score(a) - score(b);
    });
    return enemies.at(0);
  }
  const origBotAI = engine._updateBotAI.bind(engine);
  engine._updateBotAI = function(bot) {
    if (window.botDifficulty !== 'pro') return origBotAI(bot);

    // Мгновенная закупка предметов по билду
    if (bot.items.length < 8 && bot.plannedBuild.at(bot.items.length)) {
      this._buyItem(bot, bot.plannedBuild.at(bot.items.length));
    }

    // Отступление на базу при низком ХП (порог 30%)
    if (bot.hp < bot.maxHp * 0.30) {
      const dx = bot.spawnX - bot.x, dy = bot.spawnY - bot.y, d = Math.hypot(dx, dy);
      if (d > 40) { bot.input.mx = dx / d; bot.input.my = dy / d; }
      return;
    }

    // Уклонение от опасных вражеских зон урона (ульт и AoE)
    const dangerZone = this.state.zones.find(z => z.dotOwner && z.dotOwner.team !== bot.team && Math.hypot(bot.x - z.x, bot.y - z.y) < z.r + 25);
    if (dangerZone) {
      const ang = Math.atan2(bot.y - dangerZone.y, bot.x - dangerZone.x);
      bot.input.mx = Math.cos(ang); bot.input.my = Math.sin(ang);
      return;
    }

    // Макро-логика лесника-киберспортсмена: фарм -> ганг -> контрджангл -> Лорд
    if (bot.lane === 'jungle') {
      const gankTarget = findProTarget(bot, 520);
      if (gankTarget && gankTarget.heroId) { engagePro(bot, gankTarget); return; }
      if (this.state.lord && this.state.lord.alive && this.state.time > 300) { engagePro(bot, this.state.lord); return; }
      const camps = this.state.jungleCamps.filter(c => c.alive).sort((a, b) => Math.hypot(a.x - bot.x, a.y - bot.y) - Math.hypot(b.x - bot.x, b.y - bot.y));
      if (camps.length > 0) { engagePro(bot, camps.at(0)); return; }
    }

    const target = findProTarget(bot, 480);
    if (target) engagePro(bot, target);
    else {
      const wp = this._getNextLaneWaypoint(bot);
      const dx = wp.x - bot.x, dy = wp.y - bot.y, d = Math.hypot(dx, dy);
      if (d > 20) { bot.input.mx = dx / d; bot.input.my = dy / d; }
    }
  };

  function engagePro(bot, target) {
    const dx = target.x - bot.x, dy = target.y - bot.y, d = Math.hypot(dx, dy);
    const isRanged = bot.atkRange > 140;

    // Кайт для стрелков и магов: если враг подошёл ближе 65% дальности — отходим назад во время стрельбы
    if (isRanged && target.heroId && d < bot.atkRange * 0.65) {
      bot.input.mx = -dx / d;
      bot.input.my = -dy / d;
    } else if (d > bot.atkRange * 0.88) {
      bot.input.mx = dx / d;
      bot.input.my = dy / d;
    } else {
      bot.input.mx = 0;
      bot.input.my = 0;
    }

    if (d <= bot.atkRange + 35) {
      bot.facing = Math.atan2(dy, dx);
      engine._tryBasicAttack(bot);
    }

    // Полный комбо-прокаст всех готовых навыков подряд (с предиктом по направлению движения цели)
    if (target.heroId || target.isLord || (target.isJungle && target.kind !== 'small')) {
      for (let i = 0; i < bot.skills.length; i++) {
        const sk = bot.skills.at(i);
        if (sk.cdLeft <= 0 && d <= (sk.range || sk.dist || 260) + 20) {
          const predX = target.x + (target.input ? target.input.mx * 35 : 0);
          const predY = target.y + (target.input ? target.input.my * 35 : 0);
          const aimAng = Math.atan2(predY - bot.y, predX - bot.x);
          engine._tryCastSkill(bot, i, Math.cos(aimAng), Math.sin(aimAng));
        }
      }
    }
  }
})();
