import React from 'react';
import { useGallery } from './GalleryContext';
import { VaultHeader } from './VaultHeader';
import { Sun, Moon, Eye, Smartphone, Grid, Video, RefreshCw, Trash2, ShieldAlert } from 'lucide-react';
import { ThemeType } from '../types';

export const SettingsPanel: React.FC = () => {
  const { settings, updateSettings, refreshMediaList } = useGallery();

  const handleThemeChange = async (theme: ThemeType) => {
    await updateSettings({ theme });
  };

  const handleColumnChange = async (cols: number) => {
    await updateSettings({ gridColumns: cols });
  };

  const toggleAutoplay = async () => {
    await updateSettings({ videoAutoplay: !settings.videoAutoplay });
  };

  const toggleMuted = async () => {
    await updateSettings({ videoMuted: !settings.videoMuted });
  };

  const handleResetDatabase = async () => {
    if (confirm('CRITICAL WARN: This will wipe all files & folders loaded on Aura Gallery. Are you sure?')) {
      const db = indexedDB.deleteDatabase('AuraGalleryDB');
      db.onsuccess = () => {
        window.location.reload();
      };
      db.onerror = () => {
        alert('Could not fully delete DB. Re-try or reload');
      };
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto py-5 px-4 flex flex-col gap-6 animate-fade-in text-[var(--color-on-surface)] select-none">
      
      <VaultHeader
        title="Gallery Settings"
        subtitle="Configure your local Progressive Web App style parameters"
        variant="settings"
      />

      {/* Group: Visual styling theme */}
      <section className="p-5 rounded-2xl bg-[var(--color-surface)] border border-white/[0.04] shadow-md flex flex-col gap-4">
        <div className="flex items-center gap-2.5 border-b border-gray-500/10 pb-3">
          <Smartphone size={18} className="text-blue-500" />
          <h2 className="text-sm font-semibold font-sans">Aesthetic Theme</h2>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {(['light', 'dark', 'amoled'] as ThemeType[]).map((t) => (
            <button
              key={t}
              onClick={() => handleThemeChange(t)}
              className={`flex flex-col items-center gap-2 p-3.5 rounded-xl border transition-all text-xs font-semibold capitalize active:scale-95 ${
                settings.theme === t
                  ? 'bg-blue-600/10 text-blue-500 border-blue-500'
                  : 'bg-black/5 hover:bg-black/10 border-transparent text-gray-500'
              }`}
            >
              {t === 'light' && <Sun size={20} />}
              {t === 'dark' && <Moon size={20} />}
              {t === 'amoled' && <Eye size={20} className="text-purple-400" />}
              {t}
            </button>
          ))}
        </div>
      </section>

      {/* Group: Grid spacing */}
      <section className="p-5 rounded-2xl bg-[var(--color-surface)] border border-white/[0.04] shadow-md flex flex-col gap-4">
        <div className="flex items-center gap-2.5 border-b border-gray-500/10 pb-3">
          <Grid size={18} className="text-emerald-500" />
          <h2 className="text-sm font-semibold font-sans">Default Layout Columns</h2>
        </div>

        <div className="flex items-center justify-between gap-5">
          <p className="text-xs text-gray-500 max-w-sm">
            Control the column count density for responsive thumbnail rendering grids.
          </p>
          <div className="flex items-center gap-1.5 bg-black/5 p-1 rounded-xl">
            {[2, 3, 4, 5, 6].map((cols) => (
              <button
                key={cols}
                onClick={() => handleColumnChange(cols)}
                className={`w-9 h-9 rounded-lg text-xs font-bold transition-all active:scale-90 ${
                  settings.gridColumns === cols
                    ? 'bg-blue-500 text-white shadow-md'
                    : 'text-gray-400 hover:text-[var(--color-on-surface)]'
                }`}
              >
                {cols}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Group: Video preferences */}
      <section className="p-5 rounded-2xl bg-[var(--color-surface)] border border-white/[0.04] shadow-md flex flex-col gap-4">
        <div className="flex items-center gap-2.5 border-b border-gray-500/10 pb-3">
          <Video size={18} className="text-teal-500" />
          <h2 className="text-sm font-semibold font-sans">Video Feed Control</h2>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold">Autoplay on Mount</p>
              <p className="text-[11px] text-gray-500 mt-0.5">Start video clips immediately inside the Fullscreen Viewer.</p>
            </div>
            <button
              onClick={toggleAutoplay}
              className={`w-12 h-6.5 rounded-full transition-colors relative ${settings.videoAutoplay ? 'bg-blue-500' : 'bg-gray-300 dark:bg-zinc-700'}`}
            >
              <div
                className={`w-5.5 h-5.5 rounded-full bg-white absolute top-0.5 shadow transition-transform ${
                  settings.videoAutoplay ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between border-t border-gray-500/5 pt-4">
            <div>
              <p className="text-xs font-semibold">Mute Audio Initially</p>
              <p className="text-[11px] text-gray-500 mt-0.5">Keep video clips muted upon click; toggle volume buttons to hear sound.</p>
            </div>
            <button
              onClick={toggleMuted}
              className={`w-12 h-6.5 rounded-full transition-colors relative ${settings.videoMuted ? 'bg-blue-500' : 'bg-gray-300 dark:bg-zinc-700'}`}
            >
              <div
                className={`w-5.5 h-5.5 rounded-full bg-white absolute top-0.5 shadow transition-transform ${
                  settings.videoMuted ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* Group: Critical / Repair utility */}
      <section className="p-5 rounded-2xl bg-red-600/5 border border-red-500/10 shadow-md flex flex-col gap-4">
        <div className="flex items-center gap-2.5 border-b border-red-500/10 pb-3 text-red-500">
          <ShieldAlert size={18} />
          <h2 className="text-sm font-semibold font-sans">Aura System Recovery</h2>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-red-400">Wipe Database Sandboxes</p>
            <p className="text-[11px] text-gray-400 mt-0.5">Deletes all IndexedDB records and resets Aura Gallery back to seed state.</p>
          </div>
          <button
            onClick={handleResetDatabase}
            className="px-4 py-2.5 rounded-xl bg-red-600 text-white font-bold text-xs hover:bg-red-500 active:scale-95 transition flex items-center gap-2 shadow-lg"
          >
            <Trash2 size={14} />
            Wipe DB Sandbox
          </button>
        </div>
      </section>

      {/* Attribution stamp of TikTok Ahmad Yzi  */}
      <div className="mt-4 text-center">
        <p className="text-[10px] font-mono text-gray-400">
          Aura Gallery Production Release · Developer TikTok Ahmad Yzi · 2026
        </p>
      </div>

    </div>
  );
};
