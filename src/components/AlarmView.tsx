import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plus,
  AlarmClock,
  Star,
  Trash2,
  Edit2,
  Bell,
  Clock,
  Sparkles,
  Zap,
  CheckCircle2,
} from 'lucide-react';
import { Alarm, CustomSound } from '../types';
import { playHapticSound } from '../utils/audioSynthesizer';

interface AlarmViewProps {
  alarms: Alarm[];
  customSounds: CustomSound[];
  onToggleAlarm: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onDeleteAlarm: (id: string) => void;
  onOpenAddModal: () => void;
  onOpenEditModal: (alarm: Alarm) => void;
  onTestTrigger: (alarm: Alarm) => void;
}

export const AlarmView: React.FC<AlarmViewProps> = React.memo(({
  alarms,
  onToggleAlarm,
  onToggleFavorite,
  onDeleteAlarm,
  onOpenAddModal,
  onOpenEditModal,
  onTestTrigger,
}) => {
  const [filterFavoritesOnly, setFilterFavoritesOnly] = useState(false);

  const filteredAlarms = filterFavoritesOnly ? alarms.filter((a) => a.favorite) : alarms;

  // Calculate next alarm countdown text
  const getNextAlarmCountdown = (): string | null => {
    const enabled = alarms.filter((a) => a.enabled);
    if (enabled.length === 0) return null;

    const now = new Date();
    const currentMins = now.getHours() * 60 + now.getMinutes();

    let minDiff = 24 * 60;
    enabled.forEach((a) => {
      const [h, m] = a.time.split(':').map(Number);
      let targetMins = h * 60 + m;
      if (targetMins <= currentMins) {
        targetMins += 24 * 60;
      }
      const diff = targetMins - currentMins;
      if (diff < minDiff) minDiff = diff;
    });

    const diffHours = Math.floor(minDiff / 60);
    const diffMins = minDiff % 60;
    return `${diffHours > 0 ? `${diffHours}h ` : ''}${diffMins}m`;
  };

  const countdownText = getNextAlarmCountdown();

  const getDaysText = (repeatDays: number[]) => {
    if (repeatDays.length === 7) return 'Everyday';
    if (repeatDays.length === 0) return 'Once';
    if (
      repeatDays.length === 5 &&
      repeatDays.includes(1) &&
      repeatDays.includes(2) &&
      repeatDays.includes(3) &&
      repeatDays.includes(4) &&
      repeatDays.includes(5)
    ) {
      return 'Mon - Fri';
    }
    if (repeatDays.length === 2 && repeatDays.includes(0) && repeatDays.includes(6)) {
      return 'Sat - Sun';
    }
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return repeatDays.map((d) => dayNames[d]).join(', ');
  };

  return (
    <div className="w-full max-w-md mx-auto flex flex-col px-5 pt-3 pb-32 text-white select-none">
      {/* Title & Add Button */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white flex items-center gap-2">
            Alarms <Bell className="w-5 h-5 text-[#00d9ff]" />
          </h1>
          <p className="text-xs text-white/50">Manage morning rituals & smart wake-ups</p>
        </div>

        <button
          onClick={() => {
            playHapticSound('click');
            onOpenAddModal();
          }}
          className="p-3 bg-gradient-to-r from-[#00d9ff] to-[#0048cc] rounded-2xl shadow-[0_0_20px_rgba(0,217,255,0.4)] hover:opacity-90 active:scale-95 transition-all text-[#0b1020] font-bold flex items-center gap-1 text-xs"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>New</span>
        </button>
      </div>

      {/* Countdown Status Banner */}
      {countdownText && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 glass-card p-3 rounded-2xl border border-[#00d9ff]/30 bg-[#00d9ff]/05 flex items-center justify-between"
        >
          <div className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-[#00d9ff] animate-pulse" />
            <span className="text-xs font-medium text-[#b5c4ff]">
              Next alarm in <span className="font-bold text-white">{countdownText}</span>
            </span>
          </div>
          <span className="text-[10px] uppercase font-bold text-[#00d9ff] tracking-wider px-2 py-0.5 rounded-full bg-[#00d9ff]/10">
            Active
          </span>
        </motion.div>
      )}

      {/* Favorites Filter Bar */}
      <div className="flex items-center justify-between mb-3 text-xs">
        <button
          onClick={() => {
            playHapticSound('click');
            setFilterFavoritesOnly(!filterFavoritesOnly);
          }}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-all ${
            filterFavoritesOnly
              ? 'bg-amber-400/20 border-amber-400 text-amber-300 font-semibold'
              : 'bg-white/05 border-white/10 text-white/60 hover:text-white'
          }`}
        >
          <Star className={`w-3.5 h-3.5 ${filterFavoritesOnly ? 'fill-amber-400 text-amber-400' : ''}`} />
          <span>Favorites ({alarms.filter((a) => a.favorite).length})</span>
        </button>

        <span className="text-[11px] text-white/40">{filteredAlarms.length} Alarms total</span>
      </div>

      {/* Alarm Cards List */}
      <div className="flex flex-col gap-3">
        <AnimatePresence>
          {filteredAlarms.map((alarm) => {
            return (
              <motion.div
                key={alarm.id}
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`glass-card p-4 rounded-3xl border transition-all relative overflow-hidden group ${
                  alarm.enabled
                    ? 'border-[#00d9ff]/40 shadow-[0_0_20px_rgba(0,217,255,0.1)]'
                    : 'border-white/10 opacity-60'
                }`}
              >
                {/* Background Glow */}
                {alarm.enabled && (
                  <div className="absolute -top-12 -right-12 w-28 h-28 bg-[#00d9ff]/10 rounded-full blur-2xl pointer-events-none" />
                )}

                <div className="flex items-start justify-between relative z-10">
                  {/* Time & Details */}
                  <div className="flex flex-col">
                    <div className="flex items-baseline gap-2">
                      <span
                        className={`font-clock text-4xl font-bold tracking-tight ${
                          alarm.enabled ? 'text-white time-glow' : 'text-white/50'
                        }`}
                      >
                        {alarm.time}
                      </span>

                      {alarm.smartAlarm && (
                        <span className="text-[9px] font-bold uppercase tracking-wider text-[#00d9ff] px-2 py-0.5 rounded-md bg-[#00d9ff]/10 border border-[#00d9ff]/20">
                          Smart
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-semibold text-white/90">
                        {alarm.label || 'Alarm'}
                      </span>
                      <span className="text-white/20">•</span>
                      <span className="text-xs text-[#b5c4ff]">{getDaysText(alarm.repeatDays)}</span>
                    </div>
                  </div>

                  {/* Toggle Switch */}
                  <button
                    onClick={() => {
                      playHapticSound('toggle');
                      onToggleAlarm(alarm.id);
                    }}
                    className={`w-12 h-7 rounded-full p-1 transition-all flex items-center ${
                      alarm.enabled
                        ? 'bg-[#00d9ff] justify-end shadow-[0_0_12px_rgba(0,217,255,0.6)]'
                        : 'bg-white/10 justify-start'
                    }`}
                  >
                    <motion.div
                      layout
                      className={`w-5 h-5 rounded-full ${alarm.enabled ? 'bg-[#0b1020]' : 'bg-white/50'}`}
                    />
                  </button>
                </div>

                {/* Bottom Actions Row */}
                <div className="mt-3 pt-2 border-t border-white/05 flex items-center justify-between text-xs text-white/50">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        playHapticSound('click');
                        onToggleFavorite(alarm.id);
                      }}
                      className="hover:text-amber-300 transition-colors flex items-center gap-1"
                    >
                      <Star
                        className={`w-3.5 h-3.5 ${
                          alarm.favorite ? 'fill-amber-400 text-amber-400' : ''
                        }`}
                      />
                    </button>

                    <button
                      onClick={() => onOpenEditModal(alarm)}
                      className="hover:text-[#00d9ff] transition-colors flex items-center gap-1"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    <button
                      onClick={() => onTestTrigger(alarm)}
                      className="text-[10px] text-[#00d9ff] hover:underline flex items-center gap-1 bg-[#00d9ff]/10 px-2 py-0.5 rounded-full border border-[#00d9ff]/30"
                      title="Test alarm trigger audio"
                    >
                      <Sparkles className="w-3 h-3" /> Test Alarm
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      playHapticSound('click');
                      onDeleteAlarm(alarm.id);
                    }}
                    className="hover:text-red-400 transition-colors p-1"
                    title="Delete alarm"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredAlarms.length === 0 && (
          <div className="py-12 flex flex-col items-center text-center text-white/40 glass-card rounded-3xl p-6 border-dashed border-white/20">
            <AlarmClock className="w-10 h-10 text-[#00d9ff]/40 mb-2" />
            <p className="font-heading text-sm font-semibold text-white/70">No alarms set</p>
            <p className="text-xs max-w-xs mt-1">
              Tap the "+ New" button to set your first wake-up or focus alarm.
            </p>
          </div>
        )}
      </div>
    </div>
  );
});
