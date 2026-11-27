import React, { useState, useRef, useEffect } from 'react';
import { Save, Trash2 } from 'lucide-react';
import {
  GestureTemplate,
  GestureType,
  GestureSource,
  AudioOutputType,
  FrameData,
  FrameStatus,
} from '../types';
import { GestureFeatureExtractor } from '../services/GestureFeatureExtractor';
import { FrameBuffer, GESTURE_WINDOW_MS, TimedFrame } from '../services/FrameBuffer';

interface GestureBuilderPageProps {
  frameRef: React.MutableRefObject<FrameData>;
  frameStatus: FrameStatus;
  onSaveGesture: (gesture: GestureTemplate) => void;
  onEnablePose: () => void;
  isCameraActive: boolean;
}

type Phase = 'idle' | 'countdown' | 'recording';

export const GestureBuilderPage: React.FC<GestureBuilderPageProps> = ({
  frameRef,
  frameStatus,
  onSaveGesture,
  onEnablePose,
  isCameraActive,
}) => {
  const [name, setName] = useState('');
  const [source, setSource] = useState<GestureSource>('hand');
  const [type, setType] = useState<GestureType>('static');
  const [outputType, setOutputType] = useState<AudioOutputType>('tts');
  const [ttsText, setTtsText] = useState('');
  const [audioFileName, setAudioFileName] = useState('');
  const [audioDataUrl, setAudioDataUrl] = useState('');

  const [recordedSamples, setRecordedSamples] = useState<number[][][]>([]);
  const [phase, setPhase] = useState<Phase>('idle');
  const [countdown, setCountdown] = useState(0);

  const timers = useRef<number[]>([]);
  useEffect(() => {
    return () => {
      timers.current.forEach((id) => window.clearInterval(id));
    };
  }, []);

  const trackedNow = source === 'pose' ? frameStatus.pose : frameStatus.hand;
  const poseNotReady = source === 'pose' && frameStatus.poseModel !== 'ready';

  // Vektor fitur frame saat ini sesuai sumber & tipe gesture
  const getFrameVector = (): number[] => {
    const f = frameRef.current;
    if (source === 'pose') {
      return f.pose.length > 0 ? GestureFeatureExtractor.extractPoseFeatures(f.pose) : [];
    }
    if (f.hand.length !== 21) return [];
    return type === 'dynamic'
      ? GestureFeatureExtractor.extractHandFrameFeatures(f.hand)
      : GestureFeatureExtractor.extractStaticFeatures(f.hand);
  };

  const missingMessage =
    source === 'pose'
      ? 'Tubuh tidak terdeteksi! Mundur agar bahu dan kedua lengan terlihat di kamera.'
      : 'Tangan tidak terdeteksi di kamera! Posisikan tangan Anda di depan kamera.';

  const handleRecord = () => {
    if (getFrameVector().length === 0) {
      alert(missingMessage);
      return;
    }

    setPhase('countdown');
    let remaining = 3;
    setCountdown(remaining);

    const countTimer = window.setInterval(() => {
      remaining -= 1;
      setCountdown(remaining);
      if (remaining > 0) return;

      window.clearInterval(countTimer);

      if (type === 'static') {
        setPhase('idle');
        const vector = getFrameVector();
        if (vector.length === 0) {
          alert(missingMessage);
          return;
        }
        setRecordedSamples((prev) => [...prev, [vector]]);
        return;
      }

      // Gerakan: rekam frame selama GESTURE_WINDOW_MS (~15 fps)
      setPhase('recording');
      const frames: TimedFrame[] = [];
      const startedAt = performance.now();
      const captureTimer = window.setInterval(() => {
        const vec = getFrameVector();
        if (vec.length > 0) frames.push({ t: performance.now(), vec });

        if (performance.now() - startedAt >= GESTURE_WINDOW_MS) {
          window.clearInterval(captureTimer);
          setPhase('idle');
          const seq = frames.length >= 12 ? FrameBuffer.buildSequence(frames, source === 'hand' ? 2 : 0) : null;
          if (!seq) {
            alert('Terlalu banyak frame yang hilang saat merekam. Pastikan tangan/tubuh terlihat jelas lalu coba lagi.');
            return;
          }
          setRecordedSamples((prev) => [...prev, seq]);
        }
      }, 66);
      timers.current.push(captureTimer);
    }, 1000);
    timers.current.push(countTimer);
  };

  const handleAudioFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAudioFileName(file.name);
      const reader = new FileReader();
      reader.onload = (event) => {
        setAudioDataUrl(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!name.trim()) return alert('Masukkan nama gesture!');
    if (recordedSamples.length === 0) return alert('Rekam minimal 1 sampel gesture!');
    if (outputType === 'tts' && !ttsText.trim()) return alert('Masukkan teks TTS!');
    if (outputType === 'custom' && !audioDataUrl) return alert('Unggah file audio WAV/MP3!');

    const newGesture: GestureTemplate = {
      id: Math.random().toString(36).substring(2, 9),
      name,
      type,
      source,
      samples: recordedSamples,
      outputType,
      ttsText,
      audioFileName,
      audioDataUrl,
      enabled: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      onSaveGesture(newGesture);
    } catch {
      alert('Gagal menyimpan. Kemungkinan file audio terlalu besar untuk penyimpanan browser (batas sekitar 5 MB).');
      return;
    }
    alert('Gesture berhasil disimpan!');
    // Reset form
    setName('');
    setRecordedSamples([]);
    setTtsText('');
    setAudioFileName('');
    setAudioDataUrl('');
  };

  const busy = phase !== 'idle';
  const recordLabel =
    phase === 'countdown'
      ? `Bersiap... (${countdown})`
      : phase === 'recording'
      ? 'Lakukan gerakan sekarang!'
      : type === 'static'
      ? 'Ambil Sampel Frame'
      : 'Rekam Gerakan';

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-slate-100">Buat Gesture Kustom</h2>
        <p className="text-slate-400 text-sm">
          Rekam bentuk jari, pose lengan, atau gerakan, lalu petakan ke output suara pilihan.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Form Meta Gesture */}
        <div className="p-6 bg-dark-900 border border-slate-800 rounded-2xl space-y-4">
          <h3 className="font-semibold text-slate-200">1. Informasi Gesture</h3>

          <div>
            <label className="text-xs text-slate-400 block mb-1">Nama Gesture</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Halo / Lengan Terangkat"
              className="w-full bg-slate-800/60 border border-slate-700/60 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1">Yang Dideteksi</label>
            <select
              value={source}
              onChange={(e) => {
                setSource(e.target.value as GestureSource);
                setRecordedSamples([]);
              }}
              className="w-full bg-slate-800/60 border border-slate-700/60 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-brand-500"
            >
              <option value="hand">Jari / Tangan</option>
              <option value="pose">Lengan / Tubuh (pose)</option>
            </select>
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1">Tipe Gesture</label>
            <select
              value={type}
              onChange={(e) => {
                setType(e.target.value as GestureType);
                setRecordedSamples([]);
              }}
              className="w-full bg-slate-800/60 border border-slate-700/60 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-brand-500"
            >
              <option value="static">Statis (bentuk / posisi diam)</option>
              <option value="dynamic">Dinamis (gerakan, misal melambai)</option>
            </select>
          </div>

          <div className="pt-2 border-t border-slate-800">
            <h3 className="font-semibold text-slate-200 mb-3">2. Output Suara</h3>
            <div className="flex gap-4 mb-3">
              <label className="flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="radio"
                  name="outputType"
                  checked={outputType === 'tts'}
                  onChange={() => setOutputType('tts')}
                />
                Text-to-Speech
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="radio"
                  name="outputType"
                  checked={outputType === 'custom'}
                  onChange={() => setOutputType('custom')}
                />
                Custom Audio (MP3/WAV)
              </label>
            </div>

            {outputType === 'tts' ? (
              <div>
                <textarea
                  value={ttsText}
                  onChange={(e) => setTtsText(e.target.value)}
                  placeholder="Teks yang akan diucapkan..."
                  className="w-full bg-slate-800/60 border border-slate-700/60 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-brand-500 h-24"
                />
              </div>
            ) : (
              <div>
                <input
                  type="file"
                  accept="audio/wav,audio/mpeg,audio/mp3"
                  onChange={handleAudioFileUpload}
                  className="text-xs text-slate-400 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-brand-600 file:text-white file:font-medium hover:file:bg-brand-500"
                />
                {audioFileName && <p className="text-xs text-slate-400 mt-2">File: {audioFileName}</p>}
              </div>
            )}
          </div>
        </div>

        {/* Panel Perekaman Sampel */}
        <div className="p-6 bg-dark-900 border border-slate-800 rounded-2xl flex flex-col justify-between">
          <div>
            <h3 className="font-semibold text-slate-200 mb-2">3. Rekam Sampel</h3>
            <p className="text-xs text-slate-400 mb-4">
              {type === 'static'
                ? 'Posisikan diri, tekan tombol, lalu tahan diam selama hitung mundur 3 detik. Ambil 3-5 sampel dengan sedikit variasi.'
                : 'Tekan tombol, tunggu hitung mundur 3 detik, lalu lakukan gerakan dalam 1,5 detik (misal melambai atau mengangkat lengan). Rekam 3-5 kali dengan kecepatan yang mirip.'}
            </p>

            {poseNotReady && (
              <div className="mb-4 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-300 space-y-2">
                {frameStatus.poseModel === 'off' && (
                  <>
                    <p>Deteksi lengan/tubuh belum diaktifkan.</p>
                    <button
                      onClick={onEnablePose}
                      className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold rounded-lg"
                    >
                      Aktifkan Deteksi Pose
                    </button>
                  </>
                )}
                {frameStatus.poseModel === 'loading' && <p>Memuat model pose, mohon tunggu...</p>}
                {frameStatus.poseModel === 'error' && (
                  <p>Model pose gagal dimuat. Cek koneksi internet lalu muat ulang halaman.</p>
                )}
              </div>
            )}

            <div className="p-4 bg-slate-800/40 border border-slate-800 rounded-xl text-center space-y-3">
              <p className="text-sm font-medium text-slate-300">
                Sampel Terkumpul: <span className="text-brand-400 font-bold">{recordedSamples.length}</span>
              </p>
              <p className="text-xs text-slate-400">
                {source === 'pose' ? 'Tubuh' : 'Tangan'}: {trackedNow ? 'terdeteksi' : 'belum terdeteksi'}
              </p>
              <div className="flex justify-center gap-2">
                <button
                  onClick={handleRecord}
                  disabled={busy || !isCameraActive || poseNotReady}
                  className="px-4 py-2 bg-brand-600 hover:bg-brand-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-medium rounded-xl text-sm transition"
                >
                  {recordLabel}
                </button>
                <button
                  onClick={() => setRecordedSamples([])}
                  disabled={recordedSamples.length === 0 || busy}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 rounded-xl text-sm transition flex items-center gap-1.5"
                >
                  <Trash2 className="w-4 h-4" /> Reset
                </button>
              </div>
              {!isCameraActive && (
                <p className="text-xs text-amber-300">Kamera belum aktif. Nyalakan dulu dari Dashboard atau Live Camera.</p>
              )}
            </div>
          </div>

          <button
            onClick={handleSave}
            className="w-full mt-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-sm transition flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" /> Simpan Gesture
          </button>
        </div>
      </div>
    </div>
  );
};
