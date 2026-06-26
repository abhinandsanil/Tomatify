"use client";

import React, { useState } from "react";
import { useRoot } from "@/components/root-provider";
import { ChevronDown, ChevronUp, HelpCircle } from "lucide-react";

export default function FAQ() {
  const { t } = useRoot();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    { qKey: "faqQ1", aKey: "faqA1" },
    { qKey: "faqQ2", aKey: "faqA2" },
    { qKey: "faqQ3", aKey: "faqA3" },
    { qKey: "faqQ4", aKey: "faqA4" },
  ];

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8 sm:px-6">
      {/* Title */}
      <div className="mb-12 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 mb-4 mx-auto">
          <HelpCircle className="h-6 w-6 text-primary" />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          {t("faqTitle")}
        </h1>
        <p className="mt-2 text-muted">
          {t("faqSubtitle")}
        </p>
      </div>

      {/* FAQ Accordion list */}
      <div className="space-y-4">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className="border border-border rounded-2xl bg-card-bg overflow-hidden shadow-sm transition-all duration-200"
            >
              <button
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full flex items-center justify-between p-5 font-bold text-left text-foreground hover:bg-muted-bg/30 transition-colors cursor-pointer"
              >
                <span className="pr-4">{t(faq.qKey as any)}</span>
                {isOpen ? <ChevronUp className="h-4.5 w-4.5 text-primary shrink-0" /> : <ChevronDown className="h-4.5 w-4.5 text-muted shrink-0" />}
              </button>

              {isOpen && (
                <div className="p-5 pt-0 text-sm leading-relaxed text-muted border-t border-border bg-muted-bg/5 transition-all animate-in fade-in duration-200">
                  {t(faq.aKey as any)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
