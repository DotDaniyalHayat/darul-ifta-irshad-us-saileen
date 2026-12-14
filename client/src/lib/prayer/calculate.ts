import {
  DEFAULT_MAGHRIB_OFFSET_MINUTES,
  addMinutesTo24Time,
  formatTime24To12,
  resolveAnnualTimingsForDate,
} from "./annualSchedule";
import { formatHijriParts, getFallbackKarachiHijri, isAfterKarachiMaghrib } from "./hijri";
import type {
  ActivePrayerState,
  AstronomicalSource,
  KarachiClockSnapshot,
  KarachiPrayerTimetable,
  NextPrayerCountdown,
  PrayerEndingStatus,
  PrayerSlot,
} from "./types";

export const KARACHI_TIMEZONE = "Asia/Karachi" as const;
export const KARACHI_CITY = "Karachi" as const;
export const KARACHI_COUNTRY = "Pakistan" as const;
export const KARACHI_COORDS = { latitude: 24.8607, longitude: 67.0011 } as const;
export const ALADHAN_METHOD_ID = 1 as const;
export const ALADHAN_METHOD_NAME = "University of Islamic Sciences, Karachi (Method 1 · Hanafi)";
export const PRAYER_CACHE_KEY = "darul_ifta_karachi_prayer_timetable_v1";

const KARACHI_PARTS_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: KARACHI_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  weekday: "long",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

const KARACHI_DATE_EN_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  timeZone: KARACHI_TIMEZONE,
  day: "numeric",
  month: "long",
  year: "numeric",
});

const KARACHI_DATE_UR_FORMATTER = new Intl.DateTimeFormat("ur-PK", {
  timeZone: KARACHI_TIMEZONE,
  day: "numeric",
  month: "long",
  year: "numeric",
});

export interface KarachiCalendarParts {
  year: number;
  month: number;
  day: number;
  isoDate: string;
  weekdayEn: string;
  formattedEn: string;
  formattedUr: string;
}

export function getKarachiCalendarParts(now: Date = new Date()): KarachiCalendarParts {
  const parts = KARACHI_PARTS_FORMATTER.formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value || "";
  const year = Number(get("year"));
  const month = Number(get("month"));
  const day = Number(get("day"));
  const weekdayEn = get("weekday") || "Monday";
  return {
    year,
    month,
    day,
    isoDate: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    weekdayEn,
    formattedEn: KARACHI_DATE_EN_FORMATTER.format(now),
    formattedUr: KARACHI_DATE_UR_FORMATTER.format(now),
  };
}

export function getKarachiNow(now: Date = new Date()): KarachiClockSnapshot {
  const parts = KARACHI_PARTS_FORMATTER.formatToParts(now);
  let year = "0000";
  let month = "00";
  let day = "00";
  let hourStr = "0";
  let minuteStr = "0";
  let secondStr = "0";

  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (p.type === "year") year = p.value;
    else if (p.type === "month") month = p.value;
    else if (p.type === "day") day = p.value;
    else if (p.type === "hour") hourStr = p.value;
    else if (p.type === "minute") minuteStr = p.value;
    else if (p.type === "second") secondStr = p.value;
  }

  let hours24 = Number(hourStr);
  if (hours24 === 24) hours24 = 0;
  const minutes = Number(minuteStr);
  const seconds = Number(secondStr);

  const period = hours24 >= 12 ? "PM" : "AM";
  const h12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const formattedTime12 = `${h12}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")} ${period}`;
  const formattedTime24 = `${String(hours24).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  return {
    isoDate: `${year}-${month}-${day}`,
    hours24,
    minutes,
    seconds,
    formattedTime12,
    formattedTime24,
  };
}

export function cleanAlAdhanTime(raw: string): string {
  const match = /(\d{1,2}):(\d{2})/.exec(raw || "");
  if (!match) return "";
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return "";
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function parse24ToSeconds(time24: string | null | undefined): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec((time24 || "").trim());
  if (!m) return null;
  return Number(m[1]) * 3600 + Number(m[2]) * 60;
}

/**
 * Computes next fard prayer countdown in Asia/Karachi using primary start times.
 * Sunrise is excluded because it marks Fajr end, matching Masjid-e-Bilal's countdown.
 */
export function computeNextPrayer(
  slots: PrayerSlot[],
  clock: KarachiClockSnapshot,
): NextPrayerCountdown {
  const nowSec = clock.hours24 * 3600 + clock.minutes * 60 + clock.seconds;
  const fardValid = slots
    .filter((s) => s.isFard)
    .map((slot) => ({ slot, sec: parse24ToSeconds(slot.startTime24) }))
    .filter((item): item is { slot: PrayerSlot; sec: number } => item.sec !== null);

  if (fardValid.length === 0) {
    return {
      nextPrayer: null,
      isTomorrow: false,
      hours: 0,
      minutes: 0,
      seconds: 0,
      formattedHHMMSS: "00:00:00",
    };
  }

  for (const item of fardValid) {
    if (item.sec > nowSec) {
      const diff = item.sec - nowSec;
      const hours = Math.floor(diff / 3600);
      const minutes = Math.floor((diff % 3600) / 60);
      const seconds = diff % 60;
      return {
        nextPrayer: item.slot,
        isTomorrow: false,
        hours,
        minutes,
        seconds,
        formattedHHMMSS: `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`,
      };
    }
  }

  // All fard prayers today passed -> next is tomorrow's Fajr
  const fajr = fardValid[0];
  const diff = 86400 - nowSec + fajr.sec;
  const hours = Math.floor(diff / 3600);
  const minutes = Math.floor((diff % 3600) / 60);
  const seconds = diff % 60;
  return {
    nextPrayer: fajr.slot,
    isTomorrow: true,
    hours,
    minutes,
    seconds,
    formattedHHMMSS: `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`,
  };
}

export function getPrayerEndingStatus(
  slot: PrayerSlot,
  clock: KarachiClockSnapshot,
  thresholdMinutes = 20,
  forcedEnd24?: string,
): PrayerEndingStatus {
  if (!slot.isFard) {
    return { isInActiveWindow: false, isEndingSoon: false, remainingMinutes: 0 };
  }
  const startSec = parse24ToSeconds(slot.startTime24);
  const effectiveEnd24 = forcedEnd24 || slot.endTime24;
  const endSec = parse24ToSeconds(effectiveEnd24);
  if (startSec === null || endSec === null || startSec === endSec) {
    return { isInActiveWindow: false, isEndingSoon: false, remainingMinutes: 0 };
  }

  const nowSec = clock.hours24 * 3600 + clock.minutes * 60 + clock.seconds;
  let remainingSec = -1;

  if (endSec > startSec) {
    if (nowSec >= startSec && nowSec < endSec) {
      remainingSec = endSec - nowSec;
    }
  } else {
    // Window crosses midnight (Isha -> Subh Sadiq / next Fajr)
    if (nowSec >= startSec) {
      remainingSec = 86400 - nowSec + endSec;
    } else if (nowSec < endSec) {
      remainingSec = endSec - nowSec;
    }
  }

  if (remainingSec <= 0) {
    return { isInActiveWindow: false, isEndingSoon: false, remainingMinutes: 0 };
  }

  const remainingMinutes = Math.ceil(remainingSec / 60);
  const isEndingSoon = thresholdMinutes > 0 && remainingMinutes <= thresholdMinutes;
  return {
    isInActiveWindow: true,
    isEndingSoon,
    remainingMinutes,
    effectiveEnd24: effectiveEnd24 || undefined,
    effectiveEnd12: effectiveEnd24 ? formatTime24To12(effectiveEnd24) : undefined,
  };
}

/**
 * Ported directly from Masjid-e-Bilal's `getActivePrayerState`:
 * - Sunrise -> Dhuhr Start has NO active fard prayer
 * - Handles post-midnight Isha -> Subh Sadiq (today's Fajr start) seamlessly
 */
export function getActivePrayerState(
  slots: PrayerSlot[],
  clock: KarachiClockSnapshot,
  thresholdMinutes = 20,
): ActivePrayerState {
  const byId = new Map<PrayerSlot["id"], PrayerSlot>();
  for (const s of slots) {
    byId.set(s.id, s);
  }

  const fajr = byId.get("fajr");
  const fajrStartSec = fajr ? parse24ToSeconds(fajr.startTime24) : null;
  const nowSec = clock.hours24 * 3600 + clock.minutes * 60 + clock.seconds;

  const isha = byId.get("isha");
  if (isha) {
    const ishaStartSec = parse24ToSeconds(isha.startTime24);
    if (ishaStartSec !== null && nowSec >= ishaStartSec) {
      const status = getPrayerEndingStatus(isha, clock, thresholdMinutes);
      if (status.isInActiveWindow) {
        return { activePrayer: isha, endingStatus: status };
      }
    }
  }

  const daytimeOrder: Array<PrayerSlot["id"]> = ["maghrib", "asr", "dhuhr", "fajr"];
  for (const id of daytimeOrder) {
    const slot = byId.get(id);
    if (!slot) continue;
    const status = getPrayerEndingStatus(slot, clock, thresholdMinutes);
    if (status.isInActiveWindow) {
      return { activePrayer: slot, endingStatus: status };
    }
  }

  if (isha && (fajrStartSec === null || nowSec < fajrStartSec)) {
    const ishaStartSec = parse24ToSeconds(isha.startTime24);
    const ishaEndSec = parse24ToSeconds(isha.endTime24);
    if (ishaStartSec !== null && ishaEndSec !== null && ishaEndSec < ishaStartSec) {
      const forcedMorningEnd = fajr?.startTime24 || undefined;
      const status = getPrayerEndingStatus(isha, clock, thresholdMinutes, forcedMorningEnd);
      if (status.isInActiveWindow) {
        return { activePrayer: isha, endingStatus: status };
      }
    }
  }

  return {
    activePrayer: null,
    endingStatus: { isInActiveWindow: false, isEndingSoon: false, remainingMinutes: 0 },
  };
}

/**
 * Deterministic astronomical fallback for Karachi (24.8607 N, 67.0011 E, UTC+5,
 * University of Islamic Sciences Karachi: Fajr 18 deg, Isha 18 deg, Hanafi Asr 2x shadow)
 * used only when both `/api/prayer-times/today`, localStorage cache, and AlAdhan API are offline.
 */
export function calculateOfflineKarachiTimings(year: number, month: number, day: number): {
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
} {
  const lat = KARACHI_COORDS.latitude;
  const lng = KARACHI_COORDS.longitude;
  const tz = 5;
  const rad = Math.PI / 180;
  const deg = 180 / Math.PI;

  const jd = Date.UTC(year, month - 1, day, 12 - tz, 0, 0) / 86_400_000 + 2440587.5;
  const d = jd - 2451545.0;
  const fixAngle = (a: number) => ((a % 360) + 360) % 360;
  const g = fixAngle(357.529 + 0.98560028 * d);
  const q = fixAngle(280.459 + 0.98564736 * d);
  const l = fixAngle(q + 1.915 * Math.sin(g * rad) + 0.02 * Math.sin(2 * g * rad));
  const e = 23.439 - 0.00000036 * d;
  const ra = ((Math.atan2(Math.cos(e * rad) * Math.sin(l * rad), Math.cos(l * rad)) * deg) / 15 + 24) % 24;
  const eqt = q / 15 - ra;
  const eqHours = eqt > 12 ? eqt - 24 : eqt < -12 ? eqt + 24 : eqt;
  const decl = Math.asin(Math.sin(e * rad) * Math.sin(l * rad)) * deg;

  const noon = 12 + tz - lng / 15 - eqHours;

  const sunAngleTime = (angle: number, isMorning: boolean) => {
    const cosH =
      (-Math.sin(angle * rad) - Math.sin(lat * rad) * Math.sin(decl * rad)) /
      (Math.cos(lat * rad) * Math.cos(decl * rad));
    const clamped = Math.max(-1, Math.min(1, cosH));
    const hourAngle = (Math.acos(clamped) * deg) / 15;
    return isMorning ? noon - hourAngle : noon + hourAngle;
  };

  const asrTime = (shadowFactor: number) => {
    const angle = -Math.atan(1 / (shadowFactor + Math.tan(Math.abs(lat - decl) * rad))) * deg;
    return sunAngleTime(angle, false);
  };

  const toHHMM = (hoursFloat: number) => {
    const totalMinutes = Math.round(hoursFloat * 60);
    const wrapped = ((totalMinutes % 1440) + 1440) % 1440;
    const h = Math.floor(wrapped / 60);
    const m = wrapped % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  };

  return {
    fajr: toHHMM(sunAngleTime(18, true)),
    sunrise: toHHMM(sunAngleTime(0.833, true)),
    dhuhr: toHHMM(noon + 1 / 60),
    asr: toHHMM(asrTime(2)), // Hanafi Mithl Thani (2x shadow)
    maghrib: toHHMM(sunAngleTime(0.833, false)),
    isha: toHHMM(sunAngleTime(18, false)),
  };
}

export function buildPrayerSlots(params: {
  month: number;
  day: number;
  fajrStart: string;
  sunrise: string;
  dhuhrStart: string;
  asrHanafi: string;
  sunset: string;
  ishaStart: string;
  nextFajrStart: string;
  maghribOffsetMinutes?: number;
}): PrayerSlot[] {
  const offset = params.maghribOffsetMinutes ?? DEFAULT_MAGHRIB_OFFSET_MINUTES;
  const annual = resolveAnnualTimingsForDate(params.month, params.day);
  const maghribIqamah = params.sunset ? addMinutesTo24Time(params.sunset, offset) : "";

  return [
    {
      id: "fajr",
      isFard: true,
      nameEn: "Fajr",
      nameUr: "فجر",
      nameAr: "الفجر",
      startTime24: params.fajrStart,
      startTime12: formatTime24To12(params.fajrStart),
      endTime24: params.sunrise,
      endTime12: formatTime24To12(params.sunrise),
      iqamahTime24: annual.fajr,
      iqamahTime12: formatTime24To12(annual.fajr),
    },
    {
      id: "sunrise",
      isFard: false,
      nameEn: "Sunrise",
      nameUr: "طلوع",
      nameAr: "الشروق",
      startTime24: params.sunrise,
      startTime12: formatTime24To12(params.sunrise),
      endTime24: null,
      endTime12: null,
      iqamahTime24: null,
      iqamahTime12: null,
    },
    {
      id: "dhuhr",
      isFard: true,
      nameEn: "Dhuhr",
      nameUr: "ظہر",
      nameAr: "الظهر",
      startTime24: params.dhuhrStart,
      startTime12: formatTime24To12(params.dhuhrStart),
      endTime24: params.asrHanafi,
      endTime12: formatTime24To12(params.asrHanafi),
      iqamahTime24: annual.zuhr,
      iqamahTime12: formatTime24To12(annual.zuhr),
    },
    {
      id: "asr",
      isFard: true,
      nameEn: "Asr (Hanafi)",
      nameUr: "عصر",
      nameAr: "العصر",
      startTime24: params.asrHanafi,
      startTime12: formatTime24To12(params.asrHanafi),
      endTime24: params.sunset,
      endTime12: formatTime24To12(params.sunset),
      iqamahTime24: annual.asr,
      iqamahTime12: formatTime24To12(annual.asr),
    },
    {
      id: "maghrib",
      isFard: true,
      nameEn: "Maghrib",
      nameUr: "مغرب",
      nameAr: "المغرب",
      startTime24: params.sunset,
      startTime12: formatTime24To12(params.sunset),
      endTime24: params.ishaStart,
      endTime12: formatTime24To12(params.ishaStart),
      iqamahTime24: maghribIqamah,
      iqamahTime12: formatTime24To12(maghribIqamah),
    },
    {
      id: "isha",
      isFard: true,
      nameEn: "Isha",
      nameUr: "عشاء",
      nameAr: "العشاء",
      startTime24: params.ishaStart,
      startTime12: formatTime24To12(params.ishaStart),
      endTime24: params.nextFajrStart || params.fajrStart,
      endTime12: formatTime24To12(params.nextFajrStart || params.fajrStart),
      iqamahTime24: annual.isha,
      iqamahTime12: formatTime24To12(annual.isha),
      crossesMidnight: true,
    },
  ];
}

export function buildInstantInitialPrayerTimetable(now: Date = new Date()): KarachiPrayerTimetable {
  const karachi = getKarachiCalendarParts(now);
  const clock = getKarachiNow(now);
  const offline = calculateOfflineKarachiTimings(karachi.year, karachi.month, karachi.day);
  const tomorrow = getKarachiCalendarParts(new Date(now.getTime() + 86_400_000));
  const tomorrowOffline = calculateOfflineKarachiTimings(tomorrow.year, tomorrow.month, tomorrow.day);
  const afterMaghrib = isAfterKarachiMaghrib(clock.hours24, clock.minutes, offline.maghrib);

  return {
    timezone: KARACHI_TIMEZONE,
    city: KARACHI_CITY,
    country: KARACHI_COUNTRY,
    methodId: ALADHAN_METHOD_ID,
    methodName: ALADHAN_METHOD_NAME,
    school: "hanafi",
    karachiIso: karachi.isoDate,
    gregorian: {
      iso: karachi.isoDate,
      en: karachi.formattedEn,
      ur: karachi.formattedUr,
      weekdayEn: karachi.weekdayEn,
    },
    hijri: getFallbackKarachiHijri(now, afterMaghrib),
    maghribOffsetMinutes: DEFAULT_MAGHRIB_OFFSET_MINUTES,
    sunset24: offline.maghrib,
    nextFajrStart24: tomorrowOffline.fajr,
    slots: buildPrayerSlots({
      month: karachi.month,
      day: karachi.day,
      fajrStart: offline.fajr,
      sunrise: offline.sunrise,
      dhuhrStart: offline.dhuhr,
      asrHanafi: offline.asr,
      sunset: offline.maghrib,
      ishaStart: offline.isha,
      nextFajrStart: tomorrowOffline.fajr,
    }),
    source: "fallback",
    fetchedAt: now.toISOString(),
  };
}

interface AlAdhanClientPayload {
  code?: number;
  data?: {
    timings?: {
      Fajr?: string;
      Sunrise?: string;
      Dhuhr?: string;
      Asr?: string;
      Sunset?: string;
      Maghrib?: string;
      Isha?: string;
    };
    date?: {
      hijri?: {
        day?: string;
        month?: { number?: number; en?: string; ar?: string };
        year?: string;
      };
    };
  };
}

export async function fetchDirectAlAdhanKarachiTimetable(
  now: Date = new Date(),
  fetchFn: typeof fetch = fetch,
): Promise<KarachiPrayerTimetable> {
  const karachi = getKarachiCalendarParts(now);
  const tomorrowDate = new Date(now.getTime() + 86_400_000);
  const tomorrow = getKarachiCalendarParts(tomorrowDate);
  const clock = getKarachiNow(now);

  const dd = String(karachi.day).padStart(2, "0");
  const mm = String(karachi.month).padStart(2, "0");
  const ddNext = String(tomorrow.day).padStart(2, "0");
  const mmNext = String(tomorrow.month).padStart(2, "0");

  const todayUrl = `https://api.aladhan.com/v1/timingsByCity/${dd}-${mm}-${karachi.year}?city=Karachi&country=Pakistan&method=1&school=1`;
  const nextUrl = `https://api.aladhan.com/v1/timingsByCity/${ddNext}-${mmNext}-${tomorrow.year}?city=Karachi&country=Pakistan&method=1&school=1`;

  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), 5000);

  try {
    const [todayRes, nextRes] = await Promise.all([
      fetchFn(todayUrl, { signal: controller.signal }),
      fetchFn(nextUrl, { signal: controller.signal }).catch(() => null),
    ]);

    if (!todayRes.ok) {
      throw new Error(`AlAdhan returned ${todayRes.status}`);
    }

    const todayJson = (await todayRes.json()) as AlAdhanClientPayload;
    const nextJson = nextRes?.ok ? ((await nextRes.json()) as AlAdhanClientPayload) : null;

    const t1 = todayJson.data?.timings;
    const tNext = nextJson?.data?.timings;

    const fajrStart = cleanAlAdhanTime(t1?.Fajr || "");
    const sunrise = cleanAlAdhanTime(t1?.Sunrise || "");
    const dhuhrStart = cleanAlAdhanTime(t1?.Dhuhr || "");
    const asrHanafi = cleanAlAdhanTime(t1?.Asr || "");
    const sunset = cleanAlAdhanTime(t1?.Sunset || "") || cleanAlAdhanTime(t1?.Maghrib || "");
    const ishaStart = cleanAlAdhanTime(t1?.Isha || "");
    const nextFajrStart = cleanAlAdhanTime(tNext?.Fajr || "") || fajrStart;

    if (!fajrStart || !sunrise || !dhuhrStart || !asrHanafi || !sunset || !ishaStart) {
      throw new Error("Incomplete AlAdhan Karachi payload");
    }

    const afterMaghrib = isAfterKarachiMaghrib(clock.hours24, clock.minutes, sunset);
    const activeHijriSource = afterMaghrib ? nextJson?.data?.date?.hijri : todayJson.data?.date?.hijri;
    const hDay = Number(activeHijriSource?.day);
    const hMonth = Number(activeHijriSource?.month?.number);
    const hYear = Number(activeHijriSource?.year);

    const hijri =
      Number.isInteger(hDay) && hDay >= 1 && Number.isInteger(hMonth) && hMonth >= 1 && Number.isInteger(hYear) && hYear >= 1300
        ? formatHijriParts(
            {
              day: hDay,
              month: hMonth,
              year: hYear,
              monthEn: activeHijriSource?.month?.en,
              monthAr: activeHijriSource?.month?.ar,
            },
            "aladhan" as AstronomicalSource,
          )
        : getFallbackKarachiHijri(now, afterMaghrib);

    return {
      timezone: KARACHI_TIMEZONE,
      city: KARACHI_CITY,
      country: KARACHI_COUNTRY,
      methodId: ALADHAN_METHOD_ID,
      methodName: ALADHAN_METHOD_NAME,
      school: "hanafi",
      karachiIso: karachi.isoDate,
      gregorian: {
        iso: karachi.isoDate,
        en: karachi.formattedEn,
        ur: karachi.formattedUr,
        weekdayEn: karachi.weekdayEn,
      },
      hijri,
      maghribOffsetMinutes: DEFAULT_MAGHRIB_OFFSET_MINUTES,
      sunset24: sunset,
      nextFajrStart24: nextFajrStart,
      slots: buildPrayerSlots({
        month: karachi.month,
        day: karachi.day,
        fajrStart,
        sunrise,
        dhuhrStart,
        asrHanafi,
        sunset,
        ishaStart,
        nextFajrStart,
      }),
      source: "aladhan",
      fetchedAt: now.toISOString(),
    };
  } finally {
    globalThis.clearTimeout(timer);
  }
}
