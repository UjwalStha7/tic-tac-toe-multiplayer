// server.js - Backend server for multiplayer Tic Tac Toe

const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);

// Serve static files from the 'public' folder
app.use(express.static('public'));

// Store all active game rooms
// Structure: { roomCode: { players: [], gameState: {}, currentTurn: 'X' } }
const rooms = {};

// Generate a random 6-character room code
function generateRoomCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

// Handle socket connections
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // Player creates a new room
  socket.on('create-room', (playerName) => {
    const roomCode = generateRoomCode();
    
    // Initialize room data
    rooms[roomCode] = {
      players: [
        { id: socket.id, name: playerName, symbol: 'X' }
      ],
      gameState: Array(9).fill(''), // Empty board
      currentTurn: 'X', // X always starts the first game
      gameOver: false,
      winner: null,
      lastStarter: 'X' // Track who started the current/last game
    };

    // Join the socket room
    socket.join(roomCode);
    
    // Send room code back to creator
    socket.emit('room-created', {
      roomCode: roomCode,
      playerSymbol: 'X',
      playerName: playerName
    });

    console.log(`Room ${roomCode} created by ${playerName}`);
  });

  // Player joins an existing room
  socket.on('join-room', (data) => {
    const { roomCode, playerName } = data;
    const room = rooms[roomCode];

    // Check if room exists
    if (!room) {
      socket.emit('room-error', 'Room not found!');
      return;
    }

    // Check if room is full
    if (room.players.length >= 2) {
      socket.emit('room-error', 'Room is full!');
      return;
    }

    // Add second player to the room
    room.players.push({
      id: socket.id,
      name: playerName,
      symbol: 'O'
    });

    // Join the socket room
    socket.join(roomCode);

    // Notify the player who joined
    socket.emit('room-joined', {
      roomCode: roomCode,
      playerSymbol: 'O',
      playerName: playerName,
      opponentName: room.players[0].name
    });

    // Notify the room creator that opponent has joined
    socket.to(roomCode).emit('opponent-joined', {
      opponentName: playerName
    });

    // Start the game for both players
    io.to(roomCode).emit('game-start', {
      player1: room.players[0].name,
      player2: room.players[1].name,
      currentTurn: room.currentTurn
    });

    console.log(`${playerName} joined room ${roomCode}`);
  });

  // Handle player moves
  socket.on('player-move', (data) => {
    const { roomCode, position, symbol } = data;
    const room = rooms[roomCode];

    if (!room) return;

    // Validate: Check if it's the player's turn
    const player = room.players.find(p => p.id === socket.id);
    if (!player || player.symbol !== room.currentTurn) {
      socket.emit('invalid-move', 'Not your turn!');
      return;
    }

    // Validate: Check if position is empty
    if (room.gameState[position] !== '') {
      socket.emit('invalid-move', 'Position already taken!');
      return;
    }

    // Update game state
    room.gameState[position] = symbol;

    // Broadcast move to both players
    io.to(roomCode).emit('move-made', {
      position: position,
      symbol: symbol
    });

    // Check for winner or draw
    const winner = checkWinner(room.gameState);
    if (winner) {
      room.gameOver = true;
      room.winner = winner;
      const winnerPlayer = room.players.find(p => p.symbol === winner);
      io.to(roomCode).emit('game-over', {
        winner: winner,
        winnerName: winnerPlayer.name,
        isDraw: false
      });
      return;
    }

    // Check for draw
    if (room.gameState.every(cell => cell !== '')) {
      room.gameOver = true;
      io.to(roomCode).emit('game-over', {
        winner: null,
        isDraw: true,
        lastStarter: room.lastStarter // Send who started this game
      });
      return;
    }

    // Switch turn
    room.currentTurn = room.currentTurn === 'X' ? 'O' : 'X';
    io.to(roomCode).emit('turn-change', room.currentTurn);
  });

  // Handle game restart
  socket.on('restart-game', (roomCode) => {
    const room = rooms[roomCode];
    if (!room) return;

    // Determine who starts the next game based on previous game result
    let nextStarter;
    
    if (room.winner) {
      // Rule: Winner starts the next game
      nextStarter = room.winner;
      console.log(`Winner ${room.winner} starts next game`);
    } else if (room.gameOver && room.lastStarter) {
      // Rule: Draw - The player who DIDN'T start previous game goes first
      nextStarter = room.lastStarter === 'X' ? 'O' : 'X';
      console.log(`Draw game - switching from ${room.lastStarter} to ${nextStarter}`);
    } else {
      // Default: First game, X starts (or alternate if no clear result)
      nextStarter = room.lastStarter === 'X' ? 'O' : 'X';
      console.log(`Alternating turn: ${nextStarter} starts`);
    }

    // Store who is starting this game for next restart
    room.lastStarter = nextStarter;
    
    // Reset game state
    room.gameState = Array(9).fill('');
    room.currentTurn = nextStarter;
    room.gameOver = false;
    room.winner = null;

    // Notify both players to restart
    io.to(roomCode).emit('game-restarted', {
      currentTurn: room.currentTurn
    });

    console.log(`Game restarted in room ${roomCode}, ${nextStarter} starts`);
  });

  // Handle player disconnect
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);

    // Find and clean up the room
    for (let roomCode in rooms) {
      const room = rooms[roomCode];
      const playerIndex = room.players.findIndex(p => p.id === socket.id);
      
      if (playerIndex !== -1) {
        // Notify other player
        socket.to(roomCode).emit('opponent-left');
        
        // Delete the room
        delete rooms[roomCode];
        console.log(`Room ${roomCode} deleted`);
        break;
      }
    }
  });
});

// Check for winner using win patterns
function checkWinner(gameState) {
  const winPatterns = [
    [0, 1, 2],
    [0, 3, 6],
    [0, 4, 8],
    [1, 4, 7],
    [2, 5, 8],
    [2, 4, 6],
    [3, 4, 5],
    [6, 7, 8],
  ];

  for (let pattern of winPatterns) {
    const [a, b, c] = pattern;
    if (gameState[a] && gameState[a] === gameState[b] && gameState[a] === gameState[c]) {
      return gameState[a];
    }
  }
  return null;
}

// Start the server
const PORT = process.env.PORT || 3000;
http.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
