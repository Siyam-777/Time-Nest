export type NavTab = 'home' | 'alarms' | 'timers' | 'stopwatch' | 'settings';

export interface Alarm {
  id: string;
  time: string; // HH:MM in 24h format e.g. "06:30"
  label: string;
  enabled: boolean;
  repeatDays: number[]; // 0=Sun, 1=Mon ... 6=Sat
  soundId: string; // Built-in sound ID or custom sound ID
  snoozeMinutes: number;
  gradualVolume: boolean;
  vibration: boolean;
  smartAlarm: boolean;
  favorite: boolean;
  createdAt: number;
}

export interface AlarmSound {
  id: string;
  name: string;
  description: string;
  category: 'Ambient' | 'Chime' | 'Acoustic' | 'Electronic' | 'Zen';
  icon: string;
}

export interface CustomSound {
  id: string;
  name: string;
  dataUrl: string; // Base64 or Blob URL
  fileName: string;
  fileSize: number;
  trimStartSeconds: number;
  fadeInSeconds: number;
  volume: number; // 0 to 1
  loop: boolean;
  createdAt: number;
}

export interface TimerPreset {
  id: string;
  label: string;
  category: string;
  seconds: number;
}

export interface TimerInstance {
  id: string;
  label: string;
  totalSeconds: number;
  remainingSeconds: number;
  isRunning: boolean;
  isPaused: boolean;
  createdAt: number;
}

export interface StopwatchLap {
  lapNumber: number;
  totalMs: number;
  lapMs: number;
  deltaMs: number; // Compared to previous lap
}

export type ThemeMode = 'midnight' | 'oled' | 'light';
export type AccentColor = 'cyan' | 'blue' | 'purple' | 'emerald' | 'amber';
export type FontSize = 'compact' | 'standard' | 'large';

export type ClockFontStyle = 'jetbrains' | 'space' | 'jakarta' | 'digital' | 'bengali';
export type ClockFontSize = 'compact' | 'standard' | 'large' | 'huge';
export type TemperatureUnit = 'C' | 'F';
export type FirstDayOfWeek = 'sunday' | 'monday' | 'saturday';

export interface AppSettings {
  theme: ThemeMode;
  accentColor: AccentColor;
  is24Hour: boolean;
  dateFormat: 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';
  fontSize: FontSize;
  animationSpeed: '60fps' | 'reduced';
  soundVolume: number; // 0-100
  hapticFeedback: boolean;
  defaultAlarmSoundId: string;
  language: string; // 'en-US', 'en-GB', 'bn', 'hi', 'ar', 'es', 'fr', 'de', 'ja', 'ko', 'zh'
  region: string;
  timeZone: string;
  temperatureUnit: TemperatureUnit;
  firstDayOfWeek: FirstDayOfWeek;
  clockFontStyle: ClockFontStyle;
  clockFontSize: ClockFontSize;
  userName: string;
}
