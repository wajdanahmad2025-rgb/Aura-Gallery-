import React, { useState } from 'react';
import { useGallery } from './GalleryContext';
import { MediaItem } from '../types';
import { MediaViewer } from './MediaViewer';
import { LiveVideoThumbnail } from './LiveVideoThumbnail';
import { Check, Heart, Play, Trash2, FolderPlus, RotateCcw, AlertTriangle, Grid as GridIcon } from 'lucide-react';

interface MediaGridProps {
  items: MediaItem[];
  isRecycleBin?: boolean;
}

export const MediaGrid: React.FC<MediaGridProps> = ({ items, isRecycleBin = false }) => {
  const {
    settings,
    selectedMediaIds,
    setSelectedMediaIds,
    toggleFavorite,
    softDelete,
    restoreItems,
    permanentDelete,
    albums,
    moveMediaToAlbum,
  } = useGallery();

  const [viewerStartIndex, setViewerStartIndex] = useState<number | null>(null);
  const [showMoveMenu, setShowMoveMenu] = useState<boolean>(false);

  // Filter items matching layout: if we are scanning search, items list is pre-filtered
  const gridColumns = settings.gridColumns;

  // Track selection counts
  const isSelectionMode = selectedMediaIds.length > 0;

  const handleItemClick = (index: number, item: MediaItem) => {
    if (isSelectionMode) {
      toggleSelection(item.id);
    } else {
      setViewerStartIndex(index);
    }
  };

  const toggleSelection = (id: string) => {
    setSelectedMediaIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const handleItemLongPress = (id: string, e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (!selectedMediaIds.includes(id)) {
      setSelectedMediaIds((prev) => [...prev, id]);
    }
  };

  const selectAll = () => {
    setSelectedMediaIds(items.map((i) => i.id));
  };

  const clearSelection = () => {
    setSelectedMediaIds([]);
    setShowMoveMenu(false);
  };

  // Bulk actions triggers

  const handleBulkFavorite = async () => {
    await Promise.all(selectedMediaIds.map((id) => toggleFavorite(id)));
    clearSelection();
  };

  const handleBulkSoftDelete = async () => {
    if (confirm(`Move ${selectedMediaIds.length} items to Recycle Bin?`)) {
      await softDelete(selectedMediaIds);
      clearSelection();
    }
  };

  const handleBulkRestore = async () => {
    await restoreItems(selectedMediaIds);
    clearSelection();
  };

  const handleBulkPermanentDelete = async () => {
    if (confirm(`CRITICAL WARN: Permanently delete ${selectedMediaIds.length} items? This cannot be undone.`)) {
      await permanentDelete(selectedMediaIds);
      clearSelection();
    }
  };

  const handleBulkMoveToAlbum = async (albumId: string | null) => {
    await moveMediaToAlbum(selectedMediaIds, albumId);
    clearSelection();
  };

  // Convert columns count to class
  const getGridColsClass = () => {
    switch (gridColumns) {
      case 1: return 'grid-cols-1';
      case 2: return 'grid-cols-2';
      case 3: return 'grid-cols-2 sm:grid-cols-3';
      case 4: return 'grid-cols-3 sm:grid-cols-4';
      case 5: return 'grid-cols-3 sm:grid-cols-5';
      case 6: return 'grid-cols-4 sm:grid-cols-6';
      default: return 'grid-cols-3';
    }
  };

  const formatVideoDuration = (secs?: number) => {
    if (!secs) return '0:00';
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full h-full flex flex-col relative select-none">
      
      {/* Selection Helper toolbar bar */}
      {isSelectionMode && (
        <div className="flex items-center justify-between p-3.5 bg-blue-600 text-white rounded-2xl mb-4 shadow-lg animate-slide-in">
          <div className="flex items-center gap-3">
            <button
              onClick={clearSelection}
              className="text-white hover:bg-white/15 px-3 py-1.5 rounded-lg text-xs font-bold transition border border-white/10"
            >
              Cancel
            </button>
            <span className="text-xs font-bold font-sans">
              {selectedMediaIds.length} Selected
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={selectAll}
              className="text-white hover:bg-white/15 px-3 py-1.5 rounded-lg text-xs font-bold transition border border-white/10"
            >
              Select All
            </button>
          </div>
        </div>
      )}

      {/* Main Grid listing */}
      {items.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-20 px-4 text-center">
          <GridIcon size={48} className="text-gray-400 mb-3 rotate-12" />
          <h3 className="text-sm font-bold text-[var(--color-on-surface)]">Empty Vault View</h3>
          <p className="text-xs text-gray-500 max-w-xs mt-1">
            No items match this layout query. Tap the folder import buttons to load personal files!
          </p>
        </div>
      ) : (
        <div className={`grid ${getGridColsClass()} gap-2 md:gap-3`}>
          {items.map((item, index) => {
            const isSelected = selectedMediaIds.includes(item.id);
            return (
              <div
                key={item.id}
                onClick={() => handleItemClick(index, item)}
                onContextMenu={(e) => handleItemLongPress(item.id, e)}
                className={`relative aspect-square rounded-2xl border border-gray-500/10 overflow-hidden cursor-pointer shadow-sm group active:scale-98 transition-all duration-300 ${
                  isSelected ? 'ring-4 ring-blue-500 scale-95' : 'hover:scale-[1.02] hover:shadow-md'
                }`}
              >
                {/* Media Artwork block */}
                {item.type === 'video' ? (
                  <LiveVideoThumbnail item={item} />
                ) : (
                  <img
                    src={item.url || undefined}
                    alt={item.name}
                    loading="lazy"
                    className="w-full h-full object-cover select-none pointer-events-none group-hover:scale-105 transition duration-700 ease-out"
                  />
                )}

                {/* Dark shading gradient for controls clarity */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none opacity-60" />

                {/* Video play indicators & Duration markers */}
                {item.type === 'video' && (
                  <div className="absolute bottom-2 left-2 flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-2 py-1 rounded-lg text-[10px] font-bold text-white uppercase border border-white/5 font-mono">
                    <Play size={10} fill="white" className="text-white" />
                    <span>{formatVideoDuration(item.duration)}</span>
                  </div>
                )}

                {/* Favorite badge overlay */}
                {item.isFavorite && !isRecycleBin && (
                  <div className="absolute top-2 right-2 text-rose-500 bg-black/40 backdrop-blur-md p-1.5 rounded-lg border border-white/5">
                    <Heart size={10} fill="currentColor" />
                  </div>
                )}

                {/* Multiselect Checkbox controllers */}
                {(isSelectionMode || isSelected) && (
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSelection(item.id);
                    }}
                    className={`absolute top-2 left-2 w-6 h-6 rounded-lg flex items-center justify-center border transition ${
                      isSelected
                        ? 'bg-blue-500 border-blue-600 text-white scale-105'
                        : 'bg-black/30 border-white/20 text-transparent'
                    }`}
                  >
                    <Check size={12} strokeWidth={3} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Bulk Operations Toolbar Drawer Bottom sheet */}
      {isSelectionMode && (
        <div className="fixed bottom-18 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 bg-[#161a26]/95 backdrop-blur-xl border border-white/10 px-5 py-4 rounded-2xl shadow-2xl flex flex-wrap items-center justify-center gap-4 text-white max-w-[92vw] sm:max-w-xl">
          
          {!isRecycleBin ? (
            <>
              {/* Favorites trigger */}
              <button
                onClick={handleBulkFavorite}
                className="flex flex-col items-center gap-1 hover:text-rose-400 transition"
                title="Favorite selected"
              >
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 active:scale-90 transition">
                  <Heart size={16} />
                </div>
                <span className="text-[10px] font-sans font-medium text-gray-300">Favorite</span>
              </button>

              {/* Move to Album custom triggering dropdown menu expander */}
              <div className="relative">
                <button
                  onClick={() => setShowMoveMenu((p) => !p)}
                  className={`flex flex-col items-center gap-1 hover:text-blue-400 transition ${showMoveMenu ? 'text-blue-400' : ''}`}
                  title="Move/Assign to Album"
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center active:scale-90 transition ${showMoveMenu ? 'bg-blue-500' : 'bg-white/5 hover:bg-white/10'}`}>
                    <FolderPlus size={16} />
                  </div>
                  <span className="text-[10px] font-sans font-medium text-gray-300 font-semibold">Album</span>
                </button>
                
                {showMoveMenu && (
                  <div className="absolute bottom-14 left-1/2 -translate-x-1/2 bg-[#1b212f] border border-white/10 rounded-xl py-1 w-44 shadow-2xl max-h-48 overflow-y-auto scrollbar-thin flex flex-col">
                    <p className="text-[10px] text-gray-400 p-2 border-b border-white/5 font-semibold">Assign to Album:</p>
                    <button
                      onClick={() => handleBulkMoveToAlbum(null)}
                      className="px-3 py-2 text-xs hover:bg-white/5 text-left text-orange-400"
                    >
                      Ungroup (No Album)
                    </button>
                    {albums.map((al) => (
                      <button
                        key={al.id}
                        onClick={() => handleBulkMoveToAlbum(al.id)}
                        className="px-3 py-2 text-xs hover:bg-white/5 text-left truncate"
                        title={al.name}
                      >
                        {al.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Trash Soft deletes */}
              <button
                onClick={handleBulkSoftDelete}
                className="flex flex-col items-center gap-1 hover:text-red-400 transition"
                title="Trash details"
              >
                <div className="w-10 h-10 rounded-full bg-red-600/10 text-red-400 flex items-center justify-center hover:bg-red-600/20 active:scale-90 transition border border-red-500/10">
                  <Trash2 size={16} />
                </div>
                <span className="text-[10px] font-sans font-medium text-red-300">Recycle</span>
              </button>
            </>
          ) : (
            <>
              {/* Restore soft deletes */}
              <button
                onClick={handleBulkRestore}
                className="flex flex-col items-center gap-1 hover:text-green-400 transition"
              >
                <div className="w-10 h-10 rounded-full bg-green-500/10 text-green-400 flex items-center justify-center hover:bg-green-500/20 active:scale-90 transition border border-green-500/10">
                  <RotateCcw size={16} />
                </div>
                <span className="text-[10px] font-sans font-medium text-green-300 font-semibold">Restore</span>
              </button>

              {/* Permanent deletion */}
              <button
                onClick={handleBulkPermanentDelete}
                className="flex flex-col items-center gap-1 hover:text-red-500 transition"
              >
                <div className="w-10 h-10 rounded-full bg-red-600/10 text-red-500 flex items-center justify-center hover:bg-red-600/20 active:scale-90 transition border border-red-500/10">
                  <AlertTriangle size={16} />
                </div>
                <span className="text-[10px] font-sans font-medium text-red-300 font-semibold text-red-400">Destroy</span>
              </button>
            </>
          )}

        </div>
      )}

      {/* Slide media Fullscreen inspector */}
      {viewerStartIndex !== null && (
        <MediaViewer
          mediaList={items}
          startIndex={viewerStartIndex}
          onClose={() => setViewerStartIndex(null)}
        />
      )}

    </div>
  );
};
