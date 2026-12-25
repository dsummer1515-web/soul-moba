// Механика многоступенчатых рывков как у Джой из MLBB (Руно 2н, Акира 3н, Шидо 2н, Дон Ульт)
(function() {
  const MULTI_CONFIG = {
    'runo_1': { steps: [
      { dist: 150, dmg: 600, slow: 0.4, slowDur: 0.2 },
      { dist: 150, dmg: 600, slow: 0.4, slowDur: 0.2 }
    ]},
    'akira_2': { steps: [
      { dist: 150, dmg: 550, slow: 0.2, slowDur: 0.3 },
      { dist: 150, dmg: 550, slow: 0.2, slowDur: 0.3 }
    ]},
    'shido_1': { endPoint: true, hitRadius: 26, steps: [
      { dist: 100, dmg: 100, markBonus: 0.10, markDur: 2 },
      { dist: 100, dmg: 100, markBonus: 0.10, markDur: 2 }
    ]},
    'don_3': { steps: [
      { dist: 120, dmg: 0, slow: 0.20, slowDur: 1.0 },
      { dist: 120, dmg: 2000 },
      { dist: 140, dmg: 500 }
    ]}
  };

  Object.entries(MULTI_CONFIG).forEach(([key, cfg]) => {
    const [hId, idxStr] = key.split('_');
    const sk = GAME_DATA.heroes[hId]?.skills[Number(idxStr)];
    if (sk) {
      sk.joyConfig = cfg;
      sk.dashMode = cfg.endPoint ? 'end_point' : 'full_line';
      sk.hitRadius = cfg.hitRadius || 26;
    }
  });

  const prevCast = engine._tryCastSkill.bind(engine);
  engine._tryCastSkill = function(h, idx, aimX, aimY) {
    const skill = h.skills.at(idx);
    if (!skill || !skill.joyConfig) return prevCast(h, idx, aimX, aimY);
    if (h.deadTimer > 0 || skill.cdLeft > 0) return;
    const st = this.getHeroStats(h);
    if (st.stunned) return;

    const blocked = this.state.zones.some(z => z.blockDash && z.ownerTeam !== h.team && Math.hypot(h.x - z.x, h.y - z.y) <= z.r);
    if (blocked) {
      if (h.isPlayer) this._addFloatText(h.x, h.y - 30, 'РЫВОК ЗАБЛОКИРОВАН!', '#fc8181');
      return;
    }

    const chargeIdx = skill.joyCharge || 0;
    const step = skill.joyConfig.steps[chargeIdx];
    const maxD = step.dist;
    const hasAim = aimX !== undefined && aimY !== undefined && Math.hypot(aimX, aimY) > 0.08;
    let dashDist = maxD;

    if (hasAim) {
      h.facing = Math.atan2(aimY, aimX);
      dashDist = skill.joyConfig.endPoint ? Math.max(20, Math.min(1, Math.hypot(aimX, aimY)) * maxD) : maxD;
    } else {
      const t = this._findNearestTarget(h, maxD + 30, true);
      if (t) {
        h.facing = Math.atan2(t.y - h.y, t.x - h.x);
        if (skill.joyConfig.endPoint) dashDist = Math.min(maxD, Math.hypot(t.x - h.x, t.y - h.y));
      }
    }

    const mult = 1 + st.skillDmg + st.dashDmg + ((h.inBush || h.stealthed) ? st.ambushDmg : 0);
    const fx = Math.cos(h.facing), fy = Math.sin(h.facing);

    if (skill.joyConfig.endPoint) {
      const endX = this._clampMap(h.x + fx * dashDist), endY = this._clampMap(h.y + fy * dashDist);
      this.state.zones.push({ x: (h.x + endX) / 2, y: (h.y + endY) / 2, r: 16, color: 'rgba(183,148,244,0.3)', dur: 0.2 });
      this.state.zones.push({ x: endX, y: endY, r: (skill.hitRadius || 26) + 6, color: 'rgba(236,201,75,0.55)', dur: 0.25 });
      h.x = endX; h.y = endY;
      this._getEnemiesInRadius(h, endX, endY, skill.hitRadius || 26).forEach(hit => {
        if (step.dmg > 0) this._dealDamage(h, hit, step.dmg * mult, true);
        if (hit.buffs && step.markBonus) hit.buffs.push({ type: 'shidoMark', ownerId: h.id, val: step.markBonus, dur: step.markDur || 2 });
      });
    } else {
      this._performDash(h, fx, fy, dashDist, (step.dmg || 0) * mult, e => {
        if (e.buffs && step.slow) e.buffs.push({ type: 'slow', val: step.slow, dur: step.slowDur });
      });
    }

    const nextCharge = chargeIdx + 1;
    if (nextCharge < skill.joyConfig.steps.length) {
      skill.joyCharge = nextCharge;
      skill.joyWindow = 4.0;
      skill.cdLeft = 0.5;
      if (h.isPlayer) this._addFloatText(h.x, h.y - 34, `ЗАРЯД ${nextCharge + 1}/${skill.joyConfig.steps.length}`, '#ecc94b');
    } else {
      skill.joyCharge = 0;
      skill.joyWindow = 0;
      skill.cdLeft = skill.cd * (1 - st.cdr);
    }
  };

  const prevUpdate = engine.update.bind(engine);
  engine.update = function(dt) {
    prevUpdate(dt);
    this.state.heroes.forEach(h => {
      h.skills.forEach(sk => {
        if (sk.joyCharge > 0) {
          sk.joyWindow -= dt;
          if (sk.joyWindow <= 0) {
            sk.joyCharge = 0;
            sk.joyWindow = 0;
            sk.cdLeft = sk.cd * (1 - this.getHeroStats(h).cdr);
          }
        }
      });
    });
  };
})();
