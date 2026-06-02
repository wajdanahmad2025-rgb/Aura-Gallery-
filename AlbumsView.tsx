import React, { useState } from 'react';
import { useGallery } from './GalleryContext';
import { MediaGrid } from './MediaGrid';
import { VaultHeader } from './VaultHeader';
import { Folder, Trash2, ArrowLeft, Image as ImageIcon, Calendar } from 'lucide-react';
import { Album } from '../types';

export const AlbumsView: React.FC = () => {
  const {
    media,
    albums,
    activeAlbumId,
    setActiveAlbumId,
    deleteAlbum,
    searchQuery,
  } = useGallery();

  const handleBackToAlbums = () => {
    // shift url hash route back
    window.location.hash = 'albums';
    setActiveAlbumId(null);
  };

  // Delete virtual album references
  const handleDeleteAlbumClick = (e: React.MouseEvent, album: Album) => {
    e.stopPropagation();
    if (confirm(`Remove the album "${album.name}"? This only deletes reference folders, original photos will NOT be harmed.`)) {
      deleteAlbum(album.id);
    }
  };

  // Render drill-down nested detail subgrid
  if (activeAlbumId) {
    const targetAlbum = albums.find((a) => a.id === activeAlbumId);
    if (!targetAlbum) {
      return (
        <div className="py-12 text-center text-[var(--color-on-surface)] select-none animate-fade-in">
          <p className="text-sm font-bold">Album folder not found</p>
          <button
            onClick={handleBackToAlbums}
            className="mt-4 px-4 py-2 bg-blue-600 rounded-xl text-white font-bold text-xs"
          >
            Go Back
          </button>
        </div>
      );
    }

    // Filter items belonging to this album
    const albumItems = media.filter((m) => !m.isDeleted && m.albumId === activeAlbumId);
    const filteredItems = albumItems.filter((m) =>
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.location && m.location.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const formatDate = (timestamp: number) => {
      return new Date(timestamp).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    };

    const detailActions = (
      <div className="flex items-center gap-3 text-xs font-semibold text-gray-500 dark:text-gray-400">
        <div className="flex items-center gap-1.5 font-mono bg-black/[0.03] dark:bg-white/[0.03] border border-gray-500/10 px-2.5 py-1 rounded-lg">
          <ImageIcon size={12} className="text-gray-400" />
          <span>{albumItems.length} assets</span>
        </div>
        <div className="flex items-center gap-1.5 font-mono bg-black/[0.03] dark:bg-white/[0.03] border border-gray-500/10 px-2.5 py-1 rounded-lg">
          <Calendar size={12} className="text-gray-400" />
          <span>{formatDate(targetAlbum.createdTime)}</span>
        </div>
        <button
          onClick={(e) => handleDeleteAlbumClick(e, targetAlbum)}
          className="px-3 py-1.5 rounded-xl border border-red-500/20 text-red-400 hover:bg-red-500/10 active:scale-95 transition text-xs font-bold"
          title="Delete folder container"
        >
          Delete Folder
        </button>
      </div>
    );

    const backButton = (
      <button
        onClick={handleBackToAlbums}
        className="w-10 h-10 rounded-full border border-gray-500/10 flex items-center justify-center bg-[var(--color-surface)] hover:bg-black/[0.03] dark:hover:bg-white/[0.03] active:scale-95 transition shadow-sm"
        title="Back to albums"
      >
        <ArrowLeft size={16} />
      </button>
    );

    return (
      <div className="flex flex-col gap-6 select-none animate-fade-in text-[var(--color-on-surface)]">
        <VaultHeader
          title={targetAlbum.name}
          subtitle="Virtual Album Folder content curation"
          variant="albums"
          backButton={backButton}
          actions={detailActions}
        />

        {/* Media grid of this album */}
        <MediaGrid items={filteredItems} />
      </div>
    );
  }

  // Render main Albums grid view dashboard
  const filteredAlbums = albums.filter((a) =>
    a.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6 select-none animate-fade-in text-[var(--color-on-surface)]">
      
      <VaultHeader
        title="Virtual Albums"
        subtitle="Group and categorize your local files into custom virtual folders"
        variant="albums"
        count={albums.length}
        countLabel="folders"
      />

      {filteredAlbums.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-24 px-4 text-center">
          <Folder size={48} className="text-gray-400 mb-3.5 rotate-6" />
          <h3 className="text-sm font-bold">No Custom Albums</h3>
          <p className="text-xs text-gray-400 max-w-xs mt-1.5 leading-relaxed">
            Tap "Create Album" on the sidebar or the plus button in the mobile navbar to group your layouts!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 md:gap-6">
          {filteredAlbums.map((album) => {
            const albumMedia = media.filter((m) => !m.isDeleted && m.albumId === album.id);
            const coverMedia = albumMedia.find((m) => m.id === album.coverMediaId) || albumMedia[0];

            return (
              <div
                key={album.id}
                onClick={() => {
                  window.location.hash = `albums/${album.id}`;
                }}
                className="group relative rounded-2xl overflow-hidden bg-[var(--color-surface)] border border-gray-500/10 shadow-sm hover:shadow-xl hover:scale-[1.01] active:scale-98 transition duration-300 aspect-[4/5] flex flex-col cursor-pointer"
              >
                {/* Album cover images thumbnail box */}
                <div className="flex-1 relative overflow-hidden bg-black/10">
                  {coverMedia ? (
                    <img
                      src={coverMedia.url || undefined}
                      alt={album.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 bg-black/5 dark:bg-white/5">
                      <Folder size={40} strokeWidth={1} className="text-gray-400 dark:text-gray-500" />
                    </div>
                  )}
                  {/* Total indicator badge */}
                  <div className="absolute top-3 right-3 bg-black/50 backdrop-blur-md px-2.5 py-1 rounded-lg text-[9px] font-bold text-white uppercase border border-white/5 font-mono">
                    {albumMedia.length} files
                  </div>
                </div>

                {/* Glassmorphic album details row footer bar */}
                <div className="p-4 border-t border-gray-500/10 bg-[var(--color-surface)] flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold truncate text-[var(--color-on-surface)]" title={album.name}>
                      {album.name}
                    </p>
                    <p className="text-[9px] text-gray-400 font-mono mt-0.5 lowercase tracking-normal">
                      virtual box
                    </p>
                  </div>

                  <button
                    onClick={(e) => handleDeleteAlbumClick(e, album)}
                    className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg shrink-0 transition"
                    title="Delete reference album"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
