// ─── Islamic Year, Ramadan, Eid, Ayah & Hadith Library ──────
// Uses Aladhan's live Hijri date (month 1-12, day 1-30) for exact occasion triggers.

const OCCASIONS = [
    {
        id: 'new_year',
        month: 1, day: 1,
        emoji: '🗓️',
        title: 'رأس السنة الهجرية',
        greeting: 'كل عام وأنتم بخير بمناسبة رأس السنة الهجرية الجديدة ✨',
    },
    {
        id: 'ashura',
        month: 1, day: 10,
        emoji: '⭐',
        title: 'يوم عاشوراء',
        greeting: 'تذكير بصيام يوم عاشوراء — يكفّر السنة الماضية بإذن الله 🤍',
    },
    {
        id: 'ramadan',
        month: 9, day: 1,
        emoji: '🌙',
        title: 'شهر رمضان المبارك',
        greeting: 'مبارك عليكم الشهر الفضيل — أعانكم الله على الصيام والقيام 🌙',
    },
    {
        id: 'laylat_al_qadr',
        month: 9, day: 27,
        emoji: '✨',
        title: 'ليلة القدر (العشر الأواخر)',
        greeting: 'اغتنموا العشر الأواخر بالدعاء: اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ العَفْوَ فَاعْفُ عَنِّي ✨',
    },
    {
        id: 'eid_fitr',
        month: 10, day: 1,
        emoji: '🎉',
        title: 'عيد الفطر المبارك',
        greeting: 'تقبّل الله طاعتكم وعيدكم مبارك وكل عام وأنتم بخير 🎉',
    },
    {
        id: 'arafah',
        month: 12, day: 9,
        emoji: '🕋',
        title: 'يوم عرفة',
        greeting: 'يوم عرفة — صيامه يكفّر سنتين، فأكثروا من الدعاء والاستغفار 🕋',
    },
    {
        id: 'eid_adha',
        month: 12, day: 10,
        emoji: '🐑',
        title: 'عيد الأضحى المبارك',
        greeting: 'عيد أضحى مبارك — تقبّل الله منا ومنكم صالح الأعمال 🐑',
    },
];

const HIJRI_MONTHS_AR = [
    'محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة',
    'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة',
];

const DAILY_AYAHS = [
    { text: '﴿إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَّوْقُوتًا﴾', ref: 'النساء: 103' },
    { text: '﴿حَافِظُوا عَلَى الصَّلَوَاتِ وَالصَّلَاةِ الْوُسْطَىٰ وَقُومُوا لِلَّهِ قَانِتِينَ﴾', ref: 'البقرة: 238' },
    { text: '﴿وَأَقِمِ الصَّلَاةَ لِذِكْرِي﴾', ref: 'طه: 14' },
    { text: '﴿فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا﴾', ref: 'الشرح: 5-6' },
    { text: '﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾', ref: 'الرعد: 28' },
    { text: '﴿وَاذْكُر رَّبَّكَ كَثِيرًا وَسَبِّحْ بِالْعَشِيِّ وَالْإِبْكَارِ﴾', ref: 'آل عمران: 41' },
    { text: '﴿وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا ۝ وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ﴾', ref: 'الطلاق: 2-3' },
    { text: '﴿ادْعُونِي أَسْتَجِبْ لَكُمْ﴾', ref: 'غافر: 60' },
    { text: '﴿رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ﴾', ref: 'البقرة: 201' },
    { text: '﴿وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَىٰ﴾', ref: 'الضحى: 5' },
];

const DAILY_HADITHS = [
    { text: '«أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ الصَّلَاةُ عَلَى وَقْتِهَا»', ref: 'متفق عليه' },
    { text: '«مَن صَلَّى البَرْدَيْنِ دَخَلَ الجَنَّةَ» (الفجر والعصر)', ref: 'متفق عليه' },
    { text: '«أَقْرَبُ مَا يَكُونُ العَبْدُ مِن رَبِّهِ وَهُوَ سَاجِدٌ، فَأَكْثِرُوا الدُّعَاءَ»', ref: 'مسلم' },
    { text: '«كَلِمَتَانِ خَفِيفَتَانِ عَلَى اللِّسَانِ: سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ العَظِيمِ»', ref: 'متفق عليه' },
    { text: '«مَن قَرَأَ سُورَةَ الكَهْفِ فِي يَوْمِ الجُمُعَةِ أَضَاءَ لَهُ مِنَ النُّورِ مَا بَيْنَ الجُمُعَتَيْنِ»', ref: 'الحاكم' },
    { text: '«خَيْرُكُمْ مَنْ تَعَلَّمَ القُرْآنَ وَعَلَّمَهُ»', ref: 'البخاري' },
    { text: '«تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ»', ref: 'الترمذي' },
    { text: '«إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ»', ref: 'متفق عليه' },
    { text: '«لاَ يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ»', ref: 'متفق عليه' },
    { text: '«مَنْ صَامَ رَمَضَانَ إِيمَانًا وَاحْتِسَابًا غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ»', ref: 'متفق عليه' },
];

function isRamadan(hijri) {
    return Number(hijri?.monthNumber) === 9;
}

function getOccasionToday(hijri) {
    if (!hijri) return null;
    const m = Number(hijri.monthNumber);
    const d = Number(hijri.dayNumber);
    return OCCASIONS.find((o) => o.month === m && o.day === d) || null;
}

function isWhiteDay(hijri) {
    const d = Number(hijri?.dayNumber);
    return d === 13 || d === 14 || d === 15;
}

// Approximate lunar distance in days (average synodic month = 29.53 days; notes sighting variance)
function daysUntilHijriDate(hijri, targetMonth, targetDay) {
    if (!hijri || !hijri.monthNumber || !hijri.dayNumber) return null;
    const curIndex = (Number(hijri.monthNumber) - 1) * 29.53 + Number(hijri.dayNumber);
    let targetIndex = (targetMonth - 1) * 29.53 + targetDay;
    if (targetIndex < curIndex - 0.5) {
        targetIndex += 354.37; // Next Hijri year
    }
    const diff = Math.round(targetIndex - curIndex);
    return Math.max(0, diff);
}

function getUpcomingOccasions(hijri) {
    if (!hijri) return [];
    return OCCASIONS
        .map((o) => {
            const daysLeft = daysUntilHijriDate(hijri, o.month, o.day);
            const targetYear = (o.month < hijri.monthNumber || (o.month === hijri.monthNumber && o.day < hijri.dayNumber))
                ? Number(hijri.year) + 1
                : Number(hijri.year);
            return {
                ...o,
                daysLeft,
                hijriLabel: `${o.day} ${HIJRI_MONTHS_AR[o.month - 1]} ${targetYear} هـ`,
            };
        })
        .sort((a, b) => a.daysLeft - b.daysLeft);
}

function getDailyAyah(dateKey = '') {
    const seed = dateKey ? [...dateKey].reduce((s, ch) => s + ch.charCodeAt(0), 0) : new Date().getDate();
    return DAILY_AYAHS[seed % DAILY_AYAHS.length];
}

function getRandomAyah() {
    return DAILY_AYAHS[Math.floor(Math.random() * DAILY_AYAHS.length)];
}

function getRandomHadith() {
    return DAILY_HADITHS[Math.floor(Math.random() * DAILY_HADITHS.length)];
}

module.exports = {
    OCCASIONS,
    HIJRI_MONTHS_AR,
    DAILY_AYAHS,
    DAILY_HADITHS,
    isRamadan,
    getOccasionToday,
    isWhiteDay,
    daysUntilHijriDate,
    getUpcomingOccasions,
    getDailyAyah,
    getRandomAyah,
    getRandomHadith,
};
