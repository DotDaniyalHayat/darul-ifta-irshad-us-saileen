import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const styles = readFileSync(new URL("../index.css", import.meta.url), "utf8");
const siteShell = readFileSync(new URL("./SiteShell.tsx", import.meta.url), "utf8");

describe("accessible institutional letterhead with real Urdu calligraphy and transparent crest", () => {
  it("uses the transparent logo asset, approved English text, and real Urdu Nastaliq heading text", () => {
    expect(siteShell).toContain("function InstitutionalLetterhead()");
    expect(siteShell).toContain('className="letterhead-grid"');
    expect(siteShell).toContain('className="letterhead-logo-link"');
    expect(siteShell).toContain('/logo-transparent.png');
    expect(siteShell).toContain('Darul Ifta <span>Irshad-us-Saileen</span>');
    expect(siteShell).toContain('<h2 lang="ur" dir="rtl" className="letterhead-urdu-name');
    expect(siteShell).toContain('دار الافتاء ارشاد السائلین کراچی');
    expect(siteShell).toContain('Al-Mujeeb Garden A-31, Model Colony, Karachi');
    expect(siteShell).toContain('المجیب گارڈن اے-31 ماڈل کالونی کراچی');
    expect(siteShell).toContain("<InstitutionalLetterhead />");
    expect(siteShell).not.toContain("masthead-urdu-calligraphy-reference");
  });

  it("keeps desktop 3-column layout, mobile stacking, enlarged logo, and unclipped Nastaliq typography", () => {
    expect(styles).toContain("grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);");
    expect(styles).toContain(".letterhead-english-name");
    expect(styles).toContain(".letterhead-urdu-name");
    expect(styles).toContain(".letterhead-logo-frame");
    expect(styles).toContain(".letterhead-baseline");
    expect(styles).toContain(".institutional-letterhead");
    expect(styles).toMatch(/\.letterhead-urdu-name \{[^}]*overflow:\s*visible;[^}]*Noto Nastaliq Urdu[^}]*line-height:\s*2\.15;/s);
    expect(styles).toMatch(/\.letterhead-address-ur \{[^}]*Noto Nastaliq Urdu[^}]*line-height:\s*1\.9;/s);
    expect(siteShell).toContain("h-24 md:h-28 lg:h-32");
  });

  it("retains the previously approved English heading font without changing the selectable text structure", () => {
    expect(styles).toMatch(/\.letterhead-english-name \{[^}]*font-family: "Cormorant Garamond", Georgia, serif;/);
  });

  it("retains an accessible home link on the independent logo asset", () => {
    expect(siteShell).toContain('aria-label="Darul Ifta Irshad-us-Saileen home"');
    expect(siteShell).toContain('alt="Darul Ifta Irshad-us-Saileen official logo"');
    expect(siteShell).toContain('lang="ur" dir="rtl"');
  });
});
