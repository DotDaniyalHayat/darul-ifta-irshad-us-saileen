import { useEffect, useMemo, useRef, useState } from "react";
import {
  computeNextPrayer,
  getActivePrayerState,
  getKarachiNow,
} from "@/lib/prayer/calculate";
import { isAfterKarachiMaghrib } from "@/lib/prayer/hijri";
import type {
  ActivePrayerState,
  KarachiClockSnapshot,
  NextPrayerCountdown,
  PrayerSlot,
} from "@/lib/prayer/types";

interface UseCountdownOptions {
  slots: PrayerSlot[];
  karachiIso: string;
  sunset24: string;
  onDateRollover?: () => void;
  onMaghribCrossed?: () => void;
}

export function useCountdown({
  slots,
  karachiIso,
  sunset24,
  onDateRollover,
  onMaghribCrossed,
}: UseCountdownOptions): {
  mounted: boolean;
  clock: KarachiClockSnapshot;
  countdown: NextPrayerCountdown;
  activeState: ActivePrayerState;
} {
  const [mounted, setMounted] = useState(false);
  const [clock, setClock] = useState<KarachiClockSnapshot>(() => getKarachiNow());
  const rolledOverIsoRef = useRef<string>(karachiIso);
  const maghribNotifiedRef = useRef<boolean>(false);

  useEffect(() => {
    rolledOverIsoRef.current = karachiIso;
    const current = getKarachiNow();
    maghribNotifiedRef.current = isAfterKarachiMaghrib(
      current.hours24,
      current.minutes,
      sunset24,
    );
  }, [karachiIso, sunset24]);

  useEffect(() => {
    setMounted(true);
    setClock(getKarachiNow());

    const timer = window.setInterval(() => {
      const next = getKarachiNow();
      setClock(next);

      if (karachiIso && next.isoDate !== karachiIso && rolledOverIsoRef.current !== next.isoDate) {
        rolledOverIsoRef.current = next.isoDate;
        maghribNotifiedRef.current = false;
        onDateRollover?.();
      }

      const nowAfterMaghrib = isAfterKarachiMaghrib(next.hours24, next.minutes, sunset24);
      if (nowAfterMaghrib && !maghribNotifiedRef.current) {
        maghribNotifiedRef.current = true;
        onMaghribCrossed?.();
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [karachiIso, sunset24, onDateRollover, onMaghribCrossed]);

  const countdown = useMemo(() => computeNextPrayer(slots, clock), [slots, clock]);
  const activeState = useMemo(() => getActivePrayerState(slots, clock, 20), [slots, clock]);

  return { mounted, clock, countdown, activeState };
}
