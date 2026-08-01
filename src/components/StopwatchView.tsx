import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Play,
  Pause,
  RotateCcw,
  Flag,
  Download,
  Copy,
  Trophy,
  BarChart2,
  Check,
  TimerReset,
  Sparkles,
} from 'lucide-react';
import { StopwatchLap } from '../types';
import { playHapticSound } from '../utils/audioSynthesizer';

export const StopwatchView: React.FC = () => {
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [laps, setLaps] = useState<StopwatchLap[]>([]);
  const [copied, setCopied] = useState<boolean>(false);

  const requestRef = useRef<number | null>(null);
  const previousTimeRef = useRef<number | null>(null);

  const animateStopwatch = (time: number) => {
    if (previousTimeRef.current !== null) {
      const deltaTime = time - previousTimeRef.current;
      setElapsedMs((prev) => prev + deltaTime);
    }
    previousTimeRef.current = time;
    requestRef.current = requestAnimationFrame(animateStopwatch);
  };

  useEffect(() => {
    if (isRunning) {
      previousTimeRef.current = performance.now();
      requestRef.current = requestAnimationFrame(animateStopwatch);
    } else {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      previousTimeRef.current = null;
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isRunning]);

  const handleStartStop = () => {
    playHapticSound('toggle');
    setIsRunning(!isRunning);
  };

  const handleLap = () => {
    if (!isRunning && elapsedMs === 0) return;
    playHapticSound('lap');

    const previousTotal = laps.length > 0 ? laps[0].totalMs : 0;
    const lapMs = elapsedMs - previousTotal;
    const previousLapMs = laps.length > 0 ? laps[0].lapMs : lapMs;
    const deltaMs = lapMs - previousLapMs;

    const newLap: StopwatchLap = {
      lapNumber: laps.length + 1,
      totalMs: elapsedMs,
      lapMs,
      deltaMs,
    };

    setLaps((prev) => [newLap, ...prev]);
  };

  const handleReset = () => {
    playHapticSound('click');
    setIsRunning(false);
    setElapsedMs(0);
    setLaps([]);
  };

  // Time Formatter (Minutes : Seconds . Milliseconds)
  const formatTimeParts = (msTotal: number) => {
    const mins = Math.floor(msTotal / 60000);
    const secs = Math.floor((msTotal % 60000) / 1000);
    const ms = Math.floor((msTotal % 1000) / 10); // 2 digits precision e.g. 00-99

    return {
      mins: String(mins).padStart(2, '0'),
      secs: String(secs).padStart(2, '0'),
      ms: String(ms).padStart(2, '0'),
    };
  };

  const currentFormatted = formatTimeParts(elapsedMs);

  // Identify Best and Worst Laps
  let minLapMs = Infinity;
  let maxLapMs = -Infinity;
  if (laps.length > 1) {
    laps.forEach((l) => {
      if (l.lapMs < minLapMs) minLapMs = l.lapMs;
      if (l.lapMs > maxLapMs) maxLapMs = l.lapMs;
    });
  }

  // Export CSV
  const handleExportCSV = () => {
    playHapticSound('click');
    if (laps.length === 0) return;

    let csvContent = 'data:text/csv;charset=utf-8,Lap,Lap Time (ms),Total Time (ms)\n';
    laps.forEach((l) => {
      csvContent += `${l.lapNumber},${l.lapMs},${l.totalMs}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `timenest_stopwatch_laps_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Copy Laps
  const handleCopyLaps = () => {
    playHapticSound('click');
    if (laps.length === 0) return;

    let text = 'TimeNest Stopwatch Laps:\n';
    laps.forEach((l) => {
      const p = formatTimeParts(l.lapMs);
      text += `Lap ${l.lapNumber}: ${p.mins}:${p.secs}.${p.ms}\n`;
    });

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-md mx-auto flex flex-col px-5 pt-3 pb-32 text-white select-none">
      {/* Title */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white flex items-center gap-2">
            Stopwatch <TimerReset className="w-5 h-5 text-[#00d9ff]" />
          </h1>
          <p className="text-xs text-white/50">Sports-grade millisecond precision</p>
        </div>

        {laps.length > 0 && (
          <div className="flex gap-1.5">
            <button
              onClick={handleCopyLaps}
              className="p-2 rounded-xl glass-card border border-white/10 hover:text-[#00d9ff] transition-all text-xs"
              title="Copy Laps"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
            <button
              onClick={handleExportCSV}
              className="p-2 rounded-xl glass-card border border-white/10 hover:text-[#00d9ff] transition-all text-xs"
              title="Export CSV"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Primary Giant Stopwatch Display */}
      <div className="glass-card p-6 rounded-3xl border border-[#00d9ff]/30 flex flex-col items-center justify-center relative overflow-hidden mb-5 my-auto">
        {/* Animated Glow Halo */}
        <div
          className={`absolute inset-0 bg-gradient-to-br from-[#00d9ff]/10 via-transparent to-[#0048cc]/10 blur-xl transition-opacity duration-500 ${
            isRunning ? 'opacity-100 animate-pulse' : 'opacity-30'
          }`}
        />

        <div className="relative z-10 flex flex-col items-center py-4">
          <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#00d9ff] px-3 py-1 rounded-full bg-[#00d9ff]/10 mb-2 border border-[#00d9ff]/30">
            {isRunning ? 'PRECISION MODE RUNNING' : 'STOPWATCH READY'}
          </span>

          <div className="flex items-baseline justify-center">
            {/* Minutes & Seconds */}
            <span className="font-clock text-5xl sm:text-6xl font-bold text-white time-glow tracking-tight tabular-nums">
              {currentFormatted.mins}:{currentFormatted.secs}
            </span>
            {/* Milliseconds */}
            <span className="font-clock text-2xl sm:text-3xl font-bold text-[#00d9ff] tabular-nums ml-1">
              .{currentFormatted.ms}
            </span>
          </div>

          <span className="text-xs text-white/40 mt-1 font-mono">
            Current Lap:{' '}
            {laps.length > 0
              ? formatTimeParts(elapsedMs - laps[0].totalMs).mins +
                ':' +
                formatTimeParts(elapsedMs - laps[0].totalMs).secs +
                '.' +
                formatTimeParts(elapsedMs - laps[0].totalMs).ms
              : `${currentFormatted.mins}:${currentFormatted.secs}.${currentFormatted.ms}`}
          </span>
        </div>

        {/* Primary Controls Row */}
        <div className="flex items-center gap-4 mt-2 relative z-10">
          <button
            onClick={handleLap}
            disabled={!isRunning && elapsedMs === 0}
            className="px-5 py-3 rounded-2xl glass-card border border-white/20 text-white font-bold text-xs hover:bg-white/10 active:scale-95 disabled:opacity-30 transition-all flex items-center gap-1.5"
          >
            <Flag className="w-4 h-4 text-[#00d9ff]" />
            <span>Lap</span>
          </button>

          <button
            onClick={handleStartStop}
            className={`p-5 rounded-full font-bold shadow-xl active:scale-95 transition-all text-[#0b1020] ${
              isRunning
                ? 'bg-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.5)]'
                : 'bg-gradient-to-r from-[#00d9ff] to-[#0048cc] shadow-[0_0_20px_rgba(0,217,255,0.5)]'
            }`}
          >
            {isRunning ? (
              <Pause className="w-6 h-6 stroke-[3]" />
            ) : (
              <Play className="w-6 h-6 stroke-[3] ml-0.5" />
            )}
          </button>

          <button
            onClick={handleReset}
            disabled={elapsedMs === 0}
            className="px-5 py-3 rounded-2xl glass-card border border-white/20 text-white/80 font-bold text-xs hover:bg-white/10 active:scale-95 disabled:opacity-30 transition-all flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4 text-white/60" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Laps Visualization Chart */}
      {laps.length >= 2 && (
        <div className="glass-card p-3.5 rounded-2xl border border-white/10 mb-4">
          <div className="flex items-center justify-between text-xs text-white/60 mb-2">
            <span className="font-semibold flex items-center gap-1">
              <BarChart2 className="w-3.5 h-3.5 text-[#00d9ff]" /> Lap Time Distribution
            </span>
            <span className="text-[10px] text-white/40">{laps.length} Laps</span>
          </div>

          {/* SVG Bar Graph */}
          <div className="h-16 w-full flex items-end gap-1.5 pt-2 px-1">
            {laps
              .slice()
              .reverse()
              .map((lap) => {
                const isBest = lap.lapMs === minLapMs;
                const isWorst = lap.lapMs === maxLapMs;
                const maxRange = Math.max(...laps.map((l) => l.lapMs), 1);
                const heightPercent = Math.max(15, (lap.lapMs / maxRange) * 100);

                return (
                  <div key={lap.lapNumber} className="flex-1 flex flex-col items-center gap-1 group">
                    <div
                      className={`w-full rounded-t-md transition-all ${
                        isBest
                          ? 'bg-[#00d9ff] shadow-[0_0_8px_rgba(0,217,255,0.8)]'
                          : isWorst
                          ? 'bg-rose-500/80'
                          : 'bg-white/20 group-hover:bg-white/40'
                      }`}
                      style={{ height: `${heightPercent}%` }}
                    />
                    <span className="text-[8px] text-white/40 font-mono">L{lap.lapNumber}</span>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Laps List */}
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center px-2 text-xs text-white/50 font-semibold uppercase tracking-wider">
          <span>Lap</span>
          <span>Split Time</span>
          <span>Total Time</span>
        </div>

        <div className="flex flex-col gap-1.5 max-h-[30vh] overflow-y-auto pr-1">
          <AnimatePresence>
            {laps.map((lap) => {
              const pLap = formatTimeParts(lap.lapMs);
              const pTotal = formatTimeParts(lap.totalMs);
              const isBest = laps.length > 1 && lap.lapMs === minLapMs;
              const isWorst = laps.length > 1 && lap.lapMs === maxLapMs;

              return (
                <motion.div
                  key={lap.lapNumber}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`glass-card px-3.5 py-2.5 rounded-xl border flex items-center justify-between text-xs transition-all ${
                    isBest
                      ? 'border-[#00d9ff]/60 bg-[#00d9ff]/10 text-white'
                      : isWorst
                      ? 'border-rose-500/40 bg-rose-500/05 text-white/80'
                      : 'border-white/05 hover:bg-white/05 text-white/80'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-white/50 font-bold">
                      #{String(lap.lapNumber).padStart(2, '0')}
                    </span>
                    {isBest && (
                      <span className="text-[9px] font-bold text-[#00d9ff] uppercase tracking-wider flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#00d9ff]/20">
                        <Trophy className="w-3 h-3" /> Best
                      </span>
                    )}
                  </div>

                  <span className="font-clock font-bold text-white tabular-nums">
                    {pLap.mins}:{pLap.secs}.{pLap.ms}
                  </span>

                  <span className="font-clock text-white/50 tabular-nums">
                    {pTotal.mins}:{pTotal.secs}.{pTotal.ms}
                  </span>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {laps.length === 0 && (
            <div className="py-8 text-center text-xs text-white/30 glass-card rounded-2xl border-dashed border-white/10">
              Tap "Start" then "Lap" to record splits.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
