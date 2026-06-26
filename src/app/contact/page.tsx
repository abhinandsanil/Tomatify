"use client";

import React, { useState } from "react";
import { useRoot } from "@/components/root-provider";
import { Send, CheckCircle2, HelpCircle } from "lucide-react";

export default function Contact() {
  const { t } = useRoot();
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;
    
    setIsSending(true);
    // Simulate API call
    setTimeout(() => {
      setIsSending(false);
      setIsSubmitted(true);
      setFormData({ name: "", email: "", message: "" });
    }, 1000);
  };

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8 sm:px-6">
      {/* Title */}
      <div className="mb-10 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 mb-4 mx-auto">
          <HelpCircle className="h-6 w-6 text-primary" />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          {t("contactTitle")}
        </h1>
        <p className="mt-2 text-muted">
          {t("contactSubtitle")}
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-card-bg p-6 sm:p-8 shadow-sm">
        {isSubmitted ? (
          <div className="text-center py-8 flex flex-col items-center">
            <CheckCircle2 className="h-12 w-12 text-primary mb-4 fill-primary/10 animate-bounce" />
            <h3 className="text-lg font-bold text-foreground mb-2">
              {t("contactSuccess")}
            </h3>
            <p className="text-xs text-muted max-w-sm">
              We have received your message and will get back to you shortly.
            </p>
            <button
              onClick={() => setIsSubmitted(false)}
              className="mt-6 rounded-xl border border-border bg-card-bg px-4 py-2 text-xs font-bold text-foreground hover:bg-muted-bg transition-colors cursor-pointer"
            >
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name */}
            <div>
              <label htmlFor="name-input" className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">
                {t("lblName")}
              </label>
              <input
                type="text"
                id="name-input"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full text-sm rounded-xl border border-border bg-muted-bg/30 px-4 py-3 focus:border-primary focus:ring-1 focus:ring-primary text-foreground outline-none transition-colors"
                placeholder="John Doe"
              />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email-input" className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">
                {t("lblEmail")}
              </label>
              <input
                type="email"
                id="email-input"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full text-sm rounded-xl border border-border bg-muted-bg/30 px-4 py-3 focus:border-primary focus:ring-1 focus:ring-primary text-foreground outline-none transition-colors"
                placeholder="john@example.com"
              />
            </div>

            {/* Message */}
            <div>
              <label htmlFor="message-input" className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">
                {t("lblMessage")}
              </label>
              <textarea
                id="message-input"
                required
                rows={5}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="w-full text-sm rounded-xl border border-border bg-muted-bg/30 px-4 py-3 focus:border-primary focus:ring-1 focus:ring-primary text-foreground outline-none transition-colors resize-none"
                placeholder="Write your query here..."
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSending}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-hover shadow-md transition-colors cursor-pointer disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span>{isSending ? "Sending..." : t("btnSubmit")}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
