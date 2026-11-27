import { GestureTemplate, SystemSettings, ActivityLog } from '../types';

const STORAGE_KEYS = {
  GESTURES: 'gvs_gestures_v1',
  SETTINGS: 'gvs_settings_v1',
  LOGS: 'gvs_logs_v1',
};

const DEFAULT_SETTINGS: SystemSettings = {
  selectedCameraId: '',
  maxHands: 1,
  detectionConfidence: 0.7,
  trackingConfidence: 0.7,
  mirrorCamera: true,
  enablePose: false,
  triggerConfig: {
    stabilityDurationMs: 400,
    cooldownMs: 1200,
    confidenceThreshold: 0.75,
    triggerMode: 'once',
  },
  selectedVoiceURI: '',
  speechRate: 1.0,
  speechPitch: 1.0,
  speechVolume: 1.0,
};

export class ConfigurationStore {
  public static getSettings(): SystemSettings {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  public static saveSettings(settings: SystemSettings): void {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }

  public static getGestures(): GestureTemplate[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.GESTURES);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  public static saveGestures(gestures: GestureTemplate[]): void {
    localStorage.setItem(STORAGE_KEYS.GESTURES, JSON.stringify(gestures));
  }

  public static upsertGesture(gesture: GestureTemplate): void {
    const list = this.getGestures();
    const idx = list.findIndex((g) => g.id === gesture.id);
    if (idx >= 0) {
      list[idx] = { ...gesture, updatedAt: new Date().toISOString() };
    } else {
      list.push(gesture);
    }
    this.saveGestures(list);
  }

  public static deleteGesture(id: string): void {
    const list = this.getGestures().filter((g) => g.id !== id);
    this.saveGestures(list);
  }

  public static getLogs(): ActivityLog[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.LOGS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  public static addLog(log: Omit<ActivityLog, 'id' | 'timestamp'>): void {
    const logs = this.getLogs();
    const newEntry: ActivityLog = {
      ...log,
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toLocaleTimeString(),
    };
    logs.unshift(newEntry);
    if (logs.length > 50) logs.pop();
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
  }

  public static exportConfig(): string {
    return JSON.stringify(
      {
        settings: this.getSettings(),
        gestures: this.getGestures(),
        exportedAt: new Date().toISOString(),
      },
      null,
      2
    );
  }

  public static importConfig(jsonString: string): boolean {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.settings && Array.isArray(parsed.gestures)) {
        this.saveSettings(parsed.settings);
        this.saveGestures(parsed.gestures);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }
}
