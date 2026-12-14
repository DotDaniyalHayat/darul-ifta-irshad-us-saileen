import { useCallback, useEffect, useRef, useState } from "react";
import {
  PRAYER_CACHE_KEY,
  buildInstantInitialPrayerTimetable,
  fetchDirectAlAdhanKarachiTimetable,
  getKarachiCalendarParts,
} from "@/lib/prayer/calculate";
import type { KarachiPrayerTimetable } from "@/lib/prayer/types";

const REFRESH_INTERVAL_MS = 15 * 60 * 1000;

function readCachedTimetable(expectedIso: string): KarachiPrayerTimetable | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PRAYER_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as KarachiPrayerTimetable;
    if (
      parsed &&
      parsed.karachiIso === expectedIso &&
      Array.isArray(parsed.slots) &&
      parsed.slots.length === 6
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeCachedTimetable(payload: KarachiPrayerTimetable): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PRAYER_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / private-mode errors
  }
}

export function usePrayerTimes() {
  const [timetable, setTimetable] = useState<KarachiPrayerTimetable>(() =>
    buildInstantInitialPrayerTimetable(),
  );
  const [loading, setLoading] = useState(false);
  const inFlightRef = useRef<Promise<void> | null>(null);

  const sync = useCallback(async (forceFresh = false) => {
    if (inFlightRef.current && !forceFresh) {
      return inFlightRef.current;
    }

    const task = (async () => {
      setLoading(true);
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 5500);

      try {
        const endpoint = forceFresh
          ? "/api/prayer-times/today?fresh=1"
          : "/api/prayer-times/today";
        const res = await fetch(endpoint, {
          signal: controller.signal,
          cache: forceFresh ? "no-store" : "default",
        });

        if (!res.ok) {
          throw new Error(`Prayer endpoint returned ${res.status}`);
        }

        const data = (await res.json()) as KarachiPrayerTimetable;
        if (Array.isArray(data?.slots) && data.slots.length === 6) {
          setTimetable(data);
          writeCachedTimetable(data);
          return;
        }
        throw new Error("Invalid prayer timetable payload");
      } catch {
        try {
          const direct = await fetchDirectAlAdhanKarachiTimetable(new Date());
          setTimetable(direct);
          writeCachedTimetable(direct);
        } catch {
          const todayIso = getKarachiCalendarParts().isoDate;
          const cached = readCachedTimetable(todayIso);
          if (cached) {
            setTimetable({ ...cached, source: "cached" });
          } else {
            setTimetable(buildInstantInitialPrayerTimetable());
          }
        }
      } finally {
        window.clearTimeout(timeoutId);
        setLoading(false);
        inFlightRef.current = null;
      }
    })();

    inFlightRef.current = task;
    return task;
  }, []);

  useEffect(() => {
    const todayIso = getKarachiCalendarParts().isoDate;
    const cached = readCachedTimetable(todayIso);
    if (cached) {
      setTimetable({ ...cached, source: cached.source === "aladhan" ? "cached" : cached.source });
    }

    void sync(false);

    const interval = window.setInterval(() => {
      if (typeof document === "undefined" || document.visibilityState !== "hidden") {
        void sync(false);
      }
    }, REFRESH_INTERVAL_MS);

    const handleVisible = () => {
      if (document.visibilityState === "visible") {
        void sync(false);
      }
    };

    window.addEventListener("focus", handleVisible);
    document.addEventListener("visibilitychange", handleVisible);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", handleVisible);
      document.removeEventListener("visibilitychange", handleVisible);
    };
  }, [sync]);

  const refresh = useCallback(() => sync(true), [sync]);

  return { timetable, loading, refresh };
}
