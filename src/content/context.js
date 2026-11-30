import { createContext } from "react";
import { getContent } from "./index.js";

// One stable value per language, so consumers never re-render for a new but equal object.
const VALUES = {
  en: { lang: "en", ...getContent("en") },
  pt: { lang: "pt", ...getContent("pt") },
};

/** The context value for a language key; anything but "pt" gives English. */
export function contentValue(lang) {
  return VALUES[lang] ?? VALUES.en;
}

/** The page language ("en" or "pt") and its copy. Components read it with use(ContentContext). */
export const ContentContext = createContext(VALUES.en);
