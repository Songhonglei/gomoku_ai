const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Heartbeat for connection stability
function noop() {}
function heartbeat() {
  this.isAlive = true;
}

wss.on('connection', (ws) => {
  ws.isAlive = true;
  ws.on('pong', heartbeat);
});

const HEARTBEAT_INTERVAL = parseInt(process.env.HEARTBEAT_INTERVAL_MS || '30000', 10);
const interval = setInterval(() => {
  wss.clients.forEach((ws) => {
    if (ws.isAlive === false) {
      try { ws.terminate(); } catch (e) {}
      return;
    }
    ws.isAlive = false;
    try { ws.ping(noop); } catch (e) {}
  });
}, HEARTBEAT_INTERVAL);

wss.on('close', () => {
  clearInterval(interval);
});

const PORT = process.env.PORT || 3000;
const boardSize = 15;
const cellSize = 600 / boardSize;

const rooms = {};

// AI难度等级
const AI_DEPTH = {
  easy: 1,
  medium: 2,
  hard: 3
};

// 胜利判断
function checkWin(board, x, y, color) {
  const dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];
  for (let [dx, dy] of dirs) {
    let count = 1;
    for (let step = 1; step <= 4; step++) {
      if (board[x + dx * step]?.[y + dy * step] === color) count++;
      else break;
    }
    for (let step = 1; step <= 4; step++) {
      if (board[x - dx * step]?.[y - dy * step] === color) count++;
      else break;
    }
    if (count >= 5) return true;
  }
  return false;
}

// 评估函数
function evaluateLine(board, x, y, dx, dy, myColor, oppColor) {
  let myCount = 0, empty = 0;
  for (let step = 1; step <= 5; step++) {
    const nx = x + dx * step, ny = y + dy * step;
    if (nx < 0 || ny < 0 || nx >= boardSize || ny >= boardSize) break;
    if (board[nx][ny] === myColor) myCount++;
    else if (board[nx][ny] === oppColor) break;
    else empty++;
  }
  for (let step = 1; step <= 5; step++) {
    const nx = x - dx * step, ny = y - dy * step;
    if (nx < 0 || ny < 0 || nx >= boardSize || ny >= boardSize) break;
    if (board[nx][ny] === myColor) myCount++;
    else if (board[nx][ny] === oppColor) break;
    else empty++;
  }
  return myCount >= 4 ? 1000 : myCount >= 3 ? 500 : myCount >= 2 ? 200 : 0;
}

// Minimax Negamax算法
function negamax(board, depth, alpha, beta, current, opponent) {
  if (depth === 0) {
    let score = 0;
    for (let i = 0; i < boardSize; i++) {
      for (let j = 0; j < boardSize; j++) {
        if (!board[i][j]) {
          const dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];
          for (let [dx, dy] of dirs) {
            let my = evaluateLine(board, i, j, dx, dy, current, opponent);
            let their = evaluateLine(board, i, j, dx, dy, opponent, current);
            score += my * 10 - their * 8;
          }
        }
      }
    }
    return score;
  }

  let best = -Infinity;
  for (let i = 0; i < boardSize; i++) {
    for (let j = 0; j < boardSize; j++) {
      if (!board[i][j]) {
        board[i][j] = current;
        const score = -negamax(board, depth - 1, -beta, -alpha, opponent, current);
        board[i][j] = null;
        best = Math.max(best, score);
        alpha = Math.max(alpha, best);
        if (alpha >= beta) break;
      }
    }
  }
  return best;
}

// AI下棋逻辑
function aiMove(room) {
  let bestScore = -Infinity;
  let bestMove = null;
  const difficulty = room.difficulty || 'medium';
  const depth = AI_DEPTH[difficulty] || 2;

  for (let i = 0; i < boardSize; i++) {
    for (let j = 0; j < boardSize; j++) {
      if (!room.board[i][j]) {
        room.board[i][j] = 'white';
        const score = -negamax(room.board, depth - 1, -Infinity, Infinity, 'white', 'black');
        room.board[i][j] = null;
        if (score > bestScore) {
          bestScore = score;
          bestMove = { x: i, y: j };
        }
      }
    }
  }

  if (!bestMove) return;

  room.board[bestMove.x][bestMove.y] = 'white';
  room.moves.push({ ...bestMove, color: 'white' });
  broadcast(room, { type: 'move', ...bestMove, color: 'white' });

  if (checkWin(room.board, bestMove.x, bestMove.y, 'white')) {
    broadcast(room, { type: 'win', color: 'white' });
  }
}

// WebSocket连接处理
wss.on('connection', (ws) => {
  ws.on('error', (err) => {
    console.error('WebSocket client error:', err);
  });
  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      if (data.type === 'createRoom') {
        const { mode, difficulty } = data;
        if (!['ai', 'friend'].includes(mode)) {
          ws.send(JSON.stringify({ type: 'error', message: 'Invalid mode' }));
          return;
        }
        if (!['easy', 'medium', 'hard'].includes(difficulty)) {
          ws.send(JSON.stringify({ type: 'error', message: 'Invalid difficulty' }));
          return;
        }
        
        // Generate unique 6-digit room ID
        let roomId;
        do {
          roomId = Math.floor(100000 + Math.random() * 900000).toString();
        } while (rooms[roomId]);
        
        rooms[roomId] = {
          board: Array.from({ length: boardSize }, () => Array(boardSize).fill(null)),
          players: [ws],
          mode,
          difficulty,
          moves: [],
          createdAt: Date.now()
        };
        
        ws.roomId = roomId;
        ws.send(JSON.stringify({
          type: 'roomCreated',
          roomId,
          mode,
          difficulty
        }));
        
      } else if (data.type === 'joinRoom') {
        const { roomId } = data;
        if (typeof roomId !== 'string' || roomId.length !== 6) {
          ws.send(JSON.stringify({ type: 'error', message: 'Invalid roomId' }));
          return;
        }
        
        const room = rooms[roomId];
        if (!room) {
          ws.send(JSON.stringify({ type: 'error', message: 'Room not found' }));
          return;
        }
        
        if (room.players.length >= 2) {
          ws.send(JSON.stringify({ type: 'error', message: 'Room is full' }));
          return;
        }
        
        room.players.push(ws);
        ws.roomId = roomId;
        
        const color = room.players.length === 1 ? 'black' : 'white';
        ws.send(JSON.stringify({
          type: 'joined',
          roomId,
          color,
          mode: room.mode,
          difficulty: room.difficulty,
          board: room.board,
          moves: room.moves
        }));
        
        // Notify other players in the room
        room.players.forEach(player => {
          if (player !== ws && player.readyState === WebSocket.OPEN) {
            player.send(JSON.stringify({
              type: 'playerJoined',
              playerCount: room.players.length
            }));
          }
        });
        
      } else if (data.type === 'join') {
        const { roomId, mode, difficulty } = data;
        if (typeof roomId !== 'string' || roomId.length === 0 || roomId.length > 64) {
          ws.send(JSON.stringify({ type: 'error', message: 'Invalid roomId' }));
          return;
        }
        if (!['AI', 'PVP'].includes(mode)) {
          ws.send(JSON.stringify({ type: 'error', message: 'Invalid mode' }));
          return;
        }
        if (!['easy', 'medium', 'hard'].includes(difficulty)) {
          ws.send(JSON.stringify({ type: 'error', message: 'Invalid difficulty' }));
          return;
        }
        if (!rooms[roomId]) {
          rooms[roomId] = {
            board: Array.from({ length: boardSize }, () => Array(boardSize).fill(null)),
            players: [],
            mode,
            difficulty,
            moves: []
          };
        } else {
          rooms[roomId].mode = mode;
          rooms[roomId].difficulty = difficulty;
        }
        const room = rooms[roomId];
        if (room.players.length >= 2 && mode !== 'AI') {
          ws.send(JSON.stringify({ type: 'error', message: 'Room is full' }));
          return;
        }
        room.players.push(ws);
        const color = room.players.length === 1 ? 'black' : 'white';
        ws.send(JSON.stringify({
          type: 'init',
          board: room.board,
          color,
          mode: room.mode,
          difficulty: room.difficulty
        }));
      } else if (data.type === 'move') {
        const room = rooms[ws.roomId];
        if (!room || !ws.roomId) {
          ws.send(JSON.stringify({ type: 'error', message: 'Not in a room' }));
          return;
        }
        if (room.board[data.x][data.y]) {
          ws.send(JSON.stringify({ type: 'error', message: 'Position already occupied' }));
          return;
        }
        
        room.board[data.x][data.y] = data.color;
        room.moves.push({ x: data.x, y: data.y, color: data.color });
        broadcast(room, { type: 'move', x: data.x, y: data.y, color: data.color });
        
        if (checkWin(room.board, data.x, data.y, data.color)) {
          broadcast(room, { type: 'win', color: data.color });
        } else if (room.mode === 'ai' && data.color === 'black') {
          setTimeout(() => aiMove(room), 500);
        }
      } else if (data.type === 'save') {
        const room = rooms[ws.roomId];
        if (room && room.moves.length > 0) {
          ws.send(JSON.stringify({ type: 'save', moves: room.moves }));
        }
      } else if (data.type === 'ping') {
        ws.send(JSON.stringify({ type: 'pong' }));
      }
    } catch (err) {
      console.error('WebSocket error:', err);
      try {
        ws.send(JSON.stringify({ type: 'error', message: 'Malformed message' }));
      } catch (e) {}
    }
  });

  // 断开连接
  ws.on('close', () => {
    if (ws.roomId && rooms[ws.roomId]) {
      const room = rooms[ws.roomId];
      room.players = room.players.filter(p => p !== ws);
      
      // Notify remaining players
      if (room.players.length > 0) {
        room.players.forEach(player => {
          if (player.readyState === WebSocket.OPEN) {
            player.send(JSON.stringify({
              type: 'playerLeft',
              playerCount: room.players.length
            }));
          }
        });
      }
      
      // Clean up empty rooms after a delay
      if (room.players.length === 0) {
        setTimeout(() => {
          if (rooms[ws.roomId] && rooms[ws.roomId].players.length === 0) {
            delete rooms[ws.roomId];
          }
        }, 30000); // 30 seconds delay
      }
    }
  });
});

// 广播函数
function broadcast(room, msg) {
  room.players = room.players.filter(player => player.readyState === WebSocket.OPEN);
  room.players.forEach(player => {
    try {
      if (player.readyState === WebSocket.OPEN) {
        player.send(JSON.stringify(msg));
      }
    } catch (e) {
      // ignore send errors
    }
  });
}

// 静态资源
app.use(express.static(path.join(__dirname, 'public')));

// 启动服务器
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
