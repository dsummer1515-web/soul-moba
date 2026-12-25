const SoundFX = (() => {
  let ctx = null;
  let currentTrack = null;
  let bgmTimer = null;
  let mp3Audio = null;

  function unlock() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }

  ['touchstart', 'touchend', 'mousedown', 'click'].forEach(ev => {
    document.addEventListener(ev, () => {
      unlock();
      if (!currentTrack) playMusic('lobby');
    }, { passive: true });
  });

  // Сочные кинематографичные звуки боя (через фильтр, без резкого 8-bit)
  function fx(f1, f2, dur, type = 'triangle', vol = 0.30) {
    unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = type;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);
    osc.frequency.setValueAtTime(f1, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(45, f2), now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
    osc.start(now); osc.stop(now + dur);
  }
  // Мягкий оркестровый аккорд через Low-Pass фильтр для фоновой музыки
  function playPadChord(freqs, dur, vol = 0.08) {
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, now);
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, now);
    master.gain.linearRampToValueAtTime(vol, now + dur * 0.25);
    master.gain.exponentialRampToValueAtTime(0.001, now + dur);
    filter.connect(master); master.connect(ctx.destination);

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, now);
      osc.connect(filter);
      osc.start(now); osc.stop(now + dur);
    });
  }

  function playMusic(trackId) {
    if (currentTrack === trackId) return;
    currentTrack = trackId;
    if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
    if (mp3Audio) { mp3Audio.pause(); mp3Audio = null; }

    // Пробуем загрузить студийный MP3 из assets/music/, если ты его добавишь
    const audio = new Audio(`assets/music/${trackId}.mp3`);
    audio.loop = true; audio.volume = 0.45;
    audio.play().then(() => { mp3Audio = audio; }).catch(() => {
      // Иначе запускаем встроенный глубокий кинематографичный саундтрек
      const themes = {
        lobby:   { tempo: 2600, chords: [[110, 164.8, 220, 261.6], [87.3, 130.8, 174.6, 220], [98, 146.8, 196, 246.9], [82.4, 123.5, 164.8, 207.6]] },
        emerald: { tempo: 3000, chords: [[98, 146.8, 196, 233.1], [87.3, 130.8, 174.6, 207.6], [73.4, 110, 146.8, 174.6], [82.4, 123.5, 164.8, 196]] },
        ruins:   { tempo: 2100, chords: [[82.4, 123.5, 164.8, 196], [87.3, 130.8, 174.6, 220], [73.4, 110, 146.8, 174.6], [65.4, 98, 130.8, 164.8]] },
        shadow:  { tempo: 2800, chords: [[73.4, 110, 138.6, 174.6], [69.3, 103.8, 138.6, 164.8], [65.4, 98, 123.5, 155.6], [61.7, 92.5, 123.5, 146.8]] }
      };
      const t = themes[trackId] || themes.lobby;
      let step = 0;
      const tick = () => { playPadChord(t.chords[step % t.chords.length], t.tempo / 1000, 0.09); step++; };
      tick();
      bgmTimer = setInterval(tick, t.tempo);
    });
  }

  return {
    playMusic,
    playAttack: () => fx(340, 110, 0.12, 'sawtooth', 0.28),
    playSkill:  () => fx(520, 210, 0.22, 'triangle', 0.34),
    playUlt:    () => { fx(260, 740, 0.32, 'sawtooth', 0.38); setTimeout(() => fx(620, 180, 0.28, 'triangle', 0.35), 140); },
    playDash:   () => fx(220, 580, 0.16, 'sine', 0.35),
    playBuy:    () => { fx(580, 880, 0.10, 'sine', 0.30); setTimeout(() => fx(880, 1180, 0.15, 'sine', 0.30), 80); },
    playKill:   () => { fx(380, 760, 0.16, 'triangle', 0.36); setTimeout(() => fx(760, 1040, 0.26, 'triangle', 0.36), 120); },
    playDeath:  () => fx(260, 65, 0.55, 'sawtooth', 0.38),
    playLord:   () => { fx(140, 210, 0.40, 'sawtooth', 0.40); setTimeout(() => fx(210, 290, 0.50, 'sawtooth', 0.40), 260); }
  };
})();
  const origStartMatch = startMatch;
  startMatch = function() {
    origStartMatch();
    if (typeof SoundFX !== 'undefined') SoundFX.playMusic(lobbyState.mapId);
  };