export type Language = 'fa' | 'ar' | 'ur' | 'tr' | 'en';

export type DhikrId =
  | 'astaghfirullah'
  | 'astaghfirullah-rabi'
  | 'subhanallah'
  | 'alhamdulillah'
  | 'allahu-akbar'
  | 'ya-hayyu-ya-qayyum'
  | 'la-ilaha-illallah'
  | 'salawat';

export interface DhikrPreset {
  id: DhikrId;
  arabic: string;
  transliteration: string;
  transliterationTr: string;
  meanings: Record<Language, string>;
  shortName: Record<Language, string>;
  target: number;
}

export type TreasureKind =
  | 'coin'
  | 'pearl'
  | 'emerald'
  | 'ruby'
  | 'ingot'
  | 'crown';

export interface FlyingDrop {
  id: number;
  kind: TreasureKind;
  createdAt: number;
  startXOffset: number;
  targetXOffset: number;
}

export interface DailyLogRecord {
  date: string; // YYYY-MM-DD
  total: number;
  dailyTarget: number;
  byDhikr: Partial<Record<DhikrId, number>>;
}

export interface PersistedStats {
  count: number;
  round: number;
  today: number;
  todayDate: string;
  dailyTarget: number;
  tasbihCompleted: number;
  total: number;
  dhikrId: DhikrId;
  soundEnabled: boolean;
  reciteEnabled: boolean;
  language: Language;
  localDailyLogs: Record<string, DailyLogRecord>;
}

export const ALLOWED_DHIKR_IDS: DhikrId[] = [
  'astaghfirullah',
  'astaghfirullah-rabi',
  'subhanallah',
  'alhamdulillah',
  'allahu-akbar',
  'ya-hayyu-ya-qayyum',
  'la-ilaha-illallah',
  'salawat',
];

export const DAILY_TARGET_PRESETS = [33, 100, 300, 500, 1000] as const;

export const DHIKR_PRESETS: DhikrPreset[] = [
  {
    id: 'astaghfirullah',
    arabic: 'أَسْتَغْفِرُ اللَّهَ',
    transliteration: 'Astaghfirullah',
    transliterationTr: 'Estağfirullah',
    meanings: {
      fa: 'از خداوند آمرزش می‌طلبم',
      ar: 'أطلب المغفرة من الله',
      ur: 'میں اللہ سے مغفرت مانگتا ہوں',
      tr: 'Allah’tan bağışlanma dilerim',
      en: 'I seek forgiveness from Allah',
    },
    shortName: {
      fa: 'استغفرالله',
      ar: 'أستغفر الله',
      ur: 'استغفراللہ',
      tr: 'Estağfirullah',
      en: 'Astaghfirullah',
    },
    target: 100,
  },
  {
    id: 'astaghfirullah-rabi',
    arabic: 'أَسْتَغْفِرُ اللَّهَ رَبِّي وَأَتُوبُ إِلَيْهِ',
    transliteration: 'Astaghfirullaha Rabbi wa atubu ilayh',
    transliterationTr: 'Estağfirullahe Rabbî ve etûbü ileyh',
    meanings: {
      fa: 'از پروردگارم آمرزش می‌طلبم و به سوی او بازمی‌گردم',
      ar: 'أطلب المغفرة من ربي وأرجع إليه تائباً',
      ur: 'میں اپنے رب سے معافی مانگتا ہوں اور اسی کی طرف توبہ کرتا ہوں',
      tr: 'Rabbim Allah’tan bağışlanma diler, O’na tövbe ederim',
      en: 'I seek forgiveness from my Lord and turn to Him',
    },
    shortName: {
      fa: 'استغفرالله ربی',
      ar: 'أستغفر الله ربي',
      ur: 'استغفراللہ ربی',
      tr: 'Estağfirullahe Rabbî',
      en: 'Astaghfirullaha Rabbi',
    },
    target: 100,
  },
  {
    id: 'subhanallah',
    arabic: 'سُبْحَانَ اللَّهِ',
    transliteration: 'SubhanAllah',
    transliterationTr: 'Sübhanallah',
    meanings: {
      fa: 'پاک و منزه است خداوند',
      ar: 'تنزّه الله وتقدّس عن كل نقص',
      ur: 'اللہ پاک ہے',
      tr: 'Allah her türlü noksandan uzaktır',
      en: 'Glory be to Allah',
    },
    shortName: {
      fa: 'سبحان‌الله',
      ar: 'سبحان الله',
      ur: 'سبحان اللہ',
      tr: 'Sübhanallah',
      en: 'SubhanAllah',
    },
    target: 100,
  },
  {
    id: 'alhamdulillah',
    arabic: 'الْحَمْدُ لِلَّهِ',
    transliteration: 'Alhamdulillah',
    transliterationTr: 'Elhamdülillah',
    meanings: {
      fa: 'ستایش مخصوص خداوند است',
      ar: 'الثناء والشكر لله وحده',
      ur: 'تمام تعریفیں اللہ کے لیے ہیں',
      tr: 'Bütün hamd ve övgüler Allah’adır',
      en: 'All praise is due to Allah',
    },
    shortName: {
      fa: 'الحمدلله',
      ar: 'الحمد لله',
      ur: 'الحمد للہ',
      tr: 'Elhamdülillah',
      en: 'Alhamdulillah',
    },
    target: 100,
  },
  {
    id: 'allahu-akbar',
    arabic: 'اللَّهُ أَكْبَرُ',
    transliteration: 'Allahu Akbar',
    transliterationTr: 'Allahu Ekber',
    meanings: {
      fa: 'خداوند از هر چیز بزرگ‌تر است',
      ar: 'الله أعظم وأجلّ من كل شيء',
      ur: 'اللہ سب سے بڑا ہے',
      tr: 'Allah en büyüktür',
      en: 'Allah is the Greatest',
    },
    shortName: {
      fa: 'الله اکبر',
      ar: 'الله أكبر',
      ur: 'اللہ اکبر',
      tr: 'Allahu Ekber',
      en: 'Allahu Akbar',
    },
    target: 100,
  },
  {
    id: 'ya-hayyu-ya-qayyum',
    arabic: 'يَا حَيُّ يَا قَيُّومُ',
    transliteration: 'Ya Hayyu Ya Qayyum',
    transliterationTr: 'Yâ Hayyü Yâ Kayyûm',
    meanings: {
      fa: 'ای زنده جاوید و ای نگهبان هستی',
      ar: 'يا دائم الحياة ويا قائمًا على شؤون خلقه',
      ur: 'اے ہمیشہ زندہ اور کائنات کو قائم رکھنے والے',
      tr: 'Ey daima diri olan ve her şeyi ayakta tutan Allah’ım',
      en: 'O Ever-Living, O Sustainer of all that exists',
    },
    shortName: {
      fa: 'یا حی و یا قیوم',
      ar: 'يا حي يا قيوم',
      ur: 'یا حی یا قیوم',
      tr: 'Yâ Hayyü Yâ Kayyûm',
      en: 'Ya Hayyu Ya Qayyum',
    },
    target: 100,
  },
  {
    id: 'la-ilaha-illallah',
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ',
    transliteration: 'La ilaha illallah',
    transliterationTr: 'Lâ ilâhe illallah',
    meanings: {
      fa: 'معبودی جز خدای یکتا نیست',
      ar: 'لا معبود بحق إلا الله وحده',
      ur: 'اللہ کے سوا کوئی معبود نہیں',
      tr: 'Allah’tan başka ilah yoktur',
      en: 'There is no deity worthy of worship except Allah',
    },
    shortName: {
      fa: 'لا اله الا الله',
      ar: 'لا إله إلا الله',
      ur: 'لا الہ الا اللہ',
      tr: 'Lâ ilâhe illallah',
      en: 'La ilaha illallah',
    },
    target: 100,
  },
  {
    id: 'salawat',
    arabic: 'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَآلِ مُحَمَّدٍ',
    transliteration: 'Allahumma salli ala Muhammad wa aali Muhammad',
    transliterationTr: 'Allahümme salli alâ Muhammedin ve âli Muhammed',
    meanings: {
      fa: 'خداوندا بر محمد و خاندان محمد درود فرست',
      ar: 'اللهم بارك وصلِّ على محمد وآل محمد',
      ur: 'اے اللہ! محمد اور آلِ محمد پر درود و سلام بھیج',
      tr: 'Allah’ım, Muhammed’e ve Muhammed’in âline salât eyle',
      en: 'O Allah, send blessings upon Muhammad and the family of Muhammad',
    },
    shortName: {
      fa: 'صلوات',
      ar: 'الصلاة على محمد وآله',
      ur: 'درود و صلوات',
      tr: 'Salavat',
      en: 'Salawat',
    },
    target: 100,
  },
];

export function isDhikrId(value: string): value is DhikrId {
  return (ALLOWED_DHIKR_IDS as string[]).includes(value);
}

export function getTreasureKindForCount(count: number): TreasureKind {
  if (count <= 0) return 'coin';
  if (count % 100 === 0) return 'crown';
  if (count % 25 === 0) return 'ingot';
  if (count % 10 === 0) return 'emerald';
  if (count % 7 === 0) return 'ruby';
  if (count % 5 === 0) return 'pearl';
  return 'coin';
}
