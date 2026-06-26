"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { translations, Language, TranslationKey } from "@/utils/translations";
import { Sun, Moon, Languages, Menu, X, Sprout } from "lucide-react";

interface RootContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: "light" | "dark";
  setTheme: (theme: "light" | "dark") => void;
  t: (key: TranslationKey) => string;
}

const RootContext = createContext<RootContextType | undefined>(undefined);

export function RootProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const [theme, setThemeState] = useState<"light" | "dark">("light");
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  // Read theme/language from localStorage on mount
  useEffect(() => {
    const savedLang = localStorage.getItem("tomatify_language") as Language;
    if (savedLang && ["en", "ml", "hi"].includes(savedLang)) {
      setLanguageState(savedLang);
    }

    const savedTheme = localStorage.getItem("tomatify_theme") as "light" | "dark";
    if (savedTheme) {
      setThemeState(savedTheme);
      if (savedTheme === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    } else {
      // Default to light
      document.documentElement.classList.remove("dark");
    }
    setMounted(true);
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("tomatify_language", lang);
  };

  const setTheme = (newTheme: "light" | "dark") => {
    setThemeState(newTheme);
    localStorage.setItem("tomatify_theme", newTheme);
    if (newTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const t = (key: TranslationKey): string => {
    const dict = translations[language] || translations.en;
    return dict[key] || translations.en[key] || String(key);
  };

  // Prevent flash/hydration mismatch by rendering a loader or bare styles
  if (!mounted) {
    return (
      <RootContext.Provider value={{ language, setLanguage, theme, setTheme, t }}>
        <div className="min-h-screen opacity-0">{children}</div>
      </RootContext.Provider>
    );
  }

  const navItems = [
    { href: "/", labelKey: "navHome" as TranslationKey },
    { href: "/dashboard", labelKey: "navDashboard" as TranslationKey },
    { href: "/database", labelKey: "navDatabase" as TranslationKey },
    { href: "/analytics", labelKey: "navAnalytics" as TranslationKey },
    { href: "/faq", labelKey: "navFaq" as TranslationKey },
    { href: "/about", labelKey: "navAbout" as TranslationKey },
    { href: "/contact", labelKey: "navContact" as TranslationKey },
    { href: "/settings", labelKey: "navSettings" as TranslationKey },
  ];

  return (
    <RootContext.Provider value={{ language, setLanguage, theme, setTheme, t }}>
      <div className="flex flex-col min-h-screen">
        {/* Navigation Bar */}
        <header className="sticky top-0 z-50 w-full border-b border-border bg-card-bg/85 backdrop-blur-md transition-colors duration-300">
          <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight text-primary transition-transform hover:scale-[1.02]">
              <Sprout className="h-6 w-6 text-primary fill-primary/20" />
              <span className="text-foreground font-extrabold text-2xl">
                Tomat<span className="text-primary">ify</span>
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-6">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`text-sm font-medium transition-colors hover:text-primary ${
                      isActive ? "text-primary border-b-2 border-primary py-1" : "text-muted"
                    }`}
                  >
                    {t(item.labelKey)}
                  </Link>
                );
              })}
            </nav>

            {/* Utility controls (Theme, Language, Burger) */}
            <div className="hidden md:flex items-center gap-4">
              {/* Language Selector Selector dropdown */}
              <div className="relative group">
                <button className="flex items-center gap-1 text-sm font-medium px-3 py-1.5 rounded-full border border-border hover:bg-muted-bg text-foreground transition-colors cursor-pointer">
                  <Languages className="h-4 w-4" />
                  <span>
                    {language === "en" ? "EN" : language === "ml" ? "മല" : "हिं"}
                  </span>
                </button>
                <div className="absolute right-0 mt-2 w-32 origin-top-right rounded-xl border border-border bg-card-bg p-1 shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-200">
                  <button
                    onClick={() => setLanguage("en")}
                    className={`w-full text-left text-xs font-semibold px-3 py-2 rounded-lg hover:bg-muted-bg text-foreground ${language === "en" ? "text-primary bg-primary/10" : ""}`}
                  >
                    English
                  </button>
                  <button
                    onClick={() => setLanguage("ml")}
                    className={`w-full text-left text-xs font-semibold px-3 py-2 rounded-lg hover:bg-muted-bg text-foreground ${language === "ml" ? "text-primary bg-primary/10" : ""}`}
                  >
                    മലയാളം
                  </button>
                  <button
                    onClick={() => setLanguage("hi")}
                    className={`w-full text-left text-xs font-semibold px-3 py-2 rounded-lg hover:bg-muted-bg text-foreground ${language === "hi" ? "text-primary bg-primary/10" : ""}`}
                  >
                    हिन्दी
                  </button>
                </div>
              </div>

              {/* Theme Toggle */}
              <button
                onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                className="p-2 rounded-full border border-border hover:bg-muted-bg text-foreground transition-colors cursor-pointer"
                aria-label="Toggle theme"
              >
                {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              </button>
            </div>

            {/* Mobile menu button */}
            <div className="flex md:hidden items-center gap-2">
              {/* Theme Toggle for mobile */}
              <button
                onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                className="p-1.5 rounded-full border border-border hover:bg-muted-bg text-foreground"
              >
                {theme === "light" ? <Moon className="h-4.5 w-4.5" /> : <Sun className="h-4.5 w-4.5" />}
              </button>
              
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-1.5 rounded-lg border border-border text-foreground hover:bg-muted-bg"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Mobile menu */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t border-border bg-card-bg px-4 py-4 animate-in fade-in slide-in-from-top-2 duration-200">
              <nav className="flex flex-col gap-3">
                {navItems.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`text-sm font-medium px-3 py-2 rounded-lg hover:bg-muted-bg ${
                        isActive ? "text-primary bg-primary/10" : "text-foreground"
                      }`}
                    >
                      {t(item.labelKey)}
                    </Link>
                  );
                })}
              </nav>
              <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
                <span className="text-xs font-semibold text-muted">Change Language:</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => { setLanguage("en"); setMobileMenuOpen(false); }}
                    className={`text-xs px-2.5 py-1 rounded-md border border-border ${language === "en" ? "bg-primary text-white" : "text-foreground"}`}
                  >
                    English
                  </button>
                  <button
                    onClick={() => { setLanguage("ml"); setMobileMenuOpen(false); }}
                    className={`text-xs px-2.5 py-1 rounded-md border border-border ${language === "ml" ? "bg-primary text-white" : "text-foreground"}`}
                  >
                    മലയാളം
                  </button>
                  <button
                    onClick={() => { setLanguage("hi"); setMobileMenuOpen(false); }}
                    className={`text-xs px-2.5 py-1 rounded-md border border-border ${language === "hi" ? "bg-primary text-white" : "text-foreground"}`}
                  >
                    हिन्दी
                  </button>
                </div>
              </div>
            </div>
          )}
        </header>

        {/* Page Content */}
        <main className="flex-1">
          {children}
        </main>

        {/* Global Footer */}
        <footer className="border-t border-border bg-card-bg py-8 transition-colors duration-300">
          <div className="container mx-auto max-w-7xl px-4 text-center text-xs text-muted">
            <p className="mb-2">Tomatify © {new Date().getFullYear()}. All rights reserved.</p>
            <p>Developed using PyTorch (EfficientNet-B2 + Swin Transformer), Grad-CAM++, LIME, and Gemini AI.</p>
          </div>
        </footer>
      </div>
    </RootContext.Provider>
  );
}

export function useRoot() {
  const context = useContext(RootContext);
  if (context === undefined) {
    throw new Error("useRoot must be used within a RootProvider");
  }
  return context;
}
