import type {
  CalendarSystem,
  LocalizedText,
  SeasonConfig,
  SpecialEventId,
  WorldConfig,
} from './types';
import { CORE_WORLDS } from './worldsConfig';

export const CORE_SEASONS: SeasonConfig[] = [
  {
    id: 'season-01-spring-awakening',
    monthIndex: 0,
    name: { fa: 'بیداری بهار', ar: 'صحوة الربيع', en: 'Spring Awakening' },
    description: {
      fa: 'جوانه‌های تازه، نسیم ملایم بهاری و جویبارهای زلال کوهستان.',
      ar: 'براعم جديدة ونسيم ربيعي لطيف وجداول صافية.',
      en: 'Fresh sprouts, gentle spring breeze, and clear meadow streams.',
    },
    archetype: 'garden',
    palette: {
      skyTop: '#D8F1E5',
      skyBottom: '#FAF4E3',
      soilDry: '#C2A682',
      soilLush: '#4EA96D',
      cliffLight: '#AE855B',
      cliffDark: '#7A593A',
      water: '#37C0B7',
      waterHighlight: '#A7F6EE',
      foliageLight: '#58BA78',
      foliageDark: '#1F734B',
      accentGold: '#E9B53F',
      blossom: '#F6A8BE',
      particle: '#FDE89D',
    },
    particleStyle: 'gold',
    ambientMood: { fa: 'نسیم بهاری', ar: 'نسيم الربيع', en: 'Spring Breeze' },
    specialFeature: { fa: 'شکوفه‌های تازه بهاری', ar: 'أزهار الربيع الأولى', en: 'Fresh spring blooms' },
    achievementTitle: { fa: 'همراه بیداری بهار', ar: 'رفيق صحوة الربيع', en: 'Spring Awakening Finisher' },
    published: true,
  },
  {
    id: 'season-02-blossom-valley',
    monthIndex: 1,
    name: { fa: 'دره شکوفه‌ها', ar: 'وادي الأزهار', en: 'Blossom Valley' },
    description: {
      fa: 'بارش آرام گلبرگ‌های صورتی بر فراز فواره‌های فیروزه‌ای.',
      ar: 'تساقط لطيف لبتلات الزهور فوق نوافير فيروزية.',
      en: 'Soft drifting petals floating above turquoise courtyard fountains.',
    },
    archetype: 'blossoms',
    palette: {
      skyTop: '#F4E3EC',
      skyBottom: '#FCF6EB',
      soilDry: '#C7A991',
      soilLush: '#52A373',
      cliffLight: '#B48D72',
      cliffDark: '#825F4B',
      water: '#3EC4C0',
      waterHighlight: '#B6FAF6',
      foliageLight: '#57AD79',
      foliageDark: '#236F4B',
      accentGold: '#E8B243',
      blossom: '#EE7CA1',
      particle: '#FBC7DA',
    },
    particleStyle: 'petals',
    ambientMood: { fa: 'عطر گلبرگ', ar: 'عبق البتلات', en: 'Drifting Petals' },
    specialFeature: { fa: 'گلبرگ‌های روان در نسیم', ar: 'بتلات متطايرة', en: 'Floating blossom petals' },
    achievementTitle: { fa: 'مسافر دره شکوفه‌ها', ar: 'زائر وادي الأزهار', en: 'Blossom Valley Finisher' },
    published: true,
  },
  {
    id: 'season-03-enchanted-forest',
    monthIndex: 2,
    name: { fa: 'جنگل افسونگر', ar: 'الغابة المسحورة', en: 'Enchanted Forest' },
    description: {
      fa: 'درختان سرسبز انبوه و رقص آرام کرم‌های شب‌تاب طلایی.',
      ar: 'أشجار زمردية وارفة ورقص هادئ لليراعات الذهبية.',
      en: 'Lush emerald canopy lit by gentle golden fireflies.',
    },
    archetype: 'garden',
    palette: {
      skyTop: '#CBE6DB',
      skyBottom: '#EEF4E4',
      soilDry: '#A89477',
      soilLush: '#348658',
      cliffLight: '#8E7355',
      cliffDark: '#5E4934',
      water: '#2AA7A3',
      waterHighlight: '#8AEBE6',
      foliageLight: '#3B9C67',
      foliageDark: '#16543A',
      accentGold: '#F2C75C',
      blossom: '#9BE5C4',
      particle: '#FBE58B',
    },
    particleStyle: 'fireflies',
    ambientMood: { fa: 'نور شب‌تاب', ar: 'ضوء اليراعات', en: 'Lantern Fireflies' },
    specialFeature: { fa: 'درخشش شب‌تاب‌های طلایی', ar: 'توهج اليراعات', en: 'Golden firefly glow' },
    achievementTitle: { fa: 'نگهبان جنگل نور', ar: 'حارس الغابة المضيئة', en: 'Enchanted Forest Finisher' },
    published: true,
  },
  {
    id: 'season-04-desert-oasis',
    monthIndex: 3,
    name: { fa: 'واحه کویر', ar: 'واحة الصحراء', en: 'Desert Oasis' },
    description: {
      fa: 'نخل‌های سرافراز و چشمه خنک فیروزه‌ای در دل شن‌های طلایی.',
      ar: 'نخيل باسق ونبع فيروزي عذب بين الرمال الذهبية.',
      en: 'Tall date palms and cool turquoise springs amid golden dunes.',
    },
    archetype: 'oasis',
    palette: {
      skyTop: '#DCF0ED',
      skyBottom: '#FBEBD0',
      soilDry: '#E3C38E',
      soilLush: '#CEB279',
      cliffLight: '#C79B61',
      cliffDark: '#8E693C',
      water: '#27BAB7',
      waterHighlight: '#A3F7F2',
      foliageLight: '#49A26B',
      foliageDark: '#226A43',
      accentGold: '#ECBA44',
      blossom: '#F6B86C',
      particle: '#FDE9A6',
    },
    particleStyle: 'gold',
    ambientMood: { fa: 'آرامش واحه', ar: 'سكينة الواحة', en: 'Oasis Serenity' },
    specialFeature: { fa: 'نخلستان و چشمه فیروزه‌ای', ar: 'النخيل والواحة الفيروزية', en: 'Palms & turquoise spring' },
    achievementTitle: { fa: 'مسافر واحه کویر', ar: 'رحالة واحة الصحراء', en: 'Desert Oasis Finisher' },
    published: true,
  },
  {
    id: 'season-05-underwater-paradise',
    monthIndex: 4,
    name: { fa: 'بهشت فیروزه‌ای آب‌ها', ar: 'جنة الأعماق الفيروزية', en: 'Underwater Paradise' },
    description: {
      fa: 'پرتوهای آرام نور در آب‌های شفاف فیروزه‌ای و باغ‌های مرجانی.',
      ar: 'أشعة نور هادئة في مياه فيروزية صافية وحدائق مرجانية.',
      en: 'Sunlit turquoise waters with glowing sea pearls and swaying reefs.',
    },
    archetype: 'oasis',
    palette: {
      skyTop: '#BEECEB',
      skyBottom: '#E3F8F5',
      soilDry: '#9AC7C2',
      soilLush: '#329B98',
      cliffLight: '#498A91',
      cliffDark: '#265E68',
      water: '#1FA7B3',
      waterHighlight: '#9CF9F8',
      foliageLight: '#43B8A6',
      foliageDark: '#1A6E6B',
      accentGold: '#F4CB67',
      blossom: '#F39DB1',
      particle: '#C2FCF7',
    },
    particleStyle: 'stardust',
    ambientMood: { fa: 'شفافیت آب', ar: 'صفاء المياه', en: 'Crystal Waters' },
    specialFeature: { fa: 'حباب‌های نور در آب زلال', ar: 'فقاعات النور', en: 'Luminous water ripples' },
    achievementTitle: { fa: 'نگهبان بهشت فیروزه‌ای', ar: 'حارس الأعماق الفيروزية', en: 'Turquoise Waters Finisher' },
    published: true,
  },
  {
    id: 'season-06-golden-harvest',
    monthIndex: 5,
    name: { fa: 'برداشت طلایی', ar: 'الحصاد الذهبي', en: 'Golden Harvest' },
    description: {
      fa: 'خوشه‌های طلایی گندم و نور گرم پایان تابستان.',
      ar: 'سنابل قمح ذهبية ونور دافئ في أواخر الصيف.',
      en: 'Golden wheat sheaves swaying under warm late-summer sunlight.',
    },
    archetype: 'farm',
    palette: {
      skyTop: '#ECEAD7',
      skyBottom: '#FDF2D6',
      soilDry: '#C29A6A',
      soilLush: '#78A352',
      cliffLight: '#A87C4D',
      cliffDark: '#755230',
      water: '#3BB3AE',
      waterHighlight: '#A4F0EC',
      foliageLight: '#85B34F',
      foliageDark: '#477631',
      accentGold: '#EBAD30',
      blossom: '#F6CA58',
      particle: '#FCE395',
    },
    particleStyle: 'gold',
    ambientMood: { fa: 'خرمن طلایی', ar: 'موسم الحصاد', en: 'Warm Harvest' },
    specialFeature: { fa: 'گندم‌زار طلایی پربرکت', ar: 'حقول القمح الذهبية', en: 'Abundant golden fields' },
    achievementTitle: { fa: 'همراه برداشت طلایی', ar: 'رفيق الحصاد الذهبي', en: 'Golden Harvest Finisher' },
    published: true,
  },
  {
    id: 'season-07-autumn-forest',
    monthIndex: 6,
    name: { fa: 'جنگل پاییزی', ar: 'غابة الخريف', en: 'Autumn Forest' },
    description: {
      fa: 'درختان کهربایی و طلایی، پل چوبی و ریزش آرام برگ‌های پاییزی.',
      ar: 'أشجار كهرمانية وذهبية وجسر خشبي وأوراق خريف متساقطة.',
      en: 'Amber and gold trees, a quiet wooden bridge, and drifting autumn leaves.',
    },
    archetype: 'restoration',
    palette: {
      skyTop: '#EADFD2',
      skyBottom: '#FBF0DE',
      soilDry: '#B9926E',
      soilLush: '#8F8A52',
      cliffLight: '#9C7250',
      cliffDark: '#6A4B33',
      water: '#40A6AA',
      waterHighlight: '#A5E5E7',
      foliageLight: '#D88D3B',
      foliageDark: '#9A4E24',
      accentGold: '#ECA93A',
      blossom: '#E47B52',
      particle: '#F2B863',
    },
    particleStyle: 'leaves',
    ambientMood: { fa: 'خش‌خش برگ‌ها', ar: 'نسيم الخريف', en: 'Drifting Autumn Leaves' },
    specialFeature: { fa: 'برگ‌ریزان کهربایی و پل چوبی', ar: 'أوراق كهرمانية وجسر هادئ', en: 'Amber leaves & rustic bridge' },
    achievementTitle: { fa: 'مسافر جنگل پاییزی', ar: 'زائر غابة الخريف', en: 'Autumn Forest Finisher' },
    published: true,
  },
  {
    id: 'season-08-river-of-life',
    monthIndex: 7,
    name: { fa: 'رودخانه زندگی', ar: 'نهر الحياة', en: 'River of Life' },
    description: {
      fa: 'رودخانه‌ای فیروزه‌ای که از دل صخره‌ها می‌گذرد و حیات می‌بخشد.',
      ar: 'نهر فيروزي يجري بين الصخور ويعيد الحياة للضفاف.',
      en: 'A vibrant turquoise river carving life across layered stone banks.',
    },
    archetype: 'garden',
    palette: {
      skyTop: '#D4EBEF',
      skyBottom: '#F5F2E6',
      soilDry: '#B39B80',
      soilLush: '#44986B',
      cliffLight: '#957E64',
      cliffDark: '#64523E',
      water: '#2BB9BE',
      waterHighlight: '#A8F6F8',
      foliageLight: '#45A973',
      foliageDark: '#1C6A4A',
      accentGold: '#E6B03B',
      blossom: '#F3B485',
      particle: '#A9F2EC',
    },
    particleStyle: 'gold',
    ambientMood: { fa: 'نجوای آبشار', ar: 'خرير النهر', en: 'Flowing Waters' },
    specialFeature: { fa: 'آبشار زلال و پل سنگی', ar: 'شلال صافٍ وجسر حجري', en: 'Cascading river & stone banks' },
    achievementTitle: { fa: 'همراه رودخانه زندگی', ar: 'رفيق نهر الحياة', en: 'River of Life Finisher' },
    published: true,
  },
  {
    id: 'season-09-city-of-lanterns',
    monthIndex: 8,
    name: { fa: 'شهر فانوس‌ها', ar: 'مدينة الفوانيس', en: 'City of Lanterns' },
    description: {
      fa: 'ایوان‌های نورانی و فانوس‌های طلایی در شب آرام و پرستاره.',
      ar: 'أقواس مضيئة وفوانيس ذهبية في ليلة هادئة مرصعة بالنجوم.',
      en: 'Warm golden Islamic lanterns glowing across serene evening courtyards.',
    },
    archetype: 'restoration',
    palette: {
      skyTop: '#1A2D3E',
      skyBottom: '#345166',
      soilDry: '#5C5B58',
      soilLush: '#2F6C57',
      cliffLight: '#6A5D52',
      cliffDark: '#443B34',
      water: '#36A8AE',
      waterHighlight: '#9BEAEF',
      foliageLight: '#3B8A63',
      foliageDark: '#1B523B',
      accentGold: '#F7C95B',
      blossom: '#F9D689',
      particle: '#FFE494',
    },
    particleStyle: 'fireflies',
    ambientMood: { fa: 'شب فانوس‌ها', ar: 'أمسية الفوانيس', en: 'Lantern Twilight' },
    specialFeature: { fa: 'فانوس‌های طلایی و نور گرم شبانه', ar: 'فوانيس ذهبية دافئة', en: 'Glowing golden lanterns' },
    achievementTitle: { fa: 'چراغدار شهر فانوس‌ها', ar: 'حارس مدينة الفوانيس', en: 'City of Lanterns Finisher' },
    published: true,
  },
  {
    id: 'season-10-winter-village',
    monthIndex: 9,
    name: { fa: 'روستای زمستانی', ar: 'قرية الشتاء', en: 'Winter Village' },
    description: {
      fa: 'کاج‌های برفی، چراغ‌های گرم و بارش آرام دانه‌های برف.',
      ar: 'أشجار صنوبر مكسوة بالثلج وأضواء دافئة وتساقط ثلجي هادئ.',
      en: 'Snow-dusted pines, warm hearth light, and softly drifting snowflakes.',
    },
    archetype: 'mountain',
    palette: {
      skyTop: '#D4E4EE',
      skyBottom: '#F5F7F9',
      soilDry: '#BFCAD1',
      soilLush: '#E6EEF2',
      cliffLight: '#8B9BA6',
      cliffDark: '#5C6C78',
      water: '#5BBBD1',
      waterHighlight: '#D4F5FC',
      foliageLight: '#3B7D68',
      foliageDark: '#1E4E43',
      accentGold: '#F0BC52',
      blossom: '#FFFFFF',
      particle: '#FFFFFF',
    },
    particleStyle: 'snow',
    ambientMood: { fa: 'آرامش برف', ar: 'سكينة الثلج', en: 'Quiet Snowfall' },
    specialFeature: { fa: 'بارش برف و فانوس‌های گرم', ar: 'ثلج هادئ وأضواء دافئة', en: 'Gentle snowfall & warm lights' },
    achievementTitle: { fa: 'همراه روستای زمستانی', ar: 'رفيق قرية الشتاء', en: 'Winter Village Finisher' },
    published: true,
  },
  {
    id: 'season-11-cosmic-galaxy',
    monthIndex: 10,
    name: { fa: 'کهکشان کیهانی', ar: 'المجرة الكونية', en: 'Cosmic Galaxy' },
    description: {
      fa: 'سحابی‌های زمردین و طلایی در گستره بی‌پایان آسمان شب.',
      ar: 'سُدُم زمردية وذهبية في رحاب السماء المرصعة بالنجوم.',
      en: 'Emerald and gold nebulae blooming across an endless starry cosmos.',
    },
    archetype: 'cosmos',
    palette: {
      skyTop: '#0D1829',
      skyBottom: '#213B56',
      soilDry: '#26364A',
      soilLush: '#1B5263',
      cliffLight: '#334B64',
      cliffDark: '#1A2A3D',
      water: '#4AD5CF',
      waterHighlight: '#B4FAF7',
      foliageLight: '#5AD1C2',
      foliageDark: '#1F6C78',
      accentGold: '#F8CE6E',
      blossom: '#B8C4FF',
      particle: '#FFF2B2',
    },
    particleStyle: 'stardust',
    ambientMood: { fa: 'آسمان پرستاره', ar: 'سماء النجوم', en: 'Starlit Expanse' },
    specialFeature: { fa: 'صورت‌های فلکی و غبار ستارگان', ar: 'كوكبات وغبار النجوم', en: 'Constellations & stardust' },
    achievementTitle: { fa: 'مسافر کهکشان کیهانی', ar: 'مسافر المجرة الكونية', en: 'Cosmic Galaxy Finisher' },
    published: true,
  },
  {
    id: 'season-12-nature-awakening',
    monthIndex: 11,
    name: { fa: 'شکفتن طبیعت', ar: 'تجدد الطبيعة', en: 'Nature Awakening' },
    description: {
      fa: 'پایان زمستان، ذوب برف‌ها و بازگشت شکوفه‌های تازه به دشت‌ها.',
      ar: 'انقشاع الشتاء وعودة البراعم والزهور إلى السهول.',
      en: 'Winter thaws into fresh buds, clear streams, and new blossoms.',
    },
    archetype: 'garden',
    palette: {
      skyTop: '#D9EDE8',
      skyBottom: '#FAF5E6',
      soilDry: '#BC9F7E',
      soilLush: '#4BA46F',
      cliffLight: '#A48260',
      cliffDark: '#73583D',
      water: '#3DC2BF',
      waterHighlight: '#AEF8F4',
      foliageLight: '#53B479',
      foliageDark: '#1F6F4B',
      accentGold: '#EAB542',
      blossom: '#F6B1C4',
      particle: '#FBE6A2',
    },
    particleStyle: 'petals',
    ambientMood: { fa: 'طلیعه بهار', ar: 'طلائع الربيع', en: 'Early Thaw' },
    specialFeature: { fa: 'شکفتن دوباره باغ در آستانه بهار', ar: 'إزهار جديد مع قدوم الربيع', en: 'Fresh buds & thawing brook' },
    achievementTitle: { fa: 'همراه شکفتن طبیعت', ar: 'رفيق تجدد الطبيعة', en: 'Nature Awakening Finisher' },
    published: true,
  },
];

export const SPECIAL_EVENTS: Record<
  SpecialEventId,
  { id: SpecialEventId; label: LocalizedText; accent: string; badge: LocalizedText }
> = {
  none: {
    id: 'none',
    label: { fa: 'فصل ماهانه عادی', ar: 'الموسم الشهري العادي', en: 'Standard Monthly Season' },
    accent: '#14533C',
    badge: { fa: 'فصلی', ar: 'موسمي', en: 'Seasonal' },
  },
  ramadan: {
    id: 'ramadan',
    label: { fa: 'ویژه‌برنامه ماه رمضان', ar: 'موسم شهر رمضان', en: 'Ramadan Lanterns' },
    accent: '#C98A1C',
    badge: { fa: 'رمضان مبارک', ar: 'رمضان مبارك', en: 'Ramadan' },
  },
  'eid-fitr': {
    id: 'eid-fitr',
    label: { fa: 'ویژه عید فطر', ar: 'موسم عيد الفطر', en: 'Eid al-Fitr Celebration' },
    accent: '#1C7C59',
    badge: { fa: 'عید فطر', ar: 'عيد الفطر', en: 'Eid al-Fitr' },
  },
  'eid-adha': {
    id: 'eid-adha',
    label: { fa: 'ویژه عید قربان', ar: 'موسم عيد الأضحى', en: 'Eid al-Adha Sanctuary' },
    accent: '#B57B1B',
    badge: { fa: 'عید قربان', ar: 'عيد الأضحى', en: 'Eid al-Adha' },
  },
};

export function getPersianMonthIndex(date = new Date()): number {
  try {
    const parts = new Intl.DateTimeFormat('en-US-u-ca-persian', {
      month: 'numeric',
    }).formatToParts(date);
    const monthPart = parts.find((p) => p.type === 'month')?.value;
    const m = Number(monthPart);
    if (Number.isFinite(m) && m >= 1 && m <= 12) {
      return m - 1;
    }
  } catch {
    // Fallback to Gregorian offset approximation
  }
  return (date.getMonth() + 9) % 12;
}

export function getActiveMonthIndex(calendar: CalendarSystem, date = new Date()): number {
  return calendar === 'persian' ? getPersianMonthIndex(date) : date.getMonth();
}

export function getMonthLabel(
  monthIndex: number,
  calendar: CalendarSystem,
  language: 'fa' | 'ar' | 'en'
): string {
  const persianMonthsFa = [
    'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
    'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند',
  ];
  const persianMonthsEn = [
    'Farvardin', 'Ordibehesht', 'Khordad', 'Tir', 'Mordad', 'Shahrivar',
    'Mehr', 'Aban', 'Azar', 'Dey', 'Bahman', 'Esfand',
  ];
  if (calendar === 'persian') {
    return language === 'en'
      ? persianMonthsEn[monthIndex % 12]
      : persianMonthsFa[monthIndex % 12];
  }
  const locale = language === 'fa' ? 'fa-IR' : language === 'ar' ? 'ar-SA' : 'en-US';
  return new Intl.DateTimeFormat(locale, { month: 'long' }).format(
    new Date(2026, monthIndex % 12, 15)
  );
}

/**
 * Turns any SeasonConfig into a full playable WorldConfig (with its own independent progress)
 * so seasonal worlds can be cultivated, completed, archived, and revisited without overwriting
 * any of the seven core dhikr worlds.
 */
export function buildSeasonalWorldConfig(season: SeasonConfig): WorldConfig {
  const base = CORE_WORLDS[0];
  return {
    ...base,
    id: `seasonal-${season.id}`,
    dhikrId: 'istighfar',
    archetype: season.archetype,
    name: season.name,
    subtitle: season.description,
    defaultSeed: `noor-season-${season.id}`,
    palette: season.palette,
    completionBadgeTitle: season.achievementTitle,
    isSeasonal: true,
    seasonId: season.id,
    isCustom: season.isCustom,
  };
}
