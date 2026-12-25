const http = require('http');
const fs = require('fs');
const path = require('path');
const WebSocket = require('ws');

const PORT = process.env.PORT || 8080;
const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.png': 'image/png' };

const httpServer = http.createServer((req, res) => {
  const cleanUrl = req.url.split('?')[0];
  const filePath = path.join(__dirname, cleanUrl === '/' ? 'index.html' : cleanUrl);
  fs.readFile(filePath, (err, content) => {
    if (err) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': mime[path.extname(filePath)] || 'text/plain' });
    res.end(content);
  });
});

const wss = new WebSocket.Server({ server: httpServer });
const users = new Map();
const rooms = new Map();

function send(ws, data) {
  if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data));
}

function broadcastRoom(room, data) {
  room.players.forEach(p => {
    const u = users.get(p.nick.toLowerCase());
    if (u && u.ws) send(u.ws, data);
  });
}

function sendFriendsList(user) {
  if (!user.ws) return;
  const list = Array.from(user.friends).map(fLower => {
    const fu = users.get(fLower);
    return {
      nick: fu ? fu.nick : fLower,
      online: Boolean(fu && fu.ws),
      inGame: Boolean(fu && fu.roomId && rooms.get(fu.roomId) && rooms.get(fu.roomId).started)
    };
  });
  send(user.ws, { type: 'friends_list', friends: list });
}

function createRoomFor(user, heroId, runes, build) {
  const roomId = 'r_' + Math.random().toString(36).slice(2, 7);
  const room = {
    id: roomId,
    started: false,
    mapId: 'emerald',
    seed: Date.now(),
    players: [{
      id: user.nick,
      name: user.nick,
      nick: user.nick,
      team: 'blue',
      heroId: heroId || 'shido',
      runes: runes || [],
      build: build || [],
      isHost: true
    }]
  };
  rooms.set(roomId, room);
  user.roomId = roomId;
  send(user.ws, { type: 'room_state', room: room });
}
wss.on('connection', ws => {
  let currentUser = null;

  ws.on('message', raw => {
    let data;
    try { data = JSON.parse(raw); } catch { return; }

    if (data.type === 'login') {
      const nick = (data.nick || '').trim().slice(0, 16);
      if (!nick) return;
      const key = nick.toLowerCase();

      let user = users.get(key);
      if (!user) {
        user = { nick: nick, friends: new Set(), ws: ws, roomId: null };
        users.set(key, user);
      } else {
        user.ws = ws;
      }
      currentUser = user;

      send(ws, { type: 'logged_in', nick: user.nick });
      createRoomFor(user, data.heroId, data.runes, data.build);
      sendFriendsList(user);
      user.friends.forEach(fKey => { const f = users.get(fKey); if (f) sendFriendsList(f); });
      return;
    }

    if (!currentUser) return;

    if (data.type === 'add_friend') {
      const targetKey = (data.targetNick || '').trim().toLowerCase();
      if (!targetKey || targetKey === currentUser.nick.toLowerCase()) {
        send(ws, { type: 'toast', msg: 'Некорректный ник' });
        return;
      }
      const targetUser = users.get(targetKey);
      if (!targetUser) {
        send(ws, { type: 'toast', msg: 'Игрок не найден (он должен хотя бы раз зайти в игру)' });
        return;
      }
      currentUser.friends.add(targetKey);
      targetUser.friends.add(currentUser.nick.toLowerCase());
      sendFriendsList(currentUser);
      sendFriendsList(targetUser);
      send(ws, { type: 'toast', msg: targetUser.nick + ' добавлен в друзья!' });
      send(targetUser.ws, { type: 'toast', msg: currentUser.nick + ' добавил вас в друзья!' });
    } else if (data.type === 'invite_friend') {
      const targetUser = users.get((data.targetNick || '').toLowerCase());
      if (!targetUser || !targetUser.ws) {
        send(ws, { type: 'toast', msg: 'Друг сейчас не в сети' });
        return;
      }
      send(targetUser.ws, { type: 'invite_received', fromNick: currentUser.nick, roomId: currentUser.roomId });
      send(ws, { type: 'toast', msg: 'Приглашение отправлено ' + targetUser.nick });
    } else if (data.type === 'accept_invite') {
      const room = rooms.get(data.roomId);
      if (!room || room.started) {
        send(ws, { type: 'toast', msg: 'Лобби недоступно или матч начался' });
        return;
      }
      if (currentUser.roomId) rooms.delete(currentUser.roomId);
      currentUser.roomId = room.id;
      room.players = room.players.filter(p => p.nick !== currentUser.nick);
      room.players.push({
        id: currentUser.nick,
        name: currentUser.nick,
        nick: currentUser.nick,
        team: 'blue',
        heroId: data.heroId || 'shido',
        runes: data.runes || [],
        build: data.build || [],
        isHost: false
      });
      broadcastRoom(room, { type: 'room_state', room: room });
    } else if (data.type === 'update_slot') {
      const room = rooms.get(currentUser.roomId);
      if (!room) return;
      const p = room.players.find(x => x.nick === currentUser.nick);
      if (p) {
        Object.assign(p, { team: data.team, heroId: data.heroId, runes: data.runes, build: data.build });
        if (p.isHost && data.mapId) room.mapId = data.mapId;
        broadcastRoom(room, { type: 'room_state', room: room });
      }
    } else if (data.type === 'start_game') {
      const room = rooms.get(currentUser.roomId);
      if (!room) return;
      const p = room.players.find(x => x.nick === currentUser.nick);
      if (p && p.isHost) {
        room.started = true;
        room.seed = Date.now();
        broadcastRoom(room, { type: 'game_started', room: room });
      }
    } else if (data.type === 'cmd') {
      const room = rooms.get(currentUser.roomId);
      if (room) broadcastRoom(room, { type: 'net_cmd', playerId: currentUser.nick, cmd: data.cmd });
    }
  });

  ws.on('close', () => {
    if (!currentUser) return;
    currentUser.ws = null;
    const room = rooms.get(currentUser.roomId);
    if (room) {
      room.players = room.players.filter(p => p.nick !== currentUser.nick);
      if (room.players.length === 0) rooms.delete(room.id);
      else {
        if (!room.players.some(p => p.isHost)) room.players[0].isHost = true;
        broadcastRoom(room, { type: 'room_state', room: room });
      }
    }
    currentUser.roomId = null;
    currentUser.friends.forEach(fKey => { const f = users.get(fKey); if (f) sendFriendsList(f); });
  });
});

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log('Soul Arena Global Server running on port ' + PORT);
});
