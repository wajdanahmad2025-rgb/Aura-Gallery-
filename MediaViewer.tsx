import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Heart, Trash2, Info, Share2, ZoomIn, ZoomOut, RotateCw } from 'lucide-react';
import { MediaItem } from '../types';
import { useGallery } from './GalleryContext';
import { VideoPlayer } from './VideoPlayer';
import { MetadataPanel } from './MetadataPanel';

interface MediaViewerProps {
  mediaList: MediaItem[];
  startIndex: number;
  onClose: () => void;
}

export const MediaViewer: React.FC<MediaViewerProps> = ({ mediaList, startIndex, onClose }) => {
  const { toggleFavorite, softDelete } = useGallery();
  const [currentIndex, setCurrentIndex] = useState<number>(startIndex);
  const [scale, setScale] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [showMetadata, setShowMetadata] = useState<boolean>(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const currentItem = mediaList[currentIndex];

  useEffect(() => {
    setScale(1);
    setRotation(0);
  }, [currentIndex]);

  // Key actions for standard keyboard navigate controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') handleNext();
      else if (e.key === 'ArrowLeft') handlePrev();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, mediaList.length]);

  const handleNext = () => {
    if (currentIndex < mediaList.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      // Loop around
      setCurrentIndex(0);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    } else {
      // Loop around
      setCurrentIndex(mediaList.length - 1);
    }
  };

  // Touch Swipe controls
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || e.changedTouches.length !== 1) return;

    const deltaX = e.changedTouches[0].clientX - touchStartRef.current.x;
    const deltaY = e.changedTouches[0].clientY - touchStartRef.current.y;

    // Minimum swipe threshold
    if (Math.abs(deltaX) > 60 && Math.abs(deltaY) < 100) {
      if (deltaX < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    } else if (deltaY > 120 && Math.abs(deltaX) < 80) {
      // Discard/Swipe down gesture
      onClose();
    }

    touchStartRef.current = null;
  };

  // Toggle favorite trigger
  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await toggleFavorite(currentItem.id);
  };

  // Delete trigger
  const handleDeleteClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Move item to Recycle Bin?')) {
      const activeId = currentItem.id;
      await softDelete([activeId]);
      
      if (mediaList.length <= 1) {
        onClose();
      } else {
        // shift index safely
        if (currentIndex >= mediaList.length - 1) {
          setCurrentIndex((prev) => prev - 1);
        } else {
          // forces fresh image re-evaluate
          setCurrentIndex((p) => p);
        }
      }
    }
  };

  // Native share trigger via Web Share API
  const handleShareClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (navigator.share) {
      try {
        await navigator.share({
          title: currentItem.name,
          text: `Check out ${currentItem.name} from my Aura Gallery!`,
          url: currentItem.url || window.location.href, // fallback
        });
      } catch (err) {
        console.warn('Native share process failed or cancelled', err);
      }
    } else {
      // Fallback: Copy URL link to clipboard
      try {
        await navigator.clipboard.writeText(currentItem.url || window.location.href);
        alert('File link copied to clipboard!');
      } catch (err) {
        alert(`Url: ${currentItem.url}`);
      }
    }
  };

  const handleZoomIn = () => setScale((s) => Math.min(s + 0.5, 10));
  const handleZoomOut = () => setScale((s) => Math.max(s - 0.5, 0.5));
  const handleDoubleTap = () => setScale((s) => (s === 1 ? 2.5 : 1));
  const handleRotate = () => setRotation((r) => (r + 90) % 360);

  if (!currentItem) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#090b11] flex flex-col md:flex-row items-stretch select-none"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Primary Slide container panel */}
      <div className="flex-1 flex flex-col relative min-w-0">
        
        {/* Header Toolbar chrome pane */}
        <div className="absolute top-0 inset-x-0 z-30 p-4 bg-gradient-to-b from-[#090b11]/80 to-transparent flex items-center justify-between text-white pointer-events-auto">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 active:scale-95 transition"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <p className="text-sm font-semibold truncate max-w-[180px] sm:max-w-xs">{currentItem.name}</p>
              <p className="text-[10px] text-gray-400 font-mono">
                {currentIndex + 1} of {mediaList.length}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Direct Slider Zoom Controllers for Non-touch computers */}
            <button
              onClick={handleZoomOut}
              className="w-10 h-10 hidden sm:flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 active:scale-90 transition"
              title="Zoom Out"
            >
              <ZoomOut size={16} />
            </button>
            <div className="text-[11px] font-mono font-bold text-gray-400 px-1 hidden sm:block">
              {scale.toFixed(1)}x
            </div>
            <button
              onClick={handleZoomIn}
              className="w-10 h-10 hidden sm:flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 active:scale-90 transition"
              title="Zoom In"
            >
              <ZoomIn size={16} />
            </button>

            {currentItem.type === 'image' && (
              <button
                onClick={handleRotate}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 active:scale-90 transition text-white"
                title="Rotate 90°"
              >
                <RotateCw size={16} />
              </button>
            )}

            <button
              onClick={handleShareClick}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 active:scale-90 transition text-white"
              title="Share file"
            >
              <Share2 size={16} />
            </button>

            <button
              onClick={handleFavoriteClick}
              className={`w-10 h-10 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 active:scale-90 transition ${currentItem.isFavorite ? 'text-rose-500' : 'text-white'}`}
              title={currentItem.isFavorite ? "Unfavorite" : "Favorite"}
            >
              <Heart size={16} fill={currentItem.isFavorite ? "currentColor" : "none"} />
            </button>

            <button
              onClick={() => setShowMetadata((p) => !p)}
              className={`w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 active:scale-90 transition ${showMetadata ? 'bg-blue-600 text-white' : 'bg-white/5 text-white'}`}
              title="Information metadata"
            >
              <Info size={16} />
            </button>

            <button
              onClick={handleDeleteClick}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-red-600/20 hover:bg-red-600/40 border border-red-500/10 text-red-400 active:scale-90 transition"
              title="Trash details"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        {/* Central visual preview pane */}
        <div
          className="flex-1 flex items-center justify-center relative bg-black/40 overflow-hidden"
          onDoubleClick={currentItem.type === 'image' ? handleDoubleTap : undefined}
        >
          {currentItem.type === 'video' ? (
            <VideoPlayer item={currentItem} src={currentItem.url || undefined} />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center p-3 relative cursor-zoom-in"
              style={{
                transform: `scale(${scale}) rotate(${rotation}deg)`,
                transition: scale === 1 ? 'transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)' : 'none',
              }}
            >
              <img
                src={currentItem.url || undefined}
                alt={currentItem.name}
                className="max-w-full max-h-full object-contain shadow-2xl pointer-events-none rounded-sm select-none"
              />
            </div>
          )}

          {/* Desktop Left / Right Arrow switches */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center border border-white/5 transition-all opacity-0 md:opacity-100 hover:scale-105 active:scale-95"
            title="Previous"
          >
            <ChevronLeft size={24} />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center border border-white/5 transition-all opacity-0 md:opacity-100 hover:scale-105 active:scale-95"
            title="Next"
          >
            <ChevronRight size={24} />
          </button>
        </div>
      </div>

      {/* Slide-out Info Metadata Sidebar Panel */}
      {showMetadata && (
        <MetadataPanel item={currentItem} onClose={() => setShowMetadata(false)} />
      )}
    </div>
  );
};
