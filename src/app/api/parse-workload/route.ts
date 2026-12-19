import { NextRequest, NextResponse } from 'next/server';
import { IntakeResponseSchema } from '@/lib/schema';

const ipHits = new Map<string, { count: number; resetAt: number }>();
let dailySpendUSD = 0;
let spendResetDay = new Date().getUTCDate();
const DAILY_CAP_USD = 5.0;

export async function POST(req: NextRequest) {
  const today = new Date().getUTCDate();
  if (today !== spendResetDay) {
    dailySpendUSD = 0;
    spendResetDay = today;
  }

  if (dailySpendUSD >= DAILY_CAP_USD) {
    return NextResponse.json(
      { error: 'Daily AI intake cap ($5/day) reached. Please use the manual form below.' },
      { status: 429 }
    );
  }

  const ip = req.headers.get('x-forwarded-for') || 'unknown';
  const now = Date.now();
  const record = ipHits.get(ip);
  if (record && record.resetAt > now && record.count >= 10) {
    return NextResponse.json(
      { error: 'Rate limit exceeded (10 requests/hour). Please fill the form manually.' },
      { status: 429 }
    );
  }
  ipHits.set(ip, {
    count: (record?.count || 0) + 1,
    resetAt: record?.resetAt || now + 3600_000,
  });

  try {
    const body = await req.json();
    const description = body?.description;

    if (!description || typeof description !== 'string' || description.trim().length < 5) {
      return NextResponse.json(
        { error: 'Please describe your workload or use the manual form below.' },
        { status: 400 }
      );
    }

    if (description.length > 1000) {
      return NextResponse.json(
        { error: 'Description must be 1,000 characters or fewer.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'AI intake key not configured. Switched to manual workload editor.' },
        { status: 503 }
      );
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: `You extract LLM API workloads from plain English into JSON:
{
"lines": [
{
  "name": "string",
  "provider": "openai" | "anthropic" | "google" | "mistral" | "deepseek" | "groq",
  "modelId": "string",
  "requestsPerMonth": number,
  "avgInputTokens": number,
  "avgOutputTokens": number,
  "taskType": "chat" | "classification" | "summarisation" | "code_generation" | "rag_qa" | "agentic",
  "qualityRequirement": "must_stay_frontier" | "good_enough" | "cheapest_that_works",
  "repeatedPrefixShare": number,
  "batchableShare": number,
  "inferredFields": ["string"]
}
]
}
Set repeatedPrefixShare and batchableShare between 0 and 1. Put any guessed numbers/fields in inferredFields.`,
          },
          { role: 'user', content: description },
        ],
      }),
    });

    dailySpendUSD += 0.002;

    if (!response.ok) {
      return NextResponse.json(
        { error: 'AI intake failed. Please enter your workload details manually.' },
        { status: 502 }
      );
    }

    const data = await response.json();
    const rawContent = data?.choices?.[0]?.message?.content;
    const parsedJson = JSON.parse(rawContent);
    const validated = IntakeResponseSchema.safeParse(parsedJson);

    if (!validated.success) {
      return NextResponse.json(
        { error: 'AI output did not match expected schema. Please edit manually below.' },
        { status: 422 }
      );
    }

    return NextResponse.json({ lines: validated.data.lines });
  } catch {
    return NextResponse.json(
      { error: 'Could not parse description. Switched to manual form.' },
      { status: 500 }
    );
  }
}