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
            <p className="font-urdu text-xl text-[#E9D4A2]">دارالافتاء ارشاد السائلین کراچی</p>
            <h1 className="mt-4 max-w-3xl font-display text-4xl leading-tight text-white sm:text-6xl">
              {urdu ? "رابطہ، اوقات اور مرکزی مقام" : "Contact, Hours & Campus Location"}
            </h1>
            <p className="mt-4 max-w-2xl font-sans text-sm leading-7 text-white/75 sm:text-base">
              {urdu
                ? "شرعی مسائل، علمی مشاورت یا دارالافتاء کے مرکزی پتہ اور سرکاری ذرائع سے رابطے کے لیے تمام تفصیلات یہاں ملاحظہ کریں۔"
                : "Reach Darul Ifta Irshad-us-Saileen Karachi through our official inquiry desk, verified channels, or visit our Model Colony campus."}
            </p>
          </div>
        </section>

        <section className="bg-[#FBF9F3] dark:bg-[#041226] px-5 py-16 sm:px-8 lg:py-22">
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

                <div className="mt-8 border border-[#D7CEC0] dark:border-white/15 bg-white dark:bg-[#071F3D] p-5 sm:p-6">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#075A9B] dark:text-[#D1AC5B]" />
                    <div>
                      <p className="font-sans text-[11px] font-bold uppercase tracking-[0.16em] text-[#C89C46]">
                        {urdu ? "مکمل پتہ" : "INSTITUTIONAL ADDRESS"}
                      </p>
                      <p className="mt-1 font-display text-2xl text-[#10223A] dark:text-white">
                        Al-Mujeeb Garden A-31, Model Colony, Karachi, Pakistan
                      </p>
                      <p className="mt-1 font-urdu text-lg leading-9 text-[#52627A] dark:text-white/75">
                        المجیب گارڈن اے-31، ماڈل کالونی، کراچی، پاکستان
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-start gap-3 border-t border-[#EAE2D6] dark:border-white/10 pt-5">
                    <Clock className="mt-1 h-5 w-5 shrink-0 text-[#075A9B] dark:text-[#D1AC5B]" />
                    <div>
                      <p className="font-sans text-[11px] font-bold uppercase tracking-[0.16em] text-[#C89C46]">
                        {urdu ? "تحریری و آن لائن استفتاء" : "WRITTEN & DIGITAL INTAKE"}
                      </p>
                      <p className="mt-1 font-sans text-sm leading-6 text-[#52627A] dark:text-white/75">
                        {urdu
                          ? "آن لائن سوال فارم، سرکاری ای میل اور واٹس ایپ کے ذریعے سوالات وصول کیے جاتے ہیں اور تحقیق کے بعد جواب دیا جاتا ہے۔"
                          : "Questions are received through the online intake portal, official email, and WhatsApp desk for individual Mufti review."}
                      </p>
                      <Link
                        href="/ask-fatwa"
                        className="mt-3 inline-flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-[0.14em] text-[#075A9B] dark:text-[#F3D794] hover:underline"
                      >
                        <BookOpenCheck className="h-4 w-4" />
                        <span>{urdu ? "شرعی سوال جمع کروائیں" : "Submit a Fatwa Question"}</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <CampusLocationMap heightClass="h-[440px]" />
                <p className="mt-2 font-sans text-[11px] text-[#647188] dark:text-white/55">
                  {urdu
                    ? "نقشے کی سہولت گوگل میپس کے ذریعے فراہم کی گئی ہے۔"
                    : "Interactive map powered by Google Maps Platform."}
                </p>
              </div>
            </div>

            <div className="mt-14 border-t border-[#DAD2C5] dark:border-white/10 pt-12">
              <SectionHeading
                eyebrow={urdu ? "سرکاری ذرائع" : "OFFICIAL CHANNELS"}
                title={urdu ? "براہِ راست رابطہ" : "Verified Communication Desks"}
              />

              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <a
                  href="https://wa.me/923332617671"
                  target="_blank"
                  rel="noreferrer"
                  className="contact-card dark:bg-[#071F3D]"
                >
                  <MessageCircle className="h-6 w-6 text-[#075A9B] dark:text-[#D1AC5B]" />
                  <h3 className="dark:text-white">WhatsApp Desk</h3>
                  <p>+92 333 2617671</p>
                </a>

                <a
                  href={WHATSAPP_CHANNEL_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="contact-card dark:bg-[#071F3D]"
                >
                  <Radio className="h-6 w-6 text-[#075A9B] dark:text-[#D1AC5B]" />
                  <h3 className="dark:text-white">{urdu ? "واٹس ایپ چینل" : "WhatsApp Channel"}</h3>
                  <p>{urdu ? "سرکاری اعلانات و پیغامات" : "Official daily updates"}</p>
                </a>

                <a
                  href={`mailto:${OFFICIAL_EMAIL}`}
                  className="contact-card dark:bg-[#071F3D]"
                >
                  <Mail className="h-6 w-6 text-[#075A9B] dark:text-[#D1AC5B]" />
                  <h3 className="dark:text-white">{urdu ? "سرکاری ای میل" : "Official Email"}</h3>
                  <p className="break-all">{OFFICIAL_EMAIL}</p>
                </a>

                <a href="tel:+923332617671" className="contact-card dark:bg-[#071F3D]">
                  <Phone className="h-6 w-6 text-[#075A9B] dark:text-[#D1AC5B]" />
                  <h3 className="dark:text-white">{urdu ? "فون کال" : "Telephone"}</h3>
                  <p>+92 333 2617671</p>
                </a>

                <a
                  href={ONLINE_BAYAN_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="contact-card dark:bg-[#071F3D]"
                >
                  <Radio className="h-6 w-6 text-[#075A9B] dark:text-[#D1AC5B]" />
                  <h3 className="dark:text-white">{urdu ? "آن لائن بیان" : "Online Bayan"}</h3>
                  <p>{urdu ? "براہِ راست دینی نشریات (Mixlr)" : "Live Islamic broadcast (Mixlr)"}</p>
                </a>

                <a
                  href="https://www.youtube.com/@MuftiFaisalHayat"
                  target="_blank"
                  rel="noreferrer"
                  className="contact-card dark:bg-[#071F3D]"
                >
                  <Youtube className="h-6 w-6 text-[#075A9B] dark:text-[#D1AC5B]" />
                  <h3 className="dark:text-white">{urdu ? "یوٹیوب چینل" : "YouTube Channel"}</h3>
                  <p>@MuftiFaisalHayat</p>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
