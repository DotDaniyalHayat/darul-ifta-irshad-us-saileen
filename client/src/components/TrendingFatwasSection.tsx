import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, BookOpen, CheckCircle2, Copy, Download, FileText, MessageCircle, X } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";
import { FATAWA, type Fatwa } from "@/data/fatawa";
import { useLanguage } from "./SiteShell";

type TabId = "latest" | "inheritance" | "transactions" | "family";

export function TrendingFatwasSection() {
  const { language } = useLanguage();
  const urdu = language === "ur";
  const [activeTab, setActiveTab] = useState<TabId>("latest");
  const [selectedFatwa, setSelectedFatwa] = useState<Fatwa | null>(null);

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
    <section className="relative overflow-hidden bg-[#EAF2FA]/75 dark:bg-[#0A1F38] px-5 py-20 sm:px-8 lg:py-28" id="trending-fatawa">
      <div className="mx-auto max-w-[1360px]">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#2878D0] dark:text-[#93C5FD]">
              <span className="h-px w-8 bg-[#2878D0] dark:bg-[#93C5FD]" />
              <span>{urdu ? "تحقیقی و معتبر فتاویٰ" : "Verified Fatawa"}</span>
            </div>
            <h2 className={`mt-3 font-display text-3xl sm:text-4xl lg:text-5xl text-[#123B66] dark:text-white ${
              urdu ? "font-urdu text-4xl sm:text-5xl leading-tight" : ""
            }`}>
              {urdu ? "تازہ ترین اور اہم سوالات و جوابات" : "Featured & Categorized Fatawa"}
            </h2>
          </div>

          {/* Interactive Liquid Glass Filter Segmented Control */}
          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#2878D0]/22 dark:border-white/18 bg-white/80 dark:bg-[#0D2340]/80 p-1 text-xs backdrop-blur-xl shadow-sm">
            {[
              { id: "latest", ur: "تازہ ترین فتاویٰ", en: "Latest Fatwas" },
              { id: "inheritance", ur: "وراثت و ترکہ", en: "Inheritance & Wills" },
              { id: "transactions", ur: "معاملات و مالیات", en: "Finance & Trade" },
              { id: "family", ur: "نکاح و خاندانی امور", en: "Family & Nikah" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as TabId)}
                className={`rounded-lg px-3.5 py-2 font-medium transition ${
                  activeTab === tab.id
                    ? "bg-[#123B66] text-white shadow-sm dark:bg-[#2878D0] dark:text-white"
                    : "text-[#4A6282] dark:text-white/75 hover:text-[#123B66] dark:hover:text-white"
                }`}
              >
                {urdu ? tab.ur : tab.en}
              </button>
            ))}
          </div>
        </div>

        <motion.div
          key={activeTab}
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
          }}
          className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {displayedFatwas.map((fatwa) => (
            <motion.article
              key={fatwa.slug}
              variants={{
                hidden: { opacity: 0, y: 18 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
              }}
              className="group flex flex-col justify-between rounded-2xl border border-[#2878D0]/20 dark:border-white/18 bg-white/85 dark:bg-[#0D2340]/84 p-6 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.82),0_14px_34px_-12px_rgba(10,25,47,0.09)] transition hover:-translate-y-1 hover:border-[#2878D0]/55 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_22px_48px_-12px_rgba(18,59,102,0.18)]"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#4A6282] dark:text-white/70">
                  <div className="flex items-center gap-1.5 font-mono font-semibold">
                    <span className="text-[#123B66] dark:text-[#93C5FD]">#{fatwa.number}</span>
                    <span aria-hidden="true">·</span>
                    <span>{fatwa.date}</span>
                    <span aria-hidden="true">·</span>
                    <span>{fatwa.category}</span>
                  </div>
                  <span className="flex items-center gap-1 text-[11px] font-medium text-[#2878D0] dark:text-[#93C5FD]">
                    <CheckCircle2 className="h-3 w-3" />
                    {urdu ? "مستند فتویٰ" : "Verified"}
                  </span>
                </div>

                <h3 className={`mt-4 text-xl font-bold text-[#172B45] dark:text-white transition group-hover:text-[#2878D0] dark:group-hover:text-[#93C5FD] ${
                  urdu ? "font-urdu text-2xl leading-[1.65]" : "font-display text-xl"
                }`}>
                  {fatwa.titleUr}
                </h3>

                <p className={`mt-3 line-clamp-3 text-sm leading-relaxed text-[#4A6282] dark:text-white/75 ${
                  urdu ? "font-urdu text-base leading-8" : "font-sans"
                }`}>
                  {urdu ? fatwa.questionUr : fatwa.questionEn}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#2878D0]/15 dark:border-white/12 pt-4">
                <button
                  type="button"
                  onClick={() => setSelectedFatwa(fatwa)}
                  className="inline-flex items-center gap-1.5 font-sans text-xs font-bold uppercase tracking-wider text-[#123B66] dark:text-[#93C5FD] hover:text-[#2878D0] dark:hover:text-white"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>{urdu ? "مکمل فتویٰ پڑھیں" : "Read Full Fatwa"}</span>
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => shareToWhatsapp(fatwa)}
                    title={urdu ? "واٹس ایپ پر شیئر کریں" : "Share on WhatsApp"}
                    className="rounded-lg p-1.5 text-[#4A6282] dark:text-white/65 hover:text-[#2878D0] dark:hover:text-[#93C5FD] transition"
                  >
                    <MessageCircle className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => copyFatwaLink(fatwa)}
                    title={urdu ? "لنک کاپی کریں" : "Copy Link"}
                    className="rounded-lg p-1.5 text-[#4A6282] dark:text-white/65 hover:text-[#123B66] dark:hover:text-[#93C5FD] transition"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  {fatwa.pdfUrl && (
                    <a
                      href={fatwa.pdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      title={urdu ? "پی ڈی ایف ڈاؤن لوڈ" : "Download PDF"}
                      className="rounded-lg p-1.5 text-[#4A6282] dark:text-white/65 hover:text-[#2878D0] dark:hover:text-[#93C5FD] transition"
                    >
                      <Download className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </div>

      {/* Liquid Glass Fatwa Modal Drawer */}
      <AnimatePresence>
        {selectedFatwa && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-12">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedFatwa(null)}
              className="fixed inset-0 bg-[#061224]/78 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className="relative max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#2878D0]/30 dark:border-white/24 bg-white/95 backdrop-blur-2xl dark:bg-[#0A192F]/95 p-6 sm:p-9 shadow-2xl text-[#172B45] dark:text-white"
              dir={urdu ? "rtl" : "ltr"}
              role="dialog"
              aria-modal="true"
            >
              <div className="flex items-start justify-between border-b border-[#2878D0]/18 dark:border-white/12 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-bold text-[#2878D0] dark:text-[#93C5FD]">
                    <span>#{selectedFatwa.number}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedFatwa.date}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedFatwa.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedFatwa.scholar}</span>
                  </div>
                  <h2 className={`mt-2 text-2xl sm:text-3xl font-bold text-[#123B66] dark:text-white ${
                    urdu ? "font-urdu leading-relaxed" : "font-display"
                  }`}>
                    {selectedFatwa.titleUr}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedFatwa(null)}
                  className="rounded-xl border border-[#123B66]/15 dark:border-white/20 p-2 text-[#4A6282] dark:text-white/75 hover:bg-[#DCEBFA]/50 dark:hover:bg-white/10"
                  aria-label="Close modal"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-6 space-y-6">
                <div className="rounded-xl border border-[#2878D0]/20 dark:border-white/12 bg-[#EDF4FB]/80 dark:bg-white/[0.06] p-5">
                  <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#123B66] dark:text-[#93C5FD]">
                    <FileText className="h-4 w-4" />
                    <span>{urdu ? "استفتاء / سوال" : "Inquiry / Question"}</span>
                  </h4>
                  <p className={`mt-3 text-base leading-relaxed text-[#172B45] dark:text-white/90 ${
                    urdu ? "font-urdu text-lg leading-9" : ""
                  }`}>
                    {urdu ? selectedFatwa.questionUr : selectedFatwa.questionEn}
                  </p>
                </div>

                <div className="rounded-xl border border-[#2878D0]/24 dark:border-white/16 bg-white/95 dark:bg-[#0D2340] p-6 shadow-sm">
                  <div className="flex items-center justify-between border-b border-[#2878D0]/15 dark:border-white/12 pb-3">
                    <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#123B66] dark:text-[#DCEBFA]">
                      <CheckCircle2 className="h-4 w-4 text-[#2878D0] dark:text-[#93C5FD]" />
                      <span>{urdu ? "الجواب وباللہ التوفیق" : "The Legal Ruling (Al-Jawab)"}</span>
                    </h4>
                    <span className="font-urdu text-sm font-semibold text-[#2878D0] dark:text-[#93C5FD]">
                      حامداً و مصلیاً و مسلماً
                    </span>
                  </div>
                  <p className={`mt-4 text-base leading-relaxed text-[#172B45] dark:text-white/92 ${
                    urdu ? "font-urdu text-lg leading-9" : ""
                  }`}>
                    {urdu ? selectedFatwa.answerUr : selectedFatwa.answerEn}
                  </p>

                  <div className="mt-6 border-t border-[#2878D0]/15 dark:border-white/12 pt-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#4A6282] dark:text-white/60">
                      {urdu ? "شرعی و فقہی مآخذ و حوالہ جات" : "Scholarly References & Fiqh Citations"}
                    </p>
                    <p className="mt-1 font-mono text-xs text-[#334E6E] dark:text-white/80">
                      {selectedFatwa.reference || "Darul Ifta Irshad-us-Saileen Karachi PDF Archive"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#2878D0]/18 dark:border-white/12 pt-5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => shareToWhatsapp(selectedFatwa)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#2878D0] px-4 py-2 font-sans text-xs font-bold text-white transition hover:bg-[#1E66B8]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>{urdu ? "واٹس ایپ پر شیئر" : "Share on WhatsApp"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => copyFatwaLink(selectedFatwa)}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#2878D0]/28 dark:border-white/24 bg-white/85 dark:bg-white/10 px-4 py-2 font-sans text-xs font-semibold text-[#172B45] dark:text-white transition hover:bg-[#DCEBFA]/50 dark:hover:bg-white/15"
                  >
                    <Copy className="h-4 w-4" />
                    <span>{urdu ? "لنک کاپی کریں" : "Copy Link"}</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/fatawa/${selectedFatwa.slug}`}
                    onClick={() => setSelectedFatwa(null)}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#123B66] bg-[#123B66] px-4 py-2 font-sans text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#0A192F]"
                  >
                    <span>{urdu ? "مکمل صفحہ و پی ڈی ایف" : "Full Record & PDF"}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  {selectedFatwa.pdfUrl && (
                    <a
                      href={selectedFatwa.pdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#2878D0] px-5 py-2 font-sans text-xs font-bold uppercase tracking-wider text-white shadow-md transition hover:bg-[#1E66B8]"
                    >
                      <Download className="h-4 w-4" />
                      <span>{urdu ? "اصل پی ڈی ایف فتویٰ" : "Download Official PDF"}</span>
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
