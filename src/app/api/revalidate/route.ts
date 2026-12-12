import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import crypto from "crypto";

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(request: NextRequest) {
  const expected = process.env.REVALIDATE_SECRET;
  if (!expected || expected === "change-me-to-a-long-random-string") {
    return NextResponse.json(
      { ok: false, error: "REVALIDATE_SECRET belum dikonfigurasi di server." },
      { status: 500 }
    );
  }

  const authHeader = request.headers.get("authorization") ?? "";
  const bearer = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const headerSecret = request.headers.get("x-revalidate-secret")?.trim() ?? "";
  const provided = bearer || headerSecret;

  if (!provided || !safeEqual(provided, expected)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  let path = "/";
  try {
    const body = (await request.json()) as { path?: string };
    if (body?.path && typeof body.path === "string" && body.path.startsWith("/")) {
      path = body.path;
    }
  } catch {
    // empty JSON body is fine; defaults to "/"
  }

  revalidatePath(path);

  return NextResponse.json({
    ok: true,
    revalidated: true,
    path,
    now: new Date().toISOString(),
  });
}
