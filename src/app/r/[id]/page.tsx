import React, { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import fs from 'node:fs/promises';
import path from 'node:path';

interface PublicReportData {
  id: string;
  createdAt: string;
  totals: {
    currentMonthly: number;
    withMeterlineMonthly: number;
    monthlySavings: number;
    annualSavings: number;
    savingsPct: number;
  };
  results: {
    lineId: string;
    lineName: string;
    currentModel: { name: string };
    recommendedModel: { name: string };
    currentMonthlyCost: number;
    withMeterlineMonthlyCost: number;
    reason: string;
  }[];
}

async function getPublicReport(id: string): Promise<PublicReportData | null> {
  if (!/^[a-zA-Z0-9_-]{4,24}$/.test(id)) return null;
  try {
    const filePath = path.join(process.cwd(), '.data', 'reports', `${id}.json`);
    const raw = await fs.readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed.publicReport || null;
  } catch {
    return null;
  }
}

async function ReportContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await getPublicReport(id);
  if (!report) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header className="flex flex-wrap items-center justify-between border-b border-zinc-800 pb-5 gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
            TokenTrim Public Audit · #{report.id}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1">
            Potential Savings: ${report.totals.annualSavings.toLocaleString('en-US', { maximumFractionDigits: 0 })}/yr ({report.totals.savingsPct}% reduction)
          </h1>
        </div>
        <Link
          href="/"
          className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold px-4 py-2 rounded-lg text-sm"
        >
          Run Your Own Audit
        </Link>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl">
          <p className="text-xs text-zinc-400">Current Monthly Spend</p>
          <p className="text-2xl font-bold mt-1">
            ${report.totals.currentMonthly.toFixed(2)}
          </p>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl">
          <p className="text-xs text-zinc-400">Optimized Monthly (w/ Meterline 20%)</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">
            ${report.totals.withMeterlineMonthly.toFixed(2)}
          </p>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl">
          <p className="text-xs text-zinc-400">Monthly Savings</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">
            ${report.totals.monthlySavings.toFixed(2)}/mo
          </p>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Anonymized Workload Breakdown</h2>
        {report.results?.map((item) => (
          <div
            key={item.lineId}
            className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-1.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold">{item.lineName}</span>
              <span className="text-xs text-emerald-300 bg-zinc-950 px-2.5 py-1 rounded-full border border-zinc-800">
                {item.currentModel?.name} (${item.currentMonthlyCost?.toFixed(2)}) -&gt; {item.recommendedModel?.name} (${item.withMeterlineMonthlyCost?.toFixed(2)})
              </span>
            </div>
            <p className="text-xs text-zinc-400">{item.reason}</p>
          </div>
        ))}
      </section>
    </div>
  );
}

export default function PublicReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 py-10 px-4 sm:px-8">
      <Suspense
        fallback={
          <div className="max-w-4xl mx-auto text-sm text-zinc-400">
            Loading public cost audit report...
          </div>
        }
      >
        <ReportContent params={params} />
      </Suspense>
    </main>
  );
}