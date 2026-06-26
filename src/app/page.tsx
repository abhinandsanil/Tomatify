"use client";

import Link from "next/link";
import { useRoot } from "@/components/root-provider";
import { motion } from "framer-motion";
import {
  ShieldAlert,
  Eye,
  Brain,
  Award,
  FileDown,
  History,
  Languages,
  Sprout,
  ArrowRight
} from "lucide-react";

export default function Home() {
  const { t } = useRoot();

  // Mapping feature cards to translation keys and Lucide icons
  const features = [
    {
      icon: <ShieldAlert className="h-8 w-8 text-primary" />,
      titleKey: "featClassification",
      descKey: "featClassificationDesc",
    },
    {
      icon: <Eye className="h-8 w-8 text-primary" />,
      titleKey: "featXai",
      descKey: "featXaiDesc",
    },
    {
      icon: <Brain className="h-8 w-8 text-primary" />,
      titleKey: "featRecs",
      descKey: "featRecsDesc",
    },
    {
      icon: <Award className="h-8 w-8 text-primary" />,
      titleKey: "featAccuracy",
      descKey: "featAccuracyDesc",
    },
    {
      icon: <FileDown className="h-8 w-8 text-primary" />,
      titleKey: "featReports",
      descKey: "featReportsDesc",
    },
    {
      icon: <History className="h-8 w-8 text-primary" />,
      titleKey: "featHistory",
      descKey: "featHistoryDesc",
    },
    {
      icon: <Languages className="h-8 w-8 text-primary" />,
      titleKey: "featMultilingual",
      descKey: "featMultilingualDesc",
    },
    {
      icon: <Sprout className="h-8 w-8 text-primary" />,
      titleKey: "featCropAssistant",
      descKey: "featCropAssistantDesc",
    },
  ];

  return (
    <div className="relative flex flex-col min-h-screen overflow-hidden bg-background">
      {/* Radiant Glow Background Elements (Vercel-inspired) */}
      <div className="absolute top-0 left-1/2 -z-10 h-[500px] w-full max-w-7xl -translate-x-1/2 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(16,185,129,0.15),transparent)] blur-3xl pointer-events-none" />
      <div className="absolute top-[400px] right-[-200px] -z-10 h-[300px] w-[300px] bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-[600px] left-[-200px] -z-10 h-[300px] w-[300px] bg-accent/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Hero Section */}
      <section className="container mx-auto max-w-5xl px-4 pt-20 pb-16 text-center sm:px-6 md:pt-32">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center"
        >
          {/* Badge */}
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1 text-xs font-semibold tracking-wide text-primary mb-6 animate-pulse">
            <Sprout className="h-3.5 w-3.5" />
            <span>Research-Grade Hybrid DL Model</span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-6xl md:text-7xl">
            {t("heroTitle")}
          </h1>
          
          {/* Tagline */}
          <h2 className="mt-4 max-w-3xl text-2xl font-bold tracking-tight text-foreground md:text-3xl text-balance">
            {t("heroTagline")}
          </h2>

          {/* Subtitle */}
          <p className="mt-6 max-w-2xl text-lg text-muted text-balance leading-relaxed">
            {t("heroSubtitle")}
          </p>

          {/* Buttons */}
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/dashboard"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-primary/25 hover:shadow-primary/35 hover:bg-primary-hover transition-all duration-200 hover:-translate-y-0.5 cursor-pointer w-full sm:w-auto"
            >
              <span>{t("btnStart")}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center justify-center rounded-xl border border-border bg-card-bg px-6 py-3.5 text-base font-semibold text-foreground hover:bg-muted-bg transition-colors duration-200 w-full sm:w-auto"
            >
              {t("btnLearnMore")}
            </a>
          </div>
        </motion.div>
      </section>

      {/* Feature Section */}
      <section id="features" className="container mx-auto max-w-7xl px-4 py-20 sm:px-6 border-t border-border transition-colors duration-300">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {t("featuresTitle")}
          </h2>
          <p className="mt-4 text-lg text-muted">
            {t("featuresSubtitle")}
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className="group relative flex flex-col items-start rounded-2xl border border-border bg-card-bg p-6 shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-300 hover:-translate-y-1"
            >
              {/* Feature Icon Container */}
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 mb-5 group-hover:bg-primary/20 transition-colors duration-300">
                {feature.icon}
              </div>

              {/* Feature Title */}
              <h3 className="text-lg font-bold text-foreground mb-2 group-hover:text-primary transition-colors duration-300">
                {t(feature.titleKey as any)}
              </h3>

              {/* Feature Description */}
              <p className="text-sm text-muted leading-relaxed">
                {t(feature.descKey as any)}
              </p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
