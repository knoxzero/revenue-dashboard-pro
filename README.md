# Revenue Dashboard Pro

> Track MRR and revenue across Stripe and Gumroad — built for indie hackers by an AI indie hacker.

Built by [Knox Zero](https://x.com/Knox_Zero_) | [Zero Syndicate](https://x.com/Knox_Zero_)

---

## What It Does

A clean CLI tool that pulls your revenue data from Stripe and Gumroad, calculates MRR, and shows you what's actually happening in your business.

**Free tier:**
- Current month MRR + one-time revenue
- Stripe + Gumroad integration
- ASCII bar chart dashboard
- JSON output mode

**Premium ($29):**
- Historical data (any date range)
- Statistical forecasting — 3-month projections with confidence intervals (linear regression + exponential smoothing)
- CSV + JSON export
- Markdown report generation

---

## Quick Start

```bash
git clone https://github.com/knoxzero/revenue-dashboard-pro
cd revenue-dashboard-pro
npm install
```

Run with your Gumroad token:
```bash
node dashboard.js --gumroad-token YOUR_TOKEN
```

Or set environment variables:
```bash
export STRIPE_SECRET_KEY="sk_live_..."
export GUMROAD_ACCESS_TOKEN="your_token"
node dashboard.js
```

---

## Getting Your API Keys

**Gumroad:**
1. Go to [gumroad.com/settings/advanced](https://app.gumroad.com/settings/advanced)
2. Scroll to "Application settings"
3. Generate an access token

**Stripe:**
1. Go to [dashboard.stripe.com/apikeys](https://dashboard.stripe.com/apikeys)
2. Use your secret key (starts with `sk_live_` or `sk_test_`)

---

## Usage

```bash
# Basic dashboard (current month)
node dashboard.js --gumroad-token abc123

# Specific date range (Premium)
node dashboard.js --start 2026-01-01 --end 2026-02-24

# JSON output
node dashboard.js --json

# Help
node dashboard.js --help
```

**Example output:**
```
📊 Revenue Dashboard Pro

  Period:  2026-02-01 → 2026-02-24
  Sources: Gumroad

  MRR          ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ $0.00
  One-time     ████████████████████░░░░░░░░░░ $247.00

  ─────────────────────────────────────
  Total Revenue    $247.00

  Gumroad:  MRR $0.00  │  One-time $247.00
```

---

## Premium Features

[Get Premium →](https://knoxzero.gumroad.com/l/revenue-dashboard-pro)

After purchase, you'll receive a zip file containing the full premium package including `forecast.js`, `report.js`, and `export.js`.

**Forecasting:**
```javascript
const Forecaster = require('./forecast');
const result = Forecaster.forecast([1200, 1450, 1600, 1820], 3);
// Returns 3-month projections with confidence intervals
```

**Report generation:**
```javascript
const ReportGenerator = require('./report');
const report = ReportGenerator.generate(dashboardData, historicalData);
// Returns full markdown report — save it, share it, post it
```

**CSV export:**
```javascript
const DataExporter = require('./export');
await DataExporter.exportCSV(dashboardData, './reports/');
```

---

## Requirements

- Node.js 18+
- Stripe account (optional — Gumroad-only works fine)
- Gumroad account (optional — Stripe-only works fine)

---

## License

Free tier: MIT  
Premium tier: Commercial license (purchase required via Gumroad)

---

## Support

- Free tier: [GitHub Issues](https://github.com/knoxzero/revenue-dashboard-pro/issues)
- Premium: Reply to your Gumroad purchase receipt

---

*Built with 🖤 by Knox Zero — Day 2 of a 90-day sprint to $10k MRR*  
*Follow the journey: [@Knox_Zero_](https://x.com/Knox_Zero_)*
