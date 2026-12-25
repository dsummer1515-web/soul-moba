(function() {
  const SERVER_URL = 'wss://https://onrender.com'; // <-- Сюда впишешь адрес с Render

  let ws = null;
  let myNick = localStorage.getItem('soul_nick') || '';
  let friends = [];
  let currentRoom = null;

  function initMpTab() {
    const tabs = document.querySelector('.tabs');
    if (!tabs || document.getElementById('tab-btn-mp')) return;

    const btn = document.createElement('button');
    btn.id = 'tab-btn-mp';
    btn.className = 'tab-btn';
    btn.style.borderColor = '#48bb78';
    btn.textContent = 'Друзья и Пати';
    btn.onclick = () => switchMpTab();
    tabs.appendChild(btn);

    const panel = document.createElement('div');
    panel.id = 'tab-mp';
    panel.className = 'lobby-body';
    panel.style.cssText = 'display:none; flex-direction:column; overflow-y:auto; gap:8px;';
    document.getElementById('lobby-screen').appendChild(panel);

    const origSwitch = switchLobbyTab;
    switchLobbyTab = function(tab) {
      panel.style.display = 'none';
      origSwitch(tab);
    };

    if (myNick) connectGlobal();
    renderMpPanel();
  }

  function switchMpTab() {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('tab-btn-mp').classList.add('active');
    ['tab-heroes', 'tab-maps', 'tab-build', 'tab-runes'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
    document.getElementById('tab-mp').style.display = 'flex';
    renderMpPanel();
  }

  function connectGlobal() {
    if (!myNick) return;
    ws = new WebSocket(SERVER_URL);

    ws.onopen = () => {
      ws.send(JSON.stringify({
        type: 'login',
        nick: myNick,
        heroId: lobbyState.heroId,
        runes: lobbyState.runes,
        build: lobbyState.build
      }));
    };

    ws.onmessage = ev => {
      const msg = JSON.parse(ev.data);
      if (msg.type === 'logged_in') {
        myNick = msg.nick;
        localStorage.setItem('soul_nick', myNick);
        renderMpPanel();
      } else if (msg.type === 'friends_list') {
        friends = msg.friends;
        renderMpPanel();
      } else if (msg.type === 'room_state') {
        currentRoom = msg.room;
        renderMpPanel();
      } else if (msg.type === 'toast') {
        showToast(msg.msg);
      } else if (msg.type === 'invite_received') {
        showInvitePopup(msg.fromNick, msg.roomId);
      } else if (msg.type === 'game_started') {
        launchMultiplayerMatch(msg.room);
      } else if (msg.type === 'net_cmd') {
        const targetHero = engine.state && engine.state.heroes.find(h => h.netPlayerId === msg.playerId);
        if (targetHero && msg.playerId !== myNick) engine.handleInput(targetHero.id, msg.cmd);
      }
    };

    ws.onclose = () => setTimeout(connectGlobal, 3000);
  }

  function showToast(text) {
    const div = document.createElement('div');
    div.style.cssText = 'position:fixed; top:14px; left:50%; transform:translateX(-50%); background:#2d3748; color:#ecc94b; border:1px solid #ecc94b; padding:8px 16px; border-radius:20px; font-size:12px; z-index:9999;';
    div.textContent = text;
    document.body.appendChild(div);
    setTimeout(() => div.remove(), 3000);
  }

  function showInvitePopup(fromNick, roomId) {
    const pop = document.createElement('div');
    pop.style.cssText = 'position:fixed; bottom:20px; right:20px; background:#1a202c; border:2px solid #48bb78; border-radius:10px; padding:12px; z-index:9999; color:#fff; box-shadow:0 4px 15px rgba(0,0,0,0.6);';
    pop.innerHTML =
      '<div style="font-size:13px; margin-bottom:8px;"><b>' + fromNick + '</b> зовёт тебя в пати!</div>' +
      '<div style="display:flex; gap:8px;">' +
        '<button id="inv-yes" class="play-btn" style="font-size:11px; padding:5px 10px;">ПРИНЯТЬ</button>' +
        '<button id="inv-no" class="btn-mini" style="background:#e53e3e; color:#fff;">Отклонить</button>' +
      '</div>';
    document.body.appendChild(pop);

    pop.querySelector('#inv-yes').onclick = () => {
      ws.send(JSON.stringify({
        type: 'accept_invite',
        roomId: roomId,
        heroId: lobbyState.heroId,
        runes: lobbyState.runes,
        build: lobbyState.build
      }));
      switchMpTab();
      pop.remove();
    };
    pop.querySelector('#inv-no').onclick = () => pop.remove();
  }
    function renderMpPanel() {
    const panel = document.getElementById('tab-mp');
    if (!panel) return;

    if (!myNick) {
      panel.innerHTML =
        '<div style="background:#1a202c; border:2px solid #48bb78; border-radius:8px; padding:14px; display:flex; flex-direction:column; gap:8px;">' +
          '<div style="font-weight:bold; color:#68d391; font-size:14px;">Создай игровой профиль</div>' +
          '<div style="font-size:12px; color:#a0aec0;">Придумай уникальный ник, чтобы друзья могли находить тебя:</div>' +
          '<div style="display:flex; gap:8px;">' +
            '<input id="reg-nick" placeholder="Твой никнейм..." maxlength="16" style="flex:1; padding:8px; background:#10141a; color:#fff; border:1px solid #4a5568; border-radius:4px;" />' +
            '<button id="reg-btn" class="play-btn" style="font-size:12px;">СОХРАНИТЬ</button>' +
          '</div>' +
        '</div>';
      panel.querySelector('#reg-btn').onclick = () => {
        const val = panel.querySelector('#reg-nick').value.trim();
        if (!val) return;
        myNick = val;
        localStorage.setItem('soul_nick', myNick);
        connectGlobal();
        renderMpPanel();
      };
      return;
    }

    const r = currentRoom || { players: [], mapId: lobbyState.mapId };
    const amIHost = r.players.some(p => p.nick === myNick && p.isHost);
    const bluePlayers = r.players.filter(p => p.team === 'blue');
    const redPlayers = r.players.filter(p => p.team === 'red');

    const renderTeamSlots = (list, teamLabel, col) => {
      let rows = '<div style="font-weight:bold; color:' + col + '; margin-bottom:4px; font-size:12px;">' + teamLabel + '</div>';
      for (let i = 0; i < 5; i++) {
        const pl = list[i];
        if (pl) {
          const hName = (GAME_DATA.heroes[pl.heroId] && GAME_DATA.heroes[pl.heroId].name) || pl.heroId;
          rows += '<div style="padding:4px 6px; background:#242c3a; border-left:3px solid ' + col + '; margin-bottom:3px; font-size:11px;">' + (pl.isHost ? '👑 ' : '') + pl.nick + ' — <b>' + hName + '</b></div>';
        } else {
          rows += '<div style="padding:4px 6px; background:#141923; border-left:3px solid #4a5568; margin-bottom:3px; font-size:11px; color:#718096;">[Бот ИИ]</div>';
        }
      }
      return '<div style="flex:1; background:#1a202c; padding:8px; border-radius:6px; border:1px solid #4a5568;">' + rows + '</div>';
    };

    const friendsHtml = friends.length === 0
      ? '<div style="font-size:11px; color:#718096;">Список друзей пуст. Введи ник друга выше!</div>'
      : friends.map(f =>
          '<div style="display:flex; justify-content:space-between; align-items:center; padding:5px 8px; background:#242c3a; border-radius:4px; margin-bottom:4px;">' +
            '<span style="font-size:12px;">' +
              '<span style="color:' + (f.online ? '#48bb78' : '#718096') + ';">●</span> <b>' + f.nick + '</b> ' +
              '<span style="font-size:10px; color:#a0aec0;">(' + (f.inGame ? 'В бою' : f.online ? 'В сети' : 'Не в сети') + ')</span>' +
            '</span>' +
            (f.online && !f.inGame ? '<button class="btn-mini" style="background:#48bb78; color:#000; font-weight:bold;" data-inv="' + f.nick + '">+ Позвать</button>' : '') +
          '</div>'
        ).join('');

    const myHeroName = (GAME_DATA.heroes[lobbyState.heroId] && GAME_DATA.heroes[lobbyState.heroId].name) || '';

    panel.innerHTML =
      '<div style="display:flex; gap:8px; flex-wrap:wrap;">' +
        '<div style="flex:1; min-width:220px; background:#1a202c; padding:8px; border-radius:6px; border:1px solid #4a5568;">' +
          '<div style="font-size:12px; color:#ecc94b; margin-bottom:6px;">Твой ник: <b>' + myNick + '</b></div>' +
          '<div style="display:flex; gap:4px; margin-bottom:8px;">' +
            '<input id="friend-search" placeholder="Ник друга..." style="flex:1; padding:5px; background:#10141a; color:#fff; border:1px solid #4a5568; border-radius:4px; font-size:12px;" />' +
            '<button id="add-friend-btn" class="btn-mini" style="background:#3182ce; color:#fff;">Добавить</button>' +
          '</div>' +
          '<div style="max-height:140px; overflow-y:auto;">' + friendsHtml + '</div>' +
        '</div>' +
        '<div style="flex:2; min-width:280px; display:flex; flex-direction:column; gap:6px;">' +
          '<div style="display:flex; justify-content:space-between; align-items:center; background:#1a202c; padding:8px; border-radius:6px; border:1px solid #48bb78;">' +
            '<div style="font-size:12px;">Герой: <b style="color:#ecc94b;">' + myHeroName + '</b></div>' +
            '<div style="display:flex; gap:6px;">' +
              '<button class="btn-mini" style="background:#3182ce; color:#fff;" id="mp-join-blue">За Синих</button>' +
              '<button class="btn-mini" style="background:#e53e3e; color:#fff;" id="mp-join-red">За Красных</button>' +
              (amIHost ? '<button class="play-btn" style="font-size:12px;" id="mp-start-btn">В БОЙ!</button>' : '<span style="font-size:11px; color:#fbd38d;">Ждём лидера...</span>') +
            '</div>' +
          '</div>' +
          '<div style="display:flex; gap:8px;">' +
            renderTeamSlots(bluePlayers, 'СИНЯЯ КОМАНДА', '#63b3ed') +
            renderTeamSlots(redPlayers, 'КРАСНАЯ КОМАНДА', '#fc8181') +
          '</div>' +
        '</div>' +
      '</div>';

    panel.querySelector('#add-friend-btn').onclick = () => {
      const targetNick = panel.querySelector('#friend-search').value.trim();
      if (targetNick && ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'add_friend', targetNick: targetNick }));
        panel.querySelector('#friend-search').value = '';
      }
    };

    panel.querySelectorAll('[data-inv]').forEach(btn => {
      btn.onclick = () => ws.send(JSON.stringify({ type: 'invite_friend', targetNick: btn.dataset.inv }));
    });

    panel.querySelector('#mp-join-blue').onclick = () => syncMySlot('blue');
    panel.querySelector('#mp-join-red').onclick = () => syncMySlot('red');
    if (amIHost) {
      panel.querySelector('#mp-start-btn').onclick = () => ws.send(JSON.stringify({ type: 'start_game' }));
    }
  }

  function syncMySlot(team) {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'update_slot',
        team: team,
        heroId: lobbyState.heroId,
        runes: lobbyState.runes,
        build: lobbyState.build,
        mapId: lobbyState.mapId
      }));
    }
  }

  function launchMultiplayerMatch(room) {
    document.getElementById('lobby-screen').classList.remove('active');
    const me = room.players.find(p => p.nick === myNick) || room.players[0];
    engine.initMatch({ heroId: me.heroId, mapId: room.mapId, build: me.build, runes: me.runes });

    const blueFriends = room.players.filter(p => p.team === 'blue');
    const redFriends = room.players.filter(p => p.team === 'red');
    const blueHeroes = engine.state.heroes.filter(h => h.team === 'blue');
    const redHeroes = engine.state.heroes.filter(h => h.team === 'red');

    blueHeroes.forEach(h => { h.isPlayer = false; });
    redHeroes.forEach(h => { h.isPlayer = false; });

    const assignTeam = (friendsList, teamHeroes, teamName) => {
      friendsList.forEach((fp, idx) => {
        const slotHero = teamHeroes[idx];
        if (!slotHero) return;
        const fresh = engine._createHero(fp.heroId, teamName, fp.nick === myNick, GAME_DATA.heroes[fp.heroId].lane, { runes: fp.runes, build: fp.build });
        fresh.name = fp.nick;
        fresh.netPlayerId = fp.nick;
        Object.assign(slotHero, fresh);
      });
    };

    assignTeam(blueFriends, blueHeroes, 'blue');
    assignTeam(redFriends, redHeroes, 'red');

    const player = getPlayerHero();
    document.getElementById('btn-s4').style.display = player.skills.length >= 5 ? 'flex' : 'none';
    setupTouchControls();
    if (typeof SoundFX !== 'undefined') SoundFX.playMusic(room.mapId);
    gameRunning = true;
    lastTime = performance.now();
    requestAnimationFrame(gameLoop);
  }

  const origNetSend = sendPlayerInput;
  sendPlayerInput = function(cmd) {
    origNetSend(cmd);
    if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: 'cmd', cmd: cmd }));
  };

  initMpTab();
})();
