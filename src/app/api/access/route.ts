import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import crypto from "crypto";

const COOKIE_NAME = "campus_lane_access";

function hashCode(code: string): string {
  return crypto.createHash("sha256").update(`campus-lane:${code}`).digest("hex");
}

export async function POST(request: Request) {
  const configured = process.env.ACCESS_CODE?.trim();
  if (!configured) {
    return NextResponse.json({ ok: true });
  }

  let submitted = "";
  try {
    const body = (await request.json()) as { code?: unknown };
    submitted = typeof body.code === "string" ? body.code.trim() : "";
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }

  if (submitted !== configured) {
    return NextResponse.json(
      { ok: false, error: "Incorrect access code. Please try again." },
      { status: 401 }
    );
  }

  const jar = await cookies();
  jar.set(COOKIE_NAME, hashCode(configured), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return NextResponse.json({ ok: true });
}
