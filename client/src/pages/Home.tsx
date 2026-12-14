/**
 * Deep Blue Sanctuary & Apple iOS Liquid Glass Edition
 * Blends authentic Islamic geometry, Deep Ocean Blue & Midnight Navy with
 * Apple-inspired Liquid Glass translucency, smooth motion, and bilingual scholarly authority.
 */
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  CalendarDays,
  Check,
  Copy,
  GraduationCap,
  Mail,
  MessageCircle,
  Phone,
  Radio,
  ScrollText,
  Search,
  UsersRound,
  Youtube,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";
import SiteShell, { SectionHeading, useLanguage } from "@/components/SiteShell";
import {
  APPLE_EASE,
  APPLE_SPRING_TACTILE,
  AppleScrollReveal,
  useSpecularPointer,
} from "@/lib/appleMotion";
import { FATAWA } from "@/data/fatawa";
import { useInstitutionalDate } from "@/data/institutionalDateApi";
import { usePublishedScholars } from "@/data/scholarsApi";
import { dailyPostsApi, type DailyPost } from "@/data/dailyPostsApi";

// Core Redesign Components
import { CategoryTiltGrid } from "@/components/CategoryTiltGrid";
import { TrendingFatwasSection } from "@/components/TrendingFatwasSection";
import { AskMuftiStepper } from "@/components/AskMuftiStepper";
import { LibraryBookShowcase } from "@/components/LibraryBookShowcase";
import { PrayerTimesWidget } from "@/components/PrayerTimesWidget";
import { CampusLocationMap } from "@/components/CampusLocationMap";
import { AnimatedNumber } from "@/components/AnimatedNumber";

const GeometricStarScene = lazy(() => import("@/components/GeometricStarScene"));

const heroImg = "/manus-storage/darul-ifta-hero-courtyard_6ff59e90.jpg";
const libraryImg = "/manus-storage/darul-ifta-library_bc806dd9.jpg";
const logoImg = "/manus-storage/darul-ifta-logo-transparent_c2993680.png";
const onlineBayanUrl = "https://faisal-hayat.mixlr.com/events/5246475?utm_source=new_broadcast_alert&utm_medium=email&utm_campaign=alert";
const whatsappChannelUrl = "https://whatsapp.com/channel/0029VaCc5dK7T8bclVGHu20Q";
const youtubeChannelUrl = "https://www.youtube.com/@MuftiFaisalHayat";

const TYPING_QUERIES = [
  "سونے اور چاندی پر زکوٰۃ کا نصاب...",
  "کرپٹو کرنسی اور آن لائن ٹریڈنگ کا شرعی حکم...",
  "ملازمت میں دیے جانے والے تحائف اور رشوت...",
  "حالتِ غصہ میں طلاق اور رجوع کے مسائل...",
  "آن لائن کاروبار اور دراز پر ای کامرس کے اصول...",
];

const POPULAR_TAGS = [
  { ur: "نماز و طہارت", en: "Salah & Taharah", q: "نماز" },
  { ur: "زکوٰۃ و صدقات", en: "Zakat Rules", q: "زکوٰۃ" },
  { ur: "نکاح و طلاق", en: "Nikah & Talaq", q: "طلاق" },
  { ur: "اسلامی بینکاری", en: "Islamic Banking", q: "بینک" },
  { ur: "کرپٹو کرنسی", en: "Cryptocurrency", q: "کرپٹو" },
  { ur: "حلال و حرام", en: "Halal & Haram", q: "حلال" },
];

function IslamicDate() {
  const { language } = useLanguage();
  const { status, loading, failed } = useInstitutionalDate();
  const urdu = language === "ur";
  const date = status?.hijri[language];
  const gregorian = status?.gregorian[language];
  const sourceState = status?.verification.status;
  const maghribTime = status?.maghrib.time
    ? status.maghrib.time
        .split(":")
        .map((part) =>
          new Intl.NumberFormat("ur-PK-u-nu-arabext", {
            minimumIntegerDigits: 2,
            useGrouping: false,
          }).format(Number(part))
        )
        .join(":")
    : undefined;

  const { ref: dateRef, handlers: dateSpecular } = useSpecularPointer<HTMLDivElement>();

  return (
    <div ref={dateRef} {...dateSpecular} className="date-card liquid-specular-track" aria-live="polite">
      <div className="date-icon">
        <CalendarDays className="h-5 w-5" />
      </div>
      <div>
        <p className={urdu ? "urdu-label font-semibold text-[#4A6282] dark:text-[#93C5FD]" : "font-sans text-[10px] font-bold uppercase tracking-[0.15em] text-[#4A6282] dark:text-[#93C5FD]"}>
          {urdu ? "کراچی کی اسلامی تاریخ" : "Karachi Islamic date"}
        </p>
        <p className={urdu ? "mt-1 urdu-h3 text-[#172B45] dark:text-white" : "mt-1 font-display text-xl text-[#172B45] dark:text-white"}>
          {date || (urdu ? "تاریخ ہم آہنگ کی جا رہی ہے" : "Synchronizing date")}
        </p>
        <p className={urdu ? "mt-1 urdu-label text-[#4A6282] dark:text-white/70" : "mt-1 font-sans text-xs text-[#4A6282] dark:text-white/65"}>
          {gregorian ? `${gregorian} · ${urdu ? "کراچی" : "Karachi"}` : urdu ? "کراچی · ایشیا/کراچی" : "Karachi · Asia/Karachi"}
        </p>
        <p className={urdu ? "mt-1 urdu-label text-[#4A6282]/90 dark:text-white/60" : "mt-1 font-sans text-[10px] leading-4 text-[#4A6282]/85 dark:text-white/55"}>
          {status
            ? urdu
              ? `مغرب کے بعد تبدیلی · ${maghribTime}`
              : `Changes at Maghrib · ${status.maghrib.time}`
            : loading
            ? urdu
              ? "سرور سے تصدیق ہو رہی ہے"
              : "Verifying with server"
            : urdu
            ? "دوبارہ تصدیق کی کوشش ہو رہی ہے"
            : "Retrying verification"}
        </p>
        {sourceState === "source_mismatch" && (
          <p className={urdu ? "mt-1 urdu-label text-[#2878D0] dark:text-[#93C5FD]" : "mt-1 font-sans text-[10px] leading-4 text-[#2878D0] dark:text-[#93C5FD]"}>
            {urdu ? "تاریخ کا فرق درج کر لیا گیا ہے" : "Date discrepancy logged"}
          </p>
        )}
        {sourceState === "manual_override" && (
          <p className={urdu ? "mt-1 urdu-label text-[#123B66] dark:text-[#DCEBFA]" : "mt-1 font-sans text-[10px] leading-4 text-[#123B66] dark:text-[#DCEBFA]"}>
            {urdu ? "ادارتی تاریخ کا فیصلہ نافذ ہے" : "Official date decision applied"}
          </p>
        )}
        {failed && status && (
          <p className={urdu ? "mt-1 urdu-label text-[#2878D0] dark:text-[#93C5FD]" : "mt-1 font-sans text-[10px] leading-4 text-[#2878D0] dark:text-[#93C5FD]"}>
            {urdu ? "آخری تصدیق شدہ تاریخ دکھائی جا رہی ہے" : "Showing the last verified date"}
          </p>
        )}
      </div>
    </div>
  );
}

function LatestDailyPosts() {
  const { language } = useLanguage();
  const urdu = language === "ur";
  const [posts, setPosts] = useState<DailyPost[]>([]);

  useEffect(() => {
    let active = true;
    dailyPostsApi.list({ pageSize: 3 })
      .then((result) => {
        if (active) setPosts(result.items);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  if (!posts.length) return null;

  const local = (post: DailyPost, field: "title" | "excerpt") =>
    language === "ur"
      ? post[`${field}Ur`] || post[`${field}Ar`] || post[`${field}En`] || ""
      : post[`${field}En`] || post[`${field}Ur`] || post[`${field}Ar`] || "";

  const date = (value: string | null) =>
    value
      ? new Intl.DateTimeFormat(language === "ur" ? "ur-PK" : "en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }).format(new Date(value))
      : "";

  return (
    <section className="relative overflow-hidden bg-[#EDF4FB] dark:bg-[#0A192F] px-5 py-20 sm:px-8 lg:py-28" id="daily-posts">
      <div className="mx-auto max-w-[1360px]">
        <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow={urdu ? "روزانہ پوسٹس" : "DAILY POSTS"}
            title={urdu ? "تازہ اسلامی پیغامات" : "Latest Daily Posts"}
            description={
              urdu
                ? "روزانہ یاددہانی، اعلانات اور مفید اسلامی علم باوقار مطالعے کے لیے۔"
                : "The newest published reminders, announcements, and beneficial Islamic knowledge."
            }
          />
          <Link href="/daily-posts" className="text-link">
            {urdu ? "تمام روزانہ پوسٹس" : "View all Daily Posts"}
            <ArrowUpRight className={`h-4 w-4 shrink-0 ${urdu ? "-scale-x-100" : ""}`} />
          </Link>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {posts.map((post, idx) => (
            <AppleScrollReveal key={post.id} delay={idx * 0.05} y={14}>
              <article className="liquid-glass liquid-card-interactive liquid-specular-track flex h-full min-h-[280px] flex-col justify-between rounded-2xl border border-[#2878D0]/22 dark:border-white/15 p-6">
                <div>
                  <div className={`flex items-center justify-between gap-3 text-[#2878D0] dark:text-[#93C5FD] ${urdu ? "urdu-label font-semibold" : "text-[11px] font-bold uppercase tracking-wider"}`}>
                    <span>
                      {post.category
                        ? urdu
                          ? post.category.nameUr || post.category.nameAr || post.category.nameEn
                          : post.category.nameEn
                        : urdu
                        ? "عمومی"
                        : "General"}
                    </span>
                    <span className={`text-[#4A6282] dark:text-white/60 ${urdu ? "urdu-label" : "font-mono text-xs"}`}>{date(post.publishedAt)}</span>
                  </div>

                  <h3 className={`mt-4 font-bold text-[#172B45] dark:text-white ${
                    urdu ? "urdu-h3" : "font-display text-2xl"
                  }`}>
                    {local(post, "title")}
                  </h3>

                  <p className={`mt-3 line-clamp-3 pb-1 text-[#4A6282] dark:text-white/75 ${
                    urdu ? "urdu-body" : "font-sans text-sm leading-relaxed"
                  }`}>
                    {local(post, "excerpt")}
                  </p>
                </div>

                <Link
                  href={`/daily-posts/${post.slug}`}
                  className={`apple-press-btn mt-6 inline-flex items-center gap-2 text-[#123B66] dark:text-[#DCEBFA] transition hover:text-[#2878D0] ${urdu ? "urdu-btn font-semibold" : "font-sans text-xs font-bold uppercase tracking-wider"}`}
                >
                  <span>{urdu ? "مکمل مطالعہ فرمائیں" : "Read Full Post"}</span>
                  <ArrowUpRight className={`h-4 w-4 shrink-0 ${urdu ? "-scale-x-100" : ""}`} />
                </Link>
              </article>
            </AppleScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { language } = useLanguage();
  const urdu = language === "ur";
  const [, setLocation] = useLocation();
  const { scholars } = usePublishedScholars();
  const prefersReducedMotion = useReducedMotion();
  const heroSectionRef = useRef<HTMLElement>(null);
  const { ref: heroSearchRef, handlers: heroSearchSpecular } = useSpecularPointer<HTMLDivElement>();
  const { ref: archiveBoxRef, handlers: archiveBoxSpecular } = useSpecularPointer<HTMLDivElement>();
  const { ref: donateBoxRef, handlers: donateBoxSpecular } = useSpecularPointer<HTMLDivElement>();

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroSectionRef,
    offset: ["start start", "end start"],
  });
  const heroBgY = useTransform(heroScrollProgress, [0, 1], [0, 72]);
  const heroWatermarkY = useTransform(heroScrollProgress, [0, 1], [0, 44]);

  const [heroSearch, setHeroSearch] = useState("");
  const [archiveSearch, setArchiveSearch] = useState("");
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % TYPING_QUERIES.length);
    }, 3800);
    return () => clearInterval(timer);
  }, []);

  const services = [
    {
      icon: BookOpenCheck,
      en: "Fatwa Service",
      ur: "فتویٰ سروس",
      descEn: "Guidance on religious questions in the light of the Qur’an, Sunnah, and recognised fiqh principles.",
      descUr: "شرعی مسائل میں قرآن و سنت اور معتبر فقہی اصولوں کی روشنی میں رہنمائی۔",
    },
    {
      icon: GraduationCap,
      en: "Islamic Education",
      ur: "اسلامی تعلیم",
      descEn: "Accessible learning that strengthens foundational Islamic understanding and informed practice.",
      descUr: "بنیادی اسلامی فہم اور باعمل زندگی کے لیے قابلِ رسائی دینی تعلیم۔",
    },
    {
      icon: ScrollText,
      en: "Publications",
      ur: "اشاعت و طباعت",
      descEn: "Articles, booklets, and scholarly resources prepared for useful everyday reference.",
      descUr: "مضامین، رسائل اور علمی مواد جو روزمرہ رہنمائی کے لیے مرتب کیا جاتا ہے۔",
    },
    {
      icon: UsersRound,
      en: "Scholarly Consultation",
      ur: "علمی مشاورت",
      descEn: "A clear route to seek responsible consultation from recognised scholars.",
      descUr: "مستند علماء سے ذمہ دار علمی مشاورت کے لیے واضح رابطہ۔",
    },
  ];

  const guidanceChannels = [
    {
      icon: Youtube,
      kicker: urdu ? "یوٹیوب چینل" : "YOUTUBE CHANNEL",
      title: urdu ? "مفتی فیصل حیات" : "Mufti Faisal Hayat",
      handle: "@MuftiFaisalHayat",
      description: urdu
        ? "مستند علمی بیانات، مختصر شرعی رہنمائی اور سوالات کے ویڈیو جوابات مفتی فیصل حیات کے سرکاری یوٹیوب چینل پر ملاحظہ کریں۔"
        : "Watch recorded scholarly discourses, Qur'anic reflections, and jurisprudential Q&A on the official Mufti Faisal Hayat YouTube channel.",
      cta: urdu ? "یوٹیوب چینل کھولیں" : "Open YouTube Channel",
      href: youtubeChannelUrl,
    },
    {
      icon: MessageCircle,
      kicker: urdu ? "واٹس ایپ چینل" : "WHATSAPP CHANNEL",
      title: urdu ? "مفتی فیصل حیات آفیشل" : "Mufti Faisal Hayat Official",
      handle: urdu ? "روزانہ پیغامات و اعلانات" : "Official Daily Updates",
      description: urdu
        ? "روزانہ شرعی رہنمائی، تازہ فتاویٰ کے خلاصے اور دارالافتاء کے سرکاری اعلانات براہِ راست واٹس ایپ چینل پر حاصل کریں۔"
        : "Follow verified daily religious reminders, institutional announcements, and links to newly published fatawa directly on WhatsApp.",
      cta: urdu ? "واٹس ایپ چینل کھولیں" : "Open WhatsApp Channel",
      href: whatsappChannelUrl,
    },
    {
      icon: Radio,
      kicker: urdu ? "براہِ راست نشریات" : "LIVE AUDIO STREAM",
      title: urdu ? "آن لائن بیان (Mixlr)" : "Online Bayan Broadcast",
      handle: urdu ? "براہِ راست دینی درس" : "Live Scholarly Gathering",
      description: urdu
        ? "دارالافتاء ارشاد السائلین کراچی کے ہفتہ وار بیانات اور علمی مجالس کو براہِ راست آڈیو نشریات کے ذریعے سماعت کریں۔"
        : "Tune in directly to scheduled live lectures, Ramadan discourses, and weekly spiritual sittings streamed from Karachi.",
      cta: urdu ? "آن لائن بیان سنیں" : "Listen to Online Bayan",
      href: onlineBayanUrl,
    },
  ];

  const copyValue = async (value: string, label: string, keyId?: string) => {
    if (!navigator.clipboard?.writeText) {
      toast.error(urdu ? `${label} نقل نہیں ہو سکا` : `Unable to copy ${label}`);
      return;
    }
    try {
      await navigator.clipboard.writeText(value);
      if (keyId) {
        setCopiedKey(keyId);
        window.setTimeout(() => {
          setCopiedKey((prev) => (prev === keyId ? null : prev));
        }, 1800);
      }
      toast.success(urdu ? `${label} نقل کر لیا گیا ہے` : `${label} copied`);
    } catch {
      toast.error(urdu ? `${label} نقل نہیں ہو سکا` : `Unable to copy ${label}`);
    }
  };

  const submitHeroSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = heroSearch.trim();
    setLocation(query ? `/fatawa?q=${encodeURIComponent(query)}` : "/fatawa");
  };

  const submitArchiveSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = archiveSearch.trim();
    setLocation(query ? `/fatawa?q=${encodeURIComponent(query)}` : "/fatawa");
  };

  return (
    <SiteShell>
      <main>
        {/* ================================================================= */}
        {/* HERO SECTION: Deep Ocean Blue Sanctuary + Liquid Glass Search     */}
        {/* ================================================================= */}
        <section ref={heroSectionRef} className="relative isolate min-h-[750px] overflow-hidden bg-[#081B33]" id="home">
          <motion.img
            style={prefersReducedMotion ? undefined : { y: heroBgY }}
            src={heroImg}
            alt="A quiet Islamic courtyard architectural scene"
            className="absolute inset-0 h-[112%] w-full object-cover object-[68%_center] opacity-35 mix-blend-luminosity will-change-transform"
          />
          <div className="absolute inset-0 hero-overlay" />
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage: "url('/manus-storage/darul-ifta-geometric-pattern_a1249f4a.jpg')",
              backgroundSize: "320px",
            }}
          />
          <div className={`pointer-events-none absolute inset-y-0 hidden w-[48%] opacity-75 lg:block ${urdu ? "left-0" : "right-0"}`} aria-hidden="true">
            <Suspense fallback={null}>
              <GeometricStarScene />
            </Suspense>
          </div>
          <motion.div
            style={prefersReducedMotion ? undefined : { y: heroWatermarkY }}
            className="hero-watermark will-change-transform"
          >
            <img src={logoImg} alt="" />
          </motion.div>

          <div className="relative mx-auto grid min-h-[750px] max-w-[1360px] items-center px-5 pb-24 pt-20 sm:px-8 lg:grid-cols-[1.1fr_.9fr]">
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.58, ease: APPLE_EASE }}
              className="hero-copy max-w-3xl"
            >
              <div className="hero-text-stack">
                <p className="hero-bismillah" lang="ar" dir="rtl">بِسْمِ ٱللَّٰهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</p>
                <p className="hero-urdu-identity" lang="ur" dir="rtl">دار الإفتاء إرشاد السائلين کراچی</p>
                <h1 className="hero-english-identity font-display text-white" lang="en" dir="ltr">
                  Darul Ifta Irshad us Saileen<br />
                  <span>Karachi</span>
                </h1>
                <p className={`mt-1 text-[#DCEBFA] ${urdu ? "urdu-h3" : "font-sans text-base sm:text-lg tracking-wide"}`}>
                  {urdu ? "شرعی مسائل کا مستند اور بااعتماد حل" : "Authentic Islamic Guidance for Modern Challenges"}
                </p>
              </div>

              <p className={urdu ? "hero-support-copy urdu-body text-white/90" : "hero-support-copy font-sans text-base leading-8 text-white/84"}>
                {urdu
                  ? "قرآن و سنت کی روشنی میں شرعی رہنمائی اور اسلامی تعلیمات کی خدمت — تحقیق، احتیاط اور ذمہ داری کے ساتھ۔"
                  : "Providing authentic Islamic guidance based on the Qur’an and Sunnah — with care, clarity, and scholarly responsibility."}
              </p>

              {/* Liquid Glass Hero Search Bar */}
              <form onSubmit={submitHeroSearch} className="relative mt-8 max-w-xl">
                <div
                  ref={heroSearchRef}
                  {...heroSearchSpecular}
                  className="liquid-glass-dark liquid-specular-track relative flex items-center rounded-2xl border border-[#93C5FD]/35 bg-[#0A192F]/80 p-1.5 transition focus-within:border-[#60A5FA] focus-within:bg-[#0D2340]/90"
                >
                  <Search className="relative z-10 mx-3 h-5 w-5 shrink-0 text-[#93C5FD]" />
                  <input
                    type="text"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder={TYPING_QUERIES[placeholderIndex]}
                    className={`relative z-10 w-full bg-transparent text-white outline-none placeholder:text-white/55 ${urdu ? "urdu-body py-1" : "font-sans text-sm"}`}
                  />
                  <motion.button
                    type="submit"
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.968 }}
                    transition={APPLE_SPRING_TACTILE}
                    className={`apple-press-btn relative z-10 inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#2878D0] text-white transition hover:bg-[#1E66B8] ${urdu ? "urdu-btn px-5 py-1.5 font-semibold" : "px-5 py-2.5 font-sans text-xs font-bold uppercase tracking-wider"}`}
                  >
                    <span>{urdu ? "تلاش" : "Search"}</span>
                    <ArrowRight className={`h-3.5 w-3.5 ${urdu ? "rotate-180" : ""}`} />
                  </motion.button>
                </div>

                {/* Popular Shortcut Chips */}
                <div className={`mt-3 flex flex-wrap items-center gap-2 text-white/75 ${urdu ? "urdu-label" : "text-xs"}`}>
                  <span className="font-semibold text-[#93C5FD]">{urdu ? "مقبول:" : "Popular:"}</span>
                  {POPULAR_TAGS.map((tag, idx) => (
                    <motion.button
                      key={idx}
                      type="button"
                      whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                      transition={APPLE_SPRING_TACTILE}
                      onClick={() => setLocation(`/fatawa?q=${encodeURIComponent(tag.q)}`)}
                      className={`apple-press-btn rounded-lg border border-white/20 bg-[#0A192F]/75 backdrop-blur-md px-3 py-1 text-white/88 transition hover:border-[#60A5FA] hover:text-[#DCEBFA] ${urdu ? "urdu-label" : "text-xs"}`}
                    >
                      {urdu ? tag.ur : tag.en}
                    </motion.button>
                  ))}
                </div>
              </form>

              {/* Institutional Trust Strip */}
              <div className="mt-8 grid max-w-xl grid-cols-3 gap-4 border-t border-white/18 pt-6">
                <div>
                  <p className="font-mono text-2xl font-bold text-[#DCEBFA]" dir="ltr">
                    <AnimatedNumber value={FATAWA.length} />
                  </p>
                  <p className={urdu ? "urdu-label text-white/80" : "text-xs text-white/75"}>{urdu ? "مصدقہ پی ڈی ایف فتاویٰ" : "Verified PDF Fatawa"}</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-bold text-[#DCEBFA]" dir="ltr">{Math.max(scholars.length, 1)}</p>
                  <p className={urdu ? "urdu-label text-white/80" : "text-xs text-white/75"}>{urdu ? "نگراں مفتیانِ کرام" : "Published Mufti Supervision"}</p>
                </div>
                <div>
                  <p className={urdu ? "urdu-h3 font-bold text-[#DCEBFA]" : "font-mono text-2xl font-bold text-[#DCEBFA]"}>{urdu ? "فقہِ حنفی" : "Hanafi Fiqh"}</p>
                  <p className={urdu ? "urdu-label text-white/80" : "text-xs text-white/75"}>{urdu ? "قرآن و سنت · کراچی" : "Qur'an & Sunnah · Karachi"}</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-9 flex flex-wrap gap-3">
                <Link href="/ask-fatwa" className="hero-primary">
                  <BookOpenCheck className="h-4 w-4" />
                  {urdu ? "فتویٰ دریافت کریں" : "Ask for a Fatwa"}
                </Link>
                <a href="#contact" className="hero-secondary">
                  <MessageCircle className="h-4 w-4" />
                  {urdu ? "رابطہ کریں" : "Contact us"}
                </a>
                <a
                  href={onlineBayanUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hero-bayan"
                >
                  <Radio className="hero-bayan-icon h-4 w-4 shrink-0" />
                  {urdu ? "آن لائن بیان" : "Online Bayan"}
                  <ArrowUpRight className={`h-4 w-4 shrink-0 ${urdu ? "-scale-x-100" : ""}`} />
                </a>
              </div>
            </motion.div>

            {/* Right Column: Liquid Glass Date Card & Live Prayer Times Widget */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.18 }}
              className="mt-14 w-full max-w-md space-y-5 justify-self-end lg:mt-0"
            >
              <IslamicDate />
              <PrayerTimesWidget compact={false} />
            </motion.div>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-[#F4F8FC] dark:from-[#081B33] to-transparent" />
        </section>

        {/* ================================================================= */}
        {/* 3D TILT CATEGORIES SECTION                                        */}
        {/* ================================================================= */}
        <CategoryTiltGrid />

        {/* ================================================================= */}
        {/* RECENT & TRENDING FATWAS WITH TABS & MODAL DRAWER                 */}
        {/* ================================================================= */}
        <TrendingFatwasSection />

        {/* ================================================================= */}
        {/* INTERACTIVE "ASK A MUFTI" STEPPER & TRACKING                     */}
        {/* ================================================================= */}
        <AskMuftiStepper />

        {/* ================================================================= */}
        {/* ISLAMIC BOOKS & "IRSHAD US SAILEEN" DIGITAL LIBRARY               */}
        {/* ================================================================= */}
        <LibraryBookShowcase />

        {/* ================================================================= */}
        {/* ABOUT US / INSTITUTIONAL PROFILE                                  */}
        {/* ================================================================= */}
        <section className="relative overflow-hidden bg-[#F4F8FC] dark:bg-[#081B33] px-5 py-20 sm:px-8 lg:py-28" id="about">
          <div
            className="absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage: "url('/manus-storage/darul-ifta-geometric-pattern_a1249f4a.jpg')",
              backgroundSize: "390px",
            }}
          />
          <div className="relative mx-auto grid max-w-[1240px] items-center gap-12 lg:grid-cols-[.85fr_1.15fr] lg:gap-20">
            <div className="relative">
              <div className="arch-frame">
                <img
                  src={libraryImg}
                  alt="Islamic scholarly library interior"
                  className="h-[410px] w-full object-cover"
                />
              </div>
              <div className={`liquid-glass-dark absolute -bottom-6 max-w-[260px] rounded-2xl border border-[#93C5FD]/35 p-5 text-white shadow-2xl ${urdu ? "-left-3 sm:-left-7 text-right" : "-right-3 sm:-right-7"}`}>
                <p className={urdu ? "urdu-h3 text-[#DCEBFA]" : "font-display text-lg leading-7 text-[#DCEBFA]"}>
                  {urdu ? "شرعی رہنمائی، اعتماد کے ساتھ" : "Guidance rooted in scholarly care."}
                </p>
              </div>
            </div>

            <div>
              <SectionHeading
                eyebrow={urdu ? "تعارف" : "INTRODUCTION"}
                title={urdu ? "علم، ذمہ داری اور خدمت" : "Knowledge, care, and service"}
                description={
                  urdu
                    ? "ہماری خدمات قرآن و سنت کی روشنی میں عوام کی رہنمائی، شرعی مسائل کے ذمہ دارانہ حل، اور اسلامی تعلیمات کے فروغ پر مشتمل ہیں۔"
                    : "We provide Islamic guidance in the light of the Qur’an and Sunnah, offer a route for fatwa requests, and support Islamic education and awareness."
                }
              />
              <div className="mt-8 grid gap-5 border-t border-[#2878D0]/20 dark:border-white/12 pt-7 sm:grid-cols-2">
                <div className="liquid-glass rounded-2xl p-5">
                  <p className="font-display text-3xl text-[#123B66] dark:text-[#93C5FD]">01</p>
                  <p className={`mt-2 text-[#4A6282] dark:text-white/80 ${urdu ? "urdu-body" : "font-sans text-sm leading-6"}`}>
                    {urdu ? "سوچ سمجھ کر قابلِ فہم رہنمائی" : "Considered guidance presented clearly."}
                  </p>
                </div>
                <div className="liquid-glass rounded-2xl p-5">
                  <p className="font-display text-3xl text-[#123B66] dark:text-[#93C5FD]">02</p>
                  <p className={`mt-2 text-[#4A6282] dark:text-white/80 ${urdu ? "urdu-body" : "font-sans text-sm leading-6"}`}>
                    {urdu ? "افراد کے معاملات میں علمی احتیاط" : "Careful scholarly review for individual matters."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* SERVICES SECTION                                                  */}
        {/* ================================================================= */}
        <section className="relative bg-[#EDF4FB] dark:bg-[#0A192F] px-5 py-20 sm:px-8 lg:py-26" id="services">
          <div className="mx-auto max-w-[1360px]">
            <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
              <SectionHeading
                eyebrow={urdu ? "ہماری خدمات" : "OUR SERVICES"}
                title={urdu ? "جامع علمی خدمت" : "Practical pathways to guidance"}
                description={
                  urdu
                    ? "ہر خدمت کا مقصد سوال کرنے والے تک معیاری، قابلِ فہم اور ذمہ دارانہ مدد پہنچانا ہے۔"
                    : "Each service is designed to make trusted guidance easier to seek, understand, and use responsibly."
                }
              />
              <Link href="/ask-fatwa" className="text-link">
                {urdu ? "اپنا سوال جمع کریں" : "Submit your question"}
                <ArrowUpRight className={`h-4 w-4 shrink-0 ${urdu ? "-scale-x-100" : ""}`} />
              </Link>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
              {services.map((service, index) => {
                const Icon = service.icon;
                return (
                  <div className="service-card" key={service.en}>
                    <span className="font-display text-[46px] leading-none text-[#123B66]/18 dark:text-white/20">
                      0{index + 1}
                    </span>
                    <div className="mt-8 flex h-11 w-11 items-center justify-center rounded-xl border border-[#2878D0]/28 bg-[#2878D0]/10 dark:border-[#93C5FD]/28 dark:bg-[#2878D0]/25 text-[#123B66] dark:text-[#DCEBFA]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className={urdu ? "mt-5 urdu-h3 font-bold text-[#172B45] dark:text-white" : "mt-5 font-display text-2xl leading-8 text-[#172B45] dark:text-white"}>
                      {urdu ? service.ur : service.en}
                    </h3>
                    <p className={`mt-4 text-[#4A6282] dark:text-white/70 ${urdu ? "urdu-body" : "font-sans text-sm leading-6"}`}>
                      {urdu ? service.descUr : service.descEn}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* FATWA ARCHIVE QUICK SEARCH CHAMBER                                */}
        {/* ================================================================= */}
        <section className="relative overflow-hidden bg-[#081B33] px-5 py-20 sm:px-8 lg:py-28" id="fatawa">
          <div className="absolute right-0 top-0 h-full w-[34%] bg-[#0A192F]/90" />
          <div className="relative mx-auto grid max-w-[1360px] gap-12 lg:grid-cols-[.82fr_1.18fr] lg:items-center">
            <div className="relative z-10">
              <SectionHeading tone="light" eyebrow={urdu ? "فتاویٰ" : "FATWA LIBRARY"}
                title={urdu ? "اہم سوالات، مرتب رہنمائی" : "Read, search, and revisit guidance"}
                description={
                  urdu
                    ? "موضوع کے لحاظ سے مرتب فتاویٰ اور عمومی شرعی رہنمائی تک آسان رسائی حاصل کریں۔"
                    : "Browse structured, searchable guidance organised for thoughtful everyday reference."
                }
              />
              <Link
                href="/fatawa"
                className={`mt-8 inline-flex items-center gap-2 border-b border-[#DCEBFA]/65 pb-2 text-[#DCEBFA] transition hover:border-white hover:text-white ${urdu ? "urdu-btn font-semibold" : "font-sans text-xs font-bold uppercase tracking-[0.14em]"}`}
              >
                {urdu ? "فتاویٰ کی فہرست دیکھیں" : "Explore the library"}
                <ArrowUpRight className={`h-4 w-4 shrink-0 ${urdu ? "-scale-x-100" : ""}`} />
              </Link>
            </div>

            <div
              ref={archiveBoxRef}
              {...archiveBoxSpecular}
              className="liquid-glass-dark liquid-specular-track relative rounded-3xl p-6 sm:p-9"
            >
              <p className={`relative z-10 text-[#DCEBFA] ${urdu ? "urdu-h3 font-bold" : "font-sans text-2xl font-bold leading-10"}`}>
                {urdu ? "فتاویٰ میں تلاش کریں" : "Search the archive"}
              </p>
              <p className={`relative z-10 mt-2 max-w-lg text-white/75 ${urdu ? "urdu-body" : "font-sans text-sm leading-7"}`}>
                {urdu
                  ? "اپنا موضوع، عنوان یا فتویٰ نمبر درج کریں۔"
                  : "Search by subject, title, or fatwa number."}
              </p>
              <form onSubmit={submitArchiveSearch} className="relative z-10 mt-7 flex flex-col gap-3 sm:flex-row">
                <label className="flex min-h-[3.5rem] flex-1 items-center gap-3 rounded-xl border border-white/40 bg-white/95 px-4 py-1 text-[#172B45] shadow-sm">
                  <Search className="h-5 w-5 shrink-0 text-[#123B66]" />
                  <input
                    value={archiveSearch}
                    onChange={(event) => setArchiveSearch(event.target.value)}
                    aria-label={urdu ? "فتاویٰ تلاش کریں" : "Search the fatwa archive"}
                    placeholder={
                      urdu ? "موضوع، عنوان یا فتویٰ نمبر لکھیں" : "Enter a subject, title, or fatwa number"
                    }
                    className={
                      urdu
                        ? "w-full bg-transparent urdu-body py-1 outline-none placeholder:text-[#4A6282]/70"
                        : "w-full bg-transparent font-sans text-sm outline-none placeholder:text-[#4A6282]/70"
                    }
                  />
                </label>
                <motion.button
                  type="submit"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.968 }}
                  transition={APPLE_SPRING_TACTILE}
                  className={`apple-press-btn inline-flex min-h-[3.5rem] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#2878D0] px-6 text-white transition hover:bg-[#1E66B8] ${urdu ? "urdu-btn py-2 font-semibold" : "h-14 font-sans text-xs font-bold uppercase tracking-[.14em]"}`}
                >
                  {urdu ? "تلاش کریں" : "Search"}
                  <ArrowUpRight className={`h-4 w-4 shrink-0 ${urdu ? "-scale-x-100" : ""}`} />
                </motion.button>
              </form>
              <p className={`relative z-10 mt-5 text-white/65 ${urdu ? "urdu-label" : "font-sans text-xs leading-6 text-white/60"}`}>
                {urdu
                  ? "آپ کو مکمل محفوظ شدہ فہرست میں لے جایا جائے گا۔"
                  : "You will be taken to the complete searchable archive."}
              </p>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* SCHOLARS DIRECTORY SECTION                                        */}
        {/* ================================================================= */}
        <section className="relative bg-[#F4F8FC] dark:bg-[#081B33] px-5 py-20 sm:px-8 lg:py-28" id="scholars">
          <div className="mx-auto max-w-[1360px]">
            <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
              <SectionHeading
                eyebrow={urdu ? "علماء کرام" : "OUR SCHOLARS"}
                title={urdu ? "علمی رہنمائی کے امین" : "Meet our scholars"}
                description={
                  urdu
                    ? "دارالافتاء ارشاد السائلین کراچی سے وابستہ علماء و مفتیانِ کرام کی علمی خدمات اور تعارف ملاحظہ فرمائیں۔"
                    : "Meet the scholars and experts associated with Darul Ifta Irshad-us-Saileen Karachi."
                }
              />
              <Link href="/scholars" className="text-link">
                {urdu ? "تمام علماء دیکھیں" : "View all scholars"}
                <ArrowUpRight className={`h-4 w-4 shrink-0 ${urdu ? "-scale-x-100" : ""}`} />
              </Link>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {scholars.slice(0, 3).map((scholar, index) => (
                <AppleScrollReveal key={scholar.slug} delay={index * 0.05} y={14}>
                  <article className="liquid-glass liquid-card-interactive liquid-specular-track flex h-full min-h-[290px] flex-col justify-between rounded-2xl border border-[#2878D0]/22 dark:border-white/14 p-7">
                    <div>
                      <span className="font-display text-4xl leading-none text-[#123B66]/18 dark:text-white/20">
                        0{index + 1}
                      </span>
                      <p className={`mt-6 text-[#2878D0] dark:text-[#93C5FD] ${urdu ? "urdu-label font-semibold" : "font-sans text-[10px] font-bold uppercase tracking-[.15em]"}`}>
                        {scholar.designation[language]}
                      </p>
                      <h3 className={`mt-3 font-bold text-[#172B45] dark:text-white ${
                        urdu ? "urdu-h3" : "font-display text-3xl leading-tight"
                      }`}>
                        {scholar.name[language]}
                      </h3>
                      <p className={`mt-4 text-[#4A6282] dark:text-white/75 ${
                        urdu ? "urdu-body" : "font-sans text-sm leading-7"
                      }`}>
                        {scholar.shortIntroduction[language]}
                      </p>
                    </div>

                    <Link
                      href={`/scholars/${scholar.slug}`}
                      className={`apple-press-btn mt-6 inline-flex items-center gap-2 border-t border-[#2878D0]/18 dark:border-white/12 pt-4 text-[#123B66] dark:text-[#DCEBFA] transition hover:text-[#2878D0] ${urdu ? "urdu-btn font-semibold" : "font-sans text-xs font-bold uppercase tracking-[.13em]"}`}
                    >
                      <span>{urdu ? "پروفائل دیکھیں" : "View profile"}</span>
                      <ArrowUpRight className={`h-4 w-4 shrink-0 ${urdu ? "-scale-x-100" : ""}`} />
                    </Link>
                  </article>
                </AppleScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* LATEST DAILY POSTS */}
        <LatestDailyPosts />

        {/* ================================================================= */}
        {/* YOUTUBE & AUDIO GUIDANCE SECTION (Mufti Faisal Hayat Channels)    */}
        {/* ================================================================= */}
        <section className="relative bg-[#F4F8FC] dark:bg-[#081B33] px-5 py-20 sm:px-8 lg:py-28" id="lectures">
          <div className="mx-auto max-w-[1360px]" dir={urdu ? "rtl" : "ltr"}>
            <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
              <SectionHeading
                eyebrow={urdu ? "بیانات اور آڈیو رہنمائی" : "VIDEO & AUDIO GUIDANCE"}
                title={urdu ? "مفتی فیصل حیات کے دروس و چینلز" : "Lectures & Channels by Mufti Faisal Hayat"}
                description={
                  urdu
                    ? "مستند علمی بیانات، روزانہ اعلانات اور براہِ راست نشریات کے سرکاری ذرائع۔"
                    : "Official platforms for scholarly lectures, live religious broadcasts, and verified community guidance."
                }
              />
              <a
                href={youtubeChannelUrl}
                target="_blank"
                rel="noreferrer"
                className="text-link"
              >
                {urdu ? "مفتی فیصل حیات یوٹیوب" : "Visit @MuftiFaisalHayat"}
                <ArrowUpRight className={`h-4 w-4 shrink-0 ${urdu ? "-scale-x-100" : ""}`} />
              </a>
            </div>

            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {guidanceChannels.map((channel, idx) => {
                const Icon = channel.icon;
                return (
                  <AppleScrollReveal key={channel.href} delay={idx * 0.05} y={14}>
                    <a
                      href={channel.href}
                      target="_blank"
                      rel="noreferrer"
                      className="liquid-glass liquid-card-interactive liquid-specular-track apple-press-btn group flex h-full flex-col justify-between rounded-2xl border border-[#2878D0]/24 dark:border-white/14 p-7"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#2878D0]/28 bg-[#2878D0]/10 text-[#123B66] dark:border-[#93C5FD]/28 dark:bg-[#2878D0]/25 dark:text-[#DCEBFA]">
                            <Icon className="h-5 w-5" />
                          </div>
                          <span className={`text-[#2878D0] dark:text-[#93C5FD] ${urdu ? "urdu-label font-semibold" : "font-sans text-[10px] font-bold uppercase tracking-[0.16em]"}`}>
                            {channel.kicker}
                          </span>
                        </div>

                        <h3 className={`mt-6 font-bold text-[#172B45] dark:text-white ${
                          urdu ? "urdu-h3" : "font-display text-2xl"
                        }`}>
                          {channel.title}
                        </h3>

                        <p className={`mt-1 text-[#123B66] dark:text-[#93C5FD] ${channel.handle.startsWith("@") ? "ltr-isolate font-mono text-xs" : urdu ? "urdu-label" : "font-mono text-xs"}`}>
                          {channel.handle}
                        </p>

                        <p className={`mt-4 text-[#4A6282] dark:text-white/75 ${
                          urdu ? "urdu-body" : "font-sans text-sm leading-6"
                        }`}>
                          {channel.description}
                        </p>
                      </div>

                      <div className={`mt-7 inline-flex items-center gap-2 border-t border-[#2878D0]/18 dark:border-white/12 pt-4 text-[#123B66] dark:text-[#DCEBFA] transition group-hover:text-[#2878D0] ${urdu ? "urdu-btn font-semibold" : "font-sans text-xs font-bold uppercase tracking-[0.13em]"}`}>
                        <span>{channel.cta}</span>
                        <ArrowUpRight className={`h-4 w-4 shrink-0 transition-transform duration-200 ${urdu ? "-scale-x-100 group-hover:-translate-x-0.5" : "group-hover:translate-x-0.5"} group-hover:-translate-y-0.5`} />
                      </div>
                    </a>
                  </AppleScrollReveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* DONATIONS SECTION                                                 */}
        {/* ================================================================= */}
        <section className="relative overflow-hidden bg-[#081B33] px-5 py-20 text-white sm:px-8 lg:py-26" id="donate">
          <div
            className="absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage: "url('/manus-storage/darul-ifta-geometric-pattern_a1249f4a.jpg')",
              backgroundSize: "320px",
            }}
          />
          <div className="relative mx-auto grid max-w-[1240px] gap-10 lg:grid-cols-[.9fr_1.1fr] lg:items-center">
            <div>
              <div className="mb-4 flex items-center gap-3">
                <span className="h-px w-9 bg-[#93C5FD]" />
                <span className={`text-[#DCEBFA] ${urdu ? "urdu-label font-semibold" : "font-sans text-[10px] font-bold uppercase tracking-[.2em]"}`}>
                  {urdu ? "عطیات" : "DONATIONS"}
                </span>
              </div>
              <h2 className={`text-white ${urdu ? "urdu-h2" : "font-display text-4xl sm:text-5xl leading-tight"}`}>
                {urdu ? "خدمتِ دین میں تعاون" : "Support beneficial service"}
              </h2>
              <p className={`mt-5 max-w-lg text-white/75 ${urdu ? "urdu-body" : "font-sans text-sm leading-7"}`}>
                {urdu
                  ? "عطیہ بھیجنے سے پہلے براہِ کرم بینک کی معلومات خود تصدیق کر لیں۔"
                  : "Please verify these banking details independently before making any transfer."}
              </p>
            </div>

            <div ref={donateBoxRef} {...donateBoxSpecular} className="liquid-glass-dark liquid-specular-track relative rounded-3xl p-6 sm:p-8">
              <div className="relative z-10 grid gap-6 sm:grid-cols-2">
                <DonationItem label={urdu ? "اکاؤنٹ ہولڈر" : "Account holder"} value="Faisal Hayat" />
                <DonationItem
                  label={urdu ? "اکاؤنٹ نمبر" : "Account number"}
                  value="0183-0100450333"
                  copied={copiedKey === "account"}
                  copy={() => copyValue("0183-0100450333", urdu ? "اکاؤنٹ نمبر" : "Account number", "account")}
                />
                <DonationItem
                  label="IBAN"
                  value="PK56MEZN0001830100450333"
                  full
                  copied={copiedKey === "iban"}
                  copy={() => copyValue("PK56MEZN0001830100450333", "IBAN", "iban")}
                />
                <div className="sm:col-span-2 flex flex-col gap-4 rounded-2xl border border-white/18 bg-white/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <div className="shrink-0 rounded-xl bg-white p-2 shadow-sm">
                      <QRCodeSVG
                        value="Meezan Bank | Account Title: Faisal Hayat | Account: 0183-0100450333 | IBAN: PK56MEZN0001830100450333"
                        size={96}
                        bgColor="#FFFFFF"
                        fgColor="#0A192F"
                        level="M"
                        title={urdu ? "بینک ٹرانسفر کیو آر کوڈ" : "Bank transfer QR code"}
                      />
                    </div>
                    <div>
                      <p className={urdu ? "urdu-label font-semibold text-[#93C5FD]" : "font-sans text-[10px] font-bold uppercase tracking-[.14em] text-[#93C5FD]"}>
                        {urdu ? "کیو آر کوڈ · میزان بینک" : "SCANNABLE QR · MEEZAN BANK"}
                      </p>
                      <p className={`mt-1 text-white/80 ${urdu ? "urdu-body" : "font-sans text-xs leading-5"}`}>
                        {urdu
                          ? "بینک ایپ میں تفصیلات پڑھنے کے لیے کیو آر کوڈ اسکین کریں یا تمام کوائف کاپی کریں۔"
                          : "Scan to read official Meezan Bank IBAN details or copy the full transfer record."}
                      </p>
                    </div>
                  </div>
                  <motion.button
                    type="button"
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.968 }}
                    transition={APPLE_SPRING_TACTILE}
                    onClick={() =>
                      copyValue(
                        "Meezan Bank | Account Title: Faisal Hayat | Account: 0183-0100450333 | IBAN: PK56MEZN0001830100450333",
                        urdu ? "بینک کی تفصیلات" : "Bank details",
                        "all",
                      )
                    }
                    className={`apple-press-btn inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#93C5FD]/45 bg-[#2878D0]/20 px-4 py-2 text-[#DCEBFA] transition hover:bg-[#2878D0] hover:text-white ${urdu ? "urdu-btn font-semibold" : "font-sans text-xs font-semibold"}`}
                  >
                    {copiedKey === "all" ? (
                      <Check className="h-3.5 w-3.5 text-[#93C5FD]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{urdu ? "تمام تفصیلات کاپی کریں" : "Copy Bank Details"}</span>
                  </motion.button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* CONTACT SECTION                                                   */}
        {/* ================================================================= */}
        <section className="bg-[#EDF4FB] dark:bg-[#0A192F] px-5 py-20 sm:px-8 lg:py-26" id="contact">
          <div className="mx-auto grid max-w-[1240px] gap-10 lg:grid-cols-[.78fr_1.22fr]">
            <div>
              <SectionHeading
                eyebrow={urdu ? "رابطہ" : "CONTACT"}
                title={urdu ? "ہم سے رابطے میں رہیں" : "Reach the Darul Ifta"}
                description={
                  urdu
                    ? "عمومی رابطے اور رہنمائی کے لیے درج ذیل ذرائع استعمال کریں۔"
                    : "Use the following channels for general communication and guidance requests."
                }
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <a
                href="https://wa.me/923332617671"
                target="_blank"
                rel="noreferrer"
                className="contact-card"
              >
                <MessageCircle className="h-6 w-6 text-[#123B66] dark:text-[#93C5FD]" />
                <h3 dir="ltr" className={`ltr-isolate font-display text-2xl text-[#123B66] dark:text-white ${urdu ? "text-right" : ""}`}>WhatsApp</h3>
                <p className="ltr-isolate">+92 333 2617671</p>
              </a>

              <a
                href={whatsappChannelUrl} target="_blank" rel="noreferrer"
                aria-label={urdu ? "واٹس ایپ چینل کھولیں" : "Open WhatsApp Channel"}
                className="contact-card"
              >
                <Radio className="h-6 w-6 text-[#123B66] dark:text-[#93C5FD]" />
                <h3>{urdu ? "واٹس ایپ چینل" : "WhatsApp Channel"}</h3>
                <p>{urdu ? "سرکاری اعلانات" : "Official updates"}</p>
              </a>

              <a
                href={onlineBayanUrl} target="_blank" rel="noreferrer"
                aria-label={urdu ? "آن لائن بیان کھولیں" : "Open Online Bayan"}
                className="contact-card"
              >
                <Radio className="h-6 w-6 text-[#123B66] dark:text-[#93C5FD]" />
                <h3>{urdu ? "آن لائن بیان" : "Online Bayan"}</h3>
                <p>{urdu ? "براہ راست دینی بیان" : "Live Islamic broadcast"}</p>
              </a>

              <a
                href="tel:+923332617671"
                className="contact-card"
              >
                <Phone className="h-6 w-6 text-[#123B66] dark:text-[#93C5FD]" />
                <h3>{urdu ? "کال کریں" : "Call us"}</h3>
                <p className="ltr-isolate">+92 333 2617671</p>
              </a>

              <a
                href="mailto:ask.darulifa.irshadussaaileen@gmail.com"
                className="contact-card"
              >
                <Mail className="h-6 w-6 text-[#123B66] dark:text-[#93C5FD]" />
                <h3>{urdu ? "ای میل" : "Email"}</h3>
                <p className="break-all ltr-isolate">ask.darulifa.irshadussaaileen@gmail.com</p>
              </a>

              <a
                href={youtubeChannelUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={urdu ? "یوٹیوب چینل کھولیں" : "Open YouTube Channel"}
                className="contact-card"
              >
                <Youtube className="h-6 w-6 text-[#123B66] dark:text-[#93C5FD]" />
                <h3>{urdu ? "یوٹیوب چینل" : "YouTube Channel"}</h3>
                <p className="ltr-isolate">{urdu ? "YouTube: @MuftiFaisalHayat" : "YouTube: @MuftiFaisalHayat"}</p>
              </a>
            </div>
          </div>

          <div className="mx-auto mt-12 max-w-[1240px] border-t border-[#2878D0]/22 dark:border-white/12 pt-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className={urdu ? "urdu-label font-semibold text-[#2878D0] dark:text-[#93C5FD]" : "font-sans text-xs font-bold uppercase tracking-[.16em] text-[#2878D0] dark:text-[#93C5FD]"}>
                  {urdu ? "پتہ اور مقام" : "CAMPUS LOCATION"}
                </p>
                <p className={urdu ? "mt-2 urdu-h3 text-[#172B45] dark:text-white" : "mt-2 font-display text-2xl text-[#172B45] dark:text-white"}>
                  {urdu ? "المجیب گارڈن اے-31، ماڈل کالونی، کراچی، پاکستان" : "Al-Mujeeb Garden A-31, Model Colony, Karachi, Pakistan"}
                </p>
                <p className="mt-1 ltr-isolate text-xs text-[#4A6282] dark:text-white/70">
                  Plus Code: W55X+R47 Surti Housing Society, Karachi, Pakistan · Coordinates: 24.909531, 67.197787
                </p>
              </div>
              <Link
                href="/contact"
                className={`inline-flex items-center gap-2 text-[#123B66] dark:text-[#DCEBFA] hover:text-[#2878D0] ${urdu ? "urdu-btn font-semibold" : "font-sans text-xs font-bold uppercase tracking-[0.14em]"}`}
              >
                <span>{urdu ? "مکمل رابطہ و اوقات" : "Full Contact & Campus Page"}</span>
                <ArrowUpRight className={`h-4 w-4 shrink-0 ${urdu ? "-scale-x-100" : ""}`} />
              </Link>
            </div>
            <div className="mt-6">
              <CampusLocationMap heightClass="h-[300px] sm:h-[400px]" />
            </div>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}

function DonationItem({
  label,
  value,
  copy,
  copied = false,
  full = false,
}: {
  label: string;
  value: string;
  copy?: () => void;
  copied?: boolean;
  full?: boolean;
}) {
  const { language } = useLanguage();
  const urdu = language === "ur";
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <p className={urdu ? "urdu-label font-semibold text-[#93C5FD]" : "font-sans text-[10px] font-bold uppercase tracking-[.15em] text-[#93C5FD]"}>
        {label}
      </p>
      <div className="mt-2 flex items-center justify-between gap-3">
        <p className="break-all ltr-isolate font-mono text-sm sm:text-base text-white">{value}</p>
        {copy && (
          <button
            type="button"
            onClick={copy}
            className="apple-press-btn rounded-lg border border-white/20 p-2 text-white/80 transition hover:border-[#93C5FD] hover:text-[#DCEBFA]"
            aria-label={`Copy ${label}`}
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[#93C5FD]" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>
    </div>
  );
}
