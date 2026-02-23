# Tic Tac Toe - Multiplayer Edition

A real-time multiplayer Tic Tac Toe game built with Node.js, Express, and Socket.io.

## 📁 Folder Structure

```
tic-tac-toe-multiplayer/
├── server.js           # Backend server with Socket.io
├── package.json        # Node.js dependencies
├── public/             # Frontend files
│   ├── index.html      # HTML structure
│   ├── style.css       # Styling
│   └── script.js       # Frontend game logic
└── README.md          # This file
```

## 🚀 Installation Steps

### Prerequisites
- Node.js installed on your computer (Download from: https://nodejs.org/)

### Step 1: Install Dependencies
Open your terminal/command prompt in the project folder and run:

```bash
npm install
```

This will install:
- Express (web server)
- Socket.io (real-time communication)

### Step 2: Start the Server
Run the following command:

```bash
npm start
```

Or:

```bash
node server.js
```

You should see:
```
Server running on http://localhost:3000
```

### Step 3: Play the Game

1. **Open your browser** and go to: `http://localhost:3000`

2. **Player 1 (Create Room):**
   - Enter your name
   - Click "Create Room"
   - Share the room code with Player 2

3. **Player 2 (Join Room):**
   - Open `http://localhost:3000` in another browser/tab/device
   - Enter your name
   - Click "Join Room"
   - Enter the room code from Player 1
   - Click "Join"

4. **Play!**
   - X always goes first
   - Players take turns clicking boxes
   - The game prevents playing out of turn
   - Winner or draw is announced to both players
   - Click "Restart Game" to play again

## 🎮 How to Play Online with Friends

### Option 1: Same Network (LAN)
If both players are on the same WiFi/network:

1. Find your computer's IP address:
   - Windows: Run `ipconfig` in command prompt
   - Mac/Linux: Run `ifconfig` or `ip addr`
   
2. Player 1 starts the server

3. Player 2 opens: `http://[YOUR-IP]:3000`
   (Example: `http://192.168.1.5:3000`)

### Option 2: Over the Internet
To play over the internet, you need to:

1. **Deploy to a hosting service** (recommended):
   - Heroku (free tier available)
   - Render
   - Railway
   - Glitch

2. **Or use port forwarding** (advanced):
   - Forward port 3000 on your router
   - Share your public IP address
   - ⚠️ Security risk - not recommended for beginners

## 🎯 Features

✅ Real-time multiplayer gameplay  
✅ Room system with unique codes  
✅ Player names display  
✅ Turn-based system (prevents cheating)  
✅ Synchronized game state  
✅ Win/Draw detection  
✅ Restart game functionality  
✅ Player disconnect handling  
✅ Beautiful UI with your original design  

## 🔧 Troubleshooting

**Problem: "Cannot find module 'express'"**
- Solution: Run `npm install` first

**Problem: "Port 3000 already in use"**
- Solution: Close other applications using port 3000, or change the port in `server.js`

**Problem: "Room not found"**
- Solution: Make sure Player 1 created the room first, and the room code is correct (case-sensitive)

**Problem: Player can't connect from another device**
- Solution: Check firewall settings, make sure both devices are on same network

## 📝 Code Overview

### Backend (server.js)
- Creates rooms with unique codes
- Manages player connections
- Validates moves and turns
- Broadcasts game state to both players
- Handles disconnections

### Frontend (script.js)
- Connects to server via Socket.io
- Handles room creation/joining
- Sends player moves to server
- Updates UI based on game state
- Displays turn information

## 🎨 Customization

You can easily customize:
- Colors in `style.css`
- Port number in `server.js` (line 105)
- Room code length in `server.js` (line 13)
- Player symbols (currently X and O)

## 📄 License

Free to use and modify!

---

Enjoy playing Tic Tac Toe with your friends! 🎉
