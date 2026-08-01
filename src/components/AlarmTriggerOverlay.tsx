import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { BellRing, AlarmClock, XCircle, Sparkles } from 'lucide-react';
import { Alarm, CustomSound } from '../types';
import { playSynthSound, playCustomAudio, stopAllSounds } from '../utils/audioSynthesizer';

interface AlarmTriggerOverlayProps {
  alarm: Alarm;
  customSounds: CustomSound[];
  onDismiss: () => void;
  onSnooze: (minutes: number) => void;
}

export const AlarmTriggerOverlay: React.FC<AlarmTriggerOverlayProps> = ({
  alarm,
  customSounds,
  onDismiss,
  onSnooze,
}) => {
  useEffect(() => {
    // Play the alarm sound repeatedly
    const custom = customSounds.find((cs) => cs.id === alarm.soundId);
    if (custom) {
      playCustomAudio(
        custom.dataUrl,
        custom.trimStartSeconds,
        custom.fadeInSeconds,
        custom.volume,
        true
      );
    } else {
      playSynthSound(alarm.soundId || 'crystal_peak', 0.9, true);
    }

    return () => {
      stopAllSounds();
    };
  }, [alarm, customSounds]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="fixed inset-0 z-[10000] bg-[#070a12]/95 backdrop-blur-2xl flex flex-col items-center justify-between py-12 px-6 text-white select-none overflow-hidden"
    >
      {/* Animated Pulsing Rings */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-80 h-80 rounded-full bg-[#00d9ff]/10 animate-ping opacity-30" />
        <div className="w-96 h-96 rounded-full bg-[#0048cc]/10 animate-pulse opacity-40" />
      </div>

      {/* Top Banner */}
      <div className="pt-4 flex items-center gap-2 px-4 py-1.5 rounded-full glass-card border border-[#00d9ff]/30 z-10">
        <BellRing className="w-4 h-4 text-[#00d9ff] animate-bounce" />
        <span className="font-ui text-xs font-bold uppercase tracking-widest text-[#00d9ff]">
          ALARM RINGING
        </span>
      </div>

      {/* Main Clock & Label */}
      <div className="flex flex-col items-center text-center z-10 my-auto">
        <span className="font-clock text-6xl sm:text-7xl font-bold tracking-tight text-white time-glow time-glow-pulse">
          {alarm.time}
        </span>

        <h2 className="font-heading text-2xl font-bold text-white mt-4">
          {alarm.label || 'Alarm'}
        </h2>

        <p className="text-xs text-[#b5c4ff] mt-1 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-[#00d9ff]" /> TimeNest Precision Chrono
        </p>
      </div>

      {/* Action Buttons */}
      <div className="w-full max-w-xs flex flex-col gap-3 z-10 pb-6">
        <button
          onClick={() => {
            stopAllSounds();
            onSnooze(alarm.snoozeMinutes || 5);
          }}
          className="w-full py-4 bg-white/10 hover:bg-white/20 text-white font-bold text-sm rounded-2xl border border-white/20 flex items-center justify-center gap-2 active:scale-95 transition-all shadow-lg"
        >
          <AlarmClock className="w-5 h-5 text-[#00d9ff]" />
          <span>Snooze ({alarm.snoozeMinutes || 5} mins)</span>
        </button>

        <button
          onClick={() => {
            stopAllSounds();
            onDismiss();
          }}
          className="w-full py-4 bg-gradient-to-r from-red-500 to-rose-600 text-white font-bold text-sm rounded-2xl shadow-[0_0_25px_rgba(239,68,68,0.5)] flex items-center justify-center gap-2 active:scale-95 transition-all"
        >
          <XCircle className="w-5 h-5" />
          <span>Dismiss Alarm</span>
        </button>
      </div>
    </motion.div>
  );
};
