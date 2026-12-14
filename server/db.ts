import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "../drizzle/schema";

function createDatabase(databaseUrl: string) {
  return drizzle(mysql.createPool(databaseUrl), { schema, mode: "default" });
}

let database: ReturnType<typeof createDatabase> | undefined;

// In-memory mock store for environments without a live MySQL instance
interface InMemScholar {
  id: number;
  slug: string;
  nameEn: string;
  nameUr: string;
  titleEn: string | null;
  titleUr: string | null;
  organizationEn: string | null;
  organizationUr: string | null;
  shortIntroductionEn: string | null;
  shortIntroductionUr: string | null;
  introductionEn: string | null;
  introductionUr: string | null;
  educationalBackgroundEn: string | null;
  educationalBackgroundUr: string | null;
  islamicQualifications: Array<{ en: string; ur: string }> | null;
  areasOfExpertise: Array<{ en: string; ur: string }> | null;
  responsibilities: Array<{ en: string; ur: string }> | null;
  services: Array<{ en: string; ur: string }> | null;
  additionalInformationEn: string | null;
  additionalInformationUr: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  socialLinks: Array<{ label: { en: string; ur: string }; href: string }> | null;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const defaultScholars: InMemScholar[] = [
  {
    id: 1,
    slug: "mufti-abdul-mannan",
    nameEn: "Hazrat Maulana Mufti Abdul Mannan Sahib",
    nameUr: "حضرت مولانا مفتی عبد المنان صاحب",
    titleEn: "Supervising Mufti",
    titleUr: "نگراں مفتی",
    organizationEn: "Darul Ifta Irshad-us-Saileen Karachi / Jamia Darul Uloom Karachi",
    organizationUr: "دارالافتاء ارشاد السائلین کراچی / جامعہ دارالعلوم کراچی",
    shortIntroductionEn: "Senior scholar and supervising mufti providing authentic Islamic legal guidance.",
    shortIntroductionUr: "سینئر عالم اور نگراں مفتی جو مستند شرعی رہنمائی فراہم کرتے ہیں۔",
    introductionEn: "Hazrat Maulana Mufti Abdul Mannan Sahib oversees the fatwa issuance and scholarly research at Darul Ifta Irshad-us-Saileen Karachi. With decades of rigorous scholarly experience rooted in the traditional curriculum of Jamia Darul Uloom Karachi, he provides meticulous supervision for theological questions and complex contemporary inquiries.",
    introductionUr: "حضرت مولانا مفتی عبد المنان صاحب دارالافتاء ارشاد السائلین کراچی میں فتویٰ نویسی اور علمی و تحقیقی امور کی نگرانی فرماتے ہیں۔ جامعہ دارالعلوم کراچی کے روایتی تعلیمی نظام سے فیض یافتہ ہونے کے ناطے آپ پیچیدہ فقہی اور جدید مسائل میں مستند اور محتاط شرعی رہنمائی فراہم کرتے ہیں۔",
    educationalBackgroundEn: "Graduated with highest honors from Jamia Darul Uloom Karachi with specialization in Islamic Jurisprudence (Takhassus fil-Ifta).",
    educationalBackgroundUr: "جامعہ دارالعلوم کراچی سے درسِ نظامی کی تکمیل اور تخصص فی الافتاء کی سندِ امتیاز حاصل کی۔",
    islamicQualifications: [
      { en: "Takhassus fil-Ifta (Specialization in Islamic Jurisprudence), Jamia Darul Uloom Karachi", ur: "تخصص فی الافتاء، جامعہ دارالعلوم کراچی" },
      { en: "Dars-e-Nizami (Alimiyyah Degree), Jamia Darul Uloom Karachi", ur: "درسِ نظامی (شہادۃ العالمیہ)، جامعہ دارالعلوم کراچی" },
    ],
    areasOfExpertise: [
      { en: "Islamic Jurisprudence (Fiqh & Ifta)", ur: "فقہ و افتاء" },
      { en: "Inheritance & Estate Distribution (Mawarith)", ur: "میراث و ترکہ" },
      { en: "Commercial Transactions & Islamic Banking", ur: "معاملات اور اسلامی مالیات" },
      { en: "Marital & Family Law", ur: "نکاح، طلاق اور عائلی امور" },
    ],
    responsibilities: [
      { en: "Supervision and final seal on issued fatawa", ur: "جاری کردہ فتاویٰ کی توثیق اور حتمی مہر" },
      { en: "Academic review of research papers and articles", ur: "علمی مقالات اور تحقیقاتی مضامین کا جائزہ" },
    ],
    services: [
      { en: "Written religious verdicts (Fatawa)", ur: "تحریری فتاویٰ اور شرعی رہنمائی" },
      { en: "Mediation and arbitration in family and business matters", ur: "خاندانی اور کاروباری تنازعات میں شرعی مصالحت" },
    ],
    additionalInformationEn: null,
    additionalInformationUr: null,
    contactEmail: "ask.darulifta.irshadussaileen@gmail.com",
    contactPhone: null,
    socialLinks: [],
    isPublished: true,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    updatedAt: new Date("2026-01-01T00:00:00Z"),
  },
];

const inMemoryStore = {
  scholars: JSON.parse(JSON.stringify(defaultScholars)).map((s: InMemScholar) => ({
    ...s,
    createdAt: new Date(s.createdAt),
    updatedAt: new Date(s.updatedAt),
  })) as InMemScholar[],
  dailyPostCategories: [
    { id: 1, slug: "islamic-reminder", nameEn: "Islamic Reminder", nameUr: "اسلامی یاددہانی", nameAr: "تذكرة إسلامية", descriptionEn: null, descriptionUr: null, descriptionAr: null, sortOrder: 10, isActive: true, createdAt: new Date(), updatedAt: new Date() },
    { id: 2, slug: "fatwa", nameEn: "Fatwa", nameUr: "فتویٰ", nameAr: "فتوى", descriptionEn: null, descriptionUr: null, descriptionAr: null, sortOrder: 20, isActive: true, createdAt: new Date(), updatedAt: new Date() },
    { id: 3, slug: "quran", nameEn: "Quran", nameUr: "قرآن", nameAr: "القرآن", descriptionEn: null, descriptionUr: null, descriptionAr: null, sortOrder: 30, isActive: true, createdAt: new Date(), updatedAt: new Date() },
    { id: 4, slug: "hadith", nameEn: "Hadith", nameUr: "حدیث", nameAr: "حديث", descriptionEn: null, descriptionUr: null, descriptionAr: null, sortOrder: 40, isActive: true, createdAt: new Date(), updatedAt: new Date() },
    { id: 5, slug: "islamic-knowledge", nameEn: "Islamic Knowledge", nameUr: "اسلامی معلومات", nameAr: "المعرفة الإسلامية", descriptionEn: null, descriptionUr: null, descriptionAr: null, sortOrder: 50, isActive: true, createdAt: new Date(), updatedAt: new Date() },
    { id: 6, slug: "important-announcement", nameEn: "Important Announcement", nameUr: "اہم اعلان", nameAr: "إعلان مهم", descriptionEn: null, descriptionUr: null, descriptionAr: null, sortOrder: 60, isActive: true, createdAt: new Date(), updatedAt: new Date() },
    { id: 7, slug: "other", nameEn: "Other", nameUr: "دیگر", nameAr: "أخرى", descriptionEn: null, descriptionUr: null, descriptionAr: null, sortOrder: 70, isActive: true, createdAt: new Date(), updatedAt: new Date() },
  ] as Array<Record<string, unknown>>,
  dailyPosts: [] as Array<Record<string, unknown>>,
  whatsappSettings: {
    id: 1,
    channelUrl: "https://whatsapp.com/channel/0029VaCc5dK7T8bclVGHu20Q",
    importMode: "manual_only",
    autoPublish: true,
    isEnabled: true,
    lastImportAt: null,
    importedPostsCount: 0,
    failedImportsCount: 0,
    lastFailureMessage: null,
    updatedAt: new Date(),
  } as Record<string, unknown>,
  dailyPostImports: [] as Array<Record<string, unknown>>,
  questionSubmissions: [] as Array<Record<string, unknown>>,
  nextScholarId: 2,
  nextPostId: 1,
  nextCategoryId: 8,
  nextImportId: 1,
  nextQuestionId: 1,
};

function getTableName(table: unknown): string {
  if (!table || typeof table !== "object") return "";
  const t = table as Record<string, unknown>;
  if (typeof t.name === "string") return t.name;
  for (const sym of Object.getOwnPropertySymbols(t)) {
    if (sym.description === "drizzle:Name" || sym.description === "drizzle:BaseName") {
      const val = (t as Record<symbol, unknown>)[sym];
      if (typeof val === "string") return val;
    }
  }
  return "";
}

type RowContext = {
  primary: Record<string, unknown>;
  tables: Record<string, Record<string, unknown> | null>;
};

function isStringChunk(chunk: unknown): chunk is { value: string[] } {
  return Boolean(chunk && typeof chunk === "object" && Array.isArray((chunk as { value?: unknown }).value) && !("queryChunks" in chunk) && !("name" in chunk));
}

function isColumnChunk(chunk: unknown): chunk is { name: string; table?: unknown } {
  return Boolean(chunk && typeof chunk === "object" && typeof (chunk as { name?: unknown }).name === "string" && "table" in chunk);
}

function readColumnValue(ctx: RowContext, col: { name: string; table?: unknown }): unknown {
  const tableName = getTableName(col.table);
  if (tableName && tableName in ctx.tables) {
    const tableRow = ctx.tables[tableName];
    return tableRow ? tableRow[col.name] : null;
  }
  return ctx.primary[col.name];
}

function toComparable(val: unknown): number | string | null {
  if (val === null || val === undefined) return null;
  if (val instanceof Date) return val.getTime();
  if (typeof val === "boolean") return val ? 1 : 0;
  if (typeof val === "number") return val;
  return String(val);
}

function valuesEqual(a: unknown, b: unknown): boolean {
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  if (typeof a === "boolean") return a === Boolean(b);
  if (typeof b === "boolean") return Boolean(a) === b;
  return a === b;
}

function likeMatch(value: unknown, pattern: unknown): boolean {
  if (value === null || value === undefined || typeof pattern !== "string") return false;
  const text = String(value).toLowerCase();
  const escaped = pattern.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regexStr = "^" + escaped.replace(/%/g, ".*").replace(/_/g, ".") + "$";
  return new RegExp(regexStr, "s").test(text);
}

function evalCondition(rowOrCtx: Record<string, unknown> | RowContext, cond: unknown): boolean {
  if (!cond || typeof cond !== "object") return true;
  const ctx: RowContext = "primary" in rowOrCtx && "tables" in rowOrCtx
    ? (rowOrCtx as RowContext)
    : { primary: rowOrCtx as Record<string, unknown>, tables: {} };
  const chunks = (cond as { queryChunks?: unknown[] }).queryChunks;
  if (!Array.isArray(chunks) || chunks.length === 0) return true;

  // Check if chunks contain top-level " and " / " or " combinators
  let combinator: "and" | "or" | null = null;
  const segments: unknown[][] = [[]];
  for (const chunk of chunks) {
    if (isStringChunk(chunk)) {
      const raw = chunk.value.join("");
      const trimmed = raw.trim().toLowerCase();
      if (trimmed === "(" || trimmed === ")") continue;
      if (trimmed === "and" || trimmed === "or") {
        combinator = trimmed;
        segments.push([]);
        continue;
      }
    }
    segments[segments.length - 1].push(chunk);
  }

  if (combinator) {
    const nonEmpty = segments.filter(seg => seg.length > 0);
    if (!nonEmpty.length) return true;
    const evalSegment = (seg: unknown[]) =>
      seg.length === 1 && seg[0] && typeof seg[0] === "object" && "queryChunks" in seg[0]
        ? evalCondition(ctx, seg[0])
        : evalCondition(ctx, { queryChunks: seg });
    return combinator === "or" ? nonEmpty.some(evalSegment) : nonEmpty.every(evalSegment);
  }

  // Leaf expression
  const flat: unknown[] = [];
  for (const chunk of chunks) {
    if (isStringChunk(chunk)) {
      const text = chunk.value.join("");
      if (text === "(" || text === ")") continue;
    }
    flat.push(chunk);
  }

  if (flat.length === 1 && flat[0] && typeof flat[0] === "object" && "queryChunks" in flat[0]) {
    return evalCondition(ctx, flat[0]);
  }

  for (let i = 0; i < flat.length; i++) {
    const chunk = flat[i];
    if (isColumnChunk(chunk)) {
      const nextChunk = flat[i + 1];
      const op = isStringChunk(nextChunk) ? nextChunk.value.join("").trim().toLowerCase() : "";
      const leftVal = readColumnValue(ctx, chunk);

      if (op === "is not null") return leftVal !== null && leftVal !== undefined;
      if (op === "is null") return leftVal === null || leftVal === undefined;

      const rightChunk = flat[i + 2];
      const rightVal = isColumnChunk(rightChunk)
        ? readColumnValue(ctx, rightChunk)
        : rightChunk && typeof rightChunk === "object" && "value" in (rightChunk as Record<string, unknown>)
          ? (rightChunk as { value: unknown }).value
          : rightChunk;

      if (op === "=") return valuesEqual(leftVal, rightVal);
      if (op === "!=" || op === "<>") return !valuesEqual(leftVal, rightVal);
      if (op === "like") return likeMatch(leftVal, rightVal);
      if (op === "<=" || op === ">=" || op === "<" || op === ">") {
        const l = toComparable(leftVal);
        const r = toComparable(rightVal);
        if (l === null || r === null) return false;
        if (op === "<=") return l <= r;
        if (op === ">=") return l >= r;
        if (op === "<") return l < r;
        return l > r;
      }
    }
    if (chunk && typeof chunk === "object" && "queryChunks" in chunk) {
      if (!evalCondition(ctx, chunk)) return false;
    }
  }
  return true;
}

function getCountFieldName(fields: unknown): string | undefined {
  if (!fields || typeof fields !== "object") return undefined;
  for (const [key, expr] of Object.entries(fields as Record<string, unknown>)) {
    if (!expr || typeof expr !== "object") continue;
    const chunks = (expr as { queryChunks?: unknown[] }).queryChunks;
    const hasCountChunk = Array.isArray(chunks) && chunks.some(
      ch => isStringChunk(ch) && ch.value.join("").toLowerCase().includes("count("),
    );
    if (hasCountChunk || "mapWith" in expr) return key;
  }
  return undefined;
}

function extractOrderSpecs(orderArgs: unknown[]): Array<{ col: string; table: string; dir: "asc" | "desc" }> {
  const specs: Array<{ col: string; table: string; dir: "asc" | "desc" }> = [];
  for (const arg of orderArgs) {
    if (!arg || typeof arg !== "object") continue;
    const chunks = (arg as { queryChunks?: unknown[] }).queryChunks;
    if (Array.isArray(chunks)) {
      let col = "";
      let table = "";
      let dir: "asc" | "desc" = "asc";
      for (const ch of chunks) {
        if (isColumnChunk(ch)) {
          col = ch.name;
          table = getTableName(ch.table);
        } else if (isStringChunk(ch)) {
          const text = ch.value.join("").toLowerCase();
          if (text.includes("desc")) dir = "desc";
        }
      }
      if (col) specs.push({ col, table, dir });
    } else if (isColumnChunk(arg)) {
      specs.push({ col: arg.name, table: getTableName(arg.table), dir: "asc" });
    }
  }
  return specs;
}

function getCollection(targetTable: string): Array<Record<string, unknown>> {
  if (targetTable === "scholars") return inMemoryStore.scholars as unknown as Array<Record<string, unknown>>;
  if (targetTable === "dailyPosts") return inMemoryStore.dailyPosts;
  if (targetTable === "dailyPostCategories") return inMemoryStore.dailyPostCategories;
  if (targetTable === "whatsappChannelImportSettings") return [inMemoryStore.whatsappSettings];
  if (targetTable === "dailyPostImports") return inMemoryStore.dailyPostImports;
  if (targetTable === "questionSubmissions") return inMemoryStore.questionSubmissions;
  return [];
}

function applySetValues(row: Record<string, unknown>, valuesToSet: Record<string, unknown>) {
  const resolved: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(valuesToSet)) {
    if (val && typeof val === "object" && "queryChunks" in val && !(val instanceof Date)) {
      const chunks = (val as { queryChunks?: unknown[] }).queryChunks || [];
      const sqlText = chunks.filter(isStringChunk).map(c => c.value.join("")).join("").toLowerCase();
      if (sqlText.includes("coalesce(")) {
        const cols = chunks.filter(isColumnChunk);
        let picked: unknown = null;
        for (const col of cols) {
          if (row[col.name] !== null && row[col.name] !== undefined) {
            picked = row[col.name];
            break;
          }
        }
        resolved[key] = picked;
      }
    } else if (val !== undefined) {
      resolved[key] = val;
    }
  }
  Object.assign(row, resolved, { updatedAt: new Date() });
}

function findUniqueConflict(
  targetTable: string,
  values: Record<string, unknown>,
  excludeId?: unknown,
): Record<string, unknown> | undefined {
  const rows = getCollection(targetTable);
  return rows.find((row) => {
    if (excludeId !== undefined && row.id === excludeId) return false;
    if (targetTable === "scholars" || targetTable === "dailyPostCategories") {
      return Boolean(values.slug && row.slug === values.slug);
    }
    if (targetTable === "dailyPosts") {
      if (values.slug && row.slug === values.slug) return true;
      if (values.source && values.sourcePostId && row.source === values.source && row.sourcePostId === values.sourcePostId) {
        return true;
      }
    }
    if (targetTable === "questionSubmissions") {
      return Boolean(values.referenceCode && row.referenceCode === values.referenceCode);
    }
    return false;
  });
}

function createMockDb(): unknown {
  return {
    select(fields?: unknown) {
      let targetTable = "";
      const joins: Array<{ table: string; condition: unknown }> = [];
      let condition: unknown = undefined;
      let orderArgs: unknown[] = [];
      let limitCount: number | undefined = undefined;
      let offsetCount = 0;
      const countFieldName = getCountFieldName(fields);

      const builder = {
        from(table: unknown) {
          targetTable = getTableName(table);
          return builder;
        },
        leftJoin(table: unknown, cond: unknown) {
          joins.push({ table: getTableName(table), condition: cond });
          return builder;
        },
        where(cond: unknown) {
          condition = cond;
          return builder;
        },
        orderBy(...args: unknown[]) {
          orderArgs = args;
          return builder;
        },
        limit(countNum: number) {
          limitCount = countNum;
          return builder;
        },
        offset(offsetNum: number) {
          offsetCount = offsetNum;
          return builder;
        },
        then(onfulfilled: (value: unknown) => unknown, onrejected?: (reason: unknown) => unknown) {
          try {
            const collection = getCollection(targetTable);
            let contexts: RowContext[] = collection.map((primary) => {
              const tables: Record<string, Record<string, unknown> | null> = { [targetTable]: primary };
              for (const join of joins) {
                const joinCollection = getCollection(join.table);
                const matched = joinCollection.find((candidate) =>
                  evalCondition({ primary, tables: { ...tables, [join.table]: candidate } }, join.condition),
                );
                tables[join.table] = matched ?? null;
              }
              return { primary, tables };
            });

            if (condition) {
              contexts = contexts.filter(ctx => evalCondition(ctx, condition));
            }

            if (countFieldName) {
              return Promise.resolve([{ [countFieldName]: contexts.length }]).then(onfulfilled, onrejected);
            }

            const sortSpecs = extractOrderSpecs(orderArgs);
            if (sortSpecs.length) {
              contexts.sort((a, b) => {
                for (const spec of sortSpecs) {
                  const rowA = spec.table && spec.table in a.tables ? a.tables[spec.table] : a.primary;
                  const rowB = spec.table && spec.table in b.tables ? b.tables[spec.table] : b.primary;
                  const valA = toComparable(rowA?.[spec.col]);
                  const valB = toComparable(rowB?.[spec.col]);
                  if (valA === valB) continue;
                  if (valA === null) return 1;
                  if (valB === null) return -1;
                  const cmp = valA < valB ? -1 : 1;
                  return spec.dir === "desc" ? -cmp : cmp;
                }
                return 0;
              });
            }

            if (offsetCount > 0) {
              contexts = contexts.slice(offsetCount);
            }
            if (limitCount !== undefined) {
              contexts = contexts.slice(0, limitCount);
            }

            const rows = contexts.map((ctx) => {
              if (fields && typeof fields === "object") {
                const projected: Record<string, unknown> = {};
                for (const [alias, colExpr] of Object.entries(fields as Record<string, unknown>)) {
                  if (isColumnChunk(colExpr)) {
                    projected[alias] = readColumnValue(ctx, colExpr) ?? null;
                  }
                }
                return projected;
              }
              return { ...ctx.primary };
            });

            return Promise.resolve(rows).then(onfulfilled, onrejected);
          } catch (e) {
            if (onrejected) return Promise.reject(e).catch(onrejected);
            throw e;
          }
        },
      };

      return builder;
    },

    insert(table: unknown) {
      const targetTable = getTableName(table);
      let valuesToInsert: Record<string, unknown> = {};
      let duplicateUpdateSet: Record<string, unknown> | undefined = undefined;

      const executeInsert = () => {
        const conflict = findUniqueConflict(targetTable, valuesToInsert);
        if (conflict) {
          if (duplicateUpdateSet) {
            applySetValues(conflict, duplicateUpdateSet);
            return Promise.resolve([{ id: conflict.id as number }]);
          }
          return Promise.reject(new Error(`Duplicate entry for ${targetTable}`));
        }

        let id = 1;
        const now = new Date();
        if (targetTable === "scholars") {
          id = inMemoryStore.nextScholarId++;
          const record: InMemScholar = {
            id,
            slug: String(valuesToInsert.slug || `scholar-${id}`),
            nameEn: String(valuesToInsert.nameEn || ""),
            nameUr: String(valuesToInsert.nameUr || ""),
            titleEn: (valuesToInsert.titleEn as string) || null,
            titleUr: (valuesToInsert.titleUr as string) || null,
            organizationEn: (valuesToInsert.organizationEn as string) || null,
            organizationUr: (valuesToInsert.organizationUr as string) || null,
            shortIntroductionEn: (valuesToInsert.shortIntroductionEn as string) || null,
            shortIntroductionUr: (valuesToInsert.shortIntroductionUr as string) || null,
            introductionEn: (valuesToInsert.introductionEn as string) || null,
            introductionUr: (valuesToInsert.introductionUr as string) || null,
            educationalBackgroundEn: (valuesToInsert.educationalBackgroundEn as string) || null,
            educationalBackgroundUr: (valuesToInsert.educationalBackgroundUr as string) || null,
            islamicQualifications: (valuesToInsert.islamicQualifications as InMemScholar["islamicQualifications"]) || null,
            areasOfExpertise: (valuesToInsert.areasOfExpertise as InMemScholar["areasOfExpertise"]) || null,
            responsibilities: (valuesToInsert.responsibilities as InMemScholar["responsibilities"]) || null,
            services: (valuesToInsert.services as InMemScholar["services"]) || null,
            additionalInformationEn: (valuesToInsert.additionalInformationEn as string) || null,
            additionalInformationUr: (valuesToInsert.additionalInformationUr as string) || null,
            contactEmail: (valuesToInsert.contactEmail as string) || null,
            contactPhone: (valuesToInsert.contactPhone as string) || null,
            socialLinks: (valuesToInsert.socialLinks as InMemScholar["socialLinks"]) || null,
            isPublished: Boolean(valuesToInsert.isPublished),
            createdAt: now,
            updatedAt: now,
          };
          inMemoryStore.scholars.push(record);
        } else if (targetTable === "dailyPosts") {
          id = inMemoryStore.nextPostId++;
          inMemoryStore.dailyPosts.push({
            status: "draft",
            source: "manual",
            sourcePostId: null,
            sourceMediaIdentifier: null,
            originalPostUrl: null,
            sourceCaption: null,
            sourcePublishedAt: null,
            importedAt: null,
            categoryId: null,
            authorName: null,
            titleEn: null,
            titleUr: null,
            titleAr: null,
            excerptEn: null,
            excerptUr: null,
            excerptAr: null,
            contentEn: null,
            contentUr: null,
            contentAr: null,
            featuredImageStorageKey: null,
            featuredImageUrl: null,
            featuredImageAltEn: null,
            featuredImageAltUr: null,
            featuredImageAltAr: null,
            attachmentStorageKey: null,
            attachmentUrl: null,
            attachmentName: null,
            attachmentMimeType: null,
            seoDescriptionEn: null,
            seoDescriptionUr: null,
            seoDescriptionAr: null,
            scheduledAt: null,
            publishedAt: null,
            ...valuesToInsert,
            id,
            createdAt: now,
            updatedAt: now,
          });
        } else if (targetTable === "dailyPostCategories") {
          id = inMemoryStore.nextCategoryId++;
          inMemoryStore.dailyPostCategories.push({
            nameUr: null,
            nameAr: null,
            descriptionEn: null,
            descriptionUr: null,
            descriptionAr: null,
            sortOrder: 0,
            isActive: true,
            ...valuesToInsert,
            id,
            createdAt: now,
            updatedAt: now,
          });
        } else if (targetTable === "dailyPostImports") {
          id = inMemoryStore.nextImportId++;
          inMemoryStore.dailyPostImports.push({
            source: "whatsapp_channel",
            dailyPostId: null,
            sourceMediaIdentifier: null,
            originalPostUrl: null,
            sourcePublishedAt: null,
            errorMessage: null,
            ...valuesToInsert,
            id,
            importedAt: now,
          });
        } else if (targetTable === "whatsappChannelImportSettings") {
          Object.assign(inMemoryStore.whatsappSettings, valuesToInsert, { updatedAt: now });
          id = Number(inMemoryStore.whatsappSettings.id || 1);
        } else if (targetTable === "questionSubmissions") {
          id = inMemoryStore.nextQuestionId++;
          inMemoryStore.questionSubmissions.push({
            submittedById: null,
            isAnonymous: false,
            requesterName: null,
            requesterEmail: null,
            requesterPhone: null,
            preferredLanguage: "ur",
            categoryId: null,
            methodologyId: null,
            status: "received",
            sensitivity: "private",
            assignedScholarId: null,
            ...valuesToInsert,
            id,
            submittedAt: now,
            updatedAt: now,
          });
        }

        return Promise.resolve([{ id }]);
      };

      const builder = {
        values(val: Record<string, unknown>) {
          valuesToInsert = { ...val };
          return builder;
        },
        onDuplicateKeyUpdate(config: { set: Record<string, unknown> }) {
          duplicateUpdateSet = config.set;
          return builder;
        },
        $returningId() {
          return executeInsert();
        },
        then(onfulfilled: (value: unknown) => unknown, onrejected?: (reason: unknown) => unknown) {
          return executeInsert().then(onfulfilled, onrejected);
        },
      };

      return builder;
    },

    update(table: unknown) {
      const targetTable = getTableName(table);
      let valuesToSet: Record<string, unknown> = {};

      const builder = {
        set(val: Record<string, unknown>) {
          valuesToSet = { ...val };
          return builder;
        },
        where(condition: unknown) {
          return {
            then(onfulfilled: (value: unknown) => unknown, onrejected?: (reason: unknown) => unknown) {
              try {
                if (targetTable === "whatsappChannelImportSettings") {
                  applySetValues(inMemoryStore.whatsappSettings, valuesToSet);
                  return Promise.resolve([]).then(onfulfilled, onrejected);
                }

                const collection = getCollection(targetTable);
                for (let i = 0; i < collection.length; i++) {
                  if (evalCondition(collection[i], condition)) {
                    const conflict = findUniqueConflict(targetTable, valuesToSet, collection[i].id);
                    if (conflict) {
                      throw new Error(`Duplicate entry for ${targetTable}`);
                    }
                    applySetValues(collection[i], valuesToSet);
                  }
                }
                return Promise.resolve([]).then(onfulfilled, onrejected);
              } catch (e) {
                if (onrejected) return Promise.reject(e).catch(onrejected);
                throw e;
              }
            },
          };
        },
      };

      return builder;
    },

    delete(table: unknown) {
      const targetTable = getTableName(table);
      return {
        where(condition: unknown) {
          return {
            then(onfulfilled: (value: unknown) => unknown, onrejected?: (reason: unknown) => unknown) {
              try {
                if (targetTable === "scholars") {
                  inMemoryStore.scholars = inMemoryStore.scholars.filter(
                    s => !evalCondition(s as unknown as Record<string, unknown>, condition)
                  );
                } else if (targetTable === "dailyPosts") {
                  inMemoryStore.dailyPosts = inMemoryStore.dailyPosts.filter(
                    p => !evalCondition(p, condition)
                  );
                } else if (targetTable === "dailyPostCategories") {
                  inMemoryStore.dailyPostCategories = inMemoryStore.dailyPostCategories.filter(
                    c => !evalCondition(c, condition)
                  );
                }
                return Promise.resolve([]).then(onfulfilled, onrejected);
              } catch (e) {
                if (onrejected) return Promise.reject(e).catch(onrejected);
                throw e;
              }
            },
          };
        },
      };
    },
  };
}

let mockDatabase: ReturnType<typeof createDatabase> | undefined;

export function getDb(): ReturnType<typeof createDatabase> {
  const databaseUrl = process.env.DATABASE_URL;
  if (databaseUrl) {
    try {
      if (!database) {
        database = createDatabase(databaseUrl);
      }
      return database;
    } catch {
      console.warn("[AI Studio] Database connection failed — using in-memory mock");
    }
  }

  if (!mockDatabase) {
    mockDatabase = createMockDb() as ReturnType<typeof createDatabase>;
  }
  return mockDatabase;
}
