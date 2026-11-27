import React from 'react';
import { SystemSettings, TriggerConfig } from '../types';
import { ConfigurationStore } from '../services/ConfigurationStore';

interface SettingsPageProps {
  settings: SystemSettings;
  onSaveSettings: (settings: SystemSettings) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ settings, onSaveSettings }) => {
  const trigger = settings.triggerConfig;

  const updateTrigger = (patch: Partial<TriggerConfig>) => {
    onSaveSettings({ ...settings, triggerConfig: { ...trigger, ...patch } });
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const content = evt.target?.result as string;
        if (ConfigurationStore.importConfig(content)) {
          alert('Konfigurasi berhasil diimpor! Halaman akan dimuat ulang.');
          window.location.reload();
        } else {
          alert('Format file konfigurasi tidak valid!');
        }
      };
      reader.readAsText(file);
    }
  };

  const handleExport = () => {
    const json = ConfigurationStore.exportConfig();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gesture-voice-config-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-slate-100">Pengaturan Umum</h2>
        <p className="text-slate-400 text-sm">Konfigurasi sensitivitas pemicu dan manajemen data lokal.</p>
      </div>

      <div className="p-6 bg-dark-900 border border-slate-800 rounded-2xl space-y-5">
        <h3 className="font-semibold text-slate-200">Sensitivitas & Pemicu</h3>

        <div>
          <label className="text-xs text-slate-400 block mb-1">
            Ambang Kemiripan (Threshold): {Math.round(trigger.confidenceThreshold * 100)}%
          </label>
          <input
            type="range"
            min="0.5"
            max="0.95"
            step="0.01"
            value={trigger.confidenceThreshold}
            onChange={(e) => updateTrigger({ confidenceThreshold: parseFloat(e.target.value) })}
            className="w-full accent-brand-500"
          />
          <p className="text-[11px] text-slate-500 mt-1">Turunkan jika gesture sulit dikenali, naikkan jika sering salah picu.</p>
        </div>

        <div>
          <label className="text-xs text-slate-400 block mb-1">
            Durasi Tahan Sebelum Memicu: {trigger.stabilityDurationMs} ms
          </label>
          <input
            type="range"
            min="100"
            max="2000"
            step="100"
            value={trigger.stabilityDurationMs}
            onChange={(e) => updateTrigger({ stabilityDurationMs: parseInt(e.target.value, 10) })}
            className="w-full accent-brand-500"
          />
        </div>

        <div>
          <label className="text-xs text-slate-400 block mb-1">Mode Pemicu</label>
          <select
            value={trigger.triggerMode === 'repeat' ? 'repeat' : 'once'}
            onChange={(e) => updateTrigger({ triggerMode: e.target.value as TriggerConfig['triggerMode'] })}
            className="w-full bg-slate-800/60 border border-slate-700/60 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none"
          >
            <option value="once">Sekali (ulang setelah tangan keluar dari kamera)</option>
            <option value="repeat">Berulang selama gesture ditahan</option>
          </select>
        </div>

        {trigger.triggerMode === 'repeat' && (
          <div>
            <label className="text-xs text-slate-400 block mb-1">Jeda Antar Pemicu (Cooldown): {trigger.cooldownMs} ms</label>
            <input
              type="range"
              min="500"
              max="5000"
              step="100"
              value={trigger.cooldownMs}
              onChange={(e) => updateTrigger({ cooldownMs: parseInt(e.target.value, 10) })}
              className="w-full accent-brand-500"
            />
          </div>
        )}

        <label className="flex items-center gap-2 text-sm text-slate-300">
          <input
            type="checkbox"
            checked={settings.mirrorCamera}
            onChange={(e) => onSaveSettings({ ...settings, mirrorCamera: e.target.checked })}
          />
          Mirror kamera (tampilan seperti cermin)
        </label>

        <label className="flex items-start gap-2 text-sm text-slate-300">
          <input
            type="checkbox"
            className="mt-1"
            checked={settings.enablePose}
            onChange={(e) => onSaveSettings({ ...settings, enablePose: e.target.checked })}
          />
          <span>
            Aktifkan deteksi lengan &amp; tubuh (pose)
            <span className="block text-[11px] text-slate-500">
              Dibutuhkan untuk gesture lengan/tubuh. Memuat model tambahan dan lebih berat bagi komputer.
            </span>
          </span>
        </label>
      </div>

      <div className="p-6 bg-dark-900 border border-slate-800 rounded-2xl space-y-4">
        <h3 className="font-semibold text-slate-200">Portabilitas Data</h3>
        <div className="flex gap-4">
          <button
            onClick={handleExport}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-sm font-medium transition"
          >
            Ekspor Backup (.json)
          </button>
          <label className="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-sm font-medium transition cursor-pointer">
            Impor Backup
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>
        </div>
      </div>
    </div>
  );
};
