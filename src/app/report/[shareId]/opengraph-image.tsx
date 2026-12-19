import { ImageResponse } from "next/og";
import { createSupabaseServerClient } from "@/lib/supabase-server";

export const alt = "TokenPilot LLM cost optimization report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({ params }: { params: Promise<{ shareId: string }> }) {
  const { shareId } = await params;
  let savings = "Your savings";
  if (/^[0-9a-f-]{36}$/i.test(shareId)) {
    try {
      const supabase = createSupabaseServerClient();
      const { data } = await supabase.from("optimizer_reports").select("report").eq("share_id", shareId).maybeSingle();
      const amount = data?.report?.monthlySavings;
      if (typeof amount === "number" && Number.isFinite(amount)) savings = `$${amount.toLocaleString("en-US", { maximumFractionDigits: 0 })}/mo`;
    } catch { /* Keep the generic image when a report cannot be loaded. */ }
  }
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#f3eee7", color: "#342b25", fontFamily: "Arial" }}>
      <div style={{ display: "flex", fontSize: 28, letterSpacing: 5, color: "#806b5a" }}>TOKENPILOT · COST INTELLIGENCE</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ fontSize: 42 }}>Estimated monthly savings</div>
        <div style={{ fontSize: 100, fontWeight: 700 }}>{savings}</div>
        <div style={{ fontSize: 26, color: "#74665b" }}>A smarter way to run your LLM workloads.</div>
      </div>
      <div style={{ display: "flex", fontSize: 22, color: "#806b5a" }}>tokenpilot · Shared optimization report</div>
    </div>,
    size,
  );
}
