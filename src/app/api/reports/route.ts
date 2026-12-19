import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";

const allowedKeys = new Set([
  "generatedAt", "currency", "currentMonthlyCost", "optimizedMonthlyCost",
  "monthlySavings", "annualSavings", "workloads", "recommendations", "savingsBreakdown",
]);

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "A report object is required." }, { status: 400 });
  }

  const input = (body as Record<string, unknown>).report;
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return NextResponse.json({ error: "A report object is required." }, { status: 400 });
  }

  // Persist only explicitly approved report fields; never accept contact details.
  const report = Object.fromEntries(
    Object.entries(input as Record<string, unknown>).filter(([key]) => allowedKeys.has(key)),
  );
  if (Object.keys(report).length < 3 || JSON.stringify(report).length > 15_000) {
    return NextResponse.json({ error: "Report is incomplete or too large." }, { status: 400 });
  }

  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
      .from("optimizer_reports")
      .insert({ report, expires_at: null })
      .select("share_id")
      .single();

    if (error) throw error;
    const origin = request.nextUrl.origin;
    return NextResponse.json({
      success: true,
      shareId: data.share_id,
      shareUrl: `${origin}/report/${data.share_id}`,
    }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to create a share link right now." }, { status: 502 });
  }
}
