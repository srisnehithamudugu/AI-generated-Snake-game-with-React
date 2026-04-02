/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Trophy, RefreshCcw, Music, Gamepad2, Terminal, AlertTriangle, Cpu } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Constants ---
const GRID_SIZE = 20;
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 120; // Slightly faster for more intensity

const TRACKS = [
  {
    id: 1,
    title: "NEURAL_OVERLOAD.EXE",
    artist: "VOID_WALKER",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover: "https://picsum.photos/seed/glitch1/400/400?grayscale"
  },
  {
    id: 2,
    title: "DATA_BLEED.SYS",
    artist: "GHOST_IN_SHELL",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    cover: "https://picsum.photos/seed/glitch2/400/400?grayscale"
  },
  {
    id: 3,
    title: "STATIC_VOID.WAV",
    artist: "NULL_POINTER",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    cover: "https://picsum.photos/seed/glitch3/400/400?grayscale"
  }
];

// --- Components ---

export default function App() {
  // Game State
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isPaused, setIsPaused] = useState(true);

  // Music State
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  // --- Game Logic ---

  const generateFood = useCallback(() => {
    const newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    if (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
      return generateFood();
    }
    return newFood;
  }, [snake]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setIsGameOver(false);
    setIsPaused(false);
    setFood(generateFood());
  };

  const moveSnake = useCallback(() => {
    if (isGameOver || isPaused) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = {
        x: (head.x + direction.x + GRID_SIZE) % GRID_SIZE,
        y: (head.y + direction.y + GRID_SIZE) % GRID_SIZE,
      };

      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setIsGameOver(true);
        setIsPaused(true);
        if (score > highScore) setHighScore(score);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => s + 10);
        setFood(generateFood());
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, isGameOver, isPaused, score, highScore, generateFood]);

  useEffect(() => {
    const interval = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(interval);
  }, [moveSnake]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': if (direction.y === 0) setDirection({ x: 0, y: -1 }); break;
        case 'ArrowDown': if (direction.y === 0) setDirection({ x: 0, y: 1 }); break;
        case 'ArrowLeft': if (direction.x === 0) setDirection({ x: -1, y: 0 }); break;
        case 'ArrowRight': if (direction.x === 0) setDirection({ x: 1, y: 0 }); break;
        case ' ': setIsPaused(p => !p); break;
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [direction]);

  // --- Music Logic ---

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const skipForward = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const skipBackward = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  return (
    <div className="min-h-screen bg-black text-cyan-400 font-pixel selection:bg-magenta-500 selection:text-white flex flex-col items-center justify-center p-4 overflow-hidden relative">
      {/* CRT Effects */}
      <div className="static-overlay" />
      <div className="scanline" />
      <div className="scanline-move" />

      {/* Header */}
      <motion.header 
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12 text-center z-10"
      >
        <h1 className="text-4xl md:text-6xl font-bold tracking-tighter glitch-heavy text-magenta-500 uppercase">
          PROTOCOL: SNAKE_BEATS
        </h1>
        <div className="flex items-center justify-center gap-4 mt-4 text-cyan-500/60 font-mono-retro text-xl tracking-[0.3em]">
          <Terminal size={18} />
          <span>INITIALIZING_SYSTEM_CORE...</span>
          <Cpu size={18} />
        </div>
      </motion.header>

      <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-start z-10">
        
        {/* Left Sidebar: DATA_LOG */}
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-3 space-y-8"
        >
          <div className="crt-border bg-black/80 p-6 backdrop-blur-md">
            <div className="flex items-center gap-3 mb-6 text-magenta-500 border-b border-magenta-500/30 pb-2">
              <Trophy size={20} />
              <h2 className="font-bold uppercase tracking-widest text-sm">DATA_LOG</h2>
            </div>
            <div className="space-y-8">
              <div>
                <p className="text-[10px] text-cyan-500/50 uppercase mb-2 tracking-[0.2em]">CURRENT_YIELD</p>
                <p className="text-6xl font-bold text-cyan-400 glitch-heavy">{score}</p>
              </div>
              <div className="pt-6 border-t border-cyan-900/30">
                <p className="text-[10px] text-cyan-500/50 uppercase mb-2 tracking-[0.2em]">MAX_YIELD_RECORDED</p>
                <p className="text-4xl font-bold text-magenta-500">{highScore}</p>
              </div>
            </div>
          </div>

          <div className="crt-border bg-black/80 p-6 backdrop-blur-md border-cyan-500 shadow-[0_0_15px_rgba(0,255,255,0.3)]">
            <div className="flex items-center gap-3 mb-4 text-cyan-400 border-b border-cyan-500/30 pb-2">
              <Gamepad2 size={20} />
              <h2 className="font-bold uppercase tracking-widest text-sm">INPUT_MAPPING</h2>
            </div>
            <ul className="text-xs space-y-3 text-cyan-500/70 font-mono-retro text-lg">
              <li className="flex justify-between"><span>[DIR_VEC]</span> <span>ARROWS</span></li>
              <li className="flex justify-between"><span>[HALT_SYS]</span> <span>SPACE</span></li>
              <li className="flex justify-between"><span>[REBOOT]</span> <span>R_KEY</span></li>
            </ul>
          </div>
        </motion.div>

        {/* Center: THE_VOID */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="lg:col-span-6 relative aspect-square bg-black crt-border border-cyan-500 overflow-hidden group shadow-[0_0_40px_rgba(0,255,255,0.2)]"
        >
          {/* Game Grid */}
          <div 
            className="w-full h-full grid relative"
            style={{ 
              gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
              gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`
            }}
          >
            {/* Grid Lines - More aggressive */}
            <div className="absolute inset-0 grid grid-cols-[repeat(20,1fr)] grid-rows-[repeat(20,1fr)] opacity-20 pointer-events-none">
              {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => (
                <div key={i} className="border-[0.5px] border-cyan-900" />
              ))}
            </div>

            {/* Snake - Jarring contrast */}
            {snake.map((segment, i) => (
              <motion.div
                key={`${segment.x}-${segment.y}-${i}`}
                initial={false}
                animate={{ 
                  gridColumnStart: segment.x + 1, 
                  gridRowStart: segment.y + 1,
                  backgroundColor: i === 0 ? '#00ffff' : '#ff00ff',
                  boxShadow: i === 0 ? '0 0 15px #00ffff' : '0 0 5px #ff00ff',
                }}
                className="rounded-none z-10"
              />
            ))}

            {/* Food - Static/Glitchy */}
            <motion.div
              animate={{ 
                opacity: [1, 0.2, 1, 0.5, 1],
                scale: [1, 1.5, 0.8, 1.2, 1]
              }}
              transition={{ repeat: Infinity, duration: 0.2, ease: "linear" }}
              style={{ 
                gridColumnStart: food.x + 1, 
                gridRowStart: food.y + 1 
              }}
              className="bg-white shadow-[0_0_20px_#fff] z-20"
            />
          </div>

          {/* Overlays - Cryptic */}
          <AnimatePresence>
            {(isGameOver || isPaused) && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center z-30 p-8 border-4 border-magenta-500"
              >
                {isGameOver ? (
                  <div className="text-center">
                    <AlertTriangle className="mx-auto text-magenta-500 mb-6" size={64} />
                    <h2 className="text-5xl font-bold text-magenta-500 mb-8 glitch-heavy tracking-[-0.1em]">FATAL_ERROR: COLLISION_DETECTED</h2>
                    <button 
                      onClick={resetGame}
                      className="bg-magenta-500 text-black px-12 py-4 font-bold text-2xl hover:bg-white transition-all active:scale-95 border-b-8 border-magenta-900"
                    >
                      REBOOT_SYSTEM
                    </button>
                  </div>
                ) : (
                  <div className="text-center">
                    <h2 className="text-7xl font-bold text-cyan-400 mb-12 glitch-heavy tracking-[-0.1em]">SYSTEM_HALTED</h2>
                    <button 
                      onClick={() => setIsPaused(false)}
                      className="bg-cyan-400 text-black px-12 py-4 font-bold text-2xl hover:bg-white transition-all active:scale-95 border-b-8 border-cyan-900"
                    >
                      RESUME_EXECUTION
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Right Sidebar: AUDIO_PROCESSOR */}
        <motion.div 
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-3"
        >
          <div className="crt-border border-magenta-500 bg-black/80 backdrop-blur-md overflow-hidden">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-8 text-magenta-500 border-b border-magenta-500/30 pb-2">
                <Music size={20} />
                <h2 className="font-bold uppercase tracking-widest text-sm">AUDIO_PROCESSOR</h2>
              </div>

              <div className="relative aspect-square bg-cyan-900/20 border-2 border-magenta-500/30 mb-8 group overflow-hidden">
                <motion.img 
                  key={currentTrack.cover}
                  initial={{ opacity: 0, filter: 'contrast(200%) brightness(50%)' }}
                  animate={{ opacity: 1, filter: 'contrast(200%) brightness(50%)' }}
                  src={currentTrack.cover} 
                  alt={currentTrack.title}
                  className="w-full h-full object-cover grayscale"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-magenta-500/10">
                   {!isPlaying && <div className="text-magenta-500 font-bold text-4xl glitch-heavy">IDLE</div>}
                </div>
                
                {isPlaying && (
                  <div className="absolute inset-x-0 bottom-0 flex items-end gap-[2px] h-24 p-2">
                    {[...Array(12)].map((_, i) => (
                      <motion.div
                        key={i}
                        animate={{ height: [`${Math.random() * 100}%`, `${Math.random() * 100}%`, `${Math.random() * 100}%`] }}
                        transition={{ repeat: Infinity, duration: 0.1 + Math.random() * 0.2 }}
                        className="flex-1 bg-magenta-500"
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="mb-10">
                <h3 className="text-2xl font-bold text-white truncate mb-2">{currentTrack.title}</h3>
                <p className="text-magenta-500 font-mono-retro text-xl tracking-widest">{currentTrack.artist}</p>
              </div>

              <div className="flex items-center justify-between mb-10">
                <button onClick={skipBackward} className="text-cyan-500 hover:text-white transition-colors">
                  <SkipBack size={32} />
                </button>
                <button 
                  onClick={togglePlay}
                  className="w-20 h-20 bg-magenta-500 text-black flex items-center justify-center hover:bg-white transition-all shadow-[0_0_30px_rgba(255,0,255,0.4)]"
                >
                  {isPlaying ? <Pause size={40} fill="currentColor" /> : <Play size={40} fill="currentColor" className="ml-2" />}
                </button>
                <button onClick={skipForward} className="text-cyan-500 hover:text-white transition-colors">
                  <SkipForward size={32} />
                </button>
              </div>

              <div className="flex items-center gap-4 text-cyan-500">
                <Volume2 size={20} />
                <div className="flex-1 h-4 bg-cyan-900/30 border border-cyan-500/30 p-[2px]">
                  <motion.div 
                    initial={{ width: "0%" }}
                    animate={{ width: "75%" }}
                    className="h-full bg-cyan-400"
                  />
                </div>
              </div>
            </div>

            <audio 
              ref={audioRef}
              src={currentTrack.url}
              onEnded={skipForward}
            />
          </div>
        </motion.div>
      </div>

      {/* Footer - Cryptic */}
      <motion.footer 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mt-16 text-cyan-900 font-mono-retro text-lg tracking-[0.5em] uppercase flex flex-wrap justify-center gap-12 border-t border-cyan-900/20 pt-8 w-full max-w-4xl"
      >
        <span>[CORE_TEMP: CRITICAL]</span>
        <span>[VOID_SYNC: ACTIVE]</span>
        <span>[NULL_EVENT_HORIZON]</span>
      </motion.footer>
    </div>
  );
}
