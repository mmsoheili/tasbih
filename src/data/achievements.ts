import type { Language } from '../types';

export type AchievementIconKey =
  | 'bead'
  | 'crescent'
  | 'beacon'
  | 'chest'
  | 'octagram'
  | 'crown';

export interface AchievementBadge {
  id: string;
  target: number;
  icon: AchievementIconKey;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
}

export const DHIKR_ACHIEVEMENTS: AchievementBadge[] = [
  {
    id: 'first-100',
    target: 100,
    icon: 'bead',
    title: {
      fa: 'آغاز تسبیح',
      ar: 'أول مئة ذكر',
      ur: 'پہلی تسبیح',
      tr: 'İlk 100 Zikir',
      en: 'First 100',
    },
    subtitle: {
      fa: 'تکمیل نخستین ۱۰۰ ذکر',
      ar: 'إتمام أول ١٠٠ تسبيحة',
      ur: 'پہلے ۱۰۰ اذکار کی تکمیل',
      tr: 'İlk 100 zikri tamamladınız',
      en: 'Completed your first 100 dhikr',
    },
  },
  {
    id: 'steadfast-500',
    target: 500,
    icon: 'crescent',
    title: {
      fa: 'دل استوار',
      ar: 'القلب الثابت',
      ur: 'ثابت قدم دل',
      tr: 'Sabit Kalp',
      en: '500 Steadfast',
    },
    subtitle: {
      fa: 'رسیدن به ۵۰۰ ذکر ثبت‌شده',
      ar: 'بلوغ ٥٠٠ ذكر مسجّل',
      ur: '۵۰۰ اذکار کا سنگِ میل',
      tr: '500 toplam zikre ulaştınız',
      en: 'Reached 500 total dhikr',
    },
  },
  {
    id: 'pioneer-1k',
    target: 1000,
    icon: 'beacon',
    title: {
      fa: 'پیشگام ۱٬۰۰۰ ذکر',
      ar: 'رائد ١٬٠٠٠ ذكر',
      ur: '۱٬۰۰۰ ذکر کا پیش رو',
      tr: '1.000 Zikir Öncüsü',
      en: '1k Dhikr Pioneer',
    },
    subtitle: {
      fa: 'عبور از مرز ۱٬۰۰۰ ذکر در گنجینه',
      ar: 'تجاوز حاجز ١٬٠٠٠ ذكر في رصيدك',
      ur: '۱٬۰۰۰ اذکار کا خزانہ مکمل',
      tr: '1.000 zikir sınırını aştınız',
      en: 'Surpassed 1,000 lifetime dhikr',
    },
  },
  {
    id: 'keeper-5k',
    target: 5000,
    icon: 'chest',
    title: {
      fa: 'نگهبان گنج',
      ar: 'حافظ الكنز',
      ur: 'خزانے کا امین',
      tr: 'Hazine Muhafızı',
      en: '5k Treasure Keeper',
    },
    subtitle: {
      fa: 'انباشت ۵٬۰۰۰ ذکر پربرکت',
      ar: 'جمع ٥٬٠٠٠ ذكر مبارك',
      ur: '۵٬۰۰۰ بابرکت اذکار کا مجموعہ',
      tr: '5.000 bereketli zikre ulaştınız',
      en: 'Gathered 5,000 remembrances',
    },
  },
  {
    id: 'dedicated-10k',
    target: 10000,
    icon: 'octagram',
    title: {
      fa: 'ذاکر پرتلاش ۱۰٬۰۰۰',
      ar: 'المثابر على ١٠٬٠٠٠ ذكر',
      ur: '۱۰٬۰۰۰ ذکر کا مستقل ذاکر',
      tr: '10.000 Zikir Müdavimi',
      en: '10k Dedicated Practitioner',
    },
    subtitle: {
      fa: 'پشتکار پیوسته تا ۱۰٬۰۰۰ ذکر',
      ar: 'مداومة راسخة حتى ١٠٬٠٠٠ ذكر',
      ur: '۱۰٬۰۰۰ اذکار تک مستقل مزاجی',
      tr: '10.000 zikre ulaşan kararlılık',
      en: 'Devoted consistency to 10,000 dhikr',
    },
  },
  {
    id: 'crown-50k',
    target: 50000,
    icon: 'crown',
    title: {
      fa: 'تاج نورانی ۵۰٬۰۰۰',
      ar: 'التاج المنير ٥٠٬٠٠٠',
      ur: 'نورانی تاج ۵۰٬۰۰۰',
      tr: '50.000 Nur Tacı',
      en: '50k Crown of Remembrance',
    },
    subtitle: {
      fa: 'دستیابی به گنج ۵۰٬۰۰۰ ذکر',
      ar: 'بلوغ كنز ٥٠٬٠٠٠ ذكر',
      ur: '۵۰٬۰۰۰ اذکار کا عظیم خزانہ',
      tr: '50.000 zikirlik büyük hazine',
      en: 'Achieved 50,000 total dhikr',
    },
  },
];
