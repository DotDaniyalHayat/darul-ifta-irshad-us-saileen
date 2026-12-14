/** Blue Minbar Heritage: a ceremonial manuscript record view where Urdu guidance leads and source controls remain precise. */
import { useEffect, useMemo, useState } from "react";
import { useRoute, Link } from "wouter";
import { ArrowLeft, Check, Copy, ExternalLink, Eye, FileText, Printer, Share2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import SiteShell, { useLanguage } from "@/components/SiteShell";
import { FATAWA } from "@/data/fatawa";
import { getTranslationStatusLabel, localizeFatwa } from "@/data/fatwaLocalization";
import { useSpecularPointer } from "@/lib/appleMotion";
import { shareSanitizedPdf } from "@/lib/sanitizedPdfShare";

export default function FatwaDetail() {
  const [, params] = useRoute("/fatawa/:slug");
  const fatwa = useMemo(() => FATAWA.find((item) => item.slug === params?.slug), [params?.slug]);
  const { language } = useLanguage();
  const [showPdfReader, setShowPdfReader] = useState(false);
  const [copiedAnswer, setCopiedAnswer] = useState(false);
  const { ref: pdfBoxRef, handlers: pdfSpecular } = useSpecularPointer<HTMLDivElement>();

  useEffect(() => {
    if (!fatwa) return;
    try {
      const parsed = JSON.parse(localStorage.getItem("darul-ifta-recent") || "[]");
      const history = Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
      localStorage.setItem("darul-ifta-recent", JSON.stringify([fatwa.slug, ...history.filter((slug) => slug !== fatwa.slug)].slice(0, 5)));
    } catch {
      // Ignore storage quota or malformed JSON errors in restricted browsers.
    }
  }, [fatwa]);
  const urdu = language === "ur";
  if (!fatwa) {
    return (
      <SiteShell>
        <main className="grid min-h-[55vh] place-items-center bg-[#F4F8FC] dark:bg-[#081B33] px-5">
          <div className="liquid-glass rounded-2xl p-8 text-center" dir={urdu ? "rtl" : "ltr"}>
            <h1 className={urdu ? "urdu-h2 text-center text-[#172B45] dark:text-white" : "font-display text-4xl text-[#172B45] dark:text-white"}>
              {urdu ? "مطلوبہ فتویٰ دستیاب نہیں" : "Fatwa not found"}
            </h1>
            <Link
              href="/fatawa"
              className={`mt-5 inline-block text-[#123B66] dark:text-[#DCEBFA] hover:underline ${
                urdu ? "urdu-btn" : "text-sm"
              }`}
            >
              {urdu ? "فتاویٰ کی فہرست پر واپس جائیں" : "Return to the library"}
            </Link>
          </div>
        </main>
      </SiteShell>
    );
  }
  const record = localizeFatwa(fatwa, language);
  const copyText = async () => {
    if (!navigator.clipboard?.writeText) {
      toast.error(urdu ? "جواب نقل نہیں ہو سکا" : "Unable to copy answer");
      return;
    }
    try {
      await navigator.clipboard.writeText(record.answer);
      setCopiedAnswer(true);
      window.setTimeout(() => setCopiedAnswer(false), 1800);
      toast.success(urdu ? "جواب نقل کر لیا گیا ہے" : "Answer copied to clipboard");
    } catch {
      toast.error(urdu ? "جواب نقل نہیں ہو سکا" : "Unable to copy answer");
    }
  };
  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: record.title, url: location.href });
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(location.href);
        toast.success(urdu ? "لنک نقل کر لیا گیا ہے" : "Link copied to clipboard");
      } else {
        toast.error(urdu ? "شیئرنگ اس براؤزر میں دستیاب نہیں ہے" : "Sharing is not available in this browser");
      }
    } catch {
      // Dismissed share sheet or unavailable clipboard
    }
  };
  const sharePdf = async () => {
    const outcome = await shareSanitizedPdf({ title: record.title, pdfUrl: fatwa.pdfUrl });
    if (outcome === "copied") toast.success(urdu ? "صاف شدہ پی ڈی ایف کا لنک نقل کر لیا گیا ہے" : "Sanitized PDF link copied");
    if (outcome === "unavailable") toast.error(urdu ? "شیئرنگ اس براؤزر میں دستیاب نہیں ہے" : "Sharing is not available in this browser");
  };
  return <SiteShell><main className="bg-[#F4F8FC] dark:bg-[#081B33]"><section className="detail-hero px-5 py-12 sm:px-8 lg:py-18"><div className="detail-hero-pattern" /><div className="relative mx-auto max-w-5xl" lang={language} dir={urdu ? "rtl" : "ltr"}><Link href="/fatawa" className={`apple-press-btn inline-flex items-center gap-2 font-semibold text-[#DCEBFA] transition hover:text-white ${urdu ? "urdu-nav" : "font-sans text-xs"}`}><ArrowLeft className={`h-4 w-4 shrink-0 ${urdu ? "rotate-180" : ""}`} />{urdu ? "فتاویٰ کی فہرست" : "Fatwa Library"}</Link><div className="detail-hero-rule"><span>۞</span></div><p className="detail-record-code"><span className="ltr-isolate">{record.number}</span> · <span className="ltr-isolate">{record.date}</span> · <span>{record.category}</span></p><h1 className={urdu ? "detail-urdu-title" : "font-display text-4xl leading-tight text-white sm:text-5xl"}>{record.title}</h1><p className={`mt-4 font-semibold text-[#93C5FD] ${urdu ? "urdu-label" : "font-sans text-xs tracking-wide"}`}>{getTranslationStatusLabel(record.reviewStatus, language)}</p></div></section>
    <section className="px-5 py-12 sm:px-8 lg:py-16"><div className="fatwa-record-body mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1fr_230px]"><article className="space-y-8" lang={language} dir={urdu ? "rtl" : "ltr"}>{!urdu && !record.hasApprovedFullTranslation ? <aside className="liquid-glass rounded-2xl border border-[#2878D0]/28 p-5 font-sans text-sm leading-7 text-[#172B45] dark:text-[#DCEBFA]"><p className="font-semibold">{record.question}</p><p className="mt-3 text-xs leading-6 text-[#4A6282] dark:text-white/75">Open the privacy-sanitized original Urdu PDF below or in a new tab for the complete question, answer, and references until a qualified reviewer approves the English translation.</p></aside> : <><div className="fatwa-reading"><p className="reading-label">{urdu ? "استفتاء / سوال" : "Question"}</p><p className={urdu ? "urdu-fatwa-question whitespace-pre-line text-[#172B45] dark:text-white/90" : "font-sans text-base font-medium leading-8 text-[#172B45] dark:text-white/90"}>{record.question}</p></div><div className="guidance-manuscript"><div className="flex flex-wrap items-center justify-between gap-2"><p className="reading-label text-[#123B66] dark:text-[#93C5FD]">{urdu ? "الجواب وباللہ التوفیق" : "Guidance"}</p>{urdu && <span lang="ar" dir="rtl" className="arabic-ref font-semibold text-[#2878D0] dark:text-[#93C5FD]">حامداً و مصلیاً و مسلماً</span>}</div><p className={urdu ? "mt-3 urdu-fatwa-answer whitespace-pre-line text-[#0A192F] dark:text-white" : "mt-3 font-sans text-base leading-8 text-[#0A192F] dark:text-white"}>{record.answer}</p><div className="mt-7 border-t border-[#2878D0]/18 dark:border-white/12 pt-5"><p className={urdu ? "urdu-label text-[#4A6282] dark:text-white/75" : "font-sans text-xs leading-6 text-[#4A6282] dark:text-white/70"}><b className="text-[#172B45] dark:text-white">{urdu ? "حوالہ و نوٹ: " : "Reference note: "}</b><span className={urdu ? "arabic-ref inline" : ""}>{record.reference}</span></p></div></div></>}
      <div ref={pdfBoxRef} {...pdfSpecular} className="liquid-glass liquid-specular-track relative overflow-hidden rounded-2xl border border-[#2878D0]/24 dark:border-white/15">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[#2878D0]/18 dark:border-white/12 px-5 py-3.5">
          <div>
            <p className={urdu ? "urdu-label font-bold text-[#2878D0] dark:text-[#93C5FD]" : "font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-[#2878D0] dark:text-[#93C5FD]"}>
              {urdu ? "اصل صاف شدہ پی ڈی ایف دستاویز" : "ORIGINAL SANITIZED PDF DOCUMENT"}
            </p>
            <p className={urdu ? "mt-0.5 urdu-label text-[#4A6282] dark:text-white/70" : "mt-0.5 font-sans text-xs text-[#4A6282] dark:text-white/65"}>
              {urdu ? "دارالافتاء کے اصل اردو دستخط شدہ ریکارڈ کا مطالعہ" : "Read the verified Urdu manuscript directly on this page"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowPdfReader((prev) => !prev)}
            className={`apple-press-btn inline-flex items-center gap-1.5 rounded-xl border border-[#123B66] bg-[#123B66] px-3.5 py-2 font-bold text-white transition hover:border-[#2878D0] hover:bg-[#2878D0] ${
              urdu ? "urdu-btn" : "font-sans text-xs uppercase tracking-wider"
            }`}
          >
            <Eye className="h-4 w-4 shrink-0" />
            <span>{showPdfReader ? (urdu ? "پی ڈی ایف بند کریں" : "Hide PDF Reader") : (urdu ? "صفحے پر پڑھیں" : "Read PDF Inline")}</span>
          </button>
        </div>
        {showPdfReader && (
          <div className="relative z-10 bg-white">
            <iframe
              src={fatwa.pdfUrl}
              title={`Fatwa ${record.number} PDF Reader`}
              className="h-[680px] w-full border-0"
            />
            <div className={`flex flex-wrap items-center justify-between gap-2 border-t border-[#2878D0]/18 bg-[#EDF4FB] px-4 py-2.5 text-[#4A6282] ${urdu ? "urdu-label" : "text-xs"}`}>
              <span>{urdu ? "اگر براؤزر میں پی ڈی ایف نظر نہ آئے تو نیا ٹیب کھولیں:" : "If your browser blocks embedded PDFs:"}</span>
              <a href={fatwa.pdfUrl} target="_blank" rel="noreferrer" className="font-semibold text-[#123B66] underline">
                {urdu ? "اصل پی ڈی ایف کھولیں" : "Open original PDF"}
              </a>
            </div>
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-2">{record.topics.map((topic) => <span className="record-topic" key={topic}>{topic}</span>)}</div></article>
      <aside className="fatwa-actions-panel h-fit" dir={urdu ? "rtl" : "ltr"}><p className={urdu ? "urdu-label font-bold text-[#4A6282] dark:text-white/60" : "font-sans text-[10px] font-bold uppercase tracking-[0.16em] text-[#4A6282] dark:text-white/60"}>{urdu ? "استعمال" : "Actions"}</p><div className="mt-3 grid gap-2"><button type="button" onClick={() => setShowPdfReader((prev) => !prev)} className="utility-button utility-button-primary apple-press-btn"><Eye className="h-4 w-4 shrink-0" />{showPdfReader ? (urdu ? "ریڈر بند کریں" : "Hide inline PDF") : (urdu ? "صفحے پر پی ڈی ایف" : "Read PDF inline")}</button><a href={fatwa.pdfUrl} target="_blank" rel="noreferrer" className="utility-button apple-press-btn"><FileText className="h-4 w-4 shrink-0" />{urdu ? "اصل پی ڈی ایف کھولیں" : "Open original PDF"}<ExternalLink className="ms-auto h-3.5 w-3.5 shrink-0" /></a><button onClick={sharePdf} className="utility-button apple-press-btn" aria-label={urdu ? "صاف شدہ پی ڈی ایف شیئر کریں" : "Share sanitized PDF"}><Share2 className="h-4 w-4 shrink-0" />{urdu ? "صاف شدہ پی ڈی ایف شیئر کریں" : "Share sanitized PDF"}</button><button onClick={copyText} className="utility-button apple-press-btn">{copiedAnswer ? <Check className="h-4 w-4 shrink-0 text-[#2878D0]" /> : <Copy className="h-4 w-4 shrink-0" />}{urdu ? "جواب نقل کریں" : "Copy answer"}</button><button onClick={() => window.print()} className="utility-button apple-press-btn"><Printer className="h-4 w-4 shrink-0" />{urdu ? "پرنٹ کریں" : "Print"}</button><button onClick={share} className="utility-button apple-press-btn"><Share2 className="h-4 w-4 shrink-0" />{urdu ? "شیئر کریں" : "Share"}</button></div><div className="mt-6 border-t border-[#2878D0]/18 dark:border-white/12 pt-5"><ShieldCheck className="h-5 w-5 text-[#2878D0] dark:text-[#93C5FD]"/><p className={`mt-2 text-[#4A6282] dark:text-white/70 ${urdu ? "urdu-label" : "font-sans text-[11px] leading-5"}`}>{urdu ? "ذاتی یا پیچیدہ معاملے میں مستند مفتی سے مکمل تفصیلات کے ساتھ رہنمائی لیجیے۔" : "For personal or complex matters, consult a qualified mufti with complete circumstances."}</p></div></aside></div></section>
  </main></SiteShell>;
}
