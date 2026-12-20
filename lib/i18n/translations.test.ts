import { describe, expect, it } from "vitest";
import { translations } from "./translations";

describe("translations", () => {
  const enKeys = Object.keys(translations.en).sort();
  const frKeys = Object.keys(translations.fr).sort();

  it("has an identical key set in English and French", () => {
    expect(frKeys).toEqual(enKeys);
  });

  it("has no empty translation strings", () => {
    for (const lang of ["en", "fr"] as const) {
      for (const [key, value] of Object.entries(translations[lang])) {
        expect(value.trim(), `${lang}.${key} should not be empty`).not.toBe("");
      }
    }
  });

  it("preserves the same {placeholder} variables between languages", () => {
    const placeholderPattern = /\{(\w+)\}/g;

    for (const key of enKeys) {
      const enPlaceholders = [
        ...translations.en[key as keyof typeof translations.en].matchAll(
          placeholderPattern
        ),
      ].map((m) => m[1]);
      const frPlaceholders = [
        ...translations.fr[key as keyof typeof translations.fr].matchAll(
          placeholderPattern
        ),
      ].map((m) => m[1]);

      expect(
        frPlaceholders.sort(),
        `placeholders for "${key}" should match between en and fr`
      ).toEqual(enPlaceholders.sort());
    }
  });
});
