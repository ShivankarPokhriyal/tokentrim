"use client";

import React, { useEffect, useMemo, useState } from "react";
import { z } from "zod";

type Provider =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "open_weight";

type TaskType =
  | "chat"
  | "classification_extraction"
  | "summarisation"
  | "code_generation"
  | "rag_qa"
  | "agentic";

type QualityReq =
  | "must_stay_frontier"
  | "good_enough"
  | "cheapest_that_works";

export interface WorkloadLine {
  id: string;
  label: string;
  provider: Provider;
  model: string;
  monthlyRequests: number;
  inputTokens: number;
  outputTokens: number;
  taskType: TaskType;
  qualityReq: QualityReq;
  cachedPrefixShare: number;
  batchableShare: number;
  inferred: boolean;
}

const STORAGE_KEY = "tokentrim_workload_lines_v1";

const DEFAULT_LINES: WorkloadLine[] = [
  {
    id: "line-support-bot",
    label: "Support chat bot",
    provider: "openai",
    model: "gpt-4o",
    monthlyRequests: 40_000,
    inputTokens: 1800,
    outputTokens: 450,
    taskType: "chat",
    qualityReq: "good_enough",
    cachedPrefixShare: 0.55,
    batchableShare: 0.05,
    inferred: false,
  },
  {
    id: "line-nightly-tagger",
    label: "Nightly ticket tagging",
    provider: "openai",
    model: "gpt-4o",
    monthlyRequests: 200_000,
    inputTokens: 600,
    outputTokens: 120,
    taskType: "classification_extraction",
    qualityReq: "cheapest_that_works",
    cachedPrefixShare: 0.3,
    batchableShare: 0.9,
    inferred: false,
  },
];

const MODEL_OPTIONS: Record<Provider, { flagship: string; mid: string; small: string }> = {
  openai: { flagship: "gpt-4o", mid: "gpt-4o-mini", small: "gpt-4.1-nano" },
  anthropic: { flagship: "claude-sonnet-4", mid: "claude-haiku-3-5", small: "claude-haiku-3" },
  google: { flagship: "gemini-2.5-pro", mid: "gemini-2.5-flash", small: "gemini-2.5-flash-lite" },
  mistral: { flagship: "mistral-large", mid: "mistral-medium", small: "mistral-small" },
  deepseek: { flagship: "deepseek-reasoner", mid: "deepseek-chat", small: "deepseek-lite" },
  open_weight: { flagship: "llama-3.3-70b", mid: "llama-3.1-8b", small: "llama-3.2-3b" },
};

const IntakeLineSchema = z.object({
  label: z.string().min(1).default("Imported workload"),
  provider: z
    .enum(["openai", "anthropic", "google", "mistral", "deepseek", "open_weight"])
    .default("openai"),
  model: z.string().min(1).default("gpt-4o"),
  monthlyRequests: z.number().nonnegative().default(10_000),
  inputTokens: z.number().nonnegative().default(800),
  outputTokens: z.number().nonnegative().default(300),
  taskType: z
    .enum([
      "chat",
      "classification_extraction",
      "summarisation",
      "code_generation",
      "rag_qa",
      "agentic",
    ])
    .default("chat"),
  qualityReq: z
    .enum(["must_stay_frontier", "good_enough", "cheapest_that_works"])
    .default("good_enough"),
  cachedPrefixShare: z.number().min(0).max(1).default(0.2),
  batchableShare: z.number().min(0).max(1).default(0),
});

function loadInitialLines(): WorkloadLine[] {
  if (typeof window === "undefined") return DEFAULT_LINES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_LINES;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_LINES;

    const valid: WorkloadLine[] = [];
    for (let i = 0; i < parsed.length; i += 1) {
      const item = parsed[i];
      const res = IntakeLineSchema.safeParse(item);
      if (!res.success) continue;
      const rawId = (item as { id?: unknown } | null)?.id;
      const rawInferred = (item as { inferred?: unknown } | null)?.inferred;
      valid.push({
        id: typeof rawId === "string" && rawId.length > 0 ? rawId : `line-${i}`,
        ...res.data,
        inferred: Boolean(rawInferred),
      });
    }

    return valid.length > 0 ? valid : DEFAULT_LINES;
  } catch {
    return DEFAULT_LINES;
  }
}

function estimateLineSpend(line: WorkloadLine) {
  const baseBlendedPer1M =
    line.qualityReq === "must_stay_frontier"
      ? 6.0
      : line.qualityReq === "good_enough"
        ? 3.5
        : 2.2;

  const totalTokensM =
    (line.monthlyRequests * (line.inputTokens + line.outputTokens)) / 1_000_000;
  const currentMonthly = totalTokensM * baseBlendedPer1M;

  const routingOrDowngradeFactor =
    line.qualityReq === "must_stay_frontier" ? 0.85 : 0.45;
  const afterRouting = currentMonthly * routingOrDowngradeFactor;
  const cacheFactor = 1 - line.cachedPrefixShare * 0.25;
  const afterCache = afterRouting * cacheFactor;
  const batchFactor = 1 - line.batchableShare * 0.2;
  const afterBatch = afterCache * batchFactor;
  const committedMonthly = afterBatch * 0.8;

  const monthlySavings = Math.max(0, currentMonthly - committedMonthly);
  const recommendedModel =
    line.qualityReq === "must_stay_frontier"
      ? `${MODEL_OPTIONS[line.provider].flagship} (routed)`
      : MODEL_OPTIONS[line.provider].small;

  return {
    currentMonthly,
    committedMonthly,
    monthlySavings,
    recommendedModel,
  };
}

export default function HomePage() {
  const [lines, setLines] = useState<WorkloadLine[]>(loadInitialLines);
  const [plainEnglish, setPlainEnglish] = useState("");
  const [intakeStatus, setIntakeStatus] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);

  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [leadStatus, setLeadStatus] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Ignore storage quota errors
    }
  }, [lines]);

  const totals = useMemo(() => {
    const rows = lines.map((line) => ({
      line,
      ...estimateLineSpend(line),
    }));
    const currentMonthly = rows.reduce((sum, r) => sum + r.currentMonthly, 0);
    const optimizedMonthly = rows.reduce((sum, r) => sum + r.committedMonthly, 0);
    const monthlySavings = Math.max(0, currentMonthly - optimizedMonthly);
    return {
      rows,
      currentMonthly,
      optimizedMonthly,
      monthlySavings,
      annualSavings: monthlySavings * 12,
    };
  }, [lines]);

  async function handlePlainEnglishIntake() {
    if (!plainEnglish.trim()) {
      setIntakeStatus("Pehle apna workload describe karein ya manual form use karein.");
      return;
    }
    setIsParsing(true);
    setIntakeStatus(null);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: plainEnglish }),
      });
      if (!res.ok) {
        throw new Error(`Intake failed (${res.status})`);
      }
      const data: unknown = await res.json();
      const parsedLines = z.array(IntakeLineSchema).safeParse(
        (data as { lines?: unknown }).lines,
      );
      if (!parsedLines.success || parsedLines.data.length === 0) {
        throw new Error("Invalid structured intake response");
      }
      setLines(
        parsedLines.data.map((item, i) => ({
          id: `intake-${Date.now()}-${i}`,
          ...item,
          inferred: true,
        })),
      );
      setIntakeStatus("Fields extracted — review aur edit karke save/share karein.");
    } catch {
      setIntakeStatus(
        "AI intake unavailable ya timeout hua. Manual workload form abhi bhi active hai.",
      );
    } finally {
      setIsParsing(false);
    }
  }

  function addLine() {
    setLines((prev) => [
      ...prev,
      {
        id: `line-${Date.now()}`,
        label: "New workload line",
        provider: "anthropic",
        model: MODEL_OPTIONS.anthropic.flagship,
        monthlyRequests: 25_000,
        inputTokens: 1000,
        outputTokens: 300,
        taskType: "rag_qa",
        qualityReq: "good_enough",
        cachedPrefixShare: 0.25,
        batchableShare: 0,
        inferred: false,
      },
    ]);
  }

  function updateLine<K extends keyof WorkloadLine>(
    id: string,
    key: K,
    value: WorkloadLine[K],
  ) {
    setLines((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [key]: value } : item)),
    );
  }

  function removeLine(id: string) {
    setLines((prev) => (prev.length > 1 ? prev.filter((item) => item.id !== id) : prev));
  }

  async function handleSaveReport(e: React.FormEvent) {
    e.preventDefault();
    setLeadStatus(null);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          company: company || undefined,
          role: role || undefined,
          currentMonthlySpend: totals.currentMonthly,
          monthlySavings: totals.monthlySavings,
          lines,
        }),
      });
      if (!res.ok) {
        setLeadStatus("Report save nahi ho saka. Rate limit ya email check karein.");
        return;
      }
      const payload = (await res.json()) as { id?: string; shareUrl?: string };
      if (payload.shareUrl) {
        setShareUrl(payload.shareUrl);
      } else if (payload.id) {
        setShareUrl(`${window.location.origin}/r/${payload.id}`);
      }
      setLeadStatus("Report saved! Public share link (email/company stripped) ready hai.");
    } catch {
      setLeadStatus("Network error while saving report.");
    }
  }

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-10">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Meterline · LLM Cost Optimizer
        </p>
        <h1 className="text-3xl font-bold tracking-tight">
          Stop overpaying frontier models for every prompt.
        </h1>
        <p className="text-sm text-slate-600">
          No login required. Enter workloads manually or describe them in plain English to see
          deterministic savings across downgrade, caching, batching, routing, and 20% committed
          capacity.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border p-4">
          <div className="text-xs text-slate-500">Current monthly spend</div>
          <div className="mt-1 text-2xl font-bold">
            ${totals.currentMonthly.toFixed(2)}
          </div>
        </div>
        <div className="rounded-xl border p-4">
          <div className="text-xs text-slate-500">Optimized monthly spend</div>
          <div className="mt-1 text-2xl font-bold">
            ${totals.optimizedMonthly.toFixed(2)}
          </div>
        </div>
        <div className="rounded-xl border p-4">
          <div className="text-xs text-slate-500">Potential annual savings</div>
          <div className="mt-1 text-2xl font-bold text-emerald-700">
            ${totals.annualSavings.toFixed(0)}/yr
          </div>
        </div>
      </section>

      {totals.monthlySavings >= 1000 && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm">
          <strong>High-savings workload (${totals.monthlySavings.toFixed(0)}/mo):</strong>{" "}
          Meterline committed capacity + routing gateway can capture this recurring spend.
        </div>
      )}

      {totals.monthlySavings < 50 && (
        <div className="rounded-xl border bg-slate-50 p-4 text-sm">
          <strong>Already efficient setup:</strong> Savings under $50/mo — we won&apos;t invent
          fake savings. Save your report below for price-drop alerts.
        </div>
      )}

      <section className="space-y-3 rounded-xl border p-5">
        <h2 className="text-lg font-semibold">Plain-English Workload Intake</h2>
        <textarea
          className="w-full rounded-lg border p-3 text-sm"
          rows={3}
          placeholder="Example: We run a support bot on GPT-4o (~40k chats/mo, long system prompt) and a nightly job tagging 200k tickets."
          value={plainEnglish}
          onChange={(e) => setPlainEnglish(e.target.value)}
        />
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handlePlainEnglishIntake}
            disabled={isParsing}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {isParsing ? "Extracting..." : "Extract Workload Lines"}
          </button>
          {intakeStatus && <span className="text-sm text-slate-600">{intakeStatus}</span>}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Workload Lines</h2>
          <button
            type="button"
            onClick={addLine}
            className="rounded-lg border px-3 py-1.5 text-sm font-medium"
          >
            + Add line
          </button>
        </div>

        <div className="space-y-3">
          {totals.rows.map(({ line, currentMonthly, monthlySavings, recommendedModel }) => (
            <div key={line.id} className="space-y-3 rounded-xl border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <input
                    className="rounded border px-2 py-1 text-sm font-medium"
                    value={line.label}
                    onChange={(e) => updateLine(line.id, "label", e.target.value)}
                  />
                  {line.inferred && (
                    <span className="rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-900">
                      Inferred
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => removeLine(line.id)}
                  className="text-xs text-rose-600 hover:underline"
                >
                  Remove
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-4">
                <label className="text-xs">
                  Provider
                  <select
                    className="mt-1 w-full rounded border p-1.5 text-sm"
                    value={line.provider}
                    onChange={(e) => {
                      const p = e.target.value as Provider;
                      updateLine(line.id, "provider", p);
                      updateLine(line.id, "model", MODEL_OPTIONS[p].flagship);
                    }}
                  >
                    <option value="openai">OpenAI</option>
                    <option value="anthropic">Anthropic</option>
                    <option value="google">Google (Gemini)</option>
                    <option value="mistral">Mistral</option>
                    <option value="deepseek">DeepSeek</option>
                    <option value="open_weight">Open-weight (Llama)</option>
                  </select>
                </label>

                <label className="text-xs">
                  Requests / month
                  <input
                    type="number"
                    min={0}
                    className="mt-1 w-full rounded border p-1.5 text-sm"
                    value={line.monthlyRequests}
                    onChange={(e) =>
                      updateLine(line.id, "monthlyRequests", Number(e.target.value) || 0)
                    }
                  />
                </label>

                <label className="text-xs">
                  Task type
                  <select
                    className="mt-1 w-full rounded border p-1.5 text-sm"
                    value={line.taskType}
                    onChange={(e) =>
                      updateLine(line.id, "taskType", e.target.value as TaskType)
                    }
                  >
                    <option value="chat">Chat</option>
                    <option value="classification_extraction">Classification / Extraction</option>
                    <option value="summarisation">Summarisation</option>
                    <option value="code_generation">Code generation</option>
                    <option value="rag_qa">RAG / Q&amp;A</option>
                    <option value="agentic">Agentic / multi-step</option>
                  </select>
                </label>

                <label className="text-xs">
                  Quality requirement
                  <select
                    className="mt-1 w-full rounded border p-1.5 text-sm"
                    value={line.qualityReq}
                    onChange={(e) =>
                      updateLine(line.id, "qualityReq", e.target.value as QualityReq)
                    }
                  >
                    <option value="must_stay_frontier">Must stay frontier</option>
                    <option value="good_enough">Good enough is fine</option>
                    <option value="cheapest_that_works">Cheapest that works</option>
                  </select>
                </label>
              </div>

              <div className="flex flex-wrap justify-between gap-2 border-t pt-2 text-xs text-slate-600">
                <span>
                  {line.model} (${currentMonthly.toFixed(2)}/mo) →{" "}
                  <strong>{recommendedModel}</strong>
                </span>
                <span className="font-medium text-emerald-700">
                  Est. savings: ${monthlySavings.toFixed(2)}/mo
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3 rounded-xl border p-5">
        <h2 className="text-lg font-semibold">Save &amp; Share Report</h2>
        <form onSubmit={handleSaveReport} className="grid gap-3 sm:grid-cols-4">
          <input
            type="email"
            required
            placeholder="you@company.com"
            className="rounded-lg border px-3 py-2 text-sm"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="text"
            placeholder="Company (optional)"
            className="rounded-lg border px-3 py-2 text-sm"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
          <input
            type="text"
            placeholder="Role (optional)"
            className="rounded-lg border px-3 py-2 text-sm"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          />
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
          >
            Save &amp; Get Share Link
          </button>
        </form>
        {leadStatus && <p className="text-sm text-slate-700">{leadStatus}</p>}
        {shareUrl && (
          <p className="text-sm">
            Public report:{" "}
            <a className="underline" href={shareUrl}>
              {shareUrl}
            </a>
          </p>
        )}
      </section>
    </main>
  );
}