import { NextRequest, NextResponse } from "next/server";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const emailAttempts = new Map<string, number[]>();

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const recent = (emailAttempts.get(ip) || []).filter((time) => now - time < 60 * 60 * 1000);
  if (recent.length >= 5) return NextResponse.json({ error: "Too many email requests. Try again later." }, { status: 429 });
  recent.push(now); emailAttempts.set(ip, recent);
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  const { email, name, shareUrl } = body as Record<string, unknown>;
  const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  const cleanName = typeof name === "string" ? name.trim().slice(0, 100) : "there";
  const url = typeof shareUrl === "string" ? shareUrl : "";
  const base = request.nextUrl.origin;
  if (!emailPattern.test(cleanEmail) || cleanEmail.length > 254) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  if (!url || !url.startsWith(`${base}/report/`) || url.length > 500) return NextResponse.json({ error: "Create a valid report link first." }, { status: 400 });

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) return NextResponse.json({ error: "Email delivery is not configured yet. Add RESEND_API_KEY and RESEND_FROM_EMAIL to .env.local." }, { status: 503 });

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [cleanEmail],
        subject: "Your TokenPilot LLM cost report",
        html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#29251f"><h2>Your TokenPilot report is ready</h2><p>Hi ${escapeHtml(cleanName)},</p><p>Your LLM cost optimization report is ready to view and share.</p><p><a href="${escapeHtml(url)}" style="display:inline-block;padding:12px 18px;background:#735b4a;color:#fff;text-decoration:none;border-radius:8px">View your report</a></p><p style="font-size:12px;color:#777">This link contains cost estimates and recommendations, not contact details.</p></div>`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return NextResponse.json({ error: "Email provider could not send the message. Check your Resend sender/domain configuration." }, { status: 502 });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Email delivery failed. Please try again." }, { status: 502 });
  }
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]!);
}
