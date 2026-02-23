// script.js - Frontend multiplayer logic

// Socket.io connection
const socket = io();

// Game state variables
let playerName = '';
let playerSymbol = ''; // 'X' or 'O'
let roomCode = '';
let opponentName = '';
let currentTurn = 'X';
let gameActive = false;

// DOM elements - Room Setup
const roomSetup = document.getElementById('room-setup');
const gameScreen = document.getElementById('game-screen');
const playerNameInput = document.getElementById('player-name');
const createRoomBtn = document.getElementById('create-room-btn');
const joinRoomBtn = document.getElementById('join-room-btn');
const joinRoomInput = document.getElementById('join-room-input');
const roomCodeInput = document.getElementById('room-code-input');
const joinBtn = document.getElementById('join-btn');
const roomInfo = document.getElementById('room-info');
const roomCodeDisplay = document.getElementById('room-code-display');
const waitingMessage = document.getElementById('waiting-message');

// DOM elements - Game
const boxes = document.querySelectorAll(".box");
const resetBtn = document.querySelector("#reset-btn");
const newGameBtn = document.querySelector("#new-btn");
const msgContainer = document.querySelector(".msg-container");
const msg = document.querySelector("#msg");
const turnGuide = document.querySelector("#turn-guide");
const player1Info = document.getElementById('player1-info');
const player2Info = document.getElementById('player2-info');

// ===========================================
// ROOM SETUP HANDLERS
// ===========================================

// Show join room input when "Join Room" is clicked
joinRoomBtn.addEventListener('click', () => {
    joinRoomInput.classList.remove('hide');
});

// Create a new room
createRoomBtn.addEventListener('click', () => {
    playerName = playerNameInput.value.trim();
    
    if (!playerName) {
        alert('Please enter your name!');
        return;
    }

    // Send request to server to create room
    socket.emit('create-room', playerName);
});

// Join an existing room
joinBtn.addEventListener('click', () => {
    playerName = playerNameInput.value.trim();
    const code = roomCodeInput.value.trim().toUpperCase();
    
    if (!playerName) {
        alert('Please enter your name!');
        return;
    }
    
    if (!code) {
        alert('Please enter room code!');
        return;
    }

    // Send request to server to join room
    socket.emit('join-room', { roomCode: code, playerName: playerName });
});

// ===========================================
// SOCKET EVENT LISTENERS
// ===========================================

// Room created successfully
socket.on('room-created', (data) => {
    roomCode = data.roomCode;
    playerSymbol = data.playerSymbol;
    playerName = data.playerName;
    
    // Show room code and waiting message
    roomCodeDisplay.textContent = `Room Code: ${roomCode}`;
    roomInfo.classList.remove('hide');
    
    // Hide create/join buttons
    createRoomBtn.style.display = 'none';
    joinRoomBtn.style.display = 'none';
    playerNameInput.disabled = true;
});

// Room joined successfully
socket.on('room-joined', (data) => {
    roomCode = data.roomCode;
    playerSymbol = data.playerSymbol;
    playerName = data.playerName;
    opponentName = data.opponentName;
    
    // Hide room setup and show game
    roomSetup.classList.add('hide');
    gameScreen.classList.remove('hide');
});

// Opponent joined the room
socket.on('opponent-joined', (data) => {
    opponentName = data.opponentName;
    
    // Hide waiting message and show game
    roomSetup.classList.add('hide');
    gameScreen.classList.remove('hide');
});

// Game starts
socket.on('game-start', (data) => {
    gameActive = true;
    currentTurn = data.currentTurn;
    
    // Display player information
    player1Info.textContent = `${data.player1} (X)`;
    player2Info.textContent = `${data.player2} (O)`;
    
    // Update turn guide
    updateTurnGuide();
    
    // Enable boxes
    enableBoxes();
});

// Move made by a player
socket.on('move-made', (data) => {
    const box = boxes[data.position];
    box.innerText = data.symbol;
    box.disabled = true;
    
    // Set color based on symbol
    if (data.symbol === 'O') {
        box.style.color = "#5A2328";
    } else {
        box.style.color = "#090302";
    }
});

// Turn changed
socket.on('turn-change', (newTurn) => {
    currentTurn = newTurn;
    updateTurnGuide();
});

// Game over (win or draw)
socket.on('game-over', (data) => {
    gameActive = false;
    
    if (data.isDraw) {
        msg.innerText = `Game was a Draw!`;
    } else {
        msg.innerText = `🎉 ${data.winnerName} wins!`;
    }
    
    msgContainer.classList.remove('hide');
    disableBoxes();
});

// Invalid move
socket.on('invalid-move', (message) => {
    alert(message);
});

// Room error
socket.on('room-error', (message) => {
    alert(message);
});

// Opponent left
socket.on('opponent-left', () => {
    alert('Opponent left the game!');
    location.reload(); // Reload page to start over
});

// Game restarted
socket.on('game-restarted', (data) => {
    currentTurn = data.currentTurn;
    gameActive = true;
    
    // Clear board
    boxes.forEach(box => {
        box.innerText = '';
        box.disabled = false;
    });
    
    // Hide message container
    msgContainer.classList.add('hide');
    
    // Update turn guide
    updateTurnGuide();
});

// ===========================================
// GAME LOGIC
// ===========================================

// Handle box click
boxes.forEach((box, index) => {
    box.addEventListener('click', () => {
        // Check if game is active
        if (!gameActive) {
            return;
        }
        
        // Check if it's player's turn
        if (currentTurn !== playerSymbol) {
            alert("It's not your turn!");
            return;
        }
        
        // Check if box is already filled
        if (box.innerText !== '') {
            return;
        }
        
        // Send move to server
        socket.emit('player-move', {
            roomCode: roomCode,
            position: index,
            symbol: playerSymbol
        });
    });
});

// Reset/Restart game button
resetBtn.addEventListener('click', () => {
    if (!gameActive && msgContainer.classList.contains('hide')) {
        // Game hasn't started yet
        return;
    }
    
    // Request server to restart game
    socket.emit('restart-game', roomCode);
});

// New game button (same as reset for multiplayer)
newGameBtn.addEventListener('click', () => {
    socket.emit('restart-game', roomCode);
});

// ===========================================
// HELPER FUNCTIONS
// ===========================================

// Update turn guide display
function updateTurnGuide() {
    if (currentTurn === playerSymbol) {
        turnGuide.innerHTML = `Your turn (${playerSymbol})`;
        turnGuide.style.color = "#90EE90"; // Light green
    } else {
        turnGuide.innerHTML = `${opponentName}'s turn (${currentTurn})`;
        turnGuide.style.color = "#FFB6C1"; // Light pink
    }
}

// Disable all boxes
function disableBoxes() {
    boxes.forEach(box => {
        box.disabled = true;
    });
}

// Enable all empty boxes
function enableBoxes() {
    boxes.forEach(box => {
        if (box.innerText === '') {
            box.disabled = false;
        }
    });
}
