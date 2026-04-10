# Snake Game with React & SQLite

A classic Snake game built with React frontend and SQLite backend.

## Features

- User registration and login system
- Score saving to SQLite database
- Global leaderboard
- Modern UI with gradient design
- Smooth snake movement and controls

## Requirements

- Node.js 18+
- npm

## Installation

1. Navigate to the project directory:
```bash
cd snake-game
```

2. Install dependencies (already done):
```bash
npm install
```

## Running the Application

You need to run both the backend server and the frontend dev server:

### Terminal 1 - Backend Server
```bash
npm start
```
This starts the Express server on http://localhost:3001

### Terminal 2 - Frontend Dev Server
```bash
npm run dev
```
This starts the Vite dev server on http://localhost:5173

## How to Play

1. Register a new account with your first name, last name, username, and password
2. Login with your credentials
3. Press SPACE to start the game
4. Use arrow keys to control the snake:
   - ⬆️ Arrow Up - Move up
   - ⬇️ Arrow Down - Move down
   - ⬅️ Arrow Left - Move left
   - ➡️ Arrow Right - Move right
5. Eat the red food to grow and increase your score
6. Avoid hitting walls or yourself
7. Your score is automatically saved when the game ends
8. Check the leaderboard to see top scores!

## Project Structure

```
snake-game/
├── src/
│   ├── App.jsx          # Main React component
│   ├── main.jsx         # React entry point
│   └── index.css        # Styles
├── public/
│   └── vite.svg         # Favicon
├── server.js            # Express backend with SQLite
├── index.html           # HTML template
├── vite.config.js       # Vite configuration
└── package.json         # Dependencies
```

## API Endpoints

- `POST /api/register` - Register new user
- `POST /api/login` - Login user
- `POST /api/score` - Save game score
- `GET /api/leaderboard` - Get top scores
- `GET /api/user/:userId/scores` - Get user's scores

## Database

The application uses SQLite with two tables:
- `users` - Stores user information (id, firstName, lastName, username, password)
- `game_scores` - Stores game scores (id, user_id, score, played_at)

The database file `snake.db` is created automatically in the project root.
