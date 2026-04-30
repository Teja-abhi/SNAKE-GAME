import React from 'react';
import MusicPlayer from './components/MusicPlayer';
import SnakeGame from './components/SnakeGame';

export default function App() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center relative p-4 gap-6">
      <header className="flex flex-col items-center gap-2 mb-4 w-full max-w-4xl">
        <h1 
          className="text-4xl md:text-5xl font-bold tracking-widest glitch-text text-center text-transparent"
          data-text="NEON_SERPENT_SYS"
        >
          NEON_SERPENT_SYS
        </h1>
        <p className="text-sm md:text-base text-center max-w-2xl opacity-80 mt-2 border-b border-[#00ffff] pb-2">
          SYSTEM INITIALIZED. COMMENCING AUDITORY SEQUENCE AND ENTITY PATHFINDING CALIBRATION. AWAITING USER INPUT.
        </p>
      </header>
      
      <main className="w-full max-w-6xl flex flex-col lg:flex-row items-start justify-center gap-8 relative z-10">
        <div className="flex-1 w-full max-w-2xl mx-auto flex justify-center">
          <SnakeGame />
        </div>
        
        <div className="w-full lg:w-80 flex flex-col gap-6">
          <MusicPlayer />
          <div className="box-neon-cyan p-4 flex flex-col gap-2">
            <h2 className="text-2xl border-b border-[#00ffff] pb-1 uppercase">System Logs</h2>
            <div className="text-sm opacity-70 flex flex-col gap-1 mt-2">
              <p>{`> ENCRYPTED PAYLOAD DETECTED`}</p>
              <p>{`> DECODING AUDIO STREAMS...`}</p>
              <p>{`> SIGNAL STRENGTH: CRITICAL`}</p>
              <p>{`> INTERFACE STABILIZATION: FAILED`}</p>
              <p className="text-[#ff00ff] animate-pulse mt-2">{`> WARNING: MULTIPLE ANOMALIES PRESENT`}</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
