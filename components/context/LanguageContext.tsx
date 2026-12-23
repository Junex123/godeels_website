"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Language, TranslationKey, translations } from "@/lib/i18n/translations";
import { translateUiAttribute, translateUiText } from "@/lib/i18n/ui-copy";

type LanguageContextType = {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
};

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined
);

const STORAGE_KEY = "home-in-language";

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const hasLoaded = useRef(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "en" || stored === "fr") {
      // One-time hydration from localStorage on mount — client-only data that
      // can't be read during SSR, so a lazy useState initializer would cause
      // a hydration mismatch. This intentionally costs one extra render.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLanguageState(stored);
    }
    hasLoaded.current = true;
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    if (hasLoaded.current) {
      localStorage.setItem(STORAGE_KEY, lang);
    }
  }, []);

  const t = useMemo(() => {
    return (key: TranslationKey, vars?: Record<string, string | number>) => {
      let text: string = translations[language][key] ?? translations.en[key] ?? key;

      if (vars) {
        for (const [varKey, value] of Object.entries(vars)) {
          text = text.replace(`{${varKey}}`, String(value));
        }
      }

      return text;
    };
  }, [language]);

  const value = useMemo(
    () => ({ language, setLanguage, t }),
    [language, setLanguage, t]
  );

  return (
    <LanguageContext.Provider value={value}>
      <>{children}<LocalizedDom /></>
    </LanguageContext.Provider>
  );
}


/**
 * Localizes rendered DOM copy across every route, including text produced
 * inside page components, tabs, dialogs and shared widgets.
 */
function LocalizedDom() {
  const { language } = useLanguage();

  useEffect(() => {

    const localizeNode = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE && node.nodeValue) {
        const parent = node.parentElement;
        if (parent && !["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA"].includes(parent.tagName)) {
          const translated = translateUiText(node.nodeValue, language);
          if (translated !== node.nodeValue) node.nodeValue = translated;
        }
        return;
      }

      if (node.nodeType !== Node.ELEMENT_NODE) return;
      const element = node as Element;
      for (const attribute of ["placeholder", "title", "aria-label", "alt"]) {
        const value = element.getAttribute(attribute);
        if (value) {
          const translated = translateUiAttribute(value, language);
          if (typeof translated === "string" && translated !== value) {
            element.setAttribute(attribute, translated);
          }
        }
      }
      for (const child of Array.from(node.childNodes)) localizeNode(child);
    };

    localizeNode(document.body);

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "characterData") {
          localizeNode(mutation.target);
        } else if (mutation.type === "attributes" && mutation.attributeName) {
          const element = mutation.target as Element;
          const value = element.getAttribute(mutation.attributeName);
          if (value) {
            const translated = translateUiAttribute(value, language);
            if (typeof translated === "string" && translated !== value) {
              element.setAttribute(mutation.attributeName, translated);
            }
          }
        } else {
          mutation.addedNodes.forEach(localizeNode);
        }
      }
    });

    observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["placeholder", "title", "aria-label", "alt"],
    });

    return () => observer.disconnect();
  }, [language]);

  return null;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
