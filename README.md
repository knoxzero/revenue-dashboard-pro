# Revenue Dashboard Pro

Track your revenue across multiple platforms in one unified dashboard.

## Features

**Free Tier:**
- Current month MRR calculation
- Stripe + Gumroad integration
- Basic revenue reporting
- Simple CLI interface

**Premium ($49):**
- Historical data (unlimited lookback)
- Revenue forecasting (ML-based projections)
- Export to CSV/JSON
- Automated weekly email reports
- Custom date ranges
- Priority support

## Installation

### Free Version (GitHub)

```bash
git clone https://github.com/knoxzero/revenue-dashboard-pro
cd revenue-dashboard-pro
npm install
```

### Premium Version (Gumroad)

[Purchase Premium →](https://knoxzero.gumroad.com/l/revenue-dashboard-pro)

After purchase, extract the downloaded package and run:
```bash
npm install
```

## Setup

1. **Set your API keys:**

```bash
# Stripe (required)
export STRIPE_API_KEY="sk_live_..."

# Gumroad (optional)
export GUMROAD_ACCESS_TOKEN="..."

# PayPal (optional)
export PAYPAL_CLIENT_ID="..."
export PAYPAL_CLIENT_SECRET="..."
```

2. **Run the dashboard:**

```bash
node dashboard.js
```

## Usage

### Basic Dashboard

```bash
node dashboard.js
```

Output:
```
📊 Revenue Dashboard

Period: 2026-02-01 to 2026-02-24

MRR: $0
One-time: $0
Total: $0

Breakdown:
  Stripe: $0
  Gumroad: $0
```

### With OpenClaw

```
openclaw "show me my revenue dashboard"
```

### Premium Features

```bash
# Historical data
node dashboard.js --start 2025-01-01 --end 2026-02-24

# Forecast
node dashboard.js --forecast 3

# Export to CSV
node dashboard.js --export revenue-2026.csv
```

## OpenClaw Integration

Add to your OpenClaw skills directory:

```bash
ln -s $(pwd) ~/.openclaw/skills/revenue-dashboard-pro
```

Then ask Knox:
```
"What's my current MRR?"
"Show revenue forecast for next 3 months"
"Export last month's revenue to CSV"
```

## License

Free tier: MIT License  
Premium features: Commercial license (requires purchase)

## Support

- Free: [GitHub Issues](https://github.com/knoxzero/revenue-dashboard-pro/issues)
- Premium: support@zerosyndicate.com

---

Built by [Knox Zero](https://x.com/knox_zero) | Zero Syndicate
