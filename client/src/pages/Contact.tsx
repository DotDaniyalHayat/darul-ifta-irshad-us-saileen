/**
 * Dedicated Bilingual Contact & Campus Location Page for Darul Ifta Irshad-us-Saileen Karachi.
 */
import { ArrowUpRight, BookOpenCheck, Clock, Mail, MapPin, MessageCircle, Phone, Radio, Youtube } from "lucide-react";
import { Link } from "wouter";
import { CampusLocationMap } from "@/components/CampusLocationMap";
import SiteShell, { SectionHeading, useLanguage } from "@/components/SiteShell";

const ONLINE_BAYAN_URL =
  "https://faisal-hayat.mixlr.com/events/5246475?utm_source=new_broadcast_alert&utm_medium=email&utm_campaign=alert";
const WHATSAPP_CHANNEL_URL = "https://whatsapp.com/channel/0029VaCc5dK7T8bclVGHu20Q";
const OFFICIAL_EMAIL = "ask.darulifa.irshadussaaileen@gmail.com";

export default function Contact() {
  const { language } = useLanguage();
  const urdu = language === "ur";

  return (
    <SiteShell>
      <main>
        <section className="page-hero">
          <div className="page-hero-pattern" />
          <div
            className="relative mx-auto max-w-[1360px] px-5 py-16 sm:px-8 sm:py-22"
            lang={language}
            dir={urdu ? "rtl" : "ltr"}
          >
            <p lang="ur" dir="rtl" className={urdu ? "urdu-h3 text-[#DCEBFA]" : "urdu-h3 text-left text-[#DCEBFA]"}>دارالافتاء ارشاد السائلین</p>
            <h1 className={urdu ? "mt-4 max-w-3xl urdu-display text-white" : "mt-4 max-w-3xl font-display text-4xl leading-tight text-white sm:text-6xl"}>
              {urdu ? "رابطہ، اوقات اور مرکزی مقام" : "Contact, Hours & Campus Location"}
            </h1>
            <p className={urdu ? "mt-4 max-w-2xl urdu-body text-white/80" : "mt-4 max-w-2xl font-sans text-sm leading-7 text-white/75 sm:text-base"}>
              {urdu
                ? "شرعی مسائل، علمی مشاورت یا دارالافتاء کے مرکزی پتہ اور سرکاری ذرائع سے رابطے کے لیے تمام تفصیلات یہاں ملاحظہ کریں۔"
                : "Reach Darul Ifta Irshad-us-Saileen Karachi through our official inquiry desk, verified channels, or visit our Model Colony campus."}
            </p>
          </div>
        </section>

        <section className="bg-[#F4F8FC] dark:bg-[#081B33] px-5 py-16 sm:px-8 lg:py-22">
          <div className="mx-auto max-w-[1360px]" dir={urdu ? "rtl" : "ltr"}>
            <div className="grid gap-10 lg:grid-cols-[1.05fr_.95fr]">
              <div>
                <SectionHeading
                  eyebrow={urdu ? "مرکزی پتہ و نقشہ" : "CAMPUS & MAP"}
                  title={urdu ? "المجیب گارڈن، ماڈل کالونی کراچی" : "Visit our Karachi centre"}
                  description={
                    urdu
                      ? "ذاتی ملاقات یا تحریری فتویٰ کے حصول سے قبل سرکاری فون یا واٹس ایپ پر وقت کی تصدیق فرما لیں۔"
                      : "Please confirm appointment availability by phone or WhatsApp prior to an in-person scholarly consultation."
                  }
                />

                <div className="liquid-glass mt-8 rounded-2xl border border-[#2878D0]/24 dark:border-white/15 p-5 sm:p-6">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#123B66] dark:text-[#93C5FD]" />
                    <div>
                      <p className={urdu ? "urdu-label font-bold text-[#2878D0] dark:text-[#93C5FD]" : "font-sans text-[11px] font-bold uppercase tracking-[0.16em] text-[#2878D0] dark:text-[#93C5FD]"}>
                        {urdu ? "مکمل پتہ" : "INSTITUTIONAL ADDRESS"}
                      </p>
                      <p className="ltr-isolate mt-1 font-display text-2xl text-[#172B45] dark:text-white">
                        Al-Mujeeb Garden A-31, Model Colony, Karachi, Pakistan
                      </p>
                      <p lang="ur" dir="rtl" className="mt-1 urdu-h3 text-[#4A6282] dark:text-white/80">
                        المجیب گارڈن اے-31، ماڈل کالونی، کراچی، پاکستان
                      </p>
                      <p className="ltr-isolate mt-2 font-sans text-xs text-[#4A6282] dark:text-white/70">
                        Plus Code: <span className="font-mono font-semibold">W55X+R47 Surti Housing Society, Karachi, Pakistan</span>
                      </p>
                      <p className="ltr-isolate mt-0.5 font-mono text-xs text-[#4A6282]/85 dark:text-white/60">
                        Coordinates: 24.909531, 67.197787 (24°54&apos;34.3&quot;N 67°11&apos;52.0&quot;E)
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-start gap-3 border-t border-[#2878D0]/18 dark:border-white/12 pt-5">
                    <Clock className="mt-1 h-5 w-5 shrink-0 text-[#123B66] dark:text-[#93C5FD]" />
                    <div>
                      <p className={urdu ? "urdu-label font-bold text-[#2878D0] dark:text-[#93C5FD]" : "font-sans text-[11px] font-bold uppercase tracking-[0.16em] text-[#2878D0] dark:text-[#93C5FD]"}>
                        {urdu ? "تحریری و آن لائن استفتاء" : "WRITTEN & DIGITAL INTAKE"}
                      </p>
                      <p className={`mt-1 text-[#4A6282] dark:text-white/75 ${urdu ? "urdu-body" : "font-sans text-sm leading-6"}`}>
                        {urdu
                          ? "آن لائن سوال فارم، سرکاری ای میل اور واٹس ایپ کے ذریعے سوالات وصول کیے جاتے ہیں اور تحقیق کے بعد جواب دیا جاتا ہے۔"
                          : "Questions are received through the online intake portal, official email, and WhatsApp desk for individual Mufti review."}
                      </p>
                      <Link
                        href="/ask-fatwa"
                        className={`apple-press-btn mt-3 inline-flex items-center gap-2 font-bold text-[#123B66] dark:text-[#DCEBFA] transition hover:text-[#2878D0] hover:underline ${
                          urdu ? "urdu-btn" : "font-sans text-xs uppercase tracking-[0.14em]"
                        }`}
                      >
                        <BookOpenCheck className="h-4 w-4 shrink-0" />
                        <span>{urdu ? "شرعی سوال جمع کروائیں" : "Submit a Fatwa Question"}</span>
                        <ArrowUpRight className={`h-4 w-4 shrink-0 ${urdu ? "-scale-x-100" : ""}`} />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <CampusLocationMap heightClass="h-[300px] sm:h-[400px]" />
                <p className={`mt-2 text-[#4A6282] dark:text-white/55 ${urdu ? "urdu-label" : "font-sans text-[11px]"}`}>
                  {urdu
                    ? "نقشے کی سہولت گوگل میپس کے ذریعے فراہم کی گئی ہے۔"
                    : "Interactive map powered by Google Maps Platform."}
                </p>
              </div>
            </div>

            <div className="mt-14 border-t border-[#2878D0]/18 dark:border-white/12 pt-12">
              <SectionHeading
                eyebrow={urdu ? "سرکاری ذرائع" : "OFFICIAL CHANNELS"}
                title={urdu ? "براہِ راست رابطہ" : "Verified Communication Desks"}
              />

              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <a
                  href="https://wa.me/923332617671"
                  target="_blank"
                  rel="noreferrer"
                  className="contact-card"
                >
                  <MessageCircle className="h-6 w-6 text-[#123B66] dark:text-[#93C5FD]" />
                  <h3>{urdu ? "واٹس ایپ ڈیسک" : "WhatsApp Desk"}</h3>
                  <p className="ltr-isolate font-sans">+92 333 2617671</p>
                </a>

                <a
                  href={WHATSAPP_CHANNEL_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="contact-card"
                >
                  <Radio className="h-6 w-6 text-[#123B66] dark:text-[#93C5FD]" />
                  <h3>{urdu ? "واٹس ایپ چینل" : "WhatsApp Channel"}</h3>
                  <p>{urdu ? "سرکاری اعلانات و پیغامات" : "Official daily updates"}</p>
                </a>

                <a
                  href={`mailto:${OFFICIAL_EMAIL}`}
                  className="contact-card"
                >
                  <Mail className="h-6 w-6 text-[#123B66] dark:text-[#93C5FD]" />
                  <h3>{urdu ? "سرکاری ای میل" : "Official Email"}</h3>
                  <p className="ltr-isolate break-all font-sans">{OFFICIAL_EMAIL}</p>
                </a>

                <a href="tel:+923332617671" className="contact-card">
                  <Phone className="h-6 w-6 text-[#123B66] dark:text-[#93C5FD]" />
                  <h3>{urdu ? "فون کال" : "Telephone"}</h3>
                  <p className="ltr-isolate font-sans">+92 333 2617671</p>
                </a>

                <a
                  href={ONLINE_BAYAN_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="contact-card"
                >
                  <Radio className="h-6 w-6 text-[#123B66] dark:text-[#93C5FD]" />
                  <h3>{urdu ? "آن لائن بیان" : "Online Bayan"}</h3>
                  <p>{urdu ? "براہِ راست دینی نشریات (Mixlr)" : "Live Islamic broadcast (Mixlr)"}</p>
                </a>

                <a
                  href="https://www.youtube.com/@MuftiFaisalHayat"
                  target="_blank"
                  rel="noreferrer"
                  className="contact-card"
                >
                  <Youtube className="h-6 w-6 text-[#123B66] dark:text-[#93C5FD]" />
                  <h3>{urdu ? "یوٹیوب چینل" : "YouTube Channel"}</h3>
                  <p className="ltr-isolate font-sans">@MuftiFaisalHayat</p>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
