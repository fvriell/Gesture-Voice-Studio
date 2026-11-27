import { DetectionResult, GestureTemplate, SystemSettings } from '../types';
import { VoiceEngine } from './VoiceEngine';
import { AudioManager } from './AudioManager';
import { ConfigurationStore } from './ConfigurationStore';

export class GestureTriggerEngine {
  private voiceEngine: VoiceEngine;
  private audioManager: AudioManager;

  private currentCandidateId: string | null = null;
  private candidateStartTime = 0;
  private lastTriggeredId: string | null = null;
  private lastTriggerTime = 0;
  private notRecognizedSince = 0;

  constructor() {
    this.voiceEngine = new VoiceEngine();
    this.audioManager = new AudioManager();
  }

  public processDetection(
    detection: DetectionResult,
    templates: GestureTemplate[],
    settings: SystemSettings,
    onTriggerCallback?: (gesture: GestureTemplate) => void
  ): void {
    const now = Date.now();
    const config = settings.triggerConfig;

    // Jika tidak ada gesture yang dikenali
    if (!detection.gestureId || !detection.isStable) {
      this.currentCandidateId = null;
      this.candidateStartTime = 0;

      // Tangan/tubuh hilang dari frame: reset langsung
      if (detection.gestureName === 'Tidak Ada Hand Signal') {
        this.lastTriggeredId = null;
        this.notRecognizedSince = 0;
        return;
      }

      // Gesture tidak dikenali cukup lama: izinkan pemicuan ulang
      if (this.notRecognizedSince === 0) this.notRecognizedSince = now;
      if (now - this.notRecognizedSince > 600) {
        this.lastTriggeredId = null;
      }
      return;
    }
    this.notRecognizedSince = 0;

    const detectedId = detection.gestureId;
    const candidate = templates.find((t) => t.id === detectedId);
    const isDynamic = candidate?.type === 'dynamic';

    if (isDynamic) {
      // Gerakan sudah merupakan bukti "stabil"; cukup cooldown agar tidak berulang
      if (now - this.lastTriggerTime < Math.max(config.cooldownMs, 1500)) return;
    } else {
      // 1. Cek Temporal Smoothing / Duration Hold
      if (this.currentCandidateId !== detectedId) {
        this.currentCandidateId = detectedId;
        this.candidateStartTime = now;
        return;
      }

      const durationHeld = now - this.candidateStartTime;
      if (durationHeld < config.stabilityDurationMs) {
        return; // Belum stabil
      }

      // 2. Cek Cooldown & Re-trigger Logic
      const timeSinceLastTrigger = now - this.lastTriggerTime;

      if (this.lastTriggeredId === detectedId) {
        if (config.triggerMode === 'once') {
          return; // Hanya sekali pemicuan per gesture sampai dilepas
        }
        if (config.triggerMode === 'repeat' && timeSinceLastTrigger < config.cooldownMs) {
          return; // Cooldown belum selesai
        }
      }
    }

    // 3. Eksekusi Trigger Suara
    const targetGesture = templates.find((t) => t.id === detectedId);
    if (!targetGesture) return;

    this.lastTriggeredId = detectedId;
    this.lastTriggerTime = now;

    this.executeAudioOutput(targetGesture, settings);

    ConfigurationStore.addLog({
      gestureName: targetGesture.name,
      actionTaken:
        targetGesture.outputType === 'tts'
          ? `TTS: "${targetGesture.ttsText}"`
          : `Audio: ${targetGesture.audioFileName}`,
      status: 'success',
    });

    if (onTriggerCallback) {
      onTriggerCallback(targetGesture);
    }
  }

  public async executeAudioOutput(gesture: GestureTemplate, settings: SystemSettings): Promise<void> {
    try {
      if (gesture.outputType === 'tts' && gesture.ttsText) {
        await this.voiceEngine.speakText(gesture.ttsText, settings);
      } else if (gesture.outputType === 'custom' && gesture.audioDataUrl) {
        await this.audioManager.playDataUrl(gesture.audioDataUrl, settings.speechVolume);
      }
    } catch (err) {
      console.error('Failed to trigger audio output:', err);
      ConfigurationStore.addLog({
        gestureName: gesture.name,
        actionTaken: 'Audio Output Failed',
        status: 'error',
      });
    }
  }

  public stopAllAudio(): void {
    this.voiceEngine.stop();
    this.audioManager.stop();
  }
}
