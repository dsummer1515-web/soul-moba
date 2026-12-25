// Файл multiplayer.js
let ws = null;

function connectMultiplayer(onMessageCallback) {
  const isBrowser = location.protocol.startsWith('http') && location.hostname !== 'localhost';
  
  let wsUrl;
  if (isBrowser) {
    // Если кент зашел через Chrome — адрес подтянется сам
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    wsUrl = `${proto}//${location.host}`;
  } else {
    // Если ты зашел с APK — выскочит окно, куда ты вставишь ссылку из терминала
    const savedHost = localStorage.getItem('moba_server') || '';
    const host = prompt('Введи домен сервера (без https://):', savedHost);
    if (!host) return null;
    localStorage.setItem('moba_server', host.trim()); // <-- вот он здесь уже внутри
    wsUrl = `wss://${host.trim()}`;
  }

  ws = new WebSocket(wsUrl);
  ws.onmessage = (e) => onMessageCallback(JSON.parse(e.data));
  return ws;
}
