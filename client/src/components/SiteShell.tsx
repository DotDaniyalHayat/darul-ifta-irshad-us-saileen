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
import { motion, useReducedMotion } from "framer-motion";
import { useTheme } from "@/contexts/ThemeContext";
import { useInstitutionalDate } from "@/data/institutionalDateApi";
import { QuickSearchModal } from "./QuickSearchModal";
import { SmoothScroll } from "./SmoothScroll";

const officialLogo = "/manus-storage/darul-ifta-logo-transparent_c2993680.png";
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
    <Link href="/" className={`group flex items-center gap-3 ${centered ? "brand-mark-center flex-col gap-0.5" : "text-left"}`} aria-label="Darul Ifta Irshad-us-Saileen home">
      <span className={`${centered ? "h-[62px] w-[62px] sm:h-[72px] sm:w-[72px]" : compact ? "h-11 w-11" : "h-14 w-14"} flex shrink-0 items-center justify-center overflow-hidden bg-transparent transition duration-300 group-hover:-translate-y-0.5`}>
        <img src={officialLogo} alt="Darul Ifta Irshad-us-Saileen official logo" className="h-full w-full object-contain transition duration-300 group-hover:scale-105" />
      </span>
      <span className={`min-w-0 leading-none ${centered ? "text-center" : "text-white"}`}>
        <span className={`block font-urdu ${centered ? "brand-urdu-name text-[21px] leading-[1.55] text-[#123B66] sm:text-[25px]" : "text-[13px] leading-6 text-[#DCEBFA]"}`}>دارالافتاء ارشاد السائلین</span>
        <span className={`block font-sans font-semibold uppercase ${centered ? "brand-english-name mt-1 text-[11px] tracking-[0.20em] text-[#2878D0] sm:text-[13px]" : "text-[9px] tracking-[0.18em] text-white/85 sm:text-[10px]"}`}>Darul Ifta Irshad-us-Saileen</span>
      </span>
    </Link>
  );
}

function InstitutionalLetterhead() {
  return (
    <div className="institutional-letterhead">
      <div className="letterhead-grid">
        <div className="letterhead-english" lang="en">
          <p className="letterhead-english-name">Darul Ifta <span>Irshad-us-Saileen</span><small>Karachi</small></p>
          <p className="letterhead-address letterhead-address-en">Al-Mujeeb Garden A-31, Model Colony, Karachi</p>
        </div>

        <Link href="/" className="letterhead-logo-link" aria-label="Darul Ifta Irshad-us-Saileen home">
          <span className="letterhead-logo-frame">
            <img src={officialLogo} alt="Darul Ifta Irshad-us-Saileen official logo" className="letterhead-logo" />
          </span>
          <span className="letterhead-logo-caption" aria-hidden="true">Darul Ifta<br />Irshad-us-Saileen</span>
        </Link>

        <div className="letterhead-urdu" lang="ur" dir="rtl">
          <p className="letterhead-urdu-name">
            <span className="letterhead-urdu-accessible-text">دارالافتاء ارشاد السائلین کراچی</span>
            <img
              src="/manus-storage/masthead-urdu-calligraphy-reference_da060155.png"
              alt=""
              aria-hidden="true"
              className="letterhead-urdu-calligraphy-image"
            />
          </p>
          <p className="letterhead-address letterhead-address-ur">المجیب گارڈن اے-31 ماڈل کالونی کراچی</p>
        </div>
      </div>
      <span className="letterhead-baseline" aria-hidden="true" />
    </div>
  );
}

export function SectionHeading({ eyebrow, title, description, align = "start", tone = "navy" }: { eyebrow: string; title: string; description?: string; align?: "start" | "center"; tone?: "navy" | "light" }) {
  return (
    <div className={`section-heading ${align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}`}>
      <div className={`section-eyebrow mb-4 flex items-center gap-3 ${align === "center" ? "justify-center" : ""}`}>
        <span className="h-px w-9 bg-[#2878D0]" /><span className={`font-sans text-[10px] font-bold uppercase tracking-[0.22em] ${tone === "light" ? "text-[#F2E3BC]" : "text-[#075A9B]"}`}>{eyebrow}</span><span className="h-1.5 w-1.5 rotate-45 bg-[#2878D0]" />
      </div>
      <h2 className={`section-title font-display text-4xl leading-[1.08] ${tone === "light" ? "text-[#FFF9E8]" : "text-[#0B2A4A]"} sm:text-5xl`}>{title}</h2>
      {description && <p className={`section-description mt-5 max-w-xl font-sans text-sm leading-7 ${tone === "light" ? "text-white/80" : "text-[#4A6282]"} sm:text-base`}>{description}</p>}
    </div>
  );
}

export default function SiteShell({ children }: { children: ReactNode }) {
  const { language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [activeHash, setActiveHash] = useState<string>(() => (typeof window !== "undefined" ? window.location.hash : ""));
  const [location] = useLocation();
  const prefersReducedMotion = useReducedMotion();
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

  useEffect(() => {
    setOpen(false);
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
                <Phone className="h-3.5 w-3.5 text-[#93C5FD]" />+92 333 2617671
              </a>
            </div>
            <span className="bismillah-script text-center">بِسْمِ ٱللَّٰهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</span>
            <div className="flex items-center justify-end gap-3 text-white/80">
              <span className="hidden md:inline text-[11px] text-[#BFDBFE]">
                {institutionalDate.hijri[language]} · {institutionalDate.gregorian[language]}
              </span>
              <a href="https://wa.me/923332617671" className="flex items-center gap-1.5 transition hover:text-[#93C5FD]" target="_blank" rel="noreferrer">
                <MessageCircle className="h-3.5 w-3.5 text-[#93C5FD]" />
                <span className="hidden sm:inline">WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* Header with Letterhead and Detached Floating Apple iOS Liquid Glass Blue Navbar */}
        <header className={`site-header sticky top-0 z-40 ${scrollProgress > 0.025 ? "site-header-condensed" : ""}`}>
          <div className="royal-masthead"><InstitutionalLetterhead /></div>
          <div className="royal-nav">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="nav-glass-dock"
            >
              <div className="relative flex min-h-[54px] items-center justify-between gap-2 px-3 sm:px-4">
                {/* Compact Mobile Brand Anchor */}
                <Link href="/" className="flex min-w-0 items-center gap-2 lg:hidden" aria-label="Darul Ifta Irshad-us-Saileen home">
                  <img src={officialLogo} alt="" aria-hidden="true" className="h-8 w-8 shrink-0 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]" />
                  <span className="truncate font-sans text-xs font-bold tracking-wide text-white">
                    {language === "ur" ? "دارالافتاء ارشاد السائلین" : "Darul Ifta"}
                  </span>
                </Link>

                {/* Primary Nav Links (Exact Order Preserved) */}
                <nav className="hidden min-w-0 items-center gap-0.5 xl:gap-1 lg:flex" aria-label="Primary navigation">
                  {(() => {
                    const homeActive = isNavItemActive("/");
                    return (
                      <Link
                        href="/"
                        onClick={() => setActiveHash("")}
                        className={`nav-link ${homeActive ? (prefersReducedMotion ? "nav-link-active nav-link-active-static" : "nav-link-active") : ""}`}
                      >
                        {homeActive && !prefersReducedMotion && (
                          <>
                            <motion.span
                              layoutId="nav-glass-active-pill"
                              transition={{ type: "spring", stiffness: 380, damping: 32 }}
                              className="pointer-events-none absolute inset-0 rounded-xl border border-[#93C5FD]/40 bg-[#60A5FA]/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_4px_12px_rgba(37,99,235,0.22)]"
                            />
                            <motion.span
                              layoutId="nav-glass-active-line"
                              transition={{ type: "spring", stiffness: 380, damping: 32 }}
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
                    const linkClasses = `nav-link ${active ? (prefersReducedMotion ? "nav-link-active nav-link-active-static" : "nav-link-active") : ""}`;
                    const activePill = active && !prefersReducedMotion && (
                      <>
                        <motion.span
                          layoutId="nav-glass-active-pill"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                          className="pointer-events-none absolute inset-0 rounded-xl border border-[#93C5FD]/40 bg-[#60A5FA]/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_4px_12px_rgba(37,99,235,0.22)]"
                        />
                        <motion.span
                          layoutId="nav-glass-active-line"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                          className="pointer-events-none absolute inset-x-3 bottom-1 h-[2px] rounded-full bg-[#93C5FD]"
                        />
                      </>
                    );

                    return item.href.includes("#") ? (
                      <a
                        key={item.label}
                        href={item.href}
                        onClick={() => setActiveHash(itemHash)}
                        className={linkClasses}
                      >
                        {activePill}
                        <span className="relative z-10">{item.label}</span>
                      </a>
                    ) : (
                      <Link key={item.label} href={item.href} className={linkClasses}>
                        {activePill}
                        <span className="relative z-10">{item.label}</span>
                      </Link>
                    );
                  })}
                  <a href={onlineBayanUrl} target="_blank" rel="noreferrer" className="nav-link nav-link-bayan">
                    <span>{language === "ur" ? "آن لائن بیان" : "Online Bayan"}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 text-[#93C5FD]" />
                  </a>
                </nav>

                {/* Utility Actions: Search Trigger, Theme Toggle, Lang Switcher, Blue Glass CTA */}
                <div className="relative z-10 flex shrink-0 items-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={() => setSearchOpen(true)}
                    className="flex h-9 items-center gap-1.5 rounded-xl border border-[#BFDBFE]/25 bg-white/[0.08] px-2.5 text-xs text-white/90 backdrop-blur-md transition hover:border-[#93C5FD]/55 hover:bg-white/[0.16] hover:text-white"
                    title={language === "ur" ? "فوری تلاش (Ctrl+K)" : "Search Fatwas (Ctrl+K)"}
                    aria-label="Search Fatwas"
                  >
                    <Search className="h-3.5 w-3.5 text-[#93C5FD]" />
                    <span className="hidden xl:inline font-sans text-[11px]">{language === "ur" ? "تلاش..." : "Search..."}</span>
                    <kbd className="hidden xl:inline rounded border border-[#BFDBFE]/25 bg-white/[0.06] px-1 font-mono text-[9px] text-[#BFDBFE]">⌘K</kbd>
                  </button>

                  {toggleTheme && (
                    <button
                      type="button"
                      onClick={toggleTheme}
                      className="grid h-9 w-9 place-items-center rounded-xl border border-[#BFDBFE]/25 bg-white/[0.08] text-white/90 backdrop-blur-md transition hover:border-[#93C5FD]/55 hover:bg-white/[0.16] hover:text-[#BAE6FD]"
                      aria-label="Toggle dark mode"
                    >
                      {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                    </button>
                  )}

                  <button
                    onClick={() => setLanguage(language === "ur" ? "en" : "ur")}
                    className="h-9 rounded-xl border border-[#BFDBFE]/25 bg-white/[0.08] px-2.5 font-sans text-[11px] font-bold tracking-wide text-white backdrop-blur-md transition hover:border-[#93C5FD]/55 hover:bg-white/[0.16] hover:text-[#BAE6FD]"
                    aria-label="Switch language"
                  >
                    {t.lang}
                  </button>

                  <Link
                    href="/ask-fatwa"
                    className="relative hidden sm:inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#93C5FD]/45 bg-gradient-to-b from-[#3B82F6]/85 to-[#1D4ED8]/90 px-3.5 font-sans text-xs font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.34),0_6px_18px_rgba(29,78,216,0.34)] transition duration-200 hover:-translate-y-0.5 hover:from-[#60A5FA]/90 hover:to-[#2563EB]/95 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.42),0_8px_22px_rgba(37,99,235,0.42)] active:scale-95"
                  >
                    <BookOpenCheck className="h-3.5 w-3.5 text-[#E0F2FE]" />
                    <span>{language === "ur" ? "فتویٰ دریافت کریں" : "Ask a Fatwa"}</span>
                  </Link>

                  <button
                    onClick={() => setOpen(!open)}
                    className="grid h-9 w-9 place-items-center rounded-xl border border-[#BFDBFE]/25 bg-white/[0.08] text-white backdrop-blur-md transition hover:border-[#93C5FD]/55 hover:bg-white/[0.16] lg:hidden"
                    aria-label="Toggle navigation"
                    aria-expanded={open}
                    aria-controls="mobile-primary-navigation"
                  >
                    {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Mobile Navigation Panel */}
            {open && (
              <div className="mobile-nav-overlay lg:hidden" role="presentation">
                <button type="button" className="mobile-nav-backdrop" aria-label="Close navigation" onClick={() => setOpen(false)} />
                <div id="mobile-primary-navigation" className="mobile-nav-panel">
                  <div className="mb-4 flex items-center justify-between border-b border-[#BFDBFE]/15 pb-3.5">
                    <p className="font-sans text-[10px] font-bold uppercase tracking-[.18em] text-[#93C5FD]">
                      {language === "ur" ? "رہنمائی کے راستے" : "Explore guidance"}
                    </p>
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      className="grid h-9 w-9 place-items-center rounded-xl border border-[#BFDBFE]/25 bg-white/[0.08] text-white transition hover:border-[#93C5FD]/50 hover:bg-white/[0.16]"
                      aria-label="Close navigation"
                    >
                      <X className="h-4 w-4" />
                    </button>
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
                          <ChevronRight className="h-4 w-4 text-[#93C5FD]" />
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
                          <ChevronRight className="h-4 w-4 text-[#93C5FD]" />
                        </Link>
                      );
                    })}
                    <a href={onlineBayanUrl} target="_blank" rel="noreferrer" className="mobile-nav-bayan">
                      <span>{language === "ur" ? "آن لائن بیان سنیں" : "Listen to Online Bayan"}</span>
                      <ExternalLink className="h-4 w-4 text-[#93C5FD]" />
                    </a>
                  </nav>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Page Content */}
        <motion.div
          id="main-content"
          tabIndex={-1}
          key={location}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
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
                <p className="mt-6 max-w-sm font-sans text-sm leading-7 text-white/70">{t.aboutText}</p>
                <div className="mt-6 flex flex-wrap gap-2.5">
                  <a href="https://wa.me/923332617671" target="_blank" rel="noreferrer" className="footer-icon" aria-label="WhatsApp">
                    <MessageCircle className="h-4 w-4" />
                  </a>
                  <a href={whatsappChannelUrl} target="_blank" rel="noreferrer" className="footer-icon" aria-label={language === "ur" ? "واٹس ایپ چینل" : "WhatsApp Channel"}>
                    <Radio className="h-4 w-4" />
                  </a>
                  <a href={youtubeChannelUrl} target="_blank" rel="noreferrer" className="footer-icon" aria-label="YouTube Mufti Faisal Hayat">
                    <Youtube className="h-4 w-4" />
                  </a>
                  <a href="tel:+923332617671" className="footer-icon" aria-label="Call Darul Ifta">
                    <Phone className="h-4 w-4" />
                  </a>
                  <a href="mailto:ask.darulifa.irshadussaaileen@gmail.com" className="footer-icon" aria-label="Email Darul Ifta">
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
                <p className="mt-2 font-sans text-xs leading-relaxed text-white/70">
                  {language === "ur"
                    ? "روزانہ شرعی پیغامات اور اعلانات کے لیے ہمارے سرکاری واٹس ایپ چینل اور روزانہ پوسٹس سے جڑے رہیں۔"
                    : "Stay connected with published Daily Posts and verified announcements through our official channels."}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a
                    href={whatsappChannelUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-[#2878D0] px-3.5 py-2 text-xs font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] transition hover:bg-[#1E66B8]"
                  >
                    <Radio className="h-3.5 w-3.5" />
                    <span>{language === "ur" ? "واٹس ایپ چینل" : "WhatsApp Channel"}</span>
                  </a>
                  <Link
                    href="/daily-posts"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/[0.10] px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition hover:border-[#93C5FD] hover:bg-white/[0.16] hover:text-[#DCEBFA]"
                  >
                    <span>{t.dailyPosts}</span>
                  </Link>
                </div>

                <div className="mt-6 border-t border-white/10 pt-4">
                  <h3 className="footer-title">{t.contactUs}</h3>
                  <p className="mt-1 font-sans text-xs leading-5 text-white/70">{t.location}</p>
                  <a href="tel:+923332617671" className="mt-2 block font-sans text-xs font-semibold text-[#DCEBFA] transition hover:text-white">+92 333 2617671</a>
                  <a href="mailto:ask.darulifa.irshadussaaileen@gmail.com" className="mt-1 block break-all font-sans text-xs text-[#DCEBFA] transition hover:text-white">
                    ask.darulifa.irshadussaaileen@gmail.com
                  </a>
                  <a href={whatsappChannelUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 font-sans text-xs text-[#93C5FD] transition hover:text-white">
                    <Radio className="h-3.5 w-3.5" />
                    {language === "ur" ? "واٹس ایپ چینل" : "WhatsApp Channel"}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <Link href="/ask-fatwa" className="mt-3 inline-flex items-center gap-2 text-xs text-white transition hover:text-[#93C5FD]">
                    <HeartHandshake className="h-4 w-4 text-[#60A5FA]" />
                    {language === "ur" ? "شرعی سوال جمع کروائیں" : "Submit a question"}
                  </Link>
                </div>
              </div>
            </div>

            {/* Copyright & Legal Links */}
            <div className="flex flex-col items-center justify-between gap-3 pt-7 font-sans text-[11px] text-white/55 sm:flex-row">
              <span>© {new Date().getFullYear()} Darul Ifta Irshad-us-Saileen Karachi. {t.rights}</span>
              <div className="flex items-center gap-4">
                <Link href="/privacy" className="transition hover:text-[#DCEBFA]">
                  {language === "ur" ? "تحفظِ راز داری (Privacy Policy)" : "Privacy Policy"}
                </Link>
                <span className="text-white/20">•</span>
                <Link href="/terms" className="transition hover:text-[#DCEBFA]">
                  {language === "ur" ? "شرائط و ضوابط (Terms & Conditions)" : "Terms & Conditions"}
                </Link>
              </div>
            </div>
          </div>
        </footer>

        {/* Unobtrusive Floating Liquid Glass Official WhatsApp Channel Access */}
        <a
          href={whatsappChannelUrl}
          target="_blank"
          rel="noreferrer"
          className="floating-channel-pill"
          aria-label={language === "ur" ? "مفتی فیصل حیات آفیشل واٹس ایپ چینل" : "Mufti Faisal Hayat Official WhatsApp Channel"}
          title={language === "ur" ? "مفتی فیصل حیات آفیشل" : "Mufti Faisal Hayat Official"}
        >
          <Radio className="h-4 w-4 text-[#93C5FD]" />
          <span>{language === "ur" ? "مفتی فیصل حیات آفیشل" : "Mufti Faisal Hayat Official"}</span>
        </a>

        {/* Back to top floating Liquid Glass button */}
        {showBackToTop && (
          <button
            type="button"
            onClick={returnToTop}
            className="back-to-top"
            aria-label={language === "ur" ? "اوپر جائیں" : "Back to top"}
          >
            <ArrowUp className="h-4 w-4" />
            <span>{language === "ur" ? "اوپر" : "Top"}</span>
          </button>
        )}
      </div>
    </SmoothScroll>
  );
}
