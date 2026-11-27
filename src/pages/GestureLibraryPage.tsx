import React from 'react';
import { Trash2, Volume2, ToggleLeft, ToggleRight } from 'lucide-react';
import { GestureTemplate } from '../types';

interface GestureLibraryPageProps {
  gestures: GestureTemplate[];
  onDeleteGesture: (id: string) => void;
  onToggleGesture: (id: string) => void;
  onTestAudio: (gesture: GestureTemplate) => void;
}

export const GestureLibraryPage: React.FC<GestureLibraryPageProps> = ({
  gestures,
  onDeleteGesture,
  onToggleGesture,
  onTestAudio,
}) => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-100">Library Gesture</h2>
        <p className="text-slate-400 text-sm">Daftar seluruh gesture kustom dan pemetaan suaranya.</p>
      </div>

      {gestures.length === 0 ? (
        <div className="p-12 text-center bg-dark-900 border border-slate-800 rounded-2xl">
          <p className="text-slate-400">Belum ada gesture kustom yang dibuat.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {gestures.map((item) => (
            <div key={item.id} className="p-5 bg-dark-900 border border-slate-800 rounded-2xl space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-slate-100">{item.name}</h3>
                  <span className="inline-block mt-1 px-2.5 py-0.5 bg-slate-800 text-slate-400 rounded-md text-[10px] font-medium uppercase tracking-wider">
                    {(item.source ?? 'hand') === 'pose' ? 'Lengan/Tubuh' : 'Tangan'} · {item.type === 'dynamic' ? 'Gerakan' : 'Bentuk'}
                  </span>
                </div>
                <button
                  onClick={() => onToggleGesture(item.id)}
                  className="text-slate-400 hover:text-slate-200"
                >
                  {item.enabled ? (
                    <ToggleRight className="w-6 h-6 text-emerald-500" />
                  ) : (
                    <ToggleLeft className="w-6 h-6" />
                  )}
                </button>
              </div>

              <div className="p-3 bg-slate-800/40 rounded-xl text-xs space-y-1">
                <p className="text-slate-400">Output:</p>
                <p className="text-slate-200 font-medium truncate">
                  {item.outputType === 'tts' ? item.ttsText : item.audioFileName}
                </p>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-slate-800">
                <button
                  onClick={() => onTestAudio(item)}
                  className="flex items-center gap-1.5 text-xs text-brand-400 hover:text-brand-300 font-medium"
                >
                  <Volume2 className="w-4 h-4" /> Tes Suara
                </button>

                <button
                  onClick={() => onDeleteGesture(item.id)}
                  className="p-1.5 text-slate-500 hover:text-rose-400 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
