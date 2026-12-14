import { ArrowLeft, ArrowRight, ArrowUpRight, Filter, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { localizedPostValue } from "@/components/DailyPostContent";
import SiteShell, { SectionHeading, useLanguage } from "@/components/SiteShell";
import { dailyPostsApi, useDailyPostCategories, type DailyPostPage } from "@/data/dailyPostsApi";

const emptyPage: DailyPostPage = { items: [], page: 1, pageSize: 9, total: 0 };

function formatDate(value: string | null, language: "ur" | "en") {
  if (!value) return "";
  return new Intl.DateTimeFormat(language === "ur" ? "ur-PK" : "en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(value));
}

export default function DailyPosts() {
  const { language } = useLanguage();
  const urdu = language === "ur";
  const [, setLocation] = useLocation();
  const search = useSearch();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const [query, setQuery] = useState(params.get("q") || "");
  const [category, setCategory] = useState(params.get("category") || "");
  const [sort, setSort] = useState<"newest" | "oldest">(params.get("sort") === "oldest" ? "oldest" : "newest");
  const [page, setPage] = useState(Math.max(1, Number(params.get("page")) || 1));
  const [result, setResult] = useState<DailyPostPage>(emptyPage);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const { categories } = useDailyPostCategories();
  const text = urdu ? {
    eyebrow: "روزانہ پیغامات", title: "روزانہ اسلامی رہنمائی", description: "یاددہانیاں، اعلانات اور مفید اسلامی علم باوقار اور آسان مطالعے کے لیے مرتب کیا گیا ہے۔", search: "عنوان یا متن تلاش کریں", all: "تمام موضوعات", newest: "تازہ ترین", oldest: "قدیم ترین", read: "مکمل پوسٹ پڑھیں", noResults: "آپ کی تلاش کے مطابق کوئی روزانہ پیغام نہیں ملا۔", clear: "فلٹر صاف کریں", count: "پوسٹس", page: "صفحہ",
  } : {
    eyebrow: "DAILY POSTS", title: "Daily Islamic guidance", description: "Thoughtful reminders, announcements, and beneficial Islamic knowledge presented for clear everyday reading.", search: "Search titles and content", all: "All categories", newest: "Newest first", oldest: "Oldest first", read: "Read more", noResults: "No Daily Posts matched your search.", clear: "Clear filters", count: "posts", page: "Page",
  };
  const load = async (nextPage = page, nextQuery = query, nextCategory = category, nextSort = sort) => {
    setLoading(true); setFailed(false);
    try { setResult(await dailyPostsApi.list({ page: nextPage, pageSize: 9, q: nextQuery || undefined, category: nextCategory || undefined, sort: nextSort })); }
    catch { setFailed(true); }
    finally { setLoading(false); }
  };
  useEffect(() => {
    const nextQuery = params.get("q") || "";
    const nextCategory = params.get("category") || "";
    const nextSort = params.get("sort") === "oldest" ? "oldest" : "newest";
    const nextPage = Math.max(1, Number(params.get("page")) || 1);
    setQuery(nextQuery);
    setCategory(nextCategory);
    setSort(nextSort);
    setPage(nextPage);
    void load(nextPage, nextQuery, nextCategory, nextSort);
  }, [params]);
  const updateLocation = (next: { page?: number; query?: string; category?: string; sort?: "newest" | "oldest" }) => {
    const values = new URLSearchParams();
    const nextQuery = next.query ?? query; const nextCategory = next.category ?? category; const nextSort = next.sort ?? sort; const nextPage = next.page ?? 1;
    if (nextQuery) values.set("q", nextQuery); if (nextCategory) values.set("category", nextCategory); if (nextSort === "oldest") values.set("sort", nextSort); if (nextPage > 1) values.set("page", String(nextPage));
    const suffix = values.toString(); setLocation(`/daily-posts${suffix ? `?${suffix}` : ""}`);
  };
  const submit = (event: React.FormEvent) => { event.preventDefault(); setPage(1); updateLocation({ page: 1 }); void load(1); };
  const clear = () => { setQuery(""); setCategory(""); setSort("newest"); setPage(1); setLocation("/daily-posts"); void load(1, "", "", "newest"); };
  const totalPages = Math.max(1, Math.ceil(result.total / result.pageSize));
  return <SiteShell><main>
    <section className="page-hero"><div className="page-hero-pattern" /><div className="relative mx-auto max-w-[1360px] px-5 py-18 sm:px-8 sm:py-24" dir={urdu ? "rtl" : "ltr"}><p lang="ur" dir="rtl" className={urdu ? "urdu-h3 text-[#DCEBFA]" : "urdu-h3 text-left text-[#DCEBFA]"}>دارالافتاء ارشاد السائلین</p><h1 className={urdu ? "mt-5 max-w-3xl urdu-display text-white" : "mt-5 max-w-3xl font-display text-5xl leading-tight text-white sm:text-7xl"}>{text.title}</h1><p className={urdu ? "mt-5 max-w-2xl urdu-body text-white/80" : "mt-5 max-w-2xl font-sans text-sm leading-7 text-white/75 sm:text-base"}>{text.description}</p></div></section>
    <section className="bg-[#F4F8FC] dark:bg-[#081B33] px-5 py-16 sm:px-8 lg:py-22"><div className="mx-auto max-w-[1240px]"><SectionHeading eyebrow={text.eyebrow} title={urdu ? "آج کا علمی انتخاب" : "Read the latest posts"} description={urdu ? "تلاش، موضوع اور تاریخ کے ذریعے مفید مواد تک رسائی حاصل کریں۔" : "Search by content, refine by category, and read published material at your own pace."} /><div className="mt-10 grid gap-4 lg:grid-cols-[1fr_auto_auto]"><form onSubmit={submit} className="archive-search flex min-h-14 items-center gap-3 px-3"><Search className="h-5 w-5 shrink-0 text-[#123B66] dark:text-[#93C5FD]"/><input aria-label={text.search} value={query} onChange={event => setQuery(event.target.value)} placeholder={text.search} className={`min-w-0 flex-1 bg-transparent text-[#172B45] dark:text-white outline-none placeholder:text-[#4A6282]/70 ${urdu ? "urdu-body py-1.5" : "font-sans text-sm"}`}/>{query && <button type="button" onClick={() => setQuery("")} className="archive-clear-search" aria-label={text.clear}><X className="h-3.5 w-3.5"/></button>}<button type="submit" className="grid h-9 w-9 shrink-0 place-items-center text-[#123B66] dark:text-[#93C5FD] transition hover:text-[#2878D0]" aria-label={text.search}><ArrowUpRight className={`h-4 w-4 ${urdu ? "-scale-x-100" : ""}`}/></button></form><label className="flex items-center gap-2 rounded-xl border border-[#2878D0]/24 dark:border-white/15 bg-white/85 dark:bg-[#0D2340]/85 backdrop-blur-xl px-3"><Filter className="h-4 w-4 shrink-0 text-[#123B66] dark:text-[#93C5FD]"/><select value={category} onChange={event => { const value = event.target.value; setCategory(value); setPage(1); updateLocation({ category: value, page: 1 }); void load(1, query, value); }} className={`min-w-0 bg-transparent py-2.5 text-[#172B45] dark:text-white outline-none ${urdu ? "urdu-label" : "font-sans text-sm"}`}><option value="">{text.all}</option>{categories.map(item => <option value={item.slug} key={item.id}>{urdu ? item.nameUr || item.nameAr || item.nameEn : item.nameEn}</option>)}</select></label><select value={sort} onChange={event => { const value = event.target.value as "newest" | "oldest"; setSort(value); setPage(1); updateLocation({ sort: value, page: 1 }); void load(1, query, category, value); }} className={`rounded-xl border border-[#2878D0]/24 dark:border-white/15 bg-white/85 dark:bg-[#0D2340]/85 backdrop-blur-xl px-3 py-2.5 text-[#172B45] dark:text-white outline-none ${urdu ? "urdu-label" : "font-sans text-sm"}`}><option value="newest">{text.newest}</option><option value="oldest">{text.oldest}</option></select></div>
      <div className="archive-result-bar mt-7" aria-live="polite"><span className="archive-result-count">{result.total} {text.count}</span>{(query || category || sort === "oldest") && <button type="button" onClick={clear} className="archive-empty-action">{text.clear}</button>}</div>
      {loading ? <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <div key={index} className="h-72 animate-pulse rounded-2xl border border-[#2878D0]/18 dark:border-white/10 bg-white/80 dark:bg-[#0D2340]/80" />)}</div> : failed ? <div className="archive-empty-state mt-8"><p className={urdu ? "urdu-body text-center" : ""}>{urdu ? "روزانہ پوسٹس ابھی دستیاب نہیں ہیں۔" : "Daily Posts are temporarily unavailable."}</p></div> : result.items.length ? <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{result.items.map(post => <article key={post.id} className="liquid-card-interactive group flex min-h-[340px] flex-col overflow-hidden rounded-2xl border border-[#2878D0]/22 dark:border-white/15 bg-white/85 dark:bg-[#0D2340]/85 backdrop-blur-xl shadow-[0_14px_34px_rgba(10,25,47,0.06)]"><Link href={`/daily-posts/${post.slug}`} className="block">{post.featuredImageUrl ? <img src={post.featuredImageUrl} alt={localizedPostValue(post, "featuredImageAlt", language) || localizedPostValue(post, "title", language)} className="h-44 w-full object-cover" loading="lazy" /> : <div className="flex h-28 items-center justify-center bg-[#EDF4FB] dark:bg-[#0A192F] font-arabic text-3xl text-[#2878D0] dark:text-[#93C5FD]">۞</div>}</Link><div className="flex flex-1 flex-col p-6"><div className={`flex flex-wrap items-center gap-2 font-bold text-[#2878D0] dark:text-[#93C5FD] ${urdu ? "urdu-label" : "font-sans text-[10px] uppercase tracking-[.13em]"}`}><span>{post.category ? (urdu ? post.category.nameUr || post.category.nameAr || post.category.nameEn : post.category.nameEn) : (urdu ? "عمومی" : "General")}</span><span className="text-[#2878D0]/60 dark:text-[#93C5FD]/60">·</span><span>{formatDate(post.publishedAt, language)}</span></div><h2 className={urdu ? "mt-4 urdu-h3 text-[#172B45] dark:text-white" : "mt-4 font-display text-3xl leading-tight text-[#172B45] dark:text-white"}><Link href={`/daily-posts/${post.slug}`}>{localizedPostValue(post, "title", language)}</Link></h2><p className={urdu ? "mt-4 line-clamp-3 urdu-body pb-1 text-[#4A6282] dark:text-white/75" : "mt-4 line-clamp-3 font-sans text-sm leading-7 text-[#4A6282] dark:text-white/75"}>{localizedPostValue(post, "excerpt", language) || localizedPostValue(post, "content", language)}</p><Link href={`/daily-posts/${post.slug}`} className={`mt-auto inline-flex items-center gap-2 pt-6 font-bold text-[#123B66] dark:text-[#DCEBFA] transition hover:text-[#2878D0] ${urdu ? "urdu-btn" : "font-sans text-xs uppercase tracking-[.13em]"}`}>{text.read}<ArrowUpRight className={`h-4 w-4 shrink-0 ${urdu ? "-scale-x-100" : ""}`}/></Link></div></article>)}</div> : <div className="archive-empty-state mt-8"><p className={urdu ? "urdu-body text-center" : ""}>{text.noResults}</p><button type="button" onClick={clear} className="archive-empty-action">{text.clear}</button></div>}
      {totalPages > 1 && <nav className="mt-10 flex items-center justify-center gap-4" aria-label={urdu ? "صفحہ بندی" : "Pagination"}><button type="button" onClick={() => { const next = Math.max(1, result.page - 1); setPage(next); updateLocation({ page: next }); void load(next); }} disabled={result.page <= 1} className="rounded-xl border border-[#2878D0]/28 dark:border-white/20 bg-white/85 dark:bg-[#0D2340]/85 p-3 text-[#123B66] dark:text-[#DCEBFA] disabled:opacity-40">{urdu ? <ArrowRight className="h-4 w-4"/> : <ArrowLeft className="h-4 w-4"/>}</button><span className={`text-[#4A6282] dark:text-white/75 ${urdu ? "urdu-label" : "font-sans text-sm"}`}>{text.page} {result.page} / {totalPages}</span><button type="button" onClick={() => { const next = Math.min(totalPages, result.page + 1); setPage(next); updateLocation({ page: next }); void load(next); }} disabled={result.page >= totalPages} className="rounded-xl border border-[#2878D0]/28 dark:border-white/20 bg-white/85 dark:bg-[#0D2340]/85 p-3 text-[#123B66] dark:text-[#DCEBFA] disabled:opacity-40">{urdu ? <ArrowLeft className="h-4 w-4"/> : <ArrowRight className="h-4 w-4"/>}</button></nav>}
    </div></section>
  </main></SiteShell>;
}
