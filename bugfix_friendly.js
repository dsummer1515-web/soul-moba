// Фикс: уникальные составы в каждом матче, лес остаётся игроку-леснику, умные ульты и защита от огня по своим
(function() {
  if (GAME_DATA.heroes.niki?.skills[2]) {
    GAME_DATA.heroes.niki.skills[2].desc = 'Станит врагов на 3с и даёт +20% бег и ск. атаки союзникам на 10с.';
  }

  function shuffle(arr) {
    const a = Array.from(arr);
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  // 1. Честный случайный драфт 10 уникальных героев из 40 без повторов
  engine._spawnTeams = function(playerConfig) {
    const allIds = shuffle(Object.keys(GAME_DATA.heroes));
    const pHeroId = playerConfig.heroId || 'shido';
    const pHero = GAME_DATA.heroes[pHeroId];
    const used = new Set([pHeroId]);

    const roleSlots = [
      { lane: 'top', role: 'Боец' },
      { lane: 'mid', role: 'Маг' },
      { lane: 'bot', role: 'Стрелок' },
      { lane: 'bot', role: 'Поддержка' },
      { lane: 'jungle', role: 'Убийца' }
    ];

    const pickUnique = (slot) => {
      let pick = allIds.find(id => !used.has(id) && GAME_DATA.heroes[id].role === slot.role);
      if (!pick) pick = allIds.find(id => !used.has(id) && GAME_DATA.heroes[id].lane === slot.lane);
      if (!pick) pick = allIds.find(id => !used.has(id));
      used.add(pick);
      return pick;
    };

    // Определяем слот игрока, чтобы бот не дублировал его роль/лес
    let playerSlotIdx = roleSlots.findIndex(s => s.role === pHero.role);
    if (playerSlotIdx === -1) playerSlotIdx = roleSlots.findIndex(s => s.lane === pHero.lane);
    if (playerSlotIdx === -1) playerSlotIdx = 0;

    roleSlots.forEach((slot, idx) => {
      if (idx === playerSlotIdx) {
        const pLane = pHero.isJungler ? 'jungle' : pHero.lane;
        this.state.heroes.push(this._createHero(pHeroId, 'blue', true, pLane, playerConfig));
      } else {
        const bId = pickUnique(slot);
        this.state.heroes.push(this._createHero(bId, 'blue', false, slot.lane, null));
      }
    });

    roleSlots.forEach(slot => {
      const rId = pickUnique(slot);
      this.state.heroes.push(this._createHero(rId, 'red', false, slot.lane, null));
    });
  };

  // 2. Умные ульты ботов + запрет стана/замедления по союзникам
  const prevCast = engine._tryCastSkill.bind(engine);
  engine._tryCastSkill = function(h, idx, aimX, aimY) {
    const skill = h.skills.at(idx);

    if (!h.isPlayer && skill) {
      if (skill.type === 'global_nuke') {
        if (this.state.time < 120) return;
        const lowEnemy = this.state.heroes.some(e => e.team !== h.team && e.deadTimer <= 0 && (e.hp / e.maxHp) < 0.32);
        if (!lowEnemy) return;
      }
      if (skill.type === 'global_heal' || skill.type === 'global_shield') {
        const lowAlly = this.state.heroes.some(a => a.team === h.team && a.deadTimer <= 0 && (a.hp / a.maxHp) < 0.45);
        if (!lowAlly) return;
      }
    }

    const prevZonesLen = this.state.zones.length;
    const alliesBefore = this.state.heroes
      .filter(a => a.team === h.team)
      .map(a => ({ hero: a, stunCount: a.buffs.filter(b => b.type === 'stun' || b.type === 'slow').length }));

    prevCast(h, idx, aimX, aimY);

    alliesBefore.forEach(({ hero, stunCount }) => {
      let seen = 0;
      hero.buffs = hero.buffs.filter(b => {
        if (b.type === 'stun' || b.type === 'slow') {
          seen++;
          return seen <= stunCount;
        }
        return true;
      });
    });

    for (let i = prevZonesLen; i < this.state.zones.length; i++) {
      this.state.zones[i].ownerTeam = h.team;
    }
  };

  // 3. Неуязвимость на родной базе и запрет урона по своим
  const prevDealDamage = engine._dealDamage.bind(engine);
  engine._dealDamage = function(attacker, target, rawDmg, isSkill) {
    if (!attacker || !target) return;
    if (attacker.team && target.team && attacker.team === target.team) return;
    if (attacker.id && target.id && attacker.id === target.id) return;
    if (target.heroId && Math.hypot(target.x - target.spawnX, target.y - target.spawnY) < 240) return;
    prevDealDamage(attacker, target, rawDmg, isSkill);
  };
})();
