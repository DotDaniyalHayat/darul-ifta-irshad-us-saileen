/** Blue Minbar Heritage: a ceremonial manuscript record view where Urdu guidance leads and source controls remain precise. */
import { useEffect, useMemo } from "react";
import { useRoute, Link } from "wouter";
import { ArrowLeft, Copy, ExternalLink, FileText, Printer, Share2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import SiteShell, { useLanguage } from "@/components/SiteShell";
import { FATAWA } from "@/data/fatawa";
import { getTranslationStatusLabel, localizeFatwa } from "@/data/fatwaLocalization";
import { shareSanitizedPdf } from "@/lib/sanitizedPdfShare";

export default function FatwaDetail() {
  const [, params] = useRoute("/fatawa/:slug");
  const fatwa = useMemo(() => FATAWA.find((item) => item.slug === params?.slug), [params?.slug]);
  const { language } = useLanguage();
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
  if (!fatwa) return <SiteShell><main className="grid min-h-[55vh] place-items-center bg-[#FBF9F3] dark:bg-[#041226] px-5"><div className="text-center"><h1 className="font-display text-4xl text-[#10223A] dark:text-white">Fatwa not found</h1><Link href="/fatawa" className="mt-5 inline-block text-sm text-[#075A9B] dark:text-[#F3D794]">Return to the library</Link></div></main></SiteShell>;
  const urdu = language === "ur";
  const record = localizeFatwa(fatwa, language);
  const copyText = async () => {
    if (!navigator.clipboard?.writeText) {
      toast.error(urdu ? "جواب نقل نہیں ہو سکا" : "Unable to copy answer");
      return;
    }
    try {
      await navigator.clipboard.writeText(record.answer);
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
  return <SiteShell><main className="bg-[#FBF9F3] dark:bg-[#041226]"><section className="detail-hero px-5 py-12 sm:px-8 lg:py-18"><div className="detail-hero-pattern" /><div className="relative mx-auto max-w-5xl" lang={language} dir={urdu ? "rtl" : "ltr"}><Link href="/fatawa" className="inline-flex items-center gap-2 font-sans text-xs font-semibold text-[#DCEBFF] transition hover:text-[#F2D792]"><ArrowLeft className="h-4 w-4" />{urdu ? "فتاویٰ کی فہرست" : "Fatwa Library"}</Link><div className="detail-hero-rule"><span>۞</span></div><p className="detail-record-code">{record.number} · {record.date} · {record.category}</p><h1 className={urdu ? "detail-urdu-title" : "font-display text-4xl leading-tight text-white sm:text-5xl"}>{record.title}</h1><p className="mt-4 font-sans text-xs font-semibold tracking-wide text-[#F2D792]">{getTranslationStatusLabel(record.reviewStatus, language)}</p></div></section>
    <section className="px-5 py-12 sm:px-8 lg:py-16"><div className="fatwa-record-body mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1fr_190px]"><article className="space-y-8" lang={language} dir={urdu ? "rtl" : "ltr"}>{!urdu && !record.hasApprovedFullTranslation ? <aside className="border-l-4 border-[#C89C46] bg-[#FFF8E7] dark:bg-[#071F3D] p-5 font-sans text-sm leading-7 text-[#4C3A14] dark:text-[#F2DFB4]"><p className="font-semibold">{record.question}</p><p className="mt-3 text-xs leading-6">Open the privacy-sanitized original Urdu PDF for the complete question, answer, and references until a qualified reviewer approves the English translation.</p></aside> : <><div className="fatwa-reading"><p className="reading-label">{urdu ? "سوال" : "Question"}</p><p className={urdu ? "font-urdu text-xl leading-loose text-[#273951] dark:text-white/90" : "font-sans text-base leading-8 text-[#273951] dark:text-white/90"}>{record.question}</p></div><div className="guidance-manuscript"><p className="reading-label text-[#075A9B] dark:text-[#D1AC5B]">{urdu ? "جواب" : "Guidance"}</p><p className={urdu ? "font-urdu text-[21px] leading-loose text-[#10223A] dark:text-white" : "font-sans text-base leading-8 text-[#10223A] dark:text-white"}>{record.answer}</p><div className="mt-7 border-t border-[#E3DDD3] dark:border-white/10 pt-5"><p className="font-sans text-xs leading-6 text-[#647188] dark:text-white/70"><b className="text-[#334661] dark:text-white">{urdu ? "حوالہ و نوٹ: " : "Reference note: "}</b>{record.reference}</p></div></div></>}<div className="flex flex-wrap gap-2">{record.topics.map((topic) => <span className="record-topic" key={topic}>{topic}</span>)}</div></article>
      <aside className="fatwa-actions-panel h-fit"><p className="font-sans text-[10px] font-bold uppercase tracking-[0.16em] text-[#6C7B90] dark:text-white/60">{urdu ? "استعمال" : "Actions"}</p><div className="mt-3 grid gap-2"><a href={fatwa.pdfUrl} target="_blank" rel="noreferrer" className="utility-button utility-button-primary"><FileText className="h-4 w-4" />{urdu ? "اصل پی ڈی ایف کھولیں" : "Open original PDF"}<ExternalLink className="ml-auto h-3.5 w-3.5" /></a><button onClick={sharePdf} className="utility-button" aria-label={urdu ? "صاف شدہ پی ڈی ایف شیئر کریں" : "Share sanitized PDF"}><Share2 className="h-4 w-4" />{urdu ? "صاف شدہ پی ڈی ایف شیئر کریں" : "Share sanitized PDF"}</button><button onClick={copyText} className="utility-button"><Copy className="h-4 w-4" />{urdu ? "جواب نقل کریں" : "Copy answer"}</button><button onClick={() => window.print()} className="utility-button"><Printer className="h-4 w-4" />{urdu ? "پرنٹ کریں" : "Print"}</button><button onClick={share} className="utility-button"><Share2 className="h-4 w-4" />{urdu ? "شیئر کریں" : "Share"}</button></div><div className="mt-6 border-t border-[#E3DDD3] dark:border-white/10 pt-5"><ShieldCheck className="h-5 w-5 text-[#C89C46]"/><p className="mt-2 font-sans text-[11px] leading-5 text-[#68778A] dark:text-white/70">{urdu ? "ذاتی یا پیچیدہ معاملے میں مستند مفتی سے مکمل تفصیلات کے ساتھ رہنمائی لیجیے۔" : "For personal or complex matters, consult a qualified mufti with complete circumstances."}</p></div></aside></div></section>
  </main></SiteShell>;
}
