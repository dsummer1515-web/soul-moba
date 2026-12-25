// Генератор уникальных пиксельных иконок для всех навыков 40 героев
(function() {
  const iconCache = {};

  function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function getPalette(hero, skillIdx, isUlt) {
    const id = hero.id;
    if (isUlt) return { bg1: '#744210', bg2: '#231404', main: '#ecc94b', hi: '#fefcbf' };
    if (['ignis', 'blaze', 'drako'].includes(id)) return { bg1: '#742a2a', bg2: '#1f0909', main: '#f56565', hi: '#fbd38d' };
    if (['lira', 'kraken'].includes(id)) return { bg1: '#234e52', bg2: '#0b1e21', main: '#63b3ed', hi: '#e6fffa' };
    if (['zeus', 'titanx', 'kronos'].includes(id)) return { bg1: '#2a4365', bg2: '#0d1829', main: '#90cdf4', hi: '#faf089' };
    if (['shido', 'vex', 'morgana', 'nyx', 'raven', 'zero'].includes(id)) return { bg1: '#44337a', bg2: '#160e29', main: '#b794f4', hi: '#fbb6ce' };
    if (['niki', 'pilo', 'selena', 'bard', 'silvia', 'oracle'].includes(id)) return { bg1: '#22543d', bg2: '#0b2117', main: '#68d391', hi: '#fefcbf' };
    if (['solar', 'ares', 'valkyrie', 'eirin'].includes(id)) return { bg1: '#744210', bg2: '#241505', main: '#f6ad55', hi: '#fffff0' };
    return { bg1: '#2d3748', bg2: '#11161f', main: '#cbd5e0', hi: '#90cdf4' };
  }

  function detectMotif(sk) {
    const t = (sk.name + ' ' + sk.type).toLowerCase();
    if (t.includes('ульт') && (t.includes('луч') || t.includes('шквал') || t.includes('дождь') || t.includes('дыра'))) return 'meteor';
    if (t.includes('рывок') || t.includes('выпад') || t.includes('шаг') || t.includes('прыжок') || t.includes('подкат') || t.includes('наскок') || t.includes('бросок') || sk.type.includes('dash')) return 'dash';
    if (t.includes('щит') || t.includes('эгида') || t.includes('бастион') || t.includes('купол') || t.includes('кожа') || t.includes('панцирь') || t.includes('парирование') || t.includes('защита')) return 'shield';
    if (t.includes('леч') || t.includes('исцел') || t.includes('благослов') || t.includes('свет') || t.includes('ремонт') || t.includes('отхил')) return 'heal';
    if (t.includes('стан') || t.includes('тюрьма') || t.includes('оковы') || t.includes('паутина') || t.includes('кандалы') || t.includes('колыбельная') || t.includes('хватка') || t.includes('замороз')) return 'stun';
    if (t.includes('тень') || t.includes('невидим') || t.includes('инвиз') || t.includes('завеса') || t.includes('затмение')) return 'stealth';
    if (t.includes('бег') || t.includes('ветер') || t.includes('ускор') || t.includes('грация') || t.includes('марш') || t.includes('огонь') || t.includes('шквал')) return 'speed';
    if (t.includes('выстрел') || t.includes('стрела') || t.includes('болт') || t.includes('залп') || t.includes('луч') || t.includes('молния') || t.includes('шар') || t.includes('сфера') || t.includes('кунай')) return 'shot';
    if (t.includes('метка') || t.includes('казнь') || t.includes('смерт') || t.includes('жатв') || t.includes('проклят')) return 'mark';
    return 'slash';
  }

  PixelSprites.getSkillIcon = function(heroId, skillIdx, size = 34) {
    const key = `sk_${heroId}_${skillIdx}_${size}`;
    if (iconCache[key]) return iconCache[key];

    const hero = GAME_DATA.heroes[heroId];
    const sk = hero?.skills[skillIdx];
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.scale(size / 16, size / 16);

    if (!sk) return c;
    const isUlt = skillIdx === hero.skills.length - 1;
    const pal = getPalette(hero, skillIdx, isUlt);
    const motif = detectMotif(sk);
    const seed = hashStr(heroId + '_' + sk.name + '_' + skillIdx);

    const g = ctx.createLinearGradient(0, 0, 16, 16);
    g.addColorStop(0, pal.bg1); g.addColorStop(1, pal.bg2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 16, 16);

    // Уникальный фоновый узор по хэшу навыка
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    if (seed % 3 === 0) { ctx.fillRect(2, 2, 12, 1); ctx.fillRect(2, 13, 12, 1); }
    else if (seed % 3 === 1) { ctx.fillRect(2, 2, 3, 3); ctx.fillRect(11, 11, 3, 3); }
    else { ctx.beginPath(); ctx.arc(8, 8, 6, 0, Math.PI * 2); ctx.fill(); }

    ctx.fillStyle = pal.main;
    if (motif === 'slash') {
      for (let i = 0; i < 9; i++) { ctx.fillStyle = i > 5 ? pal.hi : pal.main; ctx.fillRect(3 + i, 12 - i, 2, 2); }
      ctx.fillStyle = pal.hi; ctx.fillRect(3, 10, 4, 2);
    } else if (motif === 'dash') {
      ctx.fillRect(2, 7, 9, 2);
      ctx.fillStyle = pal.hi; ctx.fillRect(9, 4, 2, 8); ctx.fillRect(11, 5, 2, 6); ctx.fillRect(13, 7, 2, 2);
      ctx.fillStyle = pal.main; ctx.fillRect(2, 4, 4, 1); ctx.fillRect(3, 11, 4, 1);
    } else if (motif === 'shield') {
      ctx.fillRect(4, 3, 8, 6); ctx.fillRect(5, 9, 6, 3); ctx.fillRect(7, 12, 2, 2);
      ctx.fillStyle = pal.hi; ctx.fillRect(7, 4, 2, 7); ctx.fillRect(5, 6, 6, 2);
    } else if (motif === 'heal') {
      ctx.fillRect(6, 3, 4, 10); ctx.fillRect(3, 6, 10, 4);
      ctx.fillStyle = pal.hi; ctx.fillRect(7, 4, 2, 8); ctx.fillRect(4, 7, 8, 2);
    } else if (motif === 'stun') {
      ctx.fillRect(3, 4, 4, 4); ctx.fillRect(9, 8, 4, 4);
      ctx.fillStyle = pal.hi; ctx.fillRect(6, 6, 4, 4);
    } else if (motif === 'stealth') {
      ctx.beginPath(); ctx.arc(8, 8, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = pal.bg2; ctx.fillRect(5, 6, 6, 4);
      ctx.fillStyle = pal.hi; ctx.fillRect(7, 7, 2, 2);
    } else if (motif === 'speed') {
      ctx.fillRect(3, 4, 8, 2); ctx.fillRect(5, 7, 9, 2); ctx.fillRect(2, 10, 8, 2);
      ctx.fillStyle = pal.hi; ctx.fillRect(11, 4, 2, 2); ctx.fillRect(12, 10, 2, 2);
    } else if (motif === 'shot') {
      ctx.fillRect(2, 7, 10, 2);
      ctx.fillStyle = pal.hi; ctx.beginPath(); ctx.arc(11, 8, 3, 0, Math.PI * 2); ctx.fill();
    } else if (motif === 'mark') {
      ctx.fillRect(5, 3, 6, 6); ctx.fillRect(6, 9, 4, 3);
      ctx.fillStyle = pal.bg2; ctx.fillRect(6, 5, 1, 2); ctx.fillRect(9, 5, 1, 2);
      ctx.fillStyle = pal.hi; ctx.fillRect(7, 12, 2, 2);
    } else {
      ctx.beginPath(); ctx.arc(8, 8, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = pal.hi; ctx.fillRect(6, 4, 4, 4); ctx.fillRect(4, 9, 3, 3); ctx.fillRect(9, 9, 3, 3);
    }

    iconCache[key] = c;
    return c;
  };
  // Отрисовка уникальных иконок на круглых кнопках умений в бою
  function applyBattleSkillIcons() {
    const p = typeof getPlayerHero === 'function' ? getPlayerHero() : null;
    if (!p) return;

    const ultIdx = p.skills.length - 1;
    const map = [
      { btnId: 'btn-s1', cdId: 'cd-0', idx: 0, tag: '1' },
      { btnId: 'btn-s2', cdId: 'cd-1', idx: 1, tag: '2' },
      { btnId: 'btn-s3', cdId: 'cd-2', idx: 2, tag: '3' },
      { btnId: 'btn-s4', cdId: 'cd-3', idx: p.skills.length >= 5 ? 3 : -1, tag: '4' },
      { btnId: 'btn-ult', cdId: 'cd-ult', idx: ultIdx, tag: 'У' }
    ];

    map.forEach(item => {
      const btn = document.getElementById(item.btnId);
      const cdMask = document.getElementById(item.cdId);
      if (!btn || item.idx < 0 || !p.skills[item.idx]) return;

      btn.style.overflow = 'hidden';
      btn.style.padding = '0';
      const size = item.btnId === 'btn-ult' ? 50 : (item.btnId === 'btn-s4' ? 42 : 46);
      const ico = PixelSprites.getSkillIcon(p.heroId, item.idx, size);

      btn.innerHTML = '';
      ico.style.cssText = 'width:100%; height:100%; border-radius:50%; pointer-events:none; display:block;';
      btn.appendChild(ico);

      const badge = document.createElement('span');
      badge.textContent = item.tag;
      badge.style.cssText = 'position:absolute; bottom:1px; right:4px; font-size:9px; font-weight:bold; color:#fff; text-shadow:0 1px 2px #000; pointer-events:none; z-index:2;';
      btn.appendChild(badge);

      if (cdMask) {
        cdMask.style.zIndex = '3';
        btn.appendChild(cdMask);
      }
    });
  }

  // Также показываем иконки навыков в карточке описания героя в лобби
  const prevRenderDetails = renderHeroDetails;
  renderHeroDetails = function() {
    prevRenderDetails();
    const rows = document.querySelectorAll('#hero-details .skill-row');
    rows.forEach((row, idx) => {
      const ico = PixelSprites.getSkillIcon(lobbyState.heroId, idx, 32);
      ico.style.cssText = 'border-radius:6px; border:1px solid #ecc94b; flex-shrink:0;';
      const wrap = document.createElement('div');
      wrap.style.cssText = 'display:flex; gap:8px; align-items:center;';
      const textCol = document.createElement('div');
      textCol.innerHTML = row.innerHTML;
      row.innerHTML = '';
      wrap.appendChild(ico);
      wrap.appendChild(textCol);
      row.appendChild(wrap);
    });
  };

  const prevStartMatch = startMatch;
  startMatch = function() {
    prevStartMatch();
    applyBattleSkillIcons();
  };

  if (typeof renderHeroDetails === 'function') renderHeroDetails();
})();
