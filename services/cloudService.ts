
import { DiaryEntry, UserProfile, SyncMetadata } from '../types';

// Mock Cloud Storage Key (Simulating a remote DB)
const CLOUD_STORAGE_SIM_KEY = 'ranger_diary_cloud_sim';

export const cloudService = {
  // Simulate a network delay
  delay: (ms: number) => new Promise(resolve => setTimeout(resolve, ms)),

  connect: async (email: string): Promise<SyncMetadata> => {
    await cloudService.delay(1500);
    return {
      lastSynced: new Date().toISOString(),
      accountEmail: email,
      isConnected: true
    };
  },

  disconnect: () => {
    return {
      lastSynced: null,
      accountEmail: null,
      isConnected: false
    };
  },

  // Push local data to "Cloud"
  push: async (profile: UserProfile, entries: DiaryEntry[]) => {
    await cloudService.delay(2000);
    const cloudData = {
      profile,
      entries,
      timestamp: new Date().toISOString()
    };
    localStorage.setItem(CLOUD_STORAGE_SIM_KEY, JSON.stringify(cloudData));
    return new Date().toISOString();
  },

  // Pull data from "Cloud"
  pull: async (): Promise<{ profile: UserProfile; entries: DiaryEntry[] } | null> => {
    await cloudService.delay(2000);
    const data = localStorage.getItem(CLOUD_STORAGE_SIM_KEY);
    if (!data) return null;
    return JSON.parse(data);
  }
};
