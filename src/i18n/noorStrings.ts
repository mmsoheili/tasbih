import type { Language } from '../game/types';

export interface NoorStrings {
  appName: string;
  tagline: string;
  navHome: string;
  navWorlds: string;
  navSeasons: string;
  navCollection: string;
  navStats: string;
  navSettings: string;
  tapDhikr: string;
  chapterComplete: string;
  startNewChapter: string;
  revisitWorld: string;
  returnToActive: string;
  showcaseViewing: string;
  undoTap: string;
  coinsLabel: string;
  stageLabel: (level: string) => string;
  chapterLabel: (ch: string) => string;
  dailyGoalLabel: string;
  dailyGoalMet: string;
  soundOn: string;
  soundOff: string;
  ambientAudio: string;
  voiceRecite: string;
  hapticLabel: string;
  reducedMotionLabel: string;
  lowPowerLabel: string;
  worldsTitle: string;
  worldsSubtitle: string;
  activeWorldTag: string;
  enterWorld: string;
  seasonsTitle: string;
  seasonsSubtitle: string;
  currentMonthSeason: string;
  playSeasonWorld: string;
  specialOccasion: string;
  allSeasonsArchive: string;
  collectionTitle: string;
  collectionSubtitle: string;
  completedWorldsHeading: string;
  noCompletedWorlds: string;
  achievementsHeading: string;
  cosmeticsHeading: string;
  cosmeticsDisclaimer: string;
  unlockCost: (cost: string) => string;
  equippedLabel: string;
  equipLabel: string;
  statsTitle: string;
  statsSubtitle: string;
  todayDhikr: string;
  totalDhikr: string;
  completedCount: string;
  gentleStreakTitle: string;
  gentleStreakNote: string;
  daysUnit: string;
  weeklyActivity: string;
  monthlyCalendar: string;
  settingsTitle: string;
  languageLabel: string;
  calendarLabel: string;
  persianCal: string;
  gregorianCal: string;
  timeZoneLabel: string;
  dailyGoalSetting: string;
  customGoalPlaceholder: string;
  saveLabel: string;
  accountSection: string;
  guestModeActive: string;
  signInGoogle: string;
  signOut: string;
  syncNow: string;
  syncingLabel: string;
  syncedLabel: string;
  offlineBanner: string;
  exportData: string;
  installApp: string;
  installIOS: string;
  ethicalNoteTitle: string;
  ethicalNoteBody: string;
  adminStudioTitle: string;
  adminStudioSubtitle: string;
  adminThemePromptPlaceholder: string;
  generateSeasonBtn: string;
  generatingSeasonBtn: string;
  approvePublishBtn: string;
  discardPreviewBtn: string;
  addCustomWorldTitle: string;
  worldNameLabel: string;
  arabicDhikrLabel: string;
  meaningLabel: string;
  createWorldBtn: string;
  completionModalTitle: string;
  completionModalBody: (worldName: string, ch: string) => string;
  viewCollectionBtn: string;
  closeLabel: string;
  milestoneUnlockedPrefix: string;
  supportDev: string;
}

export const NOOR_STRINGS: Record<Language, NoorStrings> = {
  fa: {
    appName: 'باغ نور',
    tagline: 'جهان زنده ذکر و آرامش',
    navHome: 'باغ من',
    navWorlds: 'جهان‌ها',
    navSeasons: 'فصل‌ها',
    navCollection: 'گنجینه',
    navStats: 'آمار',
    navSettings: 'تنظیمات',
    tapDhikr: 'ثبت ذکر',
    chapterComplete: 'این فصل کامل شد',
    startNewChapter: 'آغاز فصل جدید',
    revisitWorld: 'بازدید از باغ',
    returnToActive: 'بازگشت به فصل فعال',
    showcaseViewing: 'حالت بازدید از جهان تکمیل‌شده',
    undoTap: 'بازگردانی',
    coinsLabel: 'سکه نمادین',
    stageLabel: (lvl) => `مرحله ${lvl}`,
    chapterLabel: (ch) => `فصل ${ch}`,
    dailyGoalLabel: 'هدف روزانه',
    dailyGoalMet: 'هدف امروز تکمیل شد',
    soundOn: 'صدای ملایم فعال',
    soundOff: 'بی‌صدا',
    ambientAudio: 'صدای آرام طبیعت',
    voiceRecite: 'قرائت صوتی ذکر',
    hapticLabel: 'لرزش لمسی ملایم',
    reducedMotionLabel: 'کاهش انیمیشن‌ها',
    lowPowerLabel: 'حالت بهینه باتری',
    worldsTitle: 'جهان‌های ذکر',
    worldsSubtitle: 'هر ذکر جهان مستقل خود را با پیشرفت جداگانه می‌سازد.',
    activeWorldTag: 'جهان فعال',
    enterWorld: 'ورود به جهان',
    seasonsTitle: 'فصل ماهانه باغ نور',
    seasonsSubtitle: 'هر ماه با حال‌وهوایی تازه، بدون حذف پیشرفت‌های پیشین شما.',
    currentMonthSeason: 'فصل این ماه',
    playSeasonWorld: 'آغاز یا ادامه جهان فصلی',
    specialOccasion: 'مناسبت اختیاری',
    allSeasonsArchive: 'آرشیو ۱۲ فصل سال',
    collectionTitle: 'گنجینه شخصی',
    collectionSubtitle: 'جهان‌های تکمیل‌شده، نشان‌های نمادین و تزئینات باغ شما.',
    completedWorldsHeading: 'جهان‌های تکمیل‌شده',
    noCompletedWorlds: 'با تکمیل ۱۰۰ ذکر در هر جهان، باغ کامل‌شده اینجا ماندگار می‌شود.',
    achievementsHeading: 'نشان‌های نمادین',
    cosmeticsHeading: 'تزئینات نمادین باغ',
    cosmeticsDisclaimer: 'سکه‌ها صرفاً امتیاز نمادین بازی برای باز کردن تزئینات تصویری هستند.',
    unlockCost: (cost) => `بازگشایی · ${cost} سکه`,
    equippedLabel: 'فعال در باغ',
    equipLabel: 'افزودن به باغ',
    statsTitle: 'آمار و پیوستگی',
    statsSubtitle: 'گزارش خصوصی فعالیت روزانه، هفتگی و ماهانه شما.',
    todayDhikr: 'ذکرهای امروز',
    totalDhikr: 'کل ذکرها',
    completedCount: 'جهان‌های تکمیل‌شده',
    gentleStreakTitle: 'روزهای پیاپی حضور',
    gentleStreakNote: 'روزهای از دست رفته هرگز باغ شما را تخریب نمی‌کنند یا پاداشی کم نمی‌کنند.',
    daysUnit: 'روز',
    weeklyActivity: 'فعالیت ۷ روز اخیر',
    monthlyCalendar: 'تقویم ماهانه ذکرها',
    settingsTitle: 'تنظیمات و استودیو',
    languageLabel: 'زبان برنامه',
    calendarLabel: 'نوع تقویم',
    persianCal: 'شمسی (هجری خورشیدی)',
    gregorianCal: 'میلادی',
    timeZoneLabel: 'منطقه زمانی',
    dailyGoalSetting: 'هدف روزانه مستقل',
    customGoalPlaceholder: 'عدد دلخواه...',
    saveLabel: 'ذخیره',
    accountSection: 'حساب کاربری و همگام‌سازی',
    guestModeActive: 'حالت مهمان آفلاین فعال است؛ پیشرفت شما روی دستگاه ذخیره می‌شود.',
    signInGoogle: 'ورود با گوگل برای همگام‌سازی ابری',
    signOut: 'خروج از حساب',
    syncNow: 'همگام‌سازی اکنون',
    syncingLabel: 'در حال همگام‌سازی...',
    syncedLabel: 'همگام‌سازی انجام شد',
    offlineBanner: 'حالت آفلاین · ذکرهای شما ذخیره می‌شوند و هنگام اتصال همگام‌سازی خواهند شد.',
    exportData: 'خروجی پشتیبان (JSON)',
    installApp: 'نصب برنامه (PWA)',
    installIOS: 'راهنمای نصب در آیفون',
    ethicalNoteTitle: 'یادداشت اخلاقی و معنوی',
    ethicalNoteBody: 'تمام سکه‌ها، مراحل، نشان‌ها و باغ‌های دیجیتال صرفاً استعاره‌های بصری برای پیگیری نظم شخصی در ذکر هستند و معیاری برای پاداش معنوی محسوب نمی‌شوند.',
    adminStudioTitle: 'استودیو فصلی هوش مصنوعی و مدیریت',
    adminStudioSubtitle: 'طراحی فصل‌های تازه با Gemini و افزودن ذکر یا جهان جدید با پیش‌نمایش و تأیید.',
    adminThemePromptPlaceholder: 'مثال: جنگل آرام پاییزی با آبشار، درختان طلایی و پل چوبی کوچک...',
    generateSeasonBtn: 'تولید پیش‌نمایش فصل با هوش مصنوعی',
    generatingSeasonBtn: 'در حال طراحی فصل...',
    approvePublishBtn: 'تأیید و انتشار فصل',
    discardPreviewBtn: 'انصراف',
    addCustomWorldTitle: 'افزودن ذکر و جهان جدید',
    worldNameLabel: 'نام جهان',
    arabicDhikrLabel: 'متن عربی ذکر',
    meaningLabel: 'ترجمه فارسی',
    createWorldBtn: 'افزودن جهان به موتور بازی',
    completionModalTitle: 'ماشاءالله! جهان نور شکوفا شد',
    completionModalBody: (worldName, ch) =>
      `فصل ${ch} از «${worldName}» با ۱۰۰ ذکر تکمیل شد و در گنجینه شخصی شما ثبت گردید.`,
    viewCollectionBtn: 'مشاهده در گنجینه',
    closeLabel: 'بستن',
    milestoneUnlockedPrefix: 'مرحله جدید باز شد:',
    supportDev: 'حمایت از توسعه برنامه',
  },
  ar: {
    appName: 'بستان النور',
    tagline: 'عالم حيّ للذكر والسكينة',
    navHome: 'بستاني',
    navWorlds: 'العوالم',
    navSeasons: 'المواسم',
    navCollection: 'مجموعتي',
    navStats: 'الإحصاءات',
    navSettings: 'الإعدادات',
    tapDhikr: 'تسجيل الذكر',
    chapterComplete: 'اكتمل هذا الفصل',
    startNewChapter: 'بدء فصل جديد',
    revisitWorld: 'زيارة البستان',
    returnToActive: 'العودة للفصل النشط',
    showcaseViewing: 'معاينة عالم مكتمل',
    undoTap: 'تراجع',
    coinsLabel: 'عملة رمزية',
    stageLabel: (lvl) => `المرحلة ${lvl}`,
    chapterLabel: (ch) => `الفصل ${ch}`,
    dailyGoalLabel: 'الهدف اليومي',
    dailyGoalMet: 'تحقق هدف اليوم',
    soundOn: 'صوت هادئ مفعل',
    soundOff: 'صامت',
    ambientAudio: 'أصوات الطبيعة الهادئة',
    voiceRecite: 'نطق الذكر صوتياً',
    hapticLabel: 'اهتزاز لمسي لطيف',
    reducedMotionLabel: 'تقليل الحركة',
    lowPowerLabel: 'وضع توفير الطاقة',
    worldsTitle: 'عوالم الأذكار',
    worldsSubtitle: 'لكل ذكر عالم مستقل ينمو بتقدمك الخاص.',
    activeWorldTag: 'العالم النشط',
    enterWorld: 'دخول العالم',
    seasonsTitle: 'الموسم الشهري',
    seasonsSubtitle: 'موضوع جديد كل شهر مع الحفاظ على عوالمك وتقدمك.',
    currentMonthSeason: 'موسم هذا الشهر',
    playSeasonWorld: 'ابدأ أو واصل العالم الموسمي',
    specialOccasion: 'مناسبة اختيارية',
    allSeasonsArchive: 'أرشيف ١٢ موسماً',
    collectionTitle: 'مجموعتي الخاصة',
    collectionSubtitle: 'العوالم المكتملة والأوسمة الرمزية وزخارف البستان.',
    completedWorldsHeading: 'العوالم المكتملة',
    noCompletedWorlds: 'أتمّ ١٠٠ ذكر في أي عالم لحفظه بشكل دائم في مجموعتك.',
    achievementsHeading: 'الأوسمة الرمزية',
    cosmeticsHeading: 'زخارف البستان الرمزية',
    cosmeticsDisclaimer: 'العملات آلية رقمية رمزية للزينة فقط وليست مقياساً للأجر.',
    unlockCost: (cost) => `فتح · ${cost} عملة`,
    equippedLabel: 'مفعّل في البستان',
    equipLabel: 'إضافة للبستان',
    statsTitle: 'الإحصاءات والاستمرارية',
    statsSubtitle: 'سجل خاص لنشاطك اليومي والأسبوعي والشهري.',
    todayDhikr: 'أذكار اليوم',
    totalDhikr: 'إجمالي الأذكار',
    completedCount: 'العوالم المكتملة',
    gentleStreakTitle: 'الأيام المتتالية',
    gentleStreakNote: 'الأيام الفائتة لا تضر بستانك أبداً ولا تحذف إنجازاتك.',
    daysUnit: 'يوم',
    weeklyActivity: 'نشاط آخر ٧ أيام',
    monthlyCalendar: 'التقويم الشهري',
    settingsTitle: 'الإعدادات والاستوديو',
    languageLabel: 'اللغة',
    calendarLabel: 'التقويم',
    persianCal: 'هجري شمسي',
    gregorianCal: 'ميلادي',
    timeZoneLabel: 'المنطقة الزمنية',
    dailyGoalSetting: 'الهدف اليومي المستقل',
    customGoalPlaceholder: 'عدد مخصص...',
    saveLabel: 'حفظ',
    accountSection: 'الحساب والمزامنة',
    guestModeActive: 'وضع الضيف يعمل دون اتصال ويحفظ تقدمك محلياً.',
    signInGoogle: 'تسجيل الدخول بـ Google للمزامنة',
    signOut: 'تسجيل الخروج',
    syncNow: 'مزامنة الآن',
    syncingLabel: 'جارٍ المزامنة...',
    syncedLabel: 'تمت المزامنة',
    offlineBanner: 'وضع عدم الاتصال · يُحفظ ذكرك محلياً وسيتم مزامنته عند الاتصال.',
    exportData: 'تصدير نسخة احتياطية (JSON)',
    installApp: 'تثبيت التطبيق (PWA)',
    installIOS: 'التثبيت على iPhone',
    ethicalNoteTitle: 'ملاحظة أخلاقية',
    ethicalNoteBody: 'جميع العملات والمراحل والعوالم استعارات فنية رمزية لمتابعة الانتظام الشخصي ولا تمثل مقياساً للأجر الروحي.',
    adminStudioTitle: 'استوديو المواسم بالذكاء الاصطناعي',
    adminStudioSubtitle: 'تصميم مواسم جديدة عبر Gemini وإضافة عوالم مخصصة بعد المعاينة.',
    adminThemePromptPlaceholder: 'مثال: غابة خريفية هادئة مع شلالات وأشجار ذهبية وجسر خشبي...',
    generateSeasonBtn: 'إنشاء معاينة موسم',
    generatingSeasonBtn: 'جارٍ التصميم...',
    approvePublishBtn: 'اعتماد ونشر الموسم',
    discardPreviewBtn: 'إلغاء',
    addCustomWorldTitle: 'إضافة ذكر وعالم جديد',
    worldNameLabel: 'اسم العالم',
    arabicDhikrLabel: 'نص الذكر العربي',
    meaningLabel: 'المعنى',
    createWorldBtn: 'إضافة العالم للمحرك',
    completionModalTitle: 'ما شاء الله! اكتمل البستان',
    completionModalBody: (worldName, ch) =>
      `اكتمل الفصل ${ch} من «${worldName}» بـ ١٠٠ ذكر وحُفظ في مجموعتك الخاصة.`,
    viewCollectionBtn: 'عرض المجموعة',
    closeLabel: 'إغلاق',
    milestoneUnlockedPrefix: 'تم فتح مرحلة جديدة:',
    supportDev: 'دعم تطوير التطبيق',
  },
  en: {
    appName: 'Garden of Noor',
    tagline: 'Living World of Dhikr & Serenity',
    navHome: 'Garden',
    navWorlds: 'Worlds',
    navSeasons: 'Seasons',
    navCollection: 'Collection',
    navStats: 'Stats',
    navSettings: 'Settings',
    tapDhikr: 'Record Dhikr',
    chapterComplete: 'Chapter Complete',
    startNewChapter: 'Start New Chapter',
    revisitWorld: 'Revisit World',
    returnToActive: 'Return to Active Chapter',
    showcaseViewing: 'Viewing Completed World',
    undoTap: 'Undo',
    coinsLabel: 'Symbolic Coins',
    stageLabel: (lvl) => `Stage ${lvl}`,
    chapterLabel: (ch) => `Chapter ${ch}`,
    dailyGoalLabel: 'Daily Goal',
    dailyGoalMet: 'Daily goal reached',
    soundOn: 'Soft Chime On',
    soundOff: 'Muted',
    ambientAudio: 'Peaceful Nature Sound',
    voiceRecite: 'Spoken Arabic Dhikr',
    hapticLabel: 'Gentle Haptic Feedback',
    reducedMotionLabel: 'Reduced Motion',
    lowPowerLabel: 'Battery-Saver Quality',
    worldsTitle: 'Dhikr Worlds',
    worldsSubtitle: 'Each dhikr cultivates its own living miniature world with independent progress.',
    activeWorldTag: 'Active World',
    enterWorld: 'Enter World',
    seasonsTitle: 'Monthly Season',
    seasonsSubtitle: 'A fresh seasonal atmosphere each month while preserving every world you have grown.',
    currentMonthSeason: 'Active Monthly Theme',
    playSeasonWorld: 'Cultivate Seasonal World',
    specialOccasion: 'Optional Occasion',
    allSeasonsArchive: '12-Month Seasonal Archive',
    collectionTitle: 'My Collection',
    collectionSubtitle: 'Completed miniature worlds, symbolic badges, and garden decorations.',
    completedWorldsHeading: 'Completed Worlds',
    noCompletedWorlds: 'Complete 100 dhikr in any world to preserve your finished diorama here.',
    achievementsHeading: 'Symbolic Achievements',
    cosmeticsHeading: 'Cosmetic Garden Decorations',
    cosmeticsDisclaimer: 'Virtual coins are purely symbolic game mechanics for visual decorations.',
    unlockCost: (cost) => `Unlock · ${cost} coins`,
    equippedLabel: 'Placed in Garden',
    equipLabel: 'Place in Garden',
    statsTitle: 'Statistics & Consistency',
    statsSubtitle: 'Your private daily, weekly, and monthly remembrance history.',
    todayDhikr: 'Today',
    totalDhikr: 'Total Recorded',
    completedCount: 'Completed Worlds',
    gentleStreakTitle: 'Gentle Active Days',
    gentleStreakNote: 'Missed days never wither your garden or remove any rewards.',
    daysUnit: 'days',
    weeklyActivity: 'Last 7 Days',
    monthlyCalendar: 'Monthly Activity Calendar',
    settingsTitle: 'Settings & Studio',
    languageLabel: 'Language',
    calendarLabel: 'Calendar',
    persianCal: 'Persian (Solar Hijri)',
    gregorianCal: 'Gregorian',
    timeZoneLabel: 'Time Zone',
    dailyGoalSetting: 'Independent Daily Goal',
    customGoalPlaceholder: 'Custom...',
    saveLabel: 'Save',
    accountSection: 'Account & Cloud Sync',
    guestModeActive: 'Offline guest mode is active — progress saves locally in IndexedDB.',
    signInGoogle: 'Sign in with Google to Sync',
    signOut: 'Sign Out',
    syncNow: 'Sync Now',
    syncingLabel: 'Syncing...',
    syncedLabel: 'Synced',
    offlineBanner: 'Offline Mode — Your dhikr counts are saved locally and will sync when online.',
    exportData: 'Export Backup (JSON)',
    installApp: 'Install App (PWA)',
    installIOS: 'Install on iPhone',
    ethicalNoteTitle: 'Spiritual & Ethical Note',
    ethicalNoteBody: 'All coins, stages, badges, and virtual landscapes are symbolic visual metaphors for personal consistency—never measurements of spiritual reward.',
    adminStudioTitle: 'AI Seasonal Generator & Admin Studio',
    adminStudioSubtitle: 'Generate structured seasonal themes with Gemini and add custom dhikr worlds after preview.',
    adminThemePromptPlaceholder: 'e.g. A peaceful autumn forest with waterfalls, golden trees, and a small wooden bridge...',
    generateSeasonBtn: 'Generate Season Preview',
    generatingSeasonBtn: 'Designing season...',
    approvePublishBtn: 'Approve & Publish Season',
    discardPreviewBtn: 'Discard',
    addCustomWorldTitle: 'Add New Dhikr World',
    worldNameLabel: 'World Name',
    arabicDhikrLabel: 'Arabic Dhikr Text',
    meaningLabel: 'Meaning',
    createWorldBtn: 'Add World to Engine',
    completionModalTitle: 'MashaAllah! World Complete',
    completionModalBody: (worldName, ch) =>
      `Chapter ${ch} of "${worldName}" reached 100 dhikr and has been archived in your personal Collection.`,
    viewCollectionBtn: 'View Collection',
    closeLabel: 'Close',
    milestoneUnlockedPrefix: 'Milestone reached:',
    supportDev: 'Support Development',
  },
};

export function formatNum(n: number, lang: Language): string {
  const locale = lang === 'fa' ? 'fa-IR' : lang === 'ar' ? 'ar-SA' : 'en-US';
  return n.toLocaleString(locale);
}

export function getDirection(lang: Language): 'rtl' | 'ltr' {
  return lang === 'en' ? 'ltr' : 'rtl';
}

export function formatLocalizedDate(
  date: Date,
  lang: Language,
  calendar: 'persian' | 'gregorian'
): string {
  const base = lang === 'fa' ? 'fa-IR' : lang === 'ar' ? 'ar-SA' : 'en-US';
  const locale = calendar === 'persian' ? `${base}-u-ca-persian` : base;
  try {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  } catch {
    return date.toLocaleDateString();
  }
}
