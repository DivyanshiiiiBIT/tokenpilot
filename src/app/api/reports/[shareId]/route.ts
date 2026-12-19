import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";

export async function GET(_request: NextRequest, context: { params: Promise<{ shareId: string }> }) {
  const { shareId } = await context.params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(shareId)) {
    return NextResponse.json({ error: "Report not found." }, { status: 404 });
  }

  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
      .from("optimizer_reports")
      .select("report, created_at, expires_at")
      .eq("share_id", shareId)
      .maybeSingle();

    if (error || !data || (data.expires_at && new Date(data.expires_at) <= new Date())) {
      return NextResponse.json({ error: "Report not found or expired." }, { status: 404 });
    }

    return NextResponse.json(data, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
    });
  } catch {
    return NextResponse.json({ error: "Unable to retrieve report." }, { status: 502 });
  }
}
