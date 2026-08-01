import React from 'react';
import { Logo } from './Logo';
import { Volume2, VolumeX, Sparkles, SlidersHorizontal } from 'lucide-react';
import { AppSettings, NavTab } from '../types';

interface TopHeaderProps {
  settings: AppSettings;
  onOpenSettings: () => void;
  onToggleTab: (tab: NavTab) => void;
}

export const TopHeader: React.FC<TopHeaderProps> = React.memo(({ settings, onOpenSettings }) => {
  return (
    <header className="sticky top-0 z-40 w-full px-5 py-3.5 flex items-center justify-between glass-panel border-b border-white/10 shadow-lg">
      <div className="flex items-center gap-2.5">
        <Logo size={32} />
        <div className="flex flex-col">
          <span className="font-heading text-lg font-bold tracking-tight text-white flex items-center gap-1.5 leading-none">
            Time<span className="text-[#00d9ff]">Nest</span>
          </span>
          <span className="font-ui text-[9px] tracking-[0.2em] text-[#b5c4ff]/70 font-semibold uppercase mt-0.5">
            PRO CHRONO
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onOpenSettings}
          className="p-2 rounded-full glass-card hover:bg-white/10 active:scale-95 transition-all text-[#e5e2e3]"
          title="App Settings"
        >
          <SlidersHorizontal className="w-4 h-4 text-[#00d9ff]" />
        </button>

        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full glass-card text-xs text-white/70">
          <Sparkles className="w-3 h-3 text-[#00d9ff]" />
          <span className="text-[11px] font-mono">{Intl.DateTimeFormat().resolvedOptions().timeZone}</span>
        </div>

        <button
          onClick={onOpenSettings}
          className="p-2 rounded-full glass-card hover:bg-white/10 active:scale-95 transition-all text-[#e5e2e3]"
        >
          {settings.soundVolume > 0 ? (
            <Volume2 className="w-4 h-4 text-[#b5c4ff]" />
          ) : (
            <VolumeX className="w-4 h-4 text-red-400" />
          )}
        </button>
      </div>
    </header>
  );
});
