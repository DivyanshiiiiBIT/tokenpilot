import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase-server";

export const instant = false;

type Report = {
  currency?: string;
  currentMonthlyCost?: number;
  optimizedMonthlyCost?: number;
  monthlySavings?: number;
  annualSavings?: number;
  generatedAt?: string;
};

async function getReport(shareId: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(shareId)) return null;
  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase.from("optimizer_reports")
      .select("report, expires_at").eq("share_id", shareId).maybeSingle();
    if (error || !data || (data.expires_at && new Date(data.expires_at) <= new Date())) return null;
    return data.report as Report;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ shareId: string }> }): Promise<Metadata> {
  const { shareId } = await params;
  const report = await getReport(shareId);
  return {
    title: report ? "Shared LLM Cost Report | TokenPilot" : "Report Not Found | TokenPilot",
    description: report ? "A shared TokenPilot LLM cost optimization summary." : "This report is unavailable.",
    openGraph: { title: "Shared LLM Cost Report | TokenPilot", description: "LLM cost optimization summary.", images: [`/report/${shareId}/opengraph-image`] },
    twitter: { card: "summary_large_image", title: "Shared LLM Cost Report | TokenPilot", description: "LLM cost optimization summary.", images: [`/report/${shareId}/opengraph-image`] },
  };
}

function money(value: number | undefined, currency: string) {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 2 }).format(value);
}

export default async function SharedReportPage({ params }: { params: Promise<{ shareId: string }> }) {
  const { shareId } = await params;
  const report = await getReport(shareId);
  if (!report) notFound();
  const currency = report.currency || "USD";
  const metrics = [
    ["Current monthly spend", money(report.currentMonthlyCost, currency)],
    ["Optimized monthly spend", money(report.optimizedMonthlyCost, currency)],
    ["Monthly savings", money(report.monthlySavings, currency)],
    ["Annual savings", money(report.annualSavings, currency)],
  ];

  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-500">TokenPilot · Shared report</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">LLM cost optimization summary</h1>
      <p className="mt-3 text-sm text-gray-500">This report contains optimization estimates, not a guarantee of future spend.</p>
      <section className="mt-10 grid gap-4 sm:grid-cols-2">
        {metrics.map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-gray-200 p-6">
            <p className="text-sm text-gray-500">{label}</p>
            <p className="mt-2 text-2xl font-semibold">{value}</p>
          </div>
        ))}
      </section>
      <p className="mt-8 text-xs text-gray-500">Share ID: {shareId}</p>
    </main>
  );
}
