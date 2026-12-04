import type { DhikrEventRecord, GameSaveState, UserSettings } from '../game/types';

const DB_NAME = 'garden-of-noor-db';
const DB_VERSION = 1;
const STORE_STATE = 'gameState';
const STORE_EVENTS = 'dhikrEvents';
const SETTINGS_KEY = 'garden_of_noor_settings_v1';
const FALLBACK_STATE_KEY = 'garden_of_noor_state_fallback_v1';

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_STATE)) {
          db.createObjectStore(STORE_STATE);
        }
        if (!db.objectStoreNames.contains(STORE_EVENTS)) {
          const eventStore = db.createObjectStore(STORE_EVENTS, { keyPath: 'eventId' });
          eventStore.createIndex('by_synced', 'synced', { unique: false });
          eventStore.createIndex('by_timestamp', 'timestamp', { unique: false });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  return dbPromise;
}

export async function loadSaveStateFromIDB(): Promise<GameSaveState | null> {
  const db = await openDb();
  if (db) {
    try {
      const result = await new Promise<GameSaveState | null>((resolve) => {
        const tx = db.transaction(STORE_STATE, 'readonly');
        const req = tx.objectStore(STORE_STATE).get('primary');
        req.onsuccess = () => resolve((req.result as GameSaveState) ?? null);
        req.onerror = () => resolve(null);
      });
      if (result) return result;
    } catch {
      // Fallback to localStorage below
    }
  }

  try {
    const raw = window.localStorage.getItem(FALLBACK_STATE_KEY);
    if (raw) return JSON.parse(raw) as GameSaveState;
  } catch {
    // Ignore storage read errors
  }
  return null;
}

export async function persistSaveStateToIDB(state: GameSaveState): Promise<void> {
  // Always keep a fast lightweight backup in localStorage for instant cold-boot recovery
  try {
    window.localStorage.setItem(FALLBACK_STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }

  const db = await openDb();
  if (!db) return;

  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_STATE, 'readwrite');
      tx.objectStore(STORE_STATE).put(state, 'primary');
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Non-fatal
  }
}

export async function putDhikrEventInIDB(event: DhikrEventRecord): Promise<void> {
  const db = await openDb();
  if (!db) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_EVENTS, 'readwrite');
      tx.objectStore(STORE_EVENTS).put(event);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Non-fatal
  }
}

export async function getUnsyncedEventsFromIDB(limit = 50): Promise<DhikrEventRecord[]> {
  const db = await openDb();
  if (!db) return [];
  try {
    return await new Promise<DhikrEventRecord[]>((resolve) => {
      const tx = db.transaction(STORE_EVENTS, 'readonly');
      const store = tx.objectStore(STORE_EVENTS);
      const req = store.getAll();
      req.onsuccess = () => {
        const all = (req.result as DhikrEventRecord[]) ?? [];
        const unsynced = all
          .filter((e) => !e.synced)
          .sort((a, b) => a.timestamp - b.timestamp)
          .slice(0, limit);
        resolve(unsynced);
      };
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function markEventsSyncedInIDB(eventIds: string[]): Promise<void> {
  if (eventIds.length === 0) return;
  const db = await openDb();
  if (!db) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_EVENTS, 'readwrite');
      const store = tx.objectStore(STORE_EVENTS);
      for (const id of eventIds) {
        const getReq = store.get(id);
        getReq.onsuccess = () => {
          const rec = getReq.result as DhikrEventRecord | undefined;
          if (rec) {
            rec.synced = true;
            store.put(rec);
          }
        };
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Non-fatal
  }
}

export function loadUserSettings(): UserSettings {
  const defaultTz =
    typeof Intl !== 'undefined'
      ? Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Tehran'
      : 'Asia/Tehran';

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const defaults: UserSettings = {
    language: 'fa',
    calendar: 'persian',
    timeZone: defaultTz,
    dailyGoal: 100,
    soundEnabled: false, // Muted by default per design spec
    ambientEnabled: false,
    voiceReciteEnabled: false,
    hapticEnabled: true,
    reducedMotion: Boolean(prefersReduced),
    lowPowerMode: false,
    specialEvent: 'none',
  };

  if (typeof window === 'undefined') return defaults;

  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    return {
      ...defaults,
      ...parsed,
      language:
        parsed.language === 'fa' || parsed.language === 'ar' || parsed.language === 'en'
          ? parsed.language
          : defaults.language,
      calendar:
        parsed.calendar === 'persian' || parsed.calendar === 'gregorian'
          ? parsed.calendar
          : defaults.calendar,
      dailyGoal:
        typeof parsed.dailyGoal === 'number' && parsed.dailyGoal >= 1 && parsed.dailyGoal <= 100000
          ? Math.floor(parsed.dailyGoal)
          : defaults.dailyGoal,
    };
  } catch {
    return defaults;
  }
}

export function saveUserSettings(settings: UserSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}
