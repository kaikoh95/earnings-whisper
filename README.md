# earnings-whisper

CLI tool that fetches upcoming earnings dates and key financial metrics for stock tickers via Yahoo Finance.

## Usage

```bash
# Run directly
node index.js AAPL MSFT TSLA

# Or install globally
npm link
earnings-whisper AAPL MSFT TSLA
```

### Example Output

```
⏳ Fetching earnings data for: AAPL, MSFT, TSLA...

┌────────┬───────────────┬───────────┬──────────┬────────────┐
│ Ticker │ Earnings Date │ EPS (TTM) │ PE Ratio │ Prev Close │
├────────┼───────────────┼───────────┼──────────┼────────────┤
│ AAPL   │ Apr 30, 2026  │ 7.90      │ 32.69    │ 261.73     │
│ MSFT   │ Apr 29, 2026  │ 15.99     │ 25.14    │ 401.84     │
│ TSLA   │ Apr 21, 2026  │ 1.08      │ 387.65   │ 417.07     │
└────────┴───────────────┴───────────┴──────────┴────────────┘
```

## Data Shown

- **Earnings Date** — next estimated earnings report date
- **EPS (TTM)** — trailing twelve months earnings per share
- **PE Ratio** — price-to-earnings ratio (TTM)
- **Prev Close** — previous closing price

## Requirements

- Node.js >= 18 (uses built-in `fetch`)
- No dependencies

## Data Source

Scraped from Yahoo Finance quote pages. EPS estimates and surprise data require Yahoo Finance API auth (not available in free tier), so we show TTM actuals instead.

## License

MIT
