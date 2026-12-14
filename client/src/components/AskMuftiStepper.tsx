import { useMemo, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Lock,
  Mail,
  MessageCircle,
  Paperclip,
  Phone,
  Search,
  Send,
  Shield,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  APPLE_EASE,
  APPLE_SPRING_GENTLE,
  APPLE_SPRING_TACTILE,
  useSpecularPointer,
} from "@/lib/appleMotion";
import { useLanguage } from "./SiteShell";

const OFFICIAL_EMAIL = "ask.darulifa.irshadussaaileen@gmail.com";
const WHATSAPP_NUMBER = "923332617671";

const CATEGORY_OPTIONS = [
  { id: "Worship", ur: "عبادات (نماز، روزہ، زکوٰۃ، حج)", en: "Worship (Salah, Fasting, Hajj)" },
  { id: "Transactions", ur: "معاملات، تجارت و اسلامی بینکاری", en: "Transactions & Islamic Banking" },
  { id: "Marriage", ur: "نکاح، طلاق اور خاندانی مسائل", en: "Marriage, Divorce & Family Affairs" },
  { id: "Inheritance", ur: "وراثت، ترکہ اور وصیت کے مسائل", en: "Inheritance & Estate Distribution" },
  { id: "HalalFood", ur: "حلال و حرام، غذائیں اور ادویات", en: "Halal Rulings, Foods & Medicines" },
  { id: "Contemporary", ur: "جدید عصری و فکری مسائل", en: "Contemporary & Modern Issues" },
];

const STATUS_LABELS: Record<string, { ur: string; en: string }> = {
  received: { ur: "موصول ہو گیا (تحقیق کے لیے قطار میں)", en: "Received (In review queue)" },
  triaged: { ur: "ابتدائی جائزہ مکمل", en: "Initial triage completed" },
  in_review: { ur: "مفتی صاحب کے زیرِ تحقیق", en: "Under Mufti review" },
  clarification_needed: { ur: "مزید وضاحت درکار ہے", en: "Clarification needed" },
  answered: { ur: "جواب تحریر ہو چکا ہے", en: "Answered" },
  closed: { ur: "مکمل", en: "Closed" },
  withdrawn: { ur: "واپس لیا گیا", en: "Withdrawn" },
};

export function AskMuftiStepper() {
  const { language } = useLanguage();
  const urdu = language === "ur";
  const prefersReducedMotion = useReducedMotion();
  const { ref: cardRef, handlers: cardSpecular } = useSpecularPointer<HTMLDivElement>();
  const { ref: followRef, handlers: followSpecular } = useSpecularPointer<HTMLDivElement>();

  const [activeTab, setActiveTab] = useState<"submit" | "followup">("submit");
  const [step, setStep] = useState(1);
  const totalSteps = 4;

  const [category, setCategory] = useState("Worship");
  const [subject, setSubject] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [consentAgreed, setConsentAgreed] = useState(false);
  const [questionText, setQuestionText] = useState("");
  const [attachmentNames, setAttachmentNames] = useState<string[]>([]);
  const [draftPrepared, setDraftPrepared] = useState<"email" | "whatsapp" | null>(null);

  const [submittingQueue, setSubmittingQueue] = useState(false);
  const [receipt, setReceipt] = useState<{ referenceCode: string; status: string; submittedAt: string } | null>(null);
  const [copiedReceiptCode, setCopiedReceiptCode] = useState(false);

  const [lookupCode, setLookupCode] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupResult, setLookupResult] = useState<{
    referenceCode: string;
    status: string;
    subject: string;
    submittedAt: string;
  } | null>(null);

  const selectedCategoryLabel = useMemo(() => {
    const match = CATEGORY_OPTIONS.find((item) => item.id === category);
    return match ? (urdu ? match.ur : match.en) : category;
  }, [category, urdu]);

  const structuredBody = useMemo(() => {
    const lines = [
      ...(receipt ? [`Reference Code: ${receipt.referenceCode}`] : []),
      `Subject: ${subject.trim()}`,
      `Category: ${selectedCategoryLabel}`,
      `Inquirer: ${isAnonymous ? "Anonymous" : name.trim() || "Not provided"}`,
      `WhatsApp / Phone: ${phone.trim() || "Not provided"}`,
      `Email: ${email.trim() || "Not provided"}`,
      "",
      "Question:",
      questionText.trim(),
      ...(attachmentNames.length
        ? ["", `Supporting attachments to attach manually: ${attachmentNames.join(", ")}`]
        : []),
      "",
      "Note: If you have supporting documents or screenshots, please attach them directly when sending this message.",
    ];
    return lines.join("\n");
  }, [attachmentNames, email, isAnonymous, name, phone, questionText, receipt, selectedCategoryLabel, subject]);

  const mailtoUrl = useMemo(() => {
    return `mailto:${OFFICIAL_EMAIL}?subject=${encodeURIComponent(`Fatwa request: ${subject.trim()}`)}&body=${encodeURIComponent(structuredBody)}`;
  }, [structuredBody, subject]);

  const whatsappUrl = useMemo(() => {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(structuredBody)}`;
  }, [structuredBody]);

  const handleNext = () => {
    if (step === 1 && !subject.trim()) {
      toast.error(urdu ? "براہِ کرم سوال کا عنوان درج فرمائیں۔" : "Please enter a subject for your question.");
      return;
    }
    if (step === 2 && !isAnonymous && !name.trim()) {
      toast.error(urdu ? "براہِ کرم اپنا نام درج کریں، یا 'پوشیدہ' منتخب کریں۔" : "Please enter your name or enable anonymous mode.");
      return;
    }
    if (step === 2 && !consentAgreed) {
      toast.error(urdu ? "براہِ کرم رابطے اور رازداری کی تصدیق کا خانہ منتخب کریں۔" : "Please confirm contact & confidentiality consent to continue.");
      return;
    }
    if (step === 3 && questionText.trim().length < 20) {
      toast.error(urdu ? "سوال کی تفصیل کم از کم 20 حروف پر مشتمل ہونی چاہیے۔" : "Question details must be at least 20 characters.");
      return;
    }
    setStep((prev) => Math.min(prev + 1, totalSteps));
  };

  const handleBack = () => {
    setStep((prev) => Math.max(prev - 1, 1));
  };

  const handleRegisterInquiry = async () => {
    if (submittingQueue || receipt) return;
    setSubmittingQueue(true);
    try {
      const response = await fetch("/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          subject: subject.trim(),
          questionBody: questionText.trim(),
          isAnonymous,
          requesterName: isAnonymous ? null : name.trim(),
          requesterEmail: email.trim() || null,
          requesterPhone: phone.trim() || null,
          preferredLanguage: language,
        }),
      });
      const payload = (await response.json()) as {
        referenceCode?: string;
        status?: string;
        submittedAt?: string;
        error?: string;
      };
      if (!response.ok || !payload.referenceCode) {
        toast.error(payload.error || (urdu ? "سوال رجسٹر نہیں ہو سکا۔" : "Could not register inquiry."));
        return;
      }
      setReceipt({
        referenceCode: payload.referenceCode,
        status: payload.status || "received",
        submittedAt: payload.submittedAt || new Date().toISOString(),
      });
      toast.success(
        urdu
          ? `حوالہ نمبر ${payload.referenceCode} جاری کر دیا گیا ہے`
          : `Inquiry registered with reference ${payload.referenceCode}`,
      );
    } catch {
      toast.error(urdu ? "سرور سے رابطہ نہیں ہو سکا۔ براہِ کرم ای میل یا واٹس ایپ استعمال کریں۔" : "Could not reach server. You can still send via email or WhatsApp.");
    } finally {
      setSubmittingQueue(false);
    }
  };

  const handleOpenEmailDraft = (e: React.FormEvent) => {
    e.preventDefault();
    setDraftPrepared("email");
    toast.success(urdu ? "ای میل کا مسودہ تیار کر دیا گیا ہے" : "Email draft prepared in your mail client");
    window.setTimeout(() => {
      window.location.href = mailtoUrl;
    }, 0);
  };

  const handleOpenWhatsAppDraft = () => {
    setDraftPrepared("whatsapp");
    toast.success(urdu ? "واٹس ایپ پیغام تیار کر دیا گیا ہے" : "WhatsApp inquiry message opened");
  };

  const handleCopyCode = async (code: string) => {
    if (!navigator.clipboard?.writeText) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopiedReceiptCode(true);
      window.setTimeout(() => setCopiedReceiptCode(false), 1800);
      toast.success(urdu ? "حوالہ نمبر کاپی ہو گیا" : "Reference code copied");
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleTrackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupCode.trim().toUpperCase();
    if (!cleaned) return;
    setLookupLoading(true);
    setLookupError(null);
    setLookupResult(null);
    try {
      const response = await fetch(`/api/questions/status?code=${encodeURIComponent(cleaned)}`);
      const payload = (await response.json()) as {
        referenceCode?: string;
        status?: string;
        subject?: string;
        submittedAt?: string;
        error?: string;
      };
      if (!response.ok || !payload.referenceCode) {
        setLookupError(
          payload.error ||
            (urdu ? "اس حوالہ نمبر کا کوئی اندراج نہیں ملا۔" : "No inquiry matched that reference code."),
        );
        return;
      }
      setLookupResult({
        referenceCode: payload.referenceCode,
        status: payload.status || "received",
        subject: payload.subject || "",
        submittedAt: payload.submittedAt || "",
      });
    } catch {
      setLookupError(urdu ? "صورتحال چیک کرنے میں دشواری پیش آئی۔" : "Unable to check status right now.");
    } finally {
      setLookupLoading(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setSubject("");
    setName("");
    setEmail("");
    setPhone("");
    setIsAnonymous(false);
    setConsentAgreed(false);
    setQuestionText("");
    setAttachmentNames([]);
    setDraftPrepared(null);
    setReceipt(null);
    setCopiedReceiptCode(false);
  };

  return (
    <section className="relative overflow-hidden bg-[#F4F8FC] dark:bg-[#081B33] px-5 py-20 sm:px-8 lg:py-28" id="ask-mufti">
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <div
            className={`inline-flex items-center gap-2 font-bold text-[#2878D0] dark:text-[#93C5FD] ${
              urdu ? "urdu-label" : "text-xs uppercase tracking-[0.2em]"
            }`}
          >
            <span className="h-px w-8 bg-[#2878D0]" />
            <span>{urdu ? "استفتاء و شرعی سوال" : "Direct Guidance Intake"}</span>
            <span className="h-px w-8 bg-[#2878D0]" />
          </div>
          <h2
            className={`mt-3 font-bold text-[#123B66] dark:text-white ${
              urdu ? "urdu-h2 text-center" : "font-display text-3xl sm:text-4xl lg:text-5xl"
            }`}
          >
            {urdu ? "مفتی صاحب سے شرعی مسئلہ دریافت کریں" : "Prepare an Inquiry for Our Scholars"}
          </h2>
          <p
            className={`mx-auto mt-3 max-w-xl text-[#4A6282] dark:text-white/75 ${
              urdu ? "urdu-body text-center" : "text-sm leading-relaxed"
            }`}
          >
            {urdu
              ? "اپنا مسئلہ ترتیب سے تحریر کریں، ٹریکنگ کوڈ حاصل کریں اور سرکاری ای میل یا واٹس ایپ کے ذریعے دارالافتاء کو ارسال کریں۔"
              : "Compose your question step by step, register a tracking code, or send it directly via our official email or WhatsApp desk."}
          </p>
        </div>

        {/* Gliding iOS Segmented Mode Switcher */}
        <div className="mt-10 flex justify-center">
          <div className="liquid-glass relative inline-flex flex-wrap justify-center rounded-xl border border-[#2878D0]/22 dark:border-white/18 p-1">
            {(
              [
                { id: "submit", ur: "نیا سوال تیار کریں", en: "Compose Question" },
                { id: "followup", ur: "حوالہ نمبر / سوال کی پیروی", en: "Track & Follow Up" },
              ] as const
            ).map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`apple-press-btn relative rounded-lg px-5 py-2.5 font-semibold transition-colors ${
                    urdu ? "urdu-btn" : "text-xs"
                  } ${
                    isActive
                      ? "text-white"
                      : "text-[#4A6282] dark:text-white/75 hover:text-[#123B66] dark:hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="stepper-mode-pill"
                      transition={prefersReducedMotion ? { duration: 0.01 } : APPLE_SPRING_TACTILE}
                      className="absolute inset-0 rounded-lg bg-[#123B66] dark:bg-[#2878D0] shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{urdu ? tab.ur : tab.en}</span>
                </button>
              );
            })}
          </div>
        </div>

        {activeTab === "submit" && (
          <div
            ref={cardRef}
            {...cardSpecular}
            className="liquid-glass-strong liquid-specular-track relative mt-8 overflow-hidden rounded-2xl border border-[#2878D0]/22 dark:border-white/18"
          >
            <div className="relative z-10 border-b border-[#2878D0]/15 dark:border-white/12 bg-[#EDF4FB]/80 dark:bg-white/[0.04] p-4 sm:p-6">
              <div
                className={`flex items-center justify-between font-semibold text-[#4A6282] dark:text-white/75 mb-3 ${
                  urdu ? "urdu-label" : "text-xs"
                }`}
              >
                <span>
                  {urdu ? `مرحلہ ${step} از ${totalSteps}` : `Step ${step} of ${totalSteps}`}
                </span>
                <span className="font-bold text-[#123B66] dark:text-[#93C5FD]">
                  {step === 1 && (urdu ? "موضوع اور عنوان" : "Subject & Category")}
                  {step === 2 && (urdu ? "سائل کی تفصیلات" : "Your Contact Info")}
                  {step === 3 && (urdu ? "مسئلے کی تفصیل" : "Question Detail")}
                  {step === 4 && (urdu ? "نظرِ ثانی اور ارسال" : "Review & Send")}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#DCEBFA] dark:bg-white/12">
                <motion.div
                  className="h-full rounded-full bg-[#2878D0] dark:bg-[#60A5FA]"
                  animate={{ width: `${(step / totalSteps) * 100}%` }}
                  transition={prefersReducedMotion ? { duration: 0.01 } : APPLE_SPRING_GENTLE}
                />
              </div>
            </div>

            <form onSubmit={handleOpenEmailDraft} className="relative z-10 p-6 sm:p-8 text-[#172B45] dark:text-white" dir={urdu ? "rtl" : "ltr"}>
              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.div
                    key="step1"
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: urdu ? -14 : 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: urdu ? 14 : -14 }}
                    transition={{ duration: prefersReducedMotion ? 0.01 : 0.24, ease: APPLE_EASE }}
                    className="space-y-6"
                  >
                    <div>
                      <label
                        className={`block font-bold text-[#334E6E] dark:text-white/85 ${
                          urdu ? "urdu-label" : "text-xs uppercase tracking-wider"
                        }`}
                      >
                        {urdu ? "شرعی باب / کیٹیگری منتخب کریں" : "Select Jurisprudence Category"}
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className={`mt-2 w-full rounded-xl border border-[#123B66]/22 dark:border-white/20 bg-white/92 dark:bg-[#081B33] px-4 py-3 text-[#172B45] dark:text-white outline-none focus:border-[#2878D0] dark:focus:border-[#60A5FA] ${
                          urdu ? "urdu-body min-h-[3.5rem]" : "text-sm"
                        }`}
                      >
                        {CATEGORY_OPTIONS.map((c) => (
                          <option key={c.id} value={c.id}>
                            {urdu ? c.ur : c.en}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        className={`block font-bold text-[#334E6E] dark:text-white/85 ${
                          urdu ? "urdu-label" : "text-xs uppercase tracking-wider"
                        }`}
                      >
                        {urdu ? "سوال کا مختصر عنوان" : "Question Subject / One-Line Title"}
                      </label>
                      <input
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder={urdu ? "مثلاً: سونا اور کیش پر زکوٰۃ کا حساب" : "e.g., Zakat on inherited gold & business shares"}
                        className={`mt-2 w-full rounded-xl border border-[#123B66]/22 dark:border-white/20 bg-white/92 dark:bg-[#081B33] px-4 py-3 text-[#172B45] dark:text-white outline-none focus:border-[#2878D0] dark:focus:border-[#60A5FA] ${
                          urdu ? "urdu-body min-h-[3.5rem]" : "text-sm"
                        }`}
                      />
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="step2"
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: urdu ? -14 : 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: urdu ? 14 : -14 }}
                    transition={{ duration: prefersReducedMotion ? 0.01 : 0.24, ease: APPLE_EASE }}
                    className="space-y-6"
                  >
                    <div className="flex items-center justify-between gap-4 rounded-xl border border-[#2878D0]/24 bg-[#EDF4FB] dark:bg-white/[0.06] p-4">
                      <div className="flex items-center gap-3">
                        <Lock className="h-5 w-5 shrink-0 text-[#2878D0] dark:text-[#93C5FD]" />
                        <div>
                          <p className={`font-bold text-[#172B45] dark:text-white ${urdu ? "urdu-body" : "text-sm"}`}>
                            {urdu ? "نام اور شناخت مکمل پوشیدہ رکھیں" : "Keep Question Anonymous"}
                          </p>
                          <p className={`text-[#4A6282] dark:text-white/70 ${urdu ? "urdu-label" : "text-xs"}`}>
                            {urdu ? "آپ کا ذاتی نام ریکارڈ یا فتویٰ میں کہیں شائع نہیں کیا جائے گا۔" : "Your personal identity will not be shared publicly."}
                          </p>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={isAnonymous}
                        onChange={(e) => setIsAnonymous(e.target.checked)}
                        className="h-5 w-5 shrink-0 rounded border-[#2878D0]/45 text-[#2878D0] focus:ring-[#2878D0]"
                      />
                    </div>

                    {!isAnonymous && (
                      <div>
                        <label
                          className={`block font-bold text-[#334E6E] dark:text-white/85 ${
                            urdu ? "urdu-label" : "text-xs uppercase tracking-wider"
                          }`}
                        >
                          {urdu ? "سائل کا نام" : "Full Name"}
                        </label>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder={urdu ? "محمد عبد اللہ" : "Abdullah Khan"}
                          className={`mt-2 w-full rounded-xl border border-[#123B66]/22 dark:border-white/20 bg-white/92 dark:bg-[#081B33] px-4 py-3 text-[#172B45] dark:text-white outline-none focus:border-[#2878D0] dark:focus:border-[#60A5FA] ${
                            urdu ? "urdu-body min-h-[3.5rem]" : "text-sm"
                          }`}
                        />
                      </div>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          className={`block font-bold text-[#334E6E] dark:text-white/85 ${
                            urdu ? "urdu-label" : "text-xs uppercase tracking-wider"
                          }`}
                        >
                          {urdu ? "ای میل (اختیاری)" : "Email Address (Optional)"}
                        </label>
                        <input
                          type="email"
                          dir="ltr"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@example.com"
                          className="ltr-isolate mt-2 w-full min-h-[3.25rem] rounded-xl border border-[#123B66]/22 dark:border-white/20 bg-white/92 dark:bg-[#081B33] px-4 py-3 font-sans text-sm text-[#172B45] dark:text-white outline-none focus:border-[#2878D0] dark:focus:border-[#60A5FA]"
                        />
                      </div>
                      <div>
                        <label
                          className={`block font-bold text-[#334E6E] dark:text-white/85 ${
                            urdu ? "urdu-label" : "text-xs uppercase tracking-wider"
                          }`}
                        >
                          {urdu ? "واٹس ایپ نمبر (اختیاری)" : "WhatsApp Number (Optional)"}
                        </label>
                        <input
                          type="tel"
                          dir="ltr"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+92 300 1234567"
                          className="ltr-isolate mt-2 w-full min-h-[3.25rem] rounded-xl border border-[#123B66]/22 dark:border-white/20 bg-white/92 dark:bg-[#081B33] px-4 py-3 font-sans text-sm text-[#172B45] dark:text-white outline-none focus:border-[#2878D0] dark:focus:border-[#60A5FA]"
                        />
                      </div>
                    </div>

                    <label
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border border-[#2878D0]/22 dark:border-white/18 bg-[#EDF4FB] dark:bg-white/[0.06] p-4 text-[#334E6E] dark:text-white/85 ${
                        urdu ? "urdu-label" : "text-xs leading-relaxed"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={consentAgreed}
                        onChange={(e) => setConsentAgreed(e.target.checked)}
                        className="mt-1.5 h-4 w-4 shrink-0 rounded border-[#2878D0]/45 text-[#2878D0] focus:ring-[#2878D0]"
                      />
                      <span>
                        {urdu
                          ? "میں اس شرعی سوال کے سلسلے میں دارالافتاء سے رابطے اور رازداری کے اصولوں سے متفق ہوں۔"
                          : "I agree to be contacted regarding this inquiry and acknowledge Darul Ifta confidentiality guidelines."}
                      </span>
                    </label>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div
                    key="step3"
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: urdu ? -14 : 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: urdu ? 14 : -14 }}
                    transition={{ duration: prefersReducedMotion ? 0.01 : 0.24, ease: APPLE_EASE }}
                    className="space-y-6"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <label
                          className={`block font-bold text-[#334E6E] dark:text-white/85 ${
                            urdu ? "urdu-label" : "text-xs uppercase tracking-wider"
                          }`}
                        >
                          {urdu ? "مسئلے کی تفصیلی وضاحت" : "Detailed Religious Inquiry"}
                        </label>
                        <span className={`text-[#4A6282] dark:text-white/65 ${urdu ? "urdu-label" : "font-mono text-xs"}`}>
                          {questionText.length}/2000 {urdu ? "حروف" : "chars"}
                        </span>
                      </div>
                      <textarea
                        rows={6}
                        maxLength={2000}
                        value={questionText}
                        onChange={(e) => setQuestionText(e.target.value)}
                        placeholder={urdu ? "براہِ کرم تمام ضروری تفصیلات، فریقین اور شرائط صاف الفاظ میں درج فرمائیں۔" : "Explain the full situation, context, parties involved, and the specific question..."}
                        className={`mt-2 w-full rounded-xl border border-[#123B66]/22 dark:border-white/20 bg-white/92 dark:bg-[#081B33] p-4 text-[#172B45] dark:text-white outline-none focus:border-[#2878D0] dark:focus:border-[#60A5FA] ${
                          urdu ? "urdu-body" : "text-sm leading-relaxed"
                        }`}
                      />
                    </div>

                    <div
                      className={`space-y-3 rounded-xl border border-dashed border-[#2878D0]/32 dark:border-white/22 bg-[#EDF4FB] dark:bg-white/[0.04] p-4 text-[#334E6E] dark:text-white/80 ${
                        urdu ? "urdu-label" : "text-xs leading-relaxed"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                          <Paperclip className="mt-1 h-4 w-4 shrink-0 text-[#2878D0] dark:text-[#93C5FD]" />
                          <p>
                            {urdu
                              ? "معاہدہ، دستاویز یا تصویر منسلک کرنے کے لیے فائل منتخب کر کے یادداشت محفوظ کریں، پھر ای میل یا واٹس ایپ پر براہِ راست منسلک فرمائیں۔"
                              : "Note supporting files below so they appear on your summary, then attach them directly inside your email or WhatsApp chat."}
                          </p>
                        </div>
                        <label
                          className={`apple-press-btn inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#2878D0]/35 bg-white dark:bg-[#081B33] px-3 py-1.5 font-semibold text-[#123B66] dark:text-[#DCEBFA] transition hover:border-[#2878D0] ${
                            urdu ? "urdu-label" : "font-sans text-[11px]"
                          }`}
                        >
                          <Paperclip className="h-3.5 w-3.5 shrink-0" />
                          <span>{urdu ? "فائل نوٹ کریں" : "Note Files"}</span>
                          <input
                            type="file"
                            multiple
                            className="sr-only"
                            onChange={(e) => {
                              const files = Array.from(e.target.files ?? []).map((file) => file.name);
                              if (!files.length) return;
                              setAttachmentNames((prev) => Array.from(new Set([...prev, ...files])));
                              e.target.value = "";
                            }}
                          />
                        </label>
                      </div>
                      {attachmentNames.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {attachmentNames.map((fileName) => (
                            <span
                              key={fileName}
                              className="ltr-isolate inline-flex items-center gap-1.5 rounded-lg border border-[#2878D0]/35 bg-white dark:bg-[#081B33] px-2.5 py-1 font-mono text-[11px] text-[#172B45] dark:text-white"
                            >
                              <span className="max-w-[180px] truncate">{fileName}</span>
                              <button
                                type="button"
                                onClick={() => setAttachmentNames((prev) => prev.filter((item) => item !== fileName))}
                                aria-label={`Remove ${fileName}`}
                                className="text-[#4A6282] hover:text-[#172B45] dark:hover:text-white"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {step === 4 && (
                  <motion.div
                    key="step4"
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: urdu ? -14 : 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: urdu ? 14 : -14 }}
                    transition={{ duration: prefersReducedMotion ? 0.01 : 0.24, ease: APPLE_EASE }}
                    className="space-y-5"
                  >
                    {receipt && (
                      <motion.div
                        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={APPLE_SPRING_GENTLE}
                        className={`rounded-xl border border-[#2878D0]/35 bg-[#DCEBFA]/70 dark:bg-[#2878D0]/20 p-4 text-[#123B66] dark:text-[#DCEBFA] ${
                          urdu ? "urdu-label" : "text-xs leading-relaxed"
                        }`}
                        role="status"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <motion.span
                              initial={prefersReducedMotion ? false : { scale: 0.6 }}
                              animate={{ scale: 1 }}
                              transition={APPLE_SPRING_TACTILE}
                              className="inline-flex"
                            >
                              <CheckCircle2 className="h-4 w-4 shrink-0" />
                            </motion.span>
                            <span className={`font-bold ${urdu ? "urdu-body font-bold" : "text-sm"}`}>
                              {urdu ? "سوال ڈیسک میں محفوظ ہو گیا" : "Inquiry Registered in Queue"}
                            </span>
                          </div>
                          <motion.button
                            type="button"
                            whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                            transition={APPLE_SPRING_TACTILE}
                            onClick={() => handleCopyCode(receipt.referenceCode)}
                            className="ltr-isolate apple-press-btn inline-flex items-center gap-1.5 rounded-lg border border-[#2878D0]/35 bg-white/90 dark:bg-[#081B33] px-2.5 py-1 font-mono font-bold text-[#172B45] dark:text-white"
                          >
                            <span>{receipt.referenceCode}</span>
                            {copiedReceiptCode ? (
                              <Check className="h-3 w-3 text-[#2878D0]" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                          </motion.button>
                        </div>
                        <p className="mt-1.5">
                          {urdu
                            ? "اس حوالہ نمبر کو محفوظ رکھیں۔ آپ 'حوالہ نمبر / سوال کی پیروی' ٹیب سے اس کا اسٹیٹس دیکھ سکتے ہیں، یا ای میل/واٹس ایپ پر بھی بھیج سکتے ہیں۔"
                            : "Save this reference code to track review status under 'Track & Follow Up'. You may also send this prepared inquiry via email or WhatsApp below."}
                        </p>
                      </motion.div>
                    )}

                    {draftPrepared && (
                      <div
                        className={`rounded-xl border border-[#2878D0]/35 bg-[#DCEBFA]/70 dark:bg-[#2878D0]/20 p-4 text-[#123B66] dark:text-[#DCEBFA] ${
                          urdu ? "urdu-label" : "text-xs leading-relaxed"
                        }`}
                        role="status"
                      >
                        <p className={`font-bold ${urdu ? "urdu-body font-bold" : "text-sm"}`}>
                          {draftPrepared === "email"
                            ? (urdu ? "ای میل کا مسودہ تیار ہو گیا ہے" : "Your email draft is ready")
                            : (urdu ? "واٹس ایپ پیغام تیار ہو گیا ہے" : "Your WhatsApp message is ready")}
                        </p>
                        <p className="mt-1">
                          {urdu
                            ? "آپ کا سوال ای میل یا واٹس ایپ میں پیغام ارسال کرنے پر موصول ہوگا۔"
                            : "Your message is transmitted once you send that email or WhatsApp message."}
                        </p>
                      </div>
                    )}

                    <div className="rounded-xl border border-[#2878D0]/20 bg-[#EDF4FB] dark:bg-white/[0.06] p-5">
                      <h4
                        className={`font-bold text-[#2878D0] dark:text-[#93C5FD] ${
                          urdu ? "urdu-label" : "text-xs uppercase tracking-wider"
                        }`}
                      >
                        {urdu ? "سوال کا جائزہ و حتمی تصدیق" : "Summary of Your Inquiry"}
                      </h4>
                      <div className={`mt-4 space-y-3 ${urdu ? "urdu-body" : "text-sm"}`}>
                        <div className="flex justify-between gap-4 border-b border-[#123B66]/10 dark:border-white/10 pb-2">
                          <span className="text-[#4A6282] dark:text-white/65">{urdu ? "کیٹیگری" : "Category"}:</span>
                          <span className="font-semibold">{selectedCategoryLabel}</span>
                        </div>
                        <div className="flex justify-between gap-4 border-b border-[#123B66]/10 dark:border-white/10 pb-2">
                          <span className="text-[#4A6282] dark:text-white/65">{urdu ? "عنوان" : "Subject"}:</span>
                          <span className="font-semibold">{subject}</span>
                        </div>
                        <div className="flex justify-between gap-4 border-b border-[#123B66]/10 dark:border-white/10 pb-2">
                          <span className="text-[#4A6282] dark:text-white/65">{urdu ? "سائل" : "Inquirer"}:</span>
                          <span className="font-semibold">{isAnonymous ? (urdu ? "پوشیدہ" : "Anonymous") : name || "-"}</span>
                        </div>
                        <div>
                          <span className="text-[#4A6282] dark:text-white/65">{urdu ? "متن" : "Inquiry"}:</span>
                          <p
                            className={`mt-1 whitespace-pre-line text-[#334E6E] dark:text-white/80 ${
                              urdu ? "urdu-body" : "text-xs leading-relaxed"
                            }`}
                          >
                            {questionText}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div
                      className={`flex items-center gap-2 rounded-xl bg-[#2878D0]/10 p-3 text-[#123B66] dark:text-[#DCEBFA] ${
                        urdu ? "urdu-label" : "text-xs"
                      }`}
                    >
                      <Shield className="h-4 w-4 shrink-0 text-[#2878D0] dark:text-[#93C5FD]" />
                      <span>
                        {urdu
                          ? "سوال کا حوالہ نمبر حاصل کرنے کے لیے اندراج کریں یا براہِ راست ای میل / واٹس ایپ سے ارسال کریں۔"
                          : "Register your inquiry to generate a tracking code, or dispatch directly via Email or WhatsApp."}
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#2878D0]/15 dark:border-white/12 pt-5">
                {step > 1 ? (
                  <motion.button
                    type="button"
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.968 }}
                    transition={APPLE_SPRING_TACTILE}
                    onClick={handleBack}
                    className={`apple-press-btn inline-flex items-center gap-2 rounded-xl border border-[#2878D0]/28 dark:border-white/20 bg-white dark:bg-white/10 px-4 py-2.5 font-semibold hover:bg-[#DCEBFA]/45 dark:hover:bg-white/15 ${
                      urdu ? "urdu-btn" : "text-xs"
                    }`}
                  >
                    <ArrowLeft className={`h-4 w-4 shrink-0 ${urdu ? "rotate-180" : ""}`} />
                    <span>{urdu ? "واپس" : "Back"}</span>
                  </motion.button>
                ) : (
                  <span />
                )}

                {step < totalSteps ? (
                  <motion.button
                    type="button"
                    whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.968 }}
                    transition={APPLE_SPRING_TACTILE}
                    onClick={handleNext}
                    className={`apple-press-btn inline-flex items-center gap-2 rounded-xl bg-[#123B66] px-6 py-2.5 font-bold text-white shadow-md hover:bg-[#2878D0] ${
                      urdu ? "urdu-btn" : "text-xs uppercase tracking-wider"
                    }`}
                  >
                    <span>{urdu ? "اگلا مرحلہ" : "Continue"}</span>
                    <ArrowRight className={`h-4 w-4 shrink-0 ${urdu ? "rotate-180" : ""}`} />
                  </motion.button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <motion.button
                      type="button"
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.968 }}
                      transition={APPLE_SPRING_TACTILE}
                      onClick={resetForm}
                      className={`apple-press-btn rounded-xl border border-[#2878D0]/28 dark:border-white/20 px-3.5 py-2.5 font-semibold text-[#4A6282] dark:text-white/80 hover:bg-[#DCEBFA]/45 dark:hover:bg-white/10 ${
                        urdu ? "urdu-btn" : "text-xs"
                      }`}
                    >
                      {urdu ? "نیا سوال لکھیں" : "Reset"}
                    </motion.button>
                    {!receipt && (
                      <motion.button
                        type="button"
                        disabled={submittingQueue}
                        whileHover={!submittingQueue && !prefersReducedMotion ? { y: -1 } : undefined}
                        whileTap={!submittingQueue && !prefersReducedMotion ? { scale: 0.968 } : undefined}
                        transition={APPLE_SPRING_TACTILE}
                        onClick={handleRegisterInquiry}
                        className={`apple-press-btn inline-flex items-center gap-2 rounded-xl border border-[#123B66] bg-[#123B66] px-4 py-2.5 font-bold text-white shadow transition hover:bg-[#0A192F] disabled:opacity-60 ${
                          urdu ? "urdu-btn" : "text-xs uppercase tracking-wider"
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>
                          {submittingQueue
                            ? (urdu ? "محفوظ ہو رہا ہے..." : "Registering...")
                            : (urdu ? "حوالہ نمبر حاصل کریں" : "Register & Get Code")}
                        </span>
                      </motion.button>
                    )}
                    <motion.a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={handleOpenWhatsAppDraft}
                      whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.968 }}
                      transition={APPLE_SPRING_TACTILE}
                      className={`apple-press-btn inline-flex items-center gap-2 rounded-xl border border-[#1B528C] bg-[#1B528C] px-4 py-2.5 font-bold text-white shadow transition hover:bg-[#123B66] ${
                        urdu ? "urdu-btn" : "text-xs uppercase tracking-wider"
                      }`}
                    >
                      <MessageCircle className="h-4 w-4 shrink-0" />
                      <span>{urdu ? "واٹس ایپ پر بھیجیں" : "Send via WhatsApp"}</span>
                    </motion.a>
                    <motion.button
                      type="submit"
                      whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.968 }}
                      transition={APPLE_SPRING_TACTILE}
                      className={`apple-press-btn inline-flex items-center gap-2 rounded-xl bg-[#2878D0] px-5 py-2.5 font-bold text-white shadow-lg transition hover:bg-[#1E66B8] ${
                        urdu ? "urdu-btn" : "text-xs uppercase tracking-wider"
                      }`}
                    >
                      <Send className="h-4 w-4 shrink-0" />
                      <span>{urdu ? "ای میل مسودہ کھولیں" : "Open Email Draft"}</span>
                    </motion.button>
                  </div>
                )}
              </div>
            </form>
          </div>
        )}

        {activeTab === "followup" && (
          <div
            ref={followRef}
            {...followSpecular}
            className="liquid-glass-strong liquid-specular-track relative mt-8 rounded-2xl border border-[#2878D0]/22 dark:border-white/18 p-6 sm:p-10 text-[#172B45] dark:text-white"
            dir={urdu ? "rtl" : "ltr"}
          >
            <h3 className={`relative z-10 font-bold text-[#123B66] dark:text-white ${urdu ? "urdu-h2" : "font-display text-2xl"}`}>
              {urdu ? "اپنے سوال کی تازہ صورتحال معلوم کریں" : "Track Reference Code or Follow Up"}
            </h3>
            <p className={`relative z-10 mt-2 text-[#4A6282] dark:text-white/75 ${urdu ? "urdu-body" : "text-sm leading-relaxed"}`}>
              {urdu
                ? `اگر آپ کو دارالافتاء کا حوالہ نمبر (مثلاً DI-${new Date().getFullYear()}-...) موصول ہوا ہے تو نیچے اسٹیٹس دیکھیں، یا ای میل اور واٹس ایپ پر رابطہ فرمائیں۔`
                : `Enter your inquiry reference code (e.g., DI-${new Date().getFullYear()}-...) below to check status, or contact our desk directly.`}
            </p>

            <form onSubmit={handleTrackSubmit} className="relative z-10 mt-5 flex flex-col gap-3 sm:flex-row">
              <div className="flex flex-1 items-center gap-2 rounded-xl border border-[#123B66]/22 dark:border-white/20 bg-white/92 dark:bg-[#081B33] px-3.5 py-2.5">
                <Search className="h-4 w-4 shrink-0 text-[#2878D0] dark:text-[#93C5FD]" />
                <input
                  type="text"
                  dir="ltr"
                  value={lookupCode}
                  onChange={(e) => setLookupCode(e.target.value)}
                  placeholder={`DI-${new Date().getFullYear()}-XXXXXX`}
                  aria-label={urdu ? "حوالہ نمبر درج کریں" : "Enter reference code"}
                  className="ltr-isolate w-full bg-transparent font-mono text-sm uppercase outline-none"
                />
              </div>
              <motion.button
                type="submit"
                disabled={lookupLoading}
                whileTap={!lookupLoading && !prefersReducedMotion ? { scale: 0.968 } : undefined}
                transition={APPLE_SPRING_TACTILE}
                className={`apple-press-btn rounded-xl bg-[#123B66] px-5 py-2.5 font-bold text-white transition hover:bg-[#2878D0] disabled:opacity-60 ${
                  urdu ? "urdu-btn" : "font-sans text-xs uppercase tracking-wider"
                }`}
              >
                {lookupLoading ? (urdu ? "تلاش..." : "Checking...") : (urdu ? "اسٹیٹس دیکھیں" : "Check Status")}
              </motion.button>
            </form>

            {lookupError && (
              <p
                className={`relative z-10 mt-3 font-medium text-[#B45309] dark:text-[#FBBF24] ${
                  urdu ? "urdu-label" : "font-sans text-xs"
                }`}
                role="status"
              >
                {lookupError}
              </p>
            )}

            {lookupResult && (
              <div
                className={`relative z-10 mt-4 rounded-xl border border-[#2878D0]/30 bg-[#EDF4FB] dark:bg-white/[0.06] p-4 ${
                  urdu ? "urdu-label" : "text-xs"
                }`}
                role="status"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="ltr-isolate font-mono font-bold text-[#123B66] dark:text-[#DCEBFA]">
                    {lookupResult.referenceCode}
                  </span>
                  <span className="font-semibold text-[#2878D0] dark:text-[#93C5FD]">
                    {STATUS_LABELS[lookupResult.status]?.[urdu ? "ur" : "en"] || lookupResult.status}
                  </span>
                </div>
                <p className={`mt-2 font-semibold ${urdu ? "urdu-body font-semibold" : "font-sans text-sm"}`}>
                  {lookupResult.subject}
                </p>
              </div>
            )}

            <div className="relative z-10 mt-6 grid gap-4 sm:grid-cols-3">
              <a
                href={`mailto:${OFFICIAL_EMAIL}?subject=${encodeURIComponent("Follow-up on Fatwa Inquiry")}`}
                className="apple-press-btn flex flex-col gap-2 rounded-xl border border-[#2878D0]/20 dark:border-white/18 bg-[#EDF4FB] dark:bg-white/[0.06] p-5 transition hover:border-[#2878D0] dark:hover:border-[#93C5FD]"
              >
                <Mail className="h-5 w-5 text-[#2878D0] dark:text-[#93C5FD]" />
                <span className={`font-bold ${urdu ? "urdu-label" : "text-xs uppercase tracking-wider"}`}>
                  {urdu ? "سرکاری ای میل" : "Official Email"}
                </span>
                <span className="ltr-isolate break-all font-sans text-xs text-[#4A6282] dark:text-white/75">{OFFICIAL_EMAIL}</span>
              </a>

              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noreferrer"
                className="apple-press-btn flex flex-col gap-2 rounded-xl border border-[#2878D0]/20 dark:border-white/18 bg-[#EDF4FB] dark:bg-white/[0.06] p-5 transition hover:border-[#2878D0] dark:hover:border-[#93C5FD]"
              >
                <MessageCircle className="h-5 w-5 text-[#2878D0] dark:text-[#93C5FD]" />
                <span className="ltr-isolate font-sans text-xs font-bold uppercase tracking-wider">WhatsApp</span>
                <span className="ltr-isolate font-sans text-xs text-[#4A6282] dark:text-white/75">+92 333 2617671</span>
              </a>

              <a
                href={`tel:+${WHATSAPP_NUMBER}`}
                className="apple-press-btn flex flex-col gap-2 rounded-xl border border-[#2878D0]/20 dark:border-white/18 bg-[#EDF4FB] dark:bg-white/[0.06] p-5 transition hover:border-[#2878D0] dark:hover:border-[#93C5FD]"
              >
                <Phone className="h-5 w-5 text-[#2878D0] dark:text-[#93C5FD]" />
                <span className={`font-bold ${urdu ? "urdu-label" : "text-xs uppercase tracking-wider"}`}>
                  {urdu ? "فون رابطہ" : "Telephone"}
                </span>
                <span className="ltr-isolate font-sans text-xs text-[#4A6282] dark:text-white/75">+92 333 2617671</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
