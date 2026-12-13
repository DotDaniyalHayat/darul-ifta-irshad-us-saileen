import http from "node:http";
import express from "express";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createScholarApi } from "./app";
import { createDailyPost, listPublicDailyPostCategories, listPublicDailyPosts } from "./dailyPosts";
import { createScholar, getPublishedScholar, listPublishedScholars } from "./scholars";

function startTestServer(handler: express.RequestHandler) {
  return new Promise<{ baseUrl: string; close: () => Promise<void> }>((resolve, reject) => {
    const server = http.createServer(handler);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      if (!address || typeof address === "string") {
        reject(new Error("Could not resolve test server address."));
        return;
      }
      resolve({
        baseUrl: `http://127.0.0.1:${address.port}`,
        close: () => new Promise<void>((res) => server.close(() => res())),
      });
    });
  });
}

describe("API routing and in-memory DB fallback", () => {
  const originalDbUrl = process.env.DATABASE_URL;
  const originalAdminKey = process.env.SCHOLAR_ADMIN_ACCESS_KEY;

  let localServer: { baseUrl: string; close: () => Promise<void> };
  let serverlessServer: { baseUrl: string; close: () => Promise<void> };

  beforeAll(async () => {
    delete process.env.DATABASE_URL;
    process.env.SCHOLAR_ADMIN_ACCESS_KEY = "test-admin-key-1234";

    const localApp = express();
    localApp.use(createScholarApi({ serverless: false }));
    localApp.get("*", (_req, res) => {
      res.status(200).type("text/html").send("<html><body>SPA Shell</body></html>");
    });

    localServer = await startTestServer(localApp);
    serverlessServer = await startTestServer(createScholarApi({ serverless: true }));
  });

  afterAll(async () => {
    await Promise.all([localServer.close(), serverlessServer.close()]);
    if (originalDbUrl !== undefined) process.env.DATABASE_URL = originalDbUrl;
    if (originalAdminKey !== undefined) {
      process.env.SCHOLAR_ADMIN_ACCESS_KEY = originalAdminKey;
    } else {
      delete process.env.SCHOLAR_ADMIN_ACCESS_KEY;
    }
  });

  it("lets non-API routes fall through to the frontend handler while serving /api endpoints locally", async () => {
    const homeRes = await fetch(`${localServer.baseUrl}/`);
    expect(homeRes.status).toBe(200);
    expect(await homeRes.text()).toContain("SPA Shell");

    const archiveRes = await fetch(`${localServer.baseUrl}/fatawa?q=zakat`);
    expect(archiveRes.status).toBe(200);
    expect(await archiveRes.text()).toContain("SPA Shell");

    const apiIndexRes = await fetch(`${localServer.baseUrl}/api`);
    expect(apiIndexRes.status).toBe(200);
    expect(await apiIndexRes.json()).toMatchObject({ status: "ok" });

    const apiHealthRes = await fetch(`${localServer.baseUrl}/api/health`);
    expect(apiHealthRes.status).toBe(200);
    expect(await apiHealthRes.json()).toMatchObject({ status: "ok" });

    const missingApiRes = await fetch(`${localServer.baseUrl}/api/does-not-exist`);
    expect(missingApiRes.status).toBe(404);
    expect(await missingApiRes.json()).toEqual({ error: "API endpoint not found." });
  });

  it("works in serverless mode for /api/index, /api/health, and unknown API routes", async () => {
    const indexRes = await fetch(`${serverlessServer.baseUrl}/api/index`);
    expect(indexRes.status).toBe(200);
    expect(await indexRes.json()).toMatchObject({ status: "ok" });

    const healthRes = await fetch(`${serverlessServer.baseUrl}/api/health`);
    expect(healthRes.status).toBe(200);
    expect(await healthRes.json()).toMatchObject({ status: "ok" });

    const missingRes = await fetch(`${serverlessServer.baseUrl}/api/unknown-endpoint`);
    expect(missingRes.status).toBe(404);
    expect(await missingRes.json()).toEqual({ error: "API endpoint not found." });
  });

  it("returns default daily post categories and handles posts CRUD, filtering, and duplicate conflicts in mock DB mode", async () => {
    const catRes = await fetch(`${localServer.baseUrl}/api/daily-posts/categories`);
    expect(catRes.status).toBe(200);
    const categories = (await catRes.json()) as Array<{ id: number; slug: string }>;
    expect(categories.length).toBeGreaterThanOrEqual(7);
    expect(categories.some((c) => c.slug === "islamic-reminder")).toBe(true);

    const directCategories = await listPublicDailyPostCategories();
    const fatwaCategory = directCategories.find((c) => c.slug === "fatwa");
    expect(fatwaCategory).toBeTruthy();

    const created = await createDailyPost({
      slug: "mock-test-reminder-1",
      status: "published",
      categoryId: fatwaCategory!.id,
      titleEn: "Ramadan Preparation",
      contentEn: "Prepare hearts and charity before Ramadan.",
    });
    expect(created?.id).toBeGreaterThan(0);

    const listResult = await listPublicDailyPosts({
      query: "Ramadan",
      category: "fatwa",
      sort: "newest",
    });
    expect(listResult.total).toBe(1);
    expect(listResult.items[0]).toMatchObject({
      slug: "mock-test-reminder-1",
      titleEn: "Ramadan Preparation",
    });

    await expect(
      createDailyPost({
        slug: "mock-test-reminder-1",
        status: "published",
        titleEn: "Duplicate",
        contentEn: "Duplicate content",
      })
    ).rejects.toThrow();

    const conflictRes = await fetch(`${localServer.baseUrl}/api/admin/daily-posts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-scholar-admin-key": "test-admin-key-1234",
      },
      body: JSON.stringify({
        slug: "mock-test-reminder-1",
        titleEn: "Duplicate",
        contentEn: "Duplicate body",
        status: "published",
      }),
    });
    expect(conflictRes.status).toBe(409);
  });

  it("supports scholar creation, public filtering, and duplicate slug rejection in mock DB mode", async () => {
    const createdScholar = await createScholar({
      slug: "mufti-test-scholar",
      nameEn: "Mufti Test Scholar",
      nameUr: "مفتی ٹیسٹ عالم",
      isPublished: true,
    });
    expect(createdScholar?.id).toBeGreaterThan(0);

    const published = await listPublishedScholars();
    expect(published.some((s) => s.slug === "mufti-test-scholar")).toBe(true);

    const profile = await getPublishedScholar("mufti-test-scholar");
    expect(profile?.nameEn).toBe("Mufti Test Scholar");

    await expect(
      createScholar({
        slug: "mufti-test-scholar",
        nameEn: "Duplicate Scholar",
        nameUr: "ڈپلیکیٹ",
        isPublished: true,
      })
    ).rejects.toThrow();
  });

  it("registers inquiries via POST /api/questions and returns non-PII tracking status via GET /api/questions/status", async () => {
    const invalidRes = await fetch(`${localServer.baseUrl}/api/questions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subject: "Short",
        questionBody: "Too short",
        isAnonymous: true,
      }),
    });
    expect(invalidRes.status).toBe(400);

    const submitRes = await fetch(`${localServer.baseUrl}/api/questions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: "Worship",
        subject: "Zakat calculation on savings",
        questionBody: "How is Zakat calculated on savings held across multiple bank accounts over one lunar year?",
        isAnonymous: false,
        requesterName: "Tariq Mahmood",
        requesterEmail: "tariq@example.com",
        preferredLanguage: "en",
      }),
    });
    expect(submitRes.status).toBe(201);
    const receipt = (await submitRes.json()) as { referenceCode: string; status: string };
    expect(receipt.referenceCode).toMatch(/^DI-\d{4}-[A-F0-9]{6}$/);
    expect(receipt.status).toBe("received");

    const statusRes = await fetch(
      `${localServer.baseUrl}/api/questions/status?code=${encodeURIComponent(receipt.referenceCode)}`
    );
    expect(statusRes.status).toBe(200);
    const statusJson = (await statusRes.json()) as Record<string, unknown>;
    expect(statusJson.referenceCode).toBe(receipt.referenceCode);
    expect(statusJson.status).toBe("received");
    expect(statusJson).not.toHaveProperty("requesterEmail");
    expect(statusJson).not.toHaveProperty("requesterName");
    expect(statusJson).not.toHaveProperty("trackingSecretHash");

    const missingCodeRes = await fetch(`${localServer.baseUrl}/api/questions/status?code=DI-2026-000000`);
    expect(missingCodeRes.status).toBe(404);
  });
});
