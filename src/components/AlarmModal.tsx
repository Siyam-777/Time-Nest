import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  X,
  Check,
  Music,
  Bell,
  Volume2,
  Sliders,
  Upload,
  Play,
  Square,
  Sparkles,
  Zap,
  Repeat,
  AlertCircle,
} from 'lucide-react';
import { Alarm, CustomSound } from '../types';
import {
  BUILTIN_ALARM_SOUNDS,
  playSynthSound,
  playCustomAudio,
  stopAllSounds,
  playHapticSound,
} from '../utils/audioSynthesizer';
import { generateUUID } from '../utils/helpers';

interface AlarmModalProps {
  alarm?: Alarm | null;
  existingAlarms?: Alarm[];
  customSounds: CustomSound[];
  onSave: (alarmData: Omit<Alarm, 'id' | 'createdAt'>) => void;
  onAddCustomSound: (sound: CustomSound) => void;
  onClose: () => void;
}

const DAYS_MAP = [
  { label: 'S', name: 'Sun', index: 0 },
  { label: 'M', name: 'Mon', index: 1 },
  { label: 'T', name: 'Tue', index: 2 },
  { label: 'W', name: 'Wed', index: 3 },
  { label: 'T', name: 'Thu', index: 4 },
  { label: 'F', name: 'Fri', index: 5 },
  { label: 'S', name: 'Sat', index: 6 },
];

export const AlarmModal: React.FC<AlarmModalProps> = ({
  alarm,
  existingAlarms = [],
  customSounds,
  onSave,
  onAddCustomSound,
  onClose,
}) => {
  // Parse initial time
  const initialTime = alarm ? alarm.time : '06:30';
  const [hours, setHours] = useState<number>(
    Math.max(0, Math.min(23, parseInt(initialTime.split(':')[0] || '6', 10)))
  );
  const [minutes, setMinutes] = useState<number>(
    Math.max(0, Math.min(59, parseInt(initialTime.split(':')[1] || '30', 10)))
  );
  const [isAm, setIsAm] = useState<boolean>(hours < 12);

  const [label, setLabel] = useState(alarm ? alarm.label : 'Morning Ritual');
  const [repeatDays, setRepeatDays] = useState<number[]>(
    alarm ? alarm.repeatDays : [1, 2, 3, 4, 5]
  );
  const [soundId, setSoundId] = useState(alarm ? alarm.soundId : 'crystal_peak');
  const [snoozeMinutes, setSnoozeMinutes] = useState(alarm ? alarm.snoozeMinutes : 5);
  const [gradualVolume, setGradualVolume] = useState(alarm ? alarm.gradualVolume : true);
  const [vibration, setVibration] = useState(alarm ? alarm.vibration : true);
  const [smartAlarm, setSmartAlarm] = useState(alarm ? alarm.smartAlarm : true);
  const [favorite, setFavorite] = useState(alarm ? alarm.favorite : false);

  const [activeTab, setActiveTab] = useState<'settings' | 'sound' | 'custom_upload'>('settings');
  const [playingSoundId, setPlayingSoundId] = useState<string | null>(null);

  // Validation Error State
  const [validationError, setValidationError] = useState<string | null>(null);

  // Custom upload fields
  const [uploadName, setUploadName] = useState('');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadDataUrl, setUploadDataUrl] = useState<string | null>(null);
  const [trimStart, setTrimStart] = useState(0);
  const [fadeIn, setFadeIn] = useState(2);
  const [volume, setVolume] = useState(1.0);
  const [loop, setLoop] = useState(true);

  const toggleDay = (dayIndex: number) => {
    playHapticSound('click');
    setValidationError(null);
    setRepeatDays((prev) =>
      prev.includes(dayIndex) ? prev.filter((d) => d !== dayIndex) : [...prev, dayIndex]
    );
  };

  const setPresetDays = (type: 'weekdays' | 'weekends' | 'everyday' | 'none') => {
    playHapticSound('click');
    setValidationError(null);
    if (type === 'weekdays') setRepeatDays([1, 2, 3, 4, 5]);
    if (type === 'weekends') setRepeatDays([0, 6]);
    if (type === 'everyday') setRepeatDays([0, 1, 2, 3, 4, 5, 6]);
    if (type === 'none') setRepeatDays([]);
  };

  const handlePreviewSound = (sId: string) => {
    if (playingSoundId === sId) {
      stopAllSounds();
      setPlayingSoundId(null);
      return;
    }
    setPlayingSoundId(sId);
    setSoundId(sId);

    const custom = customSounds.find((cs) => cs.id === sId);
    if (custom) {
      playCustomAudio(
        custom.dataUrl,
        custom.trimStartSeconds,
        custom.fadeInSeconds,
        custom.volume,
        true
      );
    } else {
      playSynthSound(sId, 0.8, true);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // File validation: Size limit 15MB
    if (file.size > 15 * 1024 * 1024) {
      alert('File size exceeds 15MB limit. Please upload a smaller audio file.');
      return;
    }

    setUploadFile(file);
    setUploadName(file.name.replace(/\.[^/.]+$/, ''));

    const reader = new FileReader();
    reader.onload = (event) => {
      setUploadDataUrl(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveCustomSound = () => {
    if (!uploadDataUrl || !uploadName.trim()) return;

    const newSound: CustomSound = {
      id: generateUUID(),
      name: uploadName.trim().slice(0, 40),
      dataUrl: uploadDataUrl,
      fileName: uploadFile?.name || 'custom_audio',
      fileSize: uploadFile?.size || 0,
      trimStartSeconds: trimStart,
      fadeInSeconds: fadeIn,
      volume,
      loop,
      createdAt: Date.now(),
    };

    onAddCustomSound(newSound);
    setSoundId(newSound.id);
    setActiveTab('sound');
    handlePreviewSound(newSound.id);
  };

  const handleSaveAlarm = () => {
    setValidationError(null);

    // Validate Hours and Minutes
    const validHours = Math.max(0, Math.min(23, isNaN(hours) ? 0 : hours));
    const validMinutes = Math.max(0, Math.min(59, isNaN(minutes) ? 0 : minutes));
    const formattedTime = `${String(validHours).padStart(2, '0')}:${String(validMinutes).padStart(2, '0')}`;

    // Prevent duplicate alarms with identical time and repeat settings
    const targetDaysSorted = [...repeatDays].sort().join(',');
    const isDuplicate = existingAlarms.some((a) => {
      if (alarm && a.id === alarm.id) return false; // same alarm being edited
      const sameTime = a.time === formattedTime;
      const existingDaysSorted = [...a.repeatDays].sort().join(',');
      return sameTime && targetDaysSorted === existingDaysSorted;
    });

    if (isDuplicate) {
      setValidationError('An alarm with this exact time and repeat schedule already exists.');
      return;
    }

    stopAllSounds();
    playHapticSound('toggle');

    onSave({
      time: formattedTime,
      label: label.trim().slice(0, 50) || 'Alarm',
      enabled: true,
      repeatDays,
      soundId,
      snoozeMinutes: Math.max(1, Math.min(60, snoozeMinutes)),
      gradualVolume,
      vibration,
      smartAlarm,
      favorite,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        exit={{ y: 100 }}
        className="w-full max-w-md bg-[#0e1322] border border-white/10 rounded-t-3xl sm:rounded-3xl p-5 max-h-[90vh] overflow-y-auto text-white flex flex-col justify-between"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-[#00d9ff]" />
            <h2 className="font-heading text-lg font-bold">
              {alarm ? 'Edit Alarm' : 'New Alarm'}
            </h2>
          </div>
          <button
            onClick={() => {
              stopAllSounds();
              onClose();
            }}
            className="p-1.5 rounded-full hover:bg-white/10 text-white/60 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-white/05 rounded-xl p-1 my-3 border border-white/05">
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              activeTab === 'settings'
                ? 'bg-[#00d9ff] text-[#0b1020] shadow-md'
                : 'text-white/60 hover:text-white'
            }`}
          >
            Time & Details
          </button>
          <button
            onClick={() => setActiveTab('sound')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              activeTab === 'sound'
                ? 'bg-[#00d9ff] text-[#0b1020] shadow-md'
                : 'text-white/60 hover:text-white'
            }`}
          >
            Sound Library
          </button>
          <button
            onClick={() => setActiveTab('custom_upload')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              activeTab === 'custom_upload'
                ? 'bg-[#00d9ff] text-[#0b1020] shadow-md'
                : 'text-white/60 hover:text-white'
            }`}
          >
            Upload Custom
          </button>
        </div>

        {/* Validation Error Banner */}
        {validationError && (
          <div className="mb-3 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {/* TAB 1: SETTINGS */}
        {activeTab === 'settings' && (
          <div className="flex flex-col gap-4 py-2">
            {/* Time Selector Wheel/Inputs */}
            <div className="glass-card p-4 rounded-2xl flex flex-col items-center justify-center border border-[#00d9ff]/30">
              <div className="flex items-center gap-3">
                {/* Hours Input */}
                <div className="flex flex-col items-center">
                  <input
                    type="number"
                    min={0}
                    max={23}
                    value={hours}
                    onChange={(e) => {
                      const val = Math.max(0, Math.min(23, parseInt(e.target.value || '0', 10)));
                      setHours(val);
                      setIsAm(val < 12);
                      setValidationError(null);
                    }}
                    className="w-20 text-center font-clock text-4xl font-bold bg-white/05 border border-white/10 rounded-xl p-2 text-[#00d9ff] outline-none focus:border-[#00d9ff]"
                  />
                  <span className="text-[10px] text-white/40 uppercase mt-1">Hours</span>
                </div>

                <span className="font-clock text-4xl font-bold text-[#00d9ff] pb-5">:</span>

                {/* Minutes Input */}
                <div className="flex flex-col items-center">
                  <input
                    type="number"
                    min={0}
                    max={59}
                    value={minutes}
                    onChange={(e) => {
                      const val = Math.max(0, Math.min(59, parseInt(e.target.value || '0', 10)));
                      setMinutes(val);
                      setValidationError(null);
                    }}
                    className="w-20 text-center font-clock text-4xl font-bold bg-white/05 border border-white/10 rounded-xl p-2 text-[#00d9ff] outline-none focus:border-[#00d9ff]"
                  />
                  <span className="text-[10px] text-white/40 uppercase mt-1">Minutes</span>
                </div>

                {/* AM/PM Toggle */}
                <div className="flex flex-col gap-1 ml-2">
                  <button
                    onClick={() => {
                      setIsAm(true);
                      if (hours >= 12) setHours(hours - 12);
                      setValidationError(null);
                    }}
                    className={`px-3 py-1.5 rounded-lg font-heading text-xs font-bold transition-all ${
                      isAm
                        ? 'bg-[#00d9ff] text-[#0b1020] shadow-[0_0_12px_rgba(0,217,255,0.5)]'
                        : 'bg-white/05 text-white/40'
                    }`}
                  >
                    AM
                  </button>
                  <button
                    onClick={() => {
                      setIsAm(false);
                      if (hours < 12) setHours(hours + 12);
                      setValidationError(null);
                    }}
                    className={`px-3 py-1.5 rounded-lg font-heading text-xs font-bold transition-all ${
                      !isAm
                        ? 'bg-[#00d9ff] text-[#0b1020] shadow-[0_0_12px_rgba(0,217,255,0.5)]'
                        : 'bg-white/05 text-white/40'
                    }`}
                  >
                    PM
                  </button>
                </div>
              </div>

              {/* Quick time add buttons */}
              <div className="flex gap-2 mt-4 pt-3 border-t border-white/10 w-full justify-center">
                <button
                  onClick={() => {
                    setHours((h) => (h + 1) % 24);
                    setValidationError(null);
                  }}
                  className="px-2.5 py-1 rounded-full text-[11px] bg-white/05 hover:bg-white/10 text-white/80"
                >
                  +1 Hour
                </button>
                <button
                  onClick={() => {
                    setMinutes((m) => (m + 15) % 60);
                    setValidationError(null);
                  }}
                  className="px-2.5 py-1 rounded-full text-[11px] bg-white/05 hover:bg-white/10 text-white/80"
                >
                  +15 Mins
                </button>
                <button
                  onClick={() => {
                    setMinutes((m) => (m + 30) % 60);
                    setValidationError(null);
                  }}
                  className="px-2.5 py-1 rounded-full text-[11px] bg-white/05 hover:bg-white/10 text-white/80"
                >
                  +30 Mins
                </button>
              </div>
            </div>

            {/* Label Input */}
            <div className="glass-card p-3 rounded-xl flex items-center gap-3">
              <span className="text-xs text-white/50 w-16">Label:</span>
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Morning Ritual, Gym, Focus..."
                className="flex-1 bg-transparent text-sm font-semibold text-white outline-none placeholder:text-white/30"
              />
            </div>

            {/* Repeat Days */}
            <div className="glass-card p-3.5 rounded-xl flex flex-col gap-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-white/60 font-semibold flex items-center gap-1.5">
                  <Repeat className="w-3.5 h-3.5 text-[#00d9ff]" /> Repeat
                </span>
                <div className="flex gap-1">
                  <button
                    onClick={() => setPresetDays('weekdays')}
                    className="text-[10px] text-[#00d9ff] hover:underline"
                  >
                    Weekdays
                  </button>
                  <span className="text-white/20">•</span>
                  <button
                    onClick={() => setPresetDays('everyday')}
                    className="text-[10px] text-[#00d9ff] hover:underline"
                  >
                    Everyday
                  </button>
                </div>
              </div>

              <div className="flex justify-between gap-1 pt-1">
                {DAYS_MAP.map((day) => {
                  const isSelected = repeatDays.includes(day.index);
                  return (
                    <button
                      key={day.index}
                      onClick={() => toggleDay(day.index)}
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                        isSelected
                          ? 'bg-[#00d9ff] text-[#0b1020] shadow-[0_0_10px_rgba(0,217,255,0.4)]'
                          : 'bg-white/05 text-white/40 hover:bg-white/10'
                      }`}
                    >
                      {day.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Additional Features Toggles */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div
                onClick={() => setSmartAlarm(!smartAlarm)}
                className={`p-3 rounded-xl border flex items-center gap-2 cursor-pointer transition-all ${
                  smartAlarm
                    ? 'border-[#00d9ff]/50 bg-[#00d9ff]/10 text-white'
                    : 'border-white/10 bg-white/05 text-white/50'
                }`}
              >
                <Zap className="w-4 h-4 text-[#00d9ff]" />
                <div className="flex flex-col">
                  <span className="font-semibold">Smart Alarm</span>
                  <span className="text-[9px] text-white/40">Light sleep wake</span>
                </div>
              </div>

              <div
                onClick={() => setGradualVolume(!gradualVolume)}
                className={`p-3 rounded-xl border flex items-center gap-2 cursor-pointer transition-all ${
                  gradualVolume
                    ? 'border-[#00d9ff]/50 bg-[#00d9ff]/10 text-white'
                    : 'border-white/10 bg-white/05 text-white/50'
                }`}
              >
                <Volume2 className="w-4 h-4 text-[#00d9ff]" />
                <div className="flex flex-col">
                  <span className="font-semibold">Fade Volume</span>
                  <span className="text-[9px] text-white/40">Gently increases</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SOUND LIBRARY */}
        {activeTab === 'sound' && (
          <div className="flex flex-col gap-2 py-2 max-h-[50vh] overflow-y-auto pr-1">
            <span className="text-xs text-white/50 font-medium px-1">
              Select Sound ({BUILTIN_ALARM_SOUNDS.length + customSounds.length} available)
            </span>

            {/* Custom Sounds list */}
            {customSounds.map((cs) => (
              <div
                key={cs.id}
                onClick={() => setSoundId(cs.id)}
                className={`p-3 rounded-xl glass-card flex items-center justify-between border cursor-pointer transition-all ${
                  soundId === cs.id ? 'border-[#00d9ff] bg-[#00d9ff]/10' : 'border-white/10'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-[#00d9ff]/20 text-[#00d9ff]">
                    <Music className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-semibold text-xs text-white block">{cs.name}</span>
                    <span className="text-[10px] text-[#00d9ff]">Custom Sound</span>
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePreviewSound(cs.id);
                  }}
                  className="p-2 rounded-full bg-white/10 hover:bg-[#00d9ff] hover:text-[#0b1020] transition-colors"
                >
                  {playingSoundId === cs.id ? (
                    <Square className="w-3.5 h-3.5 fill-current" />
                  ) : (
                    <Play className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            ))}

            {/* Built-in Sounds */}
            {BUILTIN_ALARM_SOUNDS.map((s) => {
              const isSelected = soundId === s.id;
              const isPlaying = playingSoundId === s.id;

              return (
                <div
                  key={s.id}
                  onClick={() => setSoundId(s.id)}
                  className={`p-3 rounded-xl glass-card flex items-center justify-between border cursor-pointer transition-all ${
                    isSelected ? 'border-[#00d9ff] bg-[#00d9ff]/10' : 'border-white/10 hover:bg-white/05'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-white/10 text-[#00d9ff]">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-semibold text-xs text-white block">{s.name}</span>
                      <span className="text-[10px] text-white/40">{s.description}</span>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePreviewSound(s.id);
                    }}
                    className="p-2 rounded-full bg-white/10 hover:bg-[#00d9ff] hover:text-[#0b1020] transition-colors text-white"
                  >
                    {isPlaying ? (
                      <Square className="w-3.5 h-3.5 fill-current text-[#00d9ff]" />
                    ) : (
                      <Play className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 3: CUSTOM SOUND UPLOAD */}
        {activeTab === 'custom_upload' && (
          <div className="flex flex-col gap-3 py-2">
            <div className="glass-card p-4 rounded-2xl border border-dashed border-[#00d9ff]/40 flex flex-col items-center text-center">
              <Upload className="w-8 h-8 text-[#00d9ff] mb-2 animate-bounce" />
              <p className="font-semibold text-xs text-white mb-1">
                Upload MP3, WAV, OGG, AAC, M4A
              </p>
              <p className="text-[10px] text-white/40 mb-3">
                Trim start position, volume & loop parameters. Max 15MB.
              </p>

              <label className="px-4 py-2 bg-[#00d9ff] text-[#0b1020] font-bold text-xs rounded-xl cursor-pointer hover:bg-[#00d9ff]/90 transition-all">
                Choose Audio File
                <input
                  type="file"
                  accept="audio/*,.mp3,.wav,.ogg,.aac,.m4a"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              {uploadFile && (
                <span className="mt-2 text-[11px] text-[#00d9ff] font-mono">
                  {uploadFile.name} ({(uploadFile.size / 1024 / 1024).toFixed(2)} MB)
                </span>
              )}
            </div>

            {uploadDataUrl && (
              <div className="glass-card p-3 rounded-2xl flex flex-col gap-3 border border-white/10 text-xs">
                <div>
                  <label className="text-white/60 text-[10px] uppercase font-bold block mb-1">
                    Sound Name
                  </label>
                  <input
                    type="text"
                    value={uploadName}
                    onChange={(e) => setUploadName(e.target.value)}
                    className="w-full bg-white/05 border border-white/10 rounded-lg p-2 text-white outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-white/60 text-[10px] uppercase font-bold block mb-1">
                      Start Trim ({trimStart}s)
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={30}
                      value={trimStart}
                      onChange={(e) => setTrimStart(Number(e.target.value))}
                      className="w-full accent-[#00d9ff]"
                    />
                  </div>

                  <div>
                    <label className="text-white/60 text-[10px] uppercase font-bold block mb-1">
                      Fade In ({fadeIn}s)
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={10}
                      value={fadeIn}
                      onChange={(e) => setFadeIn(Number(e.target.value))}
                      className="w-full accent-[#00d9ff]"
                    />
                  </div>
                </div>

                <button
                  onClick={handleSaveCustomSound}
                  className="w-full py-2.5 bg-gradient-to-r from-[#00d9ff] to-[#0048cc] text-white font-bold rounded-xl flex items-center justify-center gap-1.5"
                >
                  <Check className="w-4 h-4" /> Save & Set as Alarm Sound
                </button>
              </div>
            )}
          </div>
        )}

        {/* Action Button Footer */}
        <div className="pt-3 border-t border-white/10 flex gap-2 mt-2">
          <button
            onClick={() => {
              stopAllSounds();
              onClose();
            }}
            className="flex-1 py-3 bg-white/05 hover:bg-white/10 text-white/70 font-semibold text-xs rounded-xl"
          >
            Cancel
          </button>
          <button
            onClick={handleSaveAlarm}
            className="flex-1 py-3 bg-gradient-to-r from-[#00d9ff] to-[#0048cc] text-white font-bold text-xs rounded-xl shadow-[0_0_20px_rgba(0,217,255,0.4)] hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-1.5"
          >
            <Check className="w-4 h-4" /> Save Alarm
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
