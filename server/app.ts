import { timingSafeEqual } from "crypto";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createDailyPostStorageKey, inMemoryStorage, storagePut } from "./storage";
import { createDailyPost, createDailyPostCategory, deleteDailyPost, deleteDailyPostCategory, duplicateDailyPost, getAdminDailyPost, getPublicDailyPost, getWhatsappChannelImportSettings, importWhatsappChannelPost, listAdminDailyPostCategories, listAdminDailyPosts, listPublicDailyPostCategories, listPublicDailyPosts, listRelatedPublicDailyPosts, listWhatsappChannelImportHistory, parseDailyPostCategoryInput, parseDailyPostInput, parseWhatsappImportInput, recordWhatsappImportFailure, updateDailyPost, updateDailyPostCategory, updateWhatsappChannelImportSettings } from "./dailyPosts";
import { getInstitutionalDateStatus } from "./institutionalDate";
import { getKarachiPrayerTimesToday } from "./prayerTimes";
import { getPublicQuestionStatus, parseQuestionInput, submitPublicQuestion } from "./questions";
import { createScholar, deleteScholar, getPublishedScholar, getScholarById, listAllScholars, listPublishedScholars, parseScholarInput, updateScholar } from "./scholars";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createScholarApi({ serverless = false }: { serverless?: boolean } = {}) {
  const api = express.Router();
  api.use((req, res, next) => {
    const rawUrl = req.url || "/";
    const queryIndex = rawUrl.indexOf("?");
    let pathname = queryIndex >= 0 ? rawUrl.slice(0, queryIndex) : rawUrl;
    const query = queryIndex >= 0 ? rawUrl.slice(queryIndex) : "";

    if (!serverless && pathname !== "/api" && !pathname.startsWith("/api/")) {
      return next("router");
    }

    res.removeHeader("X-Powered-By");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), geolocation=(), microphone=()");

    if (!pathname.startsWith("/api")) {
      pathname = "/api" + (pathname.startsWith("/") ? pathname : "/" + pathname);
    }

    if (pathname === "/api/index") {
      pathname = "/api";
    }

    if (pathname.length > 4 && pathname.endsWith("/")) {
      pathname = pathname.slice(0, -1);
    }

    req.url = pathname + query;
    return next();
  });
  // 3,000,000 raw bytes produce a base64 JSON body below Vercel Functions' 4.5 MB cap.
  // The parser limit also bounds malformed JSON before any allocation for file storage.
  api.use(express.json({ limit: "4mb" }));

  const apiStatus = (_req: express.Request, res: express.Response) => {
    res.setHeader("Cache-Control", "no-store");
    return res.json({
      status: "ok",
      name: "Darul Ifta Irshad-us-Saileen Karachi API",
      timestamp: new Date().toISOString(),
    });
  };

  api.get("/api", apiStatus);
  api.get("/api/index", apiStatus);
  api.get("/api/health", apiStatus);
  api.get("/api/status", apiStatus);

  api.get("/api/institutional-date", async (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    try {
      return res.json(await getInstitutionalDateStatus());
    } catch {
      return res.json(await getInstitutionalDateStatus({ useOfficialPakistanDecisions: false, fetchSource: async () => { throw new Error("offline"); } }));
    }
  });

  api.get("/api/prayer-times/today", async (req, res) => {
    const forceFresh = req.query.fresh === "1";
    res.setHeader(
      "Cache-Control",
      forceFresh ? "no-store" : "public, max-age=30, s-maxage=60, stale-while-revalidate=300",
    );
    return res.json(await getKarachiPrayerTimesToday({ forceFresh }));
  });

  const hasAdministratorAccess = (req: express.Request) => {
    const configuredKey = process.env.SCHOLAR_ADMIN_ACCESS_KEY;
    const rawHeader = typeof req.get === "function"
      ? req.get("x-scholar-admin-key")
      : req.headers["x-scholar-admin-key"];
    const suppliedKey = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;

    if (!configuredKey || !suppliedKey) return false;
    const expected = Buffer.from(configuredKey);
    const supplied = Buffer.from(suppliedKey);
    return expected.length === supplied.length && timingSafeEqual(expected, supplied);
  };

  const requireAdministrator = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (!hasAdministratorAccess(req)) return res.status(401).json({ error: "Administrator access is required." });
    return next();
  };

  const validFileName = (value: unknown) => typeof value === "string" && value.trim().length > 0 && value.trim().length <= 255 ? value.trim() : undefined;
  const uploadDailyPostFile = async (req: express.Request, res: express.Response) => {
    const body = req.body as { kind?: unknown; fileName?: unknown; mimeType?: unknown; base64?: unknown };
    const kind = body.kind === "image" || body.kind === "attachment" ? body.kind : undefined;
    const fileName = validFileName(body.fileName);
    const mimeType = typeof body.mimeType === "string" ? body.mimeType.toLowerCase() : "";
    const allowedImage = ["image/jpeg", "image/png", "image/webp"];
    const allowedAttachment = ["application/pdf"];
    const isAllowed = kind === "image" ? allowedImage.includes(mimeType) : kind === "attachment" ? allowedAttachment.includes(mimeType) : false;
    if (!kind || !fileName || !isAllowed || typeof body.base64 !== "string" || !/^[a-z0-9+/]+=*$/i.test(body.base64)) return res.status(400).json({ error: "Provide a supported image or PDF file." });
    const bytes = Buffer.from(body.base64, "base64");
    const maximum = 3_000_000;
    if (!bytes.length || bytes.length > maximum) return res.status(400).json({ error: "Images and PDF attachments must be 3 MB or smaller." });
    try {
      const upload = await storagePut(createDailyPostStorageKey(kind === "image" ? "images" : "attachments", fileName), bytes, mimeType);
      return res.status(201).json({ ...upload, fileName, mimeType, byteSize: bytes.length });
    } catch {
      return res.status(503).json({ error: "The selected file could not be uploaded at this time." });
    }
  };

  api.get("/api/scholars", async (_req, res) => {
    try {
      return res.json(await listPublishedScholars());
    } catch {
      return res.status(503).json({ error: "Scholar records are temporarily unavailable." });
    }
  });

  api.get("/api/scholars/:slug", async (req, res) => {
    try {
      const scholar = await getPublishedScholar(req.params.slug);
      return scholar ? res.json(scholar) : res.status(404).json({ error: "Scholar profile not found." });
    } catch {
      return res.status(503).json({ error: "Scholar records are temporarily unavailable." });
    }
  });

  api.get("/api/admin/scholar-session", requireAdministrator, (_req, res) => res.status(204).end());

  api.get("/api/admin/scholars", requireAdministrator, async (_req, res) => {
    try {
      return res.json(await listAllScholars());
    } catch {
      return res.status(503).json({ error: "Scholar records are temporarily unavailable." });
    }
  });

  api.post("/api/admin/scholars", requireAdministrator, async (req, res) => {
    const scholar = parseScholarInput(req.body);
    if (!scholar || !scholar.slug || !scholar.nameEn || !scholar.nameUr) return res.status(400).json({ error: "A slug and bilingual scholar names are required." });
    try {
      return res.status(201).json(await createScholar(scholar as Parameters<typeof createScholar>[0]));
    } catch {
      return res.status(409).json({ error: "A scholar record with this slug already exists." });
    }
  });

  api.patch("/api/admin/scholars/:id", requireAdministrator, async (req, res) => {
    const id = Number(req.params.id);
    const changes = parseScholarInput(req.body, true);
    if (!Number.isInteger(id) || id < 1 || !changes || !Object.keys(changes).length) return res.status(400).json({ error: "Valid scholar changes are required." });
    try {
      const scholar = await updateScholar(id, changes);
      return scholar ? res.json(scholar) : res.status(404).json({ error: "Scholar record not found." });
    } catch {
      return res.status(409).json({ error: "The requested scholar change could not be saved." });
    }
  });

  api.delete("/api/admin/scholars/:id", requireAdministrator, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1 || !await getScholarById(id)) return res.status(404).json({ error: "Scholar record not found." });
    try {
      await deleteScholar(id);
      return res.status(204).end();
    } catch {
      return res.status(503).json({ error: "Scholar records are temporarily unavailable." });
    }
  });

  api.get("/api/daily-posts/categories", async (_req, res) => {
    try { return res.json(await listPublicDailyPostCategories()); }
    catch { return res.status(503).json({ error: "Daily Post categories are temporarily unavailable." }); }
  });

  api.get("/api/daily-posts", async (req, res) => {
    const page = Number(req.query.page);
    const pageSize = Number(req.query.pageSize);
    const sort = req.query.sort === "oldest" ? "oldest" : "newest";
    const query = typeof req.query.q === "string" ? req.query.q : undefined;
    const category = typeof req.query.category === "string" ? req.query.category : undefined;
    try { return res.json(await listPublicDailyPosts({ page, pageSize, query, category, sort })); }
    catch { return res.status(503).json({ error: "Daily Posts are temporarily unavailable." }); }
  });

  api.get("/api/daily-posts/:slug/related", async (req, res) => {
    try {
      const post = await getPublicDailyPost(req.params.slug);
      if (!post) return res.status(404).json({ error: "Daily Post not found." });
      const relatedPost = post as typeof post & { id: number; categoryId: number | null };
      return res.json(await listRelatedPublicDailyPosts({ id: relatedPost.id, categoryId: relatedPost.categoryId }));
    } catch { return res.status(503).json({ error: "Related Daily Posts are temporarily unavailable." }); }
  });

  api.get("/api/daily-posts/:slug", async (req, res) => {
    try {
      const post = await getPublicDailyPost(req.params.slug);
      if (!post) return res.status(404).json({ error: "Daily Post not found." });
      const relatedPost = post as typeof post & { id: number; categoryId: number | null };
      return res.json({ post, related: await listRelatedPublicDailyPosts({ id: relatedPost.id, categoryId: relatedPost.categoryId }) });
    } catch { return res.status(503).json({ error: "Daily Post is temporarily unavailable." }); }
  });

  api.get("/api/admin/daily-posts-session", requireAdministrator, (_req, res) => res.status(204).end());
  api.get("/api/admin/daily-posts/whatsapp-import", requireAdministrator, async (_req, res) => {
    try { return res.json({ settings: await getWhatsappChannelImportSettings(), history: await listWhatsappChannelImportHistory() }); }
    catch { return res.status(503).json({ error: "WhatsApp-origin import settings are temporarily unavailable." }); }
  });
  api.patch("/api/admin/daily-posts/whatsapp-import/settings", requireAdministrator, async (req, res) => {
    const body = req.body as { autoPublish?: unknown; isEnabled?: unknown };
    const input = { autoPublish: typeof body.autoPublish === "boolean" ? body.autoPublish : undefined, isEnabled: typeof body.isEnabled === "boolean" ? body.isEnabled : undefined };
    if (input.autoPublish === undefined && input.isEnabled === undefined) return res.status(400).json({ error: "Choose an import setting to update." });
    try { return res.json(await updateWhatsappChannelImportSettings(input)); }
    catch { return res.status(503).json({ error: "Import settings could not be updated." }); }
  });
  api.post("/api/admin/daily-posts/whatsapp-import/check", requireAdministrator, async (_req, res) => {
    try { return res.json({ mode: "manual_only", settings: await getWhatsappChannelImportSettings(), message: "WhatsApp Channel post reading is not available through the supported API boundary; use the guided import form." }); }
    catch { return res.status(503).json({ error: "Import status could not be checked." }); }
  });
  api.post("/api/admin/daily-posts/whatsapp-import", requireAdministrator, async (req, res) => {
    const input = parseWhatsappImportInput(req.body);
    if (!input) {
      const reference = typeof (req.body as { sourcePostId?: unknown })?.sourcePostId === "string" ? (req.body as { sourcePostId: string }).sourcePostId : "invalid-reference";
      await recordWhatsappImportFailure(reference, "Provide a source reference, language, title, and content; any image must first be uploaded through managed storage.");
      return res.status(400).json({ error: "Provide a source reference, language, title, and content. Use managed storage for optional images." });
    }
    try {
      const result = await importWhatsappChannelPost(input);
      if (result.kind === "disabled") return res.status(409).json({ error: "The WhatsApp-origin import queue is currently switched off." });
      return res.status(result.kind === "imported" ? 201 : 200).json(result);
    } catch {
      await recordWhatsappImportFailure(input.sourcePostId, "The import could not be completed. No partial Daily Post was published.");
      return res.status(503).json({ error: "The import could not be completed. No partial Daily Post was published." });
    }
  });
  api.get("/api/admin/daily-posts", requireAdministrator, async (req, res) => {
    const status = req.query.status === "draft" || req.query.status === "published" || req.query.status === "unpublished" ? req.query.status : undefined;
    const categoryId = Number(req.query.categoryId);
    const sort = req.query.sort === "oldest" ? "oldest" : "newest";
    const query = typeof req.query.q === "string" ? req.query.q : undefined;
    try { return res.json(await listAdminDailyPosts({ status, categoryId: Number.isInteger(categoryId) && categoryId > 0 ? categoryId : undefined, sort, query })); }
    catch { return res.status(503).json({ error: "Daily Post records are temporarily unavailable." }); }
  });
  api.get("/api/admin/daily-posts/:id", requireAdministrator, async (req, res) => {
    const id = Number(req.params.id);
    const post = Number.isInteger(id) && id > 0 ? await getAdminDailyPost(id) : undefined;
    return post ? res.json(post) : res.status(404).json({ error: "Daily Post not found." });
  });
  api.post("/api/admin/daily-posts", requireAdministrator, async (req, res) => {
    const input = parseDailyPostInput(req.body);
    if (!input) return res.status(400).json({ error: "Provide a title and content in at least one language." });
    try { return res.status(201).json(await createDailyPost(input as Parameters<typeof createDailyPost>[0])); }
    catch { return res.status(409).json({ error: "A Daily Post with this URL slug already exists." }); }
  });
  api.patch("/api/admin/daily-posts/:id", requireAdministrator, async (req, res) => {
    const id = Number(req.params.id);
    const input = parseDailyPostInput(req.body, true);
    if (!Number.isInteger(id) || id < 1 || !input) return res.status(400).json({ error: "Valid Daily Post changes are required." });
    try {
      const post = await updateDailyPost(id, input);
      return post ? res.json(post) : res.status(404).json({ error: "Daily Post not found." });
    } catch { return res.status(409).json({ error: "The requested Daily Post change could not be saved." }); }
  });
  api.delete("/api/admin/daily-posts/:id", requireAdministrator, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1 || !await getAdminDailyPost(id)) return res.status(404).json({ error: "Daily Post not found." });
    await deleteDailyPost(id);
    return res.status(204).end();
  });
  api.post("/api/admin/daily-posts/:id/duplicate", requireAdministrator, async (req, res) => {
    const id = Number(req.params.id);
    const post = Number.isInteger(id) && id > 0 ? await duplicateDailyPost(id) : undefined;
    return post ? res.status(201).json(post) : res.status(404).json({ error: "Daily Post not found." });
  });
  api.post("/api/admin/daily-posts/upload", requireAdministrator, uploadDailyPostFile);

  api.get("/api/admin/daily-post-categories", requireAdministrator, async (_req, res) => {
    try { return res.json(await listAdminDailyPostCategories()); }
    catch { return res.status(503).json({ error: "Daily Post categories are temporarily unavailable." }); }
  });
  api.post("/api/admin/daily-post-categories", requireAdministrator, async (req, res) => {
    const input = parseDailyPostCategoryInput(req.body);
    if (!input) return res.status(400).json({ error: "A category URL slug and English name are required." });
    try { return res.status(201).json(await createDailyPostCategory(input as Parameters<typeof createDailyPostCategory>[0])); }
    catch { return res.status(409).json({ error: "A Daily Post category with this URL slug already exists." }); }
  });
  api.patch("/api/admin/daily-post-categories/:id", requireAdministrator, async (req, res) => {
    const id = Number(req.params.id);
    const input = parseDailyPostCategoryInput(req.body, true);
    if (!Number.isInteger(id) || id < 1 || !input) return res.status(400).json({ error: "Valid category changes are required." });
    try {
      const category = await updateDailyPostCategory(id, input);
      return category ? res.json(category) : res.status(404).json({ error: "Daily Post category not found." });
    } catch {
      return res.status(409).json({ error: "The Daily Post category could not be updated." });
    }
  });
  api.delete("/api/admin/daily-post-categories/:id", requireAdministrator, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: "A valid category is required." });
    try {
      await deleteDailyPostCategory(id);
      return res.status(204).end();
    } catch {
      return res.status(503).json({ error: "Daily Post categories are temporarily unavailable." });
    }
  });

  api.post("/api/questions", async (req, res) => {
    const parsed = parseQuestionInput(req.body);
    if ("error" in parsed) {
      return res.status(400).json({ error: parsed.error });
    }
    try {
      const receipt = await submitPublicQuestion(parsed);
      return res.status(201).json(receipt);
    } catch {
      return res.status(503).json({ error: "Your inquiry could not be saved at this time." });
    }
  });

  api.get("/api/questions/status", async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const code = typeof req.query.code === "string" ? req.query.code : "";
    if (!code.trim()) {
      return res.status(400).json({ error: "Provide an inquiry reference code." });
    }
    try {
      const record = await getPublicQuestionStatus(code);
      return record
        ? res.json(record)
        : res.status(404).json({ error: "No inquiry matched that reference code." });
    } catch {
      return res.status(503).json({ error: "Inquiry tracking is temporarily unavailable." });
    }
  });

  api.use((_req, res) => {
    res.status(404).json({ error: "API endpoint not found." });
  });

  if (serverless) {
    const serverlessApp = express();
    serverlessApp.disable("x-powered-by");
    serverlessApp.use(api);
    return serverlessApp;
  }

  return api;
}

export function createApp() {
  const app = express();
  const staticPath = process.env.NODE_ENV === "production"
    ? path.resolve(__dirname, "public")
    : path.resolve(__dirname, "..", "dist", "public");

  app.disable("x-powered-by");
  app.use(createScholarApi());
  app.get("/manus-storage/*", async (req, res) => {
    const key = (req.params as Record<string, string>)[0] || "";
    if (!key) return res.status(400).type("text/plain").send("Missing storage key");
    const forgeBaseUrl = (process.env.BUILT_IN_FORGE_API_URL || "").replace(/\/+$/, "");
    const forgeKey = process.env.BUILT_IN_FORGE_API_KEY;
    if (!forgeBaseUrl || !forgeKey) {
      const inMem = inMemoryStorage.get(key);
      if (inMem) {
        return res.status(200).type(inMem.contentType).send(Buffer.from(inMem.bytes));
      }
      res.setHeader("Cache-Control", "no-store");
      return res.redirect(307, `https://darulifta-bkfbzf6u.manus.space/manus-storage/${key}`);
    }
    try {
      const forgeUrl = new URL("v1/storage/presign/get", `${forgeBaseUrl}/`);
      forgeUrl.searchParams.set("path", key);
      const forgeResp = await fetch(forgeUrl, { headers: { Authorization: `Bearer ${forgeKey}` } });
      if (!forgeResp.ok) return res.status(502).type("text/plain").send("Storage backend error");
      const { url } = (await forgeResp.json()) as { url?: string };
      if (!url) return res.status(502).type("text/plain").send("Empty signed URL");
      res.setHeader("Cache-Control", "no-store");
      return res.redirect(307, url);
    } catch {
      return res.status(502).type("text/plain").send("Storage proxy error");
    }
  });
  app.use(express.static(staticPath));
  app.get("*", (_req, res) => res.sendFile(path.join(staticPath, "index.html")));
  return app;
}
