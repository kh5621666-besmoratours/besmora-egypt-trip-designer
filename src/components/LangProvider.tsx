import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { DICTS, LANG_IDS, type Dict, type Lang } from "@/lib/i18n";

interface LangCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Dict;
}

const Ctx = createContext<LangCtx>({ lang: "en", setLang: () => {}, t: DICTS.en });
const KEY = "besmora-lang";

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  // The saved choice is read after mount: the server cannot see it.
  useEffect(() => {
    const saved = window.localStorage.getItem(KEY);
    const found = LANG_IDS.find((l) => l === saved);
    if (found) setLangState(found);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const value = useMemo<LangCtx>(
    () => ({
      lang,
      t: DICTS[lang],
      setLang: (l) => {
        setLangState(l);
        window.localStorage.setItem(KEY, l);
      },
    }),
    [lang],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLang(): LangCtx {
  return useContext(Ctx);
}
