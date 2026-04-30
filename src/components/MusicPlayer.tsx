import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, Cpu } from 'lucide-react';

const TRACKS = [
  {
    id: 'TRK-01',
    title: 'CYBER_DIRGE_001.WAV',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
  },
  {
    id: 'TRK-02',
    title: 'NEON_WASTELAND_SYS.MP3',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'
  },
  {
    id: 'TRK-03',
    title: 'SYNTHETIC_CATHARSIS.OGG',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch((err) => {
          console.error("Playback failed:", err);
          setIsPlaying(false);
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const { currentTime, duration } = audioRef.current;
      setProgress(duration ? (currentTime / duration) * 100 : 0);
    }
  };

  const handleTrackEnd = () => {
    skip(1);
  };

  const skip = (direction: number) => {
    let nextIndex = currentTrackIndex + direction;
    if (nextIndex >= TRACKS.length) nextIndex = 0;
    if (nextIndex < 0) nextIndex = TRACKS.length - 1;
    setCurrentTrackIndex(nextIndex);
    // Auto-play if already playing, otherwise user must press play
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const currentTrack = TRACKS[currentTrackIndex];

  return (
    <div className="box-neon-magenta p-4 flex flex-col gap-4 w-full">
      <div className="flex items-center justify-between border-b border-[#ff00ff] pb-2">
        <h2 className="text-2xl flex items-center gap-2">
          <Cpu className="text-[#ff00ff] w-6 h-6" />
          AUDIO_MOD
        </h2>
        <span className="text-xs opacity-75">v1.4.0</span>
      </div>

      <div className="text-sm flex flex-col gap-1">
        <div className="flex justify-between items-center bg-[#ff00ff]/10 px-2 py-1">
          <span className="font-bold text-[#ff00ff]">{`[PLAYING]`}:</span>
          <span className="truncate max-w-[200px]">{currentTrack.title}</span>
        </div>
        <div className="flex justify-between items-center mt-1">
          <span className="opacity-70">SRC: {currentTrack.id}</span>
          {isPlaying ? (
            <span className="animate-pulse text-[#ff00ff]">ACTIVE</span>
          ) : (
            <span className="opacity-50">HALTED</span>
          )}
        </div>
      </div>

      {/* Audio element (hidden) */}
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnd}
      />

      {/* Progress Bar */}
      <div className="w-full h-2 bg-[#ff00ff]/20 overflow-hidden outline outline-1 outline-[#ff00ff]">
        <div 
          className="h-full bg-[#ff00ff] transition-all duration-300 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4 mt-2">
        <button 
          onClick={() => skip(-1)}
          className="p-2 hover:bg-[#ff00ff]/20 hover:text-[#ffffff] transition-colors border border-transparent hover:border-[#ff00ff]"
        >
          <SkipBack className="w-5 h-5 fill-current" />
        </button>
        
        <button 
          onClick={togglePlay}
          className="p-3 bg-[#ff00ff]/10 border border-[#ff00ff] hover:bg-[#ff00ff] hover:text-black transition-colors"
        >
          {isPlaying ? (
            <Pause className="w-6 h-6 fill-current" />
          ) : (
            <Play className="w-6 h-6 fill-current" />
          )}
        </button>
        
        <button 
          onClick={() => skip(1)}
          className="p-2 hover:bg-[#ff00ff]/20 hover:text-[#ffffff] transition-colors border border-transparent hover:border-[#ff00ff]"
        >
          <SkipForward className="w-5 h-5 fill-current" />
        </button>
      </div>

      {/* Visualization purely cosmetic */}
      <div className="mt-2 flex items-end justify-between h-8 gap-1 opacity-70">
        {[...Array(20)].map((_, i) => (
          <div 
            key={i} 
            className="w-full bg-[#ff00ff] transition-all duration-75"
            style={{ 
              height: isPlaying ? `${Math.max(10, Math.random() * 100)}%` : '10%',
              opacity: isPlaying ? 0.8 : 0.2
            }}
          />
        ))}
      </div>
    </div>
  );
}
