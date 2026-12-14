/**
 * Deep Blue & Apple Liquid Glass Shell: Centered transparent identity, Bismillah masthead,
 * Deep Ocean Blue / Midnight Navy / Premium Blue palette, floating Liquid Glass navigation, and official channel access.
 */
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import {
  Menu,
  X,
  Phone,
  Mail,
  MessageCircle,
  ChevronRight,
  HeartHandshake,
  BookOpenCheck,
  ExternalLink,
  ArrowUp,
  Radio,
  Search,
  Sun,
  Moon,
  Youtube,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import { useTheme } from "@/contexts/ThemeContext";
import { useInstitutionalDate } from "@/data/institutionalDateApi";
import {
  APPLE_EASE,
  APPLE_PRESS_BUTTON,
  APPLE_PRESS_ICON,
  APPLE_SPRING_GENTLE,
  APPLE_SPRING_SHEET,
  APPLE_SPRING_TACTILE,
  useSpecularPointer,
} from "@/lib/appleMotion";
import { QuickSearchModal } from "./QuickSearchModal";
import { SmoothScroll } from "./SmoothScroll";

const officialLogo = "/manus-storage/darul-ifta-logo-transparent_c2993680.png";
const letterheadLogo = "/logo-transparent.png";
const onlineBayanUrl = "https://faisal-hayat.mixlr.com/events/5246475?utm_source=new_broadcast_alert&utm_medium=email&utm_campaign=alert";
const whatsappChannelUrl = "https://whatsapp.com/channel/0029VaCc5dK7T8bclVGHu20Q";
const youtubeChannelUrl = "https://www.youtube.com/@MuftiFaisalHayat";

type Language = "ur" | "en";

const copy = {
  en: {
    home: "Home", about: "Introduction", services: "Services", fatawa: "Fatawa", dailyPosts: "Daily Posts", methodology: "Methodology", scholars: "Scholars", contact: "Contact", donate: "Donate",
    lang: "اردو", quick: "Quick links", aboutText: "A trusted space for considered Islamic guidance grounded in the Qur’an and Sunnah.",
    rights: "All rights reserved.", location: "Al Mujeeb Garden A31, Karachi, Pakistan", contactUs: "Contact", serviceLinks: "Our services",
  },
  ur: {
    home: "سرورق", about: "تعارف", services: "خدمات", fatawa: "فتاویٰ", dailyPosts: "روزانہ پوسٹس", methodology: "منہج", scholars: "علماء", contact: "رابطہ", donate: "عطیات",
    lang: "English", quick: "اہم روابط", aboutText: "قرآن و سنت کی روشنی میں معتبر اور ذمہ دار شرعی رہنمائی کا مرکز۔",
    rights: "تمام حقوق محفوظ ہیں۔", location: "المجیب گارڈن اے 31، کراچی، پاکستان", contactUs: "رابطہ", serviceLinks: "ہماری خدمات",
  },
};

const FATAWA_QUICK_DIVISIONS = [
  { key: "All", ur: "مکمل مصدقہ فہرستِ فتاویٰ", en: "Complete Fatwa Library", href: "/fatawa" },
  { key: "Worship", ur: "عبادات، نماز، روزہ و زکوٰۃ", en: "Worship, Salah & Zakat", href: "/fatawa?category=Worship" },
  { key: "Transactions", ur: "تجارت، مالیات و معاملات", en: "Transactions & Finance", href: "/fatawa?category=Transactions" },
  { key: "Marriage & Divorce", ur: "نکاح، طلاق و عائلی امور", en: "Marriage & Family", href: "/fatawa?category=Marriage%20%26%20Divorce" },
  { key: "Inheritance & Wills", ur: "وراثت، ترکہ اور وصیت", en: "Inheritance & Wills", href: "/fatawa?category=Inheritance%20%26%20Wills" },
  { key: "Belief & Conduct", ur: "عقائد، اخلاق اور آدابِ زندگی", en: "Belief & Conduct", href: "/fatawa?category=Belief%20%26%20Conduct" },
];

function getStoredLanguage(): Language {
  if (typeof window === "undefined") return "ur";
  return localStorage.getItem("darul-ifta-language") === "en" ? "en" : "ur";
}

export function useLanguage() {
  const [language, setLanguageState] = useState<Language>(getStoredLanguage);
  useEffect(() => {
    const syncLanguage = (event: Event) => setLanguageState((event as CustomEvent<Language>).detail);
    window.addEventListener("darul-ifta-language", syncLanguage);
    return () => window.removeEventListener("darul-ifta-language", syncLanguage);
  }, []);
  useEffect(() => {
    localStorage.setItem("darul-ifta-language", language);
    document.documentElement.lang = language === "ur" ? "ur" : "en";
    document.documentElement.dir = language === "ur" ? "rtl" : "ltr";
  }, [language]);
  const setLanguage = (next: Language) => {
    setLanguageState(next);
    window.dispatchEvent(new CustomEvent<Language>("darul-ifta-language", { detail: next }));
  };
  return { language, setLanguage };
}

export function BrandMark({ compact = false, centered = false }: { compact?: boolean; centered?: boolean }) {
  return (
    <Link href="/" className={`group flex items-center gap-3 ${centered ? "brand-mark-center flex-col gap-0.5" : "text-start"}`} aria-label="Darul Ifta Irshad-us-Saileen home">
      <span className={`${centered ? "h-[62px] w-[62px] sm:h-[72px] sm:w-[72px]" : compact ? "h-11 w-11" : "h-14 w-14"} flex shrink-0 items-center justify-center overflow-hidden bg-transparent transition duration-300 group-hover:-translate-y-0.5`}>
        <img src={officialLogo} alt="Darul Ifta Irshad-us-Saileen official logo" className="h-full w-full object-contain transition duration-300 group-hover:scale-105" />
      </span>
      <span className={`min-w-0 leading-none ${centered ? "text-center" : "text-white"}`}>
        <span lang="ur" dir="rtl" className={`block ${centered ? "brand-urdu-name urdu-h3 text-[#123B66]" : "urdu-h3 text-[#DCEBFA]"}`}>دارالافتاء ارشاد السائلین</span>
        <span lang="en" dir="ltr" className={`block font-sans font-semibold uppercase ${centered ? "brand-english-name mt-1 text-[11px] tracking-[0.20em] text-[#2878D0] sm:text-[13px]" : "text-[9px] tracking-[0.18em] text-white/85 sm:text-[10px]"}`}>Darul Ifta Irshad-us-Saileen</span>
      </span>
    </Link>
  );
}

function InstitutionalLetterhead() {
  return (
    <div className="institutional-letterhead">
      <div className="letterhead-grid">
        <div className="letterhead-english" lang="en" dir="ltr">
          <p className="letterhead-english-name">Darul Ifta <span>Irshad-us-Saileen</span><small>Karachi</small></p>
          <p className="letterhead-address letterhead-address-en">Al-Mujeeb Garden A-31, Model Colony, Karachi</p>
        </div>

        <Link href="/" className="letterhead-logo-link" aria-label="Darul Ifta Irshad-us-Saileen home">
          <span className="letterhead-logo-frame">
            <img
              src={letterheadLogo}
              alt="Darul Ifta Irshad-us-Saileen official logo"
              width={842}
              height={532}
              decoding="async"
              fetchPriority="high"
              className="letterhead-logo h-24 md:h-28 lg:h-32 w-auto object-contain mix-blend-multiply dark:mix-blend-normal"
            />
          </span>
          <span className="letterhead-logo-caption text-[9px] leading-[15.2px]">Darul Ifta Irshad-us-Saileen</span>
        </Link>

        <div className="letterhead-urdu" lang="ur" dir="rtl">
          <h2 lang="ur" dir="rtl" className="letterhead-urdu-name text-[29.24px] text-center leading-[60.316px]">
            دار الافتاء ارشاد السائلین کراچی
          </h2>
          <p lang="ur" dir="rtl" className="letterhead-address letterhead-address-ur text-[13px] leading-[15.4px]">المجیب گارڈن اے-31 ماڈل کالونی کراچی</p>
        </div>
      </div>
      <span className="letterhead-baseline" aria-hidden="true" />
    </div>
  );
}

export function SectionHeading({ eyebrow, title, description, align = "start", tone = "navy" }: { eyebrow: string; title: string; description?: string; align?: "start" | "center"; tone?: "navy" | "light" }) {
  const { language } = useLanguage();
  const urdu = language === "ur";
  return (
    <div className={`section-heading ${align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}`}>
      <div className={`section-eyebrow mb-4 flex items-center gap-3 ${align === "center" ? "justify-center" : ""}`}>
        <span className="h-px w-9 bg-[#2878D0]" />
        <span className={`${urdu ? "urdu-label font-semibold" : "font-sans text-[10px] font-bold uppercase tracking-[0.22em]"} ${tone === "light" ? "text-[#F2E3BC]" : "text-[#075A9B]"}`}>{eyebrow}</span>
        <span className="h-1.5 w-1.5 rotate-45 bg-[#2878D0]" />
      </div>
      <h2 className={`section-title ${urdu ? "urdu-h2" : "font-display text-4xl leading-[1.08] sm:text-5xl"} ${tone === "light" ? "text-[#FFF9E8]" : "text-[#0B2A4A]"}`}>{title}</h2>
      {description && <p className={`section-description mt-5 max-w-xl ${urdu ? "urdu-body" : "font-sans text-sm leading-7 sm:text-base"} ${tone === "light" ? "text-white/80" : "text-[#4A6282]"}`}>{description}</p>}
    </div>
  );
}

export default function SiteShell({ children }: { children: ReactNode }) {
  const { language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isDocked, setIsDocked] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsDocked(window.scrollY > 85);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  const [activeHash, setActiveHash] = useState<string>(() => (typeof window !== "undefined" ? window.location.hash : ""));
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [fatawaMenuOpen, setFatawaMenuOpen] = useState(false);
  const [location] = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const { ref: dockRef, handlers: dockSpecularHandlers } = useSpecularPointer<HTMLDivElement>();
  const { status: institutionalDate } = useInstitutionalDate();
  const t = copy[language];
  const homePrefix = location === "/" ? "" : "/";
  const links = [
    { href: `${homePrefix}#about`, label: t.about },
    { href: `${homePrefix}#services`, label: t.services },
    { href: "/fatawa", label: t.fatawa },
    { href: "/daily-posts", label: t.dailyPosts },
    { href: "/methodology", label: t.methodology },
    { href: "/scholars", label: t.scholars },
    { href: "/contact", label: t.contact },
  ];

  const getItemHash = (href: string) => (href.includes("#") ? `#${href.split("#")[1]}` : "");

  const isNavItemActive = (href: string) => {
    const hash = getItemHash(href);
    if (href === "/") {
      return location === "/" && activeHash !== "#about" && activeHash !== "#services";
    }
    if (hash) {
      return location === "/" && activeHash === hash;
    }
    return location === href || location.startsWith(`${href}/`);
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    const sections = Array.from(document.querySelectorAll<HTMLElement>("main > section"));
    if (!sections.length) return;

    const reveal = (section: HTMLElement) => {
      section.classList.remove("is-reveal-pending");
      section.classList.add("is-visible");
    };

    try {
      const observer = new IntersectionObserver(
        (entries) => entries.forEach((entry) => {
          if (entry.isIntersecting) {
            reveal(entry.target as HTMLElement);
            observer.unobserve(entry.target);
          }
        }),
        { threshold: 0.08, rootMargin: "0px 0px -6% 0px" },
      );

      sections.forEach((section, index) => {
        section.classList.add("motion-section", "is-reveal-pending");
        section.style.setProperty("--motion-delay", `${Math.min(index * 45, 180)}ms`);
      });

      const activationFrame = window.requestAnimationFrame(() => {
        sections.forEach((section) => {
          const { bottom, top } = section.getBoundingClientRect();
          if (top < window.innerHeight && bottom > 0) reveal(section);
          observer.observe(section);
        });
      });
      const visibilityFailsafe = window.setTimeout(() => sections.forEach(reveal), 1000);

      return () => {
        window.cancelAnimationFrame(activationFrame);
        window.clearTimeout(visibilityFailsafe);
        observer.disconnect();
      };
    } catch {
      // Motion must never make reading content dependent on an optional browser API.
    }
  }, [location]);

  useEffect(() => {
    const updateScrollState = () => {
      const maximum = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      const progress = Math.min(window.scrollY / maximum, 1);
      setScrollProgress(progress);
      setShowBackToTop(window.scrollY > 520);

      if (location === "/") {
        const probeY = window.scrollY + 180;
        const servicesSection = document.getElementById("services");
        const aboutSection = document.getElementById("about");
        if (servicesSection && probeY >= servicesSection.offsetTop && probeY < servicesSection.offsetTop + servicesSection.offsetHeight) {
          setActiveHash("#services");
        } else if (aboutSection && probeY >= aboutSection.offsetTop && probeY < aboutSection.offsetTop + aboutSection.offsetHeight) {
          setActiveHash("#about");
        } else {
          setActiveHash("");
        }
      }
    };

    const syncHash = () => setActiveHash(window.location.hash);

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("hashchange", syncHash);
    return () => {
      window.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("hashchange", syncHash);
    };
  }, [location]);

  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    setOpen(false);
    setFatawaMenuOpen(false);
    setIsExpanded(false);
    setActiveHash(typeof window !== "undefined" && location === "/" ? window.location.hash : "");
  }, [location]);

  useEffect(() => {
    if (!open) return;
    const originalOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  // Global Cmd+K / Ctrl+K listener for Quick Fatwa Search
  useEffect(() => {
    const handleCmdK = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleCmdK);
    return () => window.removeEventListener("keydown", handleCmdK);
  }, []);

  const returnToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });
  const urdu = language === "ur";

  return (
    <SmoothScroll>
      <div className={`site-shell min-h-screen overflow-x-hidden bg-[#F4F8FC] dark:bg-[#081B33] text-[#172B45] dark:text-[#EFF6FD] ${language === "ur" ? "font-urdu" : "font-sans"}`}>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-[#2878D0] focus:px-4 focus:py-2 focus:font-sans focus:text-xs focus:font-bold focus:text-white focus:shadow-lg"
        >
          {language === "ur" ? "اصل متن پر جائیں" : "Skip to main content"}
        </a>

        {/* Scroll Progress Indicator Bar at Top */}
        <div className="site-reading-progress" aria-hidden="true">
          <span style={{ transform: `scaleX(${scrollProgress})` }} />
        </div>

        {/* Global Quick Search Modal */}
        <QuickSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />

        {/* Bismillah & Contact Bar */}
        <div className="bismillah-bar px-4 py-2 sm:px-8">
          <div className="mx-auto grid max-w-[1360px] grid-cols-[1fr_auto_1fr] items-center gap-4 font-sans text-[10px] tracking-wide sm:text-xs">
            <div className="flex items-center gap-3 text-white/80">
              <a href="tel:+923332617671" className="flex items-center gap-2 transition hover:text-[#93C5FD]">
                <Phone className="h-3.5 w-3.5 text-[#93C5FD]" />
                <span className="ltr-isolate">+92 333 2617671</span>
              </a>
            </div>
            <span className="bismillah-script text-center text-[24px]" lang="ar" dir="rtl">بِسْمِ ٱللَّٰهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</span>
            <div className="flex items-center justify-end gap-3 text-white/80">
              <span className={`hidden md:inline text-[#BFDBFE] ${urdu ? "urdu-label" : "text-[11px]"}`}>
                {institutionalDate.hijri[language]} · {institutionalDate.gregorian[language]}
              </span>
              <a href="https://wa.me/923332617671" className="flex items-center gap-1.5 transition hover:text-[#93C5FD]" target="_blank" rel="noreferrer">
                <MessageCircle className="h-3.5 w-3.5 text-[#93C5FD]" />
                <span className="hidden sm:inline font-sans">WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* Header with Letterhead and Full Navigation at Top */}
        <header className="site-header relative z-40">
          <div className="royal-masthead"><InstitutionalLetterhead /></div>
          {!isDocked && (
            <div className="royal-nav relative z-40">
              <motion.div
                ref={dockRef}
                {...dockSpecularHandlers}
                initial={prefersReducedMotion ? false : { opacity: 0, y: -10, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={prefersReducedMotion ? { duration: 0.01 } : APPLE_SPRING_GENTLE}
                className="nav-glass-dock liquid-specular-track overflow-visible max-w-[1360px]"
              >
              <div className="relative z-10 flex min-h-[54px] items-center justify-between gap-2 px-3 sm:px-4">
                {/* Compact Mobile Brand Anchor */}
                <Link href="/" className="flex min-w-0 items-center gap-2 transition active:scale-[0.97] lg:hidden" aria-label="Darul Ifta Irshad-us-Saileen home">
                  <img src={officialLogo} alt="" aria-hidden="true" className="h-8 w-8 shrink-0 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]" />
                  <span className={`truncate text-white ${urdu ? "urdu-nav py-0.5 font-semibold" : "font-sans text-xs font-bold tracking-wide"}`}>
                    {language === "ur" ? "دارالافتاء ارشاد السائلین" : "Darul Ifta"}
                  </span>
                </Link>

                {/* Primary Nav Links (Exact Order Preserved + Gliding Hover & Active Pills) */}
                <nav
                  className="hidden min-w-0 items-center gap-0.5 xl:gap-1 lg:flex"
                  aria-label="Primary navigation"
                  onMouseLeave={() => {
                    setHoveredNav(null);
                    setFatawaMenuOpen(false);
                  }}
                >
                  {(() => {
                    const homeActive = isNavItemActive("/");
                    const homeHovered = hoveredNav === "home";
                    return (
                      <Link
                        href="/"
                        onClick={() => setActiveHash("")}
                        onMouseEnter={() => {
                          setHoveredNav("home");
                          setFatawaMenuOpen(false);
                        }}
                        className={`nav-link ${homeActive ? (prefersReducedMotion ? "nav-link-active nav-link-active-static" : "nav-link-active") : ""}`}
                      >
                        {homeHovered && !homeActive && !prefersReducedMotion && (
                          <motion.span
                            layoutId="nav-glass-hover-pill"
                            transition={APPLE_SPRING_GENTLE}
                            className="pointer-events-none absolute inset-0 rounded-xl bg-white/[0.11] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                          />
                        )}
                        {homeActive && !prefersReducedMotion && (
                          <>
                            <motion.span
                              layoutId="nav-glass-active-pill"
                              transition={APPLE_SPRING_GENTLE}
                              className="pointer-events-none absolute inset-0 rounded-xl border border-[#93C5FD]/45 bg-[#60A5FA]/22 shadow-[inset_0_1px_0_rgba(255,255,255,0.36),0_4px_14px_rgba(37,99,235,0.26)]"
                            />
                            <motion.span
                              layoutId="nav-glass-active-line"
                              transition={APPLE_SPRING_GENTLE}
                              className="pointer-events-none absolute inset-x-3 bottom-1 h-[2px] rounded-full bg-[#93C5FD]"
                            />
                          </>
                        )}
                        <span className="relative z-10">{t.home}</span>
                      </Link>
                    );
                  })()}
                  {links.map((item) => {
                    const itemHash = getItemHash(item.href);
                    const active = isNavItemActive(item.href);
                    const hovered = hoveredNav === item.href;
                    const isFatawa = item.href === "/fatawa";
                    const linkClasses = `nav-link ${active ? (prefersReducedMotion ? "nav-link-active nav-link-active-static" : "nav-link-active") : ""}`;
                    const glassLayers = (
                      <>
                        {hovered && !active && !prefersReducedMotion && (
                          <motion.span
                            layoutId="nav-glass-hover-pill"
                            transition={APPLE_SPRING_GENTLE}
                            className="pointer-events-none absolute inset-0 rounded-xl bg-white/[0.11] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                          />
                        )}
                        {active && !prefersReducedMotion && (
                          <>
                            <motion.span
                              layoutId="nav-glass-active-pill"
                              transition={APPLE_SPRING_GENTLE}
                              className="pointer-events-none absolute inset-0 rounded-xl border border-[#93C5FD]/45 bg-[#60A5FA]/22 shadow-[inset_0_1px_0_rgba(255,255,255,0.36),0_4px_14px_rgba(37,99,235,0.26)]"
                            />
                            <motion.span
                              layoutId="nav-glass-active-line"
                              transition={APPLE_SPRING_GENTLE}
                              className="pointer-events-none absolute inset-x-3 bottom-1 h-[2px] rounded-full bg-[#93C5FD]"
                            />
                          </>
                        )}
                      </>
                    );

                    if (isFatawa) {
                      return (
                        <div
                          key={item.label}
                          className="relative"
                          onMouseEnter={() => {
                            setHoveredNav(item.href);
                            setFatawaMenuOpen(true);
                          }}
                          onMouseLeave={() => setFatawaMenuOpen(false)}
                        >
                          <Link
                            href={item.href}
                            className={linkClasses}
                            aria-expanded={fatawaMenuOpen}
                          >
                            {glassLayers}
                            <span className="relative z-10">{item.label}</span>
                          </Link>

                          <AnimatePresence>
                            {fatawaMenuOpen && (
                              <motion.div
                                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.96 }}
                                transition={prefersReducedMotion ? { duration: 0.01 } : APPLE_SPRING_TACTILE}
                                dir={urdu ? "rtl" : "ltr"}
                                className={`absolute top-full z-50 mt-2.5 w-72 overflow-hidden rounded-2xl border border-[#BFDBFE]/32 bg-[#071D38]/92 p-2.5 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.32),0_22px_50px_-10px_rgba(2,12,28,0.62)] backdrop-blur-2xl ${urdu ? "right-0" : "left-0"}`}
                              >
                                <p className={`px-2.5 pt-1 pb-1.5 text-[#93C5FD] ${urdu ? "urdu-label" : "font-sans text-[9.5px] font-bold uppercase tracking-[0.18em]"}`}>
                                  {urdu ? "فقہی ابواب" : "Fatwa Divisions"}
                                </p>
                                <div className="flex flex-col gap-0.5">
                                  {FATAWA_QUICK_DIVISIONS.map((div) => (
                                    <Link
                                      key={div.key}
                                      href={div.href}
                                      onClick={() => setFatawaMenuOpen(false)}
                                      className="flex items-center justify-between rounded-xl px-2.5 py-2 text-white/90 transition hover:bg-white/[0.12] hover:text-white active:scale-[0.98]"
                                    >
                                      <span className={urdu ? "urdu-nav" : "font-sans text-xs font-medium"}>
                                        {urdu ? div.ur : div.en}
                                      </span>
                                      <ChevronRight className={`h-3.5 w-3.5 shrink-0 text-[#93C5FD] ${urdu ? "rotate-180" : ""}`} />
                                    </Link>
                                  ))}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    }

                    return item.href.includes("#") ? (
                      <a
                        key={item.label}
                        href={item.href}
                        onClick={() => setActiveHash(itemHash)}
                        onMouseEnter={() => {
                          setHoveredNav(item.href);
                          setFatawaMenuOpen(false);
                        }}
                        className={linkClasses}
                      >
                        {glassLayers}
                        <span className="relative z-10">{item.label}</span>
                      </a>
                    ) : (
                      <Link
                        key={item.label}
                        href={item.href}
                        onMouseEnter={() => {
                          setHoveredNav(item.href);
                          setFatawaMenuOpen(false);
                        }}
                        className={linkClasses}
                      >
                        {glassLayers}
                        <span className="relative z-10">{item.label}</span>
                      </Link>
                    );
                  })}
                  <a
                    href={onlineBayanUrl}
                    target="_blank"
                    rel="noreferrer"
                    onMouseEnter={() => {
                      setHoveredNav("bayan");
                      setFatawaMenuOpen(false);
                    }}
                    className="nav-link nav-link-bayan"
                  >
                    <span>{language === "ur" ? "آن لائن بیان" : "Online Bayan"}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 text-[#93C5FD]" />
                  </a>
                </nav>

                {/* Utility Actions: Tactile Apple Glass Buttons */}
                <div className="relative z-10 flex shrink-0 items-center gap-1.5 sm:gap-2">
                  <motion.button
                    type="button"
                    onClick={() => setSearchOpen(true)}
                    whileHover={prefersReducedMotion ? undefined : APPLE_PRESS_BUTTON.whileHover}
                    whileTap={prefersReducedMotion ? undefined : APPLE_PRESS_BUTTON.whileTap}
                    transition={APPLE_SPRING_TACTILE}
                    className={`apple-press-btn flex items-center gap-1.5 rounded-xl border border-[#BFDBFE]/28 bg-white/[0.1] px-2.5 text-white/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-md hover:border-[#93C5FD]/60 hover:bg-white/[0.18] hover:text-white ${urdu ? "min-h-[2.45rem] py-1" : "h-9 text-xs"}`}
                    title={language === "ur" ? "فوری تلاش (Ctrl+K)" : "Search Fatwas (Ctrl+K)"}
                    aria-label="Search Fatwas"
                  >
                    <Search className="h-3.5 w-3.5 text-[#93C5FD]" />
                    <span className={`hidden xl:inline ${urdu ? "urdu-btn" : "font-sans text-[11px]"}`}>{language === "ur" ? "تلاش..." : "Search..."}</span>
                    <kbd className="hidden xl:inline rounded border border-[#BFDBFE]/25 bg-white/[0.08] px-1 font-mono text-[9px] text-[#BFDBFE]" dir="ltr">⌘K</kbd>
                  </motion.button>

                  {toggleTheme && (
                    <motion.button
                      type="button"
                      onClick={toggleTheme}
                      whileHover={prefersReducedMotion ? undefined : APPLE_PRESS_ICON.whileHover}
                      whileTap={prefersReducedMotion ? undefined : APPLE_PRESS_ICON.whileTap}
                      transition={APPLE_SPRING_TACTILE}
                      className="apple-press-btn grid h-9 w-9 place-items-center rounded-xl border border-[#BFDBFE]/28 bg-white/[0.1] text-white/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-md hover:border-[#93C5FD]/60 hover:bg-white/[0.18] hover:text-[#BAE6FD]"
                      aria-label="Toggle dark mode"
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={theme}
                          initial={prefersReducedMotion ? false : { rotate: -35, scale: 0.7, opacity: 0 }}
                          animate={{ rotate: 0, scale: 1, opacity: 1 }}
                          exit={prefersReducedMotion ? undefined : { rotate: 35, scale: 0.7, opacity: 0 }}
                          transition={{ duration: 0.16, ease: APPLE_EASE }}
                          className="inline-flex"
                        >
                          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                        </motion.span>
                      </AnimatePresence>
                    </motion.button>
                  )}

                  <motion.button
                    type="button"
                    onClick={() => setLanguage(language === "ur" ? "en" : "ur")}
                    whileHover={prefersReducedMotion ? undefined : APPLE_PRESS_BUTTON.whileHover}
                    whileTap={prefersReducedMotion ? undefined : APPLE_PRESS_BUTTON.whileTap}
                    transition={APPLE_SPRING_TACTILE}
                    lang={urdu ? "en" : "ur"}
                    dir={urdu ? "ltr" : "rtl"}
                    className={`apple-press-btn rounded-xl border border-[#BFDBFE]/28 bg-white/[0.1] text-[12.6672px] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-md hover:border-[#93C5FD]/60 hover:bg-white/[0.18] hover:text-[#BAE6FD] ${urdu ? "h-9 px-2.5 font-sans font-bold tracking-wide" : "min-h-[2.45rem] py-0.5 urdu-btn px-3"}`}
                    aria-label="Switch language"
                  >
                    {t.lang}
                  </motion.button>

                  <Link
                    href="/ask-fatwa"
                    className={`apple-press-btn relative hidden sm:inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#93C5FD]/50 bg-gradient-to-b from-[#3B82F6]/90 to-[#1D4ED8]/95 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.42),0_6px_18px_rgba(29,78,216,0.36)] hover:-translate-y-0.5 hover:from-[#60A5FA]/95 hover:to-[#2563EB] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_10px_24px_rgba(37,99,235,0.44)] ${urdu ? "min-h-[2.45rem] px-3.5 py-1 urdu-btn font-semibold" : "h-9 px-3.5 font-sans text-xs font-bold"}`}
                  >
                    <BookOpenCheck className="h-3.5 w-3.5 text-[#E0F2FE]" />
                    <span>{language === "ur" ? "فتویٰ دریافت کریں" : "Ask a Fatwa"}</span>
                  </Link>

                  <motion.button
                    type="button"
                    onClick={() => setOpen(!open)}
                    whileTap={prefersReducedMotion ? undefined : APPLE_PRESS_ICON.whileTap}
                    transition={APPLE_SPRING_TACTILE}
                    className="apple-press-btn grid h-9 w-9 place-items-center rounded-xl border border-[#BFDBFE]/28 bg-white/[0.1] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-md hover:border-[#93C5FD]/60 hover:bg-white/[0.18] lg:hidden"
                    aria-label="Toggle navigation"
                    aria-expanded={open}
                    aria-controls="mobile-primary-navigation"
                  >
                    {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </header>

      {/* Mobile Navigation Panel — Spring Apple Sheet Presentation */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
            className="mobile-nav-overlay lg:hidden"
            dir="ltr"
            role="presentation"
          >
            <button type="button" className="mobile-nav-backdrop" aria-label="Close navigation" onClick={() => setOpen(false)} />
            <motion.div
              id="mobile-primary-navigation"
              dir={urdu ? "rtl" : "ltr"}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 28, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 24, scale: 0.98 }}
              transition={prefersReducedMotion ? { duration: 0.01 } : APPLE_SPRING_SHEET}
              className="mobile-nav-panel"
            >
              <div className="mb-4 flex items-center justify-between border-b border-[#BFDBFE]/15 pb-3.5">
                <p className={`text-[#93C5FD] ${urdu ? "urdu-label font-semibold" : "font-sans text-[10px] font-bold uppercase tracking-[.18em]"}`}>
                  {language === "ur" ? "رہنمائی کے راستے" : "Explore guidance"}
                </p>
                <motion.button
                  type="button"
                  onClick={() => setOpen(false)}
                  whileTap={prefersReducedMotion ? undefined : APPLE_PRESS_ICON.whileTap}
                  className="apple-press-btn grid h-9 w-9 place-items-center rounded-xl border border-[#BFDBFE]/25 bg-white/[0.08] text-white transition hover:border-[#93C5FD]/50 hover:bg-white/[0.16]"
                  aria-label="Close navigation"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              </div>
              <nav className="flex flex-col gap-0.5">
                {[
                  { href: "/", label: t.home },
                  ...links,
                  { href: "/ask-fatwa", label: language === "ur" ? "فتویٰ دریافت کریں" : "Ask a Fatwa" },
                ].map((item, index) => {
                  const itemHash = getItemHash(item.href);
                  const mobileActive = isNavItemActive(item.href);
                  const mobileClasses = `mobile-nav-link ${mobileActive ? "mobile-nav-link-active" : ""}`;
                  return item.href.includes("#") ? (
                    <a
                      onClick={() => {
                        setActiveHash(itemHash);
                        setOpen(false);
                      }}
                      key={item.label}
                      href={item.href}
                      className={mobileClasses}
                      style={{ "--mobile-nav-index": index } as CSSProperties}
                    >
                      <span>{item.label}</span>
                      <ChevronRight className={`h-4 w-4 text-[#93C5FD] ${urdu ? "rotate-180" : ""}`} />
                    </a>
                  ) : (
                    <Link
                      onClick={() => {
                        setActiveHash("");
                        setOpen(false);
                      }}
                      key={item.label}
                      href={item.href}
                      className={mobileClasses}
                      style={{ "--mobile-nav-index": index } as CSSProperties}
                    >
                      <span>{item.label}</span>
                      <ChevronRight className={`h-4 w-4 text-[#93C5FD] ${urdu ? "rotate-180" : ""}`} />
                    </Link>
                  );
                })}
                <a href={onlineBayanUrl} target="_blank" rel="noreferrer" className="mobile-nav-bayan">
                  <span>{language === "ur" ? "آن لائن بیان سنیں" : "Listen to Online Bayan"}</span>
                  <ExternalLink className="h-4 w-4 text-[#93C5FD]" />
                </a>
              </nav>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

        {/* Apple Dynamic Island Floating Navigation (When Scrolled Down) */}
        <AnimatePresence>
          {isDocked && (
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0, y: -20, scale: 0.9 } : { opacity: 0, y: -26, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -18, scale: 0.95 }}
              transition={prefersReducedMotion ? { duration: 0.01 } : APPLE_SPRING_GENTLE}
              className="fixed top-3.5 left-1/2 -translate-x-1/2 z-50 px-3 w-full max-w-xl"
            >
              <motion.div
                layout
                transition={APPLE_SPRING_GENTLE}
                className={`nav-glass-dock liquid-specular-track overflow-hidden transition-all duration-300 ${
                  isExpanded ? "rounded-3xl p-5 shadow-[0_32px_75px_rgba(2,12,28,0.78)]" : "rounded-full px-4 py-2.5 shadow-[0_22px_55px_rgba(2,12,28,0.62)]"
                } border border-[#BFDBFE]/50 bg-[#071D38]/94 backdrop-blur-2xl`}
              >
                {!isExpanded ? (
                  <div className="flex items-center justify-between gap-3">
                    <Link href="/" className="flex min-w-0 items-center gap-2.5 transition active:scale-95" onClick={() => setIsExpanded(false)}>
                      <img src={officialLogo} alt="" className="h-10 w-auto shrink-0 object-contain drop-shadow sm:h-11" />
                      <span className={`text-white truncate max-w-[195px] sm:max-w-xs ${urdu ? "urdu-nav py-0.5 font-semibold" : "font-sans text-xs font-bold tracking-wide"}`}>
                        {language === "ur" ? "دارالافتاء ارشاد السائلین" : "Darul Ifta Irshad-us-Saileen"}
                      </span>
                    </Link>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSearchOpen(true)}
                        className="grid h-8 w-8 place-items-center rounded-full bg-white/[0.12] text-white transition hover:bg-white/[0.22]"
                        title={language === "ur" ? "تلاش" : "Search"}
                        aria-label="Search"
                      >
                        <Search className="h-3.5 w-3.5 text-[#93C5FD]" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsExpanded(true)}
                        className={`flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#2878D0] to-[#123B66] px-4 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.38),0_4px_14px_rgba(40,120,208,0.34)] transition hover:from-[#3B82F6] hover:to-[#1D4ED8] ${urdu ? "urdu-btn py-1 font-semibold" : "py-1.5 font-sans text-xs font-bold"}`}
                        aria-expanded={isExpanded}
                      >
                        <Menu className="h-3.5 w-3.5" />
                        <span>{language === "ur" ? "مینو" : "Menu"}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col gap-3.5"
                  >
                    <div className="flex items-center justify-between border-b border-white/15 pb-3">
                      <Link href="/" onClick={() => setIsExpanded(false)} className="flex items-center gap-2">
                        <img src={officialLogo} alt="" className="h-7 w-7 object-contain" />
                        <span className={`text-white ${urdu ? "urdu-nav font-semibold" : "font-sans text-xs font-bold"}`}>
                          {language === "ur" ? "دارالافتاء ارشاد السائلین" : "Darul Ifta Irshad-us-Saileen"}
                        </span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => setIsExpanded(false)}
                        className="grid h-7 w-7 place-items-center rounded-full bg-white/[0.12] text-white hover:bg-white/[0.22]"
                        aria-label="Close menu"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        href="/"
                        onClick={() => setIsExpanded(false)}
                        className={`flex items-center gap-2 rounded-xl bg-white/[0.08] px-3.5 py-2 text-white transition hover:bg-white/[0.16] ${urdu ? "urdu-nav" : "text-xs font-semibold"}`}
                      >
                        <span>{t.home}</span>
                      </Link>
                      {links.map((item) => (
                        <Link
                          key={item.label}
                          href={item.href}
                          onClick={() => setIsExpanded(false)}
                          className={`flex items-center gap-2 rounded-xl bg-white/[0.08] px-3.5 py-2 text-white transition hover:bg-white/[0.16] ${urdu ? "urdu-nav" : "text-xs font-semibold"}`}
                        >
                          <span>{item.label}</span>
                        </Link>
                      ))}
                    </div>

                    <div className="flex items-center justify-between border-t border-white/15 pt-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setIsExpanded(false);
                            setSearchOpen(true);
                          }}
                          className={`flex items-center gap-1.5 rounded-xl bg-white/[0.1] px-3 py-1.5 text-white hover:bg-white/[0.18] ${urdu ? "urdu-btn" : "text-xs"}`}
                        >
                          <Search className="h-3.5 w-3.5 text-[#93C5FD]" />
                          <span>{language === "ur" ? "تلاش" : "Search"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setLanguage(language === "ur" ? "en" : "ur")}
                          lang={urdu ? "en" : "ur"}
                          dir={urdu ? "ltr" : "rtl"}
                          className={`rounded-xl bg-white/[0.1] px-3 py-1.5 font-bold text-white hover:bg-white/[0.18] ${urdu ? "font-sans text-xs" : "urdu-btn"}`}
                        >
                          {t.lang}
                        </button>
                      </div>
                      <Link
                        href="/ask-fatwa"
                        onClick={() => setIsExpanded(false)}
                        className={`rounded-xl bg-[#2878D0] px-3.5 py-1.5 text-white shadow-md hover:bg-[#1D4ED8] ${urdu ? "urdu-btn font-semibold" : "text-xs font-bold"}`}
                      >
                        {language === "ur" ? "فتویٰ دریافت کریں" : "Ask a Fatwa"}
                      </Link>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Page Content — Apple-style Non-blocking Spring Transition */}
        <motion.div
          id="main-content"
          tabIndex={-1}
          key={location}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8, scale: 0.995 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={prefersReducedMotion ? { duration: 0.01 } : { duration: 0.28, ease: APPLE_EASE }}
          className="page-canvas page-canvas-enter outline-none"
        >
          {children}
        </motion.div>

        {/* Deep Blue Liquid Glass Footer */}
        <footer className="site-footer relative overflow-hidden bg-[#0A192F] text-white">
          <div className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage: "url('/manus-storage/darul-ifta-geometric-pattern_a1249f4a.jpg')", backgroundSize: "360px" }} />
          <div className="relative mx-auto max-w-[1360px] px-5 pb-7 pt-16 sm:px-8 lg:pt-20">
            <div className="grid gap-12 border-b border-white/15 pb-12 lg:grid-cols-[1.3fr_0.75fr_0.85fr_1.1fr]">
              {/* Brand and Mission */}
              <div>
                <BrandMark />
                <p className={`mt-6 max-w-sm text-white/75 ${urdu ? "urdu-body" : "font-sans text-sm leading-7 text-white/70"}`}>{t.aboutText}</p>
                <div className="mt-6 flex flex-wrap gap-2.5">
                  <a href="https://wa.me/923332617671" target="_blank" rel="noreferrer" className="footer-icon apple-press-btn" aria-label="WhatsApp">
                    <MessageCircle className="h-4 w-4" />
                  </a>
                  <a href={whatsappChannelUrl} target="_blank" rel="noreferrer" className="footer-icon apple-press-btn" aria-label={language === "ur" ? "واٹس ایپ چینل" : "WhatsApp Channel"}>
                    <Radio className="h-4 w-4" />
                  </a>
                  <a href={youtubeChannelUrl} target="_blank" rel="noreferrer" className="footer-icon apple-press-btn" aria-label="YouTube Mufti Faisal Hayat">
                    <Youtube className="h-4 w-4" />
                  </a>
                  <a href="tel:+923332617671" className="footer-icon apple-press-btn" aria-label="Call Darul Ifta">
                    <Phone className="h-4 w-4" />
                  </a>
                  <a href="mailto:ask.darulifa.irshadussaaileen@gmail.com" className="footer-icon apple-press-btn" aria-label="Email Darul Ifta">
                    <Mail className="h-4 w-4" />
                  </a>
                </div>
              </div>

              {/* Quick Links */}
              <div>
                <h3 className="footer-title">{t.quick}</h3>
                <div className="footer-links">
                  {links.slice(0, 5).map((item) =>
                    item.href.includes("#") ? (
                      <a href={item.href} key={item.label}>{item.label}</a>
                    ) : (
                      <Link href={item.href} key={item.label}>{item.label}</Link>
                    )
                  )}
                </div>
              </div>

              {/* Services */}
              <div>
                <h3 className="footer-title">{t.serviceLinks}</h3>
                <div className="footer-links">
                  <Link href="/fatawa">{language === "ur" ? "فتویٰ سروس" : "Fatwa Service"}</Link>
                  <a href="/#services">{language === "ur" ? "اسلامی تعلیم" : "Islamic Education"}</a>
                  <a href="/#services">{language === "ur" ? "اشاعت و طباعت" : "Publications"}</a>
                  <Link href="/ask-fatwa">{language === "ur" ? "علمی مشاورت" : "Scholarly Consultation"}</Link>
                  <a href={onlineBayanUrl} target="_blank" rel="noreferrer" className="text-[#93C5FD]">{language === "ur" ? "آن لائن بیان" : "Online Bayan"}</a>
                  <a href={youtubeChannelUrl} target="_blank" rel="noreferrer" className="text-[#93C5FD]">{language === "ur" ? "یوٹیوب بیانات" : "YouTube Lectures"}</a>
                </div>
              </div>

              {/* Official Channels & Contact */}
              <div>
                <h3 className="footer-title">{language === "ur" ? "سرکاری علمی ذرائع" : "Follow Official Updates"}</h3>
                <p className={`mt-2 text-white/75 ${urdu ? "urdu-body" : "font-sans text-xs leading-relaxed text-white/70"}`}>
                  {language === "ur"
                    ? "روزانہ شرعی پیغامات اور اعلانات کے لیے ہمارے سرکاری واٹس ایپ چینل اور روزانہ پوسٹس سے جڑے رہیں۔"
                    : "Stay connected with published Daily Posts and verified announcements through our official channels."}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a
                    href={whatsappChannelUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={`apple-press-btn inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-[#2878D0] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] hover:bg-[#1E66B8] ${urdu ? "urdu-btn px-4 py-1.5 font-semibold" : "px-3.5 py-2 text-xs font-bold"}`}
                  >
                    <Radio className="h-3.5 w-3.5" />
                    <span>{language === "ur" ? "واٹس ایپ چینل" : "WhatsApp Channel"}</span>
                  </a>
                  <Link
                    href="/daily-posts"
                    className={`apple-press-btn inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/[0.10] text-white backdrop-blur-md hover:border-[#93C5FD] hover:bg-white/[0.16] hover:text-[#DCEBFA] ${urdu ? "urdu-btn px-4 py-1.5 font-semibold" : "px-3.5 py-2 text-xs font-semibold"}`}
                  >
                    <span>{t.dailyPosts}</span>
                  </Link>
                </div>

                <div className="mt-6 border-t border-white/10 pt-4">
                  <h3 className="footer-title">{t.contactUs}</h3>
                  <p className={`mt-1 text-white/75 ${urdu ? "urdu-label" : "font-sans text-xs leading-5 text-white/70"}`}>{t.location}</p>
                  <a href="tel:+923332617671" className="mt-2 inline-block ltr-isolate text-xs font-semibold text-[#DCEBFA] transition hover:text-white">+92 333 2617671</a>
                  <a href="mailto:ask.darulifa.irshadussaaileen@gmail.com" className="mt-1 block break-all ltr-isolate text-xs text-[#DCEBFA] transition hover:text-white">
                    ask.darulifa.irshadussaaileen@gmail.com
                  </a>
                  <a href={whatsappChannelUrl} target="_blank" rel="noreferrer" className={`mt-2 inline-flex items-center gap-1.5 text-[#93C5FD] transition hover:text-white ${urdu ? "urdu-nav" : "font-sans text-xs"}`}>
                    <Radio className="h-3.5 w-3.5" />
                    <span>{language === "ur" ? "واٹس ایپ چینل" : "WhatsApp Channel"}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <div className="mt-3">
                    <Link href="/ask-fatwa" className={`inline-flex items-center gap-2 text-white transition hover:text-[#93C5FD] ${urdu ? "urdu-btn" : "text-xs"}`}>
                      <HeartHandshake className="h-4 w-4 text-[#60A5FA]" />
                      <span>{language === "ur" ? "شرعی سوال جمع کروائیں" : "Submit a question"}</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Copyright & Legal Links */}
            <div className={`flex flex-col items-center justify-between gap-3 pt-7 text-white/60 sm:flex-row ${urdu ? "urdu-label" : "font-sans text-[11px]"}`}>
              <span><span className="ltr-isolate">© {new Date().getFullYear()} Darul Ifta Irshad-us-Saileen Karachi.</span> {t.rights}</span>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <Link href="/privacy" className="transition hover:text-[#DCEBFA]">
                  {language === "ur" ? "تحفظِ راز داری" : "Privacy Policy"}
                </Link>
                <span className="text-white/20">•</span>
                <Link href="/terms" className="transition hover:text-[#DCEBFA]">
                  {language === "ur" ? "شرائط و ضوابط" : "Terms & Conditions"}
                </Link>
                <span className="text-white/20">•</span>
                <Link href="/admin" className="transition hover:text-[#93C5FD] font-semibold">
                  {urdu ? "انتظامیہ" : "Admin Portal"}
                </Link>
              </div>
            </div>
          </div>
        </footer>

        {/* Unobtrusive Floating Liquid Glass Official WhatsApp Channel Access */}
        <motion.a
          href={whatsappChannelUrl}
          target="_blank"
          rel="noreferrer"
          whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.02 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.96, y: 1 }}
          transition={APPLE_SPRING_TACTILE}
          className="floating-channel-pill"
          aria-label={language === "ur" ? "مفتی فیصل حیات آفیشل واٹس ایپ چینل" : "Mufti Faisal Hayat Official WhatsApp Channel"}
          title={language === "ur" ? "مفتی فیصل حیات آفیشل" : "Mufti Faisal Hayat Official"}
        >
          <Radio className="h-4 w-4 text-[#93C5FD]" />
          <span>{language === "ur" ? "مفتی فیصل حیات آفیشل" : "Mufti Faisal Hayat Official"}</span>
        </motion.a>

        {/* Back to top floating Liquid Glass button */}
        <AnimatePresence>
          {showBackToTop && (
            <motion.button
              type="button"
              onClick={returnToTop}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.92 }}
              whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.03 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.95, y: 1 }}
              transition={APPLE_SPRING_TACTILE}
              className="back-to-top"
              aria-label={language === "ur" ? "اوپر جائیں" : "Back to top"}
            >
              <ArrowUp className="h-4 w-4" />
              <span>{language === "ur" ? "اوپر" : "Top"}</span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </SmoothScroll>
  );
}
