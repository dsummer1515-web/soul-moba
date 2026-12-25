class MobaEngine {
  constructor() {
    this.MAP_SIZE = 4800;
    this.state = null;
    this.nextId = 1;
    this._patchHeroesToMatchDescriptions();
  }

  _patchHeroesToMatchDescriptions() {
    if (typeof GAME_DATA === 'undefined' || !GAME_DATA.heroes) return;
    const H = GAME_DATA.heroes;
    // Приводим навыки всех героев в 100% соответствие с их описанием
    if (H.shido?.skills[1]) {
      H.shido.skills[1].name = '2н: Точечный выпад';
      H.shido.skills[1].desc = 'Используется дважды: 100 ур. только при попадании конечной точкой рывка.';
      H.shido.skills[1].dashMode = 'end_point';
      H.shido.skills[1].recast = true;
      H.shido.skills[1].dmg = 100;
      H.shido.skills[1].dist = 100;
      H.shido.skills[1].hitRadius = 26;
    }
    if (H.vex?.skills[1]) H.vex.skills[1].pull = true;
    if (H.vex?.skills[2]) H.vex.skills[2].shieldHp = 400;
    if (H.ignis?.skills[2]) H.ignis.skills[2].spdBonus = 0.15;
    if (H.morgana?.skills[3]) H.morgana.skills[3].healSelf = 500;
    if (H.kronos?.skills[2]) H.kronos.skills[2].healSelf = 350;
    if (H.kai?.skills[3]) H.kai.skills[3].spdBonus = 0.15;
    if (H.raven?.skills[3]) H.raven.skills[3].healSelf = 400;
    if (H.fenrir?.skills[3]) H.fenrir.skills[3].spdBonus = 0.15;
    if (H.kassi?.skills[1]) { H.kassi.skills[1].slow = 0.30; H.kassi.skills[1].slowDur = 1.5; }
    if (H.silvia?.skills[2]) H.silvia.skills[2].atkSpdBonus = 0.20;
    if (H.silvia?.skills[3]) { H.silvia.skills[3].type = 'skillshot_stun'; H.silvia.skills[3].stunDur = 2.0; }
    if (H.brut?.skills[0]) { H.brut.skills[0].type = 'skillshot_stun'; H.brut.skills[0].stunDur = 0.8; }
    if (H.bastion?.skills[0]) { H.bastion.skills[0].vuln = 0.15; H.bastion.skills[0].vulnDur = 3.0; }
    if (H.bastion?.skills[1]) { H.bastion.skills[1].dr = 0.40; H.bastion.skills[1].drDur = 2.5; }
    if (H.bastion?.skills[3]) { H.bastion.skills[3].dr = 0.75; H.bastion.skills[3].drDur = 4.0; }
    if (H.kraken?.skills[1]) H.kraken.skills[1].healSelf = 800;
    if (H.valkyrie?.skills[2]) H.valkyrie.skills[2].atkPctBonus = 0.15;
    if (H.hector?.skills[3]) { H.hector.skills[3].atkPctBonus = 0.30; H.hector.skills[3].buffDur = 5.0; }
    if (H.drako?.skills[3]) { H.drako.skills[3].atkPctBonus = 0.30; H.drako.skills[3].skillBonus = 0.30; }
    if (H.oracle?.skills[0]) H.oracle.skills[0].healAlly = 300;
    if (H.oracle?.skills[3]) { H.oracle.skills[3].dr = 0.40; H.oracle.skills[3].drDur = 3.0; }
    if (H.bard?.skills[1]) { H.bard.skills[1].spdBonus = 0.15; H.bard.skills[1].spdDur = 4.0; }
    if (H.ares?.skills[3]) H.ares.skills[3].blockDash = true;
    if (H.valkyrie?.skills[3]) H.valkyrie.skills[3].blockDash = true;
  }

  uid() { return this.nextId++; }

  calcRuneStats(heroId, selectedRunes) {
    const hero = GAME_DATA.heroes[heroId];
    const caps = GAME_DATA.roleRuneCaps[hero.role] || {};
    const raw = { spdPct: 0, cdr: 0, hp: 0, dr: 0, vamp: 0, atkSpd: 0, skillDmg: 0 };
    (selectedRunes || Array.of()).forEach(rId => {
      const mod = GAME_DATA.runeModules.find(m => m.id === rId);
      if (mod) raw[mod.stat] = (raw[mod.stat] || 0) + mod.val;
    });
    const finalStats = {};
    for (const k in raw) {
      finalStats[k] = caps[k] !== undefined ? Math.min(raw[k], caps[k]) : raw[k];
    }
    return finalStats;
  }

  initMatch(playerConfig) {
    this.nextId = 1;
    const mapId = playerConfig.mapId || 'emerald';
    const lordPos = mapId === 'ruins' ? { x: 2400, y: 2400 } : (mapId === 'shadow' ? { x: 1450, y: 1450 } : { x: 1750, y: 1750 });
    const state = {
      mapId, time: 0, winner: null, score: { blue: 0, red: 0 },
      heroes: Array.of(), towers: Array.of(), thrones: Array.of(), minions: Array.of(),
      jungleCamps: Array.of(), lord: null, lordPos, bushes: Array.of(), trees: Array.of(),
      portals: Array.of(), shadowAltar: null, decoys: Array.of(), projectiles: Array.of(),
      zones: Array.of(), texts: Array.of(), delayedActions: Array.of(), waveTimer: 5, lordRespawnTimer: 300
    };
    this.state = state;
    this._buildMapGeometry(mapId);
    this._spawnStructures();
    this._spawnJungle(mapId);
    this._spawnTeams(playerConfig);
    return state;
  }
  _buildMapGeometry(mapId) {
    const S = this.MAP_SIZE;
    const bushes = Array.of(
      { x: 420, y: 1600 }, { x: 420, y: 2800 }, { x: 1600, y: 420 }, { x: 2800, y: 420 },
      { x: 4380, y: 1600 }, { x: 4380, y: 2800 }, { x: 1600, y: 4380 }, { x: 2800, y: 4380 },
      { x: 1950, y: 2550 }, { x: 2850, y: 2250 }, { x: 1100, y: 1200 }, { x: 3500, y: 3500 }
    );

    if (mapId === 'ruins') {
      this.state.portals.push({ id: 'tp_top', kind: 'teleport', x: 550, y: 550, tx: 4250, ty: 4250, r: 55 });
      this.state.portals.push({ id: 'tp_bot', kind: 'teleport', x: 4250, y: 4250, tx: 550, ty: 550, r: 55 });
      bushes.push({ x: 2150, y: 2150 }, { x: 2650, y: 2150 }, { x: 2150, y: 2650 }, { x: 2650, y: 2650 });
    } else if (mapId === 'shadow') {
      const shadowCluster = Array.of(
        { x: 850, y: 850 }, { x: 1050, y: 850 }, { x: 1250, y: 850 }, { x: 1450, y: 950 },
        { x: 850, y: 1150 }, { x: 850, y: 1350 }, { x: 1150, y: 1450 }, { x: 1350, y: 1650 },
        { x: 1650, y: 1150 }, { x: 1850, y: 1150 }, { x: 1750, y: 1450 }, { x: 1200, y: 1900 }
      );
      shadowCluster.forEach(pt => bushes.push(pt));
      this.state.portals.push(
        { id: 'rift_1', kind: 'rift', x: 950, y: 950, r: 50 },
        { id: 'rift_2', kind: 'rift', x: 1750, y: 950, r: 50 },
        { id: 'rift_3', kind: 'rift', x: 950, y: 1750, r: 50 },
        { id: 'rift_4', kind: 'rift', x: 1850, y: 1650, r: 50 }
      );
      this.state.shadowAltar = { x: 1300, y: 1300, r: 65, activeTeam: null, timer: 0, progress: 0 };
    }

    bushes.forEach(pt => this.state.bushes.push({ x: pt.x, y: pt.y, r: 95 }));

    for (let i = 0; i < 95; i++) {
      const tx = 450 + ((i * 397) % (S - 900));
      const ty = 450 + ((i * 613) % (S - 900));
      const onTop = ty < 390 && tx < S - 390;
      const onBot = tx > S - 390 && ty > 390;
      const onMid = Math.abs((tx + ty) - S) < 250;
      const onLord = Math.hypot(tx - this.state.lordPos.x, ty - this.state.lordPos.y) < 270;
      if (!onTop && !onBot && !onMid && !onLord) this.state.trees.push({ x: tx, y: ty });
    }
  }

  _spawnStructures() {
    const S = this.MAP_SIZE;
    this.state.thrones.push({ id: this.uid(), team: 'blue', x: 260, y: S - 260, hp: 26000, maxHp: 26000, r: 58, atk: 340, range: 290, cd: 0 });
    this.state.thrones.push({ id: this.uid(), team: 'red',  x: S - 260, y: 260, hp: 26000, maxHp: 26000, r: 58, atk: 340, range: 290, cd: 0 });

    const towerSpecs = Array.of(
      { team: 'blue', lane: 'top', tier: 1, x: 240, y: 1450 }, { team: 'blue', lane: 'top', tier: 2, x: 240, y: 2650 }, { team: 'blue', lane: 'top', tier: 3, x: 240, y: 3850 },
      { team: 'red',  lane: 'top', tier: 1, x: 3350, y: 240 }, { team: 'red',  lane: 'top', tier: 2, x: 2150, y: 240 }, { team: 'red',  lane: 'top', tier: 3, x: 950,  y: 240 },
      { team: 'blue', lane: 'mid', tier: 1, x: 1850, y: S - 1850 }, { team: 'blue', lane: 'mid', tier: 2, x: 1300, y: S - 1300 }, { team: 'blue', lane: 'mid', tier: 3, x: 750,  y: S - 750 },
      { team: 'red',  lane: 'mid', tier: 1, x: S - 1850, y: 1850 }, { team: 'red',  lane: 'mid', tier: 2, x: S - 1300, y: 1300 }, { team: 'red',  lane: 'mid', tier: 3, x: S - 750,  y: 750 },
      { team: 'blue', lane: 'bot', tier: 1, x: 3350, y: S - 240 }, { team: 'blue', lane: 'bot', tier: 2, x: 2150, y: S - 240 }, { team: 'blue', lane: 'bot', tier: 3, x: 950,  y: S - 240 },
      { team: 'red',  lane: 'bot', tier: 1, x: S - 240, y: 1450 }, { team: 'red',  lane: 'bot', tier: 2, x: S - 240, y: 2650 }, { team: 'red',  lane: 'bot', tier: 3, x: S - 240, y: 3850 }
    );
    towerSpecs.forEach(t => this.state.towers.push({ id: this.uid(), ...t, hp: 12500, maxHp: 12500, r: 34, atk: 280, range: 270, cd: 0 }));
  }

  _spawnJungle(mapId) {
    const camps = Array.of(
      { side: 'blue', kind: 'small',    name: 'Лесной волк',   x: 750,  y: 3400, hp: 1600, atk: 90,  gold: 90,  heal: 250,  xp: 120, respawnCd: 35 },
      { side: 'blue', kind: 'small',    name: 'Лесной волк',   x: 1450, y: 4100, hp: 1600, atk: 90,  gold: 90,  heal: 250,  xp: 120, respawnCd: 35 },
      { side: 'blue', kind: 'small',    name: 'Лесной волк',   x: 1950, y: 3150, hp: 1600, atk: 90,  gold: 90,  heal: 250,  xp: 120, respawnCd: 35 },
      { side: 'blue', kind: 'buff_cdr', name: 'Синий Страж',   x: 950,  y: 2750, hp: 3800, atk: 150, gold: 180, heal: 450,  xp: 260, respawnCd: 90 },
      { side: 'blue', kind: 'buff_atk', name: 'Красный Страж', x: 2150, y: 3850, hp: 3800, atk: 150, gold: 180, heal: 450,  xp: 260, respawnCd: 90 },
      { side: 'blue', kind: 'ancient',  name: 'Древний Титан', x: 1350, y: 3450, hp: 9500, atk: 220, gold: 550, heal: 1000, xp: 600, respawnCd: 600 },
      { side: 'red',  kind: 'small',    name: 'Лесной волк',   x: 4050, y: 1400, hp: 1600, atk: 90,  gold: 90,  heal: 250,  xp: 120, respawnCd: 35 },
      { side: 'red',  kind: 'small',    name: 'Лесной волк',   x: 3350, y: 700,  hp: 1600, atk: 90,  gold: 90,  heal: 250,  xp: 120, respawnCd: 35 },
      { side: 'red',  kind: 'small',    name: 'Лесной волк',   x: 2850, y: 1650, hp: 1600, atk: 90,  gold: 90,  heal: 250,  xp: 120, respawnCd: 35 },
      { side: 'red',  kind: 'buff_cdr', name: 'Синий Страж',   x: 3850, y: 2050, hp: 3800, atk: 150, gold: 180, heal: 450,  xp: 260, respawnCd: 90 },
      { side: 'red',  kind: 'buff_atk', name: 'Красный Страж', x: 2650, y: 950,  hp: 3800, atk: 150, gold: 180, heal: 450,  xp: 260, respawnCd: 90 },
      { side: 'red',  kind: 'ancient',  name: 'Древний Титан', x: mapId === 'shadow' ? 800 : 3450, y: mapId === 'shadow' ? 800 : 1350, hp: 9500, atk: 220, gold: 550, heal: 1000, xp: 600, respawnCd: 600 }
    );
    camps.forEach(c => {
      this.state.jungleCamps.push({
        id: this.uid(), isJungle: true, ...c, homeX: c.x, homeY: c.y, maxHp: c.hp,
        goldReward: c.gold, healReward: c.heal, xpReward: c.xp,
        r: c.kind === 'ancient' ? 36 : (c.kind === 'small' ? 20 : 28), cd: 0, respawn: 0, alive: true
      });
    });
  }

  _spawnLord() {
    const lp = this.state.lordPos;
    this.state.lord = {
      id: this.uid(), isLord: true, team: 'neutral', homeX: lp.x, homeY: lp.y, x: lp.x, y: lp.y,
      hp: 16500, maxHp: 16500, atk: 260, r: 42, cd: 0, alive: true, lane: 'mid'
    };
    this._addFloatText(lp.x, lp.y - 50, 'ЛОРД ПРИБЫЛ В ЛЕС!', '#ecc94b');
  }

  _spawnTeams(playerConfig) {
    const allIds = Object.keys(GAME_DATA.heroes);
    const pHeroId = playerConfig.heroId || 'shido';
    const pHero = GAME_DATA.heroes[pHeroId];
    const lanes = Array.of('top', 'mid', 'bot', 'bot', 'jungle');
    const pickByLane = (lane, exclude) => allIds.find(id => !exclude.includes(id) && GAME_DATA.heroes[id].lane === lane) || allIds.find(id => !exclude.includes(id));

    const bluePool = Array.of();
    const redPool = Array.of();
    lanes.forEach((ln, idx) => {
      if (idx === 0 && pHero.lane === ln) bluePool.push(pHeroId);
      else if (!bluePool.includes(pHeroId) && pHero.lane === ln) bluePool.push(pHeroId);
      else bluePool.push(pickByLane(ln, bluePool));
    });
    if (!bluePool.includes(pHeroId)) bluePool.splice(0, 1, pHeroId);

    lanes.forEach(ln => {
      const candidates = allIds.filter(id => !redPool.includes(id) && GAME_DATA.heroes[id].lane === ln);
      redPool.push(candidates.at(-1) || pickByLane(ln, redPool));
    });

    bluePool.forEach((hId, idx) => {
      const isPlayer = hId === pHeroId;
      const lane = isPlayer ? pHero.lane : lanes.at(idx);
      this.state.heroes.push(this._createHero(hId, 'blue', isPlayer, lane, isPlayer ? playerConfig : null));
    });
    redPool.forEach((hId, idx) => {
      this.state.heroes.push(this._createHero(hId, 'red', false, lanes.at(idx), null));
    });
  }
  _createHero(heroId, team, isPlayer, lane, config) {
    const base = GAME_DATA.heroes[heroId];
    const S = this.MAP_SIZE;
    const spawnX = team === 'blue' ? 220 + Math.random() * 140 : S - 220 - Math.random() * 140;
    const spawnY = team === 'blue' ? S - 220 - Math.random() * 140 : 220 + Math.random() * 140;
    const runeStats = config ? this.calcRuneStats(heroId, config.runes) : { spdPct: 0.03, cdr: 0.05, hp: 300, dr: 0.02, vamp: 0.04, atkSpd: 0.04, skillDmg: 0.03 };

    return {
      id: this.uid(), heroId, name: base.name, role: base.role, isJungler: base.isJungler,
      team, isPlayer, lane, spawnX, spawnY, x: spawnX, y: spawnY, r: 22,
      facing: team === 'blue' ? -Math.PI / 4 : (3 * Math.PI) / 4,
      level: 1, xp: 0, nextXp: 300,
      hp: base.hp + (runeStats.hp || 0), maxHp: base.hp + (runeStats.hp || 0),
      baseHp: base.hp, baseSpeed: Math.round(base.speed * 0.80), baseAtk: base.atk,
      atkRange: base.atkRange, baseAtkCd: base.atkCd, atkTimer: 0,
      gold: 500, kills: 0, deaths: 0, assists: 0, recentAttackers: Array.of(),
      deadTimer: 0, spottedTimer: 0, portalCd: 0,
      items: Array.of(),
      plannedBuild: config ? Array.from(config.build) : Array.of('it_61', 'it_21', 'it_25', 'it_41', 'it_1', 'it_22', 'it_43', 'it_42'),
      runeStats, skills: base.skills.map(s => ({ ...s, cdLeft: 0 })),
      buffs: Array.of(), inBush: false, stealthed: false, input: { mx: 0, my: 0 }
    };
  }

  _gainXp(h, amount) {
    if (!h || h.level >= 15) return;
    h.xp += amount;
    while (h.xp >= h.nextXp && h.level < 15) {
      h.xp -= h.nextXp;
      h.level++;
      h.nextXp = Math.round(h.nextXp * 1.25);
      const st = this.getHeroStats(h);
      const diff = st.maxHp - h.maxHp;
      h.maxHp = st.maxHp;
      h.hp = Math.min(h.maxHp, h.hp + Math.max(150, diff));
      if (h.isPlayer) this._addFloatText(h.x, h.y - 42, `УРОВЕНЬ ${h.level}!`, '#68d391');
    }
  }

  getHeroStats(h) {
    const lvlMultHp = 1 + (h.level - 1) * 0.04;
    const lvlMultAtk = 1 + (h.level - 1) * 0.03;
    const st = {
      maxHp: Math.round((h.baseHp + (h.runeStats.hp || 0)) * lvlMultHp),
      speed: h.baseSpeed, spdPct: h.runeStats.spdPct || 0,
      atk: Math.round(h.baseAtk * lvlMultAtk), atkSpd: h.runeStats.atkSpd || 0,
      cdr: h.runeStats.cdr || 0, dr: h.runeStats.dr || 0, vamp: h.runeStats.vamp || 0,
      reflect: 0, skillDmg: h.runeStats.skillDmg || 0, dashDmg: 0, ambushDmg: 0,
      ccDmg: 0, healPower: 0, jungleDmg: 0, goldPerSec: 0, regen: 6
    };

    h.items.forEach(itemId => {
      const it = GAME_DATA.items.find(i => i.id === itemId);
      if (!it) return;
      for (const k in it.stats) st[k] = (st[k] || 0) + it.stats[k];
    });

    if (h.heroId === 'ares') {
      const nearEnemies = this.state.heroes.filter(e => e.team !== h.team && e.deadTimer <= 0 && Math.hypot(e.x - h.x, e.y - h.y) < 320);
      if (nearEnemies.length === 1) st.dr += 0.15;
    }

    let stunned = false, invuln = false, slowPct = 0;
    h.buffs.forEach(b => {
      if (b.type === 'stun') stunned = true;
      if (b.type === 'invuln') invuln = true;
      if (b.type === 'slow') slowPct = Math.max(slowPct, b.val);
      if (b.type === 'spd') st.spdPct += b.val;
      if (b.type === 'dr') st.dr += b.val;
      if (b.type === 'cdrBonus') st.cdr += b.val;
      if (b.type === 'atkPct') st.atk *= (1 + b.val);
      if (b.type === 'atkSpd') st.atkSpd += b.val;
      if (b.type === 'debuffAtkSpd') st.atkSpd -= b.val;
      if (b.type === 'skillDmg') st.skillDmg += b.val;
    });

    st.dr = Math.min(0.85, st.dr);
    st.cdr = Math.min(0.45, st.cdr);
    st.finalSpeed = stunned ? 0 : Math.max(55, st.speed * (1 + st.spdPct - slowPct));
    st.finalAtkCd = Math.max(0.28, h.baseAtkCd / Math.max(0.4, 1 + st.atkSpd));
    st.stunned = stunned;
    st.invuln = invuln;
    return st;
  }

  handleInput(heroId, cmd) {
    const h = this.state.heroes.find(x => x.id === heroId);
    if (!h || this.state.winner) return;

    if (cmd.type === 'move') {
      h.input.mx = cmd.mx; h.input.my = cmd.my;
      if (Math.hypot(cmd.mx, cmd.my) > 0.1) h.facing = Math.atan2(cmd.my, cmd.mx);
    } else if (cmd.type === 'attack') {
      this._tryBasicAttack(h);
    } else if (cmd.type === 'skill') {
      this._tryCastSkill(h, cmd.index, cmd.aimX, cmd.aimY);
    } else if (cmd.type === 'buy') {
      this._buyItem(h, cmd.itemId);
    } else if (cmd.type === 'sell') {
      if (h.items.at(cmd.slot) !== undefined) {
        const it = GAME_DATA.items.find(i => i.id === h.items.at(cmd.slot));
        if (it) h.gold += Math.floor(it.cost * 0.7);
        h.items.splice(cmd.slot, 1);
      }
    } else if (cmd.type === 'recall') {
      if (h.deadTimer <= 0) {
        h.x = h.spawnX; h.y = h.spawnY;
        h.hp = Math.min(h.maxHp, h.hp + 1500);
        this._addFloatText(h.x, h.y - 30, 'ВОЗВРАТ НА БАЗУ', '#63b3ed');
      }
    }
  }

  _buyItem(h, itemId) {
    if (h.items.length >= 8) return false;
    const item = GAME_DATA.items.find(i => i.id === itemId);
    if (!item || h.gold < item.cost) return false;
    h.gold -= item.cost;
    h.items.push(itemId);
    const st = this.getHeroStats(h);
    const diff = st.maxHp - h.maxHp;
    h.maxHp = st.maxHp;
    if (diff > 0) h.hp += diff;
    this._addFloatText(h.x, h.y - 35, `+ ${item.name}`, '#ecc94b');
    return true;
  }

  _tryBasicAttack(h) {
    if (h.deadTimer > 0 || h.atkTimer > 0) return;
    const st = this.getHeroStats(h);
    if (st.stunned) return;

    const target = this._findNearestTarget(h, h.atkRange + 25);
    if (!target) {
      h.atkTimer = st.finalAtkCd * 0.6;
      this.state.zones.push({ x: h.x + Math.cos(h.facing) * 35, y: h.y + Math.sin(h.facing) * 35, r: 30, color: 'rgba(255,255,255,0.25)', dur: 0.15 });
      return;
    }

    h.atkTimer = st.finalAtkCd;
    h.facing = Math.atan2(target.y - h.y, target.x - h.x);

    let dmg = st.atk;
    const ambush = h.buffs.find(b => b.type === 'ambush');
    if (ambush || h.inBush) {
      dmg *= (1 + (ambush ? ambush.val : 0) + st.ambushDmg);
      h.buffs = h.buffs.filter(b => b.type !== 'ambush' && b.type !== 'stealth');
    }
    h.buffs.forEach(b => { if (b.type === 'basicAtkBonus') dmg *= (1 + b.val); });

    if (h.atkRange > 130) {
      this.state.projectiles.push({
        owner: h, target, x: h.x, y: h.y, speed: 540, dmg, isSkill: false, color: h.team === 'blue' ? '#63b3ed' : '#fc8181'
      });
    } else {
      this.state.zones.push({ x: target.x, y: target.y, r: 34, color: 'rgba(255,255,255,0.35)', dur: 0.15 });
      this._dealDamage(h, target, dmg, false);
    }
  }

  _tryCastSkill(h, idx, aimX, aimY) {
    if (h.deadTimer > 0) return;
    const skill = h.skills.at(idx);
    if (!skill || skill.cdLeft > 0) return;
    const st = this.getHeroStats(h);
    if (st.stunned) return;

    const isDashSkill = ['dash', 'dash_debuff', 'dash_stun', 'duel_dash', 'multi_dash', 'leap_buff', 'don_ult', 'shido_marks', 'shido_ult'].includes(skill.type);
    if (isDashSkill && this.state.zones.some(z => z.blockDash && z.ownerTeam !== h.team && Math.hypot(h.x - z.x, h.y - z.y) <= z.r)) {
      if (h.isPlayer) this._addFloatText(h.x, h.y - 30, 'РЫВОК ЗАБЛОКИРОВАН!', '#fc8181');
      return;
    }

    const hasManualAim = (aimX !== undefined && aimY !== undefined && Math.hypot(aimX, aimY) > 0.08);
    let tx = h.x + Math.cos(h.facing) * (skill.range || 240);
    let ty = h.y + Math.sin(h.facing) * (skill.range || 240);

    if (hasManualAim) {
      h.facing = Math.atan2(aimY, aimX);
      const maxR = skill.range || skill.dist || 260;
      const dist = Math.min(1, Math.hypot(aimX, aimY)) * maxR;
      tx = h.x + Math.cos(h.facing) * dist;
      ty = h.y + Math.sin(h.facing) * dist;
    } else {
      const autoTarget = this._findNearestTarget(h, (skill.range || 340) + 40, true);
      if (autoTarget) {
        h.facing = Math.atan2(autoTarget.y - h.y, autoTarget.x - h.x);
        tx = autoTarget.x; ty = autoTarget.y;
      }
    }

    skill.cdLeft = skill.cd * (1 - st.cdr);
    const ambushBonus = (h.inBush || h.stealthed) ? st.ambushDmg : 0;
    const skillMult = 1 + st.skillDmg + ambushBonus;
    const dashMult = skillMult + st.dashDmg;
    const healMult = 1 + st.healPower;
    const fx = Math.cos(h.facing), fy = Math.sin(h.facing);

    switch (skill.type) {
      case 'aoe_push': {
        this.state.zones.push({ x: h.x, y: h.y, r: skill.radius, color: 'rgba(72,187,120,0.35)', dur: 0.35 });
        this._getEnemiesInRadius(h, h.x, h.y, skill.radius).forEach(e => {
          this._dealDamage(h, e, skill.dmg * skillMult, true);
          const ang = Math.atan2(e.y - h.y, e.x - h.x);
          e.x = this._clampMap(e.x + Math.cos(ang) * 85);
          e.y = this._clampMap(e.y + Math.sin(ang) * 85);
        });
        if (skill.spdBonus) h.buffs.push({ type: 'spd', val: skill.spdBonus, dur: 3 });
        break;
      }
      case 'aoe_heal_slow': {
        const cx = skill.aim === 'circle' ? h.x : tx;
        const cy = skill.aim === 'circle' ? h.y : ty;
        this.state.zones.push({ x: cx, y: cy, r: skill.radius, color: 'rgba(104,211,145,0.35)', dur: 0.6 });
        this._getAlliesInRadius(h, cx, cy, skill.radius).forEach(a => {
          this._healEntity(a, skill.heal * healMult);
          if (skill.spdBonus) a.buffs.push({ type: 'spd', val: skill.spdBonus, dur: skill.spdDur || 4 });
        });
        this._getEnemiesInRadius(h, cx, cy, skill.radius).forEach(e => {
          if (e.buffs) e.buffs.push({ type: 'slow', val: skill.slow, dur: skill.slowDur });
        });
        if (skill.dr) h.buffs.push({ type: 'dr', val: skill.dr, dur: skill.drDur || 4 });
        break;
      }
      case 'stasis_buff': {
        this.state.zones.push({ x: tx, y: ty, r: skill.radius, color: 'rgba(236,201,75,0.4)', dur: 0.8 });
        this._getAlliesInRadius(h, tx, ty, skill.radius).forEach(a => {
          a.buffs.push({ type: 'stun', val: 1, dur: skill.stunDur });
          a.buffs.push({ type: 'spd', val: skill.buffVal, dur: skill.stunDur + skill.buffDur });
          a.buffs.push({ type: 'atkSpd', val: skill.buffVal, dur: skill.stunDur + skill.buffDur });
        });
        this._getEnemiesInRadius(h, tx, ty, skill.radius).forEach(e => {
          if (e.buffs) e.buffs.push({ type: 'stun', val: 1, dur: skill.stunDur });
        });
        break;
      }
      case 'global_heal': {
        this.state.heroes.filter(a => a.team === h.team && a.deadTimer <= 0).forEach(a => {
          this._healEntity(a, skill.heal * healMult);
          if (skill.dr) a.buffs.push({ type: 'dr', val: skill.dr, dur: skill.drDur || 3 });
          this.state.zones.push({ x: a.x, y: a.y, r: 50, color: 'rgba(72,187,120,0.45)', dur: 0.5 });
        });
        break;
      }
      case 'global_nuke': {
        this.state.heroes.filter(e => e.team !== h.team && e.deadTimer <= 0).forEach(e => {
          this._dealDamage(h, e, skill.dmg * skillMult, true);
          this.state.zones.push({ x: e.x, y: e.y, r: 45, color: 'rgba(99,179,237,0.55)', dur: 0.5 });
        });
        break;
      }
      case 'global_stealth': {
        this.state.heroes.filter(a => a.team === h.team && a.deadTimer <= 0).forEach(a => {
          a.buffs.push({ type: 'stealth', val: 1, dur: skill.dur });
          a.buffs.push({ type: 'spd', val: 0.20, dur: skill.dur });
        });
        break;
      }
      case 'ally_shield': {
        const allies = this._getAlliesInRadius(h, tx, ty, skill.radius || 160).sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp));
        const ally = allies.at(0) || h;
        ally.buffs.push({ type: 'dr', val: skill.dr, dur: skill.dur });
        if (skill.healAlly) this._healEntity(ally, skill.healAlly * healMult);
        this._addFloatText(ally.x, ally.y - 25, 'ЩИТ', '#81e6d9');
        break;
      }
      case 'aoe_speed': {
        this.state.zones.push({ x: h.x, y: h.y, r: skill.radius, color: 'rgba(129,230,217,0.3)', dur: 0.5 });
        this._getAlliesInRadius(h, h.x, h.y, skill.radius).forEach(a => {
          a.buffs.push({ type: 'spd', val: skill.spdBonus, dur: skill.dur });
          if (skill.atkPctBonus) a.buffs.push({ type: 'atkPct', val: skill.atkPctBonus, dur: skill.dur });
        });
        break;
      }
      case 'global_shield': {
        this.state.heroes.filter(a => a.team === h.team && a.deadTimer <= 0).forEach(a => {
          a.buffs.push({ type: 'dr', val: skill.dr, dur: skill.dur });
          this._addFloatText(a.x, a.y - 25, 'БАСТИОН -90%', '#ecc94b');
        });
        break;
      }
      case 'ally_dmg': {
        const allies = this._getAlliesInRadius(h, tx, ty, skill.radius || 160).filter(a => a.id !== h.id);
        const ally = allies.at(0) || h;
        ally.buffs.push({ type: 'atkPct', val: skill.dmgBonus, dur: skill.dur });
        ally.buffs.push({ type: 'skillDmg', val: skill.dmgBonus, dur: skill.dur });
        this._addFloatText(ally.x, ally.y - 25, '+10% УРОН', '#f6ad55');
        break;
      }
      case 'cone_slow':
      case 'slash': {
        const cx = h.x + fx * 65, cy = h.y + fy * 65;
        this.state.zones.push({ x: cx, y: cy, r: skill.radius, color: 'rgba(245,101,101,0.35)', dur: 0.3 });
        this._getEnemiesInRadius(h, cx, cy, skill.radius).forEach(e => {
          this._dealDamage(h, e, skill.dmg * skillMult, true);
          if (skill.slow && e.buffs) e.buffs.push({ type: 'slow', val: skill.slow, dur: skill.slowDur });
          if (skill.vuln && e.buffs) e.buffs.push({ type: 'vuln', val: skill.vuln, dur: skill.vulnDur });
        });
        break;
      }
      case 'aoe_dmg_slow': {
        const cx = skill.aim === 'point' ? tx : h.x;
        const cy = skill.aim === 'point' ? ty : h.y;
        this.state.zones.push({ x: cx, y: cy, r: skill.radius, color: 'rgba(160,174,192,0.4)', dur: 0.4 });
        this._getEnemiesInRadius(h, cx, cy, skill.radius).forEach(e => {
          this._dealDamage(h, e, skill.dmg * skillMult, true);
          if (e.buffs) e.buffs.push({ type: 'slow', val: skill.slow, dur: skill.slowDur });
          if (skill.pull) { e.x = this._clampMap(e.x + (cx - e.x) * 0.45); e.y = this._clampMap(e.y + (cy - e.y) * 0.45); }
        });
        if (skill.healSelf) this._healEntity(h, skill.healSelf * healMult);
        break;
      }
      case 'aoe_stun_vuln': {
        const cx = skill.aim === 'point' ? tx : h.x;
        const cy = skill.aim === 'point' ? ty : h.y;
        this.state.zones.push({ x: cx, y: cy, r: skill.radius, color: 'rgba(237,137,54,0.45)', dur: 0.5 });
        this._getEnemiesInRadius(h, cx, cy, skill.radius).forEach(e => {
          if (skill.dmg) this._dealDamage(h, e, skill.dmg * skillMult, true);
          if (e.buffs) {
            e.buffs.push({ type: 'stun', val: 1, dur: skill.stunDur });
            if (skill.vuln) e.buffs.push({ type: 'vuln', val: skill.vuln, dur: skill.vulnDur });
          }
        });
        if (skill.dr) h.buffs.push({ type: 'dr', val: skill.dr, dur: skill.drDur || 2.5 });
        break;
      }
      case 'ult_zon': {
        this.state.zones.push({ x: h.x, y: h.y, r: skill.radius, color: 'rgba(99,179,237,0.45)', dur: 0.7 });
        this._getEnemiesInRadius(h, h.x, h.y, skill.radius).forEach(e => {
          if (e.buffs) e.buffs.push({ type: 'stun', val: 1, dur: skill.stunDur });
        });
        this._getAlliesInRadius(h, h.x, h.y, skill.radius).forEach(a => {
          a.buffs.push({ type: 'dr', val: skill.dr, dur: skill.shieldDur });
        });
        break;
      }
      case 'dash':
      case 'dash_debuff':
      case 'dash_stun':
      case 'duel_dash': {
        const dashDist = hasManualAim ? Math.min(skill.dist, Math.hypot(tx - h.x, ty - h.y)) : skill.dist;
        const hitHeroes = this._performDash(h, fx, fy, dashDist, skill.dmg * dashMult, e => {
          if (skill.debuffAtkSpd && e.buffs) e.buffs.push({ type: 'debuffAtkSpd', val: skill.debuffAtkSpd, dur: skill.dur });
          if (skill.stunDur && e.buffs) e.buffs.push({ type: 'stun', val: 1, dur: skill.stunDur });
          if (skill.slow && e.buffs) e.buffs.push({ type: 'slow', val: skill.slow, dur: skill.slowDur });
        });
        if (skill.type === 'duel_dash' && hitHeroes > 0) skill.cdLeft *= 0.5;
        if (skill.shieldHp) h.buffs.push({ type: 'shield', val: skill.shieldHp, dur: 3 });
        if (skill.healSelf) this._healEntity(h, skill.healSelf * healMult);
        if (skill.spdBonus) h.buffs.push({ type: 'spd', val: skill.spdBonus, dur: 3 });
        break;
      }
      case 'multi_dash': {
        for (let i = 0; i < skill.dashes; i++) {
          this.state.delayedActions.push({
            delay: i * 0.18,
            fn: () => {
              if (h.deadTimer > 0) return;
              this._performDash(h, Math.cos(h.facing), Math.sin(h.facing), skill.dist, skill.dmg * dashMult, e => {
                if (e.buffs && skill.slow) e.buffs.push({ type: 'slow', val: skill.slow, dur: skill.slowDur });
              });
            }
          });
        }
        break;
      }
      case 'leap_buff': {
        h.x = this._clampMap(tx); h.y = this._clampMap(ty);
        this.state.zones.push({ x: h.x, y: h.y, r: skill.radius, color: 'rgba(229,62,62,0.45)', dur: 0.5 });
        this._getEnemiesInRadius(h, h.x, h.y, skill.radius).forEach(e => {
          this._dealDamage(h, e, skill.dmg * dashMult, true);
          if (e.buffs) e.buffs.push({ type: 'slow', val: skill.slow, dur: skill.slowDur });
        });
        h.buffs.push({ type: 'basicAtkBonus', val: skill.atkBonus, dur: skill.buffDur });
        break;
      }
      case 'self_buff': {
        if (skill.atkBonus) h.buffs.push({ type: 'basicAtkBonus', val: skill.atkBonus, dur: skill.dur });
        if (skill.skillBonus) h.buffs.push({ type: 'skillDmg', val: skill.skillBonus, dur: skill.dur });
        if (skill.spdBonus) h.buffs.push({ type: 'spd', val: skill.spdBonus, dur: skill.dur });
        if (skill.atkSpdBonus) h.buffs.push({ type: 'atkSpd', val: skill.atkSpdBonus, dur: skill.dur });
        break;
      }
      case 'don_ult': {
        const steps = Array.of(
          { dist: 110, dmg: 0, onHit: e => { if (e.buffs) e.buffs.push({ type: 'slow', val: 0.20, dur: 1 }); } },
          { dist: 110, dmg: 2000 * dashMult, onHit: null },
          { dist: 130, dmg: 500 * dashMult, onHit: null }
        );
        steps.forEach((step, i) => {
          this.state.delayedActions.push({
            delay: i * 0.18,
            fn: () => {
              if (h.deadTimer > 0) return;
              this._performDash(h, Math.cos(h.facing), Math.sin(h.facing), step.dist, step.dmg, step.onHit);
            }
          });
        });
        break;
      }
      case 'invuln_strike': {
        h.buffs.push({ type: 'invuln', val: 1, dur: skill.invulnDur });
        if (skill.atkPctBonus) h.buffs.push({ type: 'basicAtkBonus', val: skill.atkPctBonus, dur: skill.buffDur || 5 });
        this.state.zones.push({ x: h.x, y: h.y, r: skill.radius, color: 'rgba(183,148,244,0.45)', dur: 0.35 });
        this._getEnemiesInRadius(h, h.x, h.y, skill.radius).forEach(e => this._dealDamage(h, e, skill.dmg * skillMult, true));
        break;
      }
      case 'bush_stealth': {
        if (h.inBush && skill.heal) this._healEntity(h, skill.heal * healMult);
        h.buffs.push({ type: 'stealth', val: 1, dur: skill.stealthDur });
        h.buffs.push({ type: 'ambush', val: skill.ambushBonus, dur: skill.stealthDur });
        if (skill.spdBonus) h.buffs.push({ type: 'spd', val: skill.spdBonus, dur: skill.stealthDur });
        break;
      }
      case 'shido_ult': {
        h.buffs.push({ type: 'dr', val: skill.dr, dur: 1.0 });
        this._performDash(h, fx, fy, skill.dist, skill.dmg * dashMult, null, 85);
        break;
      }
      case 'atk_spd_buff': {
        h.buffs.push({ type: 'atkSpd', val: skill.bonus, dur: skill.dur });
        break;
      }
      case 'aoe_shot': {
        this.state.zones.push({ x: tx, y: ty, r: skill.radius, color: 'rgba(99,179,237,0.45)', dur: 0.4 });
        this._getEnemiesInRadius(h, tx, ty, skill.radius).forEach(e => {
          this._dealDamage(h, e, skill.dmg * skillMult, true);
          if (e.buffs) e.buffs.push({ type: 'slow', val: skill.slow, dur: skill.slowDur });
        });
        break;
      }
      case 'skillshot':
      case 'skillshot_stun': {
        const startX = h.x, startY = h.y;
        this._performDash(h, fx, fy, skill.range, skill.dmg * skillMult, e => {
          if (skill.stunDur && e.buffs) e.buffs.push({ type: 'stun', val: 1, dur: skill.stunDur });
        }, 42);
        h.x = startX; h.y = startY;
        break;
      }
      case 'triple_shot': {
        for (let i = 0; i < 3; i++) {
          this.state.projectiles.push({
            owner: h, target: { x: tx, y: ty, hp: 1 }, x: h.x - fx * i * 18, y: h.y - fy * i * 18, speed: 680, dmg: skill.dmg * skillMult, isSkill: true, color: '#ecc94b'
          });
        }
        break;
      }
      case 'zone_dot': {
        const cx = skill.aim === 'point' ? tx : h.x;
        const cy = skill.aim === 'point' ? ty : h.y;
        this.state.zones.push({
          x: cx, y: cy, r: skill.radius, color: 'rgba(236,201,75,0.28)', dur: skill.dur,
          dotOwner: h, dotDps: (skill.totalDmg * skillMult) / skill.dur, tickTimer: 0
        });
        break;
      }
      case 'shield_bash': {
        h.buffs.push({ type: 'dr', val: skill.dr, dur: skill.dur });
        if (skill.healSelf) this._healEntity(h, skill.healSelf * healMult);
        this.state.zones.push({ x: h.x, y: h.y, r: skill.radius, color: 'rgba(236,201,75,0.4)', dur: 0.35 });
        this._getEnemiesInRadius(h, h.x, h.y, skill.radius).forEach(e => this._dealDamage(h, e, skill.dmg * skillMult, true));
        break;
      }
      case 'ares_ult': {
        this.state.zones.push({ x: h.x, y: h.y, r: skill.radius, color: 'rgba(214,158,46,0.35)', dur: skill.dur, blockDash: Boolean(skill.blockDash), ownerTeam: h.team });
        this._getEnemiesInRadius(h, h.x, h.y, skill.radius).forEach(e => this._dealDamage(h, e, skill.dmg * skillMult, true));
        h.buffs.push({ type: 'atkSpd', val: 0.25, dur: skill.dur });
        h.buffs.push({ type: 'dr', val: 0.25, dur: skill.dur });
        if (skill.atkPctBonus) h.buffs.push({ type: 'basicAtkBonus', val: skill.atkPctBonus, dur: skill.dur });
        if (skill.skillBonus) h.buffs.push({ type: 'skillDmg', val: skill.skillBonus, dur: skill.dur });
        break;
      }
    }
  }
  _performDash(h, fx, fy, dist, dmg, onHitFn, width = 55) {
    const startX = h.x, startY = h.y;
    const endX = this._clampMap(h.x + fx * dist);
    const endY = this._clampMap(h.y + fy * dist);
    h.x = endX; h.y = endY;
    this.state.zones.push({ x: (startX + endX) / 2, y: (startY + endY) / 2, r: width, color: 'rgba(255,255,255,0.28)', dur: 0.25 });

    let heroHits = 0;
    this._getAllEnemies(h).forEach(e => {
      const d = this._distToSegment(e.x, e.y, startX, startY, endX, endY);
      if (d <= width + (e.r || 20)) {
        if (dmg > 0) this._dealDamage(h, e, dmg, true);
        if (onHitFn) onHitFn(e);
        if (e.heroId) heroHits++;
      }
    });
    return heroHits;
  }

  _dealDamage(attacker, target, rawDmg, isSkill) {
    if (!target || target.hp <= 0) return;

    let finalDmg = rawDmg;
    if (target.lane && target.tier === 1 && this.state.time < 600) finalDmg *= 0.65;

    if (target.heroId) {
      const tStats = this.getHeroStats(target);
      if (tStats.invuln) {
        this._addFloatText(target.x, target.y - 20, 'НЕУЯЗВИМ', '#cbd5e0');
        return;
      }
      finalDmg *= (1 - tStats.dr);

      target.buffs.forEach(b => {
        if (b.type === 'vuln') finalDmg *= (1 + b.val);
        if (b.type === 'shidoMark' && attacker.id === b.ownerId) finalDmg *= (1 + b.val);
        if ((b.type === 'stun' || b.type === 'slow') && attacker.heroId) {
          finalDmg *= (1 + (this.getHeroStats(attacker).ccDmg || 0));
        }
      });

      const shieldBuff = target.buffs.find(b => b.type === 'shield' && b.val > 0);
      if (shieldBuff) {
        const absorbed = Math.min(shieldBuff.val, finalDmg);
        shieldBuff.val -= absorbed;
        finalDmg -= absorbed;
      }

      if (tStats.reflect > 0 && attacker.hp > 0) {
        attacker.hp = Math.max(1, attacker.hp - finalDmg * tStats.reflect);
      }
    }

    if (attacker.heroId && (target.isJungle || target.isLord)) {
      finalDmg *= (1 + (this.getHeroStats(attacker).jungleDmg || 0));
    }

    finalDmg = Math.round(finalDmg);
    target.hp -= finalDmg;

    if (target.heroId && attacker.heroId && attacker.team !== target.team) {
      const rec = target.recentAttackers.find(r => r.id === attacker.id);
      if (rec) rec.time = this.state.time;
      else target.recentAttackers.push({ id: attacker.id, time: this.state.time });
    }

    if (attacker.heroId && target.isJungle && target.side !== attacker.team) {
      attacker.spottedTimer = 3.5;
      if (attacker.isPlayer) this._addFloatText(attacker.x, attacker.y - 45, 'ЗАСВЕЧЕН В ЧУЖОМ ЛЕСУ!', '#f56565');
    }

    if (attacker.heroId) {
      const aStats = this.getHeroStats(attacker);
      if (aStats.vamp > 0) this._healEntity(attacker, finalDmg * aStats.vamp);
    }

    if (attacker.isPlayer || target.isPlayer) {
      this._addFloatText(target.x, target.y - 18, `-${finalDmg}`, isSkill ? '#fbd38d' : '#fff');
    }

    if (target.hp <= 0) this._onEntityKilled(attacker, target);
  }

  _onEntityKilled(killer, victim) {
    if (victim.heroId) {
      victim.deadTimer = 14 + Math.min(24, Math.floor(this.state.time / 45));
      victim.deaths++;
      if (killer.team === 'blue' || killer.team === 'red') this.state.score[killer.team]++;
      if (killer.heroId) {
        killer.kills++; killer.gold += 350; this._gainXp(killer, 280);
      }
      victim.recentAttackers.forEach(r => {
        if (r.id !== killer.id && (this.state.time - r.time) <= 12) {
          const helper = this.state.heroes.find(h => h.id === r.id);
          if (helper) { helper.assists++; helper.gold += 150; this._gainXp(helper, 140); }
        }
      });
      victim.recentAttackers = Array.of();
      this._addFloatText(victim.x, victim.y - 30, `${victim.name} ПОВЕРЖЕН!`, '#f56565');
    } else if (victim.isMinion) {
      if (killer.heroId) { killer.gold += 55; this._gainXp(killer, 65); }
      else {
        const near = this.state.heroes.find(h => h.team === killer.team && Math.hypot(h.x - victim.x, h.y - victim.y) < 380);
        if (near) { near.gold += 40; this._gainXp(near, 45); }
      }
    } else if (victim.isJungle) {
      victim.alive = false;
      victim.respawn = victim.respawnCd || 40;
      if (killer.heroId) {
        killer.gold += victim.goldReward || 100;
        this._gainXp(killer, victim.xpReward || 120);
        this._healEntity(killer, victim.healReward || 250);
        if (victim.kind === 'buff_cdr') {
          killer.buffs.push({ type: 'cdrBonus', val: 0.15, dur: 45 });
          this._addFloatText(killer.x, killer.y - 40, 'СИНИЙ БАФФ (-15% КД)', '#63b3ed');
        } else if (victim.kind === 'buff_atk') {
          killer.buffs.push({ type: 'atkPct', val: 0.12, dur: 45 });
          killer.buffs.push({ type: 'spd', val: 0.08, dur: 45 });
          this._addFloatText(killer.x, killer.y - 40, 'КРАСНЫЙ БАФФ (+АТАКА/БЕГ)', '#fc8181');
        } else if (victim.kind === 'ancient') {
          killer.buffs.push({ type: 'skillDmg', val: 0.15, dur: 60 });
          killer.buffs.push({ type: 'dr', val: 0.10, dur: 60 });
          this._addFloatText(killer.x, killer.y - 45, 'МОЩЬ ДРЕВНЕГО (60с)!', '#ecc94b');
        }
      }
    } else if (victim.isLord) {
      victim.alive = false;
      this.state.lordRespawnTimer = 210;
      const winTeam = killer.team === 'blue' || killer.team === 'red' ? killer.team : 'blue';
      this.state.heroes.filter(h => h.team === winTeam).forEach(h => { h.gold += 350; this._gainXp(h, 300); });
      this.state.minions.push({
        id: this.uid(), team: winTeam, lane: 'mid', isMinion: true, isSummonedLord: true,
        x: winTeam === 'blue' ? 400 : this.MAP_SIZE - 400, y: winTeam === 'blue' ? this.MAP_SIZE - 400 : 400,
        hp: 11000, maxHp: 11000, atk: 360, range: 115, speed: 90, r: 38, cd: 0
      });
      this._addFloatText(victim.x, victim.y - 40, 'ЛОРД ПРИЗВАН НА ЛИНИЮ!', '#ecc94b');
    } else if (victim.lane && victim.tier) {
      this.state.heroes.filter(h => h.team === killer.team).forEach(h => { h.gold += 220; this._gainXp(h, 200); });
      this._addFloatText(victim.x, victim.y - 30, 'БАШНЯ РАЗРУШЕНА!', '#ecc94b');
    } else if (victim.r === 58) {
      this.state.winner = victim.team === 'blue' ? 'red' : 'blue';
    }
  }

  _healEntity(ent, amount) {
    if (ent.hp <= 0) return;
    const real = Math.min(ent.maxHp - ent.hp, Math.round(amount));
    ent.hp += real;
    if (real > 5 && ent.isPlayer) this._addFloatText(ent.x, ent.y - 25, `+${real}`, '#68d391');
  }

  update(dt) {
    if (!this.state || this.state.winner) return;
    const st = this.state;
    st.time += dt;

    // Выполняем пошаговые рывки и отложенные удары (Руно, Акира, Дон)
    st.delayedActions.forEach(act => { act.delay -= dt; if (act.delay <= 0 && !act.done) { act.done = true; act.fn(); } });
    st.delayedActions = st.delayedActions.filter(act => !act.done);

    st.waveTimer -= dt;
    if (st.waveTimer <= 0) {
      st.waveTimer = 38;
      Array.of('top', 'mid', 'bot').forEach(lane => {
        for (let i = 0; i < 3; i++) {
          st.minions.push({ id: this.uid(), team: 'blue', lane, isMinion: true, x: 340 + i * 30, y: this.MAP_SIZE - 340 - i * 30, hp: 1100, maxHp: 1100, atk: 80, range: 85, speed: 95, r: 15, cd: 0 });
          st.minions.push({ id: this.uid(), team: 'red', lane, isMinion: true, x: this.MAP_SIZE - 340 - i * 30, y: 340 + i * 30, hp: 1100, maxHp: 1100, atk: 80, range: 85, speed: 95, r: 15, cd: 0 });
        }
      });
    }

    if (!st.lord || !st.lord.alive) {
      st.lordRespawnTimer -= dt;
      if (st.lordRespawnTimer <= 0) this._spawnLord();
    }

    if (st.shadowAltar) {
      if (st.shadowAltar.timer > 0) st.shadowAltar.timer -= dt;
      const capHero = st.heroes.find(h => h.deadTimer <= 0 && Math.hypot(h.x - st.shadowAltar.x, h.y - st.shadowAltar.y) <= st.shadowAltar.r);
      if (capHero) {
        st.shadowAltar.progress += dt;
        if (st.shadowAltar.progress >= 3) {
          st.shadowAltar.progress = 0; st.shadowAltar.activeTeam = capHero.team; st.shadowAltar.timer = 45;
          this._addFloatText(st.shadowAltar.x, st.shadowAltar.y - 35, 'ЗЕРКАЛО ТЕНЕЙ АКТИВНО (45с)!', '#d6bcfa');
        }
      } else st.shadowAltar.progress = Math.max(0, st.shadowAltar.progress - dt);
    }

    st.heroes.forEach(h => {
      const hStats = this.getHeroStats(h);
      h.gold += dt * (6 + (hStats.goldPerSec || 0));
      if (h.spottedTimer > 0) h.spottedTimer = Math.max(0, h.spottedTimer - dt);
      if (h.portalCd > 0) h.portalCd = Math.max(0, h.portalCd - dt);

      if (h.deadTimer > 0) {
        h.deadTimer -= dt;
        if (h.deadTimer <= 0) { h.x = h.spawnX; h.y = h.spawnY; h.hp = h.maxHp; h.buffs = Array.of(); }
        return;
      }

      if (h.atkTimer > 0) h.atkTimer -= dt;
      h.skills.forEach(s => { if (s.cdLeft > 0) s.cdLeft = Math.max(0, s.cdLeft - dt); });
      h.buffs.forEach(b => b.dur -= dt);
      h.buffs = h.buffs.filter(b => b.dur > 0 && (b.type !== 'shield' || b.val > 0));

      const wasInBush = h.inBush;
      h.inBush = st.bushes.some(b => Math.hypot(h.x - b.x, h.y - b.y) <= b.r);
      h.stealthed = h.inBush || h.buffs.some(b => b.type === 'stealth');

      if (!wasInBush && h.inBush && st.shadowAltar && st.shadowAltar.timer > 0 && st.shadowAltar.activeTeam === h.team) {
        const ang = Math.random() * Math.PI * 2;
        st.decoys.push({ heroId: h.heroId, team: h.team, name: h.name, x: h.x, y: h.y, vx: Math.cos(ang) * 165, vy: Math.sin(ang) * 165, dur: 4.0 });
      }

      if (h.portalCd <= 0) {
        const p = st.portals.find(pt => Math.hypot(h.x - pt.x, h.y - pt.y) <= pt.r);
        if (p && p.kind === 'teleport') {
          h.x = p.tx; h.y = p.ty; h.portalCd = 90;
          if (h.isPlayer) this._addFloatText(h.x, h.y - 30, 'ТЕЛЕПОРТ (КД 90с)', '#90cdf4');
        } else if (p && p.kind === 'rift') {
          h.portalCd = 60; h.buffs.push({ type: 'spd', val: 0.18, dur: 2.5 }); h.buffs.push({ type: 'stealth', val: 1, dur: 2.5 });
          if (h.isPlayer) this._addFloatText(h.x, h.y - 30, 'ТЕНЕВОЙ РАЗЛОМ (+18% БЕГ)', '#b794f4');
        }
      }

      if (Math.hypot(h.x - h.spawnX, h.y - h.spawnY) < 230) h.hp = Math.min(h.maxHp, h.hp + 700 * dt);
      else if (hStats.regen > 0) h.hp = Math.min(h.maxHp, h.hp + hStats.regen * dt);

      if (!h.isPlayer) this._updateBotAI(h);

      const len = Math.hypot(h.input.mx, h.input.my);
      if (len > 0.05) {
        h.x = this._clampMap(h.x + (h.input.mx / len) * hStats.finalSpeed * dt);
        h.y = this._clampMap(h.y + (h.input.my / len) * hStats.finalSpeed * dt);
      }
    });
    st.decoys.forEach(d => { d.x += d.vx * dt; d.y += d.vy * dt; d.dur -= dt; });
    st.decoys = st.decoys.filter(d => d.dur > 0);

    st.minions = st.minions.filter(m => m.hp > 0);
    st.minions.forEach(m => {
      if (m.cd > 0) m.cd -= dt;
      const target = this._findNearestTarget(m, m.range + 140);
      if (target) {
        const d = Math.hypot(target.x - m.x, target.y - m.y);
        if (d <= m.range + (target.r || 15)) {
          if (m.cd <= 0) { m.cd = 1.15; this._dealDamage(m, target, m.atk, false); }
        } else this._moveTowards(m, target.x, target.y, m.speed, dt);
      } else {
        const wp = this._getNextLaneWaypoint(m);
        this._moveTowards(m, wp.x, wp.y, m.speed, dt);
      }
    });

    st.towers = st.towers.filter(t => t.hp > 0);
    Array.of(...st.towers, ...st.thrones).forEach(t => {
      if (t.hp <= 0) return;
      if (t.cd > 0) t.cd -= dt;
      const target = this._findNearestTarget(t, t.range);
      if (target && t.cd <= 0) {
        t.cd = 1.25;
        st.projectiles.push({ owner: t, target, x: t.x, y: t.y, speed: 460, dmg: t.atk, isSkill: false, color: t.team === 'blue' ? '#3182ce' : '#e53e3e' });
      }
    });

    st.jungleCamps.forEach(c => {
      if (!c.alive) {
        c.respawn -= dt;
        if (c.respawn <= 0) { c.alive = true; c.hp = c.maxHp; c.x = c.homeX; c.y = c.homeY; }
        return;
      }
      if (c.cd > 0) c.cd -= dt;
      const hero = st.heroes.find(h => h.deadTimer <= 0 && Math.hypot(h.x - c.x, h.y - c.y) < 150);
      if (hero && c.cd <= 0) { c.cd = 1.3; this._dealDamage({ isJungle: true }, hero, c.atk, false); }
    });

    if (st.lord && st.lord.alive) {
      if (st.lord.cd > 0) st.lord.cd -= dt;
      const hero = st.heroes.find(h => h.deadTimer <= 0 && Math.hypot(h.x - st.lord.x, h.y - st.lord.y) < 190);
      if (hero && st.lord.cd <= 0) { st.lord.cd = 1.4; this._dealDamage({ isLord: true }, hero, st.lord.atk, false); }
    }

    st.projectiles.forEach(p => {
      if (!p.target || p.target.hp <= 0) { p.done = true; return; }
      const dx = p.target.x - p.x, dy = p.target.y - p.y, dist = Math.hypot(dx, dy);
      if (dist < 18) { this._dealDamage(p.owner, p.target, p.dmg, p.isSkill); p.done = true; }
      else { p.x += (dx / dist) * p.speed * dt; p.y += (dy / dist) * p.speed * dt; }
    });
    st.projectiles = st.projectiles.filter(p => !p.done);

    st.zones.forEach(z => {
      z.dur -= dt;
      if (z.dotOwner && z.dotDps) {
        z.tickTimer += dt;
        if (z.tickTimer >= 0.5) {
          z.tickTimer = 0;
          this._getEnemiesInRadius(z.dotOwner, z.x, z.y, z.r).forEach(e => this._dealDamage(z.dotOwner, e, z.dotDps * 0.5, true));
        }
      }
    });
    st.zones = st.zones.filter(z => z.dur > 0);
    st.texts.forEach(t => { t.y -= 28 * dt; t.dur -= dt; });
    st.texts = st.texts.filter(t => t.dur > 0);
  }

  _updateBotAI(bot) {
    if (bot.items.length < 8 && bot.plannedBuild.at(bot.items.length)) this._buyItem(bot, bot.plannedBuild.at(bot.items.length));
    if (bot.hp < bot.maxHp * 0.25) {
      const dx = bot.spawnX - bot.x, dy = bot.spawnY - bot.y, d = Math.hypot(dx, dy);
      if (d > 40) { bot.input.mx = dx / d; bot.input.my = dy / d; }
      return;
    }
    if (bot.lane === 'jungle') {
      const enemy = this.state.heroes.find(e => e.team !== bot.team && e.deadTimer <= 0 && (!e.stealthed || e.spottedTimer > 0) && Math.hypot(e.x - bot.x, e.y - bot.y) < 380);
      if (enemy) { this._engageTarget(bot, enemy); return; }
      if (this.state.lord && this.state.lord.alive && this.state.time > 360) { this._engageTarget(bot, this.state.lord); return; }
      const camps = this.state.jungleCamps.filter(c => c.alive && c.side === bot.team).sort((a, b) => Math.hypot(a.x - bot.x, a.y - bot.y) - Math.hypot(b.x - bot.x, b.y - bot.y));
      if (camps.length > 0) { this._engageTarget(bot, camps.at(0)); return; }
    }
    const target = this._findNearestTarget(bot, 380);
    if (target) this._engageTarget(bot, target);
    else {
      const wp = this._getNextLaneWaypoint(bot);
      const dx = wp.x - bot.x, dy = wp.y - bot.y, d = Math.hypot(dx, dy);
      if (d > 20) { bot.input.mx = dx / d; bot.input.my = dy / d; }
    }
  }

  _engageTarget(bot, target) {
    const dx = target.x - bot.x, dy = target.y - bot.y, d = Math.hypot(dx, dy);
    if (d > bot.atkRange * 0.85) { bot.input.mx = dx / d; bot.input.my = dy / d; }
    else {
      bot.input.mx = 0; bot.input.my = 0; bot.facing = Math.atan2(dy, dx);
      this._tryBasicAttack(bot);
      for (let i = 0; i < bot.skills.length; i++) {
        if (bot.skills.at(i).cdLeft <= 0) { this._tryCastSkill(bot, i); break; }
      }
    }
  }

  _getNextLaneWaypoint(ent) {
    const S = this.MAP_SIZE, isBlue = ent.team === 'blue';
    if (ent.lane === 'top') return isBlue ? (ent.y > 320 ? { x: 240, y: 240 } : { x: S - 260, y: 260 }) : (ent.x > 320 ? { x: 240, y: 240 } : { x: 260, y: S - 260 });
    if (ent.lane === 'bot') return isBlue ? (ent.x < S - 320 ? { x: S - 240, y: S - 240 } : { x: S - 260, y: 260 }) : (ent.y < S - 320 ? { x: S - 240, y: S - 240 } : { x: 260, y: S - 260 });
    return isBlue ? { x: S - 260, y: 260 } : { x: 260, y: S - 260 };
  }

  _getAllEnemies(source) {
    const list = Array.of();
    this.state.heroes.forEach(h => { if (h.team !== source.team && h.deadTimer <= 0 && (!h.stealthed || h.spottedTimer > 0)) list.push(h); });
    this.state.minions.forEach(m => { if (m.team !== source.team && m.hp > 0) list.push(m); });
    this.state.towers.forEach(t => { if (t.team !== source.team && t.hp > 0) list.push(t); });
    this.state.thrones.forEach(t => { if (t.team !== source.team && t.hp > 0) list.push(t); });
    if (source.heroId) {
      this.state.jungleCamps.forEach(c => { if (c.alive) list.push(c); });
      if (this.state.lord && this.state.lord.alive) list.push(this.state.lord);
    }
    return list;
  }

  _findNearestTarget(source, maxRange, preferHeroes = false) {
    const enemies = this._getAllEnemies(source).filter(e => Math.hypot(e.x - source.x, e.y - source.y) <= maxRange + (e.r || 15));
    if (!enemies.length) return null;
    enemies.sort((a, b) => (preferHeroes && Boolean(a.heroId) !== Boolean(b.heroId)) ? (a.heroId ? -1 : 1) : (Math.hypot(a.x - source.x, a.y - source.y) - Math.hypot(b.x - source.x, b.y - source.y)));
    return enemies.at(0);
  }

  _getEnemiesInRadius(source, cx, cy, r) { return this._getAllEnemies(source).filter(e => Math.hypot(e.x - cx, e.y - cy) <= r + (e.r || 15)); }
  _getAlliesInRadius(source, cx, cy, r) { return this.state.heroes.filter(h => h.team === source.team && h.deadTimer <= 0 && Math.hypot(h.x - cx, h.y - cy) <= r + h.r); }
  _moveTowards(ent, tx, ty, speed, dt) { const dx = tx - ent.x, dy = ty - ent.y, d = Math.hypot(dx, dy); if (d > 4) { ent.x += (dx / d) * speed * dt; ent.y += (dy / d) * speed * dt; } }
  _clampMap(v) { return Math.max(80, Math.min(this.MAP_SIZE - 80, v)); }
  _distToSegment(px, py, x1, y1, x2, y2) { const l2 = (x2 - x1) ** 2 + (y2 - y1) ** 2; if (l2 === 0) return Math.hypot(px - x1, py - y1); let t = Math.max(0, Math.min(1, ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2)); return Math.hypot(px - (x1 + t * (x2 - x1)), py - (y1 + t * (y2 - y1))); }
  _addFloatText(x, y, text, color) { this.state.texts.push({ x, y, text, color, dur: 1.1 }); }
}
