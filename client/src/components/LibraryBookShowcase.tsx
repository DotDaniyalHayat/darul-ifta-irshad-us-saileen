import { useMemo, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Eye, Info, X } from "lucide-react";
import { Link } from "wouter";
import { FATAWA, type FatwaCategory } from "@/data/fatawa";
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
  const [activeVolumeIdx, setActiveVolumeIdx] = useState(0);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [showCountInfo, setShowCountInfo] = useState(false);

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

  const bookRef = useRef<HTMLDivElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!bookRef.current) return;
    const rect = bookRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    setRotateX(((y - centerY) / centerY) * -12);
    setRotateY(((x - centerX) / centerX) * 12);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#081B33] via-[#123B66] to-[#0A192F] text-white px-5 py-20 sm:px-8 lg:py-28" id="library">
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
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#93C5FD]">
              <span className="h-px w-8 bg-[#60A5FA]" />
              <span>{urdu ? "دارالکتب و علمی ذخیرہ" : "Digital Fatwa Compendium"}</span>
            </div>
            <h2 className={`mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold ${
              urdu ? "font-urdu leading-tight text-white" : "font-display text-white"
            }`}>
              {urdu ? "مرتب مجموعہ فتاویٰ ارشاد السائلین" : "The Categorized Fatwa Registry"}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm leading-relaxed text-white/80">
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
                className="inline-flex items-center gap-1 rounded-lg border border-white/24 bg-white/[0.12] px-2.5 py-0.5 text-[11px] font-semibold text-[#DCEBFA] backdrop-blur-md transition hover:border-[#93C5FD]"
              >
                <Info className="h-3.5 w-3.5" />
                <span>{urdu ? "گنتی کی وضاحت" : "How counts add up"}</span>
              </button>
            </div>
            {showCountInfo && (
              <p className="mt-2 max-w-xl rounded-xl border border-white/24 bg-white/[0.12] px-3.5 py-2 font-sans text-xs text-[#DCEBFA] backdrop-blur-md">
                {urdu
                  ? `حصہ اول (عبادات، نکاح و طلاق، عقائد): ${divisionTotals[0]} فتاویٰ · حصہ دوم (معاملات و وراثت): ${divisionTotals[1]} فتاویٰ · کل تصدیق شدہ فہرست: ${FATAWA.length}`
                  : `Division 1 (Worship, Marriage & Divorce, Beliefs): ${divisionTotals[0]} · Division 2 (Transactions, Inheritance): ${divisionTotals[1]} · Complete Archive: ${FATAWA.length}`}
              </p>
            )}
          </div>

          <div className="flex gap-2">
            {COLLECTION_VOLUMES.map((vol, idx) => (
              <button
                key={vol.volume}
                type="button"
                onClick={() => setActiveVolumeIdx(idx)}
                className={`rounded-xl px-4 py-2.5 font-sans text-xs font-bold uppercase tracking-wider transition ${
                  activeVolumeIdx === idx
                    ? "bg-[#2878D0] text-white shadow-md border border-[#93C5FD]/40"
                    : "border border-white/24 bg-white/[0.12] text-white backdrop-blur-md hover:bg-white/[0.2]"
                }`}
              >
                {urdu ? `حصہ ${vol.volume} (${divisionTotals[idx]})` : `Division ${vol.volume} (${divisionTotals[idx]})`}
              </button>
            ))}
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
              <div
                style={{
                  transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
                  transformStyle: "preserve-3d",
                  transition: "transform 0.15s ease-out",
                }}
                className="relative h-[420px] w-[280px] sm:h-[460px] sm:w-[310px] rounded-r-2xl rounded-l-md bg-gradient-to-r from-[#061326] via-[#0E2F56] to-[#123B66] p-6 shadow-[0_28px_64px_rgba(2,12,28,0.58)] border-r-2 border-y-2 border-[#93C5FD]/45"
              >
                <div className="absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-[#040D1A] to-transparent border-r border-[#93C5FD]/25" />

                <div className="h-full w-full rounded-lg border border-[#93C5FD]/35 p-4 flex flex-col justify-between text-center">
                  <div className="space-y-1">
                    <p className="font-urdu text-xs text-[#DCEBFA]">
                      دارالافتاء ارشاد السائلین کراچی
                    </p>
                    <p className="font-arabic-display text-sm tracking-widest text-[#93C5FD]">
                      مجموعہ فتاویٰ
                    </p>
                  </div>

                  <div>
                    <h3 className="font-urdu text-3xl font-bold leading-relaxed text-white drop-shadow-md">
                      ارشاد السائلین
                    </h3>
                    <p className="mt-1 font-sans text-xs uppercase tracking-widest text-[#93C5FD]">
                      {urdu ? `حصہ ${activeVol.volume}` : `Division ${activeVol.volume}`}
                    </p>
                    <div className="mx-auto my-3 h-px w-20 bg-gradient-to-r from-transparent via-[#60A5FA] to-transparent" />
                    <p className="font-sans text-xs text-white/84">
                      {urdu ? activeVol.subtitleUr : activeVol.subtitleEn}
                    </p>
                  </div>

                  <div className="space-y-1 text-[11px] text-white/75">
                    <p><AnimatedNumber value={activeVolumeTotal} /> {urdu ? "پی ڈی ایف فتاویٰ" : "PDF Rulings"}</p>
                    <p className="font-mono text-[10px] text-[#93C5FD]">Karachi Digital Registry</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6" dir={urdu ? "rtl" : "ltr"}>
            <div>
              <span className="font-mono text-xs font-bold text-[#93C5FD]">
                {urdu ? `حصہ ${activeVol.volume} کے ابواب` : `Division ${activeVol.volume} Subject Chapters`}
              </span>
              <h3 className={`mt-2 text-2xl sm:text-3xl font-bold text-white ${
                urdu ? "font-urdu" : "font-display"
              }`}>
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
                    className="flex items-center justify-between gap-2.5 rounded-xl border border-white/24 bg-white/[0.12] p-3.5 text-xs text-white/95 backdrop-blur-md transition hover:border-[#93C5FD] hover:bg-white/[0.18]"
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#2878D0]/35 font-mono text-[10px] font-bold text-[#DCEBFA]">
                        {idx + 1}
                      </span>
                      <span className={urdu ? "font-urdu text-sm" : "font-semibold"}>{urdu ? cat.ur : cat.en}</span>
                    </span>
                    <span className="font-mono text-[11px] text-[#93C5FD]">{count}</span>
                  </Link>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4">
              <button
                type="button"
                onClick={() => setIsPreviewModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-[#93C5FD]/40 bg-[#2878D0] px-6 py-3 font-sans text-xs font-bold uppercase tracking-wider text-white shadow-lg transition hover:bg-[#1E66B8]"
              >
                <Eye className="h-4 w-4" />
                <span>{urdu ? "ابواب کی تفصیل دیکھیں" : "View Registry Breakdown"}</span>
              </button>

              <Link
                href={activeVol.primaryHref}
                className="inline-flex items-center gap-2 rounded-xl border border-white/24 bg-white/[0.12] px-6 py-3 font-sans text-xs font-bold uppercase tracking-wider text-white backdrop-blur-md transition hover:bg-white/[0.2]"
              >
                <span>{urdu ? "متعلقہ فتاویٰ کھولیں" : "Open Division Fatawa"}</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isPreviewModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-12">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsPreviewModalOpen(false)}
              className="fixed inset-0 bg-[#061224]/78 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/24 bg-[#0A192F]/94 p-6 sm:p-8 text-white shadow-2xl backdrop-blur-2xl"
              dir={urdu ? "rtl" : "ltr"}
            >
              <div className="flex items-center justify-between border-b border-white/15 pb-4">
                <div>
                  <h3 className={urdu ? "font-urdu text-2xl font-bold text-[#DCEBFA]" : "font-display text-2xl font-bold text-[#DCEBFA]"}>
                    {urdu ? activeVol.titleUr : activeVol.titleEn}
                  </h3>
                  <p className="text-xs text-white/70">
                    {activeVolumeTotal} {urdu ? "مستند پی ڈی ایف فتاویٰ" : "Authenticated PDF Rulings"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPreviewModalOpen(false)}
                  className="rounded-xl border border-white/20 p-2 text-white/80 hover:bg-white/12"
                  aria-label="Close modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-6 space-y-4 text-sm text-white/88">
                <p className={urdu ? "font-urdu text-base leading-relaxed text-white" : "leading-relaxed text-white/88"}>
                  {urdu ? activeVol.subtitleUr : activeVol.subtitleEn}
                </p>

                <div className="rounded-xl border border-white/15 bg-white/[0.06] p-4 space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#93C5FD]">
                    {urdu ? "موجودہ ابواب" : "Included Categories"}
                  </p>
                  {activeVol.categories.map((cat) => (
                    <div key={cat.key} className="flex items-center justify-between border-b border-white/12 pb-2 last:border-b-0 last:pb-0 text-xs">
                      <span>{urdu ? cat.ur : cat.en}</span>
                      <Link
                        href={`/fatawa?category=${encodeURIComponent(cat.key)}`}
                        onClick={() => setIsPreviewModalOpen(false)}
                        className="font-mono font-bold text-[#93C5FD] hover:underline"
                      >
                        {countsByCategory.get(cat.key) ?? 0} {urdu ? "فتاویٰ" : "fatawa"} →
                      </Link>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex justify-end border-t border-white/15 pt-4">
                <Link
                  href="/fatawa"
                  onClick={() => setIsPreviewModalOpen(false)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2878D0] px-5 py-2.5 font-sans text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#1E66B8]"
                >
                  <span>{urdu ? "مکمل فہرستِ فتاویٰ کھولیں" : "Open Full Fatwa Library"}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
