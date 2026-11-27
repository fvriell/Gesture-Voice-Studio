import React from 'react';
import { Camera, Volume2, Hand, Activity, Play, Square } from 'lucide-react';
import { GestureTemplate, ActivityLog } from '../types';

interface DashboardPageProps {
  isCameraActive: boolean;
  onToggleCamera: () => void;
  gestures: GestureTemplate[];
  lastGesture: string;
  activityLogs: ActivityLog[];
  onNavigate: (tab: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  isCameraActive,
  onToggleCamera,
  gestures,
  lastGesture,
  activityLogs,
  onNavigate,
}) => {
  const activeCount = gestures.filter((g) => g.enabled).length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Dashboard</h2>
          <p className="text-slate-400 text-sm">Ringkasan status sistem deteksi gesture dan pemicu suara.</p>
        </div>
        <button
          onClick={onToggleCamera}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all ${
            isCameraActive
              ? 'bg-rose-600 hover:bg-rose-500 text-white'
              : 'bg-brand-600 hover:bg-brand-500 text-white'
          }`}
        >
          {isCameraActive ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          {isCameraActive ? 'Hentikan Kamera' : 'Mulai Kamera'}
        </button>
      </div>

      {/* Grid Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-5 bg-dark-900 border border-slate-800 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
            <Camera className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Status Kamera</p>
            <p className="text-lg font-bold text-slate-100">{isCameraActive ? 'Aktif' : 'Standby'}</p>
          </div>
        </div>

        <div className="p-5 bg-dark-900 border border-slate-800 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-brand-500/10 text-brand-400 rounded-xl">
            <Hand className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Gesture Tersimpan</p>
            <p className="text-lg font-bold text-slate-100">{gestures.length} ({activeCount} Aktif)</p>
          </div>
        </div>

        <div className="p-5 bg-dark-900 border border-slate-800 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Gesture Terakhir</p>
            <p className="text-lg font-bold text-slate-100 truncate">{lastGesture || '-'}</p>
          </div>
        </div>

        <div className="p-5 bg-dark-900 border border-slate-800 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl">
            <Volume2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Log Dipemicu</p>
            <p className="text-lg font-bold text-slate-100">{activityLogs.length}</p>
          </div>
        </div>
      </div>

      {/* Action Cards & Activity Log */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 bg-dark-900 border border-slate-800 rounded-2xl space-y-4">
          <h3 className="font-semibold text-slate-200">Log Aktivitas Terbaru</h3>
          <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
            {activityLogs.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">Belum ada aktivitas pemicu suara.</p>
            ) : (
              activityLogs.map((log) => (
                <div key={log.id} className="p-3 bg-slate-800/40 border border-slate-800 rounded-xl flex justify-between items-center">
                  <div>
                    <p className="text-sm font-medium text-slate-200">{log.gestureName}</p>
                    <p className="text-xs text-slate-400">{log.actionTaken}</p>
                  </div>
                  <span className="text-xs text-slate-500">{log.timestamp}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="p-6 bg-dark-900 border border-slate-800 rounded-2xl space-y-4">
          <h3 className="font-semibold text-slate-200">Aksi Cepat</h3>
          <div className="space-y-2">
            <button
              onClick={() => onNavigate('builder')}
              className="w-full text-left p-3 bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 rounded-xl text-sm text-slate-200 font-medium transition"
            >
              + Buat Gesture Kustom Baru
            </button>
            <button
              onClick={() => onNavigate('library')}
              className="w-full text-left p-3 bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 rounded-xl text-sm text-slate-200 font-medium transition"
            >
              Kelola Library Gesture
            </button>
            <button
              onClick={() => onNavigate('test')}
              className="w-full text-left p-3 bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 rounded-xl text-sm text-slate-200 font-medium transition"
            >
              Uji Coba Gesture & Audio
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
