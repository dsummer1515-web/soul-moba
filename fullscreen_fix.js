// Полноэкранный режим Android без изменения расположения кнопок
(function() {
  function enterFullscreen() {
    const el = document.documentElement;
    if (!document.fullscreenElement && !document.webkitFullscreenElement) {
      if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    }
  }

  // Добавляем кнопку "Экран" в верхнюю панель HUD
  const hudBoxes = document.querySelectorAll('#hud-top .hud-box');
  const rightHud = hudBoxes.item(hudBoxes.length - 1);
  if (rightHud && !document.getElementById('btn-fs')) {
    const fsBtn = document.createElement('button');
    fsBtn.id = 'btn-fs';
    fsBtn.className = 'btn-mini';
    fsBtn.style.cssText = 'background:#48bb78; color:#10141a;';
    fsBtn.textContent = 'Экран';
    fsBtn.onclick = enterFullscreen;
    rightHud.appendChild(fsBtn);
  }

  // Автоматически включаем полный экран при старте матча
  const origStart = startMatch;
  startMatch = function() {
    enterFullscreen();
    origStart();
  };
})();