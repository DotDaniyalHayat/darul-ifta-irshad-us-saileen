import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, BookOpen, Check, CheckCircle2, Copy, Download, FileText, MessageCircle, X } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";
import { FATAWA, type Fatwa } from "@/data/fatawa";
import { FATWA_CATEGORY_LABELS } from "@/data/fatwaLocalization";
import {
  APPLE_EASE,
  APPLE_SPRING_GENTLE,
  APPLE_SPRING_TACTILE,
  AppleSheetModal,
  useSpecularPointer,
} from "@/lib/appleMotion";
import { useLanguage } from "./SiteShell";

type TabId = "latest" | "inheritance" | "transactions" | "family";

function TrendingFatwaCard({
  fatwa,
  urdu,
  isCopied,
  onSelect,
  onShareWhatsapp,
  onCopyLink,
}: {
  fatwa: Fatwa;
  urdu: boolean;
  isCopied: boolean;
  onSelect: (fatwa: Fatwa) => void;
  onShareWhatsapp: (fatwa: Fatwa) => void;
  onCopyLink: (fatwa: Fatwa) => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const { ref, handlers } = useSpecularPointer<HTMLElement>();

  return (
    <motion.article
      ref={ref}
      {...handlers}
      variants={{
        hidden: { opacity: 0, y: prefersReducedMotion ? 0 : 16 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: prefersReducedMotion ? 0.01 : 0.36, ease: APPLE_EASE },
        },
      }}
      whileHover={prefersReducedMotion ? undefined : { y: -4 }}
      transition={APPLE_SPRING_GENTLE}
      className="liquid-glass liquid-specular-track group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#2878D0]/20 dark:border-white/18 p-6"
    >
      <div className="relative z-10">
        <div
          className={`flex items-center justify-between gap-2 text-[#4A6282] dark:text-white/70 ${
            urdu ? "urdu-label" : "text-xs"
          }`}
        >
          <div className={`flex flex-wrap items-center gap-1.5 font-semibold ${urdu ? "" : "font-mono"}`}>
            <span className="ltr-isolate text-[#123B66] dark:text-[#93C5FD]">#{fatwa.number}</span>
            <span aria-hidden="true">·</span>
            <span className="ltr-isolate">{fatwa.date}</span>
            <span aria-hidden="true">·</span>
            <span>{urdu ? FATWA_CATEGORY_LABELS[fatwa.category].ur : FATWA_CATEGORY_LABELS[fatwa.category].en}</span>
          </div>
          <span
            className={`flex shrink-0 items-center gap-1 font-medium text-[#2878D0] dark:text-[#93C5FD] ${
              urdu ? "urdu-label" : "text-[11px]"
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            {urdu ? "مستند فتویٰ" : "Verified"}
          </span>
        </div>

        <h3
          lang="ur"
          dir="rtl"
          className="mt-4 urdu-h3 text-right font-bold text-[#172B45] dark:text-white transition group-hover:text-[#2878D0] dark:group-hover:text-[#93C5FD]"
        >
          {fatwa.titleUr}
        </h3>

        <p
          className={`mt-3 line-clamp-3 text-[#4A6282] dark:text-white/75 ${
            urdu ? "urdu-body pb-1" : "font-sans text-sm leading-relaxed"
          }`}
        >
          {urdu ? fatwa.questionUr : fatwa.questionEn}
        </p>
      </div>

      <div className="relative z-10 mt-6 flex items-center justify-between border-t border-[#2878D0]/15 dark:border-white/12 pt-4">
        <motion.button
          type="button"
          whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
          transition={APPLE_SPRING_TACTILE}
          onClick={() => onSelect(fatwa)}
          className={`apple-press-btn inline-flex items-center gap-2 text-[#123B66] dark:text-[#93C5FD] hover:text-[#2878D0] dark:hover:text-white ${
            urdu ? "urdu-btn font-bold" : "font-sans text-xs font-bold uppercase tracking-wider"
          }`}
        >
          <BookOpen className="h-4 w-4 shrink-0" />
          <span>{urdu ? "مکمل فتویٰ پڑھیں" : "Read Full Fatwa"}</span>
        </motion.button>

        <div className="flex items-center gap-1.5">
          <motion.button
            type="button"
            whileHover={prefersReducedMotion ? undefined : { scale: 1.08 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
            transition={APPLE_SPRING_TACTILE}
            onClick={() => onShareWhatsapp(fatwa)}
            title={urdu ? "واٹس ایپ پر شیئر کریں" : "Share on WhatsApp"}
            className="apple-press-btn rounded-lg p-1.5 text-[#4A6282] dark:text-white/65 hover:bg-[#DCEBFA]/60 dark:hover:bg-white/10 hover:text-[#2878D0] dark:hover:text-[#93C5FD] transition"
          >
            <MessageCircle className="h-4 w-4" />
          </motion.button>
          <motion.button
            type="button"
            whileHover={prefersReducedMotion ? undefined : { scale: 1.08 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
            transition={APPLE_SPRING_TACTILE}
            onClick={() => onCopyLink(fatwa)}
            title={urdu ? "لنک کاپی کریں" : "Copy Link"}
            className="apple-press-btn rounded-lg p-1.5 text-[#4A6282] dark:text-white/65 hover:bg-[#DCEBFA]/60 dark:hover:bg-white/10 hover:text-[#123B66] dark:hover:text-[#93C5FD] transition"
          >
            {isCopied ? <Check className="h-4 w-4 text-[#2878D0]" /> : <Copy className="h-4 w-4" />}
          </motion.button>
          {fatwa.pdfUrl && (
            <motion.a
              whileHover={prefersReducedMotion ? undefined : { scale: 1.08 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
              transition={APPLE_SPRING_TACTILE}
              href={fatwa.pdfUrl}
              target="_blank"
              rel="noreferrer"
              title={urdu ? "پی ڈی ایف ڈاؤن لوڈ" : "Download PDF"}
              className="apple-press-btn rounded-lg p-1.5 text-[#4A6282] dark:text-white/65 hover:bg-[#DCEBFA]/60 dark:hover:bg-white/10 hover:text-[#2878D0] dark:hover:text-[#93C5FD] transition"
            >
              <Download className="h-4 w-4" />
            </motion.a>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export function TrendingFatwasSection() {
  const { language } = useLanguage();
  const urdu = language === "ur";
  const prefersReducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<TabId>("latest");
  const [selectedFatwa, setSelectedFatwa] = useState<Fatwa | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const { ref: modalRef, handlers: modalSpecular } = useSpecularPointer<HTMLDivElement>();

  const displayedFatwas = useMemo(() => {
    switch (activeTab) {
      case "transactions":
        return FATAWA.filter((f) => f.category === "Transactions").slice(0, 6);
      case "family":
        return FATAWA.filter((f) => f.category === "Marriage & Divorce").slice(0, 6);
      case "inheritance":
        return FATAWA.filter((f) => f.category === "Inheritance & Wills").slice(0, 6);
      case "latest":
      default:
        return FATAWA.slice(0, 6);
    }
  }, [activeTab]);

  const copyFatwaLink = async (fatwa: Fatwa) => {
    const url = `${window.location.origin}/fatawa/${fatwa.slug}`;
    if (!navigator.clipboard?.writeText) {
      toast.error(urdu ? "لنک کاپی نہیں ہو سکا" : "Unable to copy link");
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopiedSlug(fatwa.slug);
      window.setTimeout(() => {
        setCopiedSlug((prev) => (prev === fatwa.slug ? null : prev));
      }, 1800);
      toast.success(urdu ? "فتویٰ کا لنک کاپی کر لیا گیا" : "Fatwa link copied to clipboard");
    } catch {
      toast.error(urdu ? "لنک کاپی نہیں ہو سکا" : "Unable to copy link");
    }
  };

  const shareToWhatsapp = (fatwa: Fatwa) => {
    const url = `${window.location.origin}/fatawa/${fatwa.slug}`;
    const text = `${urdu ? fatwa.titleUr : fatwa.titleEn}\n${urdu ? "دارالافتاء ارشاد السائلین کراچی کا شرعی فتویٰ:" : "Islamic Fatwa from Darul Ifta Irshad-us-Saileen:"}\n${url}`;
    const a = document.createElement("a");
    a.href = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    a.target = "_blank";
    a.rel = "noreferrer";
    a.click();
  };

  return (
    <section
      className="relative overflow-hidden bg-[#EAF2FA]/75 dark:bg-[#0A1F38] px-5 py-20 sm:px-8 lg:py-28"
      id="trending-fatawa"
    >
      <div className="mx-auto max-w-[1360px]">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div
              className={`flex items-center gap-2 font-bold text-[#2878D0] dark:text-[#93C5FD] ${
                urdu ? "urdu-label" : "text-xs uppercase tracking-[0.2em]"
              }`}
            >
              <span className="h-px w-8 bg-[#2878D0] dark:bg-[#93C5FD]" />
              <span>{urdu ? "تحقیقی و معتبر فتاویٰ" : "Verified Fatawa"}</span>
            </div>
            <h2
              className={`mt-3 text-[#123B66] dark:text-white ${
                urdu ? "urdu-h2 font-bold" : "font-display text-3xl sm:text-4xl lg:text-5xl"
              }`}
            >
              {urdu ? "تازہ ترین اور اہم سوالات و جوابات" : "Featured & Categorized Fatawa"}
            </h2>
          </div>

          {/* iOS Segmented Control with Gliding Glass Pill */}
          <div className="liquid-glass relative flex flex-wrap items-center gap-1 rounded-xl border border-[#2878D0]/22 dark:border-white/18 p-1">
            {[
              { id: "latest", ur: "تازہ ترین فتاویٰ", en: "Latest Fatwas" },
              { id: "inheritance", ur: "وراثت و ترکہ", en: "Inheritance & Wills" },
              { id: "transactions", ur: "معاملات و مالیات", en: "Finance & Trade" },
              { id: "family", ur: "نکاح و خاندانی امور", en: "Family & Nikah" },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as TabId)}
                  className={`apple-press-btn relative rounded-lg px-3.5 py-2 font-medium transition-colors ${
                    urdu ? "urdu-btn" : "text-xs"
                  } ${
                    isActive
                      ? "text-white"
                      : "text-[#4A6282] dark:text-white/75 hover:text-[#123B66] dark:hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="trending-tab-pill"
                      transition={prefersReducedMotion ? { duration: 0.01 } : APPLE_SPRING_TACTILE}
                      className="absolute inset-0 rounded-lg bg-[#123B66] dark:bg-[#2878D0] shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{urdu ? tab.ur : tab.en}</span>
                </button>
              );
            })}
          </div>
        </div>

        <motion.div
          key={activeTab}
          initial={prefersReducedMotion ? "visible" : "hidden"}
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: { opacity: 1, transition: { staggerChildren: prefersReducedMotion ? 0 : 0.05 } },
          }}
          className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {displayedFatwas.map((fatwa) => (
            <TrendingFatwaCard
              key={fatwa.slug}
              fatwa={fatwa}
              urdu={urdu}
              isCopied={copiedSlug === fatwa.slug}
              onSelect={setSelectedFatwa}
              onShareWhatsapp={shareToWhatsapp}
              onCopyLink={copyFatwaLink}
            />
          ))}
        </motion.div>
      </div>

      {/* Liquid Glass 2.0 Fatwa Sheet Modal */}
      <AppleSheetModal
        isOpen={Boolean(selectedFatwa)}
        onClose={() => setSelectedFatwa(null)}
        maxWidthClass="max-w-3xl"
        dir={urdu ? "rtl" : "ltr"}
        ariaLabel={selectedFatwa?.titleUr || "Fatwa details"}
      >
        {selectedFatwa && (
          <div
            ref={modalRef}
            {...modalSpecular}
            className="liquid-glass-strong liquid-specular-track relative max-h-[86vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-[#2878D0]/30 dark:border-white/24 dark:bg-[#0A192F]/95 p-6 sm:p-9 text-[#172B45] dark:text-white"
          >
            <div className="relative z-10 flex items-start justify-between gap-4 border-b border-[#2878D0]/18 dark:border-white/12 pb-4">
              <div>
                <div
                  className={`flex flex-wrap items-center gap-2 font-bold text-[#2878D0] dark:text-[#93C5FD] ${
                    urdu ? "urdu-label" : "font-mono text-xs"
                  }`}
                >
                  <span className="ltr-isolate">#{selectedFatwa.number}</span>
                  <span aria-hidden="true">·</span>
                  <span className="ltr-isolate">{selectedFatwa.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>{urdu ? FATWA_CATEGORY_LABELS[selectedFatwa.category].ur : FATWA_CATEGORY_LABELS[selectedFatwa.category].en}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedFatwa.scholar}</span>
                </div>
                <h2
                  lang="ur"
                  dir="rtl"
                  className="mt-2 urdu-h2 text-right font-bold text-[#123B66] dark:text-white"
                >
                  {selectedFatwa.titleUr}
                </h2>
              </div>
              <motion.button
                type="button"
                whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
                transition={APPLE_SPRING_TACTILE}
                onClick={() => setSelectedFatwa(null)}
                className="apple-press-btn shrink-0 rounded-xl border border-[#123B66]/15 dark:border-white/20 p-2 text-[#4A6282] dark:text-white/75 hover:bg-[#DCEBFA]/50 dark:hover:bg-white/10"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </motion.button>
            </div>

            <div className="relative z-10 mt-6 space-y-6">
              <div className="rounded-xl border border-[#2878D0]/20 dark:border-white/12 bg-[#EDF4FB]/80 dark:bg-white/[0.06] p-5 sm:p-6">
                <h4
                  className={`flex items-center gap-2 font-bold text-[#123B66] dark:text-[#93C5FD] ${
                    urdu ? "urdu-label" : "text-xs uppercase tracking-wider"
                  }`}
                >
                  <FileText className="h-4 w-4 shrink-0" />
                  <span>{urdu ? "استفتاء / سوال" : "Inquiry / Question"}</span>
                </h4>
                <p
                  className={`mt-3 whitespace-pre-line text-[#172B45] dark:text-white/90 ${
                    urdu ? "urdu-fatwa-question" : "text-base font-medium leading-relaxed"
                  }`}
                >
                  {urdu ? selectedFatwa.questionUr : selectedFatwa.questionEn}
                </p>
              </div>

              <div className="rounded-xl border border-[#2878D0]/24 dark:border-white/16 bg-white/95 dark:bg-[#0D2340] p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2878D0]/15 dark:border-white/12 pb-3">
                  <h4
                    className={`flex items-center gap-2 font-bold text-[#123B66] dark:text-[#DCEBFA] ${
                      urdu ? "urdu-label" : "text-xs uppercase tracking-wider"
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2878D0] dark:text-[#93C5FD]" />
                    <span>{urdu ? "الجواب وباللہ التوفیق" : "The Legal Ruling (Al-Jawab)"}</span>
                  </h4>
                  <span lang="ar" dir="rtl" className="arabic-ref font-semibold text-[#2878D0] dark:text-[#93C5FD]">
                    حامداً و مصلیاً و مسلماً
                  </span>
                </div>
                <p
                  className={`mt-4 whitespace-pre-line text-[#172B45] dark:text-white/92 ${
                    urdu ? "urdu-fatwa-answer" : "text-base leading-relaxed"
                  }`}
                >
                  {urdu ? selectedFatwa.answerUr : selectedFatwa.answerEn}
                </p>

                <div className="mt-6 border-t border-[#2878D0]/15 dark:border-white/12 pt-4">
                  <p
                    className={`font-bold text-[#4A6282] dark:text-white/60 ${
                      urdu ? "urdu-label" : "text-[11px] uppercase tracking-wider"
                    }`}
                  >
                    {urdu ? "شرعی و فقہی مآخذ و حوالہ جات" : "Scholarly References & Fiqh Citations"}
                  </p>
                  <p
                    className={`mt-1 text-[#334E6E] dark:text-white/80 ${
                      urdu ? "urdu-label" : "font-mono text-xs"
                    }`}
                  >
                    {selectedFatwa.reference ||
                      (urdu
                        ? "دارالافتاء ارشاد السائلین کراچی پی ڈی ایف آرکائیو"
                        : "Darul Ifta Irshad-us-Saileen Karachi PDF Archive")}
                  </p>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#2878D0]/18 dark:border-white/12 pt-5">
              <div className="flex flex-wrap items-center gap-2">
                <motion.button
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                  transition={APPLE_SPRING_TACTILE}
                  onClick={() => shareToWhatsapp(selectedFatwa)}
                  className={`apple-press-btn inline-flex items-center gap-2 rounded-xl bg-[#2878D0] px-4 py-2 text-white transition hover:bg-[#1E66B8] ${
                    urdu ? "urdu-btn font-bold" : "font-sans text-xs font-bold"
                  }`}
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  <span>{urdu ? "واٹس ایپ پر شیئر" : "Share on WhatsApp"}</span>
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                  transition={APPLE_SPRING_TACTILE}
                  onClick={() => copyFatwaLink(selectedFatwa)}
                  className={`apple-press-btn inline-flex items-center gap-2 rounded-xl border border-[#2878D0]/28 dark:border-white/24 bg-white/85 dark:bg-white/10 px-4 py-2 text-[#172B45] dark:text-white transition hover:bg-[#DCEBFA]/50 dark:hover:bg-white/15 ${
                    urdu ? "urdu-btn font-semibold" : "font-sans text-xs font-semibold"
                  }`}
                >
                  {copiedSlug === selectedFatwa.slug ? (
                    <Check className="h-4 w-4 shrink-0 text-[#2878D0]" />
                  ) : (
                    <Copy className="h-4 w-4 shrink-0" />
                  )}
                  <span>{urdu ? "لنک کاپی کریں" : "Copy Link"}</span>
                </motion.button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/fatawa/${selectedFatwa.slug}`}
                  onClick={() => setSelectedFatwa(null)}
                  className={`apple-press-btn inline-flex items-center gap-2 rounded-xl border border-[#123B66] bg-[#123B66] px-4 py-2 text-white transition hover:bg-[#0A192F] ${
                    urdu ? "urdu-btn font-bold" : "font-sans text-xs font-bold uppercase tracking-wider"
                  }`}
                >
                  <span>{urdu ? "مکمل صفحہ و پی ڈی ایف" : "Full Record & PDF"}</span>
                  <ArrowUpRight className={`h-4 w-4 shrink-0 ${urdu ? "-scale-x-100" : ""}`} />
                </Link>
                {selectedFatwa.pdfUrl && (
                  <a
                    href={selectedFatwa.pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={`apple-press-btn inline-flex items-center gap-2 rounded-xl bg-[#2878D0] px-5 py-2 text-white shadow-md transition hover:bg-[#1E66B8] ${
                      urdu ? "urdu-btn font-bold" : "font-sans text-xs font-bold uppercase tracking-wider"
                    }`}
                  >
                    <Download className="h-4 w-4 shrink-0" />
                    <span>{urdu ? "اصل پی ڈی ایف فتویٰ" : "Download Official PDF"}</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </AppleSheetModal>
    </section>
  );
}
