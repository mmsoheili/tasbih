export type Language = 'fa' | 'ar' | 'en';

export type CalendarSystem = 'persian' | 'gregorian';

export type SpecialEventId = 'none' | 'ramadan' | 'eid-fitr' | 'eid-adha';

export type WorldArchetype =
  | 'garden'
  | 'cosmos'
  | 'farm'
  | 'mountain'
  | 'oasis'
  | 'blossoms'
  | 'restoration';

export type NavTab = 'home' | 'worlds' | 'seasons' | 'collection' | 'stats' | 'settings';

export type ObjectKind =
  | 'seed'
  | 'sprout'
  | 'grass'
  | 'flower'
  | 'rose'
  | 'bush'
  | 'crop'
  | 'wheat'
  | 'sapling'
  | 'tree'
  | 'fruitTree'
  | 'palm'
  | 'pine'
  | 'stone'
  | 'pathStone'
  | 'spring'
  | 'streamTile'
  | 'waterfall'
  | 'fountain'
  | 'well'
  | 'bridge'
  | 'pavilion'
  | 'star'
  | 'planet'
  | 'nebula'
  | 'butterfly'
  | 'bird'
  | 'lantern'
  | 'cloud'
  | 'lily';

export interface LocalizedText {
  fa: string;
  ar: string;
  en: string;
}

export interface WorldPalette {
  skyTop: string;
  skyBottom: string;
  soilDry: string;
  soilLush: string;
  cliffLight: string;
  cliffDark: string;
  water: string;
  waterHighlight: string;
  foliageLight: string;
  foliageDark: string;
  accentGold: string;
  blossom: string;
  particle: string;
}

export interface MilestoneDef {
  level: number;
  minCount: number;
  maxCount: number;
  name: LocalizedText;
  description: LocalizedText;
  unlocksSummary: LocalizedText;
}

export interface WorldObjectPlacement {
  id: string;
  kind: ObjectKind;
  /** Isometric grid coordinates in [-1, 1] normalized space on the island diamond */
  gx: number;
  gy: number;
  /** Dhikr count (1..100) at which this object appears */
  unlockAt: number;
  /** Count at which this object reaches full maturity scale */
  matureAt: number;
  baseScale: number;
  maxScale: number;
  variant: number;
  layer: 'terrain' | 'water' | 'prop' | 'sky';
}

export interface WorldConfig {
  id: string;
  dhikrId: string;
  archetype: WorldArchetype;
  name: LocalizedText;
  subtitle: LocalizedText;
  arabicDhikr: string;
  transliteration: string;
  dhikrMeaning: LocalizedText;
  targetCount: number;
  defaultSeed: string;
  palette: WorldPalette;
  milestones: MilestoneDef[];
  ambientSoundKind: 'garden' | 'cosmos' | 'breeze' | 'water';
  completionBadgeTitle: LocalizedText;
  isSeasonal?: boolean;
  seasonId?: string;
  isCustom?: boolean;
}

export interface SeasonConfig {
  id: string;
  monthIndex: number; // 0..11
  name: LocalizedText;
  description: LocalizedText;
  archetype: WorldArchetype;
  palette: WorldPalette;
  particleStyle: 'gold' | 'petals' | 'fireflies' | 'snow' | 'stardust' | 'leaves';
  ambientMood: LocalizedText;
  specialFeature: LocalizedText;
  achievementTitle: LocalizedText;
  assetPrompts?: string[];
  isCustom?: boolean;
  published?: boolean;
  createdAt?: string;
}

export interface WorldProgressRecord {
  worldId: string;
  dhikrId: string;
  seasonId: string | null;
  chapter: number;
  currentCount: number;
  currentMilestone: number;
  totalWorldCount: number;
  seed: string;
  completedChapters: number;
  lastActivityAt: number;
}

export interface CompletedWorldRecord {
  id: string;
  worldId: string;
  dhikrId: string;
  seasonId: string | null;
  worldName: LocalizedText;
  archetype: WorldArchetype;
  palette: WorldPalette;
  chapter: number;
  seed: string;
  totalCount: number;
  completedAt: number;
  badgeTitle: LocalizedText;
}

export interface DhikrEventRecord {
  eventId: string;
  worldId: string;
  dhikrId: string;
  seasonId: string | null;
  chapter: number;
  delta: 1 | -1;
  dateKey: string; // YYYY-MM-DD local date
  timestamp: number;
  synced: boolean;
}

export interface DailyStatRecord {
  dateKey: string; // YYYY-MM-DD
  count: number;
  dailyGoal: number;
  byWorld: Record<string, number>;
}

export interface CosmeticItem {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  cost: number;
  kind: 'lanterns' | 'lilies' | 'arch' | 'butterflies' | 'chime' | 'sunbeams';
}

export interface AchievementDef {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  icon: 'seed' | 'session' | 'garden' | 'season' | 'seven' | 'hundred' | 'thousand' | 'explorer';
}

export interface UserSettings {
  language: Language;
  calendar: CalendarSystem;
  timeZone: string;
  dailyGoal: number;
  soundEnabled: boolean; // Muted by default per ethical/design spec
  ambientEnabled: boolean; // Muted by default
  voiceReciteEnabled: boolean; // Muted by default
  hapticEnabled: boolean;
  reducedMotion: boolean;
  lowPowerMode: boolean;
  specialEvent: SpecialEventId;
}

export interface GameSaveState {
  activeWorldId: string;
  activeSeasonId: string | null;
  totalDhikr: number;
  coins: number;
  worlds: Record<string, WorldProgressRecord>;
  completedWorlds: CompletedWorldRecord[];
  dailyStats: Record<string, DailyStatRecord>;
  unlockedAchievements: Record<string, number>; // id -> unlockedAt timestamp
  unlockedCosmetics: string[];
  equippedCosmetics: string[];
  customSeasons: SeasonConfig[];
  customWorlds: WorldConfig[];
  recentEventIds: string[]; // For undo stack (current session)
  updatedAt: number;
}
