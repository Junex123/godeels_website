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
import { cloneElement, isValidElement } from "react";
import type { ReactNode } from "react";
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
      <LocalizedTree>{children}</LocalizedTree>
    </LanguageContext.Provider>
  );
}


/**
 * Applies exact-match translations to rendered interface copy throughout the
 * app. This catches labels in pages, tabs, cards, dialogs and shared widgets
 * without translating user-entered property titles or descriptions.
 */
function LocalizedTree({ children }: { children: ReactNode }) {
  const { language } = useLanguage();

  const translateNode = (node: ReactNode): ReactNode => {
    if (typeof node === "string") return translateUiText(node, language);
    if (Array.isArray(node)) return node.map((child) => translateNode(child));
    if (!isValidElement(node)) return node;

    const props = node.props as Record<string, unknown>;
    const nextProps = { ...props };
    for (const key of ["placeholder", "title", "aria-label", "alt"]) {
      if (key in nextProps) {
        nextProps[key] = translateUiAttribute(nextProps[key], language);
      }
    }

    if (props.children !== undefined) {
      return cloneElement(node as React.ReactElement<Record<string, unknown>>, nextProps as Partial<Record<string, unknown>>, translateNode(props.children as ReactNode));
    }
    return cloneElement(node as React.ReactElement<Record<string, unknown>>, nextProps as Partial<Record<string, unknown>>);
  };

  return <>{translateNode(children)}</>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
