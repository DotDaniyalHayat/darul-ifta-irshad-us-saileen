import { ArrowUpRight, BadgeCheck, BookOpenCheck } from "lucide-react";
import { Link } from "wouter";
import SiteShell, { SectionHeading, useLanguage } from "@/components/SiteShell";
import { usePublishedScholars } from "@/data/scholarsApi";

export default function Scholars() {
  const { language } = useLanguage();
  const urdu = language === "ur";
  const { scholars, loading, failed } = usePublishedScholars();

  return (
    <SiteShell>
      <main className="bg-[#F4F8FC] dark:bg-[#081B33]">
        <section className="detail-hero px-5 py-12 sm:px-8 lg:py-18">
          <div className="detail-hero-pattern" />
          <div className="relative mx-auto max-w-5xl" dir={urdu ? "rtl" : "ltr"}>
            <p className={urdu ? "urdu-label font-bold text-[#93C5FD]" : "font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-[#93C5FD]"}>{urdu ? "دارالافتاء ارشاد السائلین کراچی" : "DARUL IFTA IRSHAD-US-SAILEEN KARACHI"}</p>
            <div className="detail-hero-rule"><span>۞</span></div>
            <h1 className={urdu ? "detail-urdu-title" : "font-display text-5xl text-white sm:text-6xl"}>{urdu ? "علماء کرام" : "Our Scholars"}</h1>
            <p className={urdu ? "mt-4 max-w-3xl urdu-body text-[#DCEBFA]" : "mt-4 max-w-3xl font-sans text-base leading-8 text-[#DCEBFA]"}>
              {urdu ? "دارالافتاء ارشاد السائلین کراچی سے وابستہ علماء و مفتیانِ کرام سے تعارف اور ان کی علمی خدمات کا خلاصہ۔" : "Meet the scholars associated with Darul Ifta Irshad-us-Saileen Karachi and explore their scholarly service."}
            </p>
          </div>
        </section>

        <section className="px-5 py-12 sm:px-8 lg:py-18">
          <div className="mx-auto max-w-[1240px]">
            <SectionHeading
              eyebrow={urdu ? "علمی رہنمائی" : "SCHOLARLY GUIDANCE"}
              title={urdu ? "ذمہ دار علمی خدمت" : "A directory of scholarly service"}
              description={urdu ? "ہر پروفائل میں تعارف، تخصصات، ذمہ داریاں اور دارالافتاء کے ساتھ علمی خدمات کو مرتب انداز میں پیش کیا گیا ہے۔" : "Each profile presents a clear introduction, areas of expertise, responsibilities, and service to the Darul Ifta."}
            />
            {loading && !scholars.length && <div className="scholar-loading-grid mt-10" aria-live="polite" aria-label={urdu ? "علماء کے پروفائل لوڈ ہو رہے ہیں" : "Loading scholar profiles"}>{Array.from({ length: 3 }, (_, index) => <div key={index} className="scholar-skeleton"><span /><span /><span /><span /></div>)}</div>}
            {!!scholars.length && <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {scholars.map((scholar, index) => (
                <article key={scholar.slug} className="liquid-glass liquid-card-interactive group flex min-h-[315px] flex-col rounded-2xl border border-[#2878D0]/24 p-6 dark:border-white/15 sm:p-7">
                  <div className="flex items-start justify-between gap-5">
                    <span className="ltr-isolate font-display text-5xl leading-none text-[#123B66]/18 dark:text-white/20">0{index + 1}</span>
                    <BadgeCheck className="h-6 w-6 shrink-0 text-[#2878D0] dark:text-[#93C5FD]" aria-hidden="true" />
                  </div>
                  <p className={`mt-8 font-bold text-[#2878D0] dark:text-[#93C5FD] ${urdu ? "urdu-label" : "font-sans text-[10px] uppercase tracking-[0.16em]"}`}>{scholar.designation[language]}</p>
                  <h2 className={urdu ? "mt-3 urdu-h3 text-[#172B45] dark:text-white" : "mt-3 font-display text-3xl leading-tight text-[#172B45] dark:text-white"}>{scholar.name[language]}</h2>
                  <p className={urdu ? "mt-4 urdu-body text-[#4A6282] dark:text-[#DCEBFA]" : "mt-4 font-sans text-sm leading-7 text-[#4A6282] dark:text-[#DCEBFA]"}>{scholar.shortIntroduction[language]}</p>
                  <Link href={`/scholars/${scholar.slug}`} className={`apple-press-btn mt-auto inline-flex items-center gap-2 pt-7 font-bold text-[#123B66] transition hover:text-[#2878D0] dark:text-[#DCEBFA] dark:hover:text-[#93C5FD] ${urdu ? "urdu-btn" : "font-sans text-xs uppercase tracking-[0.13em]"}`}>
                    {urdu ? "پروفائل دیکھیں" : "View profile"}<ArrowUpRight className={`h-4 w-4 shrink-0 ${urdu ? "-scale-x-100" : ""}`} />
                  </Link>
                </article>
              ))}
            </div>}
            {!loading && !scholars.length && (
              <div className="scholar-empty-state mt-10" role="status">
                <BookOpenCheck className="mx-auto h-8 w-8 text-[#2878D0] dark:text-[#93C5FD]" />
                <p className={urdu ? "mt-4 urdu-body text-center text-[#172B45] dark:text-[#DCEBFA]" : "mt-4 font-sans text-sm text-[#172B45] dark:text-[#DCEBFA]"}>{failed ? (urdu ? "علماء کے ریکارڈ اس وقت دستیاب نہیں ہیں۔" : "Scholar records are temporarily unavailable.") : (urdu ? "جلد علماء کے پروفائل یہاں دستیاب ہوں گے۔" : "Scholar profiles will be available here soon.")}</p>
                <p className={`mt-2 text-[#4A6282] dark:text-[#93C5FD] ${urdu ? "urdu-label text-center" : "font-sans text-xs leading-6"}`}>{urdu ? "براہِ کرم کچھ دیر بعد دوبارہ کوشش کریں۔" : "Please try again in a moment."}</p>
              </div>
            )}
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
