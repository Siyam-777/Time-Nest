import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Play,
  Pause,
  RotateCcw,
  Plus,
  Timer as TimerIcon,
  PlusCircle,
  Trash2,
  Sparkles,
  Flame,
  CheckCircle2,
} from 'lucide-react';
import { TimerInstance, TimerPreset } from '../types';
import { playHapticSound, playSynthSound } from '../utils/audioSynthesizer';
import { generateUUID } from '../utils/helpers';

const TIMER_PRESETS: TimerPreset[] = [
  { id: 'p1', label: '1m', category: 'Quick', seconds: 60 },
  { id: 'p2', label: '5m', category: 'Short', seconds: 300 },
  { id: 'p3', label: '10m', category: 'Power', seconds: 600 },
  { id: 'p4', label: '25m', category: 'Pomodoro', seconds: 1500 },
  { id: 'p5', label: '45m', category: 'Study', seconds: 2700 },
  { id: 'p6', label: '1h', category: 'Deep Work', seconds: 3600 },
];

export const TimerView: React.FC = () => {
  const [timers, setTimers] = useState<TimerInstance[]>([
    {
      id: 't1',
      label: 'Pomodoro Focus',
      totalSeconds: 1500,
      remainingSeconds: 1497,
      isRunning: true,
      isPaused: false,
      createdAt: Date.now(),
    },
  ]);

  const [activeTimerId, setActiveTimerId] = useState<string>('t1');

  // Custom duration selector state
  const [customMinutes, setCustomMinutes] = useState(15);
  const [customSeconds, setCustomSeconds] = useState(0);
  const [customLabel, setCustomLabel] = useState('Focus Session');

  const lastTickMapRef = useRef<Record<string, number>>({});

  // Timestamp-based Timer Tick Interval (drif-proof even when tab is backgrounded)
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();

      setTimers((prevTimers) =>
        prevTimers.map((t) => {
          if (t.isRunning && !t.isPaused && t.remainingSeconds > 0) {
            const lastTick = lastTickMapRef.current[t.id] || now;
            const elapsedMs = now - lastTick;

            if (elapsedMs >= 1000) {
              const elapsedSecs = Math.floor(elapsedMs / 1000);
              lastTickMapRef.current[t.id] = lastTick + elapsedSecs * 1000;

              const nextRemaining = Math.max(0, t.remainingSeconds - elapsedSecs);
              if (nextRemaining === 0) {
                playSynthSound('crystal_peak', 1.0, false);
                return { ...t, remainingSeconds: 0, isRunning: false, isPaused: false };
              }
              return { ...t, remainingSeconds: nextRemaining };
            }
          } else {
            lastTickMapRef.current[t.id] = now;
          }
          return t;
        })
      );
    }, 500);

    return () => clearInterval(interval);
  }, []);

  const activeTimer = timers.find((t) => t.id === activeTimerId) || timers[0];

  const handleStartPreset = (preset: TimerPreset) => {
    playHapticSound('click');
    const newId = generateUUID();
    lastTickMapRef.current[newId] = Date.now();

    const newTimer: TimerInstance = {
      id: newId,
      label: `${preset.category} (${preset.label})`,
      totalSeconds: preset.seconds,
      remainingSeconds: preset.seconds,
      isRunning: true,
      isPaused: false,
      createdAt: Date.now(),
    };
    setTimers((prev) => [newTimer, ...prev]);
    setActiveTimerId(newTimer.id);
  };

  const handleCreateCustomTimer = () => {
    const validMins = Math.max(0, Math.min(999, isNaN(customMinutes) ? 0 : customMinutes));
    const validSecs = Math.max(0, Math.min(59, isNaN(customSeconds) ? 0 : customSeconds));
    const totalSecs = validMins * 60 + validSecs;
    if (totalSecs <= 0) return;

    playHapticSound('click');
    const newId = generateUUID();
    lastTickMapRef.current[newId] = Date.now();

    const newTimer: TimerInstance = {
      id: newId,
      label: customLabel.trim().slice(0, 40) || 'Timer',
      totalSeconds: totalSecs,
      remainingSeconds: totalSecs,
      isRunning: true,
      isPaused: false,
      createdAt: Date.now(),
    };
    setTimers((prev) => [newTimer, ...prev]);
    setActiveTimerId(newTimer.id);
  };

  const handleTogglePlayPause = (id: string) => {
    playHapticSound('toggle');
    setTimers((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          if (t.remainingSeconds <= 0) return t;
          return {
            ...t,
            isRunning: !t.isRunning || t.isPaused,
            isPaused: t.isRunning && !t.isPaused,
          };
        }
        return t;
      })
    );
  };

  const handleRestart = (id: string) => {
    playHapticSound('click');
    setTimers((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          return {
            ...t,
            remainingSeconds: t.totalSeconds,
            isRunning: true,
            isPaused: false,
          };
        }
        return t;
      })
    );
  };

  const handleAddMinutes = (id: string, minsToAdd: number) => {
    playHapticSound('click');
    setTimers((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const addedSecs = minsToAdd * 60;
          return {
            ...t,
            totalSeconds: t.totalSeconds + addedSecs,
            remainingSeconds: t.remainingSeconds + addedSecs,
            isRunning: true,
            isPaused: false,
          };
        }
        return t;
      })
    );
  };

  const handleDeleteTimer = (id: string) => {
    playHapticSound('click');
    setTimers((prev) => prev.filter((t) => t.id !== id));
    if (activeTimerId === id && timers.length > 1) {
      setActiveTimerId(timers.find((t) => t.id !== id)?.id || '');
    }
  };

  // Format MM:SS or HH:MM:SS
  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;

    if (h > 0) {
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Circular progress math
  const progressRatio = activeTimer
    ? activeTimer.remainingSeconds / activeTimer.totalSeconds
    : 1;
  const strokeDashoffset = 2 * Math.PI * 110 * (1 - progressRatio);

  return (
    <div className="w-full max-w-md mx-auto flex flex-col px-5 pt-3 pb-32 text-white select-none">
      {/* Title */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white flex items-center gap-2">
            Timers <TimerIcon className="w-5 h-5 text-[#00d9ff]" />
          </h1>
          <p className="text-xs text-white/50">Multiple active focus countdowns</p>
        </div>

        <span className="text-xs font-mono text-[#00d9ff] px-3 py-1 rounded-full glass-card border border-[#00d9ff]/30">
          {timers.length} Active
        </span>
      </div>

      {/* Main Active Timer Circular Display */}
      {activeTimer && (
        <div className="glass-card p-6 rounded-3xl border border-[#00d9ff]/30 flex flex-col items-center relative overflow-hidden mb-5">
          {/* Circular Progress Ring */}
          <div className="relative w-64 h-64 flex items-center justify-center my-2">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="128"
                cy="128"
                r="110"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="12"
                fill="none"
              />
              <circle
                cx="128"
                cy="128"
                r="110"
                stroke="url(#timerGrad)"
                strokeWidth="12"
                fill="none"
                strokeDasharray={2 * Math.PI * 110}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-linear"
              />
              <defs>
                <linearGradient id="timerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#00d9ff" />
                  <stop offset="100%" stopColor="#0048cc" />
                </linearGradient>
              </defs>
            </svg>

            {/* Inner Time Display */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#00d9ff]">
                {activeTimer.label}
              </span>

              <span className="font-clock text-4xl sm:text-5xl font-bold tracking-tight text-white time-glow my-1 tabular-nums">
                {formatTime(activeTimer.remainingSeconds)}
              </span>

              {activeTimer.remainingSeconds === 0 ? (
                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 animate-bounce mt-1">
                  <CheckCircle2 className="w-4 h-4" /> Time Complete!
                </span>
              ) : (
                <span className="text-[10px] text-white/40">
                  {activeTimer.isRunning && !activeTimer.isPaused
                    ? 'Running...'
                    : activeTimer.isPaused
                    ? 'Paused'
                    : 'Stopped'}
                </span>
              )}
            </div>
          </div>

          {/* Primary Controls */}
          <div className="flex items-center gap-3 mt-3 w-full justify-center">
            <button
              onClick={() => handleTogglePlayPause(activeTimer.id)}
              className="p-4 rounded-full bg-gradient-to-r from-[#00d9ff] to-[#0048cc] text-[#0b1020] font-bold shadow-[0_0_20px_rgba(0,217,255,0.4)] active:scale-95 transition-all"
              title={activeTimer.isRunning && !activeTimer.isPaused ? 'Pause' : 'Start'}
            >
              {activeTimer.isRunning && !activeTimer.isPaused ? (
                <Pause className="w-6 h-6 stroke-[3]" />
              ) : (
                <Play className="w-6 h-6 stroke-[3] ml-0.5" />
              )}
            </button>

            <button
              onClick={() => handleRestart(activeTimer.id)}
              className="p-3.5 rounded-full glass-card border border-white/10 hover:bg-white/10 active:scale-95 transition-all text-white/80"
              title="Restart"
            >
              <RotateCcw className="w-5 h-5" />
            </button>

            <button
              onClick={() => handleAddMinutes(activeTimer.id, 1)}
              className="px-3.5 py-2.5 rounded-2xl glass-card border border-[#00d9ff]/30 text-xs font-bold text-[#00d9ff] hover:bg-[#00d9ff]/10 active:scale-95 transition-all"
            >
              +1m
            </button>

            <button
              onClick={() => handleAddMinutes(activeTimer.id, 5)}
              className="px-3.5 py-2.5 rounded-2xl glass-card border border-[#00d9ff]/30 text-xs font-bold text-[#00d9ff] hover:bg-[#00d9ff]/10 active:scale-95 transition-all"
            >
              +5m
            </button>
          </div>
        </div>
      )}

      {/* Preset Chips Grid */}
      <div className="mb-5">
        <span className="text-xs text-white/60 font-medium block mb-2 px-1">
          Quick Preset Timers
        </span>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {TIMER_PRESETS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => handleStartPreset(preset)}
              className="glass-card p-2.5 rounded-2xl flex flex-col items-center justify-center border border-white/10 hover:border-[#00d9ff]/50 active:scale-95 transition-all group"
            >
              <span className="font-heading text-sm font-bold text-white group-hover:text-[#00d9ff]">
                {preset.label}
              </span>
              <span className="text-[9px] text-white/40">{preset.category}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Custom Timer Creator */}
      <div className="glass-card p-4 rounded-3xl border border-white/10 flex flex-col gap-3 mb-5">
        <span className="text-xs font-bold text-white flex items-center gap-1.5">
          <PlusCircle className="w-4 h-4 text-[#00d9ff]" /> Custom Duration Timer
        </span>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={customLabel}
            onChange={(e) => setCustomLabel(e.target.value)}
            placeholder="Timer Label (e.g., Tea Steep, Nap...)"
            className="flex-1 bg-white/05 border border-white/10 rounded-xl p-2.5 text-xs text-white outline-none placeholder:text-white/30"
          />

          <div className="flex items-center gap-1 bg-white/05 border border-white/10 rounded-xl p-1 text-xs">
            <input
              type="number"
              min={0}
              max={180}
              value={customMinutes}
              onChange={(e) => setCustomMinutes(Number(e.target.value))}
              className="w-10 bg-transparent text-center font-mono font-bold text-[#00d9ff] outline-none"
            />
            <span className="text-white/40 text-[10px]">m</span>
          </div>

          <button
            onClick={handleCreateCustomTimer}
            className="px-4 py-2.5 bg-[#00d9ff] text-[#0b1020] font-bold text-xs rounded-xl shadow-md hover:bg-[#00d9ff]/90 active:scale-95 transition-all"
          >
            Start
          </button>
        </div>
      </div>

      {/* Active Timers List */}
      {timers.length > 1 && (
        <div className="flex flex-col gap-2">
          <span className="text-xs text-white/60 font-medium px-1">
            Other Active Timers ({timers.length - 1})
          </span>
          {timers.map((t) => {
            if (t.id === activeTimer?.id) return null;
            return (
              <div
                key={t.id}
                onClick={() => setActiveTimerId(t.id)}
                className="glass-card p-3 rounded-2xl border border-white/10 flex items-center justify-between cursor-pointer hover:border-[#00d9ff]/40 transition-all"
              >
                <div>
                  <span className="text-xs font-semibold text-white block">{t.label}</span>
                  <span className="font-clock text-lg font-bold text-[#00d9ff]">
                    {formatTime(t.remainingSeconds)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTogglePlayPause(t.id);
                    }}
                    className="p-2 rounded-full bg-white/10 hover:bg-[#00d9ff] hover:text-[#0b1020] transition-colors"
                  >
                    {t.isRunning && !t.isPaused ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4 ml-0.5" />
                    )}
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteTimer(t.id);
                    }}
                    className="p-2 rounded-full hover:text-red-400 text-white/40 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
