import { useEffect, useState, type MouseEvent as ReactMouseEvent } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { BookOpen, Heart, Landmark, Scale, ShieldCheck, Sparkles, ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { FATAWA, type FatwaCategory } from "@/data/fatawa";
import {
  APPLE_EASE,
  APPLE_SPRING_GENTLE,
  APPLE_SPRING_TACTILE,
  APPLE_VIEWPORT,
  useSpecularPointer,
} from "@/lib/appleMotion";
import { useLanguage } from "./SiteShell";

interface CategoryCardProps {
  id: string;
  categoryKey: FatwaCategory | "All";
  titleUr: string;
  titleEn: string;
  descUr: string;
  descEn: string;
  count: number;
  icon: typeof Landmark;
  accent: string;
}

const CATEGORIES: CategoryCardProps[] = [
  {
    id: "worship",
    categoryKey: "Worship",
    titleUr: "عبادات، نماز، روزہ و زکوٰۃ",
    titleEn: "Worship, Salah, Fasting & Zakat",
    descUr: "طہارت، نماز، روزہ، زکوٰۃ، حج، عمرہ اور قربانی کے مستند فقہی احکام و مسائل۔",
    descEn: "Rulings on purification, daily prayers, fasting, Zakat, Hajj, Umrah, and personal worship.",
    count: FATAWA.filter((f) => f.category === "Worship").length,
    icon: Sparkles,
    accent: "#123B66",
  },
  {
    id: "transactions",
    categoryKey: "Transactions",
    titleUr: "تجارت، مالیات و معاملات",
    titleEn: "Transactions & Islamic Finance",
    descUr: "خرید و فروخت، شراکت، قرض، اسلامی مالیات، ملازمت اور جدید کاروباری معاملات۔",
    descEn: "Islamic contracts, trade, employment, banking questions, and lawful financial dealings.",
    count: FATAWA.filter((f) => f.category === "Transactions").length,
    icon: Landmark,
    accent: "#2878D0",
  },
  {
    id: "family",
    categoryKey: "Marriage & Divorce",
    titleUr: "نکاح، طلاق و عائلی امور",
    titleEn: "Marriage, Divorce & Family Affairs",
    descUr: "نکاح، مہر، طلاق، خلع، عدت، نفقہ اور گھریلو و عائلی مسائل کی شرعی رہنمائی۔",
    descEn: "Comprehensive guidance on marriage, dowry, divorce, khula, iddah, and family matters.",
    count: FATAWA.filter((f) => f.category === "Marriage & Divorce").length,
    icon: Heart,
    accent: "#1B528C",
  },
  {
    id: "inheritance",
    categoryKey: "Inheritance & Wills",
    titleUr: "وراثت، ترکہ اور وصیت",
    titleEn: "Inheritance & Wills",
    descUr: "وراثت کے حصص، ترکہ کی تقسیم، وصیت، ہبہ اور خاندانی جائیداد کے شرعی احکام۔",
    descEn: "Shariah estate distribution, shares of heirs, wills, gifting, and property rulings.",
    count: FATAWA.filter((f) => f.category === "Inheritance & Wills").length,
    icon: Scale,
    accent: "#2563EB",
  },
  {
    id: "conduct",
    categoryKey: "Belief & Conduct",
    titleUr: "عقائد، اخلاق اور آدابِ زندگی",
    titleEn: "Belief & Conduct",
    descUr: "ایمانیات، اسلامی آداب، معاشرتی حقوق، حلال و حرام اور روزمرہ شرعی رہنمائی۔",
    descEn: "Creed, Islamic ethics, social responsibilities, lawful conduct, and everyday rulings.",
    count: FATAWA.filter((f) => f.category === "Belief & Conduct").length,
    icon: ShieldCheck,
    accent: "#1E40AF",
  },
  {
    id: "all",
    categoryKey: "All",
    titleUr: "مکمل مصدقہ فہرستِ فتاویٰ",
    titleEn: "Complete Fatwa Library",
    descUr: "تمام ابواب کے مصدقہ اردو فتاویٰ اور محفوظ شدہ اصل پی ڈی ایف دستاویزات ایک جگہ ملاحظہ کریں۔",
    descEn: "Browse the entire indexed archive of verified rulings with direct links to original sanitized PDFs.",
    count: FATAWA.length,
    icon: BookOpen,
    accent: "#0A192F",
  },
];

function TiltCard({ category }: { category: CategoryCardProps }) {
  const { language } = useLanguage();
  const urdu = language === "ur";
  const prefersReducedMotion = useReducedMotion();
  const { ref: cardRef, handlers: specularHandlers } = useSpecularPointer<HTMLDivElement>();
  const [canTilt, setCanTilt] = useState(false);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 280, damping: 24, mass: 0.7 });
  const rotateY = useSpring(rawRotateY, { stiffness: 280, damping: 24, mass: 0.7 });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    setCanTilt(finePointer && !prefersReducedMotion);
  }, [prefersReducedMotion]);

  const handleMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    specularHandlers.onMouseMove?.(e);
    if (!canTilt || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    rawRotateX.set(((y - centerY) / centerY) * -4.5);
    rawRotateY.set(((x - centerX) / centerX) * 4.5);
  };

  const handleMouseLeave = () => {
    specularHandlers.onMouseLeave?.();
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  const Icon = category.icon;
  const href =
    category.categoryKey === "All"
      ? "/fatawa"
      : `/fatawa?category=${encodeURIComponent(category.categoryKey)}`;

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: prefersReducedMotion ? 0 : 18 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: prefersReducedMotion ? 0.01 : 0.44, ease: APPLE_EASE },
        },
      }}
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={canTilt ? { y: -4, scale: 1.01 } : undefined}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
      transition={APPLE_SPRING_GENTLE}
      style={
        canTilt
          ? {
              transformPerspective: 1100,
              rotateX,
              rotateY,
            }
          : undefined
      }
      className="liquid-glass liquid-specular-track group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#2878D0]/20 dark:border-white/18 p-6"
    >
      <div
        className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full opacity-15 blur-2xl transition duration-500 group-hover:opacity-30"
        style={{ backgroundColor: category.accent }}
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between">
          <motion.div
            whileHover={prefersReducedMotion ? undefined : { scale: 1.08, y: -1 }}
            transition={APPLE_SPRING_TACTILE}
            className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/40 dark:border-white/15 shadow-sm dark:bg-[#2878D0]/20 dark:text-[#93C5FD]"
            style={{ backgroundColor: `${category.accent}15`, color: category.accent }}
          >
            <Icon className="h-6 w-6" />
          </motion.div>
          <span className={`rounded-full border border-[#2878D0]/15 dark:border-white/15 bg-white/55 dark:bg-white/8 text-[#4A6282] dark:text-[#B9D5F2] ${urdu ? "urdu-label px-3 py-0.5 font-semibold" : "px-2.5 py-1 font-mono text-xs font-semibold"}`}>
            {category.count.toLocaleString()} {urdu ? "فتاویٰ" : "Fatwas"}
          </span>
        </div>

        <h3
          className={`mt-5 font-bold transition-colors group-hover:text-[#2878D0] dark:group-hover:text-[#93C5FD] ${
            urdu
              ? "urdu-h3 text-[#172B45] dark:text-white"
              : "font-display text-xl text-[#172B45] dark:text-white"
          }`}
        >
          {urdu ? category.titleUr : category.titleEn}
        </h3>

        <p
          className={`mt-2 text-[#4A6282] dark:text-white/75 ${
            urdu ? "urdu-body" : "font-sans text-sm leading-relaxed"
          }`}
        >
          {urdu ? category.descUr : category.descEn}
        </p>
      </div>

      <div className="relative z-10 mt-6 pt-4 border-t border-[#2878D0]/15 dark:border-white/12 flex items-center justify-between">
        <Link
          href={href}
          className={`apple-press-btn inline-flex items-center gap-1.5 text-[#123B66] dark:text-[#93C5FD] transition group-hover:text-[#2878D0] dark:group-hover:text-white ${urdu ? "urdu-btn font-semibold" : "font-sans text-xs font-bold uppercase tracking-wider"}`}
        >
          <span>{urdu ? "فتاویٰ ملاحظہ کریں" : "Explore rulings"}</span>
          <ArrowUpRight className={`h-4 w-4 shrink-0 transition-transform duration-200 ${urdu ? "-scale-x-100 group-hover:-translate-x-0.5" : "group-hover:translate-x-0.5"} group-hover:-translate-y-0.5`} />
        </Link>
      </div>
    </motion.div>
  );
}

export function CategoryTiltGrid() {
  const { language } = useLanguage();
  const urdu = language === "ur";
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      className="relative overflow-hidden bg-[#F4F8FC] dark:bg-[#081B33] px-5 py-20 sm:px-8 lg:py-28"
      id="categories"
    >
      <div className="mx-auto max-w-[1360px]">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className={`flex items-center gap-2 text-[#2878D0] dark:text-[#93C5FD] ${urdu ? "urdu-label font-semibold" : "text-xs font-bold uppercase tracking-[0.2em]"}`}>
              <span className="h-px w-8 bg-[#2878D0]" />
              <span>{urdu ? "فقہی ابواب و موضوعات" : "Core Jurisprudence"}</span>
            </div>
            <h2
              className={`mt-3 text-[#123B66] dark:text-white ${
                urdu ? "urdu-h2" : "font-display text-3xl sm:text-4xl lg:text-5xl"
              }`}
            >
              {urdu ? "جامع فقہی ابواب کی فہرست" : "Browse by Islamic Subject"}
            </h2>
          </div>
          <Link
            href="/fatawa"
            className={`apple-press-btn inline-flex items-center gap-2 text-[#123B66] dark:text-[#93C5FD] hover:text-[#2878D0] dark:hover:text-white ${urdu ? "urdu-btn font-semibold" : "font-sans text-xs font-bold uppercase tracking-[0.15em]"}`}
          >
            {urdu ? "تمام ابواب و فتاویٰ دیکھیں" : "View all indexed topics"}
            <ArrowUpRight className={`h-4 w-4 shrink-0 ${urdu ? "-scale-x-100" : ""}`} />
          </Link>
        </div>

        <motion.div
          initial={prefersReducedMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={APPLE_VIEWPORT}
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: prefersReducedMotion ? 0 : 0.06 } },
          }}
          className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {CATEGORIES.map((cat) => (
            <TiltCard key={cat.id} category={cat} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
