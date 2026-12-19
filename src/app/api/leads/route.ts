import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";

const leadAttempts = new Map<string, number[]>();

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const recent = (leadAttempts.get(ip) || []).filter((time) => now - time < 60 * 60 * 1000);
  if (recent.length >= 10) return NextResponse.json({ error: "Too many submissions. Please try again later." }, { status: 429 });
  recent.push(now);
  leadAttempts.set(ip, recent);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid lead details." }, { status: 400 });
  }

  const { name, email, company, consent } = body as Record<string, unknown>;
  const cleanName = typeof name === "string" ? name.trim() : "";
  const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  const cleanCompany = typeof company === "string" ? company.trim().slice(0, 120) : null;

  if (cleanName.length < 2 || cleanName.length > 100) {
    return NextResponse.json({ error: "Name must be 2–100 characters." }, { status: 400 });
  }
  if (cleanEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (consent !== true) {
    return NextResponse.json({ error: "Consent is required." }, { status: 400 });
  }

  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
      .from("optimizer_leads")
      .insert({ name: cleanName, email: cleanEmail, company: cleanCompany, consent: true });

    if (error) throw error;
    return NextResponse.json({ success: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to save your details right now." }, { status: 502 });
  }
}
