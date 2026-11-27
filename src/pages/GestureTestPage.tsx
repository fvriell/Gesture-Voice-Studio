import React from 'react';
import { TestTube2, CheckCircle, XCircle } from 'lucide-react';
import { DetectionResult } from '../types';

interface GestureTestPageProps {
  detectionResult: DetectionResult | null;
}

export const GestureTestPage: React.FC<GestureTestPageProps> = ({ detectionResult }) => {
  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-slate-100">Pengujian Gesture</h2>
        <p className="text-slate-400 text-sm">Uji akurasi dan stabilitas tanpa memutar suara secara otomatis.</p>
      </div>

      <div className="p-8 bg-dark-900 border border-slate-800 rounded-2xl text-center space-y-6">
        <div className="w-16 h-16 bg-brand-500/10 text-brand-400 rounded-full flex items-center justify-center mx-auto">
          <TestTube2 className="w-8 h-8" />
        </div>

        <div>
          <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold">Hasil Pencocokan Model</p>
          <h3 className="text-3xl font-extrabold text-slate-100 mt-2">
            {detectionResult ? detectionResult.gestureName : 'Menunggu Hand Signal...'}
          </h3>
        </div>

        <div className="flex justify-center items-center gap-6 pt-4 border-t border-slate-800">
          <div>
            <p className="text-xs text-slate-400">Confidence Score</p>
            <p className="text-xl font-bold text-slate-200">
              {Math.round((detectionResult?.confidence || 0) * 100)}%
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">Status Stabilitas</p>
            <div className="flex items-center gap-1.5 mt-1">
              {detectionResult?.isStable ? (
                <span className="text-emerald-400 text-sm font-medium flex items-center gap-1">
                  <CheckCircle className="w-4 h-4" /> Stabil
                </span>
              ) : (
                <span className="text-rose-400 text-sm font-medium flex items-center gap-1">
                  <XCircle className="w-4 h-4" /> Belum Stabil
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
