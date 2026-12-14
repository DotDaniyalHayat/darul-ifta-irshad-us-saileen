import { ArrowLeft, ArrowUpRight, BookOpenCheck, BriefcaseBusiness, GraduationCap, Landmark, ShieldCheck } from "lucide-react";
import { Link, useRoute } from "wouter";
import SiteShell, { useLanguage } from "@/components/SiteShell";
import { type LocalizedScholarText } from "@/data/scholars";
import { usePublishedScholar } from "@/data/scholarsApi";

function ProfileList({ title, items, language }: { title: string; items: LocalizedScholarText[]; language: "en" | "ur" }) {
  return (
    <section className="guidance-manuscript">
      <p className="reading-label text-[#123B66] dark:text-[#93C5FD]">{title}</p>
      <ul className={language === "ur" ? "mt-4 space-y-3 urdu-body text-[#172B45] dark:text-[#DCEBFA]" : "mt-4 space-y-3 font-sans text-sm leading-7 text-[#172B45] dark:text-[#DCEBFA]"}>
        {items.map((item) => <li key={item.en} className="flex gap-3"><span className="mt-[0.75em] h-1.5 w-1.5 shrink-0 rotate-45 bg-[#2878D0] dark:bg-[#93C5FD]" /> <span>{item[language]}</span></li>)}
      </ul>
    </section>
  );
}

export default function ScholarProfile() {
  const [, params] = useRoute("/scholars/:slug");
  const { scholar, loading } = usePublishedScholar(params?.slug || "");
  const { language } = useLanguage();
  const urdu = language === "ur";

  if (loading) {
    return <SiteShell><main className="grid min-h-[55vh] place-items-center bg-[#F4F8FC] px-5 dark:bg-[#081B33]"><p className={urdu ? "urdu-body text-[#4A6282] dark:text-[#93C5FD]" : "font-sans text-sm text-[#4A6282] dark:text-[#93C5FD]"}>{urdu ? "پروفائل لوڈ ہو رہا ہے…" : "Loading scholar profile…"}</p></main></SiteShell>;
  }

  if (!scholar) {
    return <SiteShell><main className="grid min-h-[55vh] place-items-center bg-[#F4F8FC] px-5 dark:bg-[#081B33]"><div className="liquid-glass rounded-2xl p-8 text-center" dir={urdu ? "rtl" : "ltr"}><h1 className={urdu ? "urdu-h2 text-center text-[#172B45] dark:text-white" : "font-display text-4xl text-[#172B45] dark:text-white"}>{urdu ? "پروفائل دستیاب نہیں" : "Scholar profile not found"}</h1><Link href="/scholars" className={`mt-5 inline-block text-[#123B66] dark:text-[#DCEBFA] hover:underline ${urdu ? "urdu-btn" : "font-sans text-sm"}`}>{urdu ? "علماء کی فہرست کی طرف واپس جائیں" : "Return to Scholars"}</Link></div></main></SiteShell>;
  }

  return (
    <SiteShell>
      <main className="bg-[#F4F8FC] dark:bg-[#081B33]">
        <section className="detail-hero px-5 py-12 sm:px-8 lg:py-18">
          <div className="detail-hero-pattern" />
          <div className="relative mx-auto max-w-5xl" dir={urdu ? "rtl" : "ltr"}>
            <Link href="/scholars" className={`apple-press-btn inline-flex items-center gap-2 font-semibold text-[#DCEBFA] transition hover:text-white ${urdu ? "urdu-nav" : "font-sans text-xs"}`}><ArrowLeft className={`h-4 w-4 shrink-0 ${urdu ? "rotate-180" : ""}`} />{urdu ? "علماء کی فہرست" : "Scholars directory"}</Link>
            <div className="detail-hero-rule"><span>۞</span></div>
            <p className="detail-record-code">{scholar.designation[language]} · {scholar.organisation[language]}</p>
            <h1 className={urdu ? "detail-urdu-title" : "font-display text-5xl text-white sm:text-6xl"}>{scholar.name[language]}</h1>
            <p className={urdu ? "mt-4 max-w-3xl urdu-body text-[#DCEBFA]" : "mt-4 max-w-3xl font-sans text-base leading-8 text-[#DCEBFA]"}>{scholar.shortIntroduction[language]}</p>
          </div>
        </section>

        <section className="px-5 py-12 sm:px-8 lg:py-16">
          <div className="fatwa-record-body mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1fr_210px]">
            <article className="space-y-8" dir={urdu ? "rtl" : "ltr"}>
              <section className="fatwa-reading">
                <p className="reading-label">{urdu ? "تعارف" : "Introduction"}</p>
                <p className={urdu ? "urdu-body text-[#172B45] dark:text-[#DCEBFA]" : "font-sans text-base leading-8 text-[#172B45] dark:text-[#DCEBFA]"}>{scholar.introduction[language]}</p>
              </section>
              <section className="guidance-manuscript">
                <p className="reading-label text-[#123B66] dark:text-[#93C5FD]">{urdu ? "تعلیمی پس منظر" : "Educational background"}</p>
                <p className={urdu ? "mt-4 urdu-body text-[#0A192F] dark:text-white" : "mt-4 font-sans text-base leading-8 text-[#0A192F] dark:text-white"}>{scholar.educationalBackground[language]}</p>
              </section>
              <ProfileList title={urdu ? "اسلامی تعلیم اور علمی اہلیت" : "Islamic education and scholarly qualifications"} items={scholar.islamicQualifications} language={language} />
              <ProfileList title={urdu ? "تخصصات" : "Areas of expertise"} items={scholar.areasOfExpertise} language={language} />
              <ProfileList title={urdu ? "دارالافتاء میں ذمہ داریاں" : "Responsibilities at the Darul Ifta"} items={scholar.responsibilities} language={language} />
              <ProfileList title={urdu ? "علمی خدمات اور رہنمائی" : "Services and guidance"} items={scholar.services} language={language} />
              {scholar.additionalInformation && <section className="liquid-glass rounded-2xl border border-[#2878D0]/28 p-6"><p className={urdu ? "urdu-body text-[#172B45] dark:text-[#DCEBFA]" : "font-sans text-base leading-8 text-[#172B45] dark:text-[#DCEBFA]"}>{scholar.additionalInformation[language]}</p></section>}
            </article>
            <aside className="fatwa-actions-panel h-fit" dir={urdu ? "rtl" : "ltr"}>
              <p className={urdu ? "urdu-label font-bold text-[#4A6282] dark:text-[#93C5FD]" : "font-sans text-[10px] font-bold uppercase tracking-[0.16em] text-[#4A6282] dark:text-[#93C5FD]"}>{urdu ? "پروفائل" : "Profile"}</p>
              <div className="mt-3 grid gap-2">
                <Link href="/scholars" className="utility-button utility-button-primary apple-press-btn"><BookOpenCheck className="h-4 w-4 shrink-0" />{urdu ? "تمام علماء" : "All scholars"}<ArrowUpRight className={`ms-auto h-3.5 w-3.5 shrink-0 ${urdu ? "-scale-x-100" : ""}`} /></Link>
                <Link href="/ask-fatwa" className="utility-button apple-press-btn"><BriefcaseBusiness className="h-4 w-4 shrink-0" />{urdu ? "فتویٰ دریافت کریں" : "Ask a Fatwa"}</Link>
              </div>
              <div className="mt-6 space-y-4 border-t border-[#2878D0]/18 pt-5 text-[#4A6282] dark:border-white/15 dark:text-[#93C5FD]">
                <div><Landmark className="h-5 w-5 text-[#2878D0] dark:text-[#93C5FD]" /><p className={urdu ? "mt-2 urdu-label" : "mt-2 font-sans text-[11px] leading-5"}>{scholar.organisation[language]}</p></div>
                <div><GraduationCap className="h-5 w-5 text-[#2878D0] dark:text-[#93C5FD]" /><p className={urdu ? "mt-2 urdu-label" : "mt-2 font-sans text-[11px] leading-5"}>{scholar.designation[language]}</p></div>
                <div><ShieldCheck className="h-5 w-5 text-[#2878D0] dark:text-[#93C5FD]" /><p className={urdu ? "mt-2 urdu-label" : "mt-2 font-sans text-[11px] leading-5"}>{urdu ? "عوامی رہنمائی قرآن و سنت اور معتبر فقہی اصولوں کی روشنی میں فراہم کی جاتی ہے۔" : "Public guidance is offered in the light of the Qur’an, Sunnah, and recognised fiqh principles."}</p></div>
              </div>
            </aside>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
