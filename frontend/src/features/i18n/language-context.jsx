"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import en from "@/messages/en.json";
import te from "@/messages/te.json";
import hi from "@/messages/hi.json";
import { AUTH_TRANSLATIONS, LANGUAGE_OPTIONS, NAV_TRANSLATIONS } from "./extra-languages";
const DICTIONARIES = { en, te, hi };
const LanguageContext = createContext(undefined);
const STORAGE_KEY = "krishinest_ai_lang";
export function LanguageProvider({ children }) {
    const [language, setLanguageState] = useState("en");
    useEffect(() => {
        document.cookie = "googtrans=; Max-Age=0; path=/";
        document.cookie = `googtrans=; Max-Age=0; path=/; domain=${window.location.hostname}`;
        try {
            const saved = window.localStorage.getItem(STORAGE_KEY);
            if (LANGUAGE_OPTIONS.some(([code]) => code === saved)) {
                setLanguageState(saved);
            }
        }
        catch {
            // ignore storage failure
        }
    }, []);
    useEffect(() => { document.documentElement.lang = language; }, [language]);
    const setLanguage = (lang) => {
        if (!LANGUAGE_OPTIONS.some(([code]) => code === lang)) return;
        setLanguageState(lang);
        try {
            window.localStorage.setItem(STORAGE_KEY, lang);
        }
        catch {
            // ignore storage failure
        }
    };
    const t = (path) => {
        const parts = path.split(".");
        if (parts[0] === "auth") {
            const translated = AUTH_TRANSLATIONS[language]?.[parts[1]];
            return translated && !translated.includes("?") ? translated : (AUTH_TRANSLATIONS.en[parts[1]] || path);
        }
        const navTranslation = NAV_TRANSLATIONS[language]?.[path];
        if (navTranslation) return navTranslation;
        let current = DICTIONARIES[language] || DICTIONARIES.en;
        for (const part of parts) {
            if (current && typeof current === "object" && part in current) {
                current = current[part];
            }
            else {
                current = undefined;
                break;
            }
        }
        if (typeof current === "string")
            return current;
        // fallback to English
        let fallback = DICTIONARIES.en;
        for (const part of parts) {
            if (fallback && typeof fallback === "object" && part in fallback) {
                fallback = fallback[part];
            }
            else {
                return path;
            }
        }
        return typeof fallback === "string" ? fallback : path;
    };
    return (<LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>);
}
export function useLanguage() {
    const ctx = useContext(LanguageContext);
    if (!ctx) {
        throw new Error("useLanguage must be used within LanguageProvider");
    }
    return ctx;
}
