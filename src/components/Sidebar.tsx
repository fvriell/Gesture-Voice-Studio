import React from 'react';
import { LayoutDashboard, Camera, PlusCircle, Library, TestTube2, Sliders, Settings, HelpCircle } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'camera', label: 'Live Camera', icon: Camera },
    { id: 'builder', label: 'Buat Gesture', icon: PlusCircle },
    { id: 'library', label: 'Library Gesture', icon: Library },
    { id: 'test', label: 'Pengujian Gesture', icon: TestTube2 },
    { id: 'voice', label: 'Pengaturan Suara', icon: Sliders },
    { id: 'settings', label: 'Pengaturan Umum', icon: Settings },
    { id: 'help', label: 'Bantuan & Tutorial', icon: HelpCircle },
  ];

  return (
    <aside className="w-64 border-r border-slate-800 bg-dark-900/50 p-4 flex flex-col justify-between shrink-0">
      <div className="space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="p-3 bg-slate-800/40 border border-slate-800 rounded-xl text-xs text-slate-400">
        <p className="font-medium text-slate-300">GestureVoice v1.0.0</p>
        <p className="mt-1">Computer Vision Client-Side Engine</p>
      </div>
    </aside>
  );
};
