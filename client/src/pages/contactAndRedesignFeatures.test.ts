import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FATAWA } from "@/data/fatawa";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

describe("redesign features, Google Maps Platform wiring, and Fatwa reader", () => {
  it("registers the dedicated /contact route and Google Maps Platform APIProvider + quota banner", () => {
    const app = read("../App.tsx");
    const map = read("../components/CampusLocationMap.tsx");
    const main = read("../main.tsx");

    expect(app).toContain('const Contact = lazy(() => import("./pages/Contact"));');
    expect(app).toContain('path={"/contact"}');
    expect(app).toContain("APIProvider");
    expect(app).toContain("GmpQuotaBanner");
    expect(app).toContain("gmp-quota-exceeded");

    expect(map).toContain('internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}');
    expect(map).toContain("Place.searchByText");
    expect(map).toContain("AdvancedMarker");
    expect(map).toContain("InfoWindow");
    expect(map).toContain("24.909531");
    expect(map).toContain("67.197787");
    expect(map).toContain("W55X+R47 Surti Housing Society, Karachi, Pakistan");
    expect(map).toContain("https://www.google.com/maps/dir/?api=1&destination=24.909531,67.197787");
    expect(map).toContain('loading="lazy"');
    expect(map).not.toContain("gmp_git_agentskills_v1");

    expect(main).toContain(".gm_authFailure =");
    expect(main).toContain("gmp-quota-exceeded");
  });

  it("renders scannable Donation QR, 3D Hero scene, and interactive map on the homepage without placeholder copy", () => {
    const home = read("./Home.tsx");

    expect(home).toContain("GeometricStarScene");
    expect(home).toContain("QRCodeSVG");
    expect(home).toContain("PK56MEZN0001830100450333");
    expect(home).toContain("CampusLocationMap");
    expect(home).not.toContain("Reserved for future use");
    expect(home).not.toContain("A location map will be added here");
  });

  it("preserves all 204 curated PDF Fatawa and adds inline PDF reading tools", () => {
    const archive = read("./Fatawa.tsx");
    const detail = read("./FatwaDetail.tsx");

    expect(FATAWA.length).toBe(204);
    expect(archive).toContain("divisionSummary");
    expect(archive).toContain("previewFatwa");
    expect(archive).toContain("sortOrder");
    expect(archive).toContain("visibleItems");
    expect(archive).toContain("<iframe");
    expect(detail).toContain("showPdfReader");
    expect(detail).toContain("<iframe");
  });

  it("enforces bilingual consistency, skip-to-content accessibility, stepper consent, and SEO assets", () => {
    const home = read("./Home.tsx");
    const shell = read("../components/SiteShell.tsx");
    const stepper = read("../components/AskMuftiStepper.tsx");
    const html = read("../../index.html");
    const robots = read("../../public/robots.txt");
    const sitemap = read("../../public/sitemap.xml");

    expect(home).toContain("{urdu ? service.ur : service.en}");
    expect(home).toContain("AnimatedNumber");
    expect(shell).toContain('href="#main-content"');
    expect(shell).toContain('id="main-content"');
    expect(shell).toContain("institutionalDate.hijri[language]");
    expect(stepper).toContain("consentAgreed");
    expect(stepper).toContain("attachmentNames");
    expect(html).toContain("EducationalOrganization");
    expect(html).toContain('name="twitter:card"');
    expect(robots).toContain("Sitemap:");
    expect(sitemap).toContain("/fatawa</loc>");
  });
});
