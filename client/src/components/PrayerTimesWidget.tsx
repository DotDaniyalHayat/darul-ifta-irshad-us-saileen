import { useMemo, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Clock, Moon, Sun, Sunrise, Sunset, BookOpen, ChevronDown, MapPin } from "lucide-react";
import {
  APPLE_SPRING_GENTLE,
  APPLE_SPRING_TACTILE,
  useSpecularPointer,
} from "@/lib/appleMotion";
import { useLanguage } from "./SiteShell";
import { useInstitutionalDate } from "@/data/institutionalDateApi";

type PrayerId = "fajr" | "sunrise" | "dhuhr" | "asr" | "maghrib" | "isha";

const PRAYERS: Array<{ id: PrayerId; nameUr: string; nameEn: string; time: string; icon: typeof Sunrise }> = [
  { id: "fajr", nameUr: "فجر", nameEn: "Fajr", time: "05:12", icon: Sunrise },
  { id: "sunrise", nameUr: "طلوعِ آفتاب", nameEn: "Sunrise", time: "06:28", icon: Sun },
  { id: "dhuhr", nameUr: "ظہر", nameEn: "Dhuhr", time: "12:28", icon: Sun },
  { id: "asr", nameUr: "عصر", nameEn: "Asr (Hanafi)", time: "16:42", icon: Sunset },
  { id: "maghrib", nameUr: "مغرب", nameEn: "Maghrib", time: "18:05", icon: Moon },
  { id: "isha", nameUr: "عشاء", nameEn: "Isha", time: "19:24", icon: Moon },
];

const DAILY_HADITH = {
  ar: "مَنْ يُرِدِ اللَّهُ بِهِ خَيْرًا يُفَقِّهْهُ فِي الدِّينِ",
  ur: "جس کے ساتھ اللہ تعالیٰ بھلائی کا ارادہ فرماتے ہیں، اسے دین کی گہری سمجھ عطا فرما دیتے ہیں۔",
  en: "Whomever Allah desires good for, He grants him deep comprehension of the Religion.",
  ref: "صحیح بخاری: 71، صحیح مسلم: 1037",
};

export function PrayerTimesWidget({ compact = false }: { compact?: boolean }) {
  const { language } = useLanguage();
  const urdu = language === "ur";
  const { status } = useInstitutionalDate();
  const [expanded, setExpanded] = useState(!compact);
  const prefersReducedMotion = useReducedMotion();
  const { ref: widgetRef, handlers: specularHandlers } = useSpecularPointer<HTMLDivElement>();

  // Dynamic Karachi prayer times from institutional API when available
  const prayerList = useMemo(() => {
    return PRAYERS.map((p) => {
      const liveTime = status?.timings?.[p.id];
      if (liveTime) {
        return { ...p, time: liveTime };
      }
      if (p.id === "maghrib" && status?.maghrib?.time) {
        return { ...p, time: status.maghrib.time };
      }
      return p;
    });
  }, [status]);

  return (
    <div
      ref={widgetRef}
      {...specularHandlers}
      className="liquid-glass-dark liquid-specular-track relative overflow-hidden rounded-2xl border border-white/24 bg-gradient-to-br from-[#123B66]/90 via-[#0A192F]/94 to-[#081B33]/96 text-white"
      dir={urdu ? "rtl" : "ltr"}
    >
      {/* Decorative Blue Glass Header Bar */}
      <div className="relative z-10 flex items-center justify-between border-b border-white/15 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#2878D0]/25 text-[#DCEBFA] border border-white/15">
            <Clock className="h-4 w-4" />
          </div>
          <div>
            <div className={`flex items-center gap-1.5 text-[#93C5FD] ${urdu ? "urdu-label font-semibold" : "text-[11px] font-bold uppercase tracking-wider"}`}>
              <MapPin className="h-3 w-3 shrink-0" />
              <span>{urdu ? "اوقاتِ نماز · کراچی" : "Prayer Times · Karachi"}</span>
            </div>
            <p className={`text-white/85 ${urdu ? "urdu-label" : "font-sans text-xs text-white/82"}`}>
              {status?.hijri[language] || (urdu ? "تاریخِ ہجری" : "Hijri Date")}
              {status?.gregorian[language] ? ` · ${status.gregorian[language]}` : ""}
            </p>
          </div>
        </div>

        {compact && (
          <motion.button
            type="button"
            whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
            transition={APPLE_SPRING_TACTILE}
            onClick={() => setExpanded(!expanded)}
            className="apple-press-btn rounded-lg p-1.5 text-white/65 hover:bg-white/10 hover:text-white transition"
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

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={prefersReducedMotion ? { duration: 0.01 } : APPLE_SPRING_GENTLE}
            className="relative z-10 overflow-hidden"
          >
            {/* Prayer Grid */}
            <div className="grid grid-cols-3 sm:grid-cols-6 divide-x divide-white/12 border-b border-white/12 text-center rtl:divide-x-reverse">
              {prayerList.map((p) => {
                const Icon = p.icon;
                const isMaghrib = p.id === "maghrib";
                return (
                  <div
                    key={p.id}
                    className={`p-2.5 sm:p-3 transition-colors duration-200 ${
                      isMaghrib ? "bg-[#2878D0]/28 text-[#DCEBFA]" : "hover:bg-white/[0.08]"
                    }`}
                  >
                    <Icon className="mx-auto h-3.5 w-3.5 opacity-85" />
                    <p className={`mt-1 font-semibold text-white/95 ${urdu ? "urdu-label" : "font-sans text-[11px]"}`}>
                      {urdu ? p.nameUr : p.nameEn}
                    </p>
                    <p className="mt-0.5 font-mono text-xs font-bold tracking-tight text-[#93C5FD]" dir="ltr">
                      {p.time}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Daily Wisdom / Hadith */}
            <div className="bg-[#081B33]/65 p-3.5 sm:p-4">
              <div className={`flex items-center gap-1.5 text-[#93C5FD] ${urdu ? "urdu-label font-semibold" : "text-[10px] font-bold uppercase tracking-wider"}`}>
                <BookOpen className="h-3.5 w-3.5 shrink-0" />
                <span>{urdu ? "فرمانِ نبوی ﷺ" : "Daily Wisdom"}</span>
              </div>
              <p lang="ar" dir="rtl" className="arabic-quote mt-1.5 text-lg sm:text-xl text-white">
                {DAILY_HADITH.ar}
              </p>
              <p className={`mt-1 text-white/90 ${urdu ? "urdu-body" : "font-sans text-sm leading-relaxed"}`}>
                {urdu ? DAILY_HADITH.ur : DAILY_HADITH.en}
              </p>
              <p lang="ar" dir="rtl" className="arabic-ref mt-1.5 text-sm text-white/75 text-right">
                {DAILY_HADITH.ref}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
