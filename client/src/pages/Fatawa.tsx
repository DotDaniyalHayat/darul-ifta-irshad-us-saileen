/**
 * Blue Minbar Heritage: a manuscript-led scholarly catalogue where Urdu titles lead,
 * record folios establish authority, and original-PDF access remains explicit.
 */
import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Search, ArrowUpRight, FileText, Filter, ExternalLink, Eye, Info, ArrowUpDown, X } from "lucide-react";
import { Link, useLocation, useSearch } from "wouter";
import SiteShell, { SectionHeading, useLanguage } from "@/components/SiteShell";
import { CATEGORY_LABELS, FATAWA, type Fatwa } from "@/data/fatawa";
import { FATWA_CATEGORY_LABELS, getTranslationStatusLabel, localizeFatwa } from "@/data/fatwaLocalization";
import { filterFatawa, readArchiveCategory, readArchiveSearchQuery } from "@/data/fatawaSearch";
import {
  APPLE_SPRING_TACTILE,
  AppleSheetModal,
  useSpecularPointer,
} from "@/lib/appleMotion";

type SortOrder = "reference" | "newest" | "oldest" | "title";
const PAGE_SIZE = 24;

export default function Fatawa() {
  const { language } = useLanguage();
  const [, setLocation] = useLocation();
  const search = useSearch();
  const prefersReducedMotion = useReducedMotion();
  const { ref: divSummaryRef, handlers: divSummarySpecular } = useSpecularPointer<HTMLDivElement>();
  const { ref: searchBarRef, handlers: searchBarSpecular } = useSpecularPointer<HTMLFormElement>();

  const urlQuery = useMemo(() => readArchiveSearchQuery(search), [search]);
  const urlCategory = useMemo(() => readArchiveCategory(search), [search]);
  const [query, setQuery] = useState(urlQuery);
  const [category, setCategory] = useState<"All" | Fatwa["category"]>(urlCategory);
  const [sortOrder, setSortOrder] = useState<SortOrder>("reference");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [showCountInfo, setShowCountInfo] = useState(false);
  const [previewFatwa, setPreviewFatwa] = useState<Fatwa | null>(null);

  useEffect(() => setQuery(urlQuery), [urlQuery]);
  useEffect(() => setCategory(urlCategory), [urlCategory]);
  useEffect(() => setVisibleCount(PAGE_SIZE), [query, category, sortOrder]);

  const categories = useMemo(() => Object.keys(CATEGORY_LABELS) as Fatwa["category"][], []);
  const result = useMemo(() => {
    const filtered = filterFatawa(FATAWA, query, category, language);
    if (sortOrder === "reference") return filtered;
    return [...filtered].sort((a, b) => {
      if (sortOrder === "newest") return b.date.localeCompare(a.date) || b.number.localeCompare(a.number);
      if (sortOrder === "oldest") return a.date.localeCompare(b.date) || a.number.localeCompare(b.number);
      const titleA = localizeFatwa(a, language).title;
      const titleB = localizeFatwa(b, language).title;
      return titleA.localeCompare(titleB, language === "ur" ? "ur" : "en");
    });
  }, [category, language, query, sortOrder]);
  const visibleItems = useMemo(() => result.slice(0, visibleCount), [result, visibleCount]);

  const divisionSummary = useMemo(() => {
    const counts = new Map<Fatwa["category"], number>();
    for (const item of FATAWA) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    const div1 =
      (counts.get("Worship") ?? 0) +
      (counts.get("Marriage & Divorce") ?? 0) +
      (counts.get("Belief & Conduct") ?? 0);
    const div2 =
      (counts.get("Transactions") ?? 0) +
      (counts.get("Inheritance & Wills") ?? 0);
    return { div1, div2, total: FATAWA.length };
  }, []);

  const updateArchiveUrl = (nextQuery: string, nextCategory: "All" | Fatwa["category"]) => {
    const params = new URLSearchParams();
    if (nextQuery) params.set("q", nextQuery);
    if (nextCategory !== "All") params.set("category", nextCategory);
    const suffix = params.toString();
    setLocation(suffix ? `/fatawa?${suffix}` : "/fatawa");
  };
  const submitArchiveSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateArchiveUrl(query.trim(), category);
  };
  const selectCategory = (nextCategory: "All" | Fatwa["category"]) => {
    setCategory(nextCategory);
    updateArchiveUrl(query.trim(), nextCategory);
  };
  const clearArchiveSearch = () => {
    setQuery("");
    setCategory("All");
    setLocation("/fatawa");
  };
  const text = language === "ur" ? {
    eyebrow: "فتاویٰ کی فہرست", title: "مرتب شرعی رہنمائی", description: "موضوع، فتویٰ نمبر یا عنوان کے ذریعے اصل فتاویٰ تلاش کریں۔ ہر اندراج کے ساتھ اصل پی ڈی ایف دستاویز دستیاب ہے۔", all: "تمام موضوعات", search: "عنوان یا فتویٰ نمبر تلاش کریں", results: "فتاویٰ", more: "مکمل رہنمائی پڑھیں", original: "اصل پی ڈی ایف کھولیں", preview: "صفحے پر پی ڈی ایف دیکھیں", noResults: "آپ کی تلاش کے مطابق کوئی فتویٰ نہیں ملا۔", note: "نوٹ: ہر اندراج دارالافتاء کی فراہم کردہ اصل پی ڈی ایف دستاویز سے منسلک ہے۔ ذاتی یا پیچیدہ معاملے میں مکمل تفصیلات کے ساتھ مستند مفتی سے رجوع ضروری ہے۔"
  } : {
    eyebrow: "FATWA LIBRARY", title: "Published scholarly guidance", description: "Find original fatwas by subject, fatwa number, or title. Every catalogue entry links to its supplied original PDF document.", all: "All subjects", search: "Search by title or fatwa number", results: "fatawa", more: "Read record", original: "Open original PDF", preview: "Preview PDF inline", noResults: "No fatawa matched your search.", note: "Important: Every record links to its original PDF document. A qualified mufti should review personal or case-specific matters with complete circumstances."
  };
  return <SiteShell><main>
    <section className="page-hero"><div className="page-hero-pattern" /><div className="relative mx-auto max-w-[1360px] px-5 py-18 sm:px-8 sm:py-24"><p className="font-urdu text-xl text-[#DCEBFA]">دارالافتاء ارشاد السائلین</p><h1 className="mt-5 max-w-3xl font-display text-5xl leading-tight text-white sm:text-7xl">{text.title}</h1><p className="mt-5 max-w-2xl font-sans text-sm leading-7 text-white/75 sm:text-base">{text.description}</p></div></section>
    <section className="relative bg-[#F4F8FC] dark:bg-[#081B33] px-5 py-16 sm:px-8 lg:py-22"><div className="mx-auto max-w-[1240px]"><div className="archive-introduction"><SectionHeading eyebrow={text.eyebrow} title={language === "ur" ? "فتاویٰ تلاش کریں" : "Explore published fatawa"} /><p className="archive-introduction-note">{language === "ur" ? "محفوظ شدہ علمی رہنمائی · موضوع، نمبر یا عنوان سے تلاش کریں" : "A considered public archive · Search by topic, reference, or title"}</p></div>
      <div className="mt-8 space-y-2" dir={language === "ur" ? "rtl" : "ltr"}>
        <div ref={divSummaryRef} {...divSummarySpecular} className="grid gap-3 sm:grid-cols-3">
          <div className="liquid-glass liquid-specular-track relative rounded-2xl border border-[#2878D0]/22 dark:border-white/14 px-5 py-3.5">
            <div className="relative z-10 flex items-center justify-between gap-2">
              <p className="font-sans text-[10px] font-bold uppercase tracking-[0.14em] text-[#2878D0] dark:text-[#93C5FD]">
                {language === "ur" ? "کل محفوظ فتاویٰ" : "TOTAL INDEXED ARCHIVE"}
              </p>
              <button
                type="button"
                onClick={() => setShowCountInfo((prev) => !prev)}
                aria-expanded={showCountInfo}
                aria-label={language === "ur" ? "تقسیم کی وضاحت" : "Explain division totals"}
                className="apple-press-btn text-[#123B66] dark:text-[#93C5FD] hover:opacity-80"
              >
                <Info className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="relative z-10 mt-1 font-mono text-xl font-bold text-[#172B45] dark:text-white">
              {divisionSummary.total} {language === "ur" ? "مصدقہ پی ڈی ایف" : "Verified PDFs"}
            </p>
          </div>
          <div className="liquid-glass rounded-2xl border border-[#2878D0]/22 dark:border-white/14 px-5 py-3.5">
            <p className="font-sans text-[10px] font-bold uppercase tracking-[0.14em] text-[#123B66] dark:text-[#93C5FD]">
              {language === "ur" ? "حصہ اوّل · عبادات، عقائد و عائلی امور" : "DIVISION I · WORSHIP, FAITH & FAMILY"}
            </p>
            <p className="mt-1 font-mono text-xl font-bold text-[#172B45] dark:text-white">
              {divisionSummary.div1} {language === "ur" ? "فتاویٰ" : "Rulings"}
            </p>
          </div>
          <div className="liquid-glass rounded-2xl border border-[#2878D0]/22 dark:border-white/14 px-5 py-3.5">
            <p className="font-sans text-[10px] font-bold uppercase tracking-[0.14em] text-[#123B66] dark:text-[#93C5FD]">
              {language === "ur" ? "حصہ دوم · معاملات، تجارت و وراثت" : "DIVISION II · FINANCE, TRADE & ESTATES"}
            </p>
            <p className="mt-1 font-mono text-xl font-bold text-[#172B45] dark:text-white">
              {divisionSummary.div2} {language === "ur" ? "فتاویٰ" : "Rulings"}
            </p>
          </div>
        </div>
        {showCountInfo && (
          <p className="liquid-glass rounded-xl border border-[#2878D0]/28 px-4 py-2.5 font-sans text-xs text-[#172B45] dark:text-white/85">
            {language === "ur"
              ? `مکمل فہرست (${divisionSummary.total}) دو موضوعاتی حصوں میں تقسیم ہے: حصہ اوّل ${divisionSummary.div1} + حصہ دوم ${divisionSummary.div2} = ${divisionSummary.total} فتاویٰ۔`
              : `All ${divisionSummary.total} published rulings span 5 subject categories across 2 divisions: Division I (${divisionSummary.div1}) + Division II (${divisionSummary.div2}) = ${divisionSummary.total}.`}
          </p>
        )}
      </div>
      <div className="archive-tools mt-8 grid gap-4 lg:grid-cols-[1fr_auto]"><form ref={searchBarRef} {...searchBarSpecular} onSubmit={submitArchiveSearch} className="archive-search liquid-specular-track flex h-13 items-center gap-3 px-2"><Search className="relative z-10 h-5 w-5 shrink-0 text-[#123B66] dark:text-[#93C5FD]"/><input aria-label={text.search} value={query} onChange={(event) => setQuery(event.target.value)} placeholder={text.search} className="relative z-10 min-w-0 flex-1 bg-transparent font-sans text-sm text-[#172B45] dark:text-white outline-none placeholder:text-[#4A6282]/70 dark:placeholder:text-white/45"/>{query && <button type="button" onClick={clearArchiveSearch} className="archive-clear-search apple-press-btn relative z-10" aria-label={language === "ur" ? "تلاش صاف کریں" : "Clear search"}><X className="h-3.5 w-3.5" /></button>}<button type="submit" className="apple-press-btn relative z-10 grid h-8 w-8 shrink-0 place-items-center text-[#123B66] dark:text-[#93C5FD] transition hover:text-[#2878D0]" aria-label={text.search}><ArrowUpRight className="h-4 w-4" /></button></form><div className="archive-filter-group flex flex-wrap items-center gap-2"><Filter className="ml-2 h-4 w-4 text-[#123B66] dark:text-[#93C5FD]"/>{(["All" as const, ...categories]).map((option) => <button key={option} onClick={() => selectCategory(option)} aria-pressed={category === option} className={`filter-pill apple-press-btn ${category === option ? "filter-pill-active" : ""}`}>{option === "All" ? text.all : FATWA_CATEGORY_LABELS[option][language]}</button>)}<label className="inline-flex items-center gap-1.5 rounded-xl border border-[#2878D0]/24 dark:border-white/15 bg-white/85 dark:bg-[#0D2340]/85 px-2.5 py-1.5 text-xs text-[#172B45] dark:text-white"><ArrowUpDown className="h-3.5 w-3.5 text-[#123B66] dark:text-[#93C5FD]" /><select aria-label={language === "ur" ? "ترتیب" : "Sort rulings"} value={sortOrder} onChange={(e) => setSortOrder(e.target.value as SortOrder)} className="bg-transparent font-sans text-xs font-semibold outline-none"><option value="reference">{language === "ur" ? "ترتیب: حوالہ" : "Order: Reference"}</option><option value="newest">{language === "ur" ? "تازہ ترین سال" : "Newest Year"}</option><option value="oldest">{language === "ur" ? "قدیم ترین سال" : "Oldest Year"}</option><option value="title">{language === "ur" ? "عنوان (الف-ی)" : "Title (A–Z)"}</option></select></label></div></div>
      <div className="archive-result-bar mt-7" aria-live="polite"><span className="archive-result-count">{result.length} {text.results}</span>{query && <span className="archive-result-query">{language === "ur" ? "تلاش:" : "Searching:"} <b>{query}</b></span>}<span className="hidden sm:block">{language === "ur" ? `دکھائے گئے: ${visibleItems.length} از ${result.length}` : `Showing ${visibleItems.length} of ${result.length}`}</span></div>
      <div className="fatwa-library-record-list mt-6">{visibleItems.map((fatwa, index) => {
        const localized = localizeFatwa(fatwa, language);
        return <article className="fatwa-library-record" key={fatwa.slug}><div className="fatwa-library-index"><span className="fatwa-library-seal">۞</span><span className="fatwa-library-number">{fatwa.number}</span><span className="fatwa-library-order">{String(index + 1).padStart(2, "0")}</span></div><div className="fatwa-library-main"><Link href={`/fatawa/${fatwa.slug}`} className="fatwa-library-record-link" lang={language} dir={language === "ur" ? "rtl" : "ltr"}><div className="flex items-start justify-between gap-5"><p className={language === "ur" ? "fatwa-library-urdu-title" : "fatwa-library-english-title"}>{localized.title}</p><ArrowUpRight className="mt-2 h-5 w-5 shrink-0 text-[#2878D0] dark:text-[#93C5FD]" /></div><div className="fatwa-library-rule">۞</div><p className="fatwa-library-summary">{localized.question}</p><div className="fatwa-library-meta"><span>{localized.category}</span><span>{localized.date}</span><span>{getTranslationStatusLabel(localized.reviewStatus, language)}</span></div></Link></div><div className="fatwa-library-action"><p>{language === "ur" ? "اصل ماخذ" : "SOURCE PDF"}</p><a href={fatwa.pdfUrl} target="_blank" rel="noreferrer" className="fatwa-library-pdf-link apple-press-btn"><FileText className="h-4 w-4" />{text.original}<ExternalLink className="h-3.5 w-3.5" /></a><button type="button" onClick={() => setPreviewFatwa(fatwa)} className="apple-press-btn mt-2 inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-[#123B66] dark:text-[#DCEBFA] hover:underline"><Eye className="h-3.5 w-3.5" /><span>{text.preview}</span></button></div></article>;
      })}</div>
      {visibleCount < result.length && (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <motion.button
            type="button"
            whileTap={prefersReducedMotion ? undefined : { scale: 0.968 }}
            transition={APPLE_SPRING_TACTILE}
            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            className="apple-press-btn inline-flex items-center gap-2 rounded-xl border border-[#123B66] bg-[#123B66] px-6 py-2.5 font-sans text-xs font-bold uppercase tracking-wider text-white transition hover:border-[#2878D0] hover:bg-[#2878D0]"
          >
            <span>
              {language === "ur"
                ? `مزید ${Math.min(PAGE_SIZE, result.length - visibleCount)} فتاویٰ دیکھیں`
                : `Show ${Math.min(PAGE_SIZE, result.length - visibleCount)} More`}
            </span>
          </motion.button>
          <motion.button
            type="button"
            whileTap={prefersReducedMotion ? undefined : { scale: 0.968 }}
            transition={APPLE_SPRING_TACTILE}
            onClick={() => setVisibleCount(result.length)}
            className="apple-press-btn inline-flex items-center gap-2 rounded-xl border border-[#2878D0]/28 dark:border-white/20 bg-white/85 dark:bg-[#0D2340]/85 px-5 py-2.5 font-sans text-xs font-semibold text-[#172B45] dark:text-white transition hover:border-[#2878D0]"
          >
            <span>{language === "ur" ? `تمام ${result.length} دکھائیں` : `Show all ${result.length}`}</span>
          </motion.button>
        </div>
      )}
      {!result.length && <div className="archive-empty-state mt-8" role="status"><div><span className="archive-empty-seal">۞</span><FileText className="mx-auto mt-3 h-7 w-7 text-[#2878D0] dark:text-[#93C5FD]"/><p className="mt-4 font-sans text-sm text-[#4A6282] dark:text-white/80">{text.noResults}</p><div className="mt-4 flex flex-wrap items-center justify-center gap-3"><button type="button" onClick={clearArchiveSearch} className="archive-empty-action apple-press-btn">{language === "ur" ? "تمام فتاویٰ دیکھیں" : "View all fatawa"}</button><Link href="/ask-fatwa" className="apple-press-btn inline-flex items-center gap-1.5 rounded-xl border border-[#123B66]/35 px-4 py-2 font-sans text-xs font-semibold text-[#123B66] dark:border-[#93C5FD]/40 dark:text-[#DCEBFA]">{language === "ur" ? "نیا سوال پوچھیں" : "Ask a Fatwa"}<ArrowUpRight className="h-3.5 w-3.5" /></Link></div></div></div>}
      <aside className="liquid-glass mt-12 rounded-2xl border border-[#2878D0]/24 p-6 font-sans text-sm leading-7 text-[#172B45] dark:text-white/85">{text.note}</aside>
    </div></section>

    <AppleSheetModal
      isOpen={Boolean(previewFatwa)}
      onClose={() => setPreviewFatwa(null)}
      maxWidthClass="max-w-4xl"
      dir={language === "ur" ? "rtl" : "ltr"}
      ariaLabel={previewFatwa ? localizeFatwa(previewFatwa, language).title : "PDF Preview"}
    >
      {previewFatwa && (
        <div className="liquid-glass-strong flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-[#93C5FD]/40">
          <div className="flex items-center justify-between gap-4 border-b border-[#2878D0]/18 dark:border-white/12 px-5 py-3.5" dir={language === "ur" ? "rtl" : "ltr"}>
            <div className="min-w-0">
              <p className="font-mono text-xs font-bold text-[#123B66] dark:text-[#93C5FD]">
                #{previewFatwa.number} · {previewFatwa.date}
              </p>
              <p className="truncate font-sans text-sm font-semibold text-[#172B45] dark:text-white">
                {localizeFatwa(previewFatwa, language).title}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Link
                href={`/fatawa/${previewFatwa.slug}`}
                onClick={() => setPreviewFatwa(null)}
                className="apple-press-btn inline-flex items-center gap-1 rounded-xl border border-[#123B66]/30 px-3 py-1.5 font-sans text-xs font-semibold text-[#123B66] dark:border-[#93C5FD]/40 dark:text-[#DCEBFA]"
              >
                <span>{text.more}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <a
                href={previewFatwa.pdfUrl}
                target="_blank"
                rel="noreferrer"
                className="apple-press-btn inline-flex items-center gap-1 rounded-xl bg-[#2878D0] px-3 py-1.5 font-sans text-xs font-bold text-white transition hover:bg-[#1E66B8]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>{language === "ur" ? "نیا ٹیب" : "New tab"}</span>
              </a>
              <button
                type="button"
                onClick={() => setPreviewFatwa(null)}
                className="apple-press-btn rounded-xl border border-[#2878D0]/20 dark:border-white/15 p-1.5 text-[#4A6282] dark:text-white/75"
                aria-label="Close PDF preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <iframe
            src={previewFatwa.pdfUrl}
            title={`Fatwa ${previewFatwa.number} PDF Preview`}
            className="h-[72vh] w-full border-0 bg-white"
          />
        </div>
      )}
    </AppleSheetModal>
  </main></SiteShell>;
}
