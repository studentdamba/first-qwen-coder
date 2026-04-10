import { useState, useEffect, useRef, useCallback } from 'react';

const CANVAS_SIZE = 400;
const CELL_SIZE = 20;
const GRID_WIDTH = CANVAS_SIZE / CELL_SIZE;
const GRID_HEIGHT = CANVAS_SIZE / CELL_SIZE;
const INITIAL_SPEED = 150;

function App() {
  const [user, setUser] = useState(null);
  const [showRegister, setShowRegister] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    username: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);
  
  const canvasRef = useRef(null);
  const snakeRef = useRef([{ x: 10, y: 10 }]);
  const foodRef = useRef({ x: 15, y: 15 });
  const directionRef = useRef({ x: 1, y: 0 });
  const gameLoopRef = useRef(null);

  // Generate random food position
  const generateFood = useCallback(() => {
    const snake = snakeRef.current;
    let newFood;
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_WIDTH),
        y: Math.floor(Math.random() * GRID_HEIGHT)
      };
    } while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    return newFood;
  }, []);

  // Reset game
  const resetGame = useCallback(() => {
    snakeRef.current = [{ x: 10, y: 10 }];
    foodRef.current = generateFood();
    directionRef.current = { x: 1, y: 0 };
    setScore(0);
    setGameOver(false);
    setGameStarted(true);
  }, [generateFood]);

  // Handle keyboard input
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (!gameStarted || gameOver) return;
      
      const currentDir = directionRef.current;
      
      switch (e.key) {
        case 'ArrowUp':
          if (currentDir.y !== 1) directionRef.current = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
          if (currentDir.y !== -1) directionRef.current = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
          if (currentDir.x !== 1) directionRef.current = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
          if (currentDir.x !== -1) directionRef.current = { x: 1, y: 0 };
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [gameStarted, gameOver]);

  // Game loop
  useEffect(() => {
    if (!gameStarted || gameOver) return;

    const moveSnake = () => {
      const snake = [...snakeRef.current];
      const head = { ...snake[0] };
      const dir = directionRef.current;

      head.x += dir.x;
      head.y += dir.y;

      // Check wall collision
      if (head.x < 0 || head.x >= GRID_WIDTH || head.y < 0 || head.y >= GRID_HEIGHT) {
        endGame();
        return;
      }

      // Check self collision
      if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        endGame();
        return;
      }

      snake.unshift(head);

      // Check food collision
      if (head.x === foodRef.current.x && head.y === foodRef.current.y) {
        setScore(prev => prev + 10);
        foodRef.current = generateFood();
      } else {
        snake.pop();
      }

      snakeRef.current = snake;
      drawGame();
    };

    gameLoopRef.current = setInterval(moveSnake, INITIAL_SPEED);

    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [gameStarted, gameOver, generateFood]);

  // Draw game
  const drawGame = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    
    // Clear canvas
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Draw grid
    ctx.strokeStyle = '#1a1a1a';
    for (let i = 0; i <= GRID_WIDTH; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL_SIZE, 0);
      ctx.lineTo(i * CELL_SIZE, CANVAS_SIZE);
      ctx.stroke();
    }
    for (let i = 0; i <= GRID_HEIGHT; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * CELL_SIZE);
      ctx.lineTo(CANVAS_SIZE, i * CELL_SIZE);
      ctx.stroke();
    }

    // Draw snake
    snakeRef.current.forEach((segment, index) => {
      const gradient = ctx.createRadialGradient(
        segment.x * CELL_SIZE + CELL_SIZE / 2,
        segment.y * CELL_SIZE + CELL_SIZE / 2,
        0,
        segment.x * CELL_SIZE + CELL_SIZE / 2,
        segment.y * CELL_SIZE + CELL_SIZE / 2,
        CELL_SIZE / 2
      );
      
      if (index === 0) {
        gradient.addColorStop(0, '#6ee7b7');
        gradient.addColorStop(1, '#4ecca3');
      } else {
        gradient.addColorStop(0, '#4ecca3');
        gradient.addColorStop(1, '#3d997e');
      }
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.roundRect(
        segment.x * CELL_SIZE + 1,
        segment.y * CELL_SIZE + 1,
        CELL_SIZE - 2,
        CELL_SIZE - 2,
        4
      );
      ctx.fill();
    });

    // Draw food
    const food = foodRef.current;
    const foodGradient = ctx.createRadialGradient(
      food.x * CELL_SIZE + CELL_SIZE / 2,
      food.y * CELL_SIZE + CELL_SIZE / 2,
      0,
      food.x * CELL_SIZE + CELL_SIZE / 2,
      food.y * CELL_SIZE + CELL_SIZE / 2,
      CELL_SIZE / 2
    );
    foodGradient.addColorStop(0, '#f87171');
    foodGradient.addColorStop(1, '#ef4444');
    
    ctx.fillStyle = foodGradient;
    ctx.beginPath();
    ctx.arc(
      food.x * CELL_SIZE + CELL_SIZE / 2,
      food.y * CELL_SIZE + CELL_SIZE / 2,
      CELL_SIZE / 2 - 2,
      0,
      Math.PI * 2
    );
    ctx.fill();
  };

  // End game and save score
  const endGame = async () => {
    setGameOver(true);
    setGameStarted(false);
    
    if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    
    if (user && score > 0) {
      try {
        await fetch('/api/score', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: user.id, score })
        });
        fetchLeaderboard();
      } catch (err) {
        console.error('Failed to save score:', err);
      }
    }
  };

  // Fetch leaderboard
  const fetchLeaderboard = async () => {
    try {
      const res = await fetch('/api/leaderboard');
      const data = await res.json();
      if (data.success) {
        setLeaderboard(data.leaderboard);
      }
    } catch (err) {
      console.error('Failed to fetch leaderboard:', err);
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const endpoint = showRegister ? '/api/register' : '/api/login';
    
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      const data = await res.json();
      
      if (res.ok) {
        if (showRegister) {
          setShowRegister(false);
          setFormData({ firstName: '', lastName: '', username: '', password: '' });
        } else {
          setUser(data.user);
          fetchLeaderboard();
        }
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Network error. Please try again.');
    }
  };

  // Handle logout
  const handleLogout = () => {
    setUser(null);
    setScore(0);
    setGameOver(false);
    setGameStarted(false);
  };

  // Initial draw
  useEffect(() => {
    if (canvasRef.current && !gameStarted) {
      const ctx = canvasRef.current.getContext('2d');
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      
      ctx.fillStyle = '#4ecca3';
      ctx.font = '24px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('Press SPACE to start', CANVAS_SIZE / 2, CANVAS_SIZE / 2);
    }
  }, [gameStarted]);

  // Start game with spacebar
  useEffect(() => {
    const handleSpace = (e) => {
      if (e.code === 'Space' && user && !gameStarted && !gameOver) {
        resetGame();
      }
      if (e.code === 'Space' && user && gameOver) {
        resetGame();
      }
    };

    window.addEventListener('keydown', handleSpace);
    return () => window.removeEventListener('keydown', handleSpace);
  }, [user, gameStarted, gameOver, resetGame]);

  // Auth form
  if (!user) {
    return (
      <div className="container">
        <div className="auth-container">
          <h2>{showRegister ? 'Register' : 'Login'}</h2>
          
          {error && <div className="error-message">{error}</div>}
          
          <form onSubmit={handleSubmit}>
            {showRegister && (
              <>
                <div className="form-group">
                  <label>First Name</label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Last Name</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    required
                  />
                </div>
              </>
            )}
            
            <div className="form-group">
              <label>Username</label>
              <input
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                required
              />
            </div>
            
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>
            
            <button type="submit" className="btn">
              {showRegister ? 'Register' : 'Login'}
            </button>
          </form>
          
          <button
            className="btn btn-secondary"
            onClick={() => {
              setShowRegister(!showRegister);
              setError('');
              setFormData({ firstName: '', lastName: '', username: '', password: '' });
            }}
          >
            {showRegister ? 'Already have an account? Login' : "Don't have an account? Register"}
          </button>
        </div>
      </div>
    );
  }

  // Game UI
  return (
    <div className="container">
      <div className="game-container">
        <div className="game-board" style={{ position: 'relative' }}>
          <canvas
            ref={canvasRef}
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
          />
          
          {gameOver && (
            <div className="game-over">
              <h2>Game Over!</h2>
              <p style={{ fontSize: '24px', marginBottom: '20px' }}>Score: {score}</p>
              <button className="btn" onClick={resetGame}>Play Again</button>
            </div>
          )}
          
          {!gameStarted && !gameOver && (
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              textAlign: 'center'
            }}>
              <p style={{ fontSize: '20px', color: '#4ecca3' }}>Press SPACE to start</p>
            </div>
          )}
        </div>
        
        <div className="game-info">
          <h3>🐍 Snake Game</h3>
          
          <div className="user-info">
            <p><strong>Player:</strong> {user.firstName} {user.lastName}</p>
            <p><strong>Username:</strong> {user.username}</p>
          </div>
          
          <div className="score-label">Current Score</div>
          <div className="score-display">{score}</div>
          
          <div className="controls-info">
            <p>⬆️ ⬇️ ⬅️ ➡️ Arrow keys to move</p>
            <p>SPACE to start/restart</p>
          </div>
          
          <button className="btn logout-btn" onClick={handleLogout}>
            Logout
          </button>
          
          <div className="leaderboard">
            <h3>🏆 Leaderboard</h3>
            {leaderboard.length > 0 ? (
              <table className="leaderboard-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Score</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.slice(0, 10).map((entry, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td>{entry.firstName} {entry.lastName}</td>
                      <td>{entry.score}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p style={{ color: '#aaa', textAlign: 'center' }}>No scores yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
