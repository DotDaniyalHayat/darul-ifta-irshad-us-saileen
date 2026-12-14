import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import {
  buildPrayerSlots,
  calculateOfflineKarachiTimings,
  computeNextPrayer,
  fetchDirectAlAdhanKarachiTimetable,
  getActivePrayerState,
  getKarachiNow,
} from "./calculate";
import { resolveAnnualTimingsForDate } from "./annualSchedule";
import { isAfterKarachiMaghrib } from "./hijri";
import { getKarachiPrayerTimesToday, invalidatePrayerTimesCache } from "../../../../server/prayerTimes";

describe("Masjid-e-Bilal Karachi prayer-timing port", () => {
  it("matches Masjid-e-Bilal astronomical and Iqamah timings for 14 December 2026 in Karachi", async () => {
    const mockFetch = vi.fn(async (url: string | URL | Request) => {
      const urlStr = String(url);
      const isDec14 = urlStr.includes("14-12-2026");
      return new Response(
        JSON.stringify({
          code: 200,
          data: {
            timings: {
              Fajr: "05:47",
              Sunrise: "07:08",
              Dhuhr: "12:26",
              Asr: "16:09",
              Sunset: "17:45",
              Maghrib: "17:45",
              Isha: "19:06",
            },
            date: {
              hijri: {
                day: isDec14 ? "5" : "6",
                month: { number: 7, en: "Rajab", ar: "رَجَب" },
                year: "1448",
              },
            },
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    });

    // 14 Dec 2026 10:00 PKT (05:00 UTC)
    const now = new Date("2026-12-14T05:00:00.000Z");
    const timetable = await fetchDirectAlAdhanKarachiTimetable(
      now,
      mockFetch as unknown as typeof fetch,
    );

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("city=Karachi&country=Pakistan&method=1&school=1"),
      expect.any(Object),
    );
    expect(timetable.karachiIso).toBe("2026-12-14");
    expect(timetable.hijri.day).toBe(5);
    expect(timetable.hijri.month).toBe(7);

    const byId = Object.fromEntries(timetable.slots.map((s) => [s.id, s]));
    expect(byId.fajr.startTime24).toBe("05:47");
    expect(byId.fajr.iqamahTime24).toBe("06:30");

    expect(byId.sunrise.startTime24).toBe("07:08");
    expect(byId.sunrise.iqamahTime24).toBeNull();

    expect(byId.dhuhr.startTime24).toBe("12:26");
    expect(byId.dhuhr.iqamahTime24).toBe("13:30");

    expect(byId.asr.startTime24).toBe("16:09");
    expect(byId.asr.iqamahTime24).toBe("16:30");

    expect(byId.maghrib.startTime24).toBe("17:45");
    expect(byId.maghrib.iqamahTime24).toBe("17:45");

    expect(byId.isha.startTime24).toBe("19:06");
    expect(byId.isha.iqamahTime24).toBe("19:30");
  });

  it("resolves Masjid-e-Bilal annual Iqamah carry-forward schedule for Dec 14 and Dec 16", () => {
    const dec14 = resolveAnnualTimingsForDate(12, 14);
    expect(dec14.fajr).toBe("06:30");
    expect(dec14.zuhr).toBe("13:30");
    expect(dec14.asr).toBe("16:30");
    expect(dec14.isha).toBe("19:30");

    const dec16 = resolveAnnualTimingsForDate(12, 16);
    expect(dec16.asr).toBe("16:45");
  });

  it("switches active prayer highlight and countdown accurately around Maghrib and Isha in Asia/Karachi", () => {
    const slots = buildPrayerSlots({
      month: 12,
      day: 14,
      fajrStart: "05:47",
      sunrise: "07:08",
      dhuhrStart: "12:26",
      asrHanafi: "16:09",
      sunset: "17:45",
      ishaStart: "19:06",
      nextFajrStart: "05:47",
    });

    // 17:44:50 PKT (12:44:50 UTC) -> 10 seconds before Maghrib
    const beforeMaghribClock = getKarachiNow(new Date("2026-12-14T12:44:50.000Z"));
    expect(beforeMaghribClock.formattedTime24).toBe("17:44:50");
    expect(getActivePrayerState(slots, beforeMaghribClock).activePrayer?.id).toBe("asr");
    const nextBeforeMaghrib = computeNextPrayer(slots, beforeMaghribClock);
    expect(nextBeforeMaghrib.nextPrayer?.id).toBe("maghrib");
    expect(nextBeforeMaghrib.formattedHHMMSS).toBe("00:00:10");

    // 17:45:00 PKT (12:45:00 UTC) -> exact Maghrib start
    const atMaghribClock = getKarachiNow(new Date("2026-12-14T12:45:00.000Z"));
    expect(getActivePrayerState(slots, atMaghribClock).activePrayer?.id).toBe("maghrib");
    const nextAtMaghrib = computeNextPrayer(slots, atMaghribClock);
    expect(nextAtMaghrib.nextPrayer?.id).toBe("isha");
    expect(nextAtMaghrib.formattedHHMMSS).toBe("01:21:00");

    // 19:05:45 PKT (14:05:45 UTC) -> 15 seconds before Isha
    const beforeIshaClock = getKarachiNow(new Date("2026-12-14T14:05:45.000Z"));
    expect(getActivePrayerState(slots, beforeIshaClock).activePrayer?.id).toBe("maghrib");
    const nextBeforeIsha = computeNextPrayer(slots, beforeIshaClock);
    expect(nextBeforeIsha.nextPrayer?.id).toBe("isha");
    expect(nextBeforeIsha.formattedHHMMSS).toBe("00:00:15");

    // 19:06:00 PKT (14:06:00 UTC) -> exact Isha start, next is tomorrow's Fajr
    const atIshaClock = getKarachiNow(new Date("2026-12-14T14:06:00.000Z"));
    expect(getActivePrayerState(slots, atIshaClock).activePrayer?.id).toBe("isha");
    const nextAtIsha = computeNextPrayer(slots, atIshaClock);
    expect(nextAtIsha.nextPrayer?.id).toBe("fajr");
    expect(nextAtIsha.isTomorrow).toBe(true);
    expect(nextAtIsha.formattedHHMMSS).toBe("10:41:00");

    // 02:00:00 PKT (21:00:00 UTC prev day) -> post-midnight still in Isha window
    const postMidnightClock = getKarachiNow(new Date("2026-12-13T21:00:00.000Z"));
    expect(getActivePrayerState(slots, postMidnightClock).activePrayer?.id).toBe("isha");
    const nextPostMidnight = computeNextPrayer(slots, postMidnightClock);
    expect(nextPostMidnight.nextPrayer?.id).toBe("fajr");
    expect(nextPostMidnight.isTomorrow).toBe(false);
    expect(nextPostMidnight.formattedHHMMSS).toBe("03:47:00");

    // 09:30:00 PKT -> Sunrise-to-Dhuhr gap has no active fard prayer
    const morningGapClock = getKarachiNow(new Date("2026-12-14T04:30:00.000Z"));
    expect(getActivePrayerState(slots, morningGapClock).activePrayer).toBeNull();
    expect(computeNextPrayer(slots, morningGapClock).nextPrayer?.id).toBe("dhuhr");
  });

  it("advances Hijri boundary at Karachi Maghrib and provides safe offline Karachi fallback", async () => {
    expect(isAfterKarachiMaghrib(17, 44, "17:45")).toBe(false);
    expect(isAfterKarachiMaghrib(17, 45, "17:45")).toBe(true);

    const offline = calculateOfflineKarachiTimings(2026, 12, 14);
    expect(offline.fajr).toMatch(/^05:4[6-9]$/);
    expect(offline.sunrise).toMatch(/^07:0[7-9]$/);
    expect(offline.asr).toMatch(/^16:0[89]|16:10$/);
    expect(offline.maghrib).toMatch(/^17:4[4-6]$/);

    invalidatePrayerTimesCache();
    const serverFallback = await getKarachiPrayerTimesToday({
      now: new Date("2026-12-14T05:00:00.000Z"),
      forceFresh: true,
      fetchFn: (async () => {
        throw new Error("offline");
      }) as unknown as typeof fetch,
    });
    expect(serverFallback.source).toBe("fallback");
    expect(serverFallback.slots).toHaveLength(6);
  });

  it("keeps the target blue Liquid Glass theme and bilingual 6-column structure without emerald/gold leakage", () => {
    const widget = readFileSync(new URL("../../components/prayer/PrayerTimesWidget.tsx", import.meta.url), "utf8");
    const schedule = readFileSync(new URL("./annualSchedule.ts", import.meta.url), "utf8");

    expect(widget).toContain("from-[#123B66]/90 via-[#0A192F]/94 to-[#081B33]/96");
    expect(widget).toContain("bg-[#2878D0]/28");
    expect(widget).toContain("text-[#93C5FD]");
    expect(widget).toContain("grid-cols-3 sm:grid-cols-6");
    expect(widget).toContain("DAILY_HADITH");
    expect(widget).toContain("useInstitutionalDate");
    expect(widget).toContain("motion-reduce:transition-none");
    expect(widget).not.toContain("#07271C");
    expect(widget).not.toContain("#D4AF56");
    expect(widget).not.toContain("#E2C16B");
    expect(schedule).toContain("06:30");
  });
});
