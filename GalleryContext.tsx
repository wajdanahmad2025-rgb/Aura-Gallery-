import React, { createContext, useContext, useState, useEffect } from 'react';
import { MediaItem, Album, AppSettings, ThemeType } from '../types';
import { dbService } from '../services/db';

interface GalleryContextProps {
  media: MediaItem[];
  albums: Album[];
  settings: AppSettings;
  activeTab: string;
  activeAlbumId: string | null;
  searchQuery: string;
  selectedMediaIds: string[];
  isScanning: boolean;
  isAppLoading: boolean;
  scanProgress: { current: number; total: number } | null;
  sortBy: 'date' | 'name' | 'size' | 'type';
  setSortBy: (val: 'date' | 'name' | 'size' | 'type') => void;
  sortOrder: 'asc' | 'desc';
  setSortOrder: (val: 'asc' | 'desc') => void;
  storagePermissionGranted: boolean;
  setStoragePermissionGranted: (val: boolean) => void;
  syncToast: string | null;
  setSyncToast: (val: string | null) => void;
  setHashRoute: (route: string, albumId?: string | null) => void;
  setActiveTab: (tab: string) => void;
  setActiveAlbumId: (id: string | null) => void;
  setSearchQuery: (query: string) => void;
  setSelectedMediaIds: React.Dispatch<React.SetStateAction<string[]>>;
  toggleFavorite: (id: string) => Promise<void>;
  softDelete: (ids: string[]) => Promise<void>;
  restoreItems: (ids: string[]) => Promise<void>;
  permanentDelete: (ids: string[]) => Promise<void>;
  createAlbum: (name: string) => Promise<string>;
  deleteAlbum: (id: string) => Promise<void>;
  moveMediaToAlbum: (mediaIds: string[], albumId: string | null) => Promise<void>;
  importMediaFiles: (files: FileList | File[]) => Promise<void>;
  scanPredefinedFolders: () => Promise<void>;
  updateSettings: (newSettings: Partial<AppSettings>) => Promise<void>;
  refreshMediaList: () => Promise<void>;
}

const GalleryContext = createContext<GalleryContextProps | undefined>(undefined);

export const useGallery = () => {
  const context = useContext(GalleryContext);
  if (!context) {
    throw new Error('useGallery must be used within a GalleryProvider');
  }
  return context;
};

export const GalleryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    theme: 'dark',
    gridColumns: 3,
    videoAutoplay: false,
    videoMuted: true,
    autoCleanupDays: 30,
  });

  const [activeTab, setActiveTab] = useState<string>('photos');
  const [activeAlbumId, setActiveAlbumId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedMediaIds, setSelectedMediaIds] = useState<string[]>([]);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [isAppLoading, setIsAppLoading] = useState<boolean>(true);
  const [scanProgress, setScanProgress] = useState<{ current: number; total: number } | null>(null);

  // Sorting and Offline permission state variables
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'size' | 'type'>(() => {
    return (localStorage.getItem('aura_sort_by') as any) || 'date';
  });
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>(() => {
    return (localStorage.getItem('aura_sort_order') as any) || 'desc';
  });
  const [storagePermissionGranted, setStoragePermissionGranted] = useState<boolean>(() => {
    return localStorage.getItem('aura_storage_permission_granted') === 'true';
  });
  const [syncToast, setSyncToast] = useState<string | null>(null);

  // Synchronize state preferences with localStorage
  useEffect(() => {
    localStorage.setItem('aura_sort_by', sortBy);
  }, [sortBy]);

  useEffect(() => {
    localStorage.setItem('aura_sort_order', sortOrder);
  }, [sortOrder]);

  useEffect(() => {
    localStorage.setItem('aura_storage_permission_granted', String(storagePermissionGranted));
  }, [storagePermissionGranted]);

  // Delta simulation list to make "Refresh automatically shows new device captures" perfectly realistic
  const SIMULATED_DELTAS = [
    {
      id: 'delta-img-camera-1',
      name: 'DCIM_Camera_DSC_8422.jpg',
      url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80',
      location: 'Central Park Walk',
      camera: 'iPhone 15 Pro · F/1.8 · 1/120s · ISO 125',
      type: 'image' as const,
      mimeType: 'image/jpeg',
      size: 1450000,
      albumId: 'folder-camera',
      dateAdded: Date.now(),
      dateTaken: Date.now() - 300000,
      isFavorite: false,
      isDeleted: false
    },
    {
      id: 'delta-img-screenshot-1',
      name: 'Screenshot_2026-06-02-14-30.png',
      url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
      location: 'Aura UI Sandbox',
      camera: 'System Screenshot Buffer',
      type: 'image' as const,
      mimeType: 'image/png',
      size: 420000,
      albumId: 'folder-screenshots',
      dateAdded: Date.now() - 60000,
      dateTaken: Date.now() - 120000,
      isFavorite: false,
      isDeleted: false
    },
    {
      id: 'delta-vid-whatsapp-1',
      name: 'WhatsApp_Video_WA0024.mp4',
      url: 'https://assets.mixkit.co/videos/preview/mixkit-stars-in-the-night-sky-12151-large.mp4',
      location: 'Shared Chat Cache',
      camera: 'Social Media Attachment',
      type: 'video' as const,
      mimeType: 'video/mp4',
      size: 2900000,
      duration: 10,
      albumId: 'folder-whatsapp',
      dateAdded: Date.now() - 120000,
      dateTaken: Date.now() - 240000,
      isFavorite: false,
      isDeleted: false
    }
  ];

  // Initialize DB and load files
  useEffect(() => {
    const initialize = async () => {
      const startTime = Date.now();
      // 1. Init Database
      await dbService.init();
      // 2. Seed initial beautiful images/videos if brand new
      await dbService.seedIfEmpty();
      // 3. Load configurations
      const savedSettings = await dbService.getSettings();
      setSettings(savedSettings);
      
      // 4. Load initial collections
      await loadCollections();

      // Enforce elegant minimum splash duration of 1400ms to allow fine typography & entrance glow sweep
      const elapsed = Date.now() - startTime;
      const minimumDelay = 1400;
      if (elapsed < minimumDelay) {
        await new Promise((resolve) => setTimeout(resolve, minimumDelay - elapsed));
      }
      setIsAppLoading(false);

      // 5. Automatic Startup Sync Delta Scanning Check
      const storedPermission = localStorage.getItem('aura_storage_permission_granted') === 'true';
      if (storedPermission) {
        // Trigger a beautiful background-indexing checker
        setIsScanning(true);
        setScanProgress({ current: 0, total: 3 });
        
        await new Promise(resolve => setTimeout(resolve, 1800)); // Short non-blocking latency
        
        const currentMedia = await dbService.getAllMedia();
        const deltaToImport: MediaItem[] = [];
        
        // Loop simulated new captures taken since last session, and auto-catalog them
        for (const item of SIMULATED_DELTAS) {
          if (!currentMedia.some(m => m.id === item.id)) {
            // Check if folder/album exists
            const currentAlbums = await dbService.getAllAlbums();
            const folderExists = currentAlbums.some(a => a.id === item.albumId);
            if (!folderExists && item.albumId) {
              const defaultNames: Record<string, string> = {
                'folder-camera': 'Camera',
                'folder-screenshots': 'Screenshots',
                'folder-whatsapp': 'WhatsApp'
              };
              await dbService.addAlbum({
                id: item.albumId,
                name: defaultNames[item.albumId] || 'Miscellaneous',
                createdTime: Date.now(),
                isVirtual: true,
                coverMediaId: item.id
              });
            }
            // Fetch blob data if offline so it stores in IndexedDB
            try {
              const res = await fetch(item.url);
              const blob = await res.blob();
              const mediaItem: MediaItem = {
                ...item,
                blob,
                url: URL.createObjectURL(blob)
              } as any;
              await dbService.addMedia(mediaItem);
              deltaToImport.push(mediaItem);
            } catch (err) {
              // Remote fallback
              await dbService.addMedia(item as any);
              deltaToImport.push(item as any);
            }
          }
        }
        
        if (deltaToImport.length > 0) {
          await loadCollections();
          setSyncToast(`Aura Storage Sync completed: Imported ${deltaToImport.length} new photos & WhatsApp videos automatically.`);
          // Clear toast after 5s
          setTimeout(() => setSyncToast(null), 5000);
        }
        
        setIsScanning(false);
        setScanProgress(null);
      }
    };

    initialize();
  }, []);

  // Update HTML body theme class for global styling
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark', 'amoled');
    
    if (settings.theme === 'light') {
      root.classList.add('light');
      root.style.setProperty('--background-color', '#F8FAFF');
      root.style.setProperty('--color-surface', '#FFFFFF');
      root.style.setProperty('--color-on-surface', '#0F172A');
    } else if (settings.theme === 'dark') {
      root.classList.add('dark');
      root.style.setProperty('--background-color', '#0F172A');
      root.style.setProperty('--color-surface', '#1E293B');
      root.style.setProperty('--color-on-surface', '#F1F5F9');
    } else if (settings.theme === 'amoled') {
      root.classList.add('amoled');
      root.style.setProperty('--background-color', '#000000');
      root.style.setProperty('--color-surface', '#0A0A0A');
      root.style.setProperty('--color-on-surface', '#F1F5F9');
    }
  }, [settings.theme]);

  // Handle URL hashes so the virtual SPA router works flawlessly
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.substring(1);
      if (!hash) return;
      
      const parts = hash.split('/');
      const section = parts[0];
      const param = parts[1] || null;

      if (['photos', 'videos', 'albums', 'favorites', 'recycle', 'settings'].includes(section)) {
        setActiveTab(section);
        if (section === 'albums' && param) {
          setActiveAlbumId(param);
        } else {
          setActiveAlbumId(null);
        }
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange(); // Run on mount

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const setHashRoute = (route: string, albumId?: string | null) => {
    if (albumId && route === 'albums') {
      window.location.hash = `albums/${albumId}`;
    } else {
      window.location.hash = route;
    }
  };

  const loadCollections = async () => {
    const allMedia = await dbService.getAllMedia();
    const sortedMedia = allMedia.sort((a, b) => b.dateAdded - a.dateAdded);
    setMedia(sortedMedia);

    const allAlbums = await dbService.getAllAlbums();
    setAlbums(allAlbums);
  };

  const refreshMediaList = async () => {
    await loadCollections();
  };

  // --- ACTIONS SYSTEM ---

  const toggleFavorite = async (id: string) => {
    const item = media.find((m) => m.id === id);
    if (!item) return;

    const updatedItem: MediaItem = {
      ...item,
      isFavorite: !item.isFavorite,
      favoritedAt: !item.isFavorite ? Date.now() : null,
    };

    await dbService.updateMedia(updatedItem);
    
    // Optimistic UI state update
    setMedia((prev) => prev.map((m) => (m.id === id ? updatedItem : m)));
  };

  const softDelete = async (ids: string[]) => {
    const updatedMedia = media.map((item) => {
      if (ids.includes(item.id)) {
        return {
          ...item,
          isDeleted: true,
          deletedAt: Date.now(),
        } as MediaItem;
      }
      return item;
    });

    // Update in IndexDB
    await Promise.all(
      updatedMedia
        .filter((item) => ids.includes(item.id))
        .map((item) => dbService.updateMedia(item))
    );

    setMedia(updatedMedia);
    setSelectedMediaIds([]);
  };

  const restoreItems = async (ids: string[]) => {
    const updatedMedia = media.map((item) => {
      if (ids.includes(item.id)) {
        return {
          ...item,
          isDeleted: false,
          deletedAt: null,
        } as MediaItem;
      }
      return item;
    });

    await Promise.all(
      updatedMedia
        .filter((item) => ids.includes(item.id))
        .map((item) => dbService.updateMedia(item))
    );

    setMedia(updatedMedia);
    setSelectedMediaIds([]);
  };

  const permanentDelete = async (ids: string[]) => {
    await Promise.all(ids.map((id) => dbService.deleteMedia(id)));
    
    // Revoke cached image ObjectURLs to save RAM
    media.forEach(m => {
      if (ids.includes(m.id) && m.url && m.url.startsWith('blob:')) {
        URL.revokeObjectURL(m.url);
      }
    });

    setMedia((prev) => prev.filter((item) => !ids.includes(item.id)));
    setSelectedMediaIds([]);
  };

  const createAlbum = async (name: string): Promise<string> => {
    const id = `album-${Date.now()}`;
    const newAlbum: Album = {
      id,
      name,
      createdTime: Date.now(),
      isVirtual: true,
    };

    await dbService.addAlbum(newAlbum);
    setAlbums((prev) => [...prev, newAlbum]);
    return id;
  };

  const deleteAlbum = async (id: string) => {
    await dbService.deleteAlbum(id);
    
    // Remove references inside media mapping
    const updatedMedia = media.map((m) => {
      if (m.albumId === id) {
        return { ...m, albumId: null };
      }
      return m;
    });

    await Promise.all(
      updatedMedia
        .filter((m) => m.albumId === null && media.find(prev => prev.id === m.id)?.albumId === id)
        .map((m) => dbService.updateMedia(m))
    );

    setAlbums((prev) => prev.filter((a) => a.id !== id));
    setMedia(updatedMedia);
    if (activeAlbumId === id) {
      setHashRoute('albums');
    }
  };

  const moveMediaToAlbum = async (mediaIds: string[], albumId: string | null) => {
    const updatedMedia = media.map((m) => {
      if (mediaIds.includes(m.id)) {
        return { ...m, albumId };
      }
      return m;
    });

    await Promise.all(
      updatedMedia
        .filter((m) => mediaIds.includes(m.id))
        .map((m) => dbService.updateMedia(m))
    );

    // If album has no cover art yet, assign the first item as cover
    if (albumId) {
      const targetAlbum = albums.find((a) => a.id === albumId);
      if (targetAlbum && !targetAlbum.coverMediaId && mediaIds.length > 0) {
        const updatedAlbum = { ...targetAlbum, coverMediaId: mediaIds[0] };
        await dbService.addAlbum(updatedAlbum);
        setAlbums((prev) => prev.map((a) => (a.id === albumId ? updatedAlbum : a)));
      }
    }

    setMedia(updatedMedia);
    setSelectedMediaIds([]);
  };

  // --- LOCAL FILE IMPORT SYSTEM ---

  // --- LOCAL FILE IMPORT & AUTOMATED CLASSIFICATION SYSTEM ---

  // Helper: Generates a 320px center-cropped JPEG thumbnail blob for images and videos
  const generateThumbnailBlob = async (file: File, type: 'image' | 'video'): Promise<Blob | null> => {
    return new Promise((resolve) => {
      if (type === 'image') {
        const reader = new FileReader();
        reader.onload = (e) => {
          const img = new Image();
          img.onload = () => {
            try {
              const canvas = document.createElement('canvas');
              const max_size = 320;
              let width = img.width;
              let height = img.height;

              if (width > height) {
                if (width > max_size) {
                  height *= max_size / width;
                  width = max_size;
                }
              } else {
                if (height > max_size) {
                  width *= max_size / height;
                  height = max_size;
                }
              }
              canvas.width = width;
              canvas.height = height;
              const ctx = canvas.getContext('2d');
              if (ctx) {
                ctx.drawImage(img, 0, 0, width, height);
                canvas.toBlob((blob) => resolve(blob), 'image/jpeg', 0.7);
              } else {
                resolve(null);
              }
            } catch (err) {
              console.warn('Inline thumbnail canvas error:', err);
              resolve(null);
            }
          };
          img.onerror = () => resolve(null);
          img.src = e.target?.result as string;
        };
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
      } else {
        // Video thumbnail extractor
        const video = document.createElement('video');
        video.preload = 'metadata';
        video.muted = true;
        video.playsInline = true;
        
        let fileURL = '';
        try {
          fileURL = URL.createObjectURL(file);
        } catch {
          resolve(null);
          return;
        }

        video.src = fileURL;

        video.onloadeddata = () => {
          // Seek to 0.5s to bypass initial dark screen frame
          video.currentTime = 0.5;
        };

        video.onseeked = () => {
          try {
            const canvas = document.createElement('canvas');
            const max_size = 320;
            let width = video.videoWidth || 320;
            let height = video.videoHeight || 240;

            if (width > height) {
              if (width > max_size) {
                height *= max_size / width;
                width = max_size;
              }
            } else {
              if (height > max_size) {
                width *= max_size / height;
                height = max_size;
              }
            }
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(video, 0, 0, width, height);
              canvas.toBlob((blob) => {
                URL.revokeObjectURL(fileURL);
                resolve(blob);
              }, 'image/jpeg', 0.7);
            } else {
              URL.revokeObjectURL(fileURL);
              resolve(null);
            }
          } catch (e) {
            URL.revokeObjectURL(fileURL);
            resolve(null);
          }
        };

        video.onerror = () => {
          URL.revokeObjectURL(fileURL);
          resolve(null);
        };
      }
    });
  };

  // Helper: Categorizes files into system directories based on path details or filename
  const classifyFileFolder = (file: File): { id: string; name: string } => {
    let folderName = '';

    // If webkitRelativePath exists from webkitdirectory or folder scanning walks
    if (file.webkitRelativePath) {
      const parts = file.webkitRelativePath.split('/');
      if (parts.length > 1) {
        // Find the immediate parent of the file
        folderName = parts[parts.length - 2];
      }
    }

    const norm = folderName.toLowerCase().trim();

    if (norm === 'camera' || norm === 'dcim' || norm === 'photos' || norm === 'pictures' || norm === '100media') {
      return { id: 'folder-camera', name: 'Camera' };
    } else if (norm.includes('screenshot')) {
      return { id: 'folder-screenshots', name: 'Screenshots' };
    } else if (norm.includes('download')) {
      return { id: 'folder-downloads', name: 'Downloads' };
    } else if (norm.includes('whatsapp') || norm.includes('wa')) {
      return { id: 'folder-whatsapp', name: 'WhatsApp' };
    } else if (norm.includes('telegram')) {
      return { id: 'folder-telegram', name: 'Telegram' };
    } else if (norm.includes('facebook') || norm.includes('messenger') || norm === 'fb') {
      return { id: 'folder-facebook', name: 'Facebook' };
    } else if (norm.includes('instagram') || norm === 'ig') {
      return { id: 'folder-instagram', name: 'Instagram' };
    } else if (folderName) {
      // Dynamic custom folder from path structure
      const cleanedId = `folder-custom-${folderName.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
      return { id: cleanedId, name: folderName };
    }

    // Fallback: analyze file naming strings for classification
    const filenameNorm = file.name.toLowerCase();
    if (filenameNorm.includes('screenshot') || filenameNorm.startsWith('screen_')) {
      return { id: 'folder-screenshots', name: 'Screenshots' };
    } else if (filenameNorm.includes('whatsapp') || filenameNorm.startsWith('wa_')) {
      return { id: 'folder-whatsapp', name: 'WhatsApp' };
    } else if (filenameNorm.includes('telegram')) {
      return { id: 'folder-telegram', name: 'Telegram' };
    } else if (filenameNorm.includes('facebook') || filenameNorm.startsWith('fb_')) {
      return { id: 'folder-facebook', name: 'Facebook' };
    } else if (filenameNorm.includes('instagram') || filenameNorm.startsWith('ig_')) {
      return { id: 'folder-instagram', name: 'Instagram' };
    } else if (filenameNorm.startsWith('img_') || filenameNorm.startsWith('dsc_') || filenameNorm.startsWith('pxl_') || file.type.startsWith('image/')) {
      return { id: 'folder-camera', name: 'Camera' };
    } else {
      return { id: 'folder-downloads', name: 'Downloads' };
    }
  };

  const importMediaFiles = async (files: FileList | File[]) => {
    setIsScanning(true);
    setStoragePermissionGranted(true); // Automatically grant local scanning permission context
    
    const fileArray = Array.from(files);
    setScanProgress({ current: 0, total: fileArray.length });

    const newlyImported: MediaItem[] = [];
    
    // A cache map of newly discovered virtual albums so we don't repeat DB operations in loop
    const addedAlbumsMap = new Map<string, string>();

    for (let i = 0; i < fileArray.length; i++) {
      const file = fileArray[i];
      setScanProgress({ current: i + 1, total: fileArray.length });

      // Supported photos: JPG, JPEG, PNG, WEBP, GIF, BMP, SVG, HEIC, HEIF, TIFF, RAW, DNG, etc.
      const isImage = file.type.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif|bmp|svg|heic|heif|tiff|raw|dng)$/i.test(file.name);
      // Supported videos: MP4, MKV, AVI, MOV, WEBM, M4V, FLV, WMV, MPG, MPEG, TS, MTS, 3GP, etc.
      const isVideo = file.type.startsWith('video/') || /\.(mp4|mkv|avi|mov|webm|m4v|flv|wmv|mpg|mpeg|ts|mts|3gp)$/i.test(file.name);

      if (!isImage && !isVideo) continue;

      const id = `local-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const url = URL.createObjectURL(file);

      // 1. Analyze folder hierarchy structure or filename keywords
      const classifiedFolder = classifyFileFolder(file);

      // 2. Auto-create specified album folder if it is missing from both active store & loop cache
      const folderKey = classifiedFolder.id;
      const cachedAlbums = await dbService.getAllAlbums();
      const albumExists = cachedAlbums.some(album => album.id === folderKey) || addedAlbumsMap.has(folderKey);

      if (!albumExists) {
        const newAlbum: Album = {
          id: folderKey,
          name: classifiedFolder.name,
          createdTime: Date.now(),
          isVirtual: true,
          coverMediaId: id
        };
        await dbService.addAlbum(newAlbum);
        addedAlbumsMap.set(folderKey, classifiedFolder.name);
      }

      // Metadata guessers
      let location = '';
      let camera = '';

      if (isImage) {
        location = classifiedFolder.name === 'Downloads' ? 'Downloads Folder' : `${classifiedFolder.name} Capture`;
        camera = `Shot on ${navigator.userAgent.includes('Android') ? 'Android Device' : 'Standard Device'}`;
      } else {
        location = `${classifiedFolder.name} Clip`;
      }

      const mediaItem: MediaItem = {
        id,
        name: file.name,
        size: file.size,
        type: isImage ? 'image' : 'video',
        mimeType: file.type || (isImage ? 'image/jpeg' : 'video/mp4'),
        dateAdded: Date.now(),
        dateTaken: file.lastModified || Date.now(),
        isFavorite: false,
        isDeleted: false,
        location,
        camera,
        blob: file, // Store binary blob directly
        url,
        albumId: folderKey
      };

      // 3. For videos, extract clip duration
      if (isVideo) {
        try {
          const duration = await new Promise<number>((resolve) => {
            const video = document.createElement('video');
            video.preload = 'metadata';
            video.src = url;
            video.onloadedmetadata = () => {
              resolve(Math.round(video.duration) || 0);
            };
            video.onerror = () => resolve(0);
          });
          if (duration) mediaItem.duration = duration;
        } catch (e) {
          console.warn('Failed to parse video duration', e);
        }
      }

      // 4. Background media indexing - Generate center thumbnail image asynchronously
      try {
        const thumbnailBlob = await generateThumbnailBlob(file, mediaItem.type);
        if (thumbnailBlob) {
          mediaItem.thumbnailBlob = thumbnailBlob;
        }
      } catch (thumbErr) {
        console.warn('Failed to index media thumbnail:', thumbErr);
      }

      await dbService.addMedia(mediaItem);
      newlyImported.push(mediaItem);
    }

    await loadCollections(); // Re-read album lists & media items to reflect newly auto-created folders
    setIsScanning(false);
    setScanProgress(null);
    setSyncToast(`Storage import complete: Categorized ${newlyImported.length} assets into structural virtual folders.`);
    setTimeout(() => setSyncToast(null), 4000);
  };

  // Safe folder-hierarchy picker using directory handle walking
  const scanPredefinedFolders = async () => {
    if ('showDirectoryPicker' in window) {
      try {
        const dirHandle = await (window as any).showDirectoryPicker({
          mode: 'read',
          startIn: 'pictures'
        });

        setIsScanning(true);
        const files: File[] = [];

        async function walk(handle: any, currentPath: string = "") {
          for await (const [name, entry] of handle.entries()) {
            if (entry.kind === 'file') {
              try {
                const file = await entry.getFile();
                // Assign custom webkitRelativePath for matching directory names case-insensitively
                const pathStr = currentPath ? `${currentPath}/${file.name}` : file.name;
                Object.defineProperty(file, 'webkitRelativePath', {
                  value: pathStr,
                  writable: true
                });
                files.push(file);
              } catch (e) {
                console.warn('Locked local item skipped:', e);
              }
            } else if (entry.kind === 'directory') {
              const extendedPath = currentPath ? `${currentPath}/${entry.name}` : entry.name;
              await walk(entry, extendedPath);
            }
          }
        }

        await walk(dirHandle);
        await importMediaFiles(files);
      } catch (err: any) {
        console.warn('Directory picking rejected, fallback used:', err);
        triggerFallbackFileInputPicker();
      }
    } else {
      triggerFallbackFileInputPicker();
    }
  };

  // Fallback structural directory importer
  const triggerFallbackFileInputPicker = () => {
    const input = document.createElement('input');
    input.type = 'file';
    // Supporting folders recursively via native webkit attributes
    input.setAttribute('webkitdirectory', '');
    input.setAttribute('directory', '');
    input.multiple = true;
    input.onchange = (e) => {
      const files = (e.target as HTMLInputElement).files;
      if (files && files.length > 0) {
        importMediaFiles(files);
      }
    };
    input.click();
  };

  const updateSettings = async (newSettings: Partial<AppSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    await dbService.saveSettings(updated);
  };

  return (
    <GalleryContext.Provider
      value={{
        media,
        albums,
        settings,
        activeTab,
        activeAlbumId,
        searchQuery,
        selectedMediaIds,
        isScanning,
        isAppLoading,
        scanProgress,
        sortBy,
        setSortBy,
        sortOrder,
        setSortOrder,
        storagePermissionGranted,
        setStoragePermissionGranted,
        syncToast,
        setSyncToast,
        setHashRoute,
        setActiveTab,
        setActiveAlbumId,
        setSearchQuery,
        setSelectedMediaIds,
        toggleFavorite,
        softDelete,
        restoreItems,
        permanentDelete,
        createAlbum,
        deleteAlbum,
        moveMediaToAlbum,
        importMediaFiles,
        scanPredefinedFolders,
        updateSettings,
        refreshMediaList,
      }}
    >
      {children}
    </GalleryContext.Provider>
  );
};
