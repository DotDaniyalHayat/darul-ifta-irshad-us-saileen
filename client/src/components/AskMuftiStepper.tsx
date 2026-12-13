import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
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
  };

  return (
    <section className="relative overflow-hidden bg-[#FAF7F0] dark:bg-[#041226] px-5 py-20 sm:px-8 lg:py-28" id="ask-mufti">
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#C89C46]">
            <span className="h-px w-8 bg-[#C89C46]" />
            <span>{urdu ? "استفتاء و شرعی سوال" : "Direct Guidance Intake"}</span>
            <span className="h-px w-8 bg-[#C89C46]" />
          </div>
          <h2 className={`mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold text-[#10223A] dark:text-white ${
            urdu ? "font-urdu leading-tight" : "font-display"
          }`}>
            {urdu ? "مفتی صاحب سے شرعی مسئلہ دریافت کریں" : "Prepare an Inquiry for Our Scholars"}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#596C80] dark:text-white/70">
            {urdu
              ? "اپنا مسئلہ ترتیب سے تحریر کریں، ٹریکنگ کوڈ حاصل کریں اور سرکاری ای میل یا واٹس ایپ کے ذریعے دارالافتاء کو ارسال کریں۔"
              : "Compose your question step by step, register a tracking code, or send it directly via our official email or WhatsApp desk."}
          </p>
        </div>

        <div className="mt-10 flex justify-center">
          <div className="inline-flex rounded-lg border border-[#D5CDC0] dark:border-white/10 bg-white/70 dark:bg-white/5 p-1 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab("submit")}
              className={`rounded-md px-5 py-2.5 font-semibold transition ${
                activeTab === "submit"
                  ? "bg-[#075A9B] text-white shadow-sm dark:bg-[#D1AC5B] dark:text-[#041226]"
                  : "text-[#586A7E] dark:text-white/70 hover:text-[#10223A] dark:hover:text-white"
              }`}
            >
              {urdu ? "نیا سوال تیار کریں" : "Compose Question"}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("followup")}
              className={`rounded-md px-5 py-2.5 font-semibold transition ${
                activeTab === "followup"
                  ? "bg-[#075A9B] text-white shadow-sm dark:bg-[#D1AC5B] dark:text-[#041226]"
                  : "text-[#586A7E] dark:text-white/70 hover:text-[#10223A] dark:hover:text-white"
              }`}
            >
              {urdu ? "حوالہ نمبر / سوال کی پیروی" : "Track & Follow Up"}
            </button>
          </div>
        </div>

        {activeTab === "submit" && (
          <div className="mt-8 overflow-hidden rounded-2xl border border-[#D7CEC0] dark:border-white/10 bg-white dark:bg-[#071F3D] shadow-[0_20px_50px_rgba(4,18,38,0.08)]">
            <div className="border-b border-[#E7DFD0] dark:border-white/10 bg-[#FAF7F0] dark:bg-white/[0.02] p-4 sm:p-6">
              <div className="flex items-center justify-between text-xs font-semibold text-[#6E8094] dark:text-white/70 mb-3">
                <span>
                  {urdu ? `مرحلہ ${step} از ${totalSteps}` : `Step ${step} of ${totalSteps}`}
                </span>
                <span className="font-bold text-[#075A9B] dark:text-[#D1AC5B]">
                  {step === 1 && (urdu ? "موضوع اور عنوان" : "Subject & Category")}
                  {step === 2 && (urdu ? "سائل کی تفصیلات" : "Your Contact Info")}
                  {step === 3 && (urdu ? "مسئلے کی تفصیل" : "Question Detail")}
                  {step === 4 && (urdu ? "نظرِ ثانی اور ارسال" : "Review & Send")}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#E5DDD0] dark:bg-white/10">
                <motion.div
                  className="h-full bg-[#075A9B] dark:bg-[#D1AC5B]"
                  animate={{ width: `${(step / totalSteps) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>

            <form onSubmit={handleOpenEmailDraft} className="p-6 sm:p-8 text-[#10223A] dark:text-white" dir={urdu ? "rtl" : "ltr"}>
              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: urdu ? -20 : 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: urdu ? 20 : -20 }}
                    className="space-y-6"
                  >
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#495B6F] dark:text-white/80">
                        {urdu ? "شرعی باب / کیٹیگری منتخب کریں" : "Select Jurisprudence Category"}
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="mt-2 w-full rounded-lg border border-[#D5CDC0] dark:border-white/20 bg-white dark:bg-[#061830] px-4 py-3 text-sm text-[#10223A] dark:text-white outline-none focus:border-[#075A9B] dark:focus:border-[#D1AC5B]"
                      >
                        {CATEGORY_OPTIONS.map((c) => (
                          <option key={c.id} value={c.id}>
                            {urdu ? c.ur : c.en}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#495B6F] dark:text-white/80">
                        {urdu ? "سوال کا مختصر عنوان" : "Question Subject / One-Line Title"}
                      </label>
                      <input
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder={urdu ? "مثلاً: سونا اور کیش پر زکوٰۃ کا حساب" : "e.g., Zakat on inherited gold & business shares"}
                        className="mt-2 w-full rounded-lg border border-[#D5CDC0] dark:border-white/20 bg-white dark:bg-[#061830] px-4 py-3 text-sm text-[#10223A] dark:text-white outline-none focus:border-[#075A9B] dark:focus:border-[#D1AC5B]"
                      />
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: urdu ? -20 : 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: urdu ? 20 : -20 }}
                    className="space-y-6"
                  >
                    <div className="flex items-center justify-between rounded-xl border border-[#D1AC5B]/30 bg-[#FCFAF5] dark:bg-white/5 p-4">
                      <div className="flex items-center gap-3">
                        <Lock className="h-5 w-5 text-[#936E27] dark:text-[#F3D794]" />
                        <div>
                          <p className="text-sm font-bold text-[#10223A] dark:text-white">
                            {urdu ? "نام اور شناخت مکمل پوشیدہ رکھیں" : "Keep Question Anonymous"}
                          </p>
                          <p className="text-xs text-[#6B7D90] dark:text-white/60">
                            {urdu ? "آپ کا ذاتی نام ریکارڈ یا فتویٰ میں کہیں شائع نہیں کیا جائے گا۔" : "Your personal identity will not be shared publicly."}
                          </p>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={isAnonymous}
                        onChange={(e) => setIsAnonymous(e.target.checked)}
                        className="h-5 w-5 rounded border-[#D5CDC0] text-[#075A9B] focus:ring-[#075A9B]"
                      />
                    </div>

                    {!isAnonymous && (
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#495B6F] dark:text-white/80">
                          {urdu ? "سائل کا نام" : "Full Name"}
                        </label>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder={urdu ? "محمد عبد اللہ" : "Abdullah Khan"}
                          className="mt-2 w-full rounded-lg border border-[#D5CDC0] dark:border-white/20 bg-white dark:bg-[#061830] px-4 py-3 text-sm text-[#10223A] dark:text-white outline-none focus:border-[#075A9B] dark:focus:border-[#D1AC5B]"
                        />
                      </div>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#495B6F] dark:text-white/80">
                          {urdu ? "ای میل (اختیاری)" : "Email Address (Optional)"}
                        </label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@example.com"
                          className="mt-2 w-full rounded-lg border border-[#D5CDC0] dark:border-white/20 bg-white dark:bg-[#061830] px-4 py-3 text-sm text-[#10223A] dark:text-white outline-none focus:border-[#075A9B] dark:focus:border-[#D1AC5B]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#495B6F] dark:text-white/80">
                          {urdu ? "واٹس ایپ نمبر (اختیاری)" : "WhatsApp Number (Optional)"}
                        </label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+92 300 1234567"
                          className="mt-2 w-full rounded-lg border border-[#D5CDC0] dark:border-white/20 bg-white dark:bg-[#061830] px-4 py-3 text-sm text-[#10223A] dark:text-white outline-none focus:border-[#075A9B] dark:focus:border-[#D1AC5B]"
                        />
                      </div>
                    </div>

                    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#D5CDC0] dark:border-white/15 bg-[#FCFAF5] dark:bg-white/[0.03] p-4 text-xs leading-relaxed text-[#405367] dark:text-white/80">
                      <input
                        type="checkbox"
                        checked={consentAgreed}
                        onChange={(e) => setConsentAgreed(e.target.checked)}
                        className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#D5CDC0] text-[#075A9B] focus:ring-[#075A9B]"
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
                    initial={{ opacity: 0, x: urdu ? -20 : 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: urdu ? 20 : -20 }}
                    className="space-y-6"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#495B6F] dark:text-white/80">
                          {urdu ? "مسئلے کی تفصیلی وضاحت" : "Detailed Religious Inquiry"}
                        </label>
                        <span className="font-mono text-xs text-[#7B8B9C] dark:text-white/60">
                          {questionText.length}/2000 {urdu ? "حروف" : "chars"}
                        </span>
                      </div>
                      <textarea
                        rows={6}
                        maxLength={2000}
                        value={questionText}
                        onChange={(e) => setQuestionText(e.target.value)}
                        placeholder={urdu ? "براہِ کرم تمام ضروری تفصیلات، فریقین اور شرائط صاف الفاظ میں درج فرمائیں۔" : "Explain the full situation, context, parties involved, and the specific question..."}
                        className="mt-2 w-full rounded-lg border border-[#D5CDC0] dark:border-white/20 bg-white dark:bg-[#061830] p-4 text-sm leading-relaxed text-[#10223A] dark:text-white outline-none focus:border-[#075A9B] dark:focus:border-[#D1AC5B]"
                      />
                    </div>

                    <div className="space-y-3 rounded-lg border border-dashed border-[#D5CDC0] dark:border-white/20 bg-[#FCFAF5] dark:bg-white/[0.03] p-4 text-xs leading-relaxed text-[#52627A] dark:text-white/75">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                          <Paperclip className="mt-0.5 h-4 w-4 shrink-0 text-[#075A9B] dark:text-[#D1AC5B]" />
                          <p>
                            {urdu
                              ? "معاہدہ، دستاویز یا تصویر منسلک کرنے کے لیے فائل منتخب کر کے یادداشت محفوظ کریں، پھر ای میل یا واٹس ایپ پر براہِ راست منسلک فرمائیں۔"
                              : "Note supporting files below so they appear on your summary, then attach them directly inside your email or WhatsApp chat."}
                          </p>
                        </div>
                        <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-[#075A9B]/35 bg-white dark:bg-[#061830] px-3 py-1.5 font-sans text-[11px] font-semibold text-[#075A9B] dark:text-[#F3D794] transition hover:border-[#075A9B]">
                          <Paperclip className="h-3.5 w-3.5" />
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
                              className="inline-flex items-center gap-1.5 rounded border border-[#D1AC5B]/45 bg-white dark:bg-[#061830] px-2.5 py-1 font-mono text-[11px] text-[#10223A] dark:text-white"
                            >
                              <span className="max-w-[180px] truncate">{fileName}</span>
                              <button
                                type="button"
                                onClick={() => setAttachmentNames((prev) => prev.filter((item) => item !== fileName))}
                                aria-label={`Remove ${fileName}`}
                                className="text-[#7B8B9C] hover:text-[#10223A] dark:hover:text-white"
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
                    initial={{ opacity: 0, x: urdu ? -20 : 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: urdu ? 20 : -20 }}
                    className="space-y-5"
                  >
                    {receipt && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.22 }}
                        className="rounded-xl border border-[#1E7246]/50 bg-[#F2F7F4] dark:bg-[#1E7246]/15 p-4 text-xs leading-relaxed text-[#1F4E35] dark:text-[#A9DFBF]"
                        role="status"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <motion.span
                              initial={{ scale: 0.6 }}
                              animate={{ scale: 1 }}
                              transition={{ type: "spring", stiffness: 320, damping: 18 }}
                              className="inline-flex"
                            >
                              <CheckCircle2 className="h-4 w-4 shrink-0" />
                            </motion.span>
                            <span className="font-bold text-sm">
                              {urdu ? "سوال ڈیسک میں محفوظ ہو گیا" : "Inquiry Registered in Queue"}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCopyCode(receipt.referenceCode)}
                            className="inline-flex items-center gap-1.5 rounded border border-[#1E7246]/40 bg-white/80 dark:bg-[#061830] px-2.5 py-1 font-mono font-bold text-[#10223A] dark:text-white"
                          >
                            <span>{receipt.referenceCode}</span>
                            <Copy className="h-3 w-3" />
                          </button>
                        </div>
                        <p className="mt-1.5">
                          {urdu
                            ? "اس حوالہ نمبر کو محفوظ رکھیں۔ آپ 'حوالہ نمبر / سوال کی پیروی' ٹیب سے اس کا اسٹیٹس دیکھ سکتے ہیں، یا ای میل/واٹس ایپ پر بھی بھیج سکتے ہیں۔"
                            : "Save this reference code to track review status under 'Track & Follow Up'. You may also send this prepared inquiry via email or WhatsApp below."}
                        </p>
                      </motion.div>
                    )}

                    {draftPrepared && (
                      <div className="rounded-xl border border-[#1E7246]/50 bg-[#F2F7F4] dark:bg-[#1E7246]/15 p-4 text-xs leading-relaxed text-[#1F4E35] dark:text-[#A9DFBF]" role="status">
                        <p className="font-bold text-sm">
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

                    <div className="rounded-xl border border-[#D1AC5B]/30 bg-[#FCFAF5] dark:bg-white/5 p-5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#936E27] dark:text-[#F3D794]">
                        {urdu ? "سوال کا جائزہ و حتمی تصدیق" : "Summary of Your Inquiry"}
                      </h4>
                      <div className="mt-4 space-y-3 text-sm">
                        <div className="flex justify-between border-b border-black/5 dark:border-white/10 pb-2">
                          <span className="text-[#647689] dark:text-white/60">{urdu ? "کیٹیگری" : "Category"}:</span>
                          <span className="font-semibold">{selectedCategoryLabel}</span>
                        </div>
                        <div className="flex justify-between border-b border-black/5 dark:border-white/10 pb-2">
                          <span className="text-[#647689] dark:text-white/60">{urdu ? "عنوان" : "Subject"}:</span>
                          <span className="font-semibold">{subject}</span>
                        </div>
                        <div className="flex justify-between border-b border-black/5 dark:border-white/10 pb-2">
                          <span className="text-[#647689] dark:text-white/60">{urdu ? "سائل" : "Inquirer"}:</span>
                          <span className="font-semibold">{isAnonymous ? (urdu ? "پوشیدہ" : "Anonymous") : name || "-"}</span>
                        </div>
                        <div>
                          <span className="text-[#647689] dark:text-white/60">{urdu ? "متن" : "Inquiry"}:</span>
                          <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-[#405367] dark:text-white/80">
                            {questionText}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 rounded-lg bg-[#075A9B]/10 p-3 text-xs text-[#075A9B] dark:text-[#97C5E9]">
                      <Shield className="h-4 w-4 shrink-0" />
                      <span>
                        {urdu
                          ? "سوال کا حوالہ نمبر حاصل کرنے کے لیے اندراج کریں یا براہِ راست ای میل / واٹس ایپ سے ارسال کریں۔"
                          : "Register your inquiry to generate a tracking code, or dispatch directly via Email or WhatsApp."}
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#E7DFD0] dark:border-white/10 pt-5">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={handleBack}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#D5CDC0] dark:border-white/20 bg-white dark:bg-white/5 px-4 py-2.5 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>{urdu ? "واپس" : "Back"}</span>
                  </button>
                ) : <span />}

                {step < totalSteps ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#075A9B] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md hover:bg-[#064A80]"
                  >
                    <span>{urdu ? "اگلا مرحلہ" : "Continue"}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={resetForm}
                      className="rounded-lg border border-[#D5CDC0] dark:border-white/20 px-3.5 py-2.5 text-xs font-semibold text-[#52627A] dark:text-white/75 hover:bg-black/5 dark:hover:bg-white/10"
                    >
                      {urdu ? "نیا سوال لکھیں" : "Reset"}
                    </button>
                    {!receipt && (
                      <button
                        type="button"
                        disabled={submittingQueue}
                        onClick={handleRegisterInquiry}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#075A9B] bg-[#075A9B] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow transition hover:bg-[#064A80] disabled:opacity-60"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>
                          {submittingQueue
                            ? (urdu ? "محفوظ ہو رہا ہے..." : "Registering...")
                            : (urdu ? "حوالہ نمبر حاصل کریں" : "Register & Get Code")}
                        </span>
                      </button>
                    )}
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={handleOpenWhatsAppDraft}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#1E7246] bg-[#1E7246] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow transition hover:bg-[#175B37]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>{urdu ? "واٹس ایپ پر بھیجیں" : "Send via WhatsApp"}</span>
                    </a>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-lg bg-[#D1AC5B] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#06152E] shadow-lg transition hover:bg-[#E4C77F]"
                    >
                      <Send className="h-4 w-4" />
                      <span>{urdu ? "ای میل مسودہ کھولیں" : "Open Email Draft"}</span>
                    </button>
                  </div>
                )}
              </div>
            </form>
          </div>
        )}

        {activeTab === "followup" && (
          <div className="mt-8 rounded-2xl border border-[#D7CEC0] dark:border-white/10 bg-white dark:bg-[#071F3D] p-6 sm:p-10 shadow-[0_20px_50px_rgba(4,18,38,0.08)] text-[#10223A] dark:text-white" dir={urdu ? "rtl" : "ltr"}>
            <h3 className={`text-2xl font-bold ${urdu ? "font-urdu" : "font-display"}`}>
              {urdu ? "اپنے سوال کی تازہ صورتحال معلوم کریں" : "Track Reference Code or Follow Up"}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#596C80] dark:text-white/70">
              {urdu
                ? `اگر آپ کو دارالافتاء کا حوالہ نمبر (مثلاً DI-${new Date().getFullYear()}-...) موصول ہوا ہے تو نیچے اسٹیٹس دیکھیں، یا ای میل اور واٹس ایپ پر رابطہ فرمائیں۔`
                : `Enter your inquiry reference code (e.g., DI-${new Date().getFullYear()}-...) below to check status, or contact our desk directly.`}
            </p>

            <form onSubmit={handleTrackSubmit} className="mt-5 flex flex-col gap-3 sm:flex-row">
              <div className="flex flex-1 items-center gap-2 rounded-lg border border-[#D5CDC0] dark:border-white/20 bg-[#FCFAF5] dark:bg-[#061830] px-3.5 py-2.5">
                <Search className="h-4 w-4 text-[#075A9B] dark:text-[#D1AC5B]" />
                <input
                  type="text"
                  value={lookupCode}
                  onChange={(e) => setLookupCode(e.target.value)}
                  placeholder={`DI-${new Date().getFullYear()}-XXXXXX`}
                  aria-label={urdu ? "حوالہ نمبر درج کریں" : "Enter reference code"}
                  className="w-full bg-transparent font-mono text-sm uppercase outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={lookupLoading}
                className="rounded-lg bg-[#075A9B] px-5 py-2.5 font-sans text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#064A80] disabled:opacity-60"
              >
                {lookupLoading ? (urdu ? "تلاش..." : "Checking...") : (urdu ? "اسٹیٹس دیکھیں" : "Check Status")}
              </button>
            </form>

            {lookupError && (
              <p className="mt-3 font-sans text-xs font-medium text-[#B45309] dark:text-[#FBBF24]" role="status">
                {lookupError}
              </p>
            )}

            {lookupResult && (
              <div className="mt-4 rounded-xl border border-[#D1AC5B]/45 bg-[#FCFAF5] dark:bg-white/5 p-4 text-xs" role="status">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono font-bold text-[#075A9B] dark:text-[#F3D794]">
                    {lookupResult.referenceCode}
                  </span>
                  <span className="font-semibold text-[#1E7246] dark:text-[#78C99B]">
                    {STATUS_LABELS[lookupResult.status]?.[urdu ? "ur" : "en"] || lookupResult.status}
                  </span>
                </div>
                <p className="mt-2 font-sans text-sm font-semibold">{lookupResult.subject}</p>
              </div>
            )}

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <a
                href={`mailto:${OFFICIAL_EMAIL}?subject=${encodeURIComponent("Follow-up on Fatwa Inquiry")}`}
                className="flex flex-col gap-2 rounded-xl border border-[#D5CDC0] dark:border-white/15 bg-[#FCFAF5] dark:bg-white/5 p-5 transition hover:border-[#075A9B] dark:hover:border-[#D1AC5B]"
              >
                <Mail className="h-5 w-5 text-[#075A9B] dark:text-[#D1AC5B]" />
                <span className="text-xs font-bold uppercase tracking-wider">{urdu ? "سرکاری ای میل" : "Official Email"}</span>
                <span className="break-all text-xs text-[#52627A] dark:text-white/70">{OFFICIAL_EMAIL}</span>
              </a>

              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noreferrer"
                className="flex flex-col gap-2 rounded-xl border border-[#D5CDC0] dark:border-white/15 bg-[#FCFAF5] dark:bg-white/5 p-5 transition hover:border-[#075A9B] dark:hover:border-[#D1AC5B]"
              >
                <MessageCircle className="h-5 w-5 text-[#075A9B] dark:text-[#D1AC5B]" />
                <span className="text-xs font-bold uppercase tracking-wider">WhatsApp</span>
                <span className="text-xs text-[#52627A] dark:text-white/70">+92 333 2617671</span>
              </a>

              <a
                href={`tel:+${WHATSAPP_NUMBER}`}
                className="flex flex-col gap-2 rounded-xl border border-[#D5CDC0] dark:border-white/15 bg-[#FCFAF5] dark:bg-white/5 p-5 transition hover:border-[#075A9B] dark:hover:border-[#D1AC5B]"
              >
                <Phone className="h-5 w-5 text-[#075A9B] dark:text-[#D1AC5B]" />
                <span className="text-xs font-bold uppercase tracking-wider">{urdu ? "فون رابطہ" : "Telephone"}</span>
                <span className="text-xs text-[#52627A] dark:text-white/70">+92 333 2617671</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
