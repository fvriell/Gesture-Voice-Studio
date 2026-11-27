import React from 'react';
import { Volume2 } from 'lucide-react';

export type ModelStatus = 'loading' | 'ready' | 'error';

interface NavbarProps {
  isCameraActive: boolean;
  lastGesture: string;
  modelStatus: ModelStatus;
}

const MODEL_LABEL: Record<ModelStatus, { text: string; dot: string }> = {
  loading: { text: 'Memuat...', dot: 'bg-amber-500 animate-pulse' },
  ready: { text: 'Siap', dot: 'bg-emerald-500' },
  error: { text: 'Gagal dimuat', dot: 'bg-rose-500' },
};

export const Navbar: React.FC<NavbarProps> = ({ isCameraActive, lastGesture, modelStatus }) => {
  const model = MODEL_LABEL[modelStatus];
  return (
    <header className="h-16 border-b border-slate-800 bg-dark-900 px-6 flex items-center justify-between sticky top-0 z-40">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-400 flex items-center justify-center text-white font-bold shadow-lg shadow-brand-500/20">
          <Volume2 className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-semibold text-slate-100 text-base leading-tight">GestureVoice Studio</h1>
          <p className="text-xs text-slate-400">Custom Hand Gesture-to-Voice System</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 bg-slate-800/80 border border-slate-700/50 px-3 py-1.5 rounded-lg text-xs">
          <span className="text-slate-400">Model AI:</span>
          <span className="flex items-center gap-1.5 font-medium">
            <span className={`w-2 h-2 rounded-full ${model.dot}`} />
            {model.text}
          </span>
        </div>

        <div className="flex items-center gap-2 bg-slate-800/80 border border-slate-700/50 px-3 py-1.5 rounded-lg text-xs">
          <span className="text-slate-400">Status Kamera:</span>
          <span className="flex items-center gap-1.5 font-medium">
            <span className={`w-2 h-2 rounded-full ${isCameraActive ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
            {isCameraActive ? 'Aktif' : 'Nonaktif'}
          </span>
        </div>

        <div className="flex items-center gap-2 bg-slate-800/80 border border-slate-700/50 px-3 py-1.5 rounded-lg text-xs">
          <span className="text-slate-400">Terakhir Terdeteksi:</span>
          <span className="font-medium text-brand-500">{lastGesture || '-'}</span>
        </div>
      </div>
    </header>
  );
};
