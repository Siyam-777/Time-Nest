import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { NavTab, Alarm, CustomSound, AppSettings } from './types';
import { detectDeviceLanguage } from './utils/translations';
import { safeGetStorage, safeSetStorage, safeRemoveAppStorage, generateUUID } from './utils/helpers';
import { SplashScreen } from './components/SplashScreen';
import { AmbientBackground } from './components/AmbientBackground';
import { TopHeader } from './components/TopHeader';
import { BottomNav } from './components/BottomNav';
import { HomeClock } from './components/HomeClock';
import { AlarmView } from './components/AlarmView';
import { AlarmModal } from './components/AlarmModal';
import { AlarmTriggerOverlay } from './components/AlarmTriggerOverlay';
import { TimerView } from './components/TimerView';
import { StopwatchView } from './components/StopwatchView';
import { SettingsView } from './components/SettingsView';

const APP_STORAGE_KEYS = ['timenest_alarms', 'timenest_custom_sounds', 'timenest_settings'];

const DEFAULT_ALARMS: Alarm[] = [
  {
    id: 'a1',
    time: '06:30',
    label: 'Morning Work Ritual',
    enabled: true,
    repeatDays: [1, 2, 3, 4, 5],
    soundId: 'crystal_peak',
    snoozeMinutes: 5,
    gradualVolume: true,
    vibration: true,
    smartAlarm: true,
    favorite: true,
    createdAt: Date.now() - 100000,
  },
  {
    id: 'a2',
    time: '08:00',
    label: 'Weekend Gym',
    enabled: false,
    repeatDays: [0, 6],
    soundId: 'aurora',
    snoozeMinutes: 10,
    gradualVolume: true,
    vibration: true,
    smartAlarm: false,
    favorite: false,
    createdAt: Date.now() - 50000,
  },
  {
    id: 'a3',
    time: '21:00',
    label: 'Evening Meditation',
    enabled: false,
    repeatDays: [0, 1, 2, 3, 4, 5, 6],
    soundId: 'zen_chime',
    snoozeMinutes: 5,
    gradualVolume: true,
    vibration: false,
    smartAlarm: true,
    favorite: true,
    createdAt: Date.now(),
  },
];

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'midnight',
  accentColor: 'cyan',
  is24Hour: false,
  dateFormat: 'DD/MM/YYYY',
  fontSize: 'standard',
  animationSpeed: '60fps',
  soundVolume: 80,
  hapticFeedback: true,
  defaultAlarmSoundId: 'crystal_peak',
  language: 'en',
  userName: 'Alex',
  region: 'BD',
  timeZone: 'AUTO',
  temperatureUnit: 'C',
  firstDayOfWeek: 'sunday',
  clockFontStyle: 'jetbrains',
  clockFontSize: 'standard',
};

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<NavTab>('home');

  // LocalStorage Persistence with Safe Parsing
  const [alarms, setAlarms] = useState<Alarm[]>(() =>
    safeGetStorage<Alarm[]>('timenest_alarms', DEFAULT_ALARMS)
  );

  const [customSounds, setCustomSounds] = useState<CustomSound[]>(() =>
    safeGetStorage<CustomSound[]>('timenest_custom_sounds', [])
  );

  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = safeGetStorage<AppSettings | null>('timenest_settings', null);
    if (saved) {
      if (!saved.language) {
        saved.language = detectDeviceLanguage();
      }
      return { ...DEFAULT_SETTINGS, ...saved };
    }
    return {
      ...DEFAULT_SETTINGS,
      language: detectDeviceLanguage(),
    };
  });

  const [triggeredAlarm, setTriggeredAlarm] = useState<Alarm | null>(null);
  const [isAlarmModalOpen, setIsAlarmModalOpen] = useState(false);
  const [editingAlarm, setEditingAlarm] = useState<Alarm | null>(null);

  // Sync state to LocalStorage
  useEffect(() => {
    safeSetStorage('timenest_alarms', alarms);
  }, [alarms]);

  useEffect(() => {
    safeSetStorage('timenest_custom_sounds', customSounds);
  }, [customSounds]);

  useEffect(() => {
    safeSetStorage('timenest_settings', settings);
  }, [settings]);

  // Refs for stable dependency-free checking inside interval & event listeners
  const alarmsRef = useRef<Alarm[]>(alarms);
  const triggeredAlarmRef = useRef<Alarm | null>(triggeredAlarm);
  const lastTriggeredMapRef = useRef<Record<string, string>>({});

  useEffect(() => {
    alarmsRef.current = alarms;
  }, [alarms]);

  useEffect(() => {
    triggeredAlarmRef.current = triggeredAlarm;
  }, [triggeredAlarm]);

  // Timestamp-based Alarm Checker
  const checkPendingAlarms = useCallback(() => {
    if (triggeredAlarmRef.current) return;

    const now = new Date();
    const currentHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    const dayIndex = now.getDay();
    const minuteKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}_${currentHHMM}`;

    const currentAlarms = alarmsRef.current;
    const matchingAlarm = currentAlarms.find((a) => {
      if (!a.enabled) return false;
      if (a.time !== currentHHMM) return false;
      const matchesDay = a.repeatDays.length === 0 || a.repeatDays.includes(dayIndex);
      if (!matchesDay) return false;
      // Prevent duplicate triggering in the same minute
      return lastTriggeredMapRef.current[a.id] !== minuteKey;
    });

    if (matchingAlarm) {
      lastTriggeredMapRef.current[matchingAlarm.id] = minuteKey;
      setTriggeredAlarm(matchingAlarm);
    }
  }, []);

  // Interval & Tab Visibility Recovery Listener
  useEffect(() => {
    // Initial check on mount
    checkPendingAlarms();

    const checkInterval = setInterval(() => {
      checkPendingAlarms();
    }, 1000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkPendingAlarms();
      }
    };

    const handleFocus = () => {
      checkPendingAlarms();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(checkInterval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [checkPendingAlarms]);

  // Alarm Handlers
  const handleSaveAlarm = useCallback((alarmData: Omit<Alarm, 'id' | 'createdAt'>) => {
    if (editingAlarm) {
      setAlarms((prev) =>
        prev.map((a) => (a.id === editingAlarm.id ? { ...a, ...alarmData } : a))
      );
    } else {
      const newAlarm: Alarm = {
        ...alarmData,
        id: generateUUID(),
        createdAt: Date.now(),
      };
      setAlarms((prev) => [newAlarm, ...prev]);
    }
    setIsAlarmModalOpen(false);
    setEditingAlarm(null);
  }, [editingAlarm]);

  const handleToggleAlarm = useCallback((id: string) => {
    setAlarms((prev) =>
      prev.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a))
    );
  }, []);

  const handleToggleFavorite = useCallback((id: string) => {
    setAlarms((prev) =>
      prev.map((a) => (a.id === id ? { ...a, favorite: !a.favorite } : a))
    );
  }, []);

  const handleDeleteAlarm = useCallback((id: string) => {
    setAlarms((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const handleAddCustomSound = useCallback((newSound: CustomSound) => {
    setCustomSounds((prev) => [newSound, ...prev]);
  }, []);

  // Settings Handlers
  const handleUpdateSettings = useCallback((newSettings: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  }, []);

  const handleResetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    setAlarms(DEFAULT_ALARMS);
    setCustomSounds([]);
    safeRemoveAppStorage(APP_STORAGE_KEYS);
  }, []);

  const handleImportSettings = useCallback((imported: AppSettings) => {
    setSettings(imported);
  }, []);

  const handleSnoozeAlarm = useCallback((minutes: number) => {
    if (!triggeredAlarm) return;
    const now = new Date();
    now.setMinutes(now.getMinutes() + minutes);
    const snoozeTime = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    const snoozedAlarm: Alarm = {
      ...triggeredAlarm,
      id: generateUUID(),
      time: snoozeTime,
      label: `Snoozed (${triggeredAlarm.label})`,
      enabled: true,
      repeatDays: [],
    };

    setAlarms((prev) => [snoozedAlarm, ...prev]);
    setTriggeredAlarm(null);
  }, [triggeredAlarm]);

  return (
    <div
      className={`min-h-screen w-full relative overflow-x-hidden font-ui ${
        settings.theme === 'light'
          ? 'bg-[#e8f4fc] text-[#0b1020]'
          : settings.theme === 'oled'
          ? 'bg-black text-[#e5e2e3]'
          : 'bg-[#0a0e19] text-[#e5e2e3]'
      }`}
    >
      {/* 60 FPS Ambient Canvas Particles */}
      <AmbientBackground theme={settings.theme} />

      {/* Splash Screen Overlay */}
      <AnimatePresence>
        {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      </AnimatePresence>

      {/* Main App Container */}
      {!showSplash && (
        <div className="relative z-10 min-h-screen flex flex-col justify-between max-w-md mx-auto">
          {/* Top Navigation Header */}
          <TopHeader
            settings={settings}
            onOpenSettings={() => setActiveTab('settings')}
            onToggleTab={(t) => setActiveTab(t)}
          />

          {/* Active Tab Screen Content */}
          <main className="flex-1 flex flex-col">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="w-full flex-1"
              >
                {activeTab === 'home' && (
                  <HomeClock
                    settings={settings}
                    alarms={alarms}
                    onNavigateToAlarms={() => setActiveTab('alarms')}
                    onUpdateUserName={(userName) => setSettings((s) => ({ ...s, userName }))}
                  />
                )}

                {activeTab === 'alarms' && (
                  <AlarmView
                    alarms={alarms}
                    customSounds={customSounds}
                    onToggleAlarm={handleToggleAlarm}
                    onToggleFavorite={handleToggleFavorite}
                    onDeleteAlarm={handleDeleteAlarm}
                    onOpenAddModal={() => {
                      setEditingAlarm(null);
                      setIsAlarmModalOpen(true);
                    }}
                    onOpenEditModal={(alarmToEdit) => {
                      setEditingAlarm(alarmToEdit);
                      setIsAlarmModalOpen(true);
                    }}
                    onTestTrigger={(testAlarm) => setTriggeredAlarm(testAlarm)}
                  />
                )}

                {activeTab === 'timers' && <TimerView />}

                {activeTab === 'stopwatch' && <StopwatchView />}

                {activeTab === 'settings' && (
                  <SettingsView
                    settings={settings}
                    onUpdateSettings={handleUpdateSettings}
                    onResetSettings={handleResetSettings}
                    onImportSettings={handleImportSettings}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </main>

          {/* Fixed Bottom Navigation Bar */}
          <BottomNav
            activeTab={activeTab}
            onTabChange={(tab) => setActiveTab(tab)}
            activeAlarmsCount={alarms.filter((a) => a.enabled).length}
            language={settings.language}
          />

          {/* Alarm Add/Edit Modal Sheet */}
          <AnimatePresence>
            {isAlarmModalOpen && (
              <AlarmModal
                alarm={editingAlarm}
                existingAlarms={alarms}
                customSounds={customSounds}
                onSave={handleSaveAlarm}
                onAddCustomSound={handleAddCustomSound}
                onClose={() => {
                  setIsAlarmModalOpen(false);
                  setEditingAlarm(null);
                }}
              />
            )}
          </AnimatePresence>

          {/* Alarm Firing / Triggering Alert Overlay */}
          <AnimatePresence>
            {triggeredAlarm && (
              <AlarmTriggerOverlay
                alarm={triggeredAlarm}
                customSounds={customSounds}
                onDismiss={() => setTriggeredAlarm(null)}
                onSnooze={handleSnoozeAlarm}
              />
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
