"use client";

import { memo, useEffect, useRef } from "react";
import Script from "next/script";

export const GOOGLE_TRANSLATE_LANGUAGES = [
  ["ar", "Arabic"],
  ["as", "Assamese"],
  ["bn", "Bengali"],
  ["zh-CN", "Chinese (Simplified)"],
  ["zh-TW", "Chinese (Traditional)"],
  ["en", "English"],
  ["fr", "French"],
  ["de", "German"],
  ["gu", "Gujarati"],
  ["hi", "Hindi"],
  ["id", "Indonesian"],
  ["it", "Italian"],
  ["ja", "Japanese"],
  ["kn", "Kannada"],
  ["ko", "Korean"],
  ["ml", "Malayalam"],
  ["mr", "Marathi"],
  ["ne", "Nepali"],
  ["or", "Odia"],
  ["fa", "Persian"],
  ["pl", "Polish"],
  ["pt", "Portuguese"],
  ["pa", "Punjabi"],
  ["ru", "Russian"],
  ["sa", "Sanskrit"],
  ["es", "Spanish"],
  ["ta", "Tamil"],
  ["te", "Telugu"],
  ["th", "Thai"],
  ["tr", "Turkish"],
  ["ur", "Urdu"],
  ["vi", "Vietnamese"],
];

export const GoogleTranslateWidget = memo(function GoogleTranslateWidget({
  id,
  onReady,
  onError,
}) {
  const initialize = () => {
    const TranslateElement = window.google?.translate?.TranslateElement;
    const widget = document.getElementById(id);
    if (!TranslateElement || !widget || widget.dataset.initialized === "true") {
      if (widget?.dataset.initialized === "true") onReady();
      return;
    }

    try {
      new TranslateElement({ pageLanguage: "en", autoDisplay: false }, widget.id);
      widget.dataset.initialized = "true";
      onReady();
    } catch {
      onError("Page translation could not be initialized.");
    }
  };
  const initializeRef = useRef(initialize);
  initializeRef.current = initialize;

  useEffect(() => {
    let attempts = 0;
    const interval = window.setInterval(() => {
      if (window.google?.translate?.TranslateElement) {
        window.clearInterval(interval);
        initializeRef.current();
      } else if (++attempts >= 40) {
        window.clearInterval(interval);
      }
    }, 250);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <>
      <Script
        src="https://translate.google.com/translate_a/element.js"
        strategy="afterInteractive"
        onLoad={initialize}
        onError={() => onError("Google Translate could not load. Check your connection.")}
      />
      <div id={id} className="google-translate-widget" aria-hidden="true" />
    </>
  );
});
