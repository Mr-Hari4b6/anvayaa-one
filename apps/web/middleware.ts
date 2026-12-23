import { NextRequest, NextResponse } from "next/server";
// Temporary shared password until company sign-in is added. Production stays locked if unset.
export function middleware(req: NextRequest) {
  const pass = process.env.SITE_PASSWORD;
  if (!pass) return process.env.NODE_ENV === "production" ? new NextResponse("SITE_PASSWORD is not set", { status: 503 }) : NextResponse.next();
  if (req.headers.get("authorization") === "Basic " + btoa("anvayaa:" + pass)) return NextResponse.next();
  return new NextResponse("Sign in required", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="Anvayaa One"' } });
}
