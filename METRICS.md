# Metrics

## North Star Metric
Qualified Reports Shared or Saved per Week — completed reports showing >$1,000/month in potential savings where the user either saves the report via email or shares /r/[id].

Why not DAU: A cost optimizer is a periodic decision tool, not a daily habit app.

## 3 Input Metrics
1. Intake Completion Rate: % of visitors who reach the results view.
2. Email Capture Rate: % of results-page viewers who enter their email to save/send the report.
3. Share-to-Visit Ratio: New sessions arriving via /r/[id] divided by total reports created.

## What to Instrument First
- intake_submitted (ai vs manual)
- intake_fallback_triggered (timeout, schema_error, rate_limit)
- report_calculated (<$50, $50-$1k, >$1k)
- lead_saved and share_link_copied

## Pivot Signal
If fewer than 5% of users seeing >$1,000/month in savings save their report or click the Meterline CTA across 100+ qualified runs, prioritize transparent benchmark links and a live prompt spot-check.
