export interface NormalizedLandmark {
  x: number;
  y: number;
  z: number;
  visibility?: number;
}

export type GestureType = 'static' | 'dynamic';
export type GestureSource = 'hand' | 'pose'; // hand = jari/tangan, pose = lengan/tubuh
export type AudioOutputType = 'tts' | 'custom' | 'gcloud';

export interface StaticFeatureVector {
  fingerAngles: number[]; // 5 finger extension angles/ratios
  pairwiseDistances: number[]; // Normalized inter-landmark distances
}

export interface FrameFeature {
  timestamp: number;
  landmarks: NormalizedLandmark[];
  vector: number[];
}

export interface GestureTemplate {
  id: string;
  name: string;
  type: GestureType;
  source?: GestureSource; // default 'hand' (kompatibel dengan data lama)
  samples: number[][][]; // Array of feature vectors (statis) or sequence of feature vectors (dinamis)
  outputType: AudioOutputType;
  ttsText?: string;
  audioFileName?: string;
  audioDataUrl?: string;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DetectionResult {
  gestureId: string | null;
  gestureName: string;
  confidence: number;
  handType: 'Left' | 'Right' | 'Unknown';
  landmarks: NormalizedLandmark[];
  isStable: boolean;
  reason?: string;
}

export interface TriggerConfig {
  stabilityDurationMs: number;
  cooldownMs: number;
  confidenceThreshold: number;
  triggerMode: 'once' | 'hold' | 'repeat';
}

export interface SystemSettings {
  selectedCameraId: string;
  maxHands: number;
  detectionConfidence: number;
  trackingConfidence: number;
  mirrorCamera: boolean;
  enablePose: boolean;
  triggerConfig: TriggerConfig;
  selectedVoiceURI: string;
  speechRate: number;
  speechPitch: number;
  speechVolume: number;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  gestureName: string;
  actionTaken: string;
  status: 'success' | 'warn' | 'error';
}

export interface FrameData {
  hand: NormalizedLandmark[];
  pose: NormalizedLandmark[];
}

export interface FrameStatus {
  hand: boolean;
  pose: boolean;
  poseModel: 'off' | 'loading' | 'ready' | 'error';
}
