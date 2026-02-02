
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { format } from 'date-fns';
import { Search, FileDown, Book, Info, Database, Upload, Download, Cloud, CloudOff, RefreshCw, LogIn } from 'lucide-react';
import ProfileCard from './components/ProfileCard.tsx';
import DiaryCalendar from './components/DiaryCalendar.tsx';
import RoutineEditor from './components/RoutineEditor.tsx';
import ExportModal from './components/ExportModal.tsx';
import { UserProfile, DiaryEntry, ExportFormat, SyncMetadata } from './types.ts';
import { storageService } from './services/storageService.ts';
import { exportService } from './services/exportService.ts';
import { cloudService } from './services/cloudService.ts';

const App: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile>(storageService.getProfile());
  const [entries, setEntries] = useState<DiaryEntry[]>(storageService.getEntries());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [searchQuery, setSearchQuery] = useState('');
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [syncMeta, setSyncMeta] = useState<SyncMetadata>(storageService.getSyncMeta());
  const [isSyncing, setIsSyncing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Persistence
  useEffect(() => {
    storageService.saveProfile(profile);
  }, [profile]);

  useEffect(() => {
    storageService.saveEntries(entries);
  }, [entries]);

  useEffect(() => {
    storageService.saveSyncMeta(syncMeta);
  }, [syncMeta]);

  const selectedEntry = useMemo(() => {
    const iso = format(selectedDate, 'yyyy-MM-dd');
    return entries.find(e => e.date === iso)?.routine || '';
  }, [selectedDate, entries]);

  const handleSaveRoutine = (routine: string) => {
    const iso = format(selectedDate, 'yyyy-MM-dd');
    const existingIndex = entries.findIndex(e => e.date === iso);
    
    if (existingIndex > -1) {
      const newEntries = [...entries];
      newEntries[existingIndex].routine = routine;
      setEntries(newEntries);
    } else {
      setEntries([...entries, { date: iso, routine }]);
    }
  };

  const handleExport = async (start: Date, end: Date, formatType: ExportFormat) => {
    await exportService.generateWordFile(profile, entries, start, end, formatType);
    setIsExportModalOpen(false);
  };

  // Cloud Sync Logic
  const handleConnectCloud = async () => {
    const email = prompt("Enter your email to connect to Ranger Cloud (simulated):", "ranger@example.com");
    if (email) {
      setIsSyncing(true);
      const meta = await cloudService.connect(email);
      setSyncMeta(meta);
      setIsSyncing(false);
    }
  };

  const handleSyncNow = async () => {
    if (!syncMeta.isConnected) return;
    setIsSyncing(true);
    try {
      // 1. Push local to cloud
      const newSyncTime = await cloudService.push(profile, entries);
      
      // 2. Simulate pulling to see if there are remote changes (Mock)
      const remoteData = await cloudService.pull();
      
      setSyncMeta({ ...syncMeta, lastSynced: newSyncTime });
      alert("Cloud Sync Successful!");
    } catch (e) {
      alert("Sync failed. Please check your connection.");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDisconnect = () => {
    if (confirm("Disconnect from cloud? This won't delete local data.")) {
      setSyncMeta(cloudService.disconnect());
    }
  };

  const filteredEntries = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return entries.filter(e => 
      e.routine.toLowerCase().includes(searchQuery.toLowerCase())
    ).sort((a, b) => b.date.localeCompare(a.date));
  }, [entries, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Header Area */}
      <header className="flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-emerald-200 rotate-3">
            <Book size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-slate-800 tracking-tight">Ranger <span className="text-emerald-600">DIARY</span></h1>
            <p className="text-slate-500 font-medium">Official Tour & Movement Journal</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-80 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search past routines..."
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none shadow-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setIsExportModalOpen(true)}
            className="bg-slate-800 text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-slate-900 transition-all shadow-lg shadow-slate-200 shrink-0 w-full sm:w-auto justify-center"
          >
            <FileDown size={18} /> Export
          </button>
        </div>
      </header>

      {/* Profile Section */}
      <ProfileCard profile={profile} onSave={setProfile} />

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Calendar & Stats & Sync */}
        <div className="lg:col-span-4 space-y-6">
          <DiaryCalendar 
            selectedDate={selectedDate} 
            onDateSelect={setSelectedDate}
            entries={entries}
          />
          
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm space-y-6">
            {/* Cloud Sync Section */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${syncMeta.isConnected ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                    {syncMeta.isConnected ? <Cloud size={18} /> : <CloudOff size={18} />}
                  </div>
                  <h4 className="font-bold text-slate-700">Cloud Sync</h4>
                </div>
                {syncMeta.isConnected && (
                  <button onClick={handleSyncNow} disabled={isSyncing} className={`p-2 hover:bg-slate-100 rounded-lg transition ${isSyncing ? 'animate-spin text-emerald-600' : 'text-slate-400'}`}>
                    <RefreshCw size={16} />
                  </button>
                )}
              </div>

              {!syncMeta.isConnected ? (
                <button 
                  onClick={handleConnectCloud}
                  disabled={isSyncing}
                  className="w-full py-2.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-sm font-bold flex items-center justify-center gap-2 hover:bg-emerald-100 transition"
                >
                  {isSyncing ? <RefreshCw size={16} className="animate-spin" /> : <LogIn size={16} />}
                  Connect Account
                </button>
              ) : (
                <div className="space-y-3">
                  <div className="bg-slate-50 rounded-lg p-3 text-[11px] border border-slate-100">
                    <div className="flex justify-between text-slate-500 mb-1">
                      <span>Account:</span>
                      <span className="font-bold text-slate-700">{syncMeta.accountEmail}</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>Last Sync:</span>
                      <span>{syncMeta.lastSynced ? format(new Date(syncMeta.lastSynced), 'dd MMM, HH:mm') : 'Never'}</span>
                    </div>
                  </div>
                  <button 
                    onClick={handleDisconnect}
                    className="w-full text-[10px] text-slate-400 hover:text-red-500 transition font-medium underline"
                  >
                    Disconnect Cloud
                  </button>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-purple-100 text-purple-600 rounded-lg"><Database size={18} /></div>
                <h4 className="font-bold text-slate-700">Offline Backup</h4>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => storageService.exportFullBackup()} className="flex items-center justify-center gap-2 py-2 px-3 bg-slate-50 text-slate-600 border border-slate-200 rounded-lg text-xs font-bold hover:bg-slate-100 transition">
                  <Download size={14} /> Backup
                </button>
                <button onClick={() => fileInputRef.current?.click()} className="flex items-center justify-center gap-2 py-2 px-3 bg-slate-50 text-slate-600 border border-slate-200 rounded-lg text-xs font-bold hover:bg-slate-100 transition">
                  <Upload size={14} /> Restore
                </button>
                <input type="file" ref={fileInputRef} className="hidden" accept=".json" onChange={async (e) => {
                   const file = e.target.files?.[0];
                   if (file && await storageService.importFullBackup(file)) window.location.reload();
                }} />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Routine Editor */}
        <div className="lg:col-span-8 h-full">
          <RoutineEditor 
            date={selectedDate}
            initialValue={selectedEntry}
            onSave={handleSaveRoutine}
          />
        </div>
      </div>

      {isExportModalOpen && (
        <ExportModal 
          onClose={() => setIsExportModalOpen(false)}
          onExport={handleExport}
        />
      )}

      <footer className="pt-12 pb-6 text-center border-t border-slate-200">
        <p className="text-slate-400 text-xs font-medium">
          Ranger DIARY v1.2 • Secure Cloud Sync Enabled • Proforma Standard 2025
        </p>
      </footer>
    </div>
  );
};

export default App;
