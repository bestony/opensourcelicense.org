import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DEFAULT_LOCALE, LOCALES, LOCALE_META, localeFromPathname } from "@/domain/locales";
import { createTranslator, localizedPath } from "@/lib/i18n";
import { realRaw } from "./helpers";

describe("404 page locale", () => {
  it("resolves the locale from the first path segment", () => {
    expect(localeFromPathname("/de/totally-dead-page-xyz")).toBe("de");
    expect(localeFromPathname("/ja/totally-dead-page-xyz")).toBe("ja");
    expect(localeFromPathname("/ar/totally-dead-page-xyz")).toBe("ar");
    expect(localeFromPathname("/th/totally-dead-page-xyz")).toBe("th");
    expect(localeFromPathname("/zh-cn/totally-dead-page-xyz")).toBe("zh-cn");
    expect(localeFromPathname("/404")).toBe(DEFAULT_LOCALE);
    expect(localeFromPathname("/xx/totally-dead-page-xyz")).toBe(DEFAULT_LOCALE);
    expect(localeFromPathname("/")).toBe(DEFAULT_LOCALE);
  });

  it("ships localized notfound strings, and 404.astro uses them for the visitor's locale", () => {
    const raw = realRaw();
    for (const locale of LOCALES) {
      const t = createTranslator(raw.ui, locale);
      expect(t("notfound.title"), locale).toBeTruthy();
      expect(t("notfound.body"), locale).toBeTruthy();
    }
    expect(LOCALE_META.ar.dir).toBe("rtl");
    expect(localizedPath("de", "/licenses")).toBe("/de/licenses");

    const src = readFileSync("src/pages/404.astro", "utf8");
    expect(src).toContain("localeFromPathname");
    expect(src).not.toContain('pageContext("en")');
  });
});
