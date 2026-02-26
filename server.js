const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

// ========== ROOMS ==========
// rooms[code] = { players: [socket1, socket2], state: {...} }
const rooms = {};

function generateCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return rooms[code] ? generateCode() : code;
}

function createRoom(code, hostSocket) {
  rooms[code] = {
    code,
    players: [{ socket: hostSocket, board: null, ships: [], shots: [], alive: 5, ready: false }],
    currentTurn: 0, // index in players[]
    phase: 'waiting', // waiting | setup | battle | ended
  };
}

function getRoomOfSocket(socketId) {
  return Object.values(rooms).find(r => r.players.some(p => p.socket.id === socketId));
}

function getPlayerIdx(room, socketId) {
  return room.players.findIndex(p => p.socket.id === socketId);
}

// ========== SOCKET EVENTS ==========
io.on('connection', (socket) => {
  console.log(`[+] Connected: ${socket.id}`);

  // --- Create room ---
  socket.on('create_room', () => {
    const code = generateCode();
    createRoom(code, socket);
    socket.join(code);
    socket.emit('room_created', { code, playerIdx: 0 });
    console.log(`[ROOM] Created ${code} by ${socket.id}`);
  });

  // --- Join room ---
  socket.on('join_room', ({ code }) => {
    const room = rooms[code];
    if (!room) {
      socket.emit('error_msg', 'Sala não encontrada. Verifique o código.');
      return;
    }
    if (room.players.length >= 2) {
      socket.emit('error_msg', 'Sala cheia! Crie uma nova partida.');
      return;
    }
    if (room.phase !== 'waiting') {
      socket.emit('error_msg', 'Esta partida já começou.');
      return;
    }

    room.players.push({ socket, board: null, ships: [], shots: [], alive: 5, ready: false });
    socket.join(code);
    room.phase = 'setup';

    socket.emit('room_joined', { code, playerIdx: 1 });
    // Notify both players to start setup
    io.to(code).emit('game_start', { message: 'Ambos os jogadores conectados! Posicione sua frota.' });
    console.log(`[ROOM] ${socket.id} joined ${code}`);
  });

  // --- Board ready (ships placed) ---
  socket.on('board_ready', ({ code, board, ships }) => {
    const room = rooms[code];
    if (!room) return;
    const idx = getPlayerIdx(room, socket.id);
    if (idx === -1) return;

    room.players[idx].board = board;
    room.players[idx].ships = ships;
    room.players[idx].ready = true;

    socket.emit('board_confirmed', { message: 'Frota posicionada! Aguardando oponente...' });
    console.log(`[SETUP] Player ${idx} in ${code} ready`);

    // Both ready?
    if (room.players.every(p => p.ready)) {
      room.phase = 'battle';
      room.currentTurn = 0;
      io.to(code).emit('battle_start', { firstTurn: 0 });
      console.log(`[BATTLE] ${code} battle started`);
    }
  });

  // --- Attack ---
  socket.on('attack', ({ code, r, c }) => {
    const room = rooms[code];
    if (!room || room.phase !== 'battle') return;

    const attackerIdx = getPlayerIdx(room, socket.id);
    if (attackerIdx !== room.currentTurn) {
      socket.emit('error_msg', 'Não é sua vez!');
      return;
    }

    const defender = room.players[1 - attackerIdx];
    const attacker = room.players[attackerIdx];

    // Already shot?
    if (attacker.shots.find(s => s.r === r && s.c === c)) return;

    const boardVal = defender.board[r][c];
    let result = 'miss';
    let sunkShipId = null;

    if (boardVal) {
      result = 'hit';
      const ship = defender.ships.find(s => s.cells.some(([sr, sc]) => sr === r && sc === c));
      if (ship) {
        ship.hits = ship.hits || [];
        ship.hits.push([r, c]);
        if (ship.hits.length === ship.cells.length) {
          result = 'sunk';
          sunkShipId = ship.id;
          defender.alive--;
        }
      }
    }

    attacker.shots.push({ r, c, result });

    const payload = { r, c, result, sunkShipId, attackerIdx };
    io.to(code).emit('attack_result', payload);
    console.log(`[ATK] ${code} P${attackerIdx} → (${r},${c}) = ${result}`);

    // Check win
    if (defender.alive <= 0) {
      room.phase = 'ended';
      io.to(code).emit('game_over', { winnerIdx: attackerIdx });
      delete rooms[code];
      return;
    }

    // Switch turn
    room.currentTurn = 1 - attackerIdx;
    io.to(code).emit('turn_change', { currentTurn: room.currentTurn });
  });

  // --- Chat / rematch request ---
  socket.on('rematch_request', ({ code }) => {
    socket.to(code).emit('rematch_requested');
  });

  socket.on('rematch_accept', ({ code }) => {
    // Reset room
    const room = rooms[code];
    if (!room) return;
    room.players.forEach(p => {
      p.board = null; p.ships = []; p.shots = []; p.alive = 5; p.ready = false;
    });
    room.phase = 'setup';
    room.currentTurn = 0;
    io.to(code).emit('game_start', { message: 'Revanche iniciada! Posicione sua frota.' });
  });

  // --- Disconnect ---
  socket.on('disconnect', () => {
    console.log(`[-] Disconnected: ${socket.id}`);
    const room = getRoomOfSocket(socket.id);
    if (room) {
      socket.to(room.code).emit('opponent_left');
      delete rooms[room.code];
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`\n🚢 Batalha Naval rodando em http://localhost:${PORT}\n`);
});
