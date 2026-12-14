export type PrayerId = "fajr" | "sunrise" | "dhuhr" | "asr" | "maghrib" | "isha";

export type FardPrayerId = "fajr" | "dhuhr" | "asr" | "maghrib" | "isha";

export type PrayerLanguage = "ur" | "en";

export type AstronomicalSource = "aladhan" | "cached" | "fallback";

export interface PrayerScheduleRow {
  month: number;
  day: number;
  fajr: string | null;
  asr: string | null;
  isha: string | null;
}

export interface ResolvedAnnualIqamah {
  fajr: string;
  zuhr: string;
  asr: string;
  isha: string;
  effectiveFrom: {
    fajr: { month: number; day: number };
    asr: { month: number; day: number };
    isha: { month: number; day: number };
  };
}

export interface PrayerSlot {
  id: PrayerId;
  isFard: boolean;
  nameEn: string;
  nameUr: string;
  nameAr: string;
  /** Astronomical start time in Asia/Karachi (24h HH:MM) */
  startTime24: string;
  startTime12: string;
  /** Astronomical end time / Qaza boundary in Asia/Karachi (24h HH:MM), null for Sunrise */
  endTime24: string | null;
  endTime12: string | null;
  /** Masjid-e-Bilal Iqamah / Jama'at time (24h HH:MM), null for Sunrise */
  iqamahTime24: string | null;
  iqamahTime12: string | null;
  crossesMidnight?: boolean;
}

export interface KarachiHijriInfo {
  day: number;
  month: number;
  year: number;
  monthEn: string;
  monthUr: string;
  monthAr: string;
  en: string;
  ur: string;
  boundary: "maghrib";
  source: AstronomicalSource;
}

export interface KarachiPrayerTimetable {
  timezone: "Asia/Karachi";
  city: "Karachi";
  country: "Pakistan";
  methodId: 1;
  methodName: string;
  school: "hanafi";
  karachiIso: string;
  gregorian: {
    iso: string;
    en: string;
    ur: string;
    weekdayEn: string;
  };
  hijri: KarachiHijriInfo;
  maghribOffsetMinutes: number;
  sunset24: string;
  nextFajrStart24: string;
  slots: PrayerSlot[];
  source: AstronomicalSource;
  fetchedAt: string;
}

export interface KarachiClockSnapshot {
  isoDate: string;
  hours24: number;
  minutes: number;
  seconds: number;
  formattedTime12: string;
  formattedTime24: string;
}

export interface NextPrayerCountdown {
  nextPrayer: PrayerSlot | null;
  isTomorrow: boolean;
  hours: number;
  minutes: number;
  seconds: number;
  formattedHHMMSS: string;
}

export interface PrayerEndingStatus {
  isInActiveWindow: boolean;
  isEndingSoon: boolean;
  remainingMinutes: number;
  effectiveEnd24?: string;
  effectiveEnd12?: string;
}

export interface ActivePrayerState {
  activePrayer: PrayerSlot | null;
  endingStatus: PrayerEndingStatus;
}
