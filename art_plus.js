// Расширение графики: иконки 100 предметов и портреты героев на фоне сакуры
(function() {
  const artCache = {};

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    return { c, ctx };
  }

  PixelSprites.getItemIcon = function(itemId, size = 28) {
    const key = `ico_${itemId}_${size}`;
    if (artCache[key]) return artCache[key];

    const num = parseInt(itemId.replace('it_', ''), 10) || 1;
    const { c, ctx } = makeCanvas(size, size);
    ctx.scale(size / 16, size / 16);

    let bg1 = '#5a1e1e', bg2 = '#1a0909', col = '#fc8181', hi = '#fbd38d';
    if (num >= 21 && num <= 40) { bg1 = '#3b286b'; bg2 = '#120b24'; col = '#b794f4'; hi = '#63b3ed'; }
    else if (num >= 41 && num <= 60) { bg1 = '#235257'; bg2 = '#0c1f22'; col = '#81e6d9'; hi = '#ecc94b'; }
    else if (num >= 61 && num <= 80) { bg1 = '#1e4d36'; bg2 = '#0b1f15'; col = '#68d391'; hi = '#fefcbf'; }
    else if (num >= 81) { bg1 = '#7c4711'; bg2 = '#241304'; col = '#ecc94b'; hi = '#fed7e2'; }

    const g = ctx.createLinearGradient(0, 0, 0, 16);
    g.addColorStop(0, bg1); g.addColorStop(1, bg2);
    ctx.fillStyle = '#0d1117'; ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = g; ctx.fillRect(1, 1, 14, 14);

    ctx.fillStyle = col;
    if (num <= 20) {
      for (let i = 0; i < 8; i++) { ctx.fillStyle = i > 5 ? '#fff' : col; ctx.fillRect(4 + i, 11 - i, 2, 2); }
      ctx.fillStyle = hi; ctx.fillRect(3, 9, 4, 2);
    } else if (num <= 40) {
      ctx.beginPath(); ctx.arc(8, 7, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = hi; ctx.fillRect(6, 5, 2, 2);
      ctx.fillStyle = '#cbd5e0'; ctx.fillRect(5, 12, 6, 2);
    } else if (num <= 60) {
      ctx.fillRect(4, 3, 8, 7); ctx.fillRect(6, 10, 4, 3);
      ctx.fillStyle = hi; ctx.fillRect(7, 6, 2, 2);
    } else if (num <= 80) {
      ctx.fillRect(5, 3, 4, 8); ctx.fillRect(5, 9, 7, 4);
      ctx.fillStyle = hi; ctx.fillRect(3, 4, 2, 3);
    } else {
      ctx.fillStyle = hi; ctx.fillRect(4, 5, 8, 5);
      ctx.fillStyle = col; ctx.fillRect(7, 10, 2, 3); ctx.fillRect(5, 13, 6, 1);
    }
    artCache[key] = c;
    return c;
  };

  PixelSprites.getHeroPortrait = function(heroId) {
    const key = `port_${heroId}`;
    if (artCache[key]) return artCache[key];

    const { c, ctx } = makeCanvas(170, 160);
    const sky = ctx.createLinearGradient(0, 0, 0, 160);
    sky.addColorStop(0, '#190f26'); sky.addColorStop(0.6, '#2f1a42'); sky.addColorStop(1, '#1a202c');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 170, 160);

    // Луна и ветка сакуры с цветами
    ctx.fillStyle = 'rgba(254, 252, 191, 0.22)';
    ctx.beginPath(); ctx.arc(132, 36, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2d1e12'; ctx.fillRect(0, 22, 105, 5); ctx.fillRect(50, 27, 42, 3);

    const petals = Array.of([16,18],[34,14],[56,20],[78,16],[94,25],[26,32],[68,31],[118,72],[30,90],[142,112],[20,130]);
    petals.forEach(([px, py], i) => {
      ctx.fillStyle = i % 2 === 0 ? '#fbb6ce' : '#fed7e2'; ctx.fillRect(px, py, 5, 4);
      ctx.fillStyle = '#d53f8c'; ctx.fillRect(px + 2, py + 1, 2, 2);
    });

    const sp = PixelSprites.getHeroSprite(heroId, 'blue', 4);
    ctx.drawImage(sp, 85 - sp.width / 2, 36);
    artCache[key] = c;
    return c;
  };
})();
