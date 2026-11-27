import { SystemSettings } from '../types';

export class VoiceEngine {
  private synth: SpeechSynthesis;

  constructor() {
    this.synth = window.speechSynthesis;
  }

  public getAvailableVoices(): SpeechSynthesisVoice[] {
    if (!this.synth) return [];
    return this.synth.getVoices();
  }

  public speakText(text: string, settings: SystemSettings): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.synth) {
        reject(new Error('SpeechSynthesis API tidak didukung di browser ini.'));
        return;
      }

      this.synth.cancel(); // Stop pemutaran sebelumnya

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = settings.speechRate;
      utterance.pitch = settings.speechPitch;
      utterance.volume = settings.speechVolume;

      const voices = this.getAvailableVoices();
      if (settings.selectedVoiceURI) {
        const voice = voices.find((v) => v.voiceURI === settings.selectedVoiceURI);
        if (voice) utterance.voice = voice;
      } else {
        // Fallback default Bahasa Indonesia
        const idVoice = voices.find((v) => v.lang.includes('id') || v.lang.includes('ID'));
        if (idVoice) utterance.voice = idVoice;
      }

      utterance.onend = () => resolve();
      utterance.onerror = (e) => reject(e);

      this.synth.speak(utterance);
    });
  }

  public stop(): void {
    if (this.synth) {
      this.synth.cancel();
    }
  }
}
