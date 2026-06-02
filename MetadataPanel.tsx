import React from 'react';
import { Info, Calendar, Camera, MapPin, Minimize, HardDrive, Cpu, Film, Image as ImageIcon } from 'lucide-react';
import { MediaItem } from '../types';

interface MetadataPanelProps {
  item: MediaItem;
  onClose: () => void;
}

export const MetadataPanel: React.FC<MetadataPanelProps> = ({ item, onClose }) => {
  const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="absolute inset-y-0 right-0 w-full sm:w-[380px] z-50 glass-panel border-l border-gray-500/10 shadow-2xl flex flex-col text-[var(--color-on-surface)] transform transition-all animate-slide-in">
      <div className="p-4 border-b border-gray-500/10 flex items-center justify-between bg-black/5 dark:bg-black/20">
        <div className="flex items-center gap-2">
          <Info size={18} className="text-blue-500" />
          <h2 className="text-md font-semibold font-sans">Details</h2>
        </div>
        <button
          onClick={onClose}
          className="text-xs text-gray-400 hover:text-[var(--color-on-surface)] bg-black/5 dark:bg-white/5 px-2.5 py-1.5 rounded-lg border border-gray-500/10 active:scale-95 transition cursor-pointer"
        >
          Close
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-6 scrollbar-thin">
        {/* Profile Card */}
        <div className="flex flex-col gap-2 p-3 bg-black/5 dark:bg-white/5 border border-gray-500/10 rounded-xl">
          <div className="flex items-center gap-2">
            {item.type === 'video' ? (
              <Film size={18} className="text-teal-500" />
            ) : (
              <ImageIcon size={18} className="text-indigo-500" />
            )}
            <span className="text-[10px] font-mono text-gray-400 font-bold uppercase tracking-wider">
              {item.mimeType.toUpperCase()}
            </span>
          </div>
          <p className="text-xs font-bold truncate text-[var(--color-on-surface)]" title={item.name}>
            {item.name}
          </p>
        </div>

        {/* Section: File Info */}
        <div className="flex flex-col gap-3">
          <h3 className="text-[10px] font-bold text-blue-500 tracking-wider uppercase font-mono">File Info</h3>
          
          <div className="grid grid-cols-1 gap-3">
            <div className="flex items-start gap-3">
              <Calendar size={18} className="text-gray-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-[10px] text-gray-400">Date Logged</p>
                <p className="text-xs font-semibold text-[var(--color-on-surface)]">{formatDate(item.dateAdded)}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <HardDrive size={18} className="text-gray-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-[10px] text-gray-400">Storage Footprint</p>
                <p className="text-xs font-semibold text-[var(--color-on-surface)]">{formatBytes(item.size)}</p>
              </div>
            </div>

            {item.width && item.height && (
              <div className="flex items-start gap-3">
                <Minimize size={18} className="text-gray-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] text-gray-400">Dimensions</p>
                  <p className="text-xs font-semibold text-[var(--color-on-surface)] font-mono">
                    {item.width} × {item.height} ({((item.width * item.height) / 1000000).toFixed(1)} MP)
                  </p>
                </div>
              </div>
            )}

            {item.duration && (
              <div className="flex items-start gap-3">
                <Film size={18} className="text-gray-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] text-gray-400">Video Duration</p>
                  <p className="text-xs font-semibold text-[var(--color-on-surface)] font-mono font-medium">
                    {Math.floor(item.duration / 60)}:{(item.duration % 60).toString().padStart(2, '0')} seconds
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Section: Camera hardware (EXIF) */}
        {(item.camera || item.location) && (
          <div className="flex flex-col gap-3 border-t border-gray-500/10 pt-4">
            <h3 className="text-[10px] font-bold text-indigo-500 tracking-wider uppercase font-mono">EXIF Hardware</h3>
            
            <div className="grid grid-cols-1 gap-3">
              {item.camera && (
                <div className="flex items-start gap-3">
                  <Camera size={18} className="text-gray-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] text-gray-400">Aperture & Sensors</p>
                    <p className="text-xs font-semibold text-[var(--color-on-surface)]">{item.camera}</p>
                  </div>
                </div>
              )}

              {item.location && (
                <div className="flex items-start gap-3">
                  <MapPin size={18} className="text-gray-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] text-gray-400">Geographic Location</p>
                    <p className="text-xs font-semibold text-[var(--color-on-surface)]">{item.location}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Section: App System Info */}
        <div className="flex flex-col gap-3 border-t border-gray-500/10 pt-4">
          <h3 className="text-[10px] font-bold text-teal-600 dark:text-teal-400 tracking-wider uppercase font-mono">Storage Vault</h3>
          <div className="flex items-start gap-3">
            <Cpu size={18} className="text-gray-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-[10px] text-gray-400">System Source</p>
              <p className="text-xs font-semibold text-[var(--color-on-surface)]">IndexedDB Offline sandbox</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
