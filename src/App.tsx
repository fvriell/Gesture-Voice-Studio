import React, { useState, useEffect, useRef } from 'react';
import { Navbar, ModelStatus } from './components/Navbar';
import { Sidebar } from './components/Sidebar';

import { DashboardPage } from './pages/DashboardPage';
import { LiveCameraPage } from './pages/LiveCameraPage';
import { GestureBuilderPage } from './pages/GestureBuilderPage';
import { GestureLibraryPage } from './pages/GestureLibraryPage';
import { GestureTestPage } from './pages/GestureTestPage';
import { VoiceSettingsPage } from './pages/VoiceSettingsPage';
import { SettingsPage } from './pages/SettingsPage';
import { HelpPage } from './pages/HelpPage';

import { ConfigurationStore } from './services/ConfigurationStore';
import { CameraManager } from './services/CameraManager';
import { HandLandmarkDetector } from './services/HandLandmarkDetector';
import { PoseLandmarkDetector } from './services/PoseLandmarkDetector';
import { GestureFeatureExtractor } from './services/GestureFeatureExtractor';
import { FrameBuffer } from './services/FrameBuffer';
import { GestureClassifier } from './services/GestureClassifier';
import { GestureTriggerEngine } from './services/GestureTriggerEngine';

import {
  GestureTemplate,
  SystemSettings,
  DetectionResult,
  ActivityLog,
  FrameData,
  FrameStatus,
} from './types';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [settings, setSettings] = useState<SystemSettings>(ConfigurationStore.getSettings());
  const [gestures, setGestures] = useState<GestureTemplate[]>(ConfigurationStore.getGestures());
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(ConfigurationStore.getLogs());

  const [isCameraActive, setIsCameraActive] = useState(false);
  const [modelStatus, setModelStatus] = useState<ModelStatus>('loading');
  const [poseModel, setPoseModel] = useState<FrameStatus['poseModel']>('off');
  const [detectionResult, setDetectionResult] = useState<DetectionResult | null>(null);
  const [frameFlags, setFrameFlags] = useState({ hand: false, pose: false });
  const [lastGesture, setLastGesture] = useState('');

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const cameraManager = useRef(new CameraManager());
  const landmarkDetector = useRef(new HandLandmarkDetector());
  const poseDetector = useRef(new PoseLandmarkDetector());
  const triggerEngine = useRef(new GestureTriggerEngine());

  const handBuffer = useRef(new FrameBuffer());
  const poseBuffer = useRef(new FrameBuffer());
  const frameRef = useRef<FrameData>({ hand: [], pose: [] });

  const requestRef = useRef<number>();
  const lastVideoTime = useRef(-1);
  const lastUiUpdate = useRef(0);
  const poseInitStarted = useRef(false);

  // Ref agar loop deteksi selalu memakai data terbaru (menghindari stale closure)
  const settingsRef = useRef(settings);
  const gesturesRef = useRef(gestures);
  const activeTabRef = useRef(activeTab);
  settingsRef.current = settings;
  gesturesRef.current = gestures;
  activeTabRef.current = activeTab;

  useEffect(() => {
    // Inisialisasi Landmarker Detector saat mount
    landmarkDetector.current
      .initialize(settings.maxHands, settings.detectionConfidence, settings.trackingConfidence)
      .then(() => setModelStatus('ready'))
      .catch((err) => {
        console.error('Failed to init landmark detector:', err);
        setModelStatus('error');
      });

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      cameraManager.current.stop();
      landmarkDetector.current.destroy();
      poseDetector.current.destroy();
    };
  }, []);

  // Model pose dimuat hanya saat fitur diaktifkan (lebih hemat)
  useEffect(() => {
    if (!settings.enablePose || poseInitStarted.current) return;
    poseInitStarted.current = true;
    setPoseModel('loading');
    poseDetector.current
      .initialize()
      .then(() => setPoseModel('ready'))
      .catch((err) => {
        console.error('Failed to init pose detector:', err);
        setPoseModel('error');
        poseInitStarted.current = false;
      });
  }, [settings.enablePose]);

  const stopLoop = () => {
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
    requestRef.current = undefined;
  };

  const handleToggleCamera = async () => {
    if (isCameraActive) {
      stopLoop();
      cameraManager.current.stop();
      setIsCameraActive(false);
      setDetectionResult(null);
      setFrameFlags({ hand: false, pose: false });
      frameRef.current = { hand: [], pose: [] };
      handBuffer.current.clear();
      poseBuffer.current.clear();
      const canvas = canvasRef.current;
      canvas?.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    if (!videoRef.current) return;
    try {
      await cameraManager.current.initialize(videoRef.current, settings.selectedCameraId);
      setIsCameraActive(true);
      startDetectionLoop();
    } catch {
      alert('Gagal mengakses kamera. Pastikan izin kamera telah diberikan.');
    }
  };

  const startDetectionLoop = () => {
    stopLoop();
    lastVideoTime.current = -1;

    const renderLoop = () => {
      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (video && canvas && video.readyState >= 2 && video.currentTime !== lastVideoTime.current) {
        lastVideoTime.current = video.currentTime;

        const currentSettings = settingsRef.current;
        const now = performance.now();
        const ctx = canvas.getContext('2d');

        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          // --- Deteksi tangan ---
          const handResults = landmarkDetector.current.detectForVideo(video, now);
          const hand: any[] =
            handResults && handResults.landmarks && handResults.landmarks.length > 0
              ? (handResults.landmarks[0] as any[])
              : [];
          if (hand.length > 0) {
            landmarkDetector.current.drawLandmarks(ctx, hand, currentSettings.mirrorCamera);
          }

          // --- Deteksi pose lengan/tubuh (opsional) ---
          let pose: any[] = [];
          if (currentSettings.enablePose && poseDetector.current.isReady) {
            const poseResults = poseDetector.current.detectForVideo(video, now);
            if (poseResults && poseResults.landmarks && poseResults.landmarks.length > 0) {
              pose = poseResults.landmarks[0] as any[];
            }
          }
          const poseVec = pose.length > 0 ? GestureFeatureExtractor.extractPoseFeatures(pose) : [];
          if (pose.length > 0) {
            poseDetector.current.drawPose(ctx, pose, currentSettings.mirrorCamera);
          }

          frameRef.current = { hand, pose: poseVec.length > 0 ? pose : [] };

          // --- Buffer gerakan ---
          handBuffer.current.prune(now);
          poseBuffer.current.prune(now);
          if (hand.length === 21) {
            handBuffer.current.push(now, GestureFeatureExtractor.extractHandFrameFeatures(hand));
          }
          if (poseVec.length > 0) {
            poseBuffer.current.push(now, poseVec);
          }

          // --- Klasifikasi (juga saat tidak ada tangan/tubuh agar trigger engine ter-reset) ---
          const detection = GestureClassifier.classify(
            {
              hand,
              pose: frameRef.current.pose,
              handSeq: handBuffer.current.getSequence(2, now),
              poseSeq: poseBuffer.current.getSequence(0, now),
            },
            gesturesRef.current,
            currentSettings.triggerConfig.confidenceThreshold
          );

          // Di tab Pengujian, suara tidak dipicu otomatis
          if (activeTabRef.current !== 'test') {
            triggerEngine.current.processDetection(detection, gesturesRef.current, currentSettings, (triggered) => {
              setLastGesture(triggered.name);
              setActivityLogs(ConfigurationStore.getLogs());
              // Kosongkan buffer agar gerakan yang sama tidak terhitung dua kali
              handBuffer.current.clear();
              poseBuffer.current.clear();
            });
          }

          // Update UI dibatasi ~10x per detik agar tidak berat
          if (now - lastUiUpdate.current > 100) {
            lastUiUpdate.current = now;
            const anything = hand.length > 0 || poseVec.length > 0;
            setDetectionResult(anything ? detection : null);
            setFrameFlags({ hand: hand.length > 0, pose: poseVec.length > 0 });
          }
        }
      }
      requestRef.current = requestAnimationFrame(renderLoop);
    };

    requestRef.current = requestAnimationFrame(renderLoop);
  };

  const handleSaveGesture = (newG: GestureTemplate) => {
    ConfigurationStore.upsertGesture(newG);
    setGestures(ConfigurationStore.getGestures());
  };

  const handleDeleteGesture = (id: string) => {
    ConfigurationStore.deleteGesture(id);
    setGestures(ConfigurationStore.getGestures());
  };

  const handleToggleGesture = (id: string) => {
    const list = ConfigurationStore.getGestures();
    const idx = list.findIndex((g) => g.id === id);
    if (idx >= 0) {
      list[idx].enabled = !list[idx].enabled;
      ConfigurationStore.saveGestures(list);
      setGestures(list);
    }
  };

  const handleSaveSettings = (s: SystemSettings) => {
    ConfigurationStore.saveSettings(s);
    setSettings(s);
  };

  const frameStatus: FrameStatus = {
    hand: frameFlags.hand,
    pose: frameFlags.pose,
    poseModel: settings.enablePose ? poseModel : 'off',
  };

  // Semua halaman tetap ter-mount agar <video> tidak terputus saat pindah menu.
  // Halaman kamera yang tidak aktif disembunyikan di luar layar (bukan display:none)
  // supaya video tetap diproses oleh browser.
  const show = (tab: string) => (activeTab === tab ? '' : 'hidden');
  const cameraWrapper =
    activeTab === 'camera' ? '' : 'fixed -left-[9999px] top-0 w-[960px] pointer-events-none';

  return (
    <div className="min-h-screen flex flex-col bg-dark-950 text-slate-100">
      <Navbar isCameraActive={isCameraActive} lastGesture={lastGesture} modelStatus={modelStatus} />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        <main className="flex-1 p-8 overflow-y-auto">
          <div className={show('dashboard')}>
            <DashboardPage
              isCameraActive={isCameraActive}
              onToggleCamera={handleToggleCamera}
              gestures={gestures}
              lastGesture={lastGesture}
              activityLogs={activityLogs}
              onNavigate={setActiveTab}
            />
          </div>

          <div className={cameraWrapper}>
            <LiveCameraPage
              isCameraActive={isCameraActive}
              onToggleCamera={handleToggleCamera}
              videoRef={videoRef}
              canvasRef={canvasRef}
              detectionResult={detectionResult}
              frameStatus={frameStatus}
              settings={settings}
            />
          </div>

          <div className={show('builder')}>
            <GestureBuilderPage
              frameRef={frameRef}
              frameStatus={frameStatus}
              onSaveGesture={handleSaveGesture}
              onEnablePose={() => handleSaveSettings({ ...settings, enablePose: true })}
              isCameraActive={isCameraActive}
            />
          </div>

          <div className={show('library')}>
            <GestureLibraryPage
              gestures={gestures}
              onDeleteGesture={handleDeleteGesture}
              onToggleGesture={handleToggleGesture}
              onTestAudio={(g) => triggerEngine.current.executeAudioOutput(g, settings)}
            />
          </div>

          <div className={show('test')}>
            <GestureTestPage detectionResult={detectionResult} />
          </div>

          <div className={show('voice')}>
            <VoiceSettingsPage settings={settings} onSaveSettings={handleSaveSettings} />
          </div>

          <div className={show('settings')}>
            <SettingsPage settings={settings} onSaveSettings={handleSaveSettings} />
          </div>

          <div className={show('help')}>
            <HelpPage />
          </div>
        </main>
      </div>
    </div>
  );
};
