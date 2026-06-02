import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, Lock, Unlock } from 'lucide-react';
import { useGallery } from './GalleryContext';
import { MediaItem } from '../types';

interface VideoPlayerProps {
  item: MediaItem;
  src?: string;
  onClose?: () => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ item, src, onClose }) => {
  const { settings, updateSettings } = useGallery();
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [duration, setDuration] = useState<number>(item.duration || 0);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [volume, setVolume] = useState<number>(settings.videoMuted ? 0 : 0.8);
  const [isMuted, setIsMuted] = useState<boolean>(settings.videoMuted);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [isControlsVisible, setIsControlsVisible] = useState<boolean>(true);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [showSpeedMenu, setShowSpeedMenu] = useState<boolean>(false);

  // Resume playback position
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = isMuted;
    video.volume = isMuted ? 0 : volume;

    if (item.playbackPosition && item.playbackPosition < (item.duration || 100)) {
      video.currentTime = item.playbackPosition;
    }

    if (settings.videoAutoplay) {
      video.play().catch(() => {});
    }
  }, [src, item.id]);

  // Hide controls after 3 seconds of inactivity
  useEffect(() => {
    if (!isPlaying || !isControlsVisible || isLocked) return;

    const timer = setTimeout(() => {
      setIsControlsVisible(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, [isControlsVisible, isPlaying, isLocked]);

  const handlePlayPause = () => {
    if (isLocked) return;
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play().then(() => setIsPlaying(true));
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    setCurrentTime(video.currentTime);
    
    // Periodically save playback position
    if (Math.round(video.currentTime) % 3 === 0) {
      item.playbackPosition = video.currentTime;
    }
  };

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;
    setDuration(video.duration);
  };

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isLocked) return;
    const video = videoRef.current;
    if (!video) return;
    const val = parseFloat(e.target.value);
    video.currentTime = val;
    setCurrentTime(val);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isLocked) return;
    const video = videoRef.current;
    if (!video) return;
    const val = parseFloat(e.target.value);
    setVolume(val);
    video.volume = val;
    setIsMuted(val === 0);
    video.muted = val === 0;
  };

  const toggleMute = () => {
    if (isLocked) return;
    const video = videoRef.current;
    if (!video) return;

    const newMuteState = !isMuted;
    setIsMuted(newMuteState);
    video.muted = newMuteState;
    updateSettings({ videoMuted: newMuteState });

    if (!newMuteState && volume === 0) {
      setVolume(0.8);
      video.volume = 0.8;
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return '0:00';
    const hrs = Math.floor(time / 3600);
    const mins = Math.floor((time % 3600) / 60);
    const secs = Math.floor(time % 60);

    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleDoubleTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isLocked) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const video = videoRef.current;
    if (!video) return;

    if (clickX < width * 0.4) {
      // Seek Backward 10s
      video.currentTime = Math.max(0, video.currentTime - 10);
      showSeekFeedback('back');
    } else if (clickX > width * 0.6) {
      // Seek Forward 10s
      video.currentTime = Math.min(duration, video.currentTime + 10);
      showSeekFeedback('forward');
    } else {
      // Toggle Play
      handlePlayPause();
    }
  };

  const [seekFeedback, setSeekFeedback] = useState<'back' | 'forward' | null>(null);
  const showSeekFeedback = (direction: 'back' | 'forward') => {
    setSeekFeedback(direction);
    setTimeout(() => setSeekFeedback(null), 500);
  };

  const toggleFullscreen = () => {
    if (isLocked) return;
    const container = containerRef.current;
    if (!container) return;

    if (!document.fullscreenElement) {
      container.requestFullscreen().catch((err) => {
        console.error('Fullscreen failed', err);
      });
    } else {
      document.exitFullscreen();
    }
  };

  const changeSpeed = (rate: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = rate;
    setPlaybackSpeed(rate);
    setShowSpeedMenu(false);
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full bg-[#000] flex items-center justify-center overflow-hidden group select-none"
      onClick={() => !isLocked && setIsControlsVisible((prev) => !prev)}
    >
      <video
        ref={videoRef}
        src={src || undefined}
        className="max-w-full max-h-full object-contain"
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        loop
        playsInline
      />

      {/* Double tap interaction shields */}
      <div
        className="absolute inset-0 z-10 flex items-center justify-between"
        onClick={(e) => {
          e.stopPropagation();
          // Fast tap action
          if (e.detail === 2) {
            handleDoubleTap(e);
          } else {
            setIsControlsVisible((p) => !p);
          }
        }}
      >
        {/* Double tap feedback notifications */}
        {seekFeedback === 'back' && (
          <div className="absolute left-1/4 top-1/2 -translate-y-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-md rounded-full p-4 flex flex-col items-center justify-center animate-ping">
            <span className="text-white text-sm font-bold">-10s</span>
          </div>
        )}
        {seekFeedback === 'forward' && (
          <div className="absolute right-1/4 top-1/2 -translate-y-1/2 translate-x-1/2 bg-black/60 backdrop-blur-md rounded-full p-4 flex flex-col items-center justify-center animate-ping">
            <span className="text-white text-sm font-bold">+10s</span>
          </div>
        )}
      </div>

      {/* Glassmorphic Overlays controls */}
      {isControlsVisible && (
        <div 
          className="absolute inset-x-0 bottom-0 z-20 p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex flex-col gap-3 transition-opacity duration-300"
          onClick={(e) => e.stopPropagation()} // Keep actions from hiding control bar
        >
          {/* Progress Slider bar */}
          <div className="flex items-center gap-3 w-full">
            <span className="text-[11px] font-mono text-gray-300 w-10 text-right">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.1}
              value={currentTime}
              onChange={handleScrub}
              className="flex-1 accent-blue-500 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer"
              disabled={isLocked}
            />
            <span className="text-[11px] font-mono text-gray-300 w-10 text-left">
              {formatTime(duration)}
            </span>
          </div>

          {/* Action Toolbar buttons */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={handlePlayPause}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-white transition-all active:scale-90"
                title={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? <Pause size={18} fill="white" /> : <Play size={18} fill="white" className="ml-0.5" />}
              </button>

              <div className="flex items-center gap-2 group/volume">
                <button
                  onClick={toggleMute}
                  className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-white transition"
                >
                  {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="accent-blue-500 h-1 bg-white/20 max-w-[60px] md:max-w-[100px] rounded-lg appearance-none cursor-pointer opacity-0 group-hover/volume:opacity-100 transition-opacity hidden sm:block"
                />
              </div>

              {/* Speed Controller menu activator */}
              <div className="relative">
                <button
                  onClick={() => setShowSpeedMenu((p) => !p)}
                  className="px-3 h-10 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold text-white border border-white/10 flex items-center justify-center"
                >
                  {playbackSpeed}x
                </button>
                {showSpeedMenu && (
                  <div className="absolute bottom-12 left-0 bg-[#161b26]/95 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden py-1 w-24 flex flex-col shadow-2xl">
                    {[0.5, 0.75, 1, 1.25, 1.5, 2].map((s) => (
                      <button
                        key={s}
                        onClick={() => changeSpeed(s)}
                        className={`px-3 py-1.5 text-xs text-left text-white hover:bg-blue-500/20 transition ${playbackSpeed === s ? 'text-blue-400 font-bold' : ''}`}
                      >
                        {s}x
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsLocked((l) => !l)}
                className={`w-10 h-10 flex items-center justify-center rounded-full border text-white transition-all ${isLocked ? 'bg-amber-500 border-amber-600' : 'bg-white/10 hover:bg-white/20 border-white/10'}`}
                title={isLocked ? "Unlock Controls" : "Lock Controls"}
              >
                {isLocked ? <Lock size={16} /> : <Unlock size={16} />}
              </button>

              <button
                onClick={toggleFullscreen}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-white transition"
              >
                <Maximize size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Screen Locked overlay notifier */}
      {isLocked && isControlsVisible && (
        <div 
          className="absolute inset-0 bg-black/40 backdrop-blur-sm flex flex-col items-center justify-center text-white z-30"
          onClick={() => {
            // briefly flash unlocking info
            setIsControlsVisible(true);
          }}
        >
          <div className="bg-black/60 px-5 py-4 border border-white/10 rounded-2xl flex flex-col items-center gap-2 animate-pulse">
            <Lock size={28} className="text-amber-500" />
            <p className="text-sm font-semibold">Controls are Locked</p>
            <p className="text-xs text-gray-400">Click the orange lock in bottom panel to release</p>
            <button
              onClick={() => setIsLocked(false)}
              className="mt-2 bg-blue-600 text-xs px-3 py-1.5 rounded-lg font-bold shadow hover:bg-blue-500 transition active:scale-95"
            >
              Unlock Now
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
