/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { GalleryProvider, useGallery } from './components/GalleryContext';
import { SidebarAndNav } from './components/SidebarAndNav';
import { MediaGrid } from './components/MediaGrid';
import { AlbumsView } from './components/AlbumsView';
import { SettingsPanel } from './components/SettingsPanel';
import { SplashScreen } from './components/SplashScreen';
import { VaultHeader } from './components/VaultHeader';
import { Trash2, ShieldAlert, Heart, Film, Image as ImageIcon, Lock, FolderUp, HardDrive, Sparkles, CheckCircle } from 'lucide-react';

const GalleryAppContent: React.FC = () => {
  const { 
    activeTab, 
    media, 
    searchQuery, 
    sortBy, 
    sortOrder, 
    storagePermissionGranted, 
    scanPredefinedFolders, 
    syncToast,
    isScanning,
    scanProgress
  } = useGallery();

  // Helper page filter with real-time responsive multi-attribute sorting
  const getFilteredItems = () => {
    let baseItems = [];

    switch (activeTab) {
      case 'photos':
        baseItems = media.filter((m) => !m.isDeleted && m.type === 'image');
        break;
      case 'videos':
        baseItems = media.filter((m) => !m.isDeleted && m.type === 'video');
        break;
      case 'favorites':
        baseItems = media.filter((m) => !m.isDeleted && m.isFavorite);
        break;
      case 'recycle':
        baseItems = media.filter((m) => m.isDeleted);
        break;
      default:
        baseItems = media.filter((m) => !m.isDeleted);
        break;
    }

    if (searchQuery.trim()) {
      baseItems = baseItems.filter(
        (m) =>
          m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (m.location && m.location.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Apply live parameters sorting with robust secondary criteria
    return baseItems.sort((a, b) => {
      let comparison = 0;
      
      if (sortBy === 'date') {
        const timeA = a.dateTaken || a.dateAdded || 0;
        const timeB = b.dateTaken || b.dateAdded || 0;
        comparison = timeB - timeA;
        
        // Secondary name fallback if times are identical
        if (comparison === 0) {
          comparison = a.name.localeCompare(b.name);
        }
      } else if (sortBy === 'name') {
        comparison = a.name.localeCompare(b.name);
        
        // Secondary date fallback
        if (comparison === 0) {
          const timeA = a.dateTaken || a.dateAdded || 0;
          const timeB = b.dateTaken || b.dateAdded || 0;
          comparison = timeB - timeA;
        }
      } else if (sortBy === 'size') {
        comparison = b.size - a.size;
        
        // Secondary date fallback
        if (comparison === 0) {
          const timeA = a.dateTaken || a.dateAdded || 0;
          const timeB = b.dateTaken || b.dateAdded || 0;
          comparison = timeB - timeA;
        }
      } else if (sortBy === 'type') {
        // Group images and videos together.
        // Compare types: "image" vs "video"
        comparison = a.type.localeCompare(b.type);
        
        // Safely sort by recent-captures-first within each grouped segment
        if (comparison === 0) {
          const timeA = a.dateTaken || a.dateAdded || 0;
          const timeB = b.dateTaken || b.dateAdded || 0;
          comparison = timeB - timeA;
        }
      }

      return sortOrder === 'desc' ? comparison : -comparison;
    });
  };

  const filteredItems = getFilteredItems();

  // Visual onboarding component to request permission and boot the directory scanner
  const renderScannerWelcomeHeader = (title: string, subtitle: string, icon: React.ReactNode) => {
    return (
      <div className="flex flex-col items-center justify-center py-10 px-4 text-center select-none animate-fade-in max-w-3xl mx-auto">
        <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-6 text-blue-400">
          {icon}
        </div>
        <h2 className="text-xl font-extrabold tracking-tight text-[var(--color-on-surface)]">{title}</h2>
        <p className="text-xs text-gray-500 mt-2 max-w-lg leading-relaxed">{subtitle}</p>

        {/* Outer control glass box */}
        <div className="w-full mt-8 p-6 rounded-2xl bg-[var(--color-surface)] border border-gray-500/10 shadow-xl flex flex-col items-center gap-6">
          <div className="flex flex-col gap-2 items-center text-center">
            <span className="text-xs font-mono font-bold tracking-wider text-blue-500 uppercase">Aura Vault Shield Enabled</span>
            <h3 className="text-sm font-bold text-[var(--color-on-surface)]">Instant File System Auto-Scanner</h3>
            <p className="text-[11px] text-gray-500 leading-relaxed max-w-md">
              To browse your personal physical files in premium high-fidelity, grant offline storage permission. DCIM/Camera, Screenshots, and social media media bundles are indexed dynamically here on your CPU, securing your data 100% locally.
            </p>
          </div>

          <button
            onClick={scanPredefinedFolders}
            className="px-6 h-12 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-xs font-bold text-white tracking-wider uppercase transition shadow-lg flex items-center justify-center gap-2 hover:scale-[1.01] cursor-pointer"
          >
            <FolderUp size={16} />
            Authorize Device & Start Auto-Scan
          </button>

          {/* Directory classifications preview */}
          <div className="w-full border-t border-gray-500/10 pt-5 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-3 rounded-xl bg-black/10 border border-gray-500/5 text-center flex flex-col items-center">
              <span className="text-[10px] font-bold text-[var(--color-on-surface)]">Camera DCIM</span>
              <span className="text-[9px] text-gray-500 mt-0.5">Physical Captures</span>
            </div>
            <div className="p-3 rounded-xl bg-black/10 border border-gray-500/5 text-center flex flex-col items-center">
              <span className="text-[10px] font-bold text-[var(--color-on-surface)]">Screenshots</span>
              <span className="text-[9px] text-gray-500 mt-0.5">Captures Cache</span>
            </div>
            <div className="p-3 rounded-xl bg-black/10 border border-gray-500/5 text-center flex flex-col items-center">
              <span className="text-[10px] font-bold text-[var(--color-on-surface)]">WhatsApp & Socials</span>
              <span className="text-[9px] text-gray-500 mt-0.5">Received Bundles</span>
            </div>
            <div className="p-3 rounded-xl bg-black/10 border border-gray-500/5 text-center flex flex-col items-center">
              <span className="text-[10px] font-bold text-[var(--color-on-surface)]">Custom Albums</span>
              <span className="text-[9px] text-gray-500 mt-0.5">Subfolder Trees</span>
            </div>
          </div>
        </div>

        {/* Feature benefits segment */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8 w-full text-left">
          <div className="p-4 rounded-xl border border-gray-500/5 bg-black/5 flex gap-3">
            <Lock size={16} className="text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-[11px] font-bold text-[var(--color-on-surface)]">Device Isolation</h4>
              <p className="text-[10px] text-gray-500 mt-1 leading-relaxed">No telemetry or remote uploads. Media processing runs in standard sandboxed threads exclusively on your processor.</p>
            </div>
          </div>
          <div className="p-4 rounded-xl border border-gray-500/5 bg-black/5 flex gap-3">
            <HardDrive size={16} className="text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-[11px] font-bold text-[var(--color-on-surface)]">Delta Safe synchronization</h4>
              <p className="text-[10px] text-gray-500 mt-1 leading-relaxed">Startup scans for modification changes, caching low-res thumbnails inside local IndexedDB for immediate rendering.</p>
            </div>
          </div>
          <div className="p-4 rounded-xl border border-gray-500/5 bg-black/5 flex gap-3">
            <Sparkles size={16} className="text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-[11px] font-bold text-[var(--color-on-surface)]">Infinite Scaling</h4>
              <p className="text-[10px] text-gray-500 mt-1 leading-relaxed">Smooth rendering with 50,000+ files due to lazy content intersection, preserving browser RAM and device thermals.</p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderActiveView = () => {
    switch (activeTab) {
      case 'photos':
        if (!storagePermissionGranted) {
          return renderScannerWelcomeHeader("Access Your Device Photos", "Automatically index, categorize, and organize your files within seconds", <ImageIcon size={28} />);
        }
        return (
          <div className="flex flex-col gap-6 animate-fade-in select-none">
            <VaultHeader 
              title="Photos Library" 
              subtitle="Browse and search offline image assets on your local system" 
              variant="photos" 
              count={filteredItems.length}
              countLabel="photographs"
            />
            <MediaGrid items={filteredItems} />
          </div>
        );
      case 'videos':
        if (!storagePermissionGranted) {
          return renderScannerWelcomeHeader("Explore Local Video Clips", "Fast animated thumb scrubbers with instant multi-format playback", <Film size={28} />);
        }
        return (
          <div className="flex flex-col gap-6 animate-fade-in select-none">
            <VaultHeader 
              title="Video Gallery" 
              subtitle="Play, pause, scrub, and adjust playback speed on video clips" 
              variant="videos" 
              count={filteredItems.length}
              countLabel="clips"
            />
            <MediaGrid items={filteredItems} />
          </div>
        );
      case 'albums':
        return <AlbumsView />;
      case 'favorites':
        return (
          <div className="flex flex-col gap-6 animate-fade-in select-none">
            <VaultHeader 
              title="Favorites Vault" 
              subtitle="Offline list of starred photographs and video captures" 
              variant="favorites" 
              count={filteredItems.length}
              countLabel="stargazed"
            />
            <MediaGrid items={filteredItems} />
          </div>
        );
      case 'recycle':
        return (
          <div className="flex flex-col gap-6 animate-slide-in select-none text-[var(--color-on-surface)]">
            <VaultHeader 
              title="Recycle Bin" 
              subtitle="Recover items or delete them permanently" 
              variant="recycle" 
              count={filteredItems.length}
              countLabel="archived"
            />
 
            {/* Warning banner */}
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 shadow-sm flex items-start gap-3 text-amber-500 max-w-xl">
              <ShieldAlert size={18} className="shrink-0 mt-0.5 animate-pulse" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider font-mono text-[10px]">Recycle Safety Notice</p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1 font-medium leading-relaxed">
                  Soft deleted items remain inside IndexedDB. Recovering them restores them back to main folders. Pure black AMOLED clean sweeps can hard delete entries permanently.
                </p>
              </div>
            </div>
 
            <MediaGrid items={filteredItems} isRecycleBin={true} />
          </div>
        );
      case 'settings':
        return <SettingsPanel />;
      default:
        return (
          <div className="text-center text-gray-400 py-12 select-none">
            Welcome to Aura Gallery. Open sections in the navigation rail to browse media items!
          </div>
        );
    }
  };

  return (
    <SidebarAndNav>
      {renderActiveView()}

      {/* Floating Dynamic Synchronization Toasts */}
      {syncToast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 px-5 py-3 rounded-2xl bg-slate-900 border border-slate-800 text-white shadow-2xl flex items-center gap-3 z-50 animate-slide-in">
          <CheckCircle size={16} className="text-emerald-400 animate-bounce" />
          <span className="text-xs font-bold font-sans select-none tracking-wide">{syncToast}</span>
        </div>
      )}

      {isScanning && scanProgress && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 px-5 py-3.5 rounded-2xl bg-slate-900 border border-blue-500/30 text-white shadow-2xl flex items-center gap-3.5 z-50 animate-slide-in">
          <div className="w-4 h-4 rounded-full border-2 border-slate-700 border-t-blue-500 animate-spin shrink-0" />
          <div className="flex flex-col gap-0.5 select-none text-left">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Indexing Local Files...</span>
            <span className="text-xs font-extrabold text-white">Processed {scanProgress.current} / {scanProgress.total}</span>
          </div>
        </div>
      )}
    </SidebarAndNav>
  );
};

export default function App() {
  return (
    <GalleryProvider>
      <SplashScreen />
      <GalleryAppContent />
    </GalleryProvider>
  );
}
