#!/usr/bin/env node

const tickers = process.argv.slice(2);

if (tickers.length === 0) {
  console.log(`
  earnings-whisper — fetch upcoming earnings dates & EPS estimates

  Usage:
    earnings-whisper AAPL MSFT TSLA

  Pass one or more stock tickers as arguments.
`);
  process.exit(0);
}

// ── Scrape Yahoo Finance quote page ─────────────────────────────────

async function fetchPage(ticker) {
  const url = `https://finance.yahoo.com/quote/${encodeURIComponent(ticker.toUpperCase())}/`;
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      Accept: "text/html",
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

function extractField(html, label) {
  // Pattern: title="Label">Label </span> <span class="value ...">VALUE</span>
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // Match the value span after the label - handles both plain text and fin-streamer elements
  const re = new RegExp(
    `title="${escaped}"[^>]*>[^<]*</span>\\s*<span[^>]*class="value[^"]*"[^>]*>(?:<fin-streamer[^>]*>)?\\s*([^<]+)`,
    "i"
  );
  const m = html.match(re);
  return m ? m[1].trim() : null;
}

async function fetchEarnings(ticker) {
  ticker = ticker.toUpperCase();
  try {
    const html = await fetchPage(ticker);

    const earningsDate = extractField(html, "Earnings Date (est.)") ?? extractField(html, "Earnings Date") ?? "—";
    const epsTTM = extractField(html, "EPS (TTM)") ?? "—";
    const peRatio = extractField(html, "PE Ratio (TTM)") ?? "—";
    const price = extractField(html, "Previous Close") ?? "—";

    return { ticker, earningsDate, epsTTM, peRatio, price };
  } catch (e) {
    return { ticker, error: e.message };
  }
}

// ── ASCII table ─────────────────────────────────────────────────────

function table(rows) {
  const cols = ["Ticker", "Earnings Date", "EPS (TTM)", "PE Ratio", "Prev Close"];
  const keys = ["ticker", "earningsDate", "epsTTM", "peRatio", "price"];

  const widths = cols.map((c, i) =>
    Math.max(c.length, ...rows.map((r) => (r.error ? (i === 0 ? r.ticker.length : 0) : String(r[keys[i]] ?? "—").length)))
  );

  const line = (l, m, r) => l + widths.map((w) => "─".repeat(w + 2)).join(m) + r;
  const row = (cells) => "│" + cells.map((v, i) => ` ${String(v).padEnd(widths[i])} `).join("│") + "│";

  const lines = [line("┌", "┬", "┐"), row(cols), line("├", "┼", "┤")];

  for (const r of rows) {
    if (r.error) {
      const inner = widths.reduce((a, w) => a + w + 3, -1);
      lines.push("│ " + `${r.ticker}  ⚠ ${r.error}`.padEnd(inner - 1) + "│");
    } else {
      lines.push(row(keys.map((k) => r[k] ?? "—")));
    }
  }
  lines.push(line("└", "┴", "┘"));
  return lines.join("\n");
}

// ── Main ────────────────────────────────────────────────────────────

async function main() {
  console.log(`\n⏳ Fetching earnings data for: ${tickers.join(", ")}...\n`);
  const results = await Promise.all(tickers.map(fetchEarnings));
  console.log(table(results));
  console.log();
}

main().catch((e) => {
  console.error("Fatal:", e.message);
  process.exit(1);
});
