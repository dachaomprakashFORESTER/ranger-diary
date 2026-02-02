
export interface UserProfile {
  name: string;
  mobile: string;
  designation: string;
  range: string;
}

export interface DiaryEntry {
  date: string; // ISO format (YYYY-MM-DD)
  routine: string;
}

export type ExportFormat = 'weekly' | 'fortnightly';

export interface SyncMetadata {
  lastSynced: string | null;
  accountEmail: string | null;
  isConnected: boolean;
}
