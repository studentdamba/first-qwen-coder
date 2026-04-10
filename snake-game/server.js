import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Initialize SQLite database
const db = new Database(join(__dirname, 'snake.db'));

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    firstName TEXT NOT NULL,
    lastName TEXT NOT NULL,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS game_scores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    score INTEGER NOT NULL,
    played_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  )
`);

// Register user
app.post('/api/register', (req, res) => {
  const { firstName, lastName, username, password } = req.body;
  
  if (!firstName || !lastName || !username || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  
  try {
    const stmt = db.prepare('INSERT INTO users (firstName, lastName, username, password) VALUES (?, ?, ?, ?)');
    const result = stmt.run(firstName, lastName, username, password);
    res.json({ success: true, userId: result.lastInsertRowid, message: 'User registered successfully' });
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      res.status(400).json({ error: 'Username already exists' });
    } else {
      res.status(500).json({ error: 'Failed to register user' });
    }
  }
});

// Login user
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }
  
  try {
    const stmt = db.prepare('SELECT * FROM users WHERE username = ? AND password = ?');
    const user = stmt.get(username, password);
    
    if (user) {
      res.json({ success: true, user: { id: user.id, firstName: user.firstName, lastName: user.lastName, username: user.username } });
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to login' });
  }
});

// Save game score
app.post('/api/score', (req, res) => {
  const { userId, score } = req.body;
  
  if (!userId || score === undefined) {
    return res.status(400).json({ error: 'User ID and score are required' });
  }
  
  try {
    const stmt = db.prepare('INSERT INTO game_scores (user_id, score) VALUES (?, ?)');
    const result = stmt.run(userId, score);
    res.json({ success: true, scoreId: result.lastInsertRowid, message: 'Score saved successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save score' });
  }
});

// Get leaderboard
app.get('/api/leaderboard', (req, res) => {
  try {
    const stmt = db.prepare(`
      SELECT u.firstName, u.lastName, u.username, gs.score, gs.played_at
      FROM game_scores gs
      JOIN users u ON gs.user_id = u.id
      ORDER BY gs.score DESC
      LIMIT 50
    `);
    const scores = stmt.all();
    res.json({ success: true, leaderboard: scores });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get leaderboard' });
  }
});

// Get user's best scores
app.get('/api/user/:userId/scores', (req, res) => {
  const { userId } = req.params;
  
  try {
    const stmt = db.prepare(`
      SELECT score, played_at
      FROM game_scores
      WHERE user_id = ?
      ORDER BY score DESC
      LIMIT 20
    `);
    const scores = stmt.all(userId);
    res.json({ success: true, scores });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get user scores' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
