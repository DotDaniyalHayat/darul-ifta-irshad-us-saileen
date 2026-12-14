import { useEffect, useMemo, useState, type MouseEvent as ReactMouseEvent } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { ArrowUpRight, Eye, Info, X } from "lucide-react";
import { Link } from "wouter";
import { FATAWA, type FatwaCategory } from "@/data/fatawa";
import {
  APPLE_SPRING_TACTILE,
  AppleSheetModal,
  useSpecularPointer,
} from "@/lib/appleMotion";
import { AnimatedNumber } from "./AnimatedNumber";
import { useLanguage } from "./SiteShell";

interface CollectionVolume {
  volume: number;
  titleUr: string;
  titleEn: string;
  subtitleUr: string;
  subtitleEn: string;
  categories: Array<{ key: FatwaCategory; ur: string; en: string }>;
  primaryHref: string;
}

const COLLECTION_VOLUMES: CollectionVolume[] = [
  {
    volume: 1,
    titleUr: "ارشاد السائلین · عبادات، عقائد و خاندانی مسائل",
    titleEn: "Archive Volume I · Worship, Faith & Family Affairs",
    subtitleUr: "نماز، روزہ، زکوٰۃ، حج، عقائد و اخلاق اور نکاح و طلاق کے تصدیق شدہ پی ڈی ایف فتاویٰ۔",
    subtitleEn: "Verified PDF rulings covering Salah, fasting, Zakat, Hajj, Islamic conduct, and family jurisprudence.",
    categories: [
      { key: "Worship", ur: "عبادات (نماز، روزہ، زکوٰۃ، حج)", en: "Worship (Salah, Fasting, Zakat, Hajj)" },
      { key: "Marriage & Divorce", ur: "نکاح، طلاق اور خاندانی مسائل", en: "Marriage, Divorce & Family Affairs" },
      { key: "Belief & Conduct", ur: "عقائد، اخلاق اور معاشرت", en: "Beliefs, Conduct & Social Etiquette" },
    ],
    primaryHref: "/fatawa?category=Worship",
  },
  {
    volume: 2,
    titleUr: "ارشاد السائلین · معاملات، تجارت و وراثت",
    titleEn: "Archive Volume II · Transactions, Trade & Inheritance",
    subtitleUr: "مالی معاملات، تجارت، شرعی شرکت اور ترکہ و وصیت کی تقسیم سے متعلق مستند پی ڈی ایف فتاویٰ۔",
    subtitleEn: "Verified PDF rulings covering commercial contracts, contemporary finance, estates, and inheritance shares.",
    categories: [
      { key: "Transactions", ur: "معاملات، تجارت اور مالی احکام", en: "Transactions, Business & Finance" },
      { key: "Inheritance & Wills", ur: "وراثت، ترکہ اور وصیت", en: "Inheritance, Estates & Wills" },
    ],
    primaryHref: "/fatawa?category=Transactions",
  },
];

export function LibraryBookShowcase() {
  const { language } = useLanguage();
  const urdu = language === "ur";
  const prefersReducedMotion = useReducedMotion();
  const [activeVolumeIdx, setActiveVolumeIdx] = useState(0);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [showCountInfo, setShowCountInfo] = useState(false);
  const [canTilt, setCanTilt] = useState(false);

  const { ref: bookRef, handlers: bookSpecular } = useSpecularPointer<HTMLDivElement>();
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 250, damping: 24, mass: 0.8 });
  const rotateY = useSpring(rawRotateY, { stiffness: 250, damping: 24, mass: 0.8 });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    setCanTilt(finePointer && !prefersReducedMotion);
  }, [prefersReducedMotion]);

  const countsByCategory = useMemo(() => {
    const map = new Map<FatwaCategory, number>();
    for (const item of FATAWA) {
      map.set(item.category, (map.get(item.category) ?? 0) + 1);
    }
    return map;
  }, []);

  const divisionTotals = useMemo(
    () =>
      COLLECTION_VOLUMES.map((vol) =>
        vol.categories.reduce((sum, cat) => sum + (countsByCategory.get(cat.key) ?? 0), 0),
      ),
    [countsByCategory],
  );

  const activeVol = COLLECTION_VOLUMES[activeVolumeIdx];
  const activeVolumeTotal = divisionTotals[activeVolumeIdx] ?? 0;

  const handleMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    bookSpecular.onMouseMove?.(e);
    if (!canTilt || !bookRef.current) return;
    const rect = bookRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    rawRotateX.set(((y - centerY) / centerY) * -9);
    rawRotateY.set(((x - centerX) / centerX) * 9);
  };

  const handleMouseLeave = () => {
    bookSpecular.onMouseLeave?.();
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  return (
    <section
      className="relative overflow-hidden bg-gradient-to-br from-[#081B33] via-[#123B66] to-[#0A192F] text-white px-5 py-20 sm:px-8 lg:py-28"
      id="library"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage: "url('/manus-storage/darul-ifta-geometric-pattern_a1249f4a.jpg')",
          backgroundSize: "360px",
        }}
      />

      <div className="relative mx-auto max-w-[1360px]">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div
              className={`flex items-center gap-2 font-bold text-[#93C5FD] ${
                urdu ? "urdu-label" : "text-xs uppercase tracking-[0.2em]"
              }`}
            >
              <span className="h-px w-8 bg-[#60A5FA]" />
              <span>{urdu ? "دارالکتب و علمی ذخیرہ" : "Digital Fatwa Compendium"}</span>
            </div>
            <h2
              className={`mt-3 font-bold text-white ${
                urdu ? "urdu-h2" : "font-display text-3xl sm:text-4xl lg:text-5xl"
              }`}
            >
              {urdu ? "مرتب مجموعہ فتاویٰ ارشاد السائلین" : "The Categorized Fatwa Registry"}
            </h2>
            <div
              className={`mt-2 flex flex-wrap items-center gap-2.5 text-white/80 ${
                urdu ? "urdu-body" : "text-sm leading-relaxed"
              }`}
            >
              <p className="max-w-xl">
                {urdu
                  ? `دارالافتاء ارشاد السائلین کراچی کے ${FATAWA.length} تصدیق شدہ پی ڈی ایف فتاویٰ دو موضوعاتی حصوں (${divisionTotals[0]} + ${divisionTotals[1]} = ${FATAWA.length}) میں مرتب ہیں۔`
                  : `Browse all ${FATAWA.length} published PDF rulings of Darul Ifta Irshad-us-Saileen Karachi organized across two thematic divisions (${divisionTotals[0]} + ${divisionTotals[1]} = ${FATAWA.length}).`}
              </p>
              <button
                type="button"
                onClick={() => setShowCountInfo((prev) => !prev)}
                aria-expanded={showCountInfo}
                aria-label={urdu ? "تقسیمِ فتاویٰ کی وضاحت" : "Explain fatwa count breakdown"}
                className={`apple-press-btn inline-flex items-center gap-1.5 rounded-lg border border-white/24 bg-white/[0.12] px-3 py-1 font-semibold text-[#DCEBFA] backdrop-blur-md transition hover:border-[#93C5FD] ${
                  urdu ? "urdu-label" : "text-[11px]"
                }`}
              >
                <Info className="h-3.5 w-3.5 shrink-0" />
                <span>{urdu ? "گنتی کی وضاحت" : "How counts add up"}</span>
              </button>
            </div>
            {showCountInfo && (
              <p
                className={`mt-3 max-w-xl rounded-xl border border-white/24 bg-white/[0.12] px-4 py-2.5 text-[#DCEBFA] backdrop-blur-md ${
                  urdu ? "urdu-label" : "font-sans text-xs"
                }`}
              >
                {urdu
                  ? `حصہ اول (عبادات، نکاح و طلاق، عقائد): ${divisionTotals[0]} فتاویٰ · حصہ دوم (معاملات و وراثت): ${divisionTotals[1]} فتاویٰ · کل تصدیق شدہ فہرست: ${FATAWA.length}`
                  : `Division 1 (Worship, Marriage & Divorce, Beliefs): ${divisionTotals[0]} · Division 2 (Transactions, Inheritance): ${divisionTotals[1]} · Complete Archive: ${FATAWA.length}`}
              </p>
            )}
          </div>

          <div className="liquid-glass-dark relative inline-flex flex-wrap gap-1 rounded-xl border border-white/22 p-1">
            {COLLECTION_VOLUMES.map((vol, idx) => {
              const isActive = activeVolumeIdx === idx;
              return (
                <button
                  key={vol.volume}
                  type="button"
                  onClick={() => setActiveVolumeIdx(idx)}
                  className={`apple-press-btn relative rounded-lg px-4 py-2 font-bold transition-colors ${
                    urdu ? "urdu-btn" : "font-sans text-xs uppercase tracking-wider"
                  } ${
                    isActive ? "text-white" : "text-white/75 hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="library-division-pill"
                      transition={prefersReducedMotion ? { duration: 0.01 } : APPLE_SPRING_TACTILE}
                      className="absolute inset-0 rounded-lg border border-[#93C5FD]/40 bg-[#2878D0] shadow-md"
                    />
                  )}
                  <span className="relative z-10">
                    {urdu ? `حصہ ${vol.volume} (${divisionTotals[idx]})` : `Division ${vol.volume} (${divisionTotals[idx]})`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-14 grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div className="flex justify-center">
            <div
              ref={bookRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              style={{ perspective: "1200px" }}
              className="group cursor-pointer"
            >
              <motion.div
                style={
                  canTilt
                    ? {
                        rotateX,
                        rotateY,
                        transformStyle: "preserve-3d",
                      }
                    : undefined
                }
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                transition={APPLE_SPRING_TACTILE}
                className="liquid-specular-track relative min-h-[430px] w-[285px] sm:min-h-[470px] sm:w-[320px] rounded-r-2xl rounded-l-md bg-gradient-to-r from-[#061326] via-[#0E2F56] to-[#123B66] p-6 shadow-[0_28px_64px_rgba(2,12,28,0.58)] border-r-2 border-y-2 border-[#93C5FD]/45 flex"
              >
                <div className="absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-[#040D1A] to-transparent border-r border-[#93C5FD]/25" />

                <div className="relative z-10 w-full rounded-lg border border-[#93C5FD]/35 p-4 flex flex-col justify-between gap-4 text-center">
                  <div className="space-y-1">
                    <p lang="ur" dir="rtl" className="urdu-label text-center text-[#DCEBFA]">
                      دارالافتاء ارشاد السائلین کراچی
                    </p>
                    <p lang="ar" dir="rtl" className="font-arabic-display text-base text-[#93C5FD]">
                      مجموعہ فتاویٰ
                    </p>
                  </div>

                  <div>
                    <h3 lang="ur" dir="rtl" className="urdu-h2 text-center font-bold text-white drop-shadow-md">
                      ارشاد السائلین
                    </h3>
                    <p className={`mt-1 text-[#93C5FD] ${urdu ? "urdu-label text-center" : "font-sans text-xs uppercase tracking-widest"}`}>
                      {urdu ? `حصہ ${activeVol.volume}` : `Division ${activeVol.volume}`}
                    </p>
                    <div className="mx-auto my-3 h-px w-20 bg-gradient-to-r from-transparent via-[#60A5FA] to-transparent" />
                    <p className={`text-white/84 ${urdu ? "urdu-label text-center" : "font-sans text-xs"}`}>
                      {urdu ? activeVol.subtitleUr : activeVol.subtitleEn}
                    </p>
                  </div>

                  <div className={`space-y-1 text-white/75 ${urdu ? "urdu-label text-center" : "text-[11px]"}`}>
                    <p>
                      <AnimatedNumber value={activeVolumeTotal} /> {urdu ? "پی ڈی ایف فتاویٰ" : "PDF Rulings"}
                    </p>
                    <p className="ltr-isolate font-mono text-[10px] text-[#93C5FD]">Karachi Digital Registry</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          <div className="space-y-6" dir={urdu ? "rtl" : "ltr"}>
            <div>
              <span className={`font-bold text-[#93C5FD] ${urdu ? "urdu-label" : "font-mono text-xs"}`}>
                {urdu ? `حصہ ${activeVol.volume} کے ابواب` : `Division ${activeVol.volume} Subject Chapters`}
              </span>
              <h3
                className={`mt-2 font-bold text-white ${
                  urdu ? "urdu-h2" : "font-display text-2xl sm:text-3xl"
                }`}
              >
                {urdu ? activeVol.titleUr : activeVol.titleEn}
              </h3>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {activeVol.categories.map((cat, idx) => {
                const count = countsByCategory.get(cat.key) ?? 0;
                return (
                  <Link
                    key={cat.key}
                    href={`/fatawa?category=${encodeURIComponent(cat.key)}`}
                    className="liquid-glass-dark apple-press-btn flex items-center justify-between gap-2.5 rounded-xl border border-white/24 p-3.5 text-white/95 transition hover:border-[#93C5FD] hover:bg-white/[0.18]"
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="ltr-isolate flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#2878D0]/35 font-mono text-xs font-bold text-[#DCEBFA]">
                        {idx + 1}
                      </span>
                      <span className={urdu ? "urdu-nav font-semibold" : "text-xs font-semibold"}>{urdu ? cat.ur : cat.en}</span>
                    </span>
                    <span className="ltr-isolate font-mono text-xs text-[#93C5FD]">{count}</span>
                  </Link>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4">
              <motion.button
                type="button"
                whileHover={prefersReducedMotion ? undefined : { y: -1.5 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.968 }}
                transition={APPLE_SPRING_TACTILE}
                onClick={() => setIsPreviewModalOpen(true)}
                className={`apple-press-btn inline-flex items-center gap-2 rounded-xl border border-[#93C5FD]/40 bg-[#2878D0] px-6 py-3 font-bold text-white shadow-lg transition hover:bg-[#1E66B8] ${
                  urdu ? "urdu-btn" : "font-sans text-xs uppercase tracking-wider"
                }`}
              >
                <Eye className="h-4 w-4 shrink-0" />
                <span>{urdu ? "ابواب کی تفصیل دیکھیں" : "View Registry Breakdown"}</span>
              </motion.button>

              <Link
                href={activeVol.primaryHref}
                className={`liquid-glass-dark apple-press-btn inline-flex items-center gap-2 rounded-xl border border-white/24 px-6 py-3 font-bold text-white transition hover:bg-white/[0.2] ${
                  urdu ? "urdu-btn" : "font-sans text-xs uppercase tracking-wider"
                }`}
              >
                <span>{urdu ? "متعلقہ فتاویٰ کھولیں" : "Open Division Fatawa"}</span>
                <ArrowUpRight className={`h-4 w-4 shrink-0 ${urdu ? "-scale-x-100" : ""}`} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <AppleSheetModal
        isOpen={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
        maxWidthClass="max-w-2xl"
        dir={urdu ? "rtl" : "ltr"}
        ariaLabel={urdu ? activeVol.titleUr : activeVol.titleEn}
      >
        <div className="liquid-glass-dark relative max-h-[85vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-white/24 bg-[#0A192F]/94 p-6 sm:p-8 text-white">
          <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-4">
            <div>
              <h3 className={urdu ? "urdu-h3 font-bold text-[#DCEBFA]" : "font-display text-2xl font-bold text-[#DCEBFA]"}>
                {urdu ? activeVol.titleUr : activeVol.titleEn}
              </h3>
              <p className={urdu ? "urdu-label text-white/75" : "text-xs text-white/70"}>
                {activeVolumeTotal} {urdu ? "مستند پی ڈی ایف فتاویٰ" : "Authenticated PDF Rulings"}
              </p>
            </div>
            <motion.button
              type="button"
              whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
              transition={APPLE_SPRING_TACTILE}
              onClick={() => setIsPreviewModalOpen(false)}
              className="apple-press-btn shrink-0 rounded-xl border border-white/20 p-2 text-white/80 hover:bg-white/12"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </motion.button>
          </div>

          <div className="mt-6 space-y-4 text-white/88">
            <p className={urdu ? "urdu-body text-white" : "text-sm leading-relaxed text-white/88"}>
              {urdu ? activeVol.subtitleUr : activeVol.subtitleEn}
            </p>

            <div className="rounded-xl border border-white/15 bg-white/[0.06] p-4 space-y-2.5">
              <p className={`font-bold text-[#93C5FD] ${urdu ? "urdu-label" : "text-xs uppercase tracking-wider"}`}>
                {urdu ? "موجودہ ابواب" : "Included Categories"}
              </p>
              {activeVol.categories.map((cat) => (
                <div
                  key={cat.key}
                  className={`flex items-center justify-between gap-3 border-b border-white/12 pb-2 last:border-b-0 last:pb-0 ${
                    urdu ? "urdu-label" : "text-xs"
                  }`}
                >
                  <span>{urdu ? cat.ur : cat.en}</span>
                  <Link
                    href={`/fatawa?category=${encodeURIComponent(cat.key)}`}
                    onClick={() => setIsPreviewModalOpen(false)}
                    className="shrink-0 font-bold text-[#93C5FD] hover:underline"
                  >
                    {countsByCategory.get(cat.key) ?? 0} {urdu ? "فتاویٰ" : "fatawa"} {urdu ? "←" : "→"}
                  </Link>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex justify-end border-t border-white/15 pt-4">
            <Link
              href="/fatawa"
              onClick={() => setIsPreviewModalOpen(false)}
              className={`apple-press-btn inline-flex items-center gap-2 rounded-xl bg-[#2878D0] px-5 py-2.5 font-bold text-white transition hover:bg-[#1E66B8] ${
                urdu ? "urdu-btn" : "font-sans text-xs uppercase tracking-wider"
              }`}
            >
              <span>{urdu ? "مکمل فہرستِ فتاویٰ کھولیں" : "Open Full Fatwa Library"}</span>
              <ArrowUpRight className={`h-4 w-4 shrink-0 ${urdu ? "-scale-x-100" : ""}`} />
            </Link>
          </div>
        </div>
      </AppleSheetModal>
    </section>
  );
}
