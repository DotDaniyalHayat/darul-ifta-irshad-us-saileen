import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BookOpen, FileText, Search, Sparkles, X } from "lucide-react";
import { useLocation } from "wouter";
import { FATAWA, type Fatwa } from "@/data/fatawa";
import { FATWA_CATEGORY_LABELS } from "@/data/fatwaLocalization";
import {
  APPLE_SPRING_GENTLE,
  APPLE_SPRING_TACTILE,
  AppleSheetModal,
  useSpecularPointer,
} from "@/lib/appleMotion";
import { useLanguage } from "./SiteShell";

interface QuickSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const POPULAR_QUERIES = [
  { ur: "زکوٰۃ کا نصاب", en: "Zakat calculation & threshold" },
  { ur: "کرپٹو کرنسی اور ڈیجیٹل ٹریڈنگ", en: "Cryptocurrency & Online Trading" },
  { ur: "حالتِ غصہ میں طلاق", en: "Divorce in state of anger" },
  { ur: "بینک منافع اور سود", en: "Bank profit & interest rulings" },
  { ur: "وضو اور طہارت کے مسائل", en: "Ablution & Purification" },
  { ur: "ملازمت میں رشوت اور تحائف", en: "Gifts & bribery in employment" },
];

export function QuickSearchModal({ isOpen, onClose }: QuickSearchModalProps) {
  const { language } = useLanguage();
  const urdu = language === "ur";
  const [, setLocation] = useLocation();
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const prefersReducedMotion = useReducedMotion();
  const { ref: dialogRef, handlers: specularHandlers } = useSpecularPointer<HTMLDivElement>();

  const filteredResults = useMemo(() => {
    const clean = query.trim().toLowerCase();
    if (!clean && selectedCategory === "all") return FATAWA.slice(0, 6);

    return FATAWA.filter((f) => {
      const matchCat = selectedCategory === "all" || f.category === selectedCategory;
      if (!matchCat) return false;
      if (!clean) return true;

      const titleMatchUr = f.titleUr?.toLowerCase().includes(clean);
      const titleMatchEn = f.titleEn?.toLowerCase().includes(clean);
      const numMatch = f.number?.toLowerCase().includes(clean);
      const topicMatch = f.topics?.some((t) => t.toLowerCase().includes(clean));

      return titleMatchUr || titleMatchEn || numMatch || topicMatch;
    }).slice(0, 10);
  }, [query, selectedCategory]);

  const handleSelect = (fatwa: Fatwa) => {
    onClose();
    setLocation(`/fatawa/${fatwa.slug}`);
  };

  const handleSearchAll = () => {
    onClose();
    setLocation(query.trim() ? `/fatawa?q=${encodeURIComponent(query.trim())}` : "/fatawa");
  };

  const categories = [
    { key: "all", label: urdu ? "تمام فتاویٰ" : "All Categories" },
    { key: "Worship", label: urdu ? "عبادات" : "Worship" },
    { key: "Transactions", label: urdu ? "معاملات" : "Transactions" },
    { key: "Marriage & Divorce", label: urdu ? "نکاح و طلاق" : "Family & Nikah" },
    { key: "Inheritance & Wills", label: urdu ? "وراثت" : "Inheritance" },
    { key: "Belief & Conduct", label: urdu ? "عقائد" : "Belief & Ethics" },
  ];

  return (
    <AppleSheetModal
      isOpen={isOpen}
      onClose={onClose}
      dir={urdu ? "rtl" : "ltr"}
      ariaLabel={urdu ? "فوری تلاش" : "Quick Search"}
      maxWidthClass="max-w-2xl"
    >
      <div
        ref={dialogRef}
        {...specularHandlers}
        className="liquid-glass-strong liquid-specular-track relative overflow-hidden rounded-t-3xl sm:rounded-3xl border border-[#2878D0]/30 dark:border-white/24 dark:bg-[#0A192F]/94 text-[#172B45] dark:text-[#EFF6FD]"
      >
        {/* Input Header */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSearchAll();
          }}
          className="relative z-10 flex items-center gap-3 border-b border-[#2878D0]/18 dark:border-white/12 px-4 py-3.5 sm:px-5"
        >
          <Search className="h-5 w-5 shrink-0 text-[#2878D0] dark:text-[#93C5FD]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={urdu ? "فتویٰ کا عنوان، نمبر یا موضوع تلاش کریں..." : "Search fatwas by topic, title, or ID..."}
            autoFocus
            className={`w-full bg-transparent outline-none placeholder:text-[#6E85A3] dark:placeholder:text-white/45 ${urdu ? "urdu-body py-1" : "font-sans text-base"}`}
          />
          {query && (
            <motion.button
              type="button"
              onClick={() => setQuery("")}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
              className="apple-press-btn rounded-lg p-1.5 text-[#6E85A3] hover:bg-[#DCEBFA]/50 hover:text-[#172B45] dark:hover:bg-white/10 dark:hover:text-white"
              aria-label="Clear input"
            >
              <X className="h-4 w-4" />
            </motion.button>
          )}
          <kbd className="hidden sm:inline-flex items-center gap-1 rounded-md border border-[#2878D0]/28 dark:border-white/20 bg-white/80 dark:bg-white/10 px-2 py-0.5 text-[10px] font-mono font-medium text-[#4A6282] dark:text-white/70">
            ESC
          </kbd>
        </form>

        {/* Segmented Category Filter Controls with Gliding Active Pill */}
        <div className="relative z-10 flex flex-wrap items-center gap-1.5 border-b border-[#2878D0]/15 dark:border-white/12 bg-[#EDF4FB]/80 dark:bg-white/[0.04] px-4 py-2 text-xs">
          {categories.map((cat) => {
            const active = selectedCategory === cat.key;
            return (
              <motion.button
                key={cat.key}
                type="button"
                onClick={() => setSelectedCategory(cat.key)}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                transition={APPLE_SPRING_TACTILE}
                className={`relative rounded-lg px-2.5 py-1.5 transition-colors ${urdu ? "urdu-label font-medium" : "font-medium"} ${
                  active
                    ? "text-white"
                    : "text-[#4A6282] dark:text-white/75 hover:text-[#123B66] dark:hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="quicksearch-cat-pill"
                    transition={prefersReducedMotion ? { duration: 0.01 } : APPLE_SPRING_GENTLE}
                    className="absolute inset-0 rounded-lg bg-[#123B66] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_10px_-2px_rgba(18,59,102,0.3)] dark:bg-[#2878D0]"
                  />
                )}
                <span className="relative z-10">{cat.label}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Results or Suggested Queries */}
        <div className="relative z-10 max-h-[380px] overflow-y-auto p-3 sm:p-4">
          {filteredResults.length > 0 ? (
            <div className="space-y-1.5">
              <p className={`px-2 text-[#4A6282] dark:text-white/60 ${urdu ? "urdu-label font-semibold" : "text-[10px] font-bold uppercase tracking-wider"}`}>
                {query ? (urdu ? "تلاش کے نتائج" : "Search Results") : urdu ? "نمایاں فتاویٰ" : "Featured Fatwas"}
              </p>
              {filteredResults.map((fatwa) => (
                <motion.button
                  key={fatwa.slug}
                  type="button"
                  onClick={() => handleSelect(fatwa)}
                  whileHover={prefersReducedMotion ? undefined : { x: urdu ? -2 : 2 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                  transition={APPLE_SPRING_TACTILE}
                  className={`group flex w-full items-start justify-between gap-3 rounded-xl p-2.5 transition-colors hover:bg-[#DCEBFA]/60 dark:hover:bg-white/10 ${urdu ? "text-right" : "text-left"}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2878D0]/14 text-[#123B66] dark:bg-[#2878D0]/25 dark:text-[#93C5FD]">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div>
                      <p lang="ur" dir="rtl" className="urdu-h3 font-semibold text-[#172B45] dark:text-white group-hover:text-[#2878D0] dark:group-hover:text-[#93C5FD]">
                        {fatwa.titleUr}
                      </p>
                      <div className={`mt-1 flex flex-wrap items-center gap-2 text-[#4A6282] dark:text-white/65 ${urdu ? "urdu-label" : "text-xs"}`}>
                        <span className="ltr-isolate font-semibold">#{fatwa.number}</span>
                        <span aria-hidden="true">·</span>
                        <span>{urdu ? (FATWA_CATEGORY_LABELS[fatwa.category]?.ur ?? fatwa.category) : fatwa.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{fatwa.scholar}</span>
                      </div>
                    </div>
                  </div>
                  <ArrowRight className={`mt-2 h-4 w-4 shrink-0 text-[#2878D0] opacity-0 transition group-hover:opacity-100 ${urdu ? "rotate-180 group-hover:-translate-x-1" : "group-hover:translate-x-1"}`} />
                </motion.button>
              ))}
            </div>
          ) : (
            <div className={`py-8 text-center text-[#4A6282] dark:text-white/65 ${urdu ? "urdu-body" : "text-sm"}`}>
              <p>{urdu ? "کوئی فتویٰ دستیاب نہیں ملا۔" : "No matching fatwas found."}</p>
            </div>
          )}

          {/* Popular Query Shortcuts */}
          {!query && (
            <div className="mt-4 border-t border-[#2878D0]/15 dark:border-white/12 pt-3">
              <p className={`flex items-center gap-1.5 px-2 text-[#4A6282] dark:text-white/60 ${urdu ? "urdu-label font-semibold" : "text-[10px] font-bold uppercase tracking-wider"}`}>
                <Sparkles className="h-3 w-3 text-[#2878D0] dark:text-[#93C5FD]" />
                {urdu ? "زیادہ تلاش کیے جانے والے سوالات" : "Popular Searches"}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5 px-1">
                {POPULAR_QUERIES.map((item, idx) => (
                  <motion.button
                    key={idx}
                    type="button"
                    onClick={() => setQuery(urdu ? item.ur : item.en)}
                    whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                    transition={APPLE_SPRING_TACTILE}
                    className={`apple-press-btn rounded-lg border border-[#2878D0]/24 dark:border-white/18 bg-white/85 dark:bg-white/8 px-3 py-1.5 text-[#334E6E] dark:text-white/85 hover:border-[#2878D0] hover:text-[#123B66] dark:hover:text-[#93C5FD] ${urdu ? "urdu-label" : "text-xs"}`}
                  >
                    {urdu ? item.ur : item.en}
                  </motion.button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className={`relative z-10 flex items-center justify-between gap-3 border-t border-[#2878D0]/15 dark:border-white/12 bg-[#EDF4FB]/90 dark:bg-white/[0.04] px-4 py-3 text-[#4A6282] dark:text-white/70 ${urdu ? "urdu-label" : "text-xs"}`}>
          <span className="flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-[#123B66] dark:text-[#93C5FD]" />
            {urdu ? `${FATAWA.length} مستند فتاویٰ آرکائیو میں موجود` : `${FATAWA.length} verified fatwas indexed`}
          </span>
          <motion.button
            type="button"
            onClick={handleSearchAll}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
            className={`font-semibold text-[#123B66] dark:text-[#93C5FD] hover:underline ${urdu ? "urdu-btn" : ""}`}
          >
            {urdu ? "تمام فتاویٰ آرکائیو میں دیکھیں ←" : "Explore full archive →"}
          </motion.button>
        </div>
      </div>
    </AppleSheetModal>
  );
}
