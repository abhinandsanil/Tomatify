"use client";

import React, { useState, useEffect } from "react";
import { useRoot } from "@/components/root-provider";
import { saveCredentials, getCredentials, clearLocalHistory, getHistory } from "@/utils/storage";
import { exportHistoryJSON } from "@/utils/pdfGenerator";
import { Save, Settings2, Trash2, Download, Eye, EyeOff } from "lucide-react";

export default function Settings() {
  const { t, language, setLanguage, theme, setTheme } = useRoot();

  // Settings State
  const [supabaseUrl, setSupabaseUrl] = useState("");
  const [supabaseKey, setSupabaseKey] = useState("");
  const [geminiKey, setGeminiKey] = useState("");

  const [showKey, setShowKey] = useState(false);
  const [showSupaKey, setShowSupaKey] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  // Load credentials on mount
  useEffect(() => {
    const creds = getCredentials();
    setSupabaseUrl(creds.supabaseUrl);
    setSupabaseKey(creds.supabaseKey);
    setGeminiKey(creds.geminiKey);
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveCredentials(supabaseUrl, supabaseKey, geminiKey);
    setSaveStatus(t("saveSuccess"));
    setTimeout(() => setSaveStatus(null), 2500);
  };

  const handleClearHistory = () => {
    if (confirm("Are you sure you want to clear all diagnosis history? This action cannot be undone.")) {
      clearLocalHistory();
      alert("Local history cleared successfully.");
      window.dispatchEvent(new Event("storage")); // Trigger updates
    }
  };

  const handleExportHistory = async () => {
    const history = await getHistory();
    if (history.length === 0) {
      alert("No diagnosis history found to export.");
      return;
    }
    exportHistoryJSON(history);
  };

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8 sm:px-6">
      {/* Title */}
      <div className="mb-10 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
          <Settings2 className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {t("settingsTitle")}
          </h1>
          <p className="text-xs text-muted mt-1">
            {t("settingsSubtitle")}
          </p>
        </div>
      </div>

      <div className="space-y-8">
        {/* Save Status Alert */}
        {saveStatus && (
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm font-semibold text-primary transition-all">
            {saveStatus}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          {/* Section 1: Appearance & Localization */}
          <div className="rounded-2xl border border-border bg-card-bg p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider border-b border-border pb-2">
              Appearance & Localization
            </h3>
            
            {/* Theme Toggle */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <span className="text-sm font-semibold text-foreground block">{t("setTheme")}</span>
                <span className="text-xs text-muted">Adjust the visual colors of the interface.</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setTheme("light")}
                  className={`text-xs px-4 py-2 rounded-lg border font-semibold cursor-pointer ${
                    theme === "light" ? "bg-primary border-primary text-white" : "border-border hover:bg-muted-bg text-foreground"
                  }`}
                >
                  {t("themeLight")}
                </button>
                <button
                  type="button"
                  onClick={() => setTheme("dark")}
                  className={`text-xs px-4 py-2 rounded-lg border font-semibold cursor-pointer ${
                    theme === "dark" ? "bg-primary border-primary text-white" : "border-border hover:bg-muted-bg text-foreground"
                  }`}
                >
                  {t("themeDark")}
                </button>
              </div>
            </div>

            {/* Language Select */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-4 border-t border-border/50">
              <div>
                <span className="text-sm font-semibold text-foreground block">{t("setLang")}</span>
                <span className="text-xs text-muted">Choose your preferred system display language.</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setLanguage("en")}
                  className={`text-xs px-3 py-2 rounded-lg border font-semibold cursor-pointer ${
                    language === "en" ? "bg-primary border-primary text-white" : "border-border hover:bg-muted-bg text-foreground"
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage("ml")}
                  className={`text-xs px-3 py-2 rounded-lg border font-semibold cursor-pointer ${
                    language === "ml" ? "bg-primary border-primary text-white" : "border-border hover:bg-muted-bg text-foreground"
                  }`}
                >
                  മലയാളം
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage("hi")}
                  className={`text-xs px-3 py-2 rounded-lg border font-semibold cursor-pointer ${
                    language === "hi" ? "bg-primary border-primary text-white" : "border-border hover:bg-muted-bg text-foreground"
                  }`}
                >
                  हिन्दी
                </button>
              </div>
            </div>
          </div>

          {/* Section 2: Supabase Credentials */}
          <div className="rounded-2xl border border-border bg-card-bg p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider border-b border-border pb-2">
              {t("setSupabase")}
            </h3>
            
            {/* Supabase URL */}
            <div>
              <label htmlFor="supabase-url" className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">
                {t("lblSupaUrl")}
              </label>
              <input
                type="url"
                id="supabase-url"
                value={supabaseUrl}
                onChange={(e) => setSupabaseUrl(e.target.value)}
                className="w-full text-sm rounded-xl border border-border bg-muted-bg/30 px-4 py-3 focus:border-primary focus:ring-1 focus:ring-primary text-foreground outline-none transition-colors"
                placeholder="https://your-project-id.supabase.co"
              />
            </div>

            {/* Supabase Anon Key */}
            <div>
              <label htmlFor="supabase-key" className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">
                {t("lblSupaKey")}
              </label>
              <div className="relative">
                <input
                  type={showSupaKey ? "text" : "password"}
                  id="supabase-key"
                  value={supabaseKey}
                  onChange={(e) => setSupabaseKey(e.target.value)}
                  className="w-full text-sm rounded-xl border border-border bg-muted-bg/30 pl-4 pr-10 py-3 focus:border-primary focus:ring-1 focus:ring-primary text-foreground outline-none transition-colors"
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                />
                <button
                  type="button"
                  onClick={() => setShowSupaKey(!showSupaKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground cursor-pointer"
                >
                  {showSupaKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Section 3: Gemini API Configuration */}
          <div className="rounded-2xl border border-border bg-card-bg p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider border-b border-border pb-2">
              {t("setGeminiKey")}
            </h3>
            
            {/* Gemini API Key */}
            <div>
              <label htmlFor="gemini-key" className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">
                {t("lblGeminiKey")}
              </label>
              <div className="relative">
                <input
                  type={showKey ? "text" : "password"}
                  id="gemini-key"
                  value={geminiKey}
                  onChange={(e) => setGeminiKey(e.target.value)}
                  className="w-full text-sm rounded-xl border border-border bg-muted-bg/30 pl-4 pr-10 py-3 focus:border-primary focus:ring-1 focus:ring-primary text-foreground outline-none transition-colors"
                  placeholder="AIzaSy..."
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground cursor-pointer"
                >
                  {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <p className="text-xs text-muted mt-2">
                {t("lblGeminiDesc")}
              </p>
            </div>
          </div>

          {/* Form Actions */}
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-white hover:bg-primary-hover shadow-md transition-colors cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>Save Configuration Settings</span>
          </button>
        </form>

        {/* Section 4: Data Actions */}
        <div className="rounded-2xl border border-border bg-card-bg p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-foreground uppercase tracking-wider border-b border-border pb-2">
            {t("setHistoryActions")}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Export */}
            <button
              type="button"
              onClick={handleExportHistory}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-border hover:bg-muted-bg text-foreground px-4 py-3 text-sm font-semibold transition-colors cursor-pointer"
            >
              <Download className="h-4 w-4 text-primary" />
              <span>{t("btnExportReports")}</span>
            </button>

            {/* Clear */}
            <button
              type="button"
              onClick={handleClearHistory}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/5 hover:bg-red-500/10 text-red-500 px-4 py-3 text-sm font-semibold transition-colors cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              <span>{t("btnClearHistory")}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
