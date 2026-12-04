import type {
  CalendarSystem,
  CompletedWorldRecord,
  DhikrEventRecord,
  GameSaveState,
  MilestoneDef,
  ObjectKind,
  SeasonConfig,
  WorldArchetype,
  WorldConfig,
  WorldObjectPlacement,
  WorldProgressRecord,
} from './types';
import { createSeededRng, seededRange } from './seededRandom';
import { CORE_WORLDS, getWorldById } from './worldsConfig';
import {
  CORE_SEASONS,
  buildSeasonalWorldConfig,
  getActiveMonthIndex,
} from './seasonsConfig';
import { COSMETIC_DECORATIONS } from './rewardsConfig';
import {
  loadSaveStateFromIDB,
  persistSaveStateToIDB,
  putDhikrEventInIDB,
} from '../storage/indexedDb';

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createEventId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `evt-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * 1. MilestoneManager — resolves stage index (0..7), descriptions, and crossed transitions.
 */
export const MilestoneManager = {
  getMilestoneForCount(world: WorldConfig, count: number): MilestoneDef {
    const clamped = Math.max(0, Math.min(world.targetCount, count));
    for (let i = world.milestones.length - 1; i >= 0; i--) {
      const m = world.milestones[i];
      if (clamped >= m.minCount) {
        return m;
      }
    }
    return world.milestones[0];
  },

  didCrossMilestone(world: WorldConfig, prevCount: number, nextCount: number): MilestoneDef | null {
    if (nextCount <= prevCount) return null;
    const prev = this.getMilestoneForCount(world, prevCount);
    const next = this.getMilestoneForCount(world, nextCount);
    return next.level > prev.level ? next : null;
  },
};

/**
 * 2. GrowthManager — deterministically generates 100+ world entities distributed
 * across steps 1..100 so EVERY single dhikr tap creates visible growth or a new object.
 */
export const GrowthManager = {
  buildObjectPlan(world: WorldConfig, seed: string): WorldObjectPlacement[] {
    const rng = createSeededRng(`${world.id}:${seed}`);
    const objects: WorldObjectPlacement[] = [];
    const arch: WorldArchetype = world.archetype;

    const pushIso = (
      kind: ObjectKind,
      unlockAt: number,
      matureAt: number,
      layer: WorldObjectPlacement['layer'],
      minRadius = 0.08,
      maxRadius = 0.82,
      baseScale = 0.45,
      maxScale = 1.0,
      fixedPos?: [number, number]
    ) => {
      let gx: number;
      let gy: number;
      if (fixedPos) {
        [gx, gy] = fixedPos;
      } else {
        // Keep inside the isometric diamond: |gx| + |gy| <= maxRadius
        let tries = 0;
        do {
          gx = seededRange(rng, -maxRadius, maxRadius);
          gy = seededRange(rng, -maxRadius, maxRadius);
          tries++;
        } while (
          (Math.abs(gx) + Math.abs(gy) > maxRadius ||
            Math.hypot(gx, gy) < minRadius) &&
          tries < 16
        );
      }

      objects.push({
        id: `${world.id}-${kind}-${objects.length}`,
        kind,
        gx,
        gy,
        unlockAt,
        matureAt,
        baseScale,
        maxScale,
        variant: Math.floor(rng() * 4),
        layer,
      });
    };

    if (arch === 'cosmos') {
      // Steps 1..15: glowing stardust & tiny stars
      for (let step = 1; step <= 15; step++) {
        pushIso('star', step, step + 18, 'prop', 0.05, 0.92, 0.4, 1.0);
      }
      // Steps 16..35: brighter constellation stars
      for (let step = 16; step <= 35; step++) {
        pushIso('star', step, step + 15, 'prop', 0.1, 0.9, 0.55, 1.2);
      }
      // Steps 36..55: orbiting planets & moons
      for (let step = 36; step <= 55; step++) {
        pushIso(step % 3 === 0 ? 'planet' : 'star', step, step + 16, 'prop', 0.12, 0.85, 0.45, 1.15);
      }
      // Steps 56..80: luminous nebulae + crystal lanterns
      for (let step = 56; step <= 80; step++) {
        pushIso(step % 4 === 0 ? 'nebula' : step % 5 === 0 ? 'planet' : 'star', step, step + 14, step % 4 === 0 ? 'terrain' : 'prop', 0.1, 0.88, 0.5, 1.25);
      }
      // Steps 81..100: full galaxy crescendo
      for (let step = 81; step <= 100; step++) {
        pushIso(step % 3 === 0 ? 'nebula' : step % 4 === 0 ? 'planet' : 'star', step, 100, step % 3 === 0 ? 'terrain' : 'sky', 0.05, 0.92, 0.65, 1.35);
      }
      return objects;
    }

    // --- Land-based Isometric Worlds (Garden, Farm, Mountain, Oasis, Blossoms, Restoration) ---

    // Stage 1 (1..10): Seeds / Path Stones / Well / Rose Buds
    for (let step = 1; step <= 10; step++) {
      if (arch === 'restoration' || arch === 'mountain') {
        const t = (step - 1) / 9;
        pushIso('pathStone', step, step + 6, 'terrain', 0, 0.85, 0.7, 1.0, [
          -0.42 + t * 0.78,
          0.35 - t * 0.65 + (rng() - 0.5) * 0.08,
        ]);
      } else if (arch === 'oasis' && step === 5) {
        pushIso('well', 5, 16, 'prop', 0, 0.3, 0.6, 1.0, [-0.14, -0.1]);
      } else if (arch === 'blossoms') {
        pushIso(step % 2 === 0 ? 'sprout' : 'seed', step, step + 14, 'prop', 0.14, 0.78, 0.5, 1.0);
      } else {
        pushIso(step <= 5 ? 'seed' : 'sprout', step, step + 12, 'prop', 0.14, 0.78, 0.5, 1.0);
      }
    }

    // Stage 2 (11..25): Grass, Crop Rows, Wildflowers, Tiny Bushes
    for (let step = 11; step <= 25; step++) {
      if (arch === 'farm') {
        const idx = step - 11;
        const row = Math.floor(idx / 5);
        const col = idx % 5;
        pushIso('crop', step, step + 25, 'prop', 0, 0.85, 0.45, 1.1, [
          -0.48 + col * 0.22,
          -0.25 + row * 0.22,
        ]);
      } else if (arch === 'blossoms') {
        pushIso(step % 2 === 0 ? 'rose' : 'bush', step, step + 20, 'prop', 0.18, 0.8, 0.45, 1.05);
      } else if (arch === 'restoration' && step === 20) {
        pushIso('bridge', 20, 34, 'prop', 0, 0.3, 0.65, 1.05, [0.02, 0.08]);
      } else if (arch === 'oasis' && step === 18) {
        pushIso('spring', 18, 36, 'water', 0, 0.3, 0.55, 1.05, [-0.18, -0.22]);
      } else {
        const kind: ObjectKind = step % 3 === 0 ? 'flower' : 'grass';
        pushIso(kind, step, step + 16, 'prop', 0.15, 0.82, 0.45, 1.05);
      }
    }

    // Stage 3 (26..40): Young Trees / Palms / Pines / Restored Arch & Bushes
    for (let step = 26; step <= 40; step++) {
      if (arch === 'oasis') {
        pushIso(step % 2 === 0 ? 'palm' : 'bush', step, step + 26, 'prop', 0.22, 0.78, 0.42, 1.08);
      } else if (arch === 'mountain') {
        pushIso(step % 2 === 0 ? 'pine' : 'flower', step, step + 22, 'prop', 0.2, 0.78, 0.45, 1.1);
      } else if (arch === 'farm') {
        pushIso(step % 3 === 0 ? 'sapling' : 'wheat', step, step + 24, 'prop', 0.18, 0.8, 0.45, 1.1);
      } else if (arch === 'blossoms') {
        pushIso(step % 3 === 0 ? 'sapling' : 'rose', step, step + 24, 'prop', 0.18, 0.78, 0.48, 1.12);
      } else {
        const kind: ObjectKind = step % 2 === 0 ? 'sapling' : step % 3 === 0 ? 'bush' : 'flower';
        pushIso(kind, step, step + 28, 'prop', 0.22, 0.78, 0.42, 1.1);
      }
    }

    // Stage 4 (41..60): Flowing Water / Spring / Stream / Fountain / Restored Pavilion
    const streamCoords: Array<[number, number]> = [
      [-0.36, -0.28],
      [-0.24, -0.18],
      [-0.12, -0.08],
      [0.0, 0.02],
      [0.12, 0.14],
      [0.24, 0.26],
      [0.34, 0.36],
    ];
    for (let step = 41; step <= 60; step++) {
      if (step === 41) {
        if (arch === 'blossoms') {
          pushIso('fountain', 41, 62, 'prop', 0, 0.2, 0.55, 1.08, [0.0, -0.02]);
        } else {
          pushIso('spring', 41, 56, 'water', 0, 0.4, 0.55, 1.05, [-0.38, -0.3]);
        }
      } else if (step <= 48 && arch !== 'blossoms') {
        const coord = streamCoords[step - 42] ?? [0, 0];
        pushIso('streamTile', step, step + 10, 'water', 0, 0.8, 0.55, 1.05, coord);
      } else if (arch === 'restoration' && step === 52) {
        pushIso('pavilion', 52, 72, 'prop', 0, 0.4, 0.55, 1.08, [0.32, -0.26]);
      } else if (arch === 'oasis') {
        pushIso(step % 3 === 0 ? 'palm' : 'flower', step, step + 20, 'prop', 0.24, 0.8, 0.5, 1.12);
      } else if (arch === 'farm') {
        pushIso(step % 2 === 0 ? 'wheat' : 'flower', step, step + 18, 'prop', 0.2, 0.82, 0.5, 1.15);
      } else if (arch === 'mountain') {
        pushIso(step % 2 === 0 ? 'pine' : 'stone', step, step + 18, 'prop', 0.2, 0.82, 0.5, 1.1);
      } else {
        pushIso(step % 2 === 0 ? 'tree' : 'flower', step, step + 22, 'prop', 0.22, 0.8, 0.45, 1.12);
      }
    }

    // Stage 5 (61..80): Mature Fruit Trees, Butterflies, Birds, Lanterns
    for (let step = 61; step <= 80; step++) {
      if (step === 64 || step === 70 || step === 76) {
        pushIso('butterfly', step, step + 6, 'sky', 0.05, 0.72, 0.7, 1.0);
      } else if (step === 68 || step === 74) {
        pushIso('bird', step, step + 6, 'sky', 0.1, 0.78, 0.7, 1.0);
      } else if (arch === 'blossoms') {
        pushIso(step % 2 === 0 ? 'rose' : 'fruitTree', step, step + 16, 'prop', 0.22, 0.82, 0.55, 1.15);
      } else if (arch === 'oasis') {
        pushIso(step % 3 === 0 ? 'lantern' : 'palm', step, step + 16, 'prop', 0.24, 0.82, 0.55, 1.15);
      } else if (arch === 'farm') {
        pushIso(step % 2 === 0 ? 'fruitTree' : 'wheat', step, step + 16, 'prop', 0.22, 0.82, 0.55, 1.15);
      } else if (arch === 'mountain') {
        pushIso(step % 3 === 0 ? 'lantern' : 'pine', step, step + 16, 'prop', 0.22, 0.8, 0.55, 1.15);
      } else {
        pushIso(step % 2 === 0 ? 'fruitTree' : 'flower', step, step + 18, 'prop', 0.22, 0.82, 0.52, 1.16);
      }
    }

    // Stage 6 (81..100): Waterfall, Blooming Finale, Lanterns, Clouds & Full Sanctuary
    for (let step = 81; step <= 100; step++) {
      if (step === 81) {
        pushIso('waterfall', 81, 92, 'water', 0, 0.6, 0.75, 1.1, [0.42, 0.42]);
      } else if (step === 86 || step === 93) {
        pushIso('cloud', step, 100, 'sky', 0.1, 0.85, 0.75, 1.1);
      } else if (step === 90 || step === 98) {
        pushIso('lantern', step, 100, 'prop', 0.25, 0.78, 0.7, 1.05);
      } else if (step === 95) {
        pushIso('butterfly', step, 100, 'sky', 0.1, 0.7, 0.8, 1.05);
      } else if (arch === 'blossoms') {
        pushIso(step % 2 === 0 ? 'rose' : 'lily', step, 100, 'prop', 0.15, 0.82, 0.6, 1.15);
      } else if (arch === 'oasis') {
        pushIso(step % 2 === 0 ? 'palm' : 'lily', step, 100, 'prop', 0.22, 0.82, 0.6, 1.15);
      } else {
        pushIso(step % 2 === 0 ? 'flower' : 'fruitTree', step, 100, 'prop', 0.2, 0.84, 0.6, 1.18);
      }
    }

    return objects;
  },

  computeObjectScale(obj: WorldObjectPlacement, count: number): number {
    if (count < obj.unlockAt) return 0;
    const span = Math.max(1, obj.matureAt - obj.unlockAt);
    const t = Math.min(1, Math.max(0, (count - obj.unlockAt) / span));
    // Smooth ease-out curve for organic growth
    const eased = 1 - Math.pow(1 - t, 2);
    return obj.baseScale + (obj.maxScale - obj.baseScale) * eased;
  },
};

/**
 * 3. AssetManager — tracks procedural textures & optional custom cached visual assets.
 */
export const AssetManager = {
  cachedAssetUrls: new Map<string, string>(),

  registerAsset(key: string, url: string): void {
    this.cachedAssetUrls.set(key, url);
  },

  getAssetUrl(key: string): string | null {
    return this.cachedAssetUrls.get(key) ?? null;
  },
};

/**
 * 4. AnimationManager — centralizes motion budgets & reduced-motion parameters.
 */
export const AnimationManager = {
  getParticleBudget(reducedMotion: boolean, lowPowerMode: boolean): number {
    if (reducedMotion) return 0;
    if (lowPowerMode) return 8;
    return 24;
  },

  getTweenDuration(baseMs: number, reducedMotion: boolean): number {
    return reducedMotion ? 40 : baseMs;
  },
};

/**
 * 5. SeasonManager — resolves active monthly season and merges admin-published seasons.
 */
export const SeasonManager = {
  getAllSeasons(customSeasons: SeasonConfig[] = []): SeasonConfig[] {
    const publishedCustom = customSeasons.filter((s) => s.published !== false);
    return [...CORE_SEASONS, ...publishedCustom];
  },

  getCurrentMonthlySeason(
    calendar: CalendarSystem,
    customSeasons: SeasonConfig[] = [],
    date = new Date()
  ): SeasonConfig {
    const monthIdx = getActiveMonthIndex(calendar, date);
    const all = this.getAllSeasons(customSeasons);
    return all.find((s) => s.monthIndex === monthIdx) ?? CORE_SEASONS[0];
  },

  getSeasonalWorld(season: SeasonConfig): WorldConfig {
    return buildSeasonalWorldConfig(season);
  },
};

/**
 * 6. RewardManager — evaluates symbolic achievements and handles cosmetic unlocks.
 */
export const RewardManager = {
  evaluateAchievements(state: GameSaveState, todayKey: string): Record<string, number> {
    const next = { ...state.unlockedAchievements };
    const now = Date.now();
    const unlock = (id: string, condition: boolean) => {
      if (condition && !next[id]) {
        next[id] = now;
      }
    };

    const todayCount = state.dailyStats[todayKey]?.count ?? 0;
    const touchedWorlds = Object.values(state.worlds).filter((w) => w.totalWorldCount > 0).length;
    const completedSeasonal = state.completedWorlds.some((w) => Boolean(w.seasonId));

    unlock('first-seed', state.totalDhikr >= 1);
    unlock('first-session', todayCount >= 33);
    unlock('first-garden', state.completedWorlds.length >= 1);
    unlock('first-seasonal', completedSeasonal);
    unlock('seven-worlds', state.completedWorlds.length >= 7);
    unlock('hundred-dhikr', state.totalDhikr >= 100);
    unlock('thousand-dhikr', state.totalDhikr >= 1000);
    unlock('world-explorer', touchedWorlds >= 3);

    return next;
  },

  unlockCosmetic(state: GameSaveState, cosmeticId: string): GameSaveState {
    const item = COSMETIC_DECORATIONS.find((c) => c.id === cosmeticId);
    if (!item) return state;
    if (state.unlockedCosmetics.includes(cosmeticId)) return state;
    if (state.coins < item.cost) return state;

    return {
      ...state,
      coins: state.coins - item.cost,
      unlockedCosmetics: [...state.unlockedCosmetics, cosmeticId],
      equippedCosmetics: [...state.equippedCosmetics, cosmeticId],
      updatedAt: Date.now(),
    };
  },

  toggleCosmetic(state: GameSaveState, cosmeticId: string): GameSaveState {
    if (!state.unlockedCosmetics.includes(cosmeticId)) return state;
    const isEquipped = state.equippedCosmetics.includes(cosmeticId);
    return {
      ...state,
      equippedCosmetics: isEquipped
        ? state.equippedCosmetics.filter((id) => id !== cosmeticId)
        : [...state.equippedCosmetics, cosmeticId],
      updatedAt: Date.now(),
    };
  },
};

/**
 * 7. ProgressManager — pure state transitions for dhikr recording, undo, chapters, and streaks.
 */
export const ProgressManager = {
  createInitialState(): GameSaveState {
    const worlds: Record<string, WorldProgressRecord> = {};
    for (const w of CORE_WORLDS) {
      worlds[w.id] = {
        worldId: w.id,
        dhikrId: w.dhikrId,
        seasonId: null,
        chapter: 1,
        currentCount: 0,
        currentMilestone: 0,
        totalWorldCount: 0,
        seed: w.defaultSeed,
        completedChapters: 0,
        lastActivityAt: 0,
      };
    }

    return {
      activeWorldId: 'istighfar',
      activeSeasonId: null,
      totalDhikr: 0,
      coins: 0,
      worlds,
      completedWorlds: [],
      dailyStats: {},
      unlockedAchievements: {},
      unlockedCosmetics: [],
      equippedCosmetics: [],
      customSeasons: [],
      customWorlds: [],
      recentEventIds: [],
      updatedAt: Date.now(),
    };
  },

  ensureWorldProgress(
    state: GameSaveState,
    world: WorldConfig
  ): WorldProgressRecord {
    const existing = state.worlds[world.id];
    if (existing) return existing;
    return {
      worldId: world.id,
      dhikrId: world.dhikrId,
      seasonId: world.seasonId ?? null,
      chapter: 1,
      currentCount: 0,
      currentMilestone: 0,
      totalWorldCount: 0,
      seed: world.defaultSeed,
      completedChapters: 0,
      lastActivityAt: 0,
    };
  },

  recordDhikr(
    state: GameSaveState,
    world: WorldConfig,
    dailyGoal: number
  ): {
    nextState: GameSaveState;
    event: DhikrEventRecord;
    crossedMilestone: MilestoneDef | null;
    completedRecord: CompletedWorldRecord | null;
    alreadyAtCap: boolean;
  } {
    const wp = this.ensureWorldProgress(state, world);
    if (wp.currentCount >= world.targetCount) {
      return {
        nextState: state,
        event: {
          eventId: '',
          worldId: world.id,
          dhikrId: world.dhikrId,
          seasonId: world.seasonId ?? null,
          chapter: wp.chapter,
          delta: 1,
          dateKey: getLocalDateKey(),
          timestamp: Date.now(),
          synced: true,
        },
        crossedMilestone: null,
        completedRecord: null,
        alreadyAtCap: true,
      };
    }

    const now = Date.now();
    const dateKey = getLocalDateKey(new Date(now));
    const prevCount = wp.currentCount;
    const nextCount = Math.min(world.targetCount, prevCount + 1);
    const milestone = MilestoneManager.getMilestoneForCount(world, nextCount);
    const crossedMilestone = MilestoneManager.didCrossMilestone(world, prevCount, nextCount);

    const updatedWp: WorldProgressRecord = {
      ...wp,
      currentCount: nextCount,
      currentMilestone: milestone.level,
      totalWorldCount: wp.totalWorldCount + 1,
      completedChapters:
        nextCount >= world.targetCount ? wp.completedChapters + 1 : wp.completedChapters,
      lastActivityAt: now,
    };

    const existingDay = state.dailyStats[dateKey] ?? {
      dateKey,
      count: 0,
      dailyGoal,
      byWorld: {},
    };
    const updatedDay = {
      ...existingDay,
      count: existingDay.count + 1,
      dailyGoal,
      byWorld: {
        ...existingDay.byWorld,
        [world.id]: (existingDay.byWorld[world.id] ?? 0) + 1,
      },
    };

    let completedRecord: CompletedWorldRecord | null = null;
    const nextCompletedWorlds = [...state.completedWorlds];
    if (nextCount >= world.targetCount) {
      completedRecord = {
        id: `${world.id}-ch${wp.chapter}-${now}`,
        worldId: world.id,
        dhikrId: world.dhikrId,
        seasonId: world.seasonId ?? null,
        worldName: world.name,
        archetype: world.archetype,
        palette: world.palette,
        chapter: wp.chapter,
        seed: wp.seed,
        totalCount: world.targetCount,
        completedAt: now,
        badgeTitle: world.completionBadgeTitle,
      };
      nextCompletedWorlds.unshift(completedRecord);
    }

    const eventId = createEventId();
    const event: DhikrEventRecord = {
      eventId,
      worldId: world.id,
      dhikrId: world.dhikrId,
      seasonId: world.seasonId ?? null,
      chapter: wp.chapter,
      delta: 1,
      dateKey,
      timestamp: now,
      synced: false,
    };

    const draft: GameSaveState = {
      ...state,
      totalDhikr: state.totalDhikr + 1,
      coins: state.coins + 1,
      worlds: {
        ...state.worlds,
        [world.id]: updatedWp,
      },
      completedWorlds: nextCompletedWorlds,
      dailyStats: {
        ...state.dailyStats,
        [dateKey]: updatedDay,
      },
      recentEventIds: [...state.recentEventIds.slice(-19), eventId],
      updatedAt: now,
    };

    draft.unlockedAchievements = RewardManager.evaluateAchievements(draft, dateKey);

    return {
      nextState: draft,
      event,
      crossedMilestone,
      completedRecord,
      alreadyAtCap: false,
    };
  },

  undoLastDhikr(
    state: GameSaveState,
    world: WorldConfig,
    dailyGoal: number
  ): { nextState: GameSaveState; event: DhikrEventRecord | null } {
    const wp = this.ensureWorldProgress(state, world);
    if (wp.currentCount <= 0 || wp.currentCount >= world.targetCount) {
      return { nextState: state, event: null };
    }

    const now = Date.now();
    const dateKey = getLocalDateKey(new Date(now));
    const nextCount = Math.max(0, wp.currentCount - 1);
    const milestone = MilestoneManager.getMilestoneForCount(world, nextCount);

    const updatedWp: WorldProgressRecord = {
      ...wp,
      currentCount: nextCount,
      currentMilestone: milestone.level,
      totalWorldCount: Math.max(0, wp.totalWorldCount - 1),
      lastActivityAt: now,
    };

    const existingDay = state.dailyStats[dateKey];
    const nextDailyStats = { ...state.dailyStats };
    if (existingDay && existingDay.count > 0) {
      nextDailyStats[dateKey] = {
        ...existingDay,
        count: Math.max(0, existingDay.count - 1),
        dailyGoal,
        byWorld: {
          ...existingDay.byWorld,
          [world.id]: Math.max(0, (existingDay.byWorld[world.id] ?? 0) - 1),
        },
      };
    }

    const event: DhikrEventRecord = {
      eventId: createEventId(),
      worldId: world.id,
      dhikrId: world.dhikrId,
      seasonId: world.seasonId ?? null,
      chapter: wp.chapter,
      delta: -1,
      dateKey,
      timestamp: now,
      synced: false,
    };

    const nextState: GameSaveState = {
      ...state,
      totalDhikr: Math.max(0, state.totalDhikr - 1),
      coins: Math.max(0, state.coins - 1),
      worlds: {
        ...state.worlds,
        [world.id]: updatedWp,
      },
      dailyStats: nextDailyStats,
      recentEventIds: state.recentEventIds.slice(0, -1),
      updatedAt: now,
    };

    return { nextState, event };
  },

  startNextChapter(state: GameSaveState, world: WorldConfig): GameSaveState {
    const wp = this.ensureWorldProgress(state, world);
    const nextChapter = wp.chapter + 1;
    const nextSeed = `${world.defaultSeed}-ch${nextChapter}`;
    const updatedWp: WorldProgressRecord = {
      ...wp,
      chapter: nextChapter,
      currentCount: 0,
      currentMilestone: 0,
      seed: nextSeed,
      lastActivityAt: Date.now(),
    };

    return {
      ...state,
      worlds: {
        ...state.worlds,
        [world.id]: updatedWp,
      },
      updatedAt: Date.now(),
    };
  },

  computeGentleActiveStreak(dailyStats: Record<string, { count: number }>): {
    currentStreak: number;
    activeDays: number;
  } {
    const activeKeys = Object.entries(dailyStats)
      .filter(([, v]) => v.count > 0)
      .map(([k]) => k);

    const today = new Date();
    const todayKey = getLocalDateKey(today);
    const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (!dailyStats[todayKey] || dailyStats[todayKey].count <= 0) {
      cursor.setDate(cursor.getDate() - 1);
    }

    let streak = 0;
    for (let i = 0; i < 365; i++) {
      const k = getLocalDateKey(cursor);
      if (dailyStats[k] && dailyStats[k].count > 0) {
        streak++;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }

    return { currentStreak: streak, activeDays: activeKeys.length };
  },
};

/**
 * 8. SaveManager — coordinates IndexedDB loading, saving, event logging, and JSON export.
 */
export const SaveManager = {
  async load(): Promise<GameSaveState> {
    const saved = await loadSaveStateFromIDB();
    if (!saved) {
      return ProgressManager.createInitialState();
    }
    const base = ProgressManager.createInitialState();
    return {
      ...base,
      ...saved,
      worlds: {
        ...base.worlds,
        ...(saved.worlds ?? {}),
      },
      completedWorlds: Array.isArray(saved.completedWorlds) ? saved.completedWorlds : [],
      dailyStats: saved.dailyStats ?? {},
      unlockedAchievements: saved.unlockedAchievements ?? {},
      unlockedCosmetics: Array.isArray(saved.unlockedCosmetics) ? saved.unlockedCosmetics : [],
      equippedCosmetics: Array.isArray(saved.equippedCosmetics) ? saved.equippedCosmetics : [],
      customSeasons: Array.isArray(saved.customSeasons) ? saved.customSeasons : [],
      customWorlds: Array.isArray(saved.customWorlds) ? saved.customWorlds : [],
      recentEventIds: Array.isArray(saved.recentEventIds) ? saved.recentEventIds : [],
    };
  },

  async save(state: GameSaveState, event?: DhikrEventRecord | null): Promise<void> {
    await persistSaveStateToIDB(state);
    if (event && event.eventId) {
      await putDhikrEventInIDB(event);
    }
  },

  resolveWorldConfig(state: GameSaveState, worldId: string): WorldConfig {
    if (worldId.startsWith('seasonal-')) {
      const seasonId = worldId.replace(/^seasonal-/, '');
      const allSeasons = SeasonManager.getAllSeasons(state.customSeasons);
      const found = allSeasons.find((s) => s.id === seasonId);
      if (found) return buildSeasonalWorldConfig(found);
    }
    return getWorldById(worldId, state.customWorlds);
  },

  exportBackupJson(state: GameSaveState): string {
    return JSON.stringify(
      {
        app: 'Garden of Noor',
        exportedAt: new Date().toISOString(),
        data: state,
      },
      null,
      2
    );
  },
};
