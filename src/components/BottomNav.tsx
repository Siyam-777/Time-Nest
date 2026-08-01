import React from 'react';
import { motion } from 'motion/react';
import { Clock, AlarmClock, Timer, TimerReset, Settings } from 'lucide-react';
import { NavTab } from '../types';
import { playHapticSound } from '../utils/audioSynthesizer';
import { translate } from '../utils/translations';

interface BottomNavProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  activeAlarmsCount?: number;
  activeTimersCount?: number;
  language?: string;
}

export const BottomNav: React.FC<BottomNavProps> = React.memo(({
  activeTab,
  onTabChange,
  activeAlarmsCount = 0,
  activeTimersCount = 0,
  language = 'en-US',
}) => {
  const tabs: { id: NavTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'home', label: translate('nav_clock', language), icon: Clock },
    { id: 'alarms', label: translate('nav_alarms', language), icon: AlarmClock, badge: activeAlarmsCount },
    { id: 'timers', label: translate('nav_timers', language), icon: Timer, badge: activeTimersCount },
    { id: 'stopwatch', label: translate('nav_stopwatch', language), icon: TimerReset },
    { id: 'settings', label: translate('nav_settings', language), icon: Settings },
  ];

  const handleSelect = (id: NavTab) => {
    playHapticSound('click');
    onTabChange(id);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 p-3 pb-5 flex justify-center pointer-events-none">
      <div className="w-full max-w-md bg-[#0e1322]/80 backdrop-blur-2xl border border-white/10 rounded-3xl p-1.5 shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] flex items-center justify-around pointer-events-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => handleSelect(tab.id)}
              className="relative flex flex-col items-center justify-center py-2 px-3 rounded-2xl transition-all group focus:outline-none"
            >
              {isActive && (
                <motion.div
                  layoutId="activeTabGlow"
                  className="absolute inset-0 bg-gradient-to-t from-[#00d9ff]/20 to-[#0048cc]/30 rounded-2xl border border-[#00d9ff]/40 shadow-[inset_0_0_12px_rgba(0,217,255,0.3)]"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}

              <div className="relative z-10 flex flex-col items-center gap-1">
                <div className="relative">
                  <Icon
                    className={`w-5 h-5 transition-all duration-300 ${
                      isActive
                        ? 'text-[#00d9ff] scale-110 drop-shadow-[0_0_8px_rgba(0,217,255,0.8)]'
                        : 'text-white/50 group-hover:text-white/80'
                    }`}
                  />
                  {tab.badge && tab.badge > 0 ? (
                    <span className="absolute -top-1.5 -right-2 bg-[#00d9ff] text-[#0b1020] text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                      {tab.badge}
                    </span>
                  ) : null}
                </div>

                <span
                  className={`text-[10px] font-medium tracking-wide transition-colors ${
                    isActive ? 'text-white font-semibold' : 'text-white/40 group-hover:text-white/70'
                  }`}
                >
                  {tab.label}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </nav>
  );
});
