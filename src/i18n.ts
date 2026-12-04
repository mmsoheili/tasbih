import type { Language, TreasureKind } from './types';

export interface LanguageMeta {
  code: Language;
  nativeName: string;
  shortCode: string;
  dir: 'rtl' | 'ltr';
  locale: string;
}

export const LANGUAGES: LanguageMeta[] = [
  { code: 'en', nativeName: 'English', shortCode: 'EN', dir: 'ltr', locale: 'en-US' },
  { code: 'fa', nativeName: 'فارسی', shortCode: 'فا', dir: 'rtl', locale: 'fa-IR' },
  { code: 'ar', nativeName: 'العربية', shortCode: 'عر', dir: 'rtl', locale: 'ar-SA' },
  { code: 'ur', nativeName: 'اردو', shortCode: 'اردو', dir: 'rtl', locale: 'ur-PK' },
  { code: 'tr', nativeName: 'Türkçe', shortCode: 'TR', dir: 'ltr', locale: 'tr-TR' },
];

export function getLanguageMeta(lang: Language): LanguageMeta {
  return LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];
}

export const SUPPORT_URL = 'https://sendclap.com/tasbih';

export interface UIStrings {
  appTitle: string;
  autoPace: string;
  pausePace: string;
  autoPaceTooltip: string;
  reciteOn: string;
  reciteOff: string;
  reciteTooltip: string;
  listenDhikr: string;
  chestLabel: string;
  peekChestAria: string;
  muteAria: string;
  unmuteAria: string;
  resetAria: string;
  languageAria: string;
  counterSectionAria: string;
  chooseDhikrAria: string;
  tapAria: string;
  tapToCount: string;
  startNextRound: string;
  idleChestHint: string;
  today: string;
  tasbih: string;
  total: string;
  time: string;
  chestTitle: string;
  goldCoins: string;
  gemsAndPearls: string;
  goldBars: string;
  backToTasbih: string;
  mashaAllah: string;
  viewChest: string;
  chestFilledSummary: (totalFormatted: string, timeFormatted: string) => string;
  roundCompleteLine: (targetFormatted: string, dhikrTitle: string, roundFormatted: string) => string;
  startRoundButton: (nextRoundFormatted: string) => string;
  ofTarget: (targetFormatted: string) => string;
  roundNum: (roundFormatted: string) => string;
  chestFillMeta: (percentFormatted: string, countFormatted: string, targetFormatted: string) => string;
  mobilePeekSummary: (coins: string, gems: string, ingots: string, percent: string) => string;
  supportDev: string;
  dailyGoal: string;
  dailyGoalReached: string;
  setDailyGoal: string;
  customGoalPlaceholder: string;
  save: string;
  signInGoogle: string;
  signInShort: string;
  signingIn: string;
  signOut: string;
  profileTitle: string;
  calendarTitle: string;
  activeDays: string;
  currentStreak: string;
  daysUnit: string;
  noDhikrOnDay: string;
  signInSyncBanner: string;
  close: string;
  prevMonth: string;
  nextMonth: string;
  goalCompleted: string;
  authError: string;
  weekdaysShort: string[];
  goalStreakTitle: string;
  bestStreak: string;
  streakMetToday: string;
  streakKeepAlive: (remainingFormatted: string) => string;
  streakStartToday: (remainingFormatted: string) => string;
  last7DaysLabel: string;
  formatStreakDays: (count: number, formattedCount: string) => string;
  achievementsTitle: string;
  achievementsUnlockedSummary: (unlocked: string, total: string) => string;
  achievementUnlocked: string;
  achievementLocked: string;
  achievementRemaining: (remaining: string, title: string) => string;
  allAchievementsUnlocked: string;
}

export const UI_STRINGS: Record<Language, UIStrings> = {
  fa: {
    appTitle: 'گنج استغفار',
    autoPace: 'همراهی خودکار',
    pausePace: 'توقف همراهی',
    autoPaceTooltip: 'شمارش خودکار برای همراهی ذکر',
    reciteOn: 'قرائت ذکر',
    reciteOff: 'بدون قرائت',
    reciteTooltip: 'خواندن صوتی ذکر هنگام شمارش',
    listenDhikr: 'شنیدن قرائت ذکر',
    chestLabel: 'صندوق طلا',
    peekChestAria: 'مشاهده کامل صندوق طلا',
    muteAria: 'قطع صدای دانه و سکه',
    unmuteAria: 'وصل صدای دانه و سکه',
    resetAria: 'شروع مجدد این دور',
    languageAria: 'انتخاب زبان',
    counterSectionAria: 'ذکرشمار تسبیح',
    chooseDhikrAria: 'انتخاب ذکر',
    tapAria: 'لمس برای ثبت ذکر استغفار',
    tapToCount: 'لمس برای استغفار',
    startNextRound: 'شروع دور بعدی',
    idleChestHint: 'با هر استغفار، سکه طلایی در صندوق پس‌زمینه می‌افتد',
    today: 'امروز',
    tasbih: 'تسبیح',
    total: 'مجموع',
    time: 'زمان',
    chestTitle: 'صندوق طلای استغفار',
    goldCoins: 'سکه طلا',
    gemsAndPearls: 'گوهر و مروارید',
    goldBars: 'شمش طلا',
    backToTasbih: 'بازگشت به تسبیح',
    mashaAllah: 'ماشاءالله!',
    viewChest: 'مشاهده صندوق',
    chestFilledSummary: (total, time) =>
      `صندوق طلا پر شد · مجموع کل: ${total} ذکر · زمان: ${time}`,
    roundCompleteLine: (target, name, round) =>
      `${target} × ${name} · دور ${round} کامل شد`,
    startRoundButton: (nextRound) => `شروع دور ${nextRound}`,
    ofTarget: (target) => `از ${target}`,
    roundNum: (round) => `دور ${round}`,
    chestFillMeta: (pct, count, target) =>
      `${pct}٪ تکمیل در این دور · ${count} از ${target} گنج`,
    mobilePeekSummary: (coins, gems, ingots, pct) =>
      `صندوق طلا: ${coins} سکه · ${gems} گوهر · ${ingots} شمش (${pct}٪)`,
    supportDev: 'حمایت از توسعه برنامه',
    dailyGoal: 'هدف روزانه',
    dailyGoalReached: 'هدف امروز تکمیل شد',
    setDailyGoal: 'تنظیم هدف روزانه',
    customGoalPlaceholder: 'عدد دلخواه...',
    save: 'ذخیره',
    signInGoogle: 'ورود با گوگل',
    signInShort: 'ورود',
    signingIn: 'در حال ورود...',
    signOut: 'خروج',
    profileTitle: 'پروفایل و تقویم ذکرها',
    calendarTitle: 'تقویم ذکرهای شما',
    activeDays: 'روزهای فعال',
    currentStreak: 'تداوم فعلی',
    daysUnit: 'روز',
    noDhikrOnDay: 'در این روز ذکری ثبت نشده است',
    signInSyncBanner: 'برای ذخیره همیشگی آمار و تقویم در همه دستگاه‌ها، با گوگل وارد شوید.',
    close: 'بستن',
    prevMonth: 'ماه قبل',
    nextMonth: 'ماه بعد',
    goalCompleted: 'هدف تکمیل شد',
    authError: 'ورود با گوگل انجام نشد. لطفاً دوباره تلاش کنید.',
    weekdaysShort: ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'],
    goalStreakTitle: 'تداوم هدف روزانه',
    bestStreak: 'بهترین رکورد',
    streakMetToday: 'هدف امروز تکمیل شد',
    streakKeepAlive: (rem) => `${rem} ذکر تا حفظ تداوم امروز`,
    streakStartToday: (rem) => `${rem} ذکر تا شروع تداوم`,
    last7DaysLabel: '۷ روز اخیر',
    formatStreakDays: (_count, formatted) => `${formatted} روز`,
    achievementsTitle: 'نشان‌ها و دستاوردها',
    achievementsUnlockedSummary: (unlocked, total) => `${unlocked} از ${total} نشان`,
    achievementUnlocked: 'دریافت شده',
    achievementLocked: 'قفل',
    achievementRemaining: (remaining, title) => `${remaining} ذکر تا دریافت «${title}»`,
    allAchievementsUnlocked: 'همه نشان‌های افتخار دریافت شد',
  },
  ar: {
    appTitle: 'كنز الاستغفار',
    autoPace: 'ترديد تلقائي',
    pausePace: 'إيقاف مؤقت',
    autoPaceTooltip: 'عد تلقائي لمرافقة الذكر',
    reciteOn: 'نطق الذكر',
    reciteOff: 'صامت',
    reciteTooltip: 'قراءة الذكر بصوت واضح عند كل تسبيحة',
    listenDhikr: 'استماع للذكر',
    chestLabel: 'صندوق الذهب',
    peekChestAria: 'عرض صندوق الذهب بالكامل',
    muteAria: 'كتم صوت الخرز والذهب',
    unmuteAria: 'تفعيل صوت الخرز والذهب',
    resetAria: 'إعادة ضبط الجولة الحالية',
    languageAria: 'اختيار اللغة',
    counterSectionAria: 'مسبحة الذكر',
    chooseDhikrAria: 'اختر الذكر',
    tapAria: 'اضغط لتسجيل الذكر',
    tapToCount: 'اضغط للذكر',
    startNextRound: 'ابدأ الجولة التالية',
    idleChestHint: 'مع كل استغفار تضاف قطعة ذهب إلى الصندوق في الخلفية',
    today: 'اليوم',
    tasbih: 'التسبيح',
    total: 'الإجمالي',
    time: 'الوقت',
    chestTitle: 'صندوق كنز الاستغفار',
    goldCoins: 'عملة ذهبية',
    gemsAndPearls: 'جواهر ولآلئ',
    goldBars: 'سبائك ذهب',
    backToTasbih: 'العودة إلى المسبحة',
    mashaAllah: 'ما شاء الله!',
    viewChest: 'عرض الصندوق',
    chestFilledSummary: (total, time) =>
      `امتلأ صندوق الذهب · الإجمالي: ${total} ذكر · الوقت: ${time}`,
    roundCompleteLine: (target, name, round) =>
      `${target} × ${name} · اكتملت الجولة ${round}`,
    startRoundButton: (nextRound) => `ابدأ الجولة ${nextRound}`,
    ofTarget: (target) => `من ${target}`,
    roundNum: (round) => `الجولة ${round}`,
    chestFillMeta: (pct, count, target) =>
      `${pct}٪ مكتمل في هذه الجولة · ${count} من ${target} كنز`,
    mobilePeekSummary: (coins, gems, ingots, pct) =>
      `صندوق الذهب: ${coins} عملة · ${gems} جوهرة · ${ingots} سبيكة (${pct}٪)`,
    supportDev: 'دعم تطوير التطبيق',
    dailyGoal: 'الهدف اليومي',
    dailyGoalReached: 'تم تحقيق هدف اليوم',
    setDailyGoal: 'تعديل الهدف اليومي',
    customGoalPlaceholder: 'عدد مخصص...',
    save: 'حفظ',
    signInGoogle: 'تسجيل الدخول بـ Google',
    signInShort: 'دخول',
    signingIn: 'جارٍ الدخول...',
    signOut: 'خروج',
    profileTitle: 'الملف الشخصي وتقويم الأذكار',
    calendarTitle: 'تقويم أذكارك',
    activeDays: 'الأيام النشطة',
    currentStreak: 'السلسلة الحالية',
    daysUnit: 'يوم',
    noDhikrOnDay: 'لا توجد أذكار مسجلة في هذا اليوم',
    signInSyncBanner: 'سجّل الدخول بحساب Google لحفظ إحصائياتك وتقويم أذكارك على جميع أجهزتك.',
    close: 'إغلاق',
    prevMonth: 'الشهر السابق',
    nextMonth: 'الشهر التالي',
    goalCompleted: 'تحقق الهدف',
    authError: 'تعذر تسجيل الدخول عبر Google. يرجى المحاولة مجدداً.',
    weekdaysShort: ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'],
    goalStreakTitle: 'سلسلة الهدف اليومي',
    bestStreak: 'أفضل سلسلة',
    streakMetToday: 'تحقق هدف اليوم',
    streakKeepAlive: (rem) => `بقي ${rem} للحفاظ على السلسلة`,
    streakStartToday: (rem) => `بقي ${rem} لبدء سلسلتك`,
    last7DaysLabel: 'آخر ٧ أيام',
    formatStreakDays: (count, formatted) => (count === 1 ? `${formatted} يوم` : `${formatted} أيام`),
    achievementsTitle: 'الأوسمة والإنجازات',
    achievementsUnlockedSummary: (unlocked, total) => `${unlocked} من ${total} أوسمة`,
    achievementUnlocked: 'مفتوح',
    achievementLocked: 'مقفل',
    achievementRemaining: (remaining, title) => `بقي ${remaining} ذكر لفتح «${title}»`,
    allAchievementsUnlocked: 'تم فتح جميع أوسمة الذكر',
  },
  ur: {
    appTitle: 'گنجِ استغفار',
    autoPace: 'خودکار تسبیح',
    pausePace: 'وقفہ',
    autoPaceTooltip: 'ذکر کے ساتھ خودکار گنتی',
    reciteOn: 'ذکر تلاوت',
    reciteOff: 'خاموش',
    reciteTooltip: 'ہر گنتی پر ذکر کی آواز سنائیں',
    listenDhikr: 'ذکر سنیں',
    chestLabel: 'سونے کا صندوق',
    peekChestAria: 'سونے کا صندوق مکمل دیکھیں',
    muteAria: 'آواز بند کریں',
    unmuteAria: 'آواز چلائیں',
    resetAria: 'موجودہ دور دوبارہ شروع کریں',
    languageAria: 'زبان منتخب کریں',
    counterSectionAria: 'تسبیح کاؤنٹر',
    chooseDhikrAria: 'ذکر منتخب کریں',
    tapAria: 'ذکر گننے کے لیے ٹیپ کریں',
    tapToCount: 'ذکر کے لیے ٹیپ کریں',
    startNextRound: 'اگلا دور شروع کریں',
    idleChestHint: 'ہر استغفار پر پس منظر میں سونے کا سکہ صندوق میں جمع ہوتا ہے',
    today: 'آج',
    tasbih: 'تسبیح',
    total: 'کل',
    time: 'وقت',
    chestTitle: 'استغفار کا سونے کا صندوق',
    goldCoins: 'سونے کے سکے',
    gemsAndPearls: 'جواہرات و موتی',
    goldBars: 'سونے کی اینٹیں',
    backToTasbih: 'تسبیح پر واپس جائیں',
    mashaAllah: 'ماشاءاللہ!',
    viewChest: 'صندوق دیکھیں',
    chestFilledSummary: (total, time) =>
      `سونے کا صندوق بھر گیا · کل: ${total} اذکار · وقت: ${time}`,
    roundCompleteLine: (target, name, round) =>
      `${target} × ${name} · دور ${round} مکمل ہوا`,
    startRoundButton: (nextRound) => `دور ${nextRound} شروع کریں`,
    ofTarget: (target) => `از ${target}`,
    roundNum: (round) => `دور ${round}`,
    chestFillMeta: (pct, count, target) =>
      `اس دور میں ${pct}٪ مکمل · ${count} از ${target} خزانہ`,
    mobilePeekSummary: (coins, gems, ingots, pct) =>
      `سونے کا صندوق: ${coins} سکے · ${gems} جواہر · ${ingots} اینٹیں (${pct}٪)`,
    supportDev: 'ایپ کی ترقی میں تعاون کریں',
    dailyGoal: 'روزانہ ہدف',
    dailyGoalReached: 'آج کا ہدف مکمل ہو گیا',
    setDailyGoal: 'روزانہ ہدف مقرر کریں',
    customGoalPlaceholder: 'اپنا عدد لکھیں...',
    save: 'محفوظ کریں',
    signInGoogle: 'گوگل سے لاگ ان',
    signInShort: 'لاگ ان',
    signingIn: 'لاگ ان ہو رہا ہے...',
    signOut: 'لاگ آؤٹ',
    profileTitle: 'پروفائل اور ذکر کیلنڈر',
    calendarTitle: 'آپ کے اذکار کا کیلنڈر',
    activeDays: 'فعال دن',
    currentStreak: 'موجودہ تسلسل',
    daysUnit: 'دن',
    noDhikrOnDay: 'اس دن کوئی ذکر ریکارڈ نہیں ہوا',
    signInSyncBanner: 'اپنے اذکار کا ریکارڈ اور کیلنڈر محفوظ رکھنے کے لیے گوگل سے لاگ ان کریں۔',
    close: 'بند کریں',
    prevMonth: 'پچھلا مہینہ',
    nextMonth: 'اگلا مہینہ',
    goalCompleted: 'ہدف مکمل',
    authError: 'گوگل لاگ ان مکمل نہ ہو سکا۔ براہ کرم دوبارہ کوشش کریں۔',
    weekdaysShort: ['ہفتہ', 'اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ'],
    goalStreakTitle: 'روزانہ ہدف کا تسلسل',
    bestStreak: 'بہترین ریکارڈ',
    streakMetToday: 'آج کا ہدف مکمل ہو گیا',
    streakKeepAlive: (rem) => `تسلسل برقرار رکھنے کے لیے ${rem} باقی`,
    streakStartToday: (rem) => `تسلسل شروع کرنے کے لیے ${rem} باقی`,
    last7DaysLabel: 'گزشتہ ۷ دن',
    formatStreakDays: (_count, formatted) => `${formatted} دن`,
    achievementsTitle: 'اعزازات اور بیجز',
    achievementsUnlockedSummary: (unlocked, total) => `${unlocked} از ${total} بیجز`,
    achievementUnlocked: 'حاصل شدہ',
    achievementLocked: 'مقفل',
    achievementRemaining: (remaining, title) => `«${title}» کے لیے ${remaining} اذکار باقی`,
    allAchievementsUnlocked: 'تمام اعزازی بیجز حاصل ہو گئے',
  },
  tr: {
    appTitle: 'İstiğfar Hazinesi',
    autoPace: 'Otomatik',
    pausePace: 'Duraklat',
    autoPaceTooltip: 'Zikirle birlikte otomatik sayım',
    reciteOn: 'Sesli Zikir',
    reciteOff: 'Sessiz',
    reciteTooltip: 'Her dokunuşta zikri sesli oku',
    listenDhikr: 'Zikri dinle',
    chestLabel: 'Altın Sandık',
    peekChestAria: 'Altın sandığı tam görünümde aç',
    muteAria: 'Tıklama sesini kapat',
    unmuteAria: 'Tıklama sesini aç',
    resetAria: 'Mevcut turu sıfırla',
    languageAria: 'Dil seçin',
    counterSectionAria: 'Tesbih sayacı',
    chooseDhikrAria: 'Zikir seçin',
    tapAria: 'Zikir saymak için dokunun',
    tapToCount: 'Saymak için dokun',
    startNextRound: 'Sonraki tura başla',
    idleChestHint: 'Her istiğfarda arka plandaki sandığa altın eklenir',
    today: 'Bugün',
    tasbih: 'Tesbih',
    total: 'Toplam',
    time: 'Süre',
    chestTitle: 'İstiğfar Altın Sandığı',
    goldCoins: 'Altın Sikke',
    gemsAndPearls: 'İnci ve Cevher',
    goldBars: 'Altın Külçe',
    backToTasbih: 'Tesbihe Dön',
    mashaAllah: 'Maşallah!',
    viewChest: 'Sandığı Gör',
    chestFilledSummary: (total, time) =>
      `Altın sandık doldu · Toplam: ${total} · Süre: ${time}`,
    roundCompleteLine: (target, name, round) =>
      `${target} × ${name} · ${round}. Tur tamamlandı`,
    startRoundButton: (nextRound) => `${nextRound}. Tura Başla`,
    ofTarget: (target) => `/ ${target}`,
    roundNum: (round) => `${round}. Tur`,
    chestFillMeta: (pct, count, target) =>
      `Bu turda %${pct} dolu · ${count} / ${target} hazine`,
    mobilePeekSummary: (coins, gems, ingots, pct) =>
      `Sandık: ${coins} sikke · ${gems} cevher · ${ingots} külçe (%${pct})`,
    supportDev: 'Geliştirmeye Destek Ol',
    dailyGoal: 'Günlük Hedef',
    dailyGoalReached: 'Günlük hedef tamamlandı',
    setDailyGoal: 'Günlük Hedefi Ayarla',
    customGoalPlaceholder: 'Özel sayı...',
    save: 'Kaydet',
    signInGoogle: 'Google ile Giriş',
    signInShort: 'Giriş',
    signingIn: 'Giriş yapılıyor...',
    signOut: 'Çıkış',
    profileTitle: 'Profil ve Zikir Takvimi',
    calendarTitle: 'Zikir Takviminiz',
    activeDays: 'Aktif Gün',
    currentStreak: 'Mevcut Seri',
    daysUnit: 'gün',
    noDhikrOnDay: 'Bu gün için kayıtlı zikir yok',
    signInSyncBanner: 'Zikir geçmişinizi ve takviminizi tüm cihazlarda saklamak için Google ile giriş yapın.',
    close: 'Kapat',
    prevMonth: 'Önceki ay',
    nextMonth: 'Sonraki ay',
    goalCompleted: 'Hedef tamamlandı',
    authError: 'Google ile giriş tamamlanamadı. Lütfen tekrar deneyin.',
    weekdaysShort: ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'],
    goalStreakTitle: 'Günlük Hedef Serisi',
    bestStreak: 'En İyi',
    streakMetToday: 'Bugünün hedefi tamamlandı',
    streakKeepAlive: (rem) => `Seriyi sürdürmek için ${rem} kaldı`,
    streakStartToday: (rem) => `Seri başlatmak için ${rem} kaldı`,
    last7DaysLabel: 'Son 7 gün',
    formatStreakDays: (_count, formatted) => `${formatted} gün`,
    achievementsTitle: 'Başarılar ve Rozetler',
    achievementsUnlockedSummary: (unlocked, total) => `${unlocked} / ${total} açık`,
    achievementUnlocked: 'Kazanıldı',
    achievementLocked: 'Kilitli',
    achievementRemaining: (remaining, title) => `«${title}» için ${remaining} zikir kaldı`,
    allAchievementsUnlocked: 'Tüm zikir rozetleri kazanıldı',
  },
  en: {
    appTitle: 'Tasbih & Treasure',
    autoPace: 'Auto Pace',
    pausePace: 'Pause',
    autoPaceTooltip: 'Auto-pace counting with dhikr',
    reciteOn: 'Voice On',
    reciteOff: 'Voice Off',
    reciteTooltip: 'Recite dhikr aloud on each count',
    listenDhikr: 'Listen to dhikr',
    chestLabel: 'Gold Chest',
    peekChestAria: 'View full golden treasure chest',
    muteAria: 'Mute bead sound',
    unmuteAria: 'Unmute bead sound',
    resetAria: 'Reset current round',
    languageAria: 'Select language',
    counterSectionAria: 'Tasbih counter',
    chooseDhikrAria: 'Choose dhikr',
    tapAria: 'Tap to count dhikr',
    tapToCount: 'Tap to count',
    startNextRound: 'Start next round',
    idleChestHint: 'Each dhikr drops gold into your background treasure chest',
    today: 'Today',
    tasbih: 'Tasbih',
    total: 'Total',
    time: 'Time',
    chestTitle: 'Golden Treasure Chest',
    goldCoins: 'Gold Coins',
    gemsAndPearls: 'Gems & Pearls',
    goldBars: 'Gold Bars',
    backToTasbih: 'Back to Tasbih',
    mashaAllah: 'MashaAllah!',
    viewChest: 'View Chest',
    chestFilledSummary: (total, time) =>
      `Treasure chest filled · Total: ${total} · Time: ${time}`,
    roundCompleteLine: (target, name, round) =>
      `${target} × ${name} · Round ${round} complete`,
    startRoundButton: (nextRound) => `Start Round ${nextRound}`,
    ofTarget: (target) => `of ${target}`,
    roundNum: (round) => `Round ${round}`,
    chestFillMeta: (pct, count, target) =>
      `${pct}% filled this round · ${count} of ${target} treasures`,
    mobilePeekSummary: (coins, gems, ingots, pct) =>
      `Chest: ${coins} coins · ${gems} gems · ${ingots} bars (${pct}%)`,
    supportDev: 'Support Development',
    dailyGoal: 'Daily Goal',
    dailyGoalReached: 'Daily goal reached',
    setDailyGoal: 'Set Daily Goal',
    customGoalPlaceholder: 'Custom goal...',
    save: 'Save',
    signInGoogle: 'Sign in with Google',
    signInShort: 'Sign in',
    signingIn: 'Signing in...',
    signOut: 'Sign out',
    profileTitle: 'Profile & Dhikr Calendar',
    calendarTitle: 'Your Dhikr Calendar',
    activeDays: 'Active Days',
    currentStreak: 'Current Streak',
    daysUnit: 'days',
    noDhikrOnDay: 'No dhikr recorded on this day',
    signInSyncBanner: 'Sign in with Google to save your dhikr history and calendar across all devices.',
    close: 'Close',
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
    goalCompleted: 'Goal met',
    authError: 'Could not complete Google sign-in. Please try again.',
    weekdaysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    goalStreakTitle: 'Daily Goal Streak',
    bestStreak: 'Best',
    streakMetToday: 'Today’s goal met',
    streakKeepAlive: (rem) => `${rem} more today to extend streak`,
    streakStartToday: (rem) => `${rem} more today to start a streak`,
    last7DaysLabel: 'Last 7 days',
    formatStreakDays: (count, formatted) => (count === 1 ? `${formatted} day` : `${formatted} days`),
    achievementsTitle: 'Achievements',
    achievementsUnlockedSummary: (unlocked, total) => `${unlocked} of ${total} unlocked`,
    achievementUnlocked: 'Unlocked',
    achievementLocked: 'Locked',
    achievementRemaining: (remaining, title) => `${remaining} more to unlock ${title}`,
    allAchievementsUnlocked: 'All remembrance badges unlocked',
  },
};

export function formatNumber(n: number, lang: Language): string {
  const { locale } = getLanguageMeta(lang);
  return n.toLocaleString(locale);
}

export function getTreasureLabel(kind: TreasureKind, lang: Language): string {
  const labels: Record<TreasureKind, Record<Language, string>> = {
    coin: {
      fa: 'سکه طلا به صندوق افزوده شد',
      ar: 'أُضيفت عملة ذهبية إلى الصندوق',
      ur: 'سونے کا سکہ صندوق میں جمع ہوا',
      tr: 'Sandığa altın sikke eklendi',
      en: 'Gold coin added to chest',
    },
    pearl: {
      fa: 'مروارید درخشان افزوده شد',
      ar: 'أُضيفت لؤلؤة مضيئة إلى الصندوق',
      ur: 'چمکتا موتی صندوق میں شامل ہوا',
      tr: 'Parlak inci eklendi',
      en: 'Lustrous pearl added',
    },
    ruby: {
      fa: 'یاقوت سرخ افزوده شد',
      ar: 'أُضيف ياقوت أحمر إلى الصندوق',
      ur: 'سرخ یاقوت صندوق میں جمع ہوا',
      tr: 'Kırmızı yakut eklendi',
      en: 'Ruby gem added',
    },
    emerald: {
      fa: 'زمرد سبز افزوده شد',
      ar: 'أُضيف زمرد أخضر إلى الصندوق',
      ur: 'سبز زمرد صندوق میں شامل ہوا',
      tr: 'Yeşil zümrüt eklendi',
      en: 'Emerald gem added',
    },
    ingot: {
      fa: 'شمش طلای ناب افزوده شد',
      ar: 'أُضيفت سبيكة ذهب خالص',
      ur: 'خالص سونے کی اینٹ جمع ہوئی',
      tr: 'Saf altın külçe eklendi',
      en: 'Pure gold bar added',
    },
    crown: {
      fa: 'گوهر تاج ۱۰۰ ذکر کامل شد',
      ar: 'اكتمل تاج المئة ذكر بنجاح',
      ur: 'سو اذکار کا شاہی خزانہ مکمل ہوا',
      tr: '100 zikirlik taç hazinesi açıldı',
      en: '100-dhikr royal treasure unlocked',
    },
  };
  return labels[kind][lang];
}

export function getMotivationalPrompt(
  count: number,
  target: number,
  lang: Language,
  dhikrName: string
): string {
  const remaining = Math.max(0, target - count);
  const tFmt = formatNumber(target, lang);
  const remFmt = formatNumber(remaining, lang);

  if (lang === 'fa') {
    if (count >= target) return `ماشاءالله! ${tFmt} × ${dhikrName} کامل شد`;
    if (remaining <= 5 && remaining > 0) return `فقط ${remFmt} ذکر دیگر باقی مانده...`;
    if (count >= 70) return 'تا ۱۰۰ بمان؛ آنچه شروع کردی به سرانجام برسان';
    if (count >= 50) return 'به نیمه راه رسیدی؛ صندوقت در حال پر شدن است';
    if (count >= 30) return 'رها نکن؛ هر ذکر در کارنامه و صندوقت ثبت می‌شود';
    if (count >= 10) return 'خداوند می‌بیند؛ هر ۱۰۰ مرتبه را همراه من بشمار';
    return `همراه من بگو · ${tFmt} مرتبه`;
  }

  if (lang === 'ar') {
    if (count >= target) return `ما شاء الله! ${tFmt} × ${dhikrName}`;
    if (remaining <= 5 && remaining > 0) return `بقي ${remFmt} فقط...`;
    if (count >= 70) return 'واصل حتى ١٠٠؛ أتمّ ما بدأته';
    if (count >= 50) return 'بلغت منتصف الطريق؛ استمر';
    if (count >= 30) return 'لا تتوقف؛ كل تسبيحة مكتوبة لك';
    if (count >= 10) return 'الله يراك؛ أكمل الـ ١٠٠ معي';
    return `ردّد معي · ${tFmt} مرة`;
  }

  if (lang === 'ur') {
    if (count >= target) return `ماشاءاللہ! ${tFmt} × ${dhikrName} مکمل`;
    if (remaining <= 5 && remaining > 0) return `صرف ${remFmt} باقی ہیں...`;
    if (count >= 70) return '۱۰۰ تک مکمل کریں؛ جو شروع کیا اسے پورا کریں';
    if (count >= 50) return 'آدھا راستہ طے ہو گیا؛ جاری رکھیں';
    if (count >= 30) return 'نہ رکیں؛ ہر ذکر آپ کے نامۂ اعمال میں لکھا جا رہا ہے';
    if (count >= 10) return 'اللہ دیکھ رہا ہے؛ میرے ساتھ پورے ۱۰۰ شمار کریں';
    return `میرے ساتھ پڑھیں · ${tFmt} مرتبہ`;
  }

  if (lang === 'tr') {
    if (count >= target) return `Maşallah! ${tFmt} × ${dhikrName}`;
    if (remaining <= 5 && remaining > 0) return `Sadece ${remFmt} kaldı...`;
    if (count >= 70) return "100'e kadar devam et; başladığını tamamla";
    if (count >= 50) return 'Yarı yola ulaştın; devam et';
    if (count >= 30) return 'Bırakma; her zikir yazılıyor';
    if (count >= 10) return "Allah seni görüyor; 100'ü birlikte tamamlayalım";
    return `Benimle söyle · ${tFmt} defa`;
  }

  if (count >= target) return `MashaAllah! ${tFmt} × ${dhikrName}`;
  if (remaining <= 5 && remaining > 0) return `Only ${remFmt} left...`;
  if (count >= 70) return 'Stay till 100. Finish what you started';
  if (count >= 50) return 'Halfway there. Keep going';
  if (count >= 30) return "Don't scroll away. Every count is written";
  if (count >= 10) return 'Allah sees you. Count all 100 with me';
  return `Say it with me · ${tFmt} times`;
}
