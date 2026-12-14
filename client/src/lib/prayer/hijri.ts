import type { AstronomicalSource, KarachiHijriInfo } from "./types";

export const URDU_HIJRI_MONTHS = [
  "محرم الحرام",
  "صفر المظفر",
  "ربیع الاول",
  "ربیع الثانی",
  "جمادی الاولیٰ",
  "جمادی الثانیہ",
  "رجب المرجب",
  "شعبان المعظم",
  "رمضان المبارک",
  "شوال المکرم",
  "ذوالقعدہ",
  "ذوالحجہ",
] as const;

export const ENGLISH_HIJRI_MONTHS = [
  "Muharram",
  "Safar",
  "Rabi al-Awwal",
  "Rabi al-Thani",
  "Jumada al-Awwal",
  "Jumada al-Thani",
  "Rajab",
  "Sha'ban",
  "Ramadan",
  "Shawwal",
  "Dhu al-Qidah",
  "Dhu al-Hijjah",
] as const;

export const ARABIC_HIJRI_MONTHS = [
  "محرم",
  "صفر",
  "ربيع الأول",
  "ربيع الآخر",
  "جمادى الأولى",
  "جمادى الآخرة",
  "رجب",
  "شعبان",
  "رمضان",
  "شوال",
  "ذو القعدة",
  "ذو الحجة",
] as const;

export function isAfterKarachiMaghrib(
  hours24: number,
  minutes: number,
  maghribStart24: string,
): boolean {
  const m = /^(\d{1,2}):(\d{2})$/.exec((maghribStart24 || "").trim());
  if (!m) return false;
  const currentTotalMinutes = hours24 * 60 + minutes;
  const maghribTotalMinutes = Number(m[1]) * 60 + Number(m[2]);
  return currentTotalMinutes >= maghribTotalMinutes;
}

export function formatHijriParts(
  parts: { day: number; month: number; year: number; monthEn?: string; monthAr?: string },
  source: AstronomicalSource,
): KarachiHijriInfo {
  const safeMonth = Math.min(12, Math.max(1, parts.month || 1));
  const monthEn = parts.monthEn || ENGLISH_HIJRI_MONTHS[safeMonth - 1];
  const monthUr = URDU_HIJRI_MONTHS[safeMonth - 1];
  const monthAr = parts.monthAr || ARABIC_HIJRI_MONTHS[safeMonth - 1];

  return {
    day: parts.day,
    month: safeMonth,
    year: parts.year,
    monthEn,
    monthUr,
    monthAr,
    en: `${parts.day} ${monthEn} ${parts.year} AH`,
    ur: `${parts.day} ${monthUr} ${parts.year} ھ`,
    boundary: "maghrib",
    source,
  };
}

export function getFallbackKarachiHijri(
  now: Date = new Date(),
  afterMaghrib = false,
): KarachiHijriInfo {
  const targetDate = afterMaghrib ? new Date(now.getTime() + 86_400_000) : now;
  try {
    const formatter = new Intl.DateTimeFormat("en-GB-u-ca-islamic-umalqura", {
      timeZone: "Asia/Karachi",
      day: "numeric",
      month: "numeric",
      year: "numeric",
    });
    const map = Object.fromEntries(
      formatter
        .formatToParts(targetDate)
        .filter((p) => p.type !== "literal")
        .map((p) => [p.type, p.value]),
    );
    const day = Number(map.day) || 1;
    const month = Number(map.month) || 1;
    const year = Number(map.year) || 1448;
    return formatHijriParts({ day, month, year }, "fallback");
  } catch {
    return formatHijriParts({ day: 5, month: 7, year: 1448 }, "fallback");
  }
}
