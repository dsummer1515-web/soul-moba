const PixelSprites = (() => {
  const cache = {};

  function createCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    return { c, ctx };
  }

  // Рисует пиксельный прямоугольник с вертикальным градиентом и тёмным контуром Soul Knight
  function drawGradBlock(ctx, x, y, w, h, topColor, botColor, outline = true) {
    if (outline) {
      ctx.fillStyle = '#0d1117';
      ctx.fillRect(x - 1, y, w + 2, h);
      ctx.fillRect(x, y - 1, w, h + 2);
    }
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, topColor);
    grad.addColorStop(1, botColor);
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
  }

  // Рисует светящийся градиентный кристалл/сферу
  function drawGlowOrb(ctx, cx, cy, r, innerCol, outerCol) {
    const grad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 1, cx, cy, r);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.35, innerCol);
    grad.addColorStop(1, outerCol);
    ctx.fillStyle = grad;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r) {
          ctx.fillRect(Math.round(cx + dx), Math.round(cy + dy), 1, 1);
        }
      }
    }
  }

  // Тень под персонажем
  function drawShadow(ctx, cx, cy, rx, ry) {
    ctx.fillStyle = 'rgba(8, 12, 18, 0.55)';
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1) {
          ctx.fillRect(cx + dx, cy + dy, 1, 1);
        }
      }
    }
  }

  // Отрисовка Башен, Тронов, Миньонов, Лесных стражей, Титана и Лорда
  function getEntitySprite(type, team = 'blue', scale = 3) {
    const key = `ent_${type}_${team}_${scale}`;
    if (cache[key]) return cache[key];

    const isBlue = team === 'blue';
    const cTop = isBlue ? '#63b3ed' : '#fc8181';
    const cBot = isBlue ? '#1a365d' : '#742a2a';
    const cGlow = isBlue ? '#bee3f8' : '#fed7d7';

    if (type === 'tower') {
      const { c, ctx } = createCanvas(24 * scale, 32 * scale);
      ctx.scale(scale, scale);
      drawShadow(ctx, 12, 29, 9, 3);
      // Каменное основание с градиентом
      drawGradBlock(ctx, 5, 22, 14, 7, '#718096', '#2d3748');
      drawGradBlock(ctx, 7, 13, 10, 9, '#a0aec0', '#4a5568');
      // Рунические полосы команды
      drawGradBlock(ctx, 9, 15, 6, 5, cTop, cBot, false);
      // Левитирующий градиентный кристалл сверху
      drawGlowOrb(ctx, 12, 6, 4.5, cGlow, cTop);
      ctx.fillStyle = '#0d1117';
      ctx.fillRect(11, 1, 2, 1);
      ctx.fillRect(11, 11, 2, 1);
      cache[key] = c;
      return c;
    }

    if (type === 'throne') {
      const { c, ctx } = createCanvas(32 * scale, 36 * scale);
      ctx.scale(scale, scale);
      drawShadow(ctx, 16, 33, 13, 4);
      // Ступенчатый пьедестал
      drawGradBlock(ctx, 4, 25, 24, 7, '#718096', '#1a202c');
      drawGradBlock(ctx, 7, 18, 18, 7, '#a0aec0', '#2d3748');
      // Боковые пилоны
      drawGradBlock(ctx, 5, 11, 4, 12, cTop, cBot);
      drawGradBlock(ctx, 23, 11, 4, 12, cTop, cBot);
      // Центральный мега-кристалл Трона
      drawGlowOrb(ctx, 16, 11, 6.5, '#ffffff', cTop);
      cache[key] = c;
      return c;
    }

    if (type === 'minion') {
      const { c, ctx } = createCanvas(16 * scale, 18 * scale);
      ctx.scale(scale, scale);
      drawShadow(ctx, 8, 16, 5, 2);
      // Тело в плаще с градиентом
      drawGradBlock(ctx, 5, 8, 6, 6, cTop, cBot);
      // Голова в капюшоне
      drawGradBlock(ctx, 4, 3, 8, 6, cTop, cBot);
      // Светящиеся глаза
      ctx.fillStyle = '#fefcbf';
      ctx.fillRect(6, 6, 1, 1);
      ctx.fillRect(9, 6, 1, 1);
      // Маленький меч/посох
      drawGradBlock(ctx, 12, 6, 2, 6, '#edf2f7', '#718096');
      cache[key] = c;
      return c;
    }

    if (type === 'lord') {
      const { c, ctx } = createCanvas(28 * scale, 30 * scale);
      ctx.scale(scale, scale);
      drawShadow(ctx, 14, 27, 10, 3);
      // Мощный торс с черно-фиолетово-золотым градиентом
      drawGradBlock(ctx, 6, 11, 16, 12, '#805ad5', '#1a1025');
      // Наплечники с золотым отливом
      drawGradBlock(ctx, 3, 10, 5, 6, '#ecc94b', '#744210');
      drawGradBlock(ctx, 20, 10, 5, 6, '#ecc94b', '#744210');
      // Голова и рога Лорда
      drawGradBlock(ctx, 8, 4, 12, 8, '#553c9a', '#0d1117');
      drawGradBlock(ctx, 6, 1, 2, 4, '#fefcbf', '#d69e2e');
      drawGradBlock(ctx, 20, 1, 2, 4, '#fefcbf', '#d69e2e');
      // Пылающие глаза и ядро в груди
      ctx.fillStyle = '#f56565';
      ctx.fillRect(10, 7, 2, 2);
      ctx.fillRect(16, 7, 2, 2);
      drawGlowOrb(ctx, 14, 16, 2.5, '#fbd38d', '#d69e2e');
      // Ноги
      drawGradBlock(ctx, 8, 23, 4, 4, '#4a5568', '#1a202c');
      drawGradBlock(ctx, 16, 23, 4, 4, '#4a5568', '#1a202c');
      cache[key] = c;
      return c;
    }

    // Лесные монстры (волки, стражи баффов, Древний Титан)
    const { c, ctx } = createCanvas(20 * scale, 20 * scale);
    ctx.scale(scale, scale);
    drawShadow(ctx, 10, 18, 7, 2);
    const topC = team === 'buff_cdr' ? '#63b3ed' : (team === 'buff_atk' ? '#fc8181' : '#68d391');
    const botC = team === 'buff_cdr' ? '#1a365d' : (team === 'buff_atk' ? '#742a2a' : '#1c4532');
    drawGradBlock(ctx, 4, 6, 12, 9, topC, botC);
    // Уши / кристаллы на спине
    drawGradBlock(ctx, 5, 3, 3, 3, '#fefcbf', topC);
    drawGradBlock(ctx, 12, 3, 3, 3, '#fefcbf', topC);
    // Глаза
    ctx.fillStyle = '#fefcbf';
    ctx.fillRect(7, 9, 2, 2);
    ctx.fillRect(11, 9, 2, 2);
    cache[key] = c;
    return c;
  }
  // Палитры градиентов (top = верхний светлый тон, bot = глубокий тёмный тон, weapon = цвет оружия/магии, eye = глаза)
  const heroStyles = {
    // Оригинальные 8 героев
    shido:     { shape: 'assassin', top: '#44337a', bot: '#09070d', weapon: '#d53f8c', eye: '#f56565' }, // Черно-фиолетовый градиент
    ares:      { shape: 'knight',   top: '#f6e05e', bot: '#744210', weapon: '#edf2f7', eye: '#63b3ed' },
    niki:      { shape: 'mage',     top: '#68d391', bot: '#1c4532', weapon: '#fefcbf', eye: '#ffffff' },
    pilo:      { shape: 'mage',     top: '#4fd1c5', bot: '#1d4044', weapon: '#e6fffa', eye: '#ffffff' },
    zon:       { shape: 'tank',     top: '#a0aec0', bot: '#1a202c', weapon: '#ed8936', eye: '#63b3ed' },
    runo:      { shape: 'fighter',  top: '#fc8181', bot: '#63171b', weapon: '#edf2f7', eye: '#fefcbf' },
    don:       { shape: 'fighter',  top: '#f6ad55', bot: '#652b19', weapon: '#fbd38d', eye: '#ffffff' },
    win:       { shape: 'marksman', top: '#63b3ed', bot: '#1a365d', weapon: '#ecc94b', eye: '#ffffff' },

    // Маги (9-15)
    vex:       { shape: 'mage',     top: '#553c9a', bot: '#0d0914', weapon: '#9f7aea', eye: '#e9d8fd' },
    ignis:     { shape: 'mage',     top: '#f56565', bot: '#742a2a', weapon: '#fbd38d', eye: '#fefcbf' },
    lira:      { shape: 'mage',     top: '#90cdf4', bot: '#2a4365', weapon: '#e6fffa', eye: '#ffffff' },
    solar:     { shape: 'mage',     top: '#fefcbf', bot: '#b7791f', weapon: '#ffffff', eye: '#ecc94b' },
    morgana:   { shape: 'mage',     top: '#48bb78', bot: '#1a202c', weapon: '#b794f4', eye: '#68d391' },
    kronos:    { shape: 'mage',     top: '#ecc94b', bot: '#2c5282', weapon: '#90cdf4', eye: '#fefcbf' },
    zeus:      { shape: 'mage',     top: '#63b3ed', bot: '#2d3748', weapon: '#fefcbf', eye: '#90cdf4' },

    // Убийцы (16-21)
    kai:       { shape: 'assassin', top: '#e53e3e', bot: '#1a202c', weapon: '#cbd5e0', eye: '#feb2b2' },
    nyx:       { shape: 'assassin', top: '#38a169', bot: '#0d1117', weapon: '#9ae6b4', eye: '#f56565' },
    raven:     { shape: 'assassin', top: '#2d3748', bot: '#09070d', weapon: '#805ad5', eye: '#d6bcfa' },
    zero:      { shape: 'assassin', top: '#3182ce', bot: '#0d1117', weapon: '#63b3ed', eye: '#00ffff' },
    fenrir:    { shape: 'assassin', top: '#718096', bot: '#1a202c', weapon: '#fc8181', eye: '#f56565' },
    akira:     { shape: 'assassin', top: '#d53f8c', bot: '#1a1025', weapon: '#edf2f7', eye: '#fed7e2' },

    // Стрелки (22-26)
    kassi:     { shape: 'marksman', top: '#805ad5', bot: '#221638', weapon: '#e2e8f0', eye: '#d6bcfa' },
    reks:      { shape: 'marksman', top: '#dd6b20', bot: '#2d3748', weapon: '#ecc94b', eye: '#fefcbf' },
    eirin:     { shape: 'marksman', top: '#e2e8f0', bot: '#2b6cb0', weapon: '#90cdf4', eye: '#ffffff' },
    blaze:     { shape: 'marksman', top: '#c53030', bot: '#2d3748', weapon: '#f6ad55', eye: '#fefcbf' },
    silvia:    { shape: 'marksman', top: '#38a169', bot: '#1c4532', weapon: '#fbd38d', eye: '#9ae6b4' },

    // Танки (27-31)
    goliath:   { shape: 'tank',     top: '#975a16', bot: '#2d1e12', weapon: '#cbd5e0', eye: '#fbd38d' },
    brut:      { shape: 'tank',     top: '#68d391', bot: '#22382b', weapon: '#e53e3e', eye: '#f56565' },
    titanx:    { shape: 'tank',     top: '#4299e1', bot: '#1a202c', weapon: '#63b3ed', eye: '#fefcbf' },
    bastion:   { shape: 'tank',     top: '#d69e2e', bot: '#2d3748', weapon: '#edf2f7', eye: '#90cdf4' },
    kraken:    { shape: 'tank',     top: '#319795', bot: '#132a2e', weapon: '#81e6d9', eye: '#f56565' },

    // Бойцы и Рыцари (32-36)
    valkyrie:  { shape: 'knight',   top: '#fefcbf', bot: '#975a16', weapon: '#63b3ed', eye: '#ffffff' },
    hector:    { shape: 'knight',   top: '#e53e3e', bot: '#2d3748', weapon: '#ecc94b', eye: '#fefcbf' },
    ragnar:    { shape: 'fighter',  top: '#3182ce', bot: '#1a202c', weapon: '#cbd5e0', eye: '#90cdf4' },
    drako:     { shape: 'fighter',  top: '#c53030', bot: '#321414', weapon: '#f6ad55', eye: '#ecc94b' },
    kenshi:    { shape: 'knight',   top: '#2b6cb0', bot: '#0d1117', weapon: '#90cdf4', eye: '#ffffff' },

    // Поддержка (37-40)
    selena:    { shape: 'mage',     top: '#b794f4', bot: '#221638', weapon: '#fefcbf', eye: '#e9d8fd' },
    oracle:    { shape: 'mage',     top: '#81e6d9', bot: '#1d4044', weapon: '#ecc94b', eye: '#ffffff' },
    bard:      { shape: 'mage',     top: '#f6ad55', bot: '#553c9a', weapon: '#fefcbf', eye: '#ffffff' },
    bob:       { shape: 'fighter',  top: '#ecc94b', bot: '#2d3748', weapon: '#63b3ed', eye: '#90cdf4' }
  };

  function getHeroSprite(heroId, team = 'blue', scale = 2) {
    const key = `hero_hd_${heroId}_${team}_${scale}`;
    if (cache[key]) return cache[key];

    const st = heroStyles[heroId] || heroStyles.ares;
    const { c, ctx } = createCanvas(24 * scale, 26 * scale);
    ctx.scale(scale, scale);

    // Тень и кольцо команды под ногами
    drawShadow(ctx, 12, 23, 8, 2.5);
    ctx.fillStyle = team === 'blue' ? 'rgba(66, 153, 225, 0.75)' : 'rgba(245, 101, 101, 0.75)';
    ctx.fillRect(6, 22, 12, 2);

    if (st.shape === 'tank') {
      // Широкий бронированный силуэт танка
      drawGradBlock(ctx, 5, 10, 14, 10, st.top, st.bot);
      drawGradBlock(ctx, 3, 9, 4, 6, st.top, st.bot);
      drawGradBlock(ctx, 17, 9, 4, 6, st.top, st.bot);
      drawGradBlock(ctx, 7, 3, 10, 7, st.top, st.bot);
      // Визор/глаза
      ctx.fillStyle = st.eye;
      ctx.fillRect(9, 6, 6, 2);
      // Щит/молот
      drawGradBlock(ctx, 18, 11, 4, 9, st.weapon, '#2d3748');
    } else if (st.shape === 'assassin') {
      // Стройный силуэт убийцы в градиентном плаще с капюшоном
      drawGradBlock(ctx, 7, 10, 10, 10, st.top, st.bot);
      // Развевающийся подол плаща с глубоким градиентом
      drawGradBlock(ctx, 5, 13, 3, 8, st.top, st.bot);
      drawGradBlock(ctx, 16, 13, 3, 8, st.top, st.bot);
      // Капюшон
      drawGradBlock(ctx, 7, 3, 10, 8, st.top, st.bot);
      // Тёмное лицо под капюшоном и светящиеся глаза
      ctx.fillStyle = '#09070d';
      ctx.fillRect(9, 6, 6, 3);
      ctx.fillStyle = st.eye;
      ctx.fillRect(9, 7, 2, 1);
      ctx.fillRect(13, 7, 2, 1);
      // Парные клинки с градиентом
      drawGradBlock(ctx, 3, 12, 2, 7, '#ffffff', st.weapon);
      drawGradBlock(ctx, 19, 12, 2, 7, '#ffffff', st.weapon);
    } else if (st.shape === 'mage') {
      // Мантия мага с градиентом и светящимся посохом
      drawGradBlock(ctx, 6, 10, 12, 11, st.top, st.bot);
      drawGradBlock(ctx, 7, 3, 10, 7, st.top, st.bot);
      ctx.fillStyle = '#fbd38d';
      ctx.fillRect(9, 6, 6, 3);
      ctx.fillStyle = st.eye;
      ctx.fillRect(10, 7, 1, 1);
      ctx.fillRect(13, 7, 1, 1);
      // Посох со сферой
      drawGradBlock(ctx, 19, 6, 2, 15, '#975a16', '#2d1e12');
      drawGlowOrb(ctx, 20, 5, 2.5, '#ffffff', st.weapon);
    } else if (st.shape === 'marksman') {
      // Стрелок в плаще с луком/арбалетом
      drawGradBlock(ctx, 7, 10, 10, 10, st.top, st.bot);
      drawGradBlock(ctx, 7, 3, 10, 7, st.top, st.bot);
      ctx.fillStyle = '#fbd38d';
      ctx.fillRect(9, 6, 6, 3);
      ctx.fillStyle = st.eye;
      ctx.fillRect(10, 7, 1, 1);
      ctx.fillRect(13, 7, 1, 1);
      // Лук/пушка
      drawGradBlock(ctx, 18, 8, 2, 10, st.weapon, '#744210');
      ctx.fillStyle = '#bee3f8';
      ctx.fillRect(17, 9, 1, 8);
    } else {
      // Рыцарь / Боец в латах со шлемом и мечом
      drawGradBlock(ctx, 6, 10, 12, 10, st.top, st.bot);
      drawGradBlock(ctx, 7, 3, 10, 7, st.top, st.bot);
      // Плюмаж на шлеме
      drawGradBlock(ctx, 10, 1, 4, 2, st.weapon, st.top);
      ctx.fillStyle = st.eye;
      ctx.fillRect(9, 6, 6, 2);
      // Меч в правой руке
      drawGradBlock(ctx, 19, 6, 2, 12, '#ffffff', st.weapon);
      if (st.shape === 'knight') {
        // Щит Рыцаря в левой руке
        drawGradBlock(ctx, 3, 11, 4, 7, st.top, st.bot);
      }
    }

    // Ноги
    drawGradBlock(ctx, 8, 20, 3, 3, '#4a5568', '#1a202c');
    drawGradBlock(ctx, 13, 20, 3, 3, '#4a5568', '#1a202c');

    cache[key] = c;
    return c;
  }

  return { getHeroSprite, getEntitySprite };
})();
