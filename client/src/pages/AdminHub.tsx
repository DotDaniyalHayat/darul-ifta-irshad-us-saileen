/**
 * Darul Ifta Admin Hub: Central portal to access Scholars Admin and Daily Posts Admin.
 */
import { Link } from "wouter";
import { LockKeyhole, Users, Newspaper, ChevronRight, ShieldCheck } from "lucide-react";
import SiteShell, { useLanguage } from "@/components/SiteShell";

export default function AdminHub() {
  const { language } = useLanguage();
  const urdu = language === "ur";

  return (
    <SiteShell>
      <main dir={urdu ? "rtl" : "ltr"} className="bg-[#F4F8FC] dark:bg-[#081B33] px-5 py-16 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-4xl">
          <div className="text-center">
            <span className={`inline-flex items-center gap-1.5 rounded-full border border-[#2878D0]/30 bg-[#2878D0]/10 px-3.5 py-1 text-[#123B66] dark:text-[#93C5FD] ${urdu ? "urdu-label font-semibold" : "font-sans text-[11px] font-bold uppercase tracking-[0.16em]"}`}>
              <ShieldCheck className="h-3.5 w-3.5" />
              {urdu ? "محفوظ انتظامی مرکز" : "Secure Admin Hub"}
            </span>
            <h1 className={urdu ? "mt-4 urdu-display text-[#172B45] dark:text-white" : "mt-4 font-display text-4xl text-[#172B45] dark:text-white sm:text-5xl"}>
              {urdu ? "دارالافتاء انتظامی پورٹل" : "Darul Ifta Administration"}
            </h1>
            <p className={urdu ? "mt-4 urdu-body text-[#4A6282] dark:text-white/80 max-w-xl mx-auto" : "mt-4 font-sans text-base text-[#4A6282] dark:text-white/80 max-w-xl mx-auto"}>
              {urdu ? "مجاز منتظمین کے لیے علمی مواد، علماء پروفائلز اور روزانہ اعلانات کا انتظام۔" : "Manage scholarly profiles, Daily Posts, and institutional records with secure administrator credentials."}
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            <Link
              href="/admin/scholars"
              className="group relative overflow-hidden rounded-3xl border border-[#2878D0]/20 dark:border-white/15 bg-white/90 dark:bg-[#0D2340]/90 p-8 shadow-[0_12px_36px_rgba(10,25,47,0.08)] transition hover:-translate-y-1 hover:shadow-[0_20px_48px_rgba(40,120,208,0.18)]"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#123B66] dark:bg-[#2878D0] text-white shadow-md transition group-hover:scale-110">
                <Users className="h-6 w-6" />
              </div>
              <h2 className={urdu ? "mt-6 urdu-h3 text-[#172B45] dark:text-white" : "mt-6 font-display text-2xl text-[#172B45] dark:text-white"}>
                {urdu ? "علماء کرام کا انتظام" : "Scholars Management"}
              </h2>
              <p className={urdu ? "mt-2 urdu-body text-[#4A6282] dark:text-white/75" : "mt-2 font-sans text-sm leading-6 text-[#4A6282] dark:text-white/75"}>
                {urdu ? "دارالافتاء کے مفتیان کرام اور علماء کے تعلیمی پس منظر اور تخصصات شامل یا ترمیم کریں۔" : "Add or edit scholar profiles, biographical introductions, qualifications, and publication statuses."}
              </p>
              <div className={`mt-6 inline-flex items-center gap-2 text-[#123B66] dark:text-[#93C5FD] ${urdu ? "urdu-btn font-semibold" : "font-sans text-xs font-bold uppercase tracking-[0.12em]"}`}>
                <span>{urdu ? "انتظامیہ کھولیں" : "Open portal"}</span>
                <ChevronRight className={`h-4 w-4 ${urdu ? "rotate-180" : ""}`} />
              </div>
            </Link>

            <Link
              href="/admin/daily-posts"
              className="group relative overflow-hidden rounded-3xl border border-[#2878D0]/20 dark:border-white/15 bg-white/90 dark:bg-[#0D2340]/90 p-8 shadow-[0_12px_36px_rgba(10,25,47,0.08)] transition hover:-translate-y-1 hover:shadow-[0_20px_48px_rgba(40,120,208,0.18)]"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#123B66] dark:bg-[#2878D0] text-white shadow-md transition group-hover:scale-110">
                <Newspaper className="h-6 w-6" />
              </div>
              <h2 className={urdu ? "mt-6 urdu-h3 text-[#172B45] dark:text-white" : "mt-6 font-display text-2xl text-[#172B45] dark:text-white"}>
                {urdu ? "روزانہ پوسٹس کا انتظام" : "Daily Posts & Broadcasts"}
              </h2>
              <p className={urdu ? "mt-2 urdu-body text-[#4A6282] dark:text-white/75" : "mt-2 font-sans text-sm leading-6 text-[#4A6282] dark:text-white/75"}>
                {urdu ? "روزانہ کے شرعی مسائل، بیانات اور اعلانات شائع اور منظم کریں۔" : "Publish and curate daily scholarly posts, fatwa highlights, and WhatsApp broadcast announcements."}
              </p>
              <div className={`mt-6 inline-flex items-center gap-2 text-[#123B66] dark:text-[#93C5FD] ${urdu ? "urdu-btn font-semibold" : "font-sans text-xs font-bold uppercase tracking-[0.12em]"}`}>
                <span>{urdu ? "انتظامیہ کھولیں" : "Open portal"}</span>
                <ChevronRight className={`h-4 w-4 ${urdu ? "rotate-180" : ""}`} />
              </div>
            </Link>
          </div>

          <div className="mt-12 text-center">
            <Link href="/" className={`inline-flex items-center gap-2 text-[#4A6282] dark:text-white/70 hover:text-[#123B66] dark:hover:text-white ${urdu ? "urdu-btn font-semibold" : "font-sans text-xs font-bold uppercase tracking-[0.12em]"}`}>
              {urdu ? "← دارالافتاء کے مرکزی صفحہ پر واپس جائیں" : "← Return to Darul Ifta Home"}
            </Link>
          </div>
        </div>
      </main>
    </SiteShell>
  );
}
