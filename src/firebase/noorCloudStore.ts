import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type {
  CompletedWorldRecord,
  GameSaveState,
  Language,
  WorldProgressRecord,
} from '../game/types';
import { SaveManager } from '../game/managers';
import { db, handleFirestoreError, OperationType } from './config';

const SAFE_ID_RE = /^[a-zA-Z0-9_-]+$/;
const VALID_PROFILE_DHIKRS = new Set([
  'istighfar',
  'astaghfirullah',
  'astaghfirullah-rabi',
  'subhanallah',
  'alhamdulillah',
  'allahu-akbar',
  'la-ilaha-illallah',
  'salawat',
  'hawqala',
]);

function clampInt(val: number, min: number, max: number): number {
  const n = Math.floor(Number.isFinite(val) ? val : min);
  return Math.max(min, Math.min(max, n));
}

function sanitizeId(raw: string, maxLen: number, fallback: string): string {
  const clean = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, maxLen);
  return clean.length > 0 && SAFE_ID_RE.test(clean) ? clean : fallback;
}

function sanitizeStringList(list: string[], maxItems = 30): string[] {
  return Array.from(
    new Set(
      list
        .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        .map((s) => s.trim().slice(0, 64))
    )
  ).slice(0, maxItems);
}

/**
 * Ensures the parent `/users/{uid}` profile document exists (Master Gate),
 * then pulls and merges cloud Garden of Noor summary, worlds, completed records, and daily logs
 * with local IndexedDB state using monotonic/latest-timestamp resolution so offline progress is never lost.
 */
export async function syncAndMergeNoorState(
  user: User,
  localState: GameSaveState,
  language: Language,
  dailyGoal: number
): Promise<GameSaveState> {
  const uid = user.uid;
  const userRef = doc(db, 'users', uid);
  const summaryRef = doc(db, 'users', uid, 'noorState', 'summary');

  const safeActiveWorld = sanitizeId(localState.activeWorldId, 80, 'istighfar');
  const activeWp = localState.worlds[localState.activeWorldId];
  const profileDhikrId = VALID_PROFILE_DHIKRS.has(activeWp?.dhikrId ?? '')
    ? activeWp.dhikrId
    : 'istighfar';

  // 1. Ensure parent /users/{uid} exists
  let userSnap;
  try {
    userSnap = await getDoc(userRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `users/${uid}`);
  }

  if (!userSnap.exists()) {
    try {
      await setDoc(userRef, {
        uid,
        displayName: (user.displayName ?? '').trim().slice(0, 100),
        photoURL: (user.photoURL ?? '').trim().slice(0, 500),
        totalCount: clampInt(localState.totalDhikr, 0, 100000000),
        tasbihCompleted: clampInt(localState.completedWorlds.length, 0, 1000000),
        currentCount: clampInt(activeWp?.currentCount ?? 0, 0, 100),
        currentRound: clampInt(activeWp?.chapter ?? 1, 1, 1000000),
        dailyTarget: clampInt(dailyGoal, 1, 100000),
        dhikrId: profileDhikrId,
        language,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `users/${uid}`);
    }
  }

  // 2. Read cloud summary, worlds, and completed archives
  let summarySnap;
  try {
    summarySnap = await getDoc(summaryRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `users/${uid}/noorState/summary`);
  }

  const worldsQ = query(collection(db, 'users', uid, 'noorWorlds'), where('uid', '==', uid));
  const completedQ = query(
    collection(db, 'users', uid, 'noorCompleted'),
    where('uid', '==', uid)
  );
  const logsQ = query(collection(db, 'users', uid, 'dailyLogs'), where('uid', '==', uid));

  const [worldsSnaps, completedSnaps, logsSnaps] = await Promise.all([
    getDocs(worldsQ).catch((err) => {
      handleFirestoreError(err, OperationType.LIST, `users/${uid}/noorWorlds`);
    }),
    getDocs(completedQ).catch((err) => {
      handleFirestoreError(err, OperationType.LIST, `users/${uid}/noorCompleted`);
    }),
    getDocs(logsQ).catch((err) => {
      handleFirestoreError(err, OperationType.LIST, `users/${uid}/dailyLogs`);
    }),
  ]);

  const merged: GameSaveState = {
    ...localState,
    worlds: { ...localState.worlds },
    dailyStats: { ...localState.dailyStats },
    unlockedAchievements: { ...localState.unlockedAchievements },
    unlockedCosmetics: [...localState.unlockedCosmetics],
    equippedCosmetics: [...localState.equippedCosmetics],
    completedWorlds: [...localState.completedWorlds],
  };

  // Merge cloud summary
  if (summarySnap.exists()) {
    const d = summarySnap.data();
    merged.totalDhikr = Math.max(merged.totalDhikr, typeof d.totalDhikr === 'number' ? d.totalDhikr : 0);
    merged.coins = Math.max(merged.coins, typeof d.coins === 'number' ? d.coins : 0);
    if (Array.isArray(d.unlockedAchievements)) {
      for (const id of d.unlockedAchievements) {
        if (typeof id === 'string' && !merged.unlockedAchievements[id]) {
          merged.unlockedAchievements[id] = Date.now();
        }
      }
    }
    if (Array.isArray(d.unlockedCosmetics)) {
      merged.unlockedCosmetics = sanitizeStringList([
        ...merged.unlockedCosmetics,
        ...d.unlockedCosmetics,
      ]);
    }
    if (Array.isArray(d.equippedCosmetics)) {
      merged.equippedCosmetics = sanitizeStringList([
        ...merged.equippedCosmetics,
        ...d.equippedCosmetics,
      ]);
    }
  }

  // Merge individual worlds (choose higher totalWorldCount or higher chapter/currentCount)
  worldsSnaps.forEach((docSnap) => {
    const d = docSnap.data();
    const wId = typeof d.worldId === 'string' ? d.worldId : docSnap.id;
    const localWp = merged.worlds[wId];
    const cloudTotal = typeof d.totalWorldCount === 'number' ? d.totalWorldCount : 0;
    const cloudChapter = typeof d.chapter === 'number' ? d.chapter : 1;
    const cloudCount = typeof d.currentCount === 'number' ? d.currentCount : 0;

    if (
      !localWp ||
      cloudTotal > localWp.totalWorldCount ||
      (cloudTotal === localWp.totalWorldCount &&
        (cloudChapter > localWp.chapter || cloudCount > localWp.currentCount))
    ) {
      const rec: WorldProgressRecord = {
        worldId: wId,
        dhikrId: typeof d.dhikrId === 'string' ? d.dhikrId : wId,
        seasonId: typeof d.seasonId === 'string' && d.seasonId.length > 0 ? d.seasonId : null,
        chapter: clampInt(cloudChapter, 1, 100000),
        currentCount: clampInt(cloudCount, 0, 100),
        currentMilestone: clampInt(typeof d.currentMilestone === 'number' ? d.currentMilestone : 0, 0, 10),
        totalWorldCount: clampInt(cloudTotal, 0, 100000000),
        seed: typeof d.seed === 'string' && d.seed.length > 0 ? d.seed : `${wId}-v1`,
        completedChapters: clampInt(typeof d.completedChapters === 'number' ? d.completedChapters : 0, 0, 100000),
        lastActivityAt: typeof d.lastActivityAt === 'number' ? d.lastActivityAt : Date.now(),
      };
      merged.worlds[wId] = rec;
    }
  });

  // Merge completed worlds archive
  const existingCompletedIds = new Set(merged.completedWorlds.map((c) => c.id));
  completedSnaps.forEach((docSnap) => {
    const d = docSnap.data();
    const recId = typeof d.recordId === 'string' ? d.recordId : docSnap.id;
    if (existingCompletedIds.has(recId)) return;
    const wId = typeof d.worldId === 'string' ? d.worldId : 'istighfar';
    const worldCfg = SaveManager.resolveWorldConfig(merged, wId);
    const rec: CompletedWorldRecord = {
      id: recId,
      worldId: wId,
      dhikrId: typeof d.dhikrId === 'string' ? d.dhikrId : worldCfg.dhikrId,
      seasonId: typeof d.seasonId === 'string' && d.seasonId.length > 0 ? d.seasonId : null,
      worldName: worldCfg.name,
      archetype: worldCfg.archetype,
      palette: worldCfg.palette,
      chapter: clampInt(typeof d.chapter === 'number' ? d.chapter : 1, 1, 100000),
      seed: typeof d.seed === 'string' ? d.seed : worldCfg.defaultSeed,
      totalCount: clampInt(typeof d.totalCount === 'number' ? d.totalCount : 100, 1, 1000),
      completedAt: typeof d.completedAt === 'number' ? d.completedAt : Date.now(),
      badgeTitle: worldCfg.completionBadgeTitle,
    };
    merged.completedWorlds.push(rec);
    existingCompletedIds.add(recId);
  });
  merged.completedWorlds.sort((a, b) => b.completedAt - a.completedAt);

  // Merge daily stats
  logsSnaps.forEach((docSnap) => {
    const d = docSnap.data();
    const dateKey = typeof d.date === 'string' ? d.date : docSnap.id;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return;
    const cloudTotal = typeof d.total === 'number' ? d.total : 0;
    const localDay = merged.dailyStats[dateKey];
    if (!localDay || cloudTotal > localDay.count) {
      merged.dailyStats[dateKey] = {
        dateKey,
        count: clampInt(cloudTotal, 0, 1000000),
        dailyGoal: clampInt(typeof d.dailyTarget === 'number' ? d.dailyTarget : dailyGoal, 1, 100000),
        byWorld:
          typeof d.byDhikr === 'object' && d.byDhikr !== null
            ? (d.byDhikr as Record<string, number>)
            : localDay?.byWorld ?? {},
      };
    }
  });

  // Push merged state back up to Firestore cleanly
  await pushNoorSnapshotToCloud(user, merged, language, dailyGoal, summarySnap.exists(), safeActiveWorld);
  return merged;
}

export async function pushNoorSnapshotToCloud(
  user: User,
  state: GameSaveState,
  language: Language,
  dailyGoal: number,
  knownSummaryExists?: boolean,
  overrideActiveWorldId?: string
): Promise<void> {
  const uid = user.uid;
  const activeWorldId = sanitizeId(
    overrideActiveWorldId ?? state.activeWorldId,
    80,
    'istighfar'
  );
  const activeWp = state.worlds[state.activeWorldId];
  const profileDhikrId = VALID_PROFILE_DHIKRS.has(activeWp?.dhikrId ?? '')
    ? activeWp.dhikrId
    : 'istighfar';

  const userRef = doc(db, 'users', uid);
  const summaryRef = doc(db, 'users', uid, 'noorState', 'summary');

  try {
    await updateDoc(userRef, {
      displayName: (user.displayName ?? '').trim().slice(0, 100),
      photoURL: (user.photoURL ?? '').trim().slice(0, 500),
      totalCount: clampInt(state.totalDhikr, 0, 100000000),
      tasbihCompleted: clampInt(state.completedWorlds.length, 0, 1000000),
      currentCount: clampInt(activeWp?.currentCount ?? 0, 0, 100),
      currentRound: clampInt(activeWp?.chapter ?? 1, 1, 1000000),
      dailyTarget: clampInt(dailyGoal, 1, 100000),
      dhikrId: profileDhikrId,
      language,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }

  let summaryExists = knownSummaryExists;
  if (summaryExists === undefined) {
    try {
      summaryExists = (await getDoc(summaryRef)).exists();
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `users/${uid}/noorState/summary`);
    }
  }

  const summaryPayload = {
    activeWorldId,
    totalDhikr: clampInt(state.totalDhikr, 0, 100000000),
    coins: clampInt(state.coins, 0, 100000000),
    dailyGoal: clampInt(dailyGoal, 1, 100000),
    unlockedAchievements: sanitizeStringList(Object.keys(state.unlockedAchievements), 30),
    unlockedCosmetics: sanitizeStringList(state.unlockedCosmetics, 30),
    equippedCosmetics: sanitizeStringList(state.equippedCosmetics, 30),
    updatedAt: serverTimestamp(),
  };

  try {
    if (summaryExists) {
      await updateDoc(summaryRef, summaryPayload);
    } else {
      await setDoc(summaryRef, {
        uid,
        ...summaryPayload,
        createdAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(
      err,
      summaryExists ? OperationType.UPDATE : OperationType.CREATE,
      `users/${uid}/noorState/summary`
    );
  }

  // Persist active world progress + recent daily log + any newly completed worlds
  if (activeWp) {
    const safeWorldId = sanitizeId(activeWp.worldId, 80, 'istighfar');
    const worldRef = doc(db, 'users', uid, 'noorWorlds', safeWorldId);
    const worldSnap = await getDoc(worldRef).catch((err) => {
      handleFirestoreError(err, OperationType.GET, `users/${uid}/noorWorlds/${safeWorldId}`);
    });

    const worldFields = {
      dhikrId: sanitizeId(activeWp.dhikrId, 80, 'istighfar'),
      seasonId: (activeWp.seasonId ?? '').slice(0, 80),
      chapter: clampInt(activeWp.chapter, 1, 100000),
      currentCount: clampInt(activeWp.currentCount, 0, 100),
      currentMilestone: clampInt(activeWp.currentMilestone, 0, 10),
      totalWorldCount: clampInt(activeWp.totalWorldCount, 0, 100000000),
      seed: activeWp.seed.slice(0, 100) || `${safeWorldId}-v1`,
      completedChapters: clampInt(activeWp.completedChapters, 0, 100000),
      lastActivityAt: Math.max(0, Math.floor(activeWp.lastActivityAt || Date.now())),
      updatedAt: serverTimestamp(),
    };

    try {
      if (worldSnap.exists()) {
        await updateDoc(worldRef, worldFields);
      } else {
        await setDoc(worldRef, {
          uid,
          worldId: safeWorldId,
          ...worldFields,
          createdAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(
        err,
        worldSnap.exists() ? OperationType.UPDATE : OperationType.CREATE,
        `users/${uid}/noorWorlds/${safeWorldId}`
      );
    }
  }

  // Persist today's dailyLog
  const todayKey = Object.keys(state.dailyStats).sort().pop();
  if (todayKey && /^\d{4}-\d{2}-\d{2}$/.test(todayKey)) {
    const day = state.dailyStats[todayKey];
    const byDhikr: Record<string, number> = {};
    for (const [k, v] of Object.entries(day.byWorld)) {
      if (VALID_PROFILE_DHIKRS.has(k) && typeof v === 'number' && v > 0) {
        byDhikr[k] = clampInt(v, 0, 1000000);
      }
    }
    const logRef = doc(db, 'users', uid, 'dailyLogs', todayKey);
    const logSnap = await getDoc(logRef).catch((err) => {
      handleFirestoreError(err, OperationType.GET, `users/${uid}/dailyLogs/${todayKey}`);
    });
    try {
      if (logSnap.exists()) {
        await updateDoc(logRef, {
          total: clampInt(day.count, 0, 1000000),
          dailyTarget: clampInt(day.dailyGoal || dailyGoal, 1, 100000),
          byDhikr,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(logRef, {
          uid,
          date: todayKey,
          total: clampInt(day.count, 0, 1000000),
          dailyTarget: clampInt(day.dailyGoal || dailyGoal, 1, 100000),
          byDhikr,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(
        err,
        logSnap.exists() ? OperationType.UPDATE : OperationType.CREATE,
        `users/${uid}/dailyLogs/${todayKey}`
      );
    }
  }

  // Persist latest completed worlds (up to 10 most recent, create-only)
  const recentCompleted = state.completedWorlds.slice(0, 10);
  if (recentCompleted.length > 0) {
    const batch = writeBatch(db);
    let ops = 0;
    for (const rec of recentCompleted) {
      const recId = sanitizeId(rec.id, 120, `rec-${rec.completedAt}`);
      const ref = doc(db, 'users', uid, 'noorCompleted', recId);
      const snap = await getDoc(ref).catch(() => null);
      if (!snap || !snap.exists()) {
        batch.set(ref, {
          uid,
          recordId: recId,
          worldId: sanitizeId(rec.worldId, 80, 'istighfar'),
          dhikrId: sanitizeId(rec.dhikrId, 80, 'istighfar'),
          seasonId: (rec.seasonId ?? '').slice(0, 80),
          chapter: clampInt(rec.chapter, 1, 100000),
          seed: rec.seed.slice(0, 100) || 'seed-v1',
          totalCount: clampInt(rec.totalCount, 1, 1000),
          completedAt: Math.max(1, Math.floor(rec.completedAt)),
          createdAt: serverTimestamp(),
        });
        ops++;
      }
    }
    if (ops > 0) {
      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}/noorCompleted`);
      }
    }
  }
}
