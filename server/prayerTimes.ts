import {
  buildInstantInitialPrayerTimetable,
  fetchDirectAlAdhanKarachiTimetable,
  getKarachiCalendarParts,
  getKarachiNow,
} from "../client/src/lib/prayer/calculate";
import { isAfterKarachiMaghrib } from "../client/src/lib/prayer/hijri";
import type { KarachiPrayerTimetable } from "../client/src/lib/prayer/types";

const CACHE_TTL_MS = 10 * 60 * 1000;

let cachedTimetable: { key: string; expiresAt: number; payload: KarachiPrayerTimetable } | null = null;
const inFlightFetches = new Map<string, Promise<KarachiPrayerTimetable>>();

export function invalidatePrayerTimesCache(): void {
  cachedTimetable = null;
}

export async function getKarachiPrayerTimesToday({
  now = new Date(),
  forceFresh = false,
  fetchFn = fetch,
}: {
  now?: Date;
  forceFresh?: boolean;
  fetchFn?: typeof fetch;
} = {}): Promise<KarachiPrayerTimetable> {
  const karachi = getKarachiCalendarParts(now);
  const clock = getKarachiNow(now);

  if (!forceFresh && cachedTimetable && Date.now() < cachedTimetable.expiresAt) {
    const afterMaghribCached = isAfterKarachiMaghrib(
      clock.hours24,
      clock.minutes,
      cachedTimetable.payload.sunset24,
    );
    const cacheKeyExpected = `${karachi.isoDate}-${afterMaghribCached ? "post" : "pre"}`;
    if (cachedTimetable.key === cacheKeyExpected) {
      return cachedTimetable.payload;
    }
  }

  const pendingKey = karachi.isoDate;
  const existing = inFlightFetches.get(pendingKey);
  if (existing && !forceFresh) {
    return existing;
  }

  const task = (async (): Promise<KarachiPrayerTimetable> => {
    try {
      const fresh = await fetchDirectAlAdhanKarachiTimetable(now, fetchFn);
      const afterMaghrib = isAfterKarachiMaghrib(clock.hours24, clock.minutes, fresh.sunset24);
      cachedTimetable = {
        key: `${karachi.isoDate}-${afterMaghrib ? "post" : "pre"}`,
        expiresAt: Date.now() + CACHE_TTL_MS,
        payload: fresh,
      };
      return fresh;
    } catch {
      if (cachedTimetable && cachedTimetable.payload.karachiIso === karachi.isoDate) {
        return {
          ...cachedTimetable.payload,
          source: "cached",
        };
      }
      return buildInstantInitialPrayerTimetable(now);
    }
  })();

  inFlightFetches.set(pendingKey, task);
  try {
    return await task;
  } finally {
    inFlightFetches.delete(pendingKey);
  }
}
