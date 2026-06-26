"use client";

import React, { useState, useEffect } from "react";
import { useRoot } from "@/components/root-provider";
import { getHistory, DiagnosisRecord } from "@/utils/storage";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from "recharts";
import { BarChart3, TrendingUp, PieChart as PieIcon, Library, AlertCircle } from "lucide-react";

// Color palettes for charts (Emerald & Slate)
const COLORS = ["#10B981", "#34D399", "#059669", "#F59E0B", "#EF4444", "#8B5CF6", "#3B82F6", "#EC4899", "#64748B"];

export default function Analytics() {
  const { t } = useRoot();
  const [history, setHistory] = useState<DiagnosisRecord[]>([]);
  const [isDemoMode, setIsDemoMode] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const data = await getHistory();
    if (data.length === 0) {
      // Setup demo records for a visually pleasing initial layout
      setIsDemoMode(true);
      const demoData: DiagnosisRecord[] = [
        { id: "1", date: "2026-06-15T10:00:00.000Z", disease: "Tomato Early Blight", confidence: 92.5, severity: "Moderate", original_image: "", gradcam_image: "", lime_image: "", recommendations: {} as any },
        { id: "2", date: "2026-06-16T11:30:00.000Z", disease: "Tomato Healthy", confidence: 98.2, severity: "Low", original_image: "", gradcam_image: "", lime_image: "", recommendations: {} as any },
        { id: "3", date: "2026-06-17T09:15:00.000Z", disease: "Tomato Yellow Leaf Curl Virus", confidence: 89.1, severity: "Critical", original_image: "", gradcam_image: "", lime_image: "", recommendations: {} as any },
        { id: "4", date: "2026-06-17T14:45:00.000Z", disease: "Tomato Early Blight", confidence: 95.4, severity: "Moderate", original_image: "", gradcam_image: "", lime_image: "", recommendations: {} as any },
        { id: "5", date: "2026-06-18T08:00:00.000Z", disease: "Tomato Late Blight", confidence: 87.6, severity: "High", original_image: "", gradcam_image: "", lime_image: "", recommendations: {} as any },
        { id: "6", date: "2026-06-19T10:20:00.000Z", disease: "Tomato Healthy", confidence: 99.0, severity: "Low", original_image: "", gradcam_image: "", lime_image: "", recommendations: {} as any },
      ];
      setHistory(demoData);
    } else {
      setIsDemoMode(false);
      setHistory(data);
    }
  };

  // 1. Calculate stats: Disease distribution (Pie Chart)
  const diseaseCounts: Record<string, number> = {};
  history.forEach((rec) => {
    const name = rec.disease.replace("Tomato ", ""); // Shorten names for clean labels
    diseaseCounts[name] = (diseaseCounts[name] || 0) + 1;
  });
  const pieData = Object.keys(diseaseCounts).map((key) => ({
    name: key,
    value: diseaseCounts[key],
  }));

  // 2. Calculate stats: Confidence Trend (Line Graph)
  const sortedHistory = [...history].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const lineData = sortedHistory.map((rec) => {
    const dateStr = new Date(rec.date).toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
    return {
      date: dateStr,
      confidence: rec.confidence,
      disease: rec.disease.replace("Tomato ", ""),
    };
  });

  // 3. Calculate stats: Healthy vs Diseased Ratio (Bar Chart)
  let healthyCount = 0;
  let diseasedCount = 0;
  history.forEach((rec) => {
    if (rec.disease === "Tomato Healthy") healthyCount++;
    else diseasedCount++;
  });
  const barData = [
    { name: "Healthy", count: healthyCount, fill: "#10B981" },
    { name: "Diseased", count: diseasedCount, fill: "#EF4444" },
  ];

  // 4. General Stats
  const totalDiagnoses = history.length;
  const avgConfidence = totalDiagnoses > 0
    ? (history.reduce((acc, curr) => acc + curr.confidence, 0) / totalDiagnoses).toFixed(1)
    : "0";

  const criticalCases = history.filter(h => 
    h.severity.toLowerCase().includes("high") || h.severity.toLowerCase().includes("crit")
  ).length;

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Title */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {t("navAnalytics")}
          </h1>
          <p className="mt-2 text-muted">
            Visualize distribution, confidence levels, and severity profiles of crop diagnoses.
          </p>
        </div>

        {isDemoMode && (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/5 px-3 py-1 text-xs font-semibold text-amber-500 max-w-max">
            <AlertCircle className="h-3.5 w-3.5" />
            <span>Demo Data Mode Active (History is Empty)</span>
          </div>
        )}
      </div>

      {/* Grid of counter cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        {/* Card 1: Total volume */}
        <div className="rounded-2xl border border-border bg-card-bg p-6 shadow-sm">
          <span className="text-xs font-bold text-muted uppercase tracking-wider block mb-1">
            Total Diagnoses
          </span>
          <span className="text-4xl font-extrabold text-foreground tracking-tight block my-2">
            {totalDiagnoses}
          </span>
          <span className="text-xs text-muted flex items-center gap-1">
            <Library className="h-3.5 w-3.5" />
            <span>Diagnoses processed since deployment</span>
          </span>
        </div>

        {/* Card 2: Average confidence */}
        <div className="rounded-2xl border border-border bg-card-bg p-6 shadow-sm">
          <span className="text-xs font-bold text-muted uppercase tracking-wider block mb-1">
            Average Confidence
          </span>
          <span className="text-4xl font-extrabold text-primary tracking-tight block my-2">
            {avgConfidence}%
          </span>
          <span className="text-xs text-muted flex items-center gap-1">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>Mean precision score of neural net predictions</span>
          </span>
        </div>

        {/* Card 3: Critical cases */}
        <div className="rounded-2xl border border-border bg-card-bg p-6 shadow-sm">
          <span className="text-xs font-bold text-muted uppercase tracking-wider block mb-1">
            Critical Alerts
          </span>
          <span className="text-4xl font-extrabold text-red-500 tracking-tight block my-2">
            {criticalCases}
          </span>
          <span className="text-xs text-muted flex items-center gap-1">
            <BarChart3 className="h-3.5 w-3.5" />
            <span>High/Critical severity pathogens flagged</span>
          </span>
        </div>
      </div>

      {/* Grid of Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Chart 1: Disease distribution (Pie) */}
        <div className="rounded-2xl border border-border bg-card-bg p-6 shadow-sm flex flex-col h-[400px]">
          <h3 className="text-base font-bold text-foreground mb-4 flex items-center gap-2">
            <PieIcon className="h-4.5 w-4.5 text-primary" />
            <span>Pathogen Distribution Profile</span>
          </h3>
          <div className="flex-1 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="47%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`}
                  outerRadius={105}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ background: "var(--card-bg)", borderColor: "var(--border)", borderRadius: "12px", color: "var(--foreground)" }} 
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Healthy vs Diseased (Bar) */}
        <div className="rounded-2xl border border-border bg-card-bg p-6 shadow-sm flex flex-col h-[400px]">
          <h3 className="text-base font-bold text-foreground mb-4 flex items-center gap-2">
            <BarChart3 className="h-4.5 w-4.5 text-primary" />
            <span>Healthy vs. Diseased Ratio</span>
          </h3>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barData}
                margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="name" stroke="var(--muted)" />
                <YAxis stroke="var(--muted)" allowDecimals={false} />
                <Tooltip
                  cursor={{ fill: "transparent" }}
                  contentStyle={{ background: "var(--card-bg)", borderColor: "var(--border)", borderRadius: "12px", color: "var(--foreground)" }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {barData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Confidence Trend (Line) - full width span */}
        <div className="lg:col-span-2 rounded-2xl border border-border bg-card-bg p-6 shadow-sm flex flex-col h-[350px]">
          <h3 className="text-base font-bold text-foreground mb-4 flex items-center gap-2">
            <TrendingUp className="h-4.5 w-4.5 text-primary" />
            <span>Confidence Level Progress Trend</span>
          </h3>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={lineData}
                margin={{ top: 10, right: 30, left: -20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="date" stroke="var(--muted)" />
                <YAxis stroke="var(--muted)" domain={[50, 100]} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-card-bg border border-border p-3 rounded-xl shadow-lg text-xs">
                          <p className="font-bold text-foreground">{data.date}</p>
                          <p className="text-primary mt-1">Disease: {data.disease}</p>
                          <p className="text-foreground mt-0.5">Confidence: {payload[0].value}%</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="confidence"
                  stroke="#10B981"
                  strokeWidth={3}
                  activeDot={{ r: 8 }}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
