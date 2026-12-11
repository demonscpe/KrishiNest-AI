"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Globe, Menu, X } from "lucide-react";
import { useAuth } from "@/features/auth/auth-context";
import { useLanguage } from "@/features/i18n/language-context";
import { ROLE_DEFAULT_HOME } from "@/lib/permissions";
import { GOOGLE_TRANSLATE_LANGUAGES, GoogleTranslateWidget } from "./google-translate";
import logo from "@/assets/images/logo.png";

const menus = [
  {
    label: "Seedling",
    href: "/seedling",
    groups: [
      ["Discover", ["Seedling journey", "/seedling"], ["Growth timeline", "/seedlings"]],
      ["Nursery", ["Seed inventory", "/seeds"], ["Manage batches", "/seedlings"]],
      ["Insights", ["Quality grades", "/ai/quality"], ["Growth predictions", "/ai/growth"]],
      ["In the field", ["Farm records", "/farms"], ["Plant health", "/ai/plant-scan"]],
    ],
  },
  {
    label: "Nurseries",
    href: "/nurseries",
    groups: [
      ["Find", ["Browse nurseries", "/nurseries"], ["Marketplace", "/marketplace"]],
      ["Manage", ["Nursery workspace", "/nursery"], ["Nursery management", "/nursery-management"]],
      ["Plan", ["Digital nursery twin", "/digital-twin"], ["Seed inventory", "/seeds"]],
      ["Explore", ["Seedlings", "/seedling"], ["Government schemes", "/schemes"]],
    ],
  },
  {
    label: "QR Scanner",
    href: "/verify",
    groups: [
      ["Verify", ["Scan a plant QR", "/verify"], ["QR check", "/qr-check"]],
      ["Learn", ["Plant passports", "/seedling"], ["About us", "/about"]],
      ["Discover", ["Nurseries", "/nurseries"], ["Marketplace", "/marketplace"]],
      ["Support", ["Ask the assistant", "/assistant"], ["Contact us", "/contact"]],
    ],
  },
  {
    label: "IoT Crop Protection",
    href: "/crop-protection",
    groups: [
      ["Protect", ["Crop protection", "/crop-protection"], ["Protection dashboard", "/iot/protection"]],
      ["Monitor", ["Devices", "/iot/devices"], ["Weather", "/weather"]],
      ["Automate", ["Automation", "/iot/automation"], ["Irrigation", "/irrigation"]],
      ["More", ["Farm records", "/farms"], ["Ask the assistant", "/assistant"]],
    ],
  },
];

function LanguageSelect({ value, onChange, className = "" }) {
  return (
    <label className={`nav-language ${className}`}>
      <Globe size={16} aria-hidden="true" />
      <span className="sr-only">Translate page language</span>
      <select aria-label="Translate page language" value={value} onChange={onChange}>
        {GOOGLE_TRANSLATE_LANGUAGES.map(([code, label]) => (
          <option value={code} key={code}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function PublicNavbar() {
  const [open, setOpen] = useState(null);
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [translationLanguage, setTranslationLanguage] = useState("en");
  const [translationReady, setTranslationReady] = useState(false);
  const [translationError, setTranslationError] = useState("");
  const root = useRef(null);
  const translationLanguageRef = useRef("en");
  const translationManuallySelectedRef = useRef(false);
  const pathname = usePathname();
  const { language, setLanguage } = useLanguage();
  const { isAuthenticated, role } = useAuth();
  const accountHref = isAuthenticated
    ? ROLE_DEFAULT_HOME[role] || "/farmer"
    : "/login";

  useEffect(() => {
    const scroll = () => setScrolled(window.scrollY > 24);
    const key = (event) => {
      if (event.key === "Escape") {
        setOpen(null);
        setMobile(false);
      }
    };
    const outside = (event) => {
      if (!root.current?.contains(event.target)) setOpen(null);
    };

    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("keydown", key);
    document.addEventListener("pointerdown", outside);
    scroll();

    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", outside);
    };
  }, []);

  useEffect(() => {
    if (translationManuallySelectedRef.current) return;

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
    translationLanguageRef.current = knownCode;
    setTranslationLanguage(knownCode);
  }, [language]);

  const applyGoogleLanguage = (nextLanguage) => {
    const translateSelect = document.querySelector(
      "#google_translate_element .goog-te-combo"
    );
    if (!(translateSelect instanceof HTMLSelectElement)) {
      setTranslationError("Google Translate is unavailable. Check your connection and reload.");
      return false;
    }

    if (
      nextLanguage !== "en" &&
      !Array.from(translateSelect.options).some((option) => option.value === nextLanguage)
    ) {
      const label =
        GOOGLE_TRANSLATE_LANGUAGES.find(([code]) => code === nextLanguage)?.[1] ??
        nextLanguage;
      setTranslationError(`Google Translate does not currently offer ${label}.`);
      return false;
    }

    translateSelect.value = nextLanguage === "en" ? "" : nextLanguage;
    translateSelect.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  };

  const handleTranslationReady = useCallback(() => {
    setTranslationReady(true);
    setTranslationError("");
    window.setTimeout(() => {
      const selectedLanguage = translationLanguageRef.current;
      if (selectedLanguage === "en") return;
      const translateSelect = document.querySelector(
        "#google_translate_element .goog-te-combo"
      );
      if (translateSelect instanceof HTMLSelectElement) {
        translateSelect.value = selectedLanguage;
        translateSelect.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }, 100);
  }, []);
  const handleTranslationError = useCallback((message) => {
    setTranslationError(message);
  }, []);

  const handleLanguageChange = (event) => {
    const nextLanguage = event.target.value;
    translationManuallySelectedRef.current = true;
    translationLanguageRef.current = nextLanguage;
    setTranslationLanguage(nextLanguage);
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

    applyGoogleLanguage(nextLanguage);
  };

  const closeMobile = () => setMobile(false);

  return (
    <header
      ref={root}
      className={`public-header nav-transparent ${scrolled ? "scrolled" : ""}`}
    >
      <GoogleTranslateWidget
        id="google_translate_element"
        onReady={handleTranslationReady}
        onError={handleTranslationError}
      />

      <div className="nav-inner">
        <Link className="nav-brand" href="/" aria-label="KrishiNest-AI home">
          <Image
            src={logo}
            alt="KrishiNest-AI Precision Agriculture"
            priority
            className="nav-logo"
            sizes="(max-width: 640px) 145px, (max-width: 1100px) 175px, 205px"
          />
        </Link>

        <nav className="desktop-nav" aria-label="Primary navigation">
          <Link
            href="/"
            aria-current={pathname === "/" ? "page" : undefined}
            onFocus={() => setOpen(null)}
          >
            Home
          </Link>
          {menus.map((menu) => (
            <div key={menu.label} onMouseEnter={() => setOpen(menu.label)}>
              <button
                type="button"
                onFocus={() => setOpen(menu.label)}
                onClick={() => setOpen(open === menu.label ? null : menu.label)}
                aria-expanded={open === menu.label}
              >
                {menu.label}
                <ChevronDown size={13} aria-hidden="true" />
              </button>
            </div>
          ))}
        </nav>

        <div className="nav-right">
          <LanguageSelect value={translationLanguage} onChange={handleLanguageChange} />
          <Link className="nav-signin" href={accountHref}>
            {isAuthenticated ? "Dashboard" : "Sign in"}
          </Link>
          <button
            type="button"
            className="nav-toggle"
            onClick={() => setMobile(!mobile)}
            aria-label={mobile ? "Close navigation" : "Open navigation"}
            aria-expanded={mobile}
          >
            {mobile ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>

      {translationError && (
        <p className="translation-error" role="status">
          {translationError}
        </p>
      )}
      <span className="sr-only" aria-live="polite">
        {translationReady ? "Page translation is ready." : "Loading page translation."}
      </span>

      {open && (
        <div className="mega" onMouseLeave={() => setOpen(null)}>
          <div className="mega-inner">
            {menus
              .find((menu) => menu.label === open)
              ?.groups.map(([heading, ...links]) => (
                <div key={heading}>
                  <strong>{heading}</strong>
                  {links.map(([label, href]) => (
                    <Link key={label} href={href} onClick={() => setOpen(null)}>
                      {label} →
                    </Link>
                  ))}
                </div>
              ))}
          </div>
        </div>
      )}

      {mobile && (
        <div className="mobile-nav">
          <LanguageSelect
            value={translationLanguage}
            onChange={handleLanguageChange}
            className="mobile-language-select"
          />
          <Link href="/" onClick={closeMobile}>
            Home
          </Link>
          {menus.map((menu) => (
            <details key={menu.label}>
              <summary>{menu.label}</summary>
              <Link href={menu.href} onClick={closeMobile}>
                Explore {menu.label}
              </Link>
              {menu.groups.flatMap((group) => group.slice(1)).map(([label, href]) => (
                <Link key={label} href={href} onClick={closeMobile}>
                  {label}
                </Link>
              ))}
            </details>
          ))}
          <Link className="nav-signin" href={accountHref} onClick={closeMobile}>
            {isAuthenticated ? "Dashboard" : "Sign in"}
          </Link>
        </div>
      )}
    </header>
  );
}
