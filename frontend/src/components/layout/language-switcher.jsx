"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Globe } from "lucide-react";
import { useLanguage } from "@/features/i18n/language-context";
import {
  GOOGLE_TRANSLATE_LANGUAGES,
  GoogleTranslateWidget,
} from "@/components/layout/google-translate";

const WIDGET_ID = "google_translate_element_auth";

export function LanguageSwitcher({ compact = false }) {
  const { language, setLanguage } = useLanguage();
  const [selectedLanguage, setSelectedLanguage] = useState(language);
  const [translationReady, setTranslationReady] = useState(false);
  const [translationError, setTranslationError] = useState("");
  const selectedLanguageRef = useRef(language);
  const manuallySelectedRef = useRef(false);

  useEffect(() => {
    if (manuallySelectedRef.current) return;

    const savedTranslation = document.cookie
      .split("; ")
      .find((cookie) => cookie.startsWith("googtrans="))
      ?.split("=")[1];
    const savedCode = savedTranslation
      ? decodeURIComponent(savedTranslation).split("/").pop()
      : null;
    const knownCode = GOOGLE_TRANSLATE_LANGUAGES.some(([code]) => code === savedCode)
      ? savedCode
      : language;
    selectedLanguageRef.current = knownCode;
    setSelectedLanguage(knownCode);
  }, [language]);

  const applyLanguage = useCallback((code) => {
    const select = document.querySelector(`#${WIDGET_ID} .goog-te-combo`);
    if (!(select instanceof HTMLSelectElement)) {
      setTranslationError("Google Translate is unavailable. Check your connection and reload.");
      return;
    }

    if (!Array.from(select.options).some((option) => option.value === code)) {
      const label =
        GOOGLE_TRANSLATE_LANGUAGES.find(([languageCode]) => languageCode === code)?.[1] ??
        code;
      setTranslationError(`Google Translate does not currently offer ${label}.`);
      return;
    }

    select.value = code;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  }, []);

  const handleTranslationReady = useCallback(() => {
    setTranslationReady(true);
    setTranslationError("");
    window.setTimeout(() => {
      const code = selectedLanguageRef.current;
      if (code !== "en") applyLanguage(code);
    }, 100);
  }, [applyLanguage]);

  const handleTranslationError = useCallback((message) => {
    setTranslationError(message);
  }, []);

  const handleChange = (event) => {
    const nextLanguage = event.target.value;
    if (nextLanguage === selectedLanguageRef.current) return;

    manuallySelectedRef.current = true;
    selectedLanguageRef.current = nextLanguage;
    setSelectedLanguage(nextLanguage);
    setLanguage(nextLanguage === "te" || nextLanguage === "hi" ? nextLanguage : "en");
    setTranslationError("");

    if (nextLanguage === "en") {
      document.cookie = "googtrans=/en/en; path=/";
      window.location.reload();
      return;
    }

    if (!translationReady) {
      setTranslationError("Translation is still loading. Please try again shortly.");
      return;
    }

    applyLanguage(nextLanguage);
  };

  return (
    <div className="relative inline-flex flex-col items-start gap-1">
      <label
        className={`inline-flex h-9 items-center gap-2 rounded-lg border border-[#E2E8E3] bg-white px-2.5 text-[#64748B] shadow-sm ${
          compact ? "max-w-[170px]" : "max-w-[220px]"
        }`}
      >
        <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="sr-only">Translate page language</span>
        <select
          aria-label="Translate page language"
          className="min-w-0 cursor-pointer bg-transparent text-xs font-medium text-[#304D3A] outline-none"
          value={selectedLanguage}
          onChange={handleChange}
        >
          {GOOGLE_TRANSLATE_LANGUAGES.map(([code, label]) => (
            <option value={code} key={code}>
              {label}
            </option>
          ))}
        </select>
      </label>
      {translationError && (
        <span
          className="max-w-[220px] text-[10px] leading-tight text-red-700"
          role="status"
        >
          {translationError}
        </span>
      )}
      <GoogleTranslateWidget
        id={WIDGET_ID}
        onReady={handleTranslationReady}
        onError={handleTranslationError}
      />
    </div>
  );
}
