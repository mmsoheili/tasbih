import type { AchievementDef, CosmeticItem } from './types';

export const SYMBOLIC_ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-seed',
    icon: 'seed',
    title: { fa: 'نخستین بذر نور', ar: 'البذرة الأولى', en: 'First Seed' },
    description: {
      fa: 'ثبت نخستین ذکر و کاشتن اولین دانه در باغ.',
      ar: 'تسجيل أول ذكر وغرس البذرة الأولى في البستان.',
      en: 'Record your very first dhikr and plant the first seed.',
    },
  },
  {
    id: 'first-session',
    icon: 'session',
    title: { fa: 'نخستین نشست آرام', ar: 'أول جلسة ذكر', en: 'First Completed Session' },
    description: {
      fa: 'ثبت حداقل ۳۳ ذکر در یک روز.',
      ar: 'تسجيل ٣٣ ذكراً على الأقل في يوم واحد.',
      en: 'Record at least 33 dhikr in a single day.',
    },
  },
  {
    id: 'first-garden',
    icon: 'garden',
    title: { fa: 'نخستین باغ شکوفا', ar: 'أول حديقة مكتملة', en: 'First Completed Garden' },
    description: {
      fa: 'تکمیل ۱۰۰ ذکر در یک جهان و ثبت آن در گنجینه.',
      ar: 'إتمام ١٠٠ ذكر في عالم واحد وحفظه في المجموعة.',
      en: 'Complete a full 100-dhikr world chapter.',
    },
  },
  {
    id: 'first-seasonal',
    icon: 'season',
    title: { fa: 'نگهبان فصل ماهانه', ar: 'راعي الموسم الشهري', en: 'First Completed Season' },
    description: {
      fa: 'تکمیل یکی از جهان‌های فصلی ماهانه.',
      ar: 'إتمام أحد العوالم الموسمية الشهرية.',
      en: 'Complete a monthly seasonal world.',
    },
  },
  {
    id: 'seven-worlds',
    icon: 'seven',
    title: { fa: 'هفت اقلیم نور', ar: 'العوالم السبعة', en: 'Seven Completed Worlds' },
    description: {
      fa: 'تکمیل ۷ فصل جهان در کلکسیون شخصی شما.',
      ar: 'إتمام ٧ عوالم في مجموعتك الشخصية.',
      en: 'Complete seven world chapters in your collection.',
    },
  },
  {
    id: 'hundred-dhikr',
    icon: 'hundred',
    title: { fa: 'صد گام پیوسته', ar: 'مئة ذكر مسجل', en: 'One Hundred Recorded Dhikr' },
    description: {
      fa: 'رسیدن به مجموع ۱۰۰ ذکر ثبت‌شده.',
      ar: 'بلوغ ١٠٠ ذكر مسجّل.',
      en: 'Reach 100 total recorded dhikr.',
    },
  },
  {
    id: 'thousand-dhikr',
    icon: 'thousand',
    title: { fa: 'هزار دانه نور', ar: 'ألف ذكر مسجل', en: 'One Thousand Recorded Dhikr' },
    description: {
      fa: 'رسیدن به مجموع ۱٬۰۰۰ ذکر ثبت‌شده.',
      ar: 'بلوغ ١٬٠٠٠ ذكر مسجّل.',
      en: 'Reach 1,000 total recorded dhikr.',
    },
  },
  {
    id: 'world-explorer',
    icon: 'explorer',
    title: { fa: 'جهانگرد باغ نور', ar: 'مستكشف عوالم النور', en: 'World Explorer' },
    description: {
      fa: 'ثبت ذکر در حداقل ۳ جهان مختلف.',
      ar: 'تسجيل الأذكار في ٣ عوالم مختلفة على الأقل.',
      en: 'Cultivate at least three distinct dhikr worlds.',
    },
  },
];

export const COSMETIC_DECORATIONS: CosmeticItem[] = [
  {
    id: 'cosmetic-lanterns',
    kind: 'lanterns',
    cost: 35,
    name: { fa: 'فانوس‌های طلایی باغ', ar: 'فوانيس الحديقة الذهبية', en: 'Golden Garden Lanterns' },
    description: {
      fa: 'فانوس‌های سنتی با نور گرم در گوشه‌های جزیره می‌درخشند.',
      ar: 'فوانيس تقليدية بنور دافئ تضيء زوايا الجزيرة.',
      en: 'Warm golden lanterns softly illuminating the island corners.',
    },
  },
  {
    id: 'cosmetic-lilies',
    kind: 'lilies',
    cost: 50,
    name: { fa: 'نیلوفرهای فیروزه‌ای', ar: 'زنابق الماء الفيروزية', en: 'Water Lilies' },
    description: {
      fa: 'گل‌های نیلوفر آبی بر روی آب‌های آرام جهان شما می‌شکفند.',
      ar: 'أزهار زنبق مائية تطفو فوق الجداول الهادئة.',
      en: 'Floating blossoms blooming gently on your world’s water.',
    },
  },
  {
    id: 'cosmetic-butterflies',
    kind: 'butterflies',
    cost: 75,
    name: { fa: 'پروانه‌های طلایی', ar: 'فراشات ذهبية', en: 'Golden Butterflies' },
    description: {
      fa: 'پروانه‌های طلایی از همان ابتدای فصل در باغ پرواز می‌کنند.',
      ar: 'فراشات ذهبية تحلق بلطف فوق الحديقة في كل المراحل.',
      en: 'Graceful golden butterflies fluttering over your island at any stage.',
    },
  },
  {
    id: 'cosmetic-arch',
    kind: 'arch',
    cost: 120,
    name: { fa: 'طاق هندسی باغ', ar: 'قوس هندسي مزخرف', en: 'Geometric Garden Arch' },
    description: {
      fa: 'طاق زیبای اسلامی به عنوان تزئین نمادین در ورودی باغ قرار می‌گیرد.',
      ar: 'قوس هندسي جميل يزيّن مدخل الحديقة.',
      en: 'An ornamental Islamic-geometric archway welcoming visitors.',
    },
  },
  {
    id: 'cosmetic-sunbeams',
    kind: 'sunbeams',
    cost: 180,
    name: { fa: 'پرتوهای طلایی بامداد', ar: 'أشعة الفجر الذهبية', en: 'Morning Sunbeams' },
    description: {
      fa: 'نور ملایم و گرم بامداد در تمام مراحل بر جزیره می‌تابد.',
      ar: 'أشعة صباح دافئة تضيء الجزيرة في جميع المراحل.',
      en: 'Soft golden rays illuminating the diorama across all stages.',
    },
  },
  {
    id: 'cosmetic-chime',
    kind: 'chime',
    cost: 250,
    name: { fa: 'هلال ستاره‌باران', ar: 'هلال النور', en: 'Starlight Crescent' },
    description: {
      fa: 'ذرات آرام ستاره‌ای در آسمان بالای جهان شما شناور می‌شوند.',
      ar: 'ذرات نجمية هادئة تطفو في سماء عالمك.',
      en: 'Gentle starlight motes floating in the sky above your world.',
    },
  },
];
