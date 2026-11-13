import { NextResponse } from "next/server";
import { COOKIE_NAME, participantByToken } from "@/lib/auth";

// Hinter Caddy ist req.url "http://localhost:3090/…" → Redirects relativ zur öffentlichen Basis-URL bauen.
function base(req: Request) {
  return process.env.BOARD_BASE_URL || new URL(req.url).origin;
}

// Login-CSRF: fremde Seiten dürfen kein (eigenes) Token per Formular-POST als Cookie setzen.
function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (origin) return origin === new URL(base(req)).origin;
  return req.headers.get("sec-fetch-site") !== "cross-site";
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return new NextResponse("forbidden", { status: 403 });
  const form = await req.formData();
  const token = String(form.get("token") ?? "").trim();
  const me = participantByToken(token);
  if (!me) return NextResponse.redirect(`${base(req)}/login?error=1`, 303);
  const res = NextResponse.redirect(`${base(req)}/`, 303);
  res.cookies.set(COOKIE_NAME, token, { httpOnly: true, sameSite: "lax", secure: base(req).startsWith("https:"), path: "/", maxAge: 60 * 60 * 24 * 30 });
  return res;
}
