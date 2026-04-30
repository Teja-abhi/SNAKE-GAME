import React, { useEffect, useRef, useState } from 'react';

type Point = { x: number; y: number };

const GRID_SIZE = 20;
const CELL_SIZE = 24; // Base cell size, actual size will scale
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION = { x: 0, y: -1 };

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  
  // Using ref for direction to avoid dependency cycles in interval
  const dirRef = useRef(direction);
  
  useEffect(() => {
    dirRef.current = direction;
  }, [direction]);

  // Restart / Init
  const initGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    dirRef.current = INITIAL_DIRECTION;
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    spawnFood(INITIAL_SNAKE);
  };

  const spawnFood = (currentSnake: Point[]) => {
    let newFood: Point;
    let isOccupied = true;
    while (isOccupied) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      isOccupied = currentSnake.some(s => s.x === newFood.x && s.y === newFood.y);
    }
    setFood(newFood!);
  };

  // Input Handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrows
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' && gameOver) {
        initGame();
        return;
      }
      
      if (e.key === 'p' || e.key === 'P') {
        setIsPaused(prev => !prev);
        return;
      }

      if (gameOver || isPaused) return;

      const currentDir = dirRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (currentDir.y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (currentDir.y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (currentDir.x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (currentDir.x !== -1) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver, isPaused]);

  // Game Loop
  useEffect(() => {
    if (gameOver || isPaused) return;

    const interval = setInterval(() => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + dirRef.current.x,
          y: head.y + dirRef.current.y
        };

        // Collision: Walls
        if (
          newHead.x < 0 || 
          newHead.x >= GRID_SIZE || 
          newHead.y < 0 || 
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // Collision: Self
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Food hit
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => s + 10);
          spawnFood(newSnake);
        } else {
          newSnake.pop(); // Remove tail
        }

        return newSnake;
      });
    }, 150);

    return () => clearInterval(interval);
  }, [gameOver, isPaused, food]);

  // Rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear board
    ctx.fillStyle = '#050505'; // background
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Grid (optional subtle CRT lines)
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i < GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL_SIZE, 0);
      ctx.lineTo(i * CELL_SIZE, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL_SIZE);
      ctx.lineTo(canvas.width, i * CELL_SIZE);
      ctx.stroke();
    }

    // Draw Food
    ctx.fillStyle = '#ff00ff'; // magenta
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#ff00ff';
    ctx.fillRect(food.x * CELL_SIZE + 2, food.y * CELL_SIZE + 2, CELL_SIZE - 4, CELL_SIZE - 4);
    ctx.shadowBlur = 0; // reset

    // Draw Snake
    snake.forEach((segment, index) => {
      // Head is white/cyan, body is cyan
      ctx.fillStyle = index === 0 ? '#ffffff' : '#00ffff';
      ctx.shadowBlur = index === 0 ? 15 : 5;
      ctx.shadowColor = '#00ffff';
      
      ctx.fillRect(
        segment.x * CELL_SIZE + 1, 
        segment.y * CELL_SIZE + 1, 
        CELL_SIZE - 2, 
        CELL_SIZE - 2
      );
    });
    ctx.shadowBlur = 0;

    // Screen Tearing effect sporadically drawn on top
    if (Math.random() > 0.95 && !gameOver && !isPaused) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      const tearY = Math.random() * canvas.height;
      ctx.fillRect(0, tearY, canvas.width, Math.random() * 5);
    }

  }, [snake, food, gameOver, isPaused]);

  return (
    <div className="flex flex-col gap-4 items-center">
      {/* Score Header */}
      <div className="w-full flex justify-between items-center text-xl font-bold border-b-2 border-[#00ffff] pb-2 px-2">
        <span>SCORE: <span className="text-[#ffffff]">{score.toString().padStart(4, '0')}</span></span>
        <span className="text-[#ff00ff] animate-pulse">
          {gameOver ? 'SYS_HALTED' : isPaused ? 'SYS_PAUSED' : 'SYS_ONLINE'}
        </span>
      </div>

      {/* Game Canvas container */}
      <div className="relative box-neon-cyan p-2 bg-[#050505]">
        <canvas 
          ref={canvasRef}
          width={GRID_SIZE * CELL_SIZE} 
          height={GRID_SIZE * CELL_SIZE}
          className="border border-[#00ffff]/20 block max-w-full h-auto"
          style={{ width: '480px', height: '480px' }} // Scale via CSS
        />
        
        {/* Game Over / HUD Overlay */}
        {(gameOver || isPaused) && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm">
             <h2 className="text-4xl text-[#ff00ff] glitch-text mb-4" data-text={gameOver ? "TERMINAL_FAILURE" : "CONNECTION_PAUSED"}>
               {gameOver ? "TERMINAL_FAILURE" : "CONNECTION_PAUSED"}
             </h2>
             {gameOver && score > 0 && (
                <p className="text-[#00ffff] mb-6 text-xl">FINAL_SCORE: {score}</p>
             )}
             <button 
               onClick={gameOver ? initGame : () => setIsPaused(false)}
               className="px-6 py-2 border-2 border-[#00ffff] hover:bg-[#00ffff] hover:text-black transition-colors font-bold text-xl uppercase tracking-wider"
             >
               {gameOver ? "< REBOOT_SEQUENCE >" : "< RESUME_LINK >"}
             </button>
          </div>
        )}
      </div>

      {/* Controls Hint */}
      <div className="text-center text-sm opacity-60 flex flex-wrap justify-center gap-4">
        <span>[W,A,S,D] / [ARROWS] = DIRECT_ENTITY</span>
        <span>[SPACE] = REBOOT</span>
        <span>[P] = PAUSE_LINK</span>
      </div>
    </div>
  );
}
