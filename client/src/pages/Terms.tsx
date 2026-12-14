/**
 * Terms and Conditions Page for Darul Ifta Irshad-us-Saileen Karachi.
 * Outlines scholarly guidance terms, legal disclaimers, and responsible fatwa usage.
 */
import SiteShell, { SectionHeading, useLanguage } from "@/components/SiteShell";

export default function Terms() {
  const { language } = useLanguage();
  const urdu = language === "ur";

  return (
    <SiteShell>
      <main className="bg-[#F4F8FC] dark:bg-[#081B33] py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-5 sm:px-8" dir={urdu ? "rtl" : "ltr"}>
          <SectionHeading
            eyebrow={urdu ? "شرائط و ضوابط" : "TERMS & CONDITIONS"}
            title={urdu ? "خدمات کے استعمال کی شرائط" : "Terms & Conditions of Service"}
            description={
              urdu
                ? "دارالافتاء ارشاد السائلین کراچی کی علمی و الشرعی خدمات کے لیے درج ذیل شرائط و ضوابط نافذ العمل ہیں۔"
                : "Terms and conditions governing the scholarly guidance, public fatwa repository, and consultation services of Darul Ifta Irshad-us-Saileen Karachi."
            }
          />

          <div className="mt-10 space-y-6 font-sans text-[#172B45] dark:text-[#DCEBFA] leading-relaxed">
            {/* Section 1 */}
            <section className="liquid-glass rounded-2xl border border-[#2878D0]/22 dark:border-white/15 p-6">
              <h3 className={`mb-3 text-[#123B66] dark:text-[#93C5FD] ${urdu ? "urdu-h3" : "font-display text-xl"}`}>
                {urdu ? "1. شرعی فتاویٰ کی نوعیت" : "1. Nature of Islamic Rulings (Fatawa)"}
              </h3>
              <p className={urdu ? "urdu-body" : "text-sm leading-6 text-[#4A6282] dark:text-[#DCEBFA]/90"}>
                {urdu
                  ? "دارالافتاء کے فتاویٰ سائل کے بیان کردہ سوال کی روشنی میں قرآن، سنت اور فقہ حنفی کی مستند کتب کے مطابق تحریر کیے جاتے ہیں۔ فتویٰ ایک شرعی رہنمائی ہے جو قانونی یا عدالتی حکم نامے کا متبادل نہیں ہے۔"
                  : "All fatawa published or issued by Darul Ifta are authored in response to specific inquirer representations according to the Qur'an, Sunnah, and Hanafi jurisprudence. A fatwa represents a religious opinion and scholarly clarification, distinct from a legal court decree."}
              </p>
            </section>

            {/* Section 2 */}
            <section className="liquid-glass rounded-2xl border border-[#2878D0]/22 dark:border-white/15 p-6">
              <h3 className={`mb-3 text-[#123B66] dark:text-[#93C5FD] ${urdu ? "urdu-h3" : "font-display text-xl"}`}>
                {urdu ? "2. استفتاء کا ذمہ دارانہ اندراج" : "2. Responsible Question Submission"}
              </h3>
              <p className={urdu ? "urdu-body" : "text-sm leading-6 text-[#4A6282] dark:text-[#DCEBFA]/90"}>
                {urdu
                  ? "سائل پر لازم ہے کہ وہ اپنا سوال مکمل سچائی اور احتیاط کے ساتھ درج کرے، کیونکہ شرعی جواب سوال میں فراہم کردہ حقائق پر مبنی ہوتا ہے۔ غلط یا ادھورے بیان کی صورت میں دارالافتاء پر کوئی شرعی یا اخلاقی ذمہ داری عائد نہیں ہوتی۔"
                  : "Inquirers are expected to provide clear, truthful, and accurate accounts of their circumstances. Rulings depend strictly upon facts presented in the inquiry; Darul Ifta accepts no responsibility for outcomes resulting from incomplete or inaccurate submissions."}
              </p>
            </section>

            {/* Section 3 */}
            <section className="liquid-glass rounded-2xl border border-[#2878D0]/22 dark:border-white/15 p-6">
              <h3 className={`mb-3 text-[#123B66] dark:text-[#93C5FD] ${urdu ? "urdu-h3" : "font-display text-xl"}`}>
                {urdu ? "3. حقوقِ اشاعت و نصوص" : "3. Scholarly Property & Publications"}
              </h3>
              <p className={urdu ? "urdu-body" : "text-sm leading-6 text-[#4A6282] dark:text-[#DCEBFA]/90"}>
                {urdu
                  ? "ویب سائٹ پر موجود فتاویٰ، بیانات اور علمی مضامین دارالافتاء ارشاد السائلین کی ملکیت ہیں۔ غیر تجارتی علمی اشاعت اور استفادے کی اجازت مکمل حوالہ (سورس) کے ساتھ حاصل ہے۔"
                  : "Textual rulings, audio lectures, and publications hosted on this site remain the intellectual and scholarly material of Darul Ifta Irshad-us-Saileen. Non-commercial scholarly distribution is permitted provided complete citation is maintained."}
              </p>
            </section>

            {/* Section 4 */}
            <section className="liquid-glass rounded-2xl border border-[#2878D0]/22 dark:border-white/15 p-6">
              <h3 className={`mb-3 text-[#123B66] dark:text-[#93C5FD] ${urdu ? "urdu-h3" : "font-display text-xl"}`}>
                {urdu ? "4. رابطہ اور ترامیم" : "4. Modifications & Contact"}
              </h3>
              <p className={urdu ? "urdu-body" : "text-sm leading-6 text-[#4A6282] dark:text-[#DCEBFA]/90"}>
                {urdu
                  ? "دارالافتاء ضرورت کے مطابق ان شرائط میں تبدیلی کا حق رکھتا ہے۔ سوالات کے لیے رسمی رابطہ info / ask.darulifa.irshadussaaileen@gmail.com پر کیا جا سکتا ہے۔"
                  : "Darul Ifta reserves the right to update these terms as needed. For any questions regarding terms or Fatwa verification, please email ask.darulifa.irshadussaaileen@gmail.com."}
              </p>
            </section>

            {/* Section 5 */}
            <section className="liquid-glass rounded-2xl border border-[#2878D0]/22 dark:border-white/15 p-6">
              <h3 className={`mb-3 text-[#123B66] dark:text-[#93C5FD] ${urdu ? "urdu-h3" : "font-display text-xl"}`}>
                {urdu ? "5. نقشہ جاتی سہولت اور گوگل میپس شرائط" : "5. Campus Map & Google Maps Terms"}
              </h3>
              <p className={urdu ? "urdu-body" : "text-sm leading-6 text-[#4A6282] dark:text-[#DCEBFA]/90"}>
                {urdu
                  ? "اس ویب سائٹ پر دارالافتاء کا مقام دکھانے کے لیے گوگل میپس پلیٹ فارم استعمال کیا گیا ہے، جس کا استعمال گوگل میپس کے صارف شرائطِ استعمال (Google Maps End User Terms) کے تابع ہے۔"
                  : "This website integrates Google Maps Platform features to display the Karachi campus location and is subject to the Google Maps/Google Earth Additional Terms of Service."}
              </p>
            </section>
          </div>
        </div>
      </main>
    </SiteShell>
  );
}
