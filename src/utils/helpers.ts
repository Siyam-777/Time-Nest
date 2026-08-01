// TimeNest Utility Helpers for Production Safety

/**
 * Generates a cryptographically strong unique ID using crypto.randomUUID with fallback.
 */
export function generateUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'uuid_' + Math.random().toString(36).substring(2, 11) + '_' + Date.now();
}

/**
 * Safely reads and parses data from LocalStorage with error boundary fallback.
 */
export function safeGetStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback;
  }
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return fallback;
    const parsed = JSON.parse(saved);
    return parsed !== null && parsed !== undefined ? (parsed as T) : fallback;
  } catch (err) {
    console.warn(`[TimeNest] Failed to parse localStorage key "${key}":`, err);
    return fallback;
  }
}

/**
 * Safely writes data to LocalStorage.
 */
export function safeSetStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`[TimeNest] Failed to write localStorage key "${key}":`, err);
  }
}

/**
 * Safely removes specified keys from LocalStorage without clearing unrelated domain data.
 */
export function safeRemoveAppStorage(keys: string[]): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  keys.forEach((key) => {
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore
    }
  });
}

/**
 * Validates whether an imported object has a valid AppSettings structure.
 */
export function isValidAppSettings(obj: unknown): boolean {
  if (!obj || typeof obj !== 'object') return false;
  const s = obj as Record<string, unknown>;
  return typeof s.theme === 'string' && typeof s.language === 'string';
}
