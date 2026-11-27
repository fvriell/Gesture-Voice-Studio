import React from 'react';
import { Camera } from 'lucide-react';
import { SystemSettings, DetectionResult, FrameStatus } from '../types';

interface LiveCameraPageProps {
  isCameraActive: boolean;
  onToggleCamera: () => void;
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  detectionResult: DetectionResult | null;
  frameStatus: FrameStatus;
  settings: SystemSettings;
}

export const LiveCameraPage: React.FC<LiveCameraPageProps> = ({
  isCameraActive,
  onToggleCamera,
  videoRef,
  canvasRef,
  detectionResult,
  frameStatus,
  settings,
}) => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Live Camera</h2>
          <p className="text-slate-400 text-sm">Deteksi posisi tangan, titik landmark, dan gesture secara real-time.</p>
        </div>
        <button
          onClick={onToggleCamera}
          className={`px-5 py-2.5 rounded-xl font-medium transition ${
            isCameraActive ? 'bg-rose-600 hover:bg-rose-500 text-white' : 'bg-brand-600 hover:bg-brand-500 text-white'
          }`}
        >
          {isCameraActive ? 'Matikan Kamera' : 'Nyalakan Kamera'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Canvas / Video Container */}
        <div className="lg:col-span-2 relative aspect-video bg-black rounded-2xl overflow-hidden border border-slate-800 shadow-2xl flex items-center justify-center">
          <video
            ref={videoRef}
            className={`absolute inset-0 w-full h-full object-cover ${settings.mirrorCamera ? 'scale-x-[-1]' : ''}`}
            playsInline
            muted
          />
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            width={1280}
            height={720}
          />

          {!isCameraActive && (
            <div className="relative z-10 text-center space-y-3">
              <Camera className="w-12 h-12 text-slate-600 mx-auto" />
              <p className="text-slate-400 text-sm">Kamera sedang nonaktif.</p>
            </div>
          )}
        </div>

        {/* Panel Informasi Deteksi Real-Time */}
        <div className="p-6 bg-dark-900 border border-slate-800 rounded-2xl space-y-5">
          <h3 className="font-semibold text-slate-200 border-b border-slate-800 pb-3">Status Deteksi Real-Time</h3>

          <div className="space-y-3">
            <div>
              <p className="text-xs text-slate-400">Gesture Terdeteksi</p>
              <p className="text-xl font-bold text-brand-400">
                {detectionResult ? detectionResult.gestureName : '-'}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">Tingkat Keyakinan (Confidence)</p>
              <div className="w-full bg-slate-800 rounded-full h-2.5 mt-1.5 overflow-hidden">
                <div
                  className="bg-brand-500 h-2.5 rounded-full transition-all duration-300"
                  style={{ width: `${(detectionResult?.confidence || 0) * 100}%` }}
                />
              </div>
              <p className="text-right text-xs text-slate-400 mt-1">
                {Math.round((detectionResult?.confidence || 0) * 100)}%
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">Sumber Terdeteksi</p>
              <p className="text-sm text-slate-200 font-medium">
                Tangan: {frameStatus.hand ? 'ya' : 'tidak'}
                {' | '}
                Lengan/Tubuh:{' '}
                {frameStatus.poseModel === 'off'
                  ? 'nonaktif'
                  : frameStatus.poseModel === 'loading'
                  ? 'memuat model...'
                  : frameStatus.poseModel === 'error'
                  ? 'model gagal'
                  : frameStatus.pose
                  ? 'ya'
                  : 'tidak'}
              </p>
            </div>

            {detectionResult?.reason && (
              <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-300">
                {detectionResult.reason}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
