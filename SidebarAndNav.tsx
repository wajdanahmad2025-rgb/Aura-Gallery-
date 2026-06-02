import React, { useState } from 'react';
import { useGallery } from './GalleryContext';
import { AuraLogoLockup } from './AuraLogo';
import { Image as ImageIcon, Film, FolderHeart, Heart, Trash2, Settings, Plus, Folder, Scan, Search, Menu, UploadCloud, RefreshCw, ArrowDownNarrowWide, ArrowUpNarrowWide } from 'lucide-react';

interface SidebarAndNavProps {
  children: React.ReactNode;
}

export const SidebarAndNav: React.FC<SidebarAndNavProps> = ({ children }) => {
  const {
    media,
    albums,
    activeTab,
    setHashRoute,
    isScanning,
    scanProgress,
    scanPredefinedFolders,
    importMediaFiles,
    searchQuery,
    setSearchQuery,
    createAlbum,
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
  } = useGallery();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [showAddAlbumDialog, setShowAddAlbumDialog] = useState<boolean>(false);
  const [newAlbumName, setNewAlbumName] = useState<string>('');

  // Calculate live tab visual counter badges
  const activePhotosCount = media.filter((m) => !m.isDeleted && m.type === 'image').length;
  const activeVideosCount = media.filter((m) => !m.isDeleted && m.type === 'video').length;
  const favoritesCount = media.filter((m) => !m.isDeleted && m.isFavorite).length;
  const trashCount = media.filter((m) => m.isDeleted).length;

  const tabs = [
    { id: 'photos', label: 'Photos', icon: <ImageIcon size={18} />, badge: activePhotosCount },
    { id: 'videos', label: 'Videos', icon: <Film size={18} />, badge: activeVideosCount },
    { id: 'albums', label: 'Albums', icon: <FolderHeart size={18} />, badge: albums.length },
    { id: 'favorites', label: 'Favorites', icon: <Heart size={18} />, badge: favoritesCount },
    { id: 'recycle', label: 'Trash Bin', icon: <Trash2 size={18} />, badge: trashCount },
    { id: 'settings', label: 'Settings', icon: <Settings size={18} /> },
  ];

  const handleTabClick = (tabId: string) => {
    setHashRoute(tabId);
    setIsMobileMenuOpen(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      importMediaFiles(files);
    }
  };

  const handleCreateAlbumSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAlbumName.trim()) return;
    const albumId = await createAlbum(newAlbumName.trim());
    setNewAlbumName('');
    setShowAddAlbumDialog(false);
    setHashRoute('albums', albumId); // Go direct into the newly created album detail
  };

  return (
    <div className="min-h-screen bg-[var(--background-color)] flex flex-col md:flex-row relative font-sans text-[var(--color-on-surface)]">
      
      {/* 🖥️ LEFT DESKTOP SIDEBAR RAIL */}
      <aside className="w-65 hidden md:flex flex-col border-r border-gray-500/10 bg-[var(--color-surface)] bg-opacity-80 backdrop-blur-3xl p-6 shrink-0 select-none h-screen sticky top-0 text-[var(--color-on-surface)] transition-all">
        
        {/* Banner header title */}
        <div className="mb-8">
          <AuraLogoLockup size={38} />
        </div>

        {/* Directory Scanners / Upload trigger actions */}
        <div className="flex flex-col gap-2.5 mb-8">
          <button
            onClick={scanPredefinedFolders}
            disabled={isScanning}
            className="w-full h-11 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-semibold text-xs flex items-center justify-center gap-2.5 shadow-md shadow-blue-500/10 active:scale-95 disabled:opacity-50 transition-all cursor-pointer"
          >
            <Scan size={14} className="animate-pulse" />
            {isScanning ? 'Scanning...' : 'Scan Directory'}
          </button>

          <label className="w-full h-11 border border-dashed border-gray-500/20 hover:border-blue-500/40 hover:text-blue-500 text-gray-400 dark:text-gray-500 hover:bg-blue-500/5 rounded-xl font-semibold text-xs flex items-center justify-center gap-2.5 active:scale-98 transition-all cursor-pointer">
            <UploadCloud size={14} />
            <span>Import Local Files</span>
            <input
              type="file"
              multiple
              accept="image/*,video/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>

        {/* Menu Tab item hooks */}
        <nav className="flex-1 flex flex-col gap-1.5 overflow-y-auto scrollbar-none">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className={`w-full h-11 px-3.5 rounded-xl text-left text-xs font-semibold flex items-center justify-between transition-all active:scale-98 ${
                  isActive
                    ? 'bg-blue-600/10 text-blue-500 shadow-sm border-l-2 border-blue-500'
                    : 'hover:bg-black/[0.02] dark:hover:bg-white/[0.02] text-gray-400 dark:text-gray-400 hover:text-[var(--color-on-surface)]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={isActive ? 'text-blue-500' : 'text-gray-400 dark:text-gray-400'}>{tab.icon}</span>
                  <span>{tab.label}</span>
                </div>
                {tab.badge !== undefined && (
                  <span className={`text-[9px] px-2 py-0.5 rounded-md font-bold font-mono tracking-wide ${isActive ? 'bg-blue-500 text-white' : 'bg-black/5 dark:bg-white/5 text-gray-400'}`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Create Virtual Album micro-form anchor trigger */}
        <button
          onClick={() => setShowAddAlbumDialog(true)}
          className="mt-6 p-3 rounded-xl border border-dashed border-gray-500/20 text-gray-400 hover:text-blue-500 hover:border-blue-500 hover:bg-blue-500/5 flex items-center justify-center gap-2 text-xs font-bold transition-all active:scale-95 cursor-pointer"
        >
          <Plus size={14} />
          Create Album
        </button>
      </aside>

      {/* 📱 PORTABLE HANDHELD SCREEN LAYOUT (TOP BANNER APP-CHROME & BOTTOM NAVIGATORS) */}
      <div className="flex-1 flex flex-col min-w-0 pb-16 md:pb-0">
        
        {/* Top Header App-Chrome Panel for Mobile screens */}
        <header className="md:hidden w-full flex items-center justify-between px-5 h-16 border-b border-gray-500/10 bg-[var(--color-surface)] bg-opacity-95 backdrop-blur-xl sticky top-0 z-30 select-none text-[var(--color-on-surface)]">
          <AuraLogoLockup size={28} />

          <div className="flex items-center gap-2.5">
            {/* Folder scanner trigger for mobile */}
            <button
              onClick={scanPredefinedFolders}
              disabled={isScanning}
              className="w-9 h-9 rounded-xl border border-gray-500/10 flex items-center justify-center text-[var(--color-on-surface)] hover:bg-neutral-100 dark:hover:bg-white/5 active:scale-90 transition disabled:opacity-50"
              title="Import folder"
            >
              <Scan size={14} />
            </button>
            <label className="w-9 h-9 rounded-xl border border-gray-500/10 flex items-center justify-center text-[var(--color-on-surface)] hover:bg-neutral-100 dark:hover:bg-white/5 active:scale-90 transition cursor-pointer">
              <UploadCloud size={14} />
              <input
                type="file"
                multiple
                accept="image/*,video/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
            <button
              onClick={() => setShowAddAlbumDialog(true)}
              className="w-9 h-9 rounded-xl border border-gray-500/10 flex items-center justify-center text-blue-500 active:scale-90 transition hover:bg-blue-500/5"
              title="Create new album"
            >
              <Plus size={14} />
            </button>
          </div>
        </header>

        {/* Global Progress indexer loading bar */}
        {isScanning && scanProgress && (
          <div className="sticky top-16 md:top-0 z-20 w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-3 text-center text-xs font-bold shadow-lg flex items-center justify-center gap-2">
            <RefreshCw size={14} className="animate-spin" />
            <span>Scanning local directory assets: {scanProgress.current} / {scanProgress.total}</span>
          </div>
        )}

        {/* SEARCH & PREMIUM FILTER BAR (Visible on Photos, Videos, Albums tabs) */}
        {['photos', 'videos', 'albums', 'favorites'].includes(activeTab) && (
          <div className="px-5 pt-5 md:px-8 md:pt-8 select-none max-w-2xl">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  placeholder="Search local vault items by name or location..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-11 pl-11 pr-16 rounded-xl bg-[var(--color-surface)] border border-gray-500/10 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 tracking-wide text-[var(--color-on-surface)] shadow-sm hover:border-gray-500/20 transition-all placeholder-gray-400 dark:placeholder-gray-500"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400 hover:text-[var(--color-on-surface)] transition"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Sorting tools */}
              <div className="flex items-center gap-2">
                <div className="flex items-center rounded-xl bg-[var(--color-surface)] border border-gray-500/10 p-1 shadow-sm h-11">
                  {(['date', 'name', 'size', 'type'] as const).map((opt) => {
                    const sortNames: Record<'date' | 'name' | 'size' | 'type', string> = {
                      date: 'Recent First',
                      name: 'Name',
                      size: 'File Size',
                      type: 'File Type'
                    };
                    return (
                      <button
                        key={opt}
                        onClick={() => setSortBy(opt)}
                        className={`px-3.5 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                          sortBy === opt
                            ? 'bg-blue-600 text-white shadow-sm scale-102 font-extrabold'
                            : 'text-gray-400 hover:text-gray-200 hover:bg-gray-500/5'
                        }`}
                      >
                        {sortNames[opt]}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                  title={sortOrder === 'desc' ? 'Sorted Descending' : 'Sorted Ascending'}
                  className="w-11 h-11 rounded-xl bg-[var(--color-surface)] border border-gray-500/10 flex items-center justify-center hover:border-gray-500/20 text-[var(--color-on-surface)] transition shadow-sm cursor-pointer"
                >
                  {sortOrder === 'desc' ? (
                    <ArrowDownNarrowWide size={16} className="text-blue-500" />
                  ) : (
                    <ArrowUpNarrowWide size={16} className="text-blue-500" />
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MAIN VIEW CONTENT AREA CONTAINER */}
        <main className="flex-1 p-5 md:p-8 overflow-y-auto w-full max-w-7xl mx-auto focus:outline-none">
          {children}
        </main>

        {/* 📱 MOBILE BOTTOM GLASS NAVIGATION CONTROLLERS ROW */}
        <nav className="md:hidden fixed bottom-3 inset-x-3 h-15 z-30 bg-black/85 dark:bg-[#0a0f1d]/90 backdrop-blur-xl border border-white/5 rounded-2xl flex items-center justify-around px-2 text-white shadow-2xl">
          {tabs.slice(0, 5).map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className={`flex flex-col items-center gap-0.5 px-3 py-1.5 relative border border-transparent transition active:scale-90 ${
                  isActive ? 'text-blue-400 font-bold' : 'text-gray-400'
                }`}
              >
                {tab.icon}
                <span className="text-[9px] tracking-tight font-medium">{tab.label.split(' ')[0]}</span>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 rounded-full bg-blue-500 border border-black/10 text-white font-mono font-bold flex items-center justify-center text-[8px] px-1">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
          {/* Settings icon added as the 6th option for mobile bottom selectors */}
          <button
            onClick={() => handleTabClick('settings')}
            className={`flex flex-col items-center gap-0.5 px-3 py-1.5 border border-transparent transition active:scale-90 ${
              activeTab === 'settings' ? 'text-blue-400 font-bold' : 'text-gray-400'
            }`}
          >
            <Settings size={18} />
            <span className="text-[9px] tracking-tight font-medium">Settings</span>
          </button>
        </nav>
      </div>

      {/* MODAL SHEET DIALOG: NEW ALBUM CREATION */}
      {showAddAlbumDialog && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-[var(--color-surface)] border border-gray-500/10 p-6 text-[var(--color-on-surface)] shadow-2xl animate-scale-in">
            <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
              <Folder size={18} className="text-blue-500" />
              Create Virtual Album
            </h3>
            <form onSubmit={handleCreateAlbumSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-[9px] text-gray-400 uppercase tracking-widest font-semibold block mb-1.5">
                  Album Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vacation Highlights"
                  value={newAlbumName}
                  onChange={(e) => setNewAlbumName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-black/5 dark:bg-white/5 border border-gray-500/10 text-xs text-[var(--color-on-surface)] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-semibold"
                  maxLength={36}
                />
              </div>
              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddAlbumDialog(false);
                    setNewAlbumName('');
                  }}
                  className="px-4 py-2 text-xs font-semibold text-gray-400 hover:text-[var(--color-on-surface)] transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold active:scale-95 transition shadow-md shadow-blue-500/10"
                >
                  Create Now
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
