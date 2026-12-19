import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const MAX_BODY_CHARS = 25_000;
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 10;

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

const LeadPayloadSchema = z.object({
  email: z.string().email().max(200),
  company: z.string().max(200).optional(),
  role: z.string().max(120).optional(),
  spendBand: z.string().max(80).optional(),
  currentMonthlySpend: z.number().nonnegative().finite(),
  monthlySavings: z.number().nonnegative().finite(),
  lines: z.array(z.unknown()).max(50).optional(),
});

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const current = rateBuckets.get(ip);
  if (!current || now > current.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (current.count >= MAX_PER_WINDOW) return false;
  current.count += 1;
  return true;
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!checkRateLimit(ip)) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const rawText = await req.text();
  if (rawText.length > MAX_BODY_CHARS) {
    return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  }

  let json: unknown;
  try {
    json = JSON.parse(rawText);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = LeadPayloadSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid lead payload", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const reportId = crypto.randomUUID().slice(0, 8);
  const origin = req.nextUrl.origin;
  const shareUrl = `${origin}/r/${reportId}`;

  // 1. Persist report in Supabase/Postgres/Neon/D1 (keep email/company private; never expose on /r/[id])
  // 2. Send transactional email via Resend/Postmark/SES using server-only env vars

  return NextResponse.json({ id: reportId, shareUrl }, { status: 201 });
}
