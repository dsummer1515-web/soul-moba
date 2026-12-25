// Радиусы атаки башен/тронов, обзор крипов у башен и фиолетовая линия пуша Лорда на миникарте
(function() {
  const prevRenderWorld = renderWorld;

  function drawLaneOnMinimap(lane, size) {
    ctx.beginPath();
    if (lane === 'top') {
      ctx.moveTo(8, size - 8);
      ctx.lineTo(8, 8);
      ctx.lineTo(size - 8, 8);
    } else if (lane === 'bot') {
      ctx.moveTo(8, size - 8);
      ctx.lineTo(size - 8, size - 8);
      ctx.lineTo(size - 8, 8);
    } else {
      ctx.moveTo(8, size - 8);
      ctx.lineTo(size - 8, 8);
    }
    ctx.stroke();
  }

  renderWorld = function() {
    prevRenderWorld();

    const st = engine.state;
    const p = getPlayerHero();
    if (!st || !p) return;

    const S = engine.MAP_SIZE, W = canvas.width, H = canvas.height;
    let camTarget = p;
    if (p.deadTimer > 0) {
      const aliveAllies = st.heroes.filter(h => h.team === p.team && h.deadTimer <= 0);
      if (aliveAllies.length > 0) camTarget = aliveAllies[0];
    }
    const camX = Math.max(0, Math.min(S - W, camTarget.x - W / 2));
    const camY = Math.max(0, Math.min(S - H, camTarget.y - H / 2));

    // 1. Круги радиуса атаки всех башен и Тронов на карте
    ctx.save();
    ctx.translate(-camX, -camY);

    const structures = [...st.towers, ...st.thrones].filter(t => t.hp > 0);
    structures.forEach(t => {
      if (t.x + t.range < camX || t.x - t.range > camX + W || t.y + t.range < camY || t.y - t.range > camY + H) return;

      const isAlly = t.team === p.team;
      const distToPlayer = Math.hypot(p.x - t.x, p.y - t.y);
      const playerInside = !isAlly && p.deadTimer <= 0 && distToPlayer <= t.range + (p.r || 20);

      ctx.beginPath();
      ctx.arc(t.x, t.y, t.range, 0, Math.PI * 2);

      if (isAlly) {
        ctx.fillStyle = 'rgba(66, 153, 225, 0.06)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(99, 179, 237, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 6]);
        ctx.stroke();
      } else if (playerInside) {
        ctx.fillStyle = 'rgba(245, 101, 101, 0.16)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(252, 129, 129, 0.92)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([]);
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(229, 62, 62, 0.07)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(245, 101, 101, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([8, 6]);
        ctx.stroke();
      }
    });

    ctx.restore();

    // 2. Отрисовка на миникарте: фиолетовая линия пуша Лорда + вражеские крипы у союзных башен
    const size = 124, pad = 8, scale = size / S;
    const pulse = 0.5 + 0.5 * Math.sin(st.time * 8);

    ctx.save();
    ctx.translate(pad, pad);

    // Фиолетовая подсветка линии, которую пушит призванный Лорд (чей бы он ни был)
    const summonedLords = st.minions.filter(m => m.isSummonedLord && m.hp > 0);
    summonedLords.forEach(lord => {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = `rgba(159, 122, 234, ${0.42 + pulse * 0.25})`;
      ctx.lineWidth = 6;
      drawLaneOnMinimap(lord.lane || 'mid', size);

      ctx.strokeStyle = '#d6bcfa';
      ctx.lineWidth = 2;
      drawLaneOnMinimap(lord.lane || 'mid', size);
      ctx.restore();

      // Иконка самого Лорда на миникарте видна всегда
      const lx = lord.x * scale, ly = lord.y * scale;
      ctx.fillStyle = '#9f7aea';
      ctx.beginPath();
      ctx.arc(lx, ly, 5.5 + pulse * 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = lord.team === p.team ? '#ecc94b' : '#fc8181';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    });

    // Обзор на вражеских крипов, бьющих союзные башни и Трон
    const allyStructs = structures.filter(t => t.team === p.team);
    const attackingMinions = st.minions.filter(m =>
      !m.isSummonedLord && m.team !== p.team && m.hp > 0 &&
      allyStructs.some(t => Math.hypot(m.x - t.x, m.y - t.y) <= t.range + 90)
    );

    if (attackingMinions.length > 0) {
      allyStructs.forEach(t => {
        const underAttack = attackingMinions.some(m => Math.hypot(m.x - t.x, m.y - t.y) <= t.range + 90);
        if (underAttack) {
          ctx.strokeStyle = `rgba(252, 129, 129, ${0.45 + pulse * 0.55})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(t.x * scale, t.y * scale, 6 + pulse * 3, 0, Math.PI * 2);
          ctx.stroke();
        }
      });

      attackingMinions.forEach(m => {
        ctx.fillStyle = '#fc8181';
        ctx.beginPath();
        ctx.arc(m.x * scale, m.y * scale, 2.2, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    ctx.restore();
  };
})();
