import { createHash, randomBytes } from "crypto";
import { eq } from "drizzle-orm";
import { questionSubmissions } from "../drizzle/schema";
import { getDb } from "./db";

export interface QuestionSubmissionInput {
  category?: string;
  subject: string;
  questionBody: string;
  isAnonymous: boolean;
  requesterName: string | null;
  requesterEmail: string | null;
  requesterPhone: string | null;
  preferredLanguage: "en" | "ur" | "ar";
}

function cleanOptionalText(value: unknown, maxLen: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLen);
}

export function parseQuestionInput(raw: unknown): QuestionSubmissionInput | { error: string } {
  if (!raw || typeof raw !== "object") {
    return { error: "Provide valid inquiry details." };
  }

  const body = raw as Record<string, unknown>;
  const category = cleanOptionalText(body.category, 64) ?? undefined;
  const rawSubject = cleanOptionalText(body.subject, 200);
  const questionBody = cleanOptionalText(body.questionBody, 4000);
  const isAnonymous = Boolean(body.isAnonymous);
  const requesterName = isAnonymous ? null : cleanOptionalText(body.requesterName, 180);
  const requesterEmail = cleanOptionalText(body.requesterEmail, 320);
  const requesterPhone = cleanOptionalText(body.requesterPhone, 48);
  const preferredLanguage =
    body.preferredLanguage === "en" || body.preferredLanguage === "ar" ? body.preferredLanguage : "ur";

  if (!rawSubject || rawSubject.length < 3) {
    return { error: "Please provide a clear subject (at least 3 characters)." };
  }
  if (!questionBody || questionBody.length < 20) {
    return { error: "Question details must be at least 20 characters long." };
  }
  if (!isAnonymous && !requesterName) {
    return { error: "Please provide your name or select anonymous submission." };
  }
  if (requesterEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(requesterEmail)) {
    return { error: "Please provide a valid email address." };
  }

  const formattedSubject = category ? `[${category}] ${rawSubject}`.slice(0, 240) : rawSubject.slice(0, 240);

  return {
    category,
    subject: formattedSubject,
    questionBody,
    isAnonymous,
    requesterName,
    requesterEmail,
    requesterPhone,
    preferredLanguage,
  };
}

function generateReferenceCode(): string {
  const year = new Date().getUTCFullYear();
  const suffix = randomBytes(3).toString("hex").toUpperCase();
  return `DI-${year}-${suffix}`;
}

export async function submitPublicQuestion(input: QuestionSubmissionInput) {
  const db = getDb();
  const referenceCode = generateReferenceCode();
  const secret = randomBytes(16).toString("hex");
  const trackingSecretHash = createHash("sha256").update(secret).digest("hex");

  await db.insert(questionSubmissions).values({
    referenceCode,
    trackingSecretHash,
    isAnonymous: input.isAnonymous,
    requesterName: input.requesterName,
    requesterEmail: input.requesterEmail,
    requesterPhone: input.requesterPhone,
    preferredLanguage: input.preferredLanguage,
    subject: input.subject,
    questionBody: input.questionBody,
    status: "received",
    sensitivity: "private",
  });

  return {
    referenceCode,
    status: "received" as const,
    submittedAt: new Date().toISOString(),
  };
}

export async function getPublicQuestionStatus(rawCode: string) {
  const normalized = rawCode.trim().toUpperCase();
  if (!/^DI-\d{4}-[A-F0-9]{4,12}$/.test(normalized)) {
    return null;
  }

  const db = getDb();
  const rows = await db
    .select({
      referenceCode: questionSubmissions.referenceCode,
      status: questionSubmissions.status,
      subject: questionSubmissions.subject,
      preferredLanguage: questionSubmissions.preferredLanguage,
      submittedAt: questionSubmissions.submittedAt,
      updatedAt: questionSubmissions.updatedAt,
    })
    .from(questionSubmissions)
    .where(eq(questionSubmissions.referenceCode, normalized))
    .limit(1);

  return rows[0] ?? null;
}
