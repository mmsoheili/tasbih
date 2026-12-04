import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  ALLOWED_DHIKR_IDS,
  isDhikrId,
  type DailyLogRecord,
  type DhikrId,
  type Language,
  type PersistedStats,
} from '../types';
import { db, handleFirestoreError, OperationType } from './config';

export interface CloudUserProfile {
  uid: string;
  displayName: string;
  photoURL: string;
  totalCount: number;
  tasbihCompleted: number;
  currentCount: number;
  currentRound: number;
  dailyTarget: number;
  dhikrId: DhikrId;
  language: Language;
}

const VALID_LANGS: Language[] = ['fa', 'ar', 'ur', 'tr', 'en'];

function clampInt(val: number, min: number, max: number): number {
  const n = Math.floor(Number.isFinite(val) ? val : min);
  return Math.max(min, Math.min(max, n));
}

function sanitizeDisplayName(name: string | null | undefined): string {
  return (name ?? '').trim().slice(0, 100);
}

function sanitizePhotoURL(url: string | null | undefined): string {
  return (url ?? '').trim().slice(0, 500);
}

function sanitizeByDhikr(
  raw: Partial<Record<DhikrId, number>> | undefined
): Partial<Record<DhikrId, number>> {
  const out: Partial<Record<DhikrId, number>> = {};
  if (!raw) return out;
  for (const id of ALLOWED_DHIKR_IDS) {
    const v = raw[id];
    if (typeof v === 'number' && v > 0) {
      out[id] = clampInt(v, 0, 1000000);
    }
  }
  return out;
}

function isValidDateKey(dateKey: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(dateKey);
}

/**
 * Loads the authenticated user's profile from Firestore, or creates one atomically
 * on first sign-in (preserving any local dhikr progress made before signing in).
 */
export async function loadOrCreateUserProfile(
  user: User,
  localStats: PersistedStats
): Promise<CloudUserProfile> {
  const profilePath = `users/${user.uid}`;
  const profileRef = doc(db, 'users', user.uid);

  let snap;
  try {
    snap = await getDoc(profileRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, profilePath);
  }

  if (snap.exists()) {
    const data = snap.data();
    const rawLang = typeof data.language === 'string' && VALID_LANGS.includes(data.language as Language)
      ? (data.language as Language)
      : localStats.language;
    const rawDhikr = typeof data.dhikrId === 'string' && isDhikrId(data.dhikrId)
      ? data.dhikrId
      : localStats.dhikrId;

    return {
      uid: user.uid,
      displayName: sanitizeDisplayName(typeof data.displayName === 'string' ? data.displayName : user.displayName),
      photoURL: sanitizePhotoURL(typeof data.photoURL === 'string' ? data.photoURL : user.photoURL),
      totalCount: clampInt(typeof data.totalCount === 'number' ? data.totalCount : 0, 0, 100000000),
      tasbihCompleted: clampInt(typeof data.tasbihCompleted === 'number' ? data.tasbihCompleted : 0, 0, 1000000),
      currentCount: clampInt(typeof data.currentCount === 'number' ? data.currentCount : 0, 0, 100),
      currentRound: clampInt(typeof data.currentRound === 'number' ? data.currentRound : 1, 1, 1000000),
      dailyTarget: clampInt(typeof data.dailyTarget === 'number' ? data.dailyTarget : 100, 1, 100000),
      dhikrId: rawDhikr,
      language: rawLang,
    };
  }

  // First-time sign-in: create profile (and any existing local daily logs atomically)
  const initialProfile: CloudUserProfile = {
    uid: user.uid,
    displayName: sanitizeDisplayName(user.displayName),
    photoURL: sanitizePhotoURL(user.photoURL),
    totalCount: clampInt(localStats.total, 0, 100000000),
    tasbihCompleted: clampInt(localStats.tasbihCompleted, 0, 1000000),
    currentCount: clampInt(localStats.count, 0, 100),
    currentRound: clampInt(localStats.round, 1, 1000000),
    dailyTarget: clampInt(localStats.dailyTarget, 1, 100000),
    dhikrId: localStats.dhikrId,
    language: localStats.language,
  };

  const batch = writeBatch(db);
  batch.set(profileRef, {
    ...initialProfile,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // Migrate up to 30 most recent local daily logs into Firestore in the same atomic batch
  const localDates = Object.keys(localStats.localDailyLogs)
    .filter((k) => isValidDateKey(k) && localStats.localDailyLogs[k].total > 0)
    .sort()
    .slice(-30);

  for (const dateKey of localDates) {
    const entry = localStats.localDailyLogs[dateKey];
    const logRef = doc(db, 'users', user.uid, 'dailyLogs', dateKey);
    batch.set(logRef, {
      uid: user.uid,
      date: dateKey,
      total: clampInt(entry.total, 0, 1000000),
      dailyTarget: clampInt(entry.dailyTarget || initialProfile.dailyTarget, 1, 100000),
      byDhikr: sanitizeByDhikr(entry.byDhikr),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, profilePath);
  }

  return initialProfile;
}

/**
 * Subscribes to all daily dhikr logs for the authenticated user's calendar.
 * Uses explicit `where('uid', '==', uid)` to satisfy the hardened Firestore list rule.
 */
export function subscribeDailyLogs(
  uid: string,
  onData: (logs: Record<string, DailyLogRecord>) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const logsPath = `users/${uid}/dailyLogs`;
  const logsQuery = query(
    collection(db, 'users', uid, 'dailyLogs'),
    where('uid', '==', uid)
  );

  return onSnapshot(
    logsQuery,
    (snapshot) => {
      const map: Record<string, DailyLogRecord> = {};
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const dateKey = typeof data.date === 'string' ? data.date : docSnap.id;
        if (!isValidDateKey(dateKey)) return;
        map[dateKey] = {
          date: dateKey,
          total: clampInt(typeof data.total === 'number' ? data.total : 0, 0, 1000000),
          dailyTarget: clampInt(typeof data.dailyTarget === 'number' ? data.dailyTarget : 100, 1, 100000),
          byDhikr: sanitizeByDhikr(
            typeof data.byDhikr === 'object' && data.byDhikr !== null
              ? (data.byDhikr as Partial<Record<DhikrId, number>>)
              : undefined
          ),
        };
      });
      onData(map);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, logsPath);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

/**
 * Persists the user's latest totals and today's calendar log cleanly to Firestore.
 */
export async function syncProgressToCloud(
  user: User,
  stats: PersistedStats,
  todayLog: DailyLogRecord,
  todayLogExistsInCloud: boolean
): Promise<void> {
  if (!isValidDateKey(todayLog.date)) return;

  const profilePath = `users/${user.uid}`;
  const logPath = `users/${user.uid}/dailyLogs/${todayLog.date}`;
  const profileRef = doc(db, 'users', user.uid);
  const logRef = doc(db, 'users', user.uid, 'dailyLogs', todayLog.date);

  try {
    await updateDoc(profileRef, {
      displayName: sanitizeDisplayName(user.displayName),
      photoURL: sanitizePhotoURL(user.photoURL),
      totalCount: clampInt(stats.total, 0, 100000000),
      tasbihCompleted: clampInt(stats.tasbihCompleted, 0, 1000000),
      currentCount: clampInt(stats.count, 0, 100),
      currentRound: clampInt(stats.round, 1, 1000000),
      dailyTarget: clampInt(stats.dailyTarget, 1, 100000),
      dhikrId: stats.dhikrId,
      language: stats.language,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, profilePath);
  }

  let docExists = todayLogExistsInCloud;
  if (!docExists) {
    try {
      const existingSnap = await getDoc(logRef);
      docExists = existingSnap.exists();
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, logPath);
    }
  }

  try {
    if (docExists) {
      await updateDoc(logRef, {
        total: clampInt(todayLog.total, 0, 1000000),
        dailyTarget: clampInt(todayLog.dailyTarget, 1, 100000),
        byDhikr: sanitizeByDhikr(todayLog.byDhikr),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(logRef, {
        uid: user.uid,
        date: todayLog.date,
        total: clampInt(todayLog.total, 0, 1000000),
        dailyTarget: clampInt(todayLog.dailyTarget, 1, 100000),
        byDhikr: sanitizeByDhikr(todayLog.byDhikr),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      docExists ? OperationType.UPDATE : OperationType.CREATE,
      logPath
    );
  }
}

/**
 * Updates only the user's personal dailyTarget in Firestore.
 */
export async function syncDailyTargetToCloud(
  user: User,
  dailyTarget: number,
  todayKey: string,
  todayLogExistsInCloud: boolean
): Promise<void> {
  const safeTarget = clampInt(dailyTarget, 1, 100000);
  const profilePath = `users/${user.uid}`;
  const profileRef = doc(db, 'users', user.uid);

  try {
    await updateDoc(profileRef, {
      dailyTarget: safeTarget,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, profilePath);
  }

  if (todayLogExistsInCloud && isValidDateKey(todayKey)) {
    const logPath = `users/${user.uid}/dailyLogs/${todayKey}`;
    const logRef = doc(db, 'users', user.uid, 'dailyLogs', todayKey);
    try {
      await updateDoc(logRef, {
        dailyTarget: safeTarget,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, logPath);
    }
  }
}
