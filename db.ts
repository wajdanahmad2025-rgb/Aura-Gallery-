import { MediaItem, Album, AppSettings, ThemeType } from '../types';

const DB_NAME = 'AuraGalleryDB';
const DB_VERSION = 1;

export class AuraDBService {
  private db: IDBDatabase | null = null;

  async init(): Promise<IDBDatabase> {
    if (this.db) return this.db;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Media store
        if (!db.objectStoreNames.contains('media')) {
          const mediaStore = db.createObjectStore('media', { keyPath: 'id' });
          mediaStore.createIndex('isFavorite', 'isFavorite', { unique: false });
          mediaStore.createIndex('isDeleted', 'isDeleted', { unique: false });
          mediaStore.createIndex('albumId', 'albumId', { unique: false });
          mediaStore.createIndex('type', 'type', { unique: false });
          mediaStore.createIndex('dateAdded', 'dateAdded', { unique: false });
        }

        // Albums store
        if (!db.objectStoreNames.contains('albums')) {
          db.createObjectStore('albums', { keyPath: 'id' });
        }

        // Settings store
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'id' });
        }
      };

      request.onsuccess = (event) => {
        this.db = (event.target as IDBOpenDBRequest).result;
        resolve(this.db);
      };

      request.onerror = (event) => {
        reject((event.target as IDBOpenDBRequest).error);
      };
    });
  }

  // --- MEDIA OPERATIONS ---

  async getAllMedia(): Promise<MediaItem[]> {
    await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction('media', 'readonly');
      const store = transaction.objectStore(transaction.objectStoreNames[0]);
      const request = store.getAll();

      request.onsuccess = () => {
        const items = request.result as MediaItem[];
        // For items that don't have direct live URLs, generate object URLs for Blobs if any
        const mappedItems = items.map(item => {
          if (item.blob && !item.url) {
            item.url = URL.createObjectURL(item.blob);
          }
          return item;
        });
        resolve(mappedItems);
      };

      request.onerror = () => reject(request.error);
    });
  }

  async addMedia(media: MediaItem): Promise<void> {
    await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction('media', 'readwrite');
      const store = transaction.objectStore('media');
      
      // Store clean media (without runtime object URL which is transient)
      const cleanMedia = { ...media };
      delete cleanMedia.url; // url is generated dynamically at runtime from blob
      
      const request = store.put(cleanMedia);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async addMultipleMedia(mediaList: MediaItem[]): Promise<void> {
    await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction('media', 'readwrite');
      const store = transaction.objectStore('media');

      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);

      mediaList.forEach(item => {
        const cleanItem = { ...item };
        delete cleanItem.url; // url is generated dynamically
        store.put(cleanItem);
      });
    });
  }

  async updateMedia(media: MediaItem): Promise<void> {
    return this.addMedia(media);
  }

  async deleteMedia(id: string): Promise<void> {
    await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction('media', 'readwrite');
      const store = transaction.objectStore('media');
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async clearAllMedia(): Promise<void> {
    await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction('media', 'readwrite');
      const store = transaction.objectStore('media');
      const request = store.clear();

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // --- ALBUIMS OPERATIONS ---

  async getAllAlbums(): Promise<Album[]> {
    await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction('albums', 'readonly');
      const store = transaction.objectStore('albums');
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result as Album[]);
      request.onerror = () => reject(request.error);
    });
  }

  async addAlbum(album: Album): Promise<void> {
    await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction('albums', 'readwrite');
      const store = transaction.objectStore('albums');
      const request = store.put(album);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async deleteAlbum(id: string): Promise<void> {
    await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction('albums', 'readwrite');
      const store = transaction.objectStore('albums');
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // --- SETTINGS OPERATIONS ---

  async getSettings(): Promise<AppSettings> {
    await this.init();
    return new Promise((resolve) => {
      const transaction = this.db!.transaction('settings', 'readonly');
      const store = transaction.objectStore('settings');
      const request = store.get('app_settings');

      request.onsuccess = () => {
        if (request.result) {
          resolve(request.result.settings as AppSettings);
        } else {
          // Default settings
          const defaults: AppSettings = {
            theme: 'dark',
            gridColumns: 3,
            videoAutoplay: false,
            videoMuted: true,
            autoCleanupDays: 30,
          };
          resolve(defaults);
        }
      };

      request.onerror = () => {
        resolve({
          theme: 'dark',
          gridColumns: 3,
          videoAutoplay: false,
          videoMuted: true,
          autoCleanupDays: 30,
        });
      };
    });
  }

  async saveSettings(settings: AppSettings): Promise<void> {
    await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction('settings', 'readwrite');
      const store = transaction.objectStore('settings');
      const request = store.put({ id: 'app_settings', settings });

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // --- SEED INITIAL DATA IF EMPTY ---

  async seedIfEmpty(): Promise<boolean> {
    const media = await this.getAllMedia();
    if (media.length > 0) return false;

    // Seed beautiful mock media items with high-quality unsplash & video links
    const seedMedia: MediaItem[] = [
      {
        id: 'seed-img-1',
        name: 'Neon Metropolis.jpg',
        size: 1542000,
        type: 'image',
        mimeType: 'image/jpeg',
        width: 1200,
        height: 800,
        dateAdded: Date.now() - 5 * 24 * 60 * 60 * 1000,
        dateTaken: Date.now() - 6 * 24 * 60 * 60 * 1000,
        isFavorite: true,
        isDeleted: false,
        camera: 'Sony α7R V · F/2.8 · 1/160s · ISO 800',
        location: 'Shinjuku, Tokyo',
        url: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?auto=format&fit=crop&w=1200&q=80',
        albumId: 'album-city'
      },
      {
        id: 'seed-img-2',
        name: 'Alpine Serenity.jpg',
        size: 2101000,
        type: 'image',
        mimeType: 'image/jpeg',
        width: 1200,
        height: 900,
        dateAdded: Date.now() - 12 * 24 * 60 * 60 * 1000,
        dateTaken: Date.now() - 13 * 24 * 60 * 60 * 1000,
        isFavorite: false,
        isDeleted: false,
        camera: 'Canon EOS R5 · F/8.0 · 1/250s · ISO 100',
        location: 'Dolomites, Italy',
        url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
        albumId: 'album-nature'
      },
      {
        id: 'seed-img-3',
        name: 'Minimalist Sanctuary.jpg',
        size: 890000,
        type: 'image',
        mimeType: 'image/jpeg',
        width: 1200,
        height: 800,
        dateAdded: Date.now() - 2 * 24 * 60 * 60 * 1000,
        dateTaken: Date.now() - 2 * 24 * 60 * 60 * 1000,
        isFavorite: true,
        isDeleted: false,
        camera: 'Fujifilm X-T5 · F/4.0 · 1/125s · ISO 320',
        location: 'Stockholm, Sweden',
        url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80',
        albumId: 'album-interior'
      },
      {
        id: 'seed-img-4',
        name: 'Pacific Breeze.jpg',
        size: 1350000,
        type: 'image',
        mimeType: 'image/jpeg',
        width: 1200,
        height: 800,
        dateAdded: Date.now() - 1 * 24 * 60 * 60 * 1000,
        dateTaken: Date.now() - 1 * 24 * 60 * 60 * 1000,
        isFavorite: false,
        isDeleted: false,
        camera: 'Nikon Z8 · F/5.6 · 1/500s · ISO 100',
        location: 'Maui, Hawaii',
        url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
        albumId: 'album-nature'
      },
      {
        id: 'seed-img-5',
        name: 'Prism Geometry.jpg',
        size: 1120000,
        type: 'image',
        mimeType: 'image/jpeg',
        width: 1200,
        height: 800,
        dateAdded: Date.now() - 20 * 24 * 60 * 60 * 1000,
        dateTaken: Date.now() - 21 * 24 * 60 * 60 * 1000,
        isFavorite: false,
        isDeleted: false,
        camera: 'Hasselblad X2D · F/8.0 · 1/80s · ISO 64',
        location: 'Architectural Wing, Munich',
        url: 'https://images.unsplash.com/photo-1494253109108-2e30c049369b?auto=format&fit=crop&w=1200&q=80',
        albumId: 'album-interior'
      },
      {
        id: 'seed-img-6',
        name: 'Midnight Alleyways.jpg',
        size: 1750000,
        type: 'image',
        mimeType: 'image/jpeg',
        width: 1200,
        height: 800,
        dateAdded: Date.now() - 8 * 24 * 60 * 60 * 1000,
        dateTaken: Date.now() - 9 * 24 * 60 * 60 * 1000,
        isFavorite: false,
        isDeleted: false,
        camera: 'Leica Q3 · Summilux 28mm · F/1.7 · 1/60s · ISO 1600',
        location: 'Golden Gai, Tokyo',
        url: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=1200&q=80',
        albumId: 'album-city'
      },
      {
        id: 'seed-img-7',
        name: 'Nordic Lodge.jpg',
        size: 1980000,
        type: 'image',
        mimeType: 'image/jpeg',
        width: 1200,
        height: 800,
        dateAdded: Date.now() - 15 * 24 * 60 * 60 * 1000,
        dateTaken: Date.now() - 15 * 24 * 60 * 60 * 1000,
        isFavorite: true,
        isDeleted: false,
        camera: 'Sony α7R V · F/4.0 · 1/125s · ISO 200',
        location: 'Lofoten, Norway',
        url: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=80',
        albumId: 'album-nature'
      },
      {
        id: 'seed-img-8',
        name: 'Sylvan Canopy.jpg',
        size: 2450000,
        type: 'image',
        mimeType: 'image/jpeg',
        width: 1200,
        height: 800,
        dateAdded: Date.now() - 3 * 24 * 60 * 60 * 1000,
        dateTaken: Date.now() - 4 * 24 * 60 * 60 * 1000,
        isFavorite: false,
        isDeleted: false,
        camera: 'Canon EOS R6 · F/5.6 · 1/200s · ISO 400',
        location: 'Black Forest, Germany',
        url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80',
        albumId: 'album-nature'
      },
      {
        id: 'seed-vid-1',
        name: 'Ocean Waves Cinematic.mp4',
        size: 4890000,
        type: 'video',
        mimeType: 'video/mp4',
        dateAdded: Date.now() - 4 * 24 * 60 * 60 * 1000,
        dateTaken: Date.now() - 4 * 24 * 60 * 60 * 1000,
        isFavorite: true,
        isDeleted: false,
        duration: 8,
        location: 'Sumbawa, Indonesia',
        url: 'https://assets.mixkit.co/videos/preview/mixkit-waves-breaking-in-the-ocean-1527-large.mp4',
        albumId: 'album-nature'
      },
      {
        id: 'seed-vid-2',
        name: 'Highland Woods Flyover.mp4',
        size: 9240000,
        type: 'video',
        mimeType: 'video/mp4',
        dateAdded: Date.now() - 10 * 24 * 60 * 60 * 1000,
        dateTaken: Date.now() - 10 * 24 * 60 * 60 * 1000,
        isFavorite: false,
        isDeleted: false,
        duration: 14,
        location: 'Highlands, Scotland',
        url: 'https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-thick-forest-4550-large.mp4',
        albumId: 'album-nature'
      },
      {
        id: 'seed-vid-3',
        name: 'Rainy Nightfall.mp4',
        size: 6100000,
        type: 'video',
        mimeType: 'video/mp4',
        dateAdded: Date.now() - 7 * 24 * 60 * 60 * 1000,
        dateTaken: Date.now() - 7 * 24 * 60 * 60 * 1000,
        isFavorite: false,
        isDeleted: false,
        duration: 9,
        location: 'Seattle, USA',
        url: 'https://assets.mixkit.co/videos/preview/mixkit-rain-drops-on-a-window-at-night-42790-large.mp4',
        albumId: 'album-city'
      }
    ];

    const seedAlbums: Album[] = [
      { id: 'album-nature', name: 'Nature Scenes', createdTime: Date.now(), isVirtual: true, coverMediaId: 'seed-img-2' },
      { id: 'album-city', name: 'Metropolitan', createdTime: Date.now(), isVirtual: true, coverMediaId: 'seed-img-1' },
      { id: 'album-interior', name: 'Interiors', createdTime: Date.now(), isVirtual: true, coverMediaId: 'seed-img-3' }
    ];

    await this.addMultipleMedia(seedMedia);
    
    for (const album of seedAlbums) {
      await this.addAlbum(album);
    }

    return true;
  }
}

export const dbService = new AuraDBService();
