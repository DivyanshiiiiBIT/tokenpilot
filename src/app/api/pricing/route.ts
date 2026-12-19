import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";


export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    return NextResponse.json(
      { error: "Supabase configuration is missing." },
      { status: 500 }
    );
  }

  const supabase = createClient(url, key);

  const { data, error } = await supabase
    .from("pricing_snapshots")
    .select(`
        id,
        input_price,
        output_price,
      cache_read_price,
      cache_write_price,
      batch_discount,
      batch_input_price,
      batch_output_price,
      currency,
      source_url,
     checked_at,
     effective_from,
     effective_until,
      model_catalog!inner(
       provider,
      model_id,
       display_name,
      quality_tier,
      quality_by_task

    )

    `)
    .eq("status", "verified")
    .eq("model_catalog.active", true)
    .order("checked_at", { ascending: false })
    .limit(500);

  if (error) {
    return NextResponse.json(
      { error: "Unable to retrieve pricing data." },
      { status: 502 }
    );
  }

  return NextResponse.json(
    { data, count: data.length },
    { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } }
  );
}
