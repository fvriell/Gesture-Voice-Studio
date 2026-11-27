import React, { useState, useEffect } from 'react';
import { SystemSettings } from '../types';
import { VoiceEngine } from '../services/VoiceEngine';

interface VoiceSettingsPageProps {
  settings: SystemSettings;
  onSaveSettings: (settings: SystemSettings) => void;
}

export const VoiceSettingsPage: React.FC<VoiceSettingsPageProps> = ({ settings, onSaveSettings }) => {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [localSettings, setLocalSettings] = useState<SystemSettings>(settings);

  useEffect(() => {
    const engine = new VoiceEngine();
    const updateVoices = () => setVoices(engine.getAvailableVoices());
    updateVoices();
    window.speechSynthesis.onvoiceschanged = updateVoices;
  }, []);

  const handleChange = (key: keyof SystemSettings, value: any) => {
    const updated = { ...localSettings, [key]: value };
    setLocalSettings(updated);
    onSaveSettings(updated);
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-slate-100">Pengaturan Suara</h2>
        <p className="text-slate-400 text-sm">Atur parameter Text-to-Speech bawaan sistem.</p>
      </div>

      <div className="p-6 bg-dark-900 border border-slate-800 rounded-2xl space-y-5">
        <div>
          <label className="text-xs text-slate-400 block mb-1">Pilih Suara (Voice URI)</label>
          <select
            value={localSettings.selectedVoiceURI}
            onChange={(e) => handleChange('selectedVoiceURI', e.target.value)}
            className="w-full bg-slate-800/60 border border-slate-700/60 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none"
          >
            <option value="">Default Sistem</option>
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name} ({v.lang})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs text-slate-400 block mb-1">Kecepatan Bicara (Speech Rate): {localSettings.speechRate}x</label>
          <input
            type="range"
            min="0.5"
            max="2.0"
            step="0.1"
            value={localSettings.speechRate}
            onChange={(e) => handleChange('speechRate', parseFloat(e.target.value))}
            className="w-full accent-brand-500"
          />
        </div>

        <div>
          <label className="text-xs text-slate-400 block mb-1">Nada Suara (Pitch): {localSettings.speechPitch}</label>
          <input
            type="range"
            min="0.5"
            max="1.5"
            step="0.1"
            value={localSettings.speechPitch}
            onChange={(e) => handleChange('speechPitch', parseFloat(e.target.value))}
            className="w-full accent-brand-500"
          />
        </div>

        <div>
          <label className="text-xs text-slate-400 block mb-1">Volume: {Math.round(localSettings.speechVolume * 100)}%</label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={localSettings.speechVolume}
            onChange={(e) => handleChange('speechVolume', parseFloat(e.target.value))}
            className="w-full accent-brand-500"
          />
        </div>
      </div>
    </div>
  );
};
