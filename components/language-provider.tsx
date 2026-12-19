"use client";

import * as React from "react";

import { translate, type Lang, type TKey } from "@/lib/i18n";

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggle: () => void;
  t: (key: TKey) => string;
}

const LanguageContext = React.createContext<LanguageContextValue | null>(null);

export function LanguageProvider({
  initialLang,
  children,
}: {
  initialLang: Lang;
  children: React.ReactNode;
}) {
  const [lang, setLangState] = React.useState<Lang>(initialLang);

  // Keep <html lang/dir> and the cookie in sync with the chosen language.
  const apply = React.useCallback((next: Lang) => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = next;
      document.documentElement.dir = next === "ur" ? "rtl" : "ltr";
      document.cookie = `lang=${next}; path=/; max-age=31536000; samesite=lax`;
    }
  }, []);

  React.useEffect(() => {
    apply(initialLang);
  }, [apply, initialLang]);

  const setLang = React.useCallback(
    (next: Lang) => {
      setLangState(next);
      apply(next);
    },
    [apply]
  );

  const toggle = React.useCallback(() => {
    setLang(lang === "ur" ? "en" : "ur");
  }, [lang, setLang]);

  const value = React.useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang,
      toggle,
      t: (key: TKey) => translate(lang, key),
    }),
    [lang, setLang, toggle]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = React.useContext(LanguageContext);
  if (!ctx) {
    // Safe default so a component never crashes outside the provider.
    return {
      lang: "en" as Lang,
      setLang: () => {},
      toggle: () => {},
      t: (key: TKey) => translate("en", key),
    };
  }
  return ctx;
}
