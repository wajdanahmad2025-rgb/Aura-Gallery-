import React, { useEffect, useRef, useState } from 'react';
import { MediaItem } from '../types';

interface LiveVideoThumbnailProps {
  item: MediaItem;
}

export const LiveVideoThumbnail: React.FC<LiveVideoThumbnailProps> = ({ item }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasError, setHasError] = useState<boolean>(false);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);

  // Generate static low-res image url if local thumbnailBlob exists
  useEffect(() => {
    if (item.thumbnailBlob) {
      try {
        const url = URL.createObjectURL(item.thumbnailBlob);
        setThumbnailUrl(url);
        return () => {
          URL.revokeObjectURL(url);
        };
      } catch (e) {
        console.warn('Failed to parse thumbnail blob URL:', e);
      }
    }
  }, [item.thumbnailBlob]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Set initial position to 0.5s for a beautiful, non-black frame
    video.currentTime = 0.5;

    // IntersectionObserver plays/pauses automatically on scroll for mobile touch devices
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!video) return;
          if (entry.isIntersecting) {
            // If the device does not support hover (e.g. mobile/touch), we autoplay when visible
            const isHoverSupported = window.matchMedia('(hover: hover)').matches;
            if (!isHoverSupported) {
              video.play()
                .then(() => setIsPlaying(true))
                .catch(() => {
                  // Catch silent autoplay blocks from browser security policies
                });
            }
          } else {
            video.pause();
            video.currentTime = 0.5;
            setIsPlaying(false);
          }
        });
      },
      { threshold: 0.5 } // Trigger when 50% visible in the search/library viewport
    );

    observer.observe(video);
    return () => {
      observer.unobserve(video);
    };
  }, [item.url]);

  const handleMouseEnter = () => {
    const video = videoRef.current;
    if (!video) return;

    video.play()
      .then(() => setIsPlaying(true))
      .catch((e) => {
        console.warn('Playback block on hover:', e);
      });
  };

  const handleMouseLeave = () => {
    const video = videoRef.current;
    if (!video) return;

    video.pause();
    video.currentTime = 0.5;
    setIsPlaying(false);
  };

  return (
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative w-full h-full overflow-hidden bg-slate-900/60 group/vid flex items-center justify-center"
    >
      {/* Pre-cached low-res static placeholder displayed instantly before video buffer loads */}
      {thumbnailUrl && isLoading && (
        <img 
          src={thumbnailUrl} 
          className="absolute inset-0 w-full h-full object-cover z-20 pointer-events-none filter brightness-95" 
          alt="Video preview placeholder" 
          referrerPolicy="no-referrer"
        />
      )}

      {/* Loading overlay spinner - Only show if both video and static thumbnail are buffering */}
      {isLoading && !thumbnailUrl && !hasError && (
        <div className="absolute inset-0 bg-black/10 backdrop-blur-[1px] flex items-center justify-center z-10">
          <div className="w-5 h-5 rounded-full border-2 border-t-blue-500 border-r-indigo-500 border-b-transparent border-l-transparent animate-spin" />
        </div>
      )}

      {/* Fallback image if video fails to load */}
      {hasError ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-800 text-slate-400 p-2 font-sans text-[10px] text-center">
          <span className="font-bold text-red-400 mb-1">Playback Error</span>
          <span className="opacity-60 truncate max-w-full">{item.name}</span>
        </div>
      ) : (
        <video
          ref={videoRef}
          src={item.url}
          muted
          loop
          playsInline
          preload="metadata"
          onLoadedData={() => setIsLoading(false)}
          onError={() => {
            setIsLoading(false);
            setHasError(true);
          }}
          className={`w-full h-full object-cover select-none pointer-events-none transform-gpu transition-all duration-700 ease-out ${
            isPlaying 
              ? 'scale-105 filter brightness-105 saturate-110' 
              : 'scale-100 group-hover/vid:scale-105'
          }`}
        />
      )}

      {/* Dynamic Luminous "LIVE" indicator badge shown only when actively looping */}
      <div 
        className={`absolute top-2.5 right-2.5 flex items-center gap-1 px-1.5 py-0.5 rounded bg-blue-600/90 text-white text-[8px] font-mono font-black tracking-widest text-white uppercase border border-white/10 shadow-md backdrop-blur-sm pointer-events-none transition-all duration-300 transform z-25 ${
          isPlaying ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 -translate-y-1 scale-90'
        }`}
      >
        <span className="w-1 h-1 rounded-full bg-white animate-pulse" />
        <span>LIVE</span>
      </div>
    </div>
  );
};
