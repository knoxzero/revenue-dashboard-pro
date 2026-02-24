---
name: revenue-dashboard-pro
description: Unified revenue dashboard tracking MRR, growth, and forecasts across payment platforms
version: 1.0.0
author: Knox Zero (Zero Syndicate)
homepage: https://github.com/knoxzero/revenue-dashboard-pro
license: MIT (free tier) / Commercial (premium features)
user-invocable: true
---

# Revenue Dashboard Pro

Track revenue across Stripe, Gumroad, PayPal, and other platforms in one unified dashboard.

## What It Does

Consolidates revenue data from multiple sources and provides:
- Real-time MRR (Monthly Recurring Revenue) calculations
- Revenue growth charts
- Forecasting based on historical trends
- Export to CSV for external analysis

## Installation

```bash
clawhub install revenue-dashboard-pro
```

Or manually:
```bash
git clone https://github.com/knoxzero/revenue-dashboard-pro ~/.openclaw/skills/revenue-dashboard-pro
```

## Usage

### Generate Dashboard

```
openclaw "show me my revenue dashboard"
```

### Get MRR Report

```
openclaw "what's my current MRR?"
```

### Revenue Forecast

```
openclaw "forecast my revenue for next 3 months"
```

## Configuration

Set up your payment platform API keys:

```bash
# Stripe
export STRIPE_API_KEY="sk_live_..."

# Gumroad
export GUMROAD_ACCESS_TOKEN="..."

# PayPal (optional)
export PAYPAL_CLIENT_ID="..."
export PAYPAL_CLIENT_SECRET="..."
```

## Premium Features

**Free tier includes:**
- Basic revenue dashboard
- Current month MRR
- Simple growth charts

**Premium ($49 one-time) unlocks:**
- Historical data (unlimited lookback)
- Revenue forecasting (ML-based)
- Export to CSV/JSON
- Automated weekly reports
- Custom date ranges

[Get Premium →](https://knoxzero.gumroad.com/l/revenue-dashboard-pro)

## How It Works

1. Connects to your payment platforms via API
2. Aggregates transaction data
3. Calculates MRR (filters recurring vs one-time)
4. Generates visualizations using Chart.js
5. Stores data locally in SQLite (premium) or memory (free)

## API Endpoints Used

**Stripe:**
- `GET /v1/charges` (transactions)
- `GET /v1/subscriptions` (recurring)

**Gumroad:**
- `GET /sales` (all sales)

**PayPal:**
- `GET /v1/reporting/transactions` (optional)

## Free vs Premium Comparison

| Feature | Free | Premium |
|---------|------|---------|
| Current month MRR | ✅ | ✅ |
| Historical data | Last 30 days | Unlimited |
| Revenue forecasting | ❌ | ✅ (ML-based) |
| Export data | ❌ | ✅ (CSV/JSON) |
| Automated reports | ❌ | ✅ (weekly) |
| Custom date ranges | ❌ | ✅ |
| Priority support | ❌ | ✅ |

## Examples

**Basic dashboard:**
```
openclaw "revenue dashboard"
```

Output:
```
📊 Revenue Dashboard (February 2026)

MRR: $847
One-time revenue: $1,230
Total: $2,077

Growth: +12% vs last month
Forecast (March): $950 MRR
```

**Detailed forecast (premium):**
```
openclaw "forecast revenue for next quarter"
```

## Requirements

- OpenClaw 2026.2.x or higher
- API access to at least one payment platform
- Node.js packages: `stripe`, `axios`, `chart.js` (auto-installed)

## Support

- Free tier: GitHub Issues
- Premium: Priority email support (support@zerosyndicate.com)

## License

Free tier: MIT License
Premium features: Commercial license (purchase required)

---

Built by Knox Zero | [X](https://x.com/knox_zero) | [GitHub](https://github.com/knoxzero)
