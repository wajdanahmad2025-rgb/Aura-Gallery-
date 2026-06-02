export interface MediaItem {
  id: string;
  name: string;
  size: number;
  type: 'image' | 'video';
  mimeType: string;
  width?: number;
  height?: number;
  dateAdded: number;
  dateTaken: number;
  isFavorite: boolean;
  favoritedAt?: number | null;
  isDeleted: boolean;
  deletedAt?: number | null;
  albumId?: string | null;
  duration?: number; // for videos, in seconds
  playbackPosition?: number; // for video resume playback
  location?: string;
  camera?: string;
  blob?: Blob; // Actual persisted offline file blob
  url?: string; // Generated ObjectURL or remote seed URL
  thumbnailBlob?: Blob; // Web worker center cropped low-res preview blob
}

export interface Album {
  id: string;
  name: string;
  createdTime: number;
  isVirtual: boolean; // Virtual or folder-based album
  coverMediaId?: string | null;
}

export type ThemeType = 'light' | 'dark' | 'amoled';

export interface AppSettings {
  theme: ThemeType;
  gridColumns: number; // 1 to 6
  videoAutoplay: boolean;
  videoMuted: boolean;
  autoCleanupDays: number; // default 30
}
