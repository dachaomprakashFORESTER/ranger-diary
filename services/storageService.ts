
import { DiaryEntry, UserProfile, SyncMetadata } from '../types';

const STORAGE_KEYS = {
  ENTRIES: 'ranger_diary_entries',
  PROFILE: 'ranger_diary_profile',
  SYNC: 'ranger_diary_sync_meta'
};

export const storageService = {
  getEntries: (): DiaryEntry[] => {
    const data = localStorage.getItem(STORAGE_KEYS.ENTRIES);
    return data ? JSON.parse(data) : [];
  },

  saveEntries: (entries: DiaryEntry[]) => {
    localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(entries));
  },

  getProfile: (): UserProfile => {
    const data = localStorage.getItem(STORAGE_KEYS.PROFILE);
    return data ? JSON.parse(data) : {
      name: '',
      mobile: '',
      designation: '',
      range: ''
    };
  },

  saveProfile: (profile: UserProfile) => {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  },

  getSyncMeta: (): SyncMetadata => {
    const data = localStorage.getItem(STORAGE_KEYS.SYNC);
    return data ? JSON.parse(data) : {
      lastSynced: null,
      accountEmail: null,
      isConnected: false
    };
  },

  saveSyncMeta: (meta: SyncMetadata) => {
    localStorage.setItem(STORAGE_KEYS.SYNC, JSON.stringify(meta));
  },

  exportFullBackup: () => {
    const backup = {
      profile: storageService.getProfile(),
      entries: storageService.getEntries(),
      version: '1.0',
      timestamp: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ranger_diary_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },

  importFullBackup: async (file: File): Promise<boolean> => {
    try {
      const text = await file.text();
      const backup = JSON.parse(text);
      if (backup.profile && Array.isArray(backup.entries)) {
        storageService.saveProfile(backup.profile);
        storageService.saveEntries(backup.entries);
        return true;
      }
      return false;
    } catch (e) {
      console.error('Import failed', e);
      return false;
    }
  }
};
