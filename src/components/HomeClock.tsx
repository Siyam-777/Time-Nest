import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Sun, Moon, Sunrise, CloudSun, MapPin, AlarmClock, Globe, Sparkles } from 'lucide-react';
import { AppSettings, Alarm } from '../types';
import { translate } from '../utils/translations';

interface HomeClockProps {
  settings: AppSettings;
  alarms: Alarm[];
  onNavigateToAlarms: () => void;
  onUpdateUserName: (name: string) => void;
}

const CITIES = [
  { name: 'Dhaka, Bangladesh', tempC: 28, tempF: 82, condition: 'Clear Sky', icon: 'sun' },
  { name: 'New York, USA', tempC: 22, tempF: 72, condition: 'Sunny', icon: 'sun' },
  { name: 'London, UK', tempC: 18, tempF: 64, condition: 'Partly Cloudy', icon: 'cloud-sun' },
  { name: 'Tokyo, Japan', tempC: 24, tempF: 75, condition: 'Clear Night', icon: 'moon' },
  { name: 'Kolkata, India', tempC: 30, tempF: 86, condition: 'Warm Breeze', icon: 'sun' },
];

export const HomeClock: React.FC<HomeClockProps> = ({
  settings,
  alarms,
  onNavigateToAlarms,
  onUpdateUserName,
}) => {
  const [now, setNow] = useState(new Date());
  const [selectedCityIndex, setSelectedCityIndex] = useState(0);
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(settings.userName || 'Alex');

  const lang = settings.language || 'en-US';
  const t = (key: string) => translate(key, lang);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const hoursRaw = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const period = hoursRaw >= 12 ? 'PM' : 'AM';

  const displayHours = settings.is24Hour
    ? String(hoursRaw).padStart(2, '0')
    : String(hoursRaw % 12 || 12).padStart(2, '0');

  // Greeting
  let greetingKey = 'good_morning';
  let GreetingIcon = Sunrise;
  if (hoursRaw >= 12 && hoursRaw < 17) {
    greetingKey = 'good_afternoon';
    GreetingIcon = Sun;
  } else if (hoursRaw >= 17) {
    greetingKey = 'good_evening';
    GreetingIcon = Moon;
  }

  // Date formatting with locale support
  let formattedDate = '';
  try {
    const localeCode =
      lang === 'bn'
        ? 'bn-BD'
        : lang === 'hi'
        ? 'hi-IN'
        : lang === 'ar'
        ? 'ar-SA'
        : lang === 'ja'
        ? 'ja-JP'
        : lang === 'ko'
        ? 'ko-KR'
        : lang === 'zh'
        ? 'zh-CN'
        : 'en-US';

    formattedDate = new Intl.DateTimeFormat(localeCode, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(now);
  } catch {
    formattedDate = now.toDateString();
  }

  // Next enabled alarm
  const enabledAlarms = alarms.filter((a) => a.enabled);
  const nextAlarm = enabledAlarms.length > 0 ? enabledAlarms[0] : null;

  const handleSaveName = () => {
    if (tempName.trim()) {
      onUpdateUserName(tempName.trim());
    }
    setIsEditingName(false);
  };

  const city = CITIES[selectedCityIndex];
  const displayTemp =
    (settings.temperatureUnit || 'C') === 'F' ? `${city.tempF}°F` : `${city.tempC}°C`;

  // Dynamic Font Style Class mapping
  const getClockFontClass = () => {
    if (lang === 'bn' || settings.clockFontStyle === 'bengali') return 'font-bengali';
    switch (settings.clockFontStyle) {
      case 'space':
        return 'font-heading';
      case 'jakarta':
        return 'font-sans';
      case 'digital':
        return 'font-clock';
      case 'jetbrains':
      default:
        return 'font-mono';
    }
  };

  // Dynamic Font Size Class mapping
  const getClockFontSizeClass = () => {
    switch (settings.clockFontSize) {
      case 'compact':
        return 'text-4xl sm:text-5xl';
      case 'large':
        return 'text-7xl sm:text-8xl';
      case 'huge':
        return 'text-8xl sm:text-9xl';
      case 'standard':
      default:
        return 'text-6xl sm:text-7xl';
    }
  };

  const activeTimeZone =
    settings.timeZone === 'AUTO' || !settings.timeZone
      ? Intl.DateTimeFormat().resolvedOptions().timeZone
      : settings.timeZone;

  return (
    <div
      className={`w-full max-w-md mx-auto flex flex-col items-center justify-between min-h-[calc(100vh-140px)] px-5 py-4 pb-28 text-white select-none ${
        lang === 'bn' ? 'font-bengali' : ''
      }`}
    >
      {/* Top Greeting & User Name */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="flex flex-col items-center gap-1.5 pt-2"
      >
        <div className="flex items-center gap-2 px-4 py-1.5 rounded-full glass-card border border-[#00d9ff]/20">
          <GreetingIcon className="w-4 h-4 text-[#00d9ff] animate-pulse" />
          <span className="font-ui text-xs tracking-wider uppercase text-[#b5c4ff]">
            {t(greetingKey)},{' '}
          </span>

          {isEditingName ? (
            <input
              type="text"
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              onBlur={handleSaveName}
              onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
              autoFocus
              className="bg-transparent border-b border-[#00d9ff] text-white font-bold text-xs outline-none w-20 text-center"
            />
          ) : (
            <button
              onClick={() => setIsEditingName(true)}
              className="font-bold text-xs text-white underline decoration-[#00d9ff]/50 hover:text-[#00d9ff] transition-colors"
              title={t('tap_to_edit_name')}
            >
              {settings.userName || 'Alex'}
            </button>
          )}
        </div>
      </motion.div>

      {/* Main Digital Clock Display */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-center justify-center my-auto py-6"
      >
        {/* Huge Digital Clock */}
        <div className="relative flex items-baseline justify-center gap-1 sm:gap-2">
          {/* Hours & Minutes */}
          <div
            className={`${getClockFontClass()} ${getClockFontSizeClass()} font-bold tracking-tight text-white time-glow time-glow-pulse tabular-nums`}
          >
            {displayHours}:{minutes}
          </div>

          {/* Seconds & AM/PM Column */}
          <div className="flex flex-col items-start gap-0.5 ml-1 sm:ml-2">
            {!settings.is24Hour && (
              <span className="font-heading text-xs sm:text-sm font-bold text-[#00d9ff] tracking-widest px-1.5 py-0.5 rounded-md glass-card">
                {period}
              </span>
            )}
            <span className={`${getClockFontClass()} text-lg sm:text-xl font-semibold text-[#b5c4ff]/80 tabular-nums`}>
              :{seconds}
            </span>
          </div>
        </div>

        {/* Date and Timezone */}
        <div className="mt-4 flex flex-col items-center gap-1 text-center">
          <p className="font-heading text-base sm:text-lg font-semibold text-white/90">
            {formattedDate}
          </p>

          <div className="flex items-center gap-1.5 text-xs text-white/50 font-mono">
            <Globe className="w-3.5 h-3.5 text-[#00d9ff]" />
            <span>{t('timezone_label')}: {activeTimeZone}</span>
          </div>
        </div>
      </motion.div>

      {/* Weather & Upcoming Alarm Section */}
      <div className="w-full flex flex-col gap-3">
        {/* Weather Card */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          onClick={() => setSelectedCityIndex((prev) => (prev + 1) % CITIES.length)}
          className="glass-card p-4 rounded-3xl flex items-center justify-between border border-white/10 hover:border-[#00d9ff]/40 cursor-pointer active:scale-98 transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#00d9ff]/10 text-[#00d9ff] group-hover:scale-110 transition-transform">
              {city.icon === 'sun' && <Sun className="w-5 h-5 text-amber-400" />}
              {city.icon === 'moon' && <Moon className="w-5 h-5 text-[#b5c4ff]" />}
              {city.icon === 'cloud-sun' && <CloudSun className="w-5 h-5 text-[#00d9ff]" />}
            </div>
            <div>
              <div className="flex items-center gap-1 text-xs text-white/60">
                <MapPin className="w-3 h-3 text-[#00d9ff]" />
                <span>{city.name}</span>
              </div>
              <span className="font-heading text-lg font-bold text-white">{displayTemp}</span>
            </div>
          </div>

          <div className="flex flex-col items-end">
            <span className="text-xs font-semibold text-[#00d9ff] uppercase tracking-wider">
              {city.condition}
            </span>
            <span className="text-[10px] text-white/40">Tap to switch location</span>
          </div>
        </motion.div>

        {/* Next Alarm Card */}
        {nextAlarm ? (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            onClick={onNavigateToAlarms}
            className="glass-card p-3.5 rounded-2xl flex items-center justify-between border border-[#00d9ff]/30 bg-[#00d9ff]/05 hover:bg-[#00d9ff]/10 cursor-pointer transition-all active:scale-98"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-[#00d9ff]/20 text-[#00d9ff]">
                <AlarmClock className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-[#00d9ff] font-bold uppercase tracking-wider block">
                  {t('next_alarm')}
                </span>
                <span className="font-clock text-sm font-bold text-white">
                  {nextAlarm.time} {nextAlarm.label ? `• ${nextAlarm.label}` : ''}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 text-xs text-[#b5c4ff] font-semibold">
              <span>Manage</span>
              <Sparkles className="w-3.5 h-3.5 text-[#00d9ff]" />
            </div>
          </motion.div>
        ) : (
          <motion.button
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            onClick={onNavigateToAlarms}
            className="w-full glass-card p-3 rounded-2xl flex items-center justify-center gap-2 text-xs text-white/60 hover:text-white hover:border-[#00d9ff]/40 transition-all border border-dashed border-white/20"
          >
            <AlarmClock className="w-4 h-4 text-[#00d9ff]" />
            <span>{t('no_upcoming_alarm')} • Tap to set</span>
          </motion.button>
        )}
      </div>
    </div>
  );
};
