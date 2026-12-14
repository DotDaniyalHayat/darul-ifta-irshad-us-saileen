import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Clock, Moon, Sun, Sunrise, Sunset, BookOpen, ChevronDown, MapPin } from "lucide-react";
import {
  APPLE_SPRING_GENTLE,
  APPLE_SPRING_TACTILE,
  useSpecularPointer,
} from "@/lib/appleMotion";
import { useLanguage } from "../SiteShell";
import { useInstitutionalDate } from "@/data/institutionalDateApi";
import { usePrayerTimes } from "@/hooks/usePrayerTimes";
import { useCountdown } from "@/hooks/useCountdown";
import type { PrayerId } from "@/lib/prayer/types";

const SLOT_ICONS: Record<PrayerId, typeof Sunrise> = {
  fajr: Sunrise,
  sunrise: Sun,
  dhuhr: Sun,
  asr: Sunset,
  maghrib: Moon,
  isha: Moon,
};

const DAILY_HADITH = {
  ar: "مَنْ يُرِدِ اللَّهُ بِهِ خَيْرًا يُفَقِّهْهُ فِي الدِّينِ",
  ur: "جس کے ساتھ اللہ تعالیٰ بھلائی کا ارادہ فرماتے ہیں، اسے دین کی گہری سمجھ عطا فرما دیتے ہیں۔",
  en: "Whomever Allah desires good for, He grants him deep comprehension of the Religion.",
  ref: "صحیح بخاری: 71، صحیح مسلم: 1037",
};

export function PrayerTimesWidget({ compact = false }: { compact?: boolean }) {
  const { language } = useLanguage();
  const urdu = language === "ur";
  const { status: institutionalDate } = useInstitutionalDate();
  const { timetable, refresh } = usePrayerTimes();
  const { mounted, countdown, activeState } = useCountdown({
    slots: timetable.slots,
    karachiIso: timetable.karachiIso,
    sunset24: timetable.sunset24,
    onDateRollover: refresh,
    onMaghribCrossed: refresh,
  });

  const [expanded, setExpanded] = useState(!compact);
  const prefersReducedMotion = useReducedMotion();
  const { ref: widgetRef, handlers: specularHandlers } = useSpecularPointer<HTMLDivElement>();

  const activePrayer = activeState.activePrayer;
  const nextPrayer = countdown.nextPrayer;

  const hijriDisplay =
    institutionalDate?.hijri?.[language] ||
    timetable.hijri[language] ||
    (urdu ? "تاریخِ ہجری" : "Hijri Date");
  const gregorianDisplay =
    institutionalDate?.gregorian?.[language] || timetable.gregorian[language] || "";

  return (
    <div
      ref={widgetRef}
      {...specularHandlers}
      className="liquid-glass-dark liquid-specular-track relative overflow-hidden rounded-2xl border border-white/24 bg-gradient-to-br from-[#123B66]/90 via-[#0A192F]/94 to-[#081B33]/96 text-white"
      dir={urdu ? "rtl" : "ltr"}
    >
      {/* Decorative Blue Glass Header Bar */}
      <div className="relative z-10 border-b border-white/15 px-4 py-3 sm:px-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#2878D0]/25 text-[#DCEBFA]">
              <Clock className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div
                className={`flex items-center gap-1.5 text-[#93C5FD] ${
                  urdu ? "urdu-label font-semibold" : "text-[11px] font-bold uppercase tracking-wider"
                }`}
              >
                <MapPin className="h-3 w-3 shrink-0" />
                <span>{urdu ? "اوقاتِ نماز · کراچی" : "Prayer Times · Karachi"}</span>
              </div>
              <p className={`truncate text-white/85 ${urdu ? "urdu-label" : "font-sans text-xs text-white/82"}`}>
                {hijriDisplay}
                {gregorianDisplay ? ` · ${gregorianDisplay}` : ""}
              </p>
            </div>
          </div>

          {compact && (
            <motion.button
              type="button"
              whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
              transition={APPLE_SPRING_TACTILE}
              onClick={() => setExpanded(!expanded)}
              className="apple-press-btn shrink-0 rounded-lg p-1.5 text-white/65 transition hover:bg-white/10 hover:text-white"
              aria-label="Toggle prayer details"
            >
              <motion.span
                animate={{ rotate: expanded ? 180 : 0 }}
                transition={prefersReducedMotion ? { duration: 0.01 } : APPLE_SPRING_TACTILE}
                className="inline-flex"
              >
                <ChevronDown className="h-4 w-4" />
              </motion.span>
            </motion.button>
          )}
        </div>

        {/* Compact Active Prayer Status + Next Prayer Countdown */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-white/10 pt-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-300 motion-reduce:transition-none ${
                mounted && activePrayer ? "bg-[#93C5FD]" : "bg-[#93C5FD]/45"
              }`}
              aria-hidden="true"
            />
            <span
              className={`truncate ${
                urdu ? "urdu-label text-[#DCEBFA]/90" : "font-sans text-[11px] font-medium text-[#DCEBFA]/90"
              }`}
              suppressHydrationWarning
            >
              {mounted && activePrayer
                ? urdu
                  ? `موجودہ وقت: ${activePrayer.nameUr}`
                  : `Active: ${activePrayer.nameEn}`
                : urdu
                  ? "کراچی · فقہِ حنفی"
                  : "Karachi · Hanafi"}
            </span>
          </div>

          {nextPrayer && (
            <div
              className={`flex items-center gap-1.5 ${
                urdu ? "urdu-label text-white/85" : "font-sans text-[11px] text-white/85"
              }`}
              suppressHydrationWarning
            >
              <span className="text-white/70">
                {urdu ? "اگلی نماز:" : "Next:"}
              </span>
              <span className="font-semibold text-white">
                {urdu ? nextPrayer.nameUr : nextPrayer.nameEn}
              </span>
              <span className="text-white/65">{urdu ? "·" : "in"}</span>
              <span
                className="font-mono text-[11px] font-bold tracking-tight tabular-nums text-[#93C5FD] transition-opacity duration-200 motion-reduce:transition-none"
                dir="ltr"
                suppressHydrationWarning
              >
                {mounted ? countdown.formattedHHMMSS : "--:--:--"}
              </span>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={prefersReducedMotion ? { duration: 0.01 } : APPLE_SPRING_GENTLE}
            className="relative z-10 overflow-hidden"
          >
            {/* 6-Column Prayer Grid (3x2 on mobile, 6 columns on desktop) */}
            <div className="grid grid-cols-3 sm:grid-cols-6 divide-x divide-y sm:divide-y-0 divide-white/12 border-b border-white/12 text-center rtl:divide-x-reverse">
              {timetable.slots.map((slot) => {
                const Icon = SLOT_ICONS[slot.id];
                const isActive = mounted && activePrayer?.id === slot.id;
                return (
                  <div
                    key={slot.id}
                    data-prayer-id={slot.id}
                    data-active={isActive ? "true" : "false"}
                    className={`min-w-0 px-1.5 py-2.5 sm:px-1.5 sm:py-3 transition-colors duration-300 motion-reduce:transition-none ${
                      isActive
                        ? "bg-[#2878D0]/28 text-[#DCEBFA] shadow-[inset_0_1px_0_rgba(147,197,253,0.3)]"
                        : "hover:bg-white/[0.08]"
                    }`}
                  >
                    <Icon
                      className={`mx-auto h-3.5 w-3.5 transition-opacity duration-300 motion-reduce:transition-none ${
                        isActive ? "text-[#DCEBFA] opacity-100" : "opacity-85"
                      }`}
                    />
                    <p
                      className={`mt-1 font-semibold leading-tight text-white/95 ${
                        urdu ? "urdu-label" : "font-sans text-[10.5px]"
                      }`}
                    >
                      {urdu ? slot.nameUr : slot.nameEn}
                    </p>
                    <p
                      className="mt-0.5 font-mono text-[14px] font-bold tracking-tight tabular-nums text-[#93C5FD]"
                      dir="ltr"
                      suppressHydrationWarning
                    >
                      {slot.startTime12}
                    </p>
                    {slot.iqamahTime12 ? (
                      <p className="mt-1 flex flex-col items-center leading-none">
                        <span
                          className={
                            urdu
                              ? "text-[9.5px] leading-tight text-[#93C5FD]/65"
                              : "font-sans text-[8.5px] font-medium uppercase tracking-wider text-[#93C5FD]/65"
                          }
                        >
                          {urdu ? "جماعت" : "Iqamah"}
                        </span>
                        <span
                          className="mt-0.5 font-mono text-[14px] font-bold tabular-nums text-[#93C5FD]/75"
                          dir="ltr"
                          suppressHydrationWarning
                        >
                          {slot.iqamahTime12}
                        </span>
                      </p>
                    ) : (
                      <p className="mt-1 flex flex-col items-center leading-none text-[#93C5FD]/40" aria-hidden="true">
                        <span className={urdu ? "text-[9.5px] leading-tight opacity-0" : "font-sans text-[8.5px] opacity-0"}>
                          —
                        </span>
                        <span className="mt-0.5 font-mono text-[10px] leading-none">—</span>
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Daily Wisdom / Hadith */}
            <div className="bg-[#081B33]/65 p-3.5 sm:p-4">
              <div
                className={`flex items-center gap-1.5 text-[#93C5FD] ${
                  urdu ? "urdu-label font-semibold" : "text-[10px] font-bold uppercase tracking-wider"
                }`}
              >
                <BookOpen className="h-3.5 w-3.5 shrink-0" />
                <span>{urdu ? "فرمانِ نبوی ﷺ" : "Daily Wisdom"}</span>
              </div>
              <p lang="ar" dir="rtl" className="arabic-quote mt-1.5 text-white">
                {DAILY_HADITH.ar}
              </p>
              <p className={`mt-1 text-white/90 ${urdu ? "urdu-body" : "font-sans text-sm leading-relaxed"}`}>
                {urdu ? DAILY_HADITH.ur : DAILY_HADITH.en}
              </p>
              <p lang="ar" dir="rtl" className="arabic-ref mt-1.5 text-start text-white/75">
                {DAILY_HADITH.ref}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
