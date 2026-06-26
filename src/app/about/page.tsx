"use client";

import React from "react";
import { useRoot } from "@/components/root-provider";
import { Sprout, ShieldAlert, Cpu, Eye, BookOpen } from "lucide-react";

export default function About() {
  const { t } = useRoot();

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8 sm:px-6">
      {/* Title */}
      <div className="mb-12 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 mb-4 mx-auto">
          <Sprout className="h-6 w-6 text-primary" />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          {t("aboutTitle")}
        </h1>
        <p className="mt-2 text-muted">
          {t("aboutSubtitle")}
        </p>
      </div>

      <div className="flex flex-col gap-8 text-foreground leading-relaxed text-sm">
        {/* Core Description */}
        <div className="rounded-2xl border border-border bg-card-bg p-6 sm:p-8 shadow-sm">
          <h2 className="text-lg font-bold mb-4 text-foreground flex items-center gap-2">
            <Cpu className="h-5 w-5 text-primary" />
            <span>Core Mission</span>
          </h2>
          <p className="mb-4">{t("aboutText1")}</p>
          <p>{t("aboutText2")}</p>
        </div>

        {/* Model Ensemble Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-border bg-card-bg p-6 shadow-sm">
            <h3 className="text-base font-bold text-foreground mb-3 flex items-center gap-2">
              <ShieldAlert className="h-4.5 w-4.5 text-primary" />
              <span>Ensemble Deep Learning</span>
            </h3>
            <p className="text-xs text-muted leading-relaxed">
              Tomatify uses a dual-path pipeline:
              <strong className="block text-foreground mt-2 font-semibold">1. EfficientNet-B2:</strong>
              Highly parameterized convolutional channels that excel at micro-textures, spots, borders, and color gradient anomalies.
              <strong className="block text-foreground mt-2 font-semibold">2. Swin Transformer (Tiny):</strong>
              Self-attention maps that capture long-range spatial context, leaf margins, curl profiles, and holistic structural shifts.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card-bg p-6 shadow-sm">
            <h3 className="text-base font-bold text-foreground mb-3 flex items-center gap-2">
              <Eye className="h-4.5 w-4.5 text-primary" />
              <span>Explainable AI (XAI)</span>
            </h3>
            <p className="text-xs text-muted leading-relaxed">
              To build trust with agricultural scientists and farmers:
              <strong className="block text-foreground mt-2 font-semibold">1. Grad-CAM++:</strong>
              Visualizes weighted gradients on convolutional outputs to display exactly which area of the leaf prompted the model's classification.
              <strong className="block text-foreground mt-2 font-semibold">2. LIME (Local Interpretable Model-agnostic Explanations):</strong>
              Groups pixels into contiguous clusters (superpixels) and highlights the physical segments that strongly match the diagnosed pathology.
            </p>
          </div>
        </div>

        {/* Generative AI Crop Advisor */}
        <div className="rounded-2xl border border-border bg-card-bg p-6 shadow-sm">
          <h3 className="text-base font-bold text-foreground mb-3 flex items-center gap-2">
            <BookOpen className="h-4.5 w-4.5 text-primary" />
            <span>Gemini AI Intelligent Advisor</span>
          </h3>
          <p className="text-xs text-muted leading-relaxed">
            By connecting model diagnostics directly to Gemini AI, Tomatify builds a comprehensive crop management action plan. 
            It outputs tailored biological controls, optimal chemical dosages, preventive cultural protocols, environmental temperature/humidity trigger advice, and irrigation recommendations.
            This gives the grower immediate, actionable insight to safeguard their greenhouse or farm.
          </p>
        </div>
      </div>
    </div>
  );
}
