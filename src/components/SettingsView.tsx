import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Moon,
  Sun,
  Palette,
  Clock,
  Volume2,
  Download,
  Upload,
  RotateCcw,
  Globe,
  Sliders,
  Type,
  Check,
  Sparkles,
  Search,
  X,
  VolumeX,
  Play,
  Square,
  ChevronRight,
  Info,
  Calendar,
  Thermometer,
  ShieldCheck,
  Vibrate,
  MapPin,
  Clock3,
} from 'lucide-react';
import {
  AppSettings,
  ThemeMode,
  AccentColor,
  ClockFontStyle,
  ClockFontSize,
  TemperatureUnit,
  FirstDayOfWeek,
} from '../types';
import { SUPPORTED_LANGUAGES, translate } from '../utils/translations';
import { BUILTIN_ALARM_SOUNDS, playSynthSound, stopAllSounds, playHapticSound } from '../utils/audioSynthesizer';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onResetSettings: () => void;
  onImportSettings: (imported: AppSettings) => void;
}

const ACCENT_COLORS: { id: AccentColor; name: string; bg: string; hex: string }[] = [
  { id: 'cyan', name: 'Electric Cyan', bg: 'bg-[#00d9ff]', hex: '#00d9ff' },
  { id: 'blue', name: 'Royal Blue', bg: 'bg-[#0048cc]', hex: '#0048cc' },
  { id: 'purple', name: 'Violet Glow', bg: 'bg-[#9c27b0]', hex: '#9c27b0' },
  { id: 'emerald', name: 'Emerald', bg: 'bg-[#10b981]', hex: '#10b981' },
  { id: 'amber', name: 'Sunset Amber', bg: 'bg-[#f59e0b]', hex: '#f59e0b' },
];

const REGIONS = [
  { code: 'BD', name: 'Bangladesh', flag: '🇧🇩' },
  { code: 'US', name: 'United States', flag: '🇺🇸' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'IN', name: 'India', flag: '🇮🇳' },
  { code: 'SA', name: 'Saudi Arabia & Middle East', flag: '🇸🇦' },
  { code: 'ES', name: 'Spain & Latin America', flag: '🇪🇸' },
  { code: 'FR', name: 'France', flag: '🇫🇷' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵' },
  { code: 'KR', name: 'South Korea', flag: '🇰🇷' },
  { code: 'CN', name: 'China', flag: '🇨🇳' },
  { code: 'GLOBAL', name: 'Global Standard', flag: '🌐' },
];

const TIMEZONES = [
  { value: 'AUTO', label: 'Auto-Detect (Local)' },
  { value: 'Asia/Dhaka', label: 'Asia/Dhaka (GMT+6)' },
  { value: 'America/New_York', label: 'America/New_York (GMT-4)' },
  { value: 'Europe/London', label: 'Europe/London (GMT+1)' },
  { value: 'Asia/Kolkata', label: 'Asia/Kolkata (GMT+5:30)' },
  { value: 'Europe/Paris', label: 'Europe/Paris (GMT+2)' },
  { value: 'Asia/Tokyo', label: 'Asia/Tokyo (GMT+9)' },
  { value: 'Asia/Seoul', label: 'Asia/Seoul (GMT+9)' },
  { value: 'Asia/Shanghai', label: 'Asia/Shanghai (GMT+8)' },
  { value: 'UTC', label: 'UTC (Coordinated Universal Time)' },
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onResetSettings,
  onImportSettings,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importSuccess, setImportSuccess] = useState(false);

  // Searchable Language Modal state
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);
  const [langSearch, setLangSearch] = useState('');

  // Sound Preview state
  const [previewSoundId, setPreviewSoundId] = useState(settings.defaultAlarmSoundId || 'crystal_peak');
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);

  // Helper translation
  const t = (key: string) => translate(key, settings.language);

  // Filter languages for search modal
  const filteredLanguages = SUPPORTED_LANGUAGES.filter((l) => {
    const q = langSearch.toLowerCase();
    return (
      l.name.toLowerCase().includes(q) ||
      l.nativeName.toLowerCase().includes(q) ||
      l.code.toLowerCase().includes(q)
    );
  });

  const currentLang =
    SUPPORTED_LANGUAGES.find((l) => l.code === settings.language) ||
    (settings.language?.startsWith('bn')
      ? SUPPORTED_LANGUAGES.find((l) => l.code === 'bn')
      : SUPPORTED_LANGUAGES[0]);

  // Handle previewing sound
  const handleToggleSoundPreview = () => {
    if (isPlayingPreview) {
      stopAllSounds();
      setIsPlayingPreview(false);
    } else {
      playSynthSound(previewSoundId, settings.soundVolume / 100, true);
      setIsPlayingPreview(true);
    }
  };

  const handleExportJSON = () => {
    playHapticSound('click');
    const dataStr =
      'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(settings, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `timenest_settings_backup_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed && typeof parsed === 'object') {
          onImportSettings(parsed as AppSettings);
          setImportSuccess(true);
          setTimeout(() => setImportSuccess(false), 3000);
        }
      } catch (err) {
        alert('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      className={`w-full max-w-md mx-auto flex flex-col px-5 pt-3 pb-32 text-white select-none ${
        settings.language === 'bn' ? 'font-bengali' : ''
      }`}
    >
      {/* Title */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white flex items-center gap-2">
            {t('settings_title')} <Sliders className="w-5 h-5 text-[#00d9ff]" />
          </h1>
          <p className="text-xs text-white/50">Customization & Precision Controls</p>
        </div>

        <div className="px-3 py-1 rounded-full glass-card border border-[#00d9ff]/30 text-[10px] font-mono text-[#00d9ff] flex items-center gap-1">
          <span>{currentLang?.flag}</span>
          <span>{currentLang?.code.toUpperCase()}</span>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {/* SECTION 1: LANGUAGE & LOCALIZATION */}
        <div className="glass-card p-4 rounded-3xl border border-white/10 flex flex-col gap-3">
          <span className="text-xs font-bold text-[#00d9ff] uppercase tracking-wider flex items-center gap-1.5">
            <Globe className="w-4 h-4" /> Language & Regional Defaults
          </span>

          {/* Searchable App Language Trigger Button */}
          <button
            onClick={() => {
              playHapticSound('click');
              setIsLanguageModalOpen(true);
            }}
            className="w-full p-3 rounded-2xl bg-white/05 hover:bg-white/10 border border-white/10 flex items-center justify-between transition-all group"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{currentLang?.flag || '🌐'}</span>
              <div className="flex flex-col text-left">
                <span className="text-xs font-bold text-white group-hover:text-[#00d9ff] transition-colors">
                  {currentLang?.nativeName}
                </span>
                <span className="text-[10px] text-white/50">{t('app_language')}</span>
              </div>
            </div>

            <div className="flex items-center gap-1 text-xs text-[#00d9ff] font-semibold">
              <span>Change</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </button>

          {/* Region Picker */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-white/05 border border-white/05">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#00d9ff]" />
              <span className="text-xs font-semibold text-white">{t('region_label')}</span>
            </div>
            <select
              value={settings.region || 'BD'}
              onChange={(e) => {
                playHapticSound('click');
                onUpdateSettings({ region: e.target.value });
              }}
              className="bg-[#0e1322] border border-white/20 rounded-xl px-2.5 py-1 text-xs text-[#00d9ff] font-bold outline-none max-w-[160px]"
            >
              {REGIONS.map((r) => (
                <option key={r.code} value={r.code}>
                  {r.flag} {r.name}
                </option>
              ))}
            </select>
          </div>

          {/* Time Zone Picker */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-white/05 border border-white/05">
            <div className="flex items-center gap-2">
              <Clock3 className="w-4 h-4 text-[#00d9ff]" />
              <span className="text-xs font-semibold text-white">{t('timezone_select')}</span>
            </div>
            <select
              value={settings.timeZone || 'AUTO'}
              onChange={(e) => {
                playHapticSound('click');
                onUpdateSettings({ timeZone: e.target.value });
              }}
              className="bg-[#0e1322] border border-white/20 rounded-xl px-2.5 py-1 text-xs text-[#00d9ff] font-bold outline-none max-w-[160px] truncate"
            >
              {TIMEZONES.map((tz) => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* SECTION 2: DYNAMIC COLOR & THEME */}
        <div className="glass-card p-4 rounded-3xl border border-white/10 flex flex-col gap-3">
          <span className="text-xs font-bold text-[#00d9ff] uppercase tracking-wider flex items-center gap-1.5">
            <Palette className="w-4 h-4" /> {t('dynamic_color_theme')}
          </span>

          {/* Theme Mode Selector */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            <button
              onClick={() => {
                playHapticSound('click');
                onUpdateSettings({ theme: 'midnight' });
              }}
              className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all ${
                settings.theme === 'midnight'
                  ? 'border-[#00d9ff] bg-[#00d9ff]/10 text-white font-bold shadow-[0_0_12px_rgba(0,217,255,0.3)]'
                  : 'border-white/10 bg-white/05 text-white/60 hover:text-white'
              }`}
            >
              <Moon className="w-4 h-4 text-[#00d9ff]" />
              <span className="text-xs">Midnight</span>
            </button>

            <button
              onClick={() => {
                playHapticSound('click');
                onUpdateSettings({ theme: 'oled' });
              }}
              className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all ${
                settings.theme === 'oled'
                  ? 'border-[#00d9ff] bg-[#00d9ff]/10 text-white font-bold shadow-[0_0_12px_rgba(0,217,255,0.3)]'
                  : 'border-white/10 bg-white/05 text-white/60 hover:text-white'
              }`}
            >
              <span className="w-4 h-4 rounded-full bg-black border border-white/40 block" />
              <span className="text-xs">OLED Black</span>
            </button>

            <button
              onClick={() => {
                playHapticSound('click');
                onUpdateSettings({ theme: 'light' });
              }}
              className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all ${
                settings.theme === 'light'
                  ? 'border-[#00d9ff] bg-[#00d9ff]/10 text-white font-bold shadow-[0_0_12px_rgba(0,217,255,0.3)]'
                  : 'border-white/10 bg-white/05 text-white/60 hover:text-white'
              }`}
            >
              <Sun className="w-4 h-4 text-amber-400" />
              <span className="text-xs">Light</span>
            </button>
          </div>

          {/* Accent Color Palette */}
          <div className="pt-2 border-t border-white/10">
            <span className="text-[11px] text-white/60 font-semibold block mb-2">Accent Highlight Color</span>
            <div className="flex items-center justify-between px-2">
              {ACCENT_COLORS.map((col) => (
                <button
                  key={col.id}
                  onClick={() => {
                    playHapticSound('click');
                    onUpdateSettings({ accentColor: col.id });
                  }}
                  className={`w-9 h-9 rounded-full ${col.bg} flex items-center justify-center transition-transform ${
                    settings.accentColor === col.id
                      ? 'scale-125 border-2 border-white shadow-[0_0_15px_rgba(0,217,255,0.6)]'
                      : 'hover:scale-110 opacity-70 hover:opacity-100'
                  }`}
                  title={col.name}
                >
                  {settings.accentColor === col.id && <Check className="w-4 h-4 text-white drop-shadow" />}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* SECTION 3: CLOCK TYPOGRAPHY & DISPLAY */}
        <div className="glass-card p-4 rounded-3xl border border-white/10 flex flex-col gap-3">
          <span className="text-xs font-bold text-[#00d9ff] uppercase tracking-wider flex items-center gap-1.5">
            <Type className="w-4 h-4" /> Clock Typography & Format
          </span>

          {/* Clock Font Style Selector */}
          <div className="flex flex-col gap-1.5 p-3 rounded-2xl bg-white/05 border border-white/05">
            <span className="text-xs font-semibold text-white">{t('clock_font_style')}</span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 pt-1">
              {[
                { id: 'jetbrains', label: 'JetBrains', font: 'font-mono' },
                { id: 'space', label: 'Space Grotesk', font: 'font-heading' },
                { id: 'jakarta', label: 'Jakarta Sans', font: 'font-sans' },
                { id: 'digital', label: 'Chrono Digital', font: 'font-clock' },
                { id: 'bengali', label: 'বাংলা Unicode', font: 'font-bengali' },
              ].map((style) => (
                <button
                  key={style.id}
                  onClick={() => {
                    playHapticSound('click');
                    onUpdateSettings({ clockFontStyle: style.id as ClockFontStyle });
                  }}
                  className={`px-2.5 py-2 rounded-xl text-xs border transition-all ${style.font} ${
                    settings.clockFontStyle === style.id
                      ? 'border-[#00d9ff] bg-[#00d9ff]/15 text-[#00d9ff] font-bold'
                      : 'border-white/10 bg-white/05 text-white/70 hover:text-white'
                  }`}
                >
                  {style.label}
                </button>
              ))}
            </div>
          </div>

          {/* Clock Font Size Selector */}
          <div className="flex flex-col gap-1.5 p-3 rounded-2xl bg-white/05 border border-white/05">
            <span className="text-xs font-semibold text-white">{t('clock_font_size')}</span>
            <div className="grid grid-cols-4 gap-1.5 pt-1">
              {(['compact', 'standard', 'large', 'huge'] as ClockFontSize[]).map((size) => (
                <button
                  key={size}
                  onClick={() => {
                    playHapticSound('click');
                    onUpdateSettings({ clockFontSize: size });
                  }}
                  className={`py-2 rounded-xl text-xs capitalize border transition-all ${
                    settings.clockFontSize === size
                      ? 'border-[#00d9ff] bg-[#00d9ff]/15 text-[#00d9ff] font-bold'
                      : 'border-white/10 bg-white/05 text-white/70 hover:text-white'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* 24-Hour Format Toggle */}
          <div
            onClick={() => {
              playHapticSound('toggle');
              onUpdateSettings({ is24Hour: !settings.is24Hour });
            }}
            className="flex items-center justify-between p-3 rounded-2xl bg-white/05 hover:bg-white/10 cursor-pointer transition-all border border-white/05"
          >
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-white">24-Hour Format</span>
              <span className="text-[10px] text-white/40">
                {settings.is24Hour ? 'Using 14:30 display' : 'Using 02:30 PM display'}
              </span>
            </div>

            <div
              className={`w-11 h-6 rounded-full p-1 transition-all flex items-center ${
                settings.is24Hour ? 'bg-[#00d9ff] justify-end' : 'bg-white/20 justify-start'
              }`}
            >
              <div className="w-4 h-4 rounded-full bg-[#0b1020]" />
            </div>
          </div>

          {/* Temperature Unit */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-white/05 border border-white/05">
            <div className="flex items-center gap-2">
              <Thermometer className="w-4 h-4 text-[#00d9ff]" />
              <span className="text-xs font-semibold text-white">{t('temp_unit')}</span>
            </div>
            <div className="flex rounded-xl bg-[#0e1322] p-1 border border-white/10">
              {(['C', 'F'] as TemperatureUnit[]).map((u) => (
                <button
                  key={u}
                  onClick={() => {
                    playHapticSound('click');
                    onUpdateSettings({ temperatureUnit: u });
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    (settings.temperatureUnit || 'C') === u
                      ? 'bg-[#00d9ff] text-[#0b1020] shadow-md'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  °{u}
                </button>
              ))}
            </div>
          </div>

          {/* First Day of Week */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-white/05 border border-white/05">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#00d9ff]" />
              <span className="text-xs font-semibold text-white">{t('first_day_of_week')}</span>
            </div>
            <select
              value={settings.firstDayOfWeek || 'sunday'}
              onChange={(e) => {
                playHapticSound('click');
                onUpdateSettings({ firstDayOfWeek: e.target.value as FirstDayOfWeek });
              }}
              className="bg-[#0e1322] border border-white/20 rounded-xl px-2.5 py-1 text-xs text-[#00d9ff] font-bold outline-none"
            >
              <option value="sunday">Sunday</option>
              <option value="monday">Monday</option>
              <option value="saturday">Saturday</option>
            </select>
          </div>
        </div>

        {/* SECTION 4: AUDIO & SOUND PREVIEW */}
        <div className="glass-card p-4 rounded-3xl border border-white/10 flex flex-col gap-3">
          <span className="text-xs font-bold text-[#00d9ff] uppercase tracking-wider flex items-center gap-1.5">
            <Volume2 className="w-4 h-4" /> Sound & Feedback Controls
          </span>

          {/* Volume Slider */}
          <div className="flex flex-col gap-1.5 p-3 rounded-2xl bg-white/05 border border-white/05">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-white">Alarm Master Volume</span>
              <span className="font-mono text-[#00d9ff] font-bold">{settings.soundVolume}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={settings.soundVolume}
              onChange={(e) => onUpdateSettings({ soundVolume: Number(e.target.value) })}
              className="w-full accent-[#00d9ff]"
            />
          </div>

          {/* Sound Preview Player */}
          <div className="flex flex-col gap-2 p-3 rounded-2xl bg-white/05 border border-white/05">
            <span className="text-xs font-semibold text-white flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#00d9ff]" /> {t('sound_preview')}
            </span>

            <div className="flex items-center gap-2">
              <select
                value={previewSoundId}
                onChange={(e) => {
                  setPreviewSoundId(e.target.value);
                  if (isPlayingPreview) {
                    playSynthSound(e.target.value, settings.soundVolume / 100, true);
                  }
                }}
                className="flex-1 bg-[#0e1322] border border-white/20 rounded-xl px-2.5 py-2 text-xs text-[#00d9ff] font-bold outline-none"
              >
                {BUILTIN_ALARM_SOUNDS.map((snd) => (
                  <option key={snd.id} value={snd.id}>
                    {snd.name} ({snd.category})
                  </option>
                ))}
              </select>

              <button
                onClick={handleToggleSoundPreview}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  isPlayingPreview
                    ? 'bg-rose-500 text-white animate-pulse shadow-[0_0_15px_rgba(244,63,94,0.5)]'
                    : 'bg-[#00d9ff] text-[#0b1020] hover:bg-[#00d9ff]/90'
                }`}
              >
                {isPlayingPreview ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" /> {t('stop_preview')}
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" /> {t('play_preview')}
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Haptic Feedback Toggle */}
          <div
            onClick={() => {
              playHapticSound('toggle');
              onUpdateSettings({ hapticFeedback: !settings.hapticFeedback });
            }}
            className="flex items-center justify-between p-3 rounded-2xl bg-white/05 hover:bg-white/10 cursor-pointer transition-all border border-white/05"
          >
            <div className="flex items-center gap-2">
              <Vibrate className="w-4 h-4 text-[#00d9ff]" />
              <span className="text-xs font-semibold text-white">{t('haptic_feedback')}</span>
            </div>

            <div
              className={`w-11 h-6 rounded-full p-1 transition-all flex items-center ${
                settings.hapticFeedback !== false ? 'bg-[#00d9ff] justify-end' : 'bg-white/20 justify-start'
              }`}
            >
              <div className="w-4 h-4 rounded-full bg-[#0b1020]" />
            </div>
          </div>
        </div>

        {/* SECTION 5: BACKUP, RESTORE & DATA */}
        <div className="glass-card p-4 rounded-3xl border border-white/10 flex flex-col gap-3">
          <span className="text-xs font-bold text-[#00d9ff] uppercase tracking-wider flex items-center gap-1.5">
            <Download className="w-4 h-4" /> {t('backup_restore')}
          </span>

          <p className="text-[11px] text-white/50">
            Export your settings, custom audio files, and alarms configuration to a JSON backup file.
          </p>

          <div className="flex gap-2">
            <button
              onClick={handleExportJSON}
              className="flex-1 py-3 bg-white/10 hover:bg-white/20 font-bold text-xs rounded-2xl flex items-center justify-center gap-1.5 transition-all text-white border border-white/10"
            >
              <Download className="w-4 h-4 text-[#00d9ff]" /> Export JSON
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 py-3 bg-white/10 hover:bg-white/20 font-bold text-xs rounded-2xl flex items-center justify-center gap-1.5 transition-all text-white border border-white/10"
            >
              <Upload className="w-4 h-4 text-[#00d9ff]" /> Import JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImportJSON}
              className="hidden"
            />
          </div>

          {importSuccess && (
            <span className="text-xs text-emerald-400 font-bold text-center block">
              ✓ Settings & Alarms successfully restored!
            </span>
          )}
        </div>

        {/* SECTION 6: ABOUT TIMENEST */}
        <div className="glass-card p-4 rounded-3xl border border-white/10 flex flex-col gap-3">
          <span className="text-xs font-bold text-[#00d9ff] uppercase tracking-wider flex items-center gap-1.5">
            <Info className="w-4 h-4" /> {t('about_timenest')}
          </span>

          <div className="flex flex-col gap-1 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white text-sm">TimeNest Flagship Chrono</span>
              <span className="px-2 py-0.5 rounded-full bg-[#00d9ff]/20 text-[#00d9ff] font-mono font-bold text-[10px]">
                v2.4.0
              </span>
            </div>
            <p className="text-white/60 text-[11px] italic mt-0.5">
              "Every second matters in your journey."
            </p>
          </div>

          <div className="pt-2 border-t border-white/10 flex flex-col gap-1 text-[11px] text-white/50">
            <div className="flex justify-between">
              <span>Supported Languages</span>
              <span className="text-white font-bold">11 Languages</span>
            </div>
            <div className="flex justify-between">
              <span>Bengali Unicode Support</span>
              <span className="text-emerald-400 font-bold">✓ Enabled</span>
            </div>
            <div className="flex justify-between">
              <span>Smart Audio Synthesizer</span>
              <span className="text-white font-bold">Web Audio API</span>
            </div>
          </div>
        </div>

        {/* Reset Settings Button */}
        <button
          onClick={() => {
            playHapticSound('click');
            if (confirm('Reset all settings and restore default configuration?')) {
              onResetSettings();
            }
          }}
          className="w-full py-3.5 bg-rose-500/10 border border-rose-500/30 text-rose-400 font-bold text-xs rounded-2xl hover:bg-rose-500/20 transition-all flex items-center justify-center gap-1.5 mt-1"
        >
          <RotateCcw className="w-4 h-4" /> {t('reset_settings')}
        </button>

        <div className="text-center pt-2 pb-4 text-[10px] text-white/30 font-mono">
          TimeNest Flagship Edition • Build 2026.08
        </div>
      </div>

      {/* Searchable Language Modal Sheet */}
      <AnimatePresence>
        {isLanguageModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[1000] bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: 100 }}
              animate={{ y: 0 }}
              exit={{ y: 100 }}
              className="w-full max-w-md bg-[#0e1322] border border-white/15 rounded-t-3xl sm:rounded-3xl p-5 flex flex-col max-h-[85vh] text-white shadow-2xl"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Globe className="w-5 h-5 text-[#00d9ff]" />
                  <h3 className="font-heading text-lg font-bold text-white">Select Language</h3>
                </div>

                <button
                  onClick={() => setIsLanguageModalOpen(false)}
                  className="p-2 rounded-full hover:bg-white/10 text-white/60 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Search Box */}
              <div className="relative mb-3">
                <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={langSearch}
                  onChange={(e) => setLangSearch(e.target.value)}
                  placeholder={t('search_language')}
                  className="w-full pl-10 pr-4 py-2.5 bg-white/05 border border-white/10 rounded-2xl text-xs text-white placeholder:text-white/30 outline-none focus:border-[#00d9ff]/60 transition-colors"
                />
              </div>

              {/* Language List */}
              <div className="flex flex-col gap-1.5 overflow-y-auto pr-1 max-h-[50vh]">
                {filteredLanguages.map((lang) => {
                  const isSelected = settings.language === lang.code;

                  return (
                    <button
                      key={lang.code}
                      onClick={() => {
                        playHapticSound('toggle');
                        onUpdateSettings({ language: lang.code });
                        setIsLanguageModalOpen(false);
                      }}
                      className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all ${
                        isSelected
                          ? 'border-[#00d9ff] bg-[#00d9ff]/15 text-white font-bold shadow-[0_0_12px_rgba(0,217,255,0.2)]'
                          : 'border-white/05 bg-white/05 hover:bg-white/10 text-white/80'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{lang.flag}</span>
                        <div className="flex flex-col text-left">
                          <span className="text-xs font-bold text-white">{lang.nativeName}</span>
                          <span className="text-[10px] text-white/40">{lang.name}</span>
                        </div>
                      </div>

                      {isSelected && (
                        <span className="w-6 h-6 rounded-full bg-[#00d9ff] text-[#0b1020] flex items-center justify-center font-bold">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                      )}
                    </button>
                  );
                })}

                {filteredLanguages.length === 0 && (
                  <div className="py-8 text-center text-xs text-white/40">No languages match your search.</div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
