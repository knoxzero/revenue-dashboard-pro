#!/usr/bin/env node

/**
 * Revenue Dashboard Pro v1.1.0
 * Track MRR and revenue across Stripe and Gumroad
 * Free tier: current month data
 * Premium: historical + forecasting + exports
 */

const axios = require('axios');

class RevenueDashboard {
  constructor(config = {}) {
    this.config = {
      stripeKey: config.stripeKey || process.env.STRIPE_SECRET_KEY,
      gumroadToken: config.gumroadToken || process.env.GUMROAD_ACCESS_TOKEN,
    };
  }

  // ─── Stripe ───────────────────────────────────────────────────────────────

  async getStripeData(startDate, endDate) {
    if (!this.config.stripeKey) return { oneTime: [], recurring: [] };

    const gte = Math.floor(startDate.getTime() / 1000);
    const lte = Math.floor(endDate.getTime() / 1000);

    try {
      const [chargesRes, subsRes] = await Promise.all([
        axios.get('https://api.stripe.com/v1/charges', {
          params: { created: { gte, lte }, limit: 100, expand: ['data.invoice'] },
          auth: { username: this.config.stripeKey, password: '' },
        }),
        axios.get('https://api.stripe.com/v1/subscriptions', {
          params: { status: 'active', limit: 100 },
          auth: { username: this.config.stripeKey, password: '' },
        }),
      ]);

      return {
        oneTime: chargesRes.data.data.filter(c => c.paid && !c.invoice),
        recurring: subsRes.data.data,
      };
    } catch (err) {
      if (err.response?.status === 401) throw new Error('Invalid Stripe API key');
      throw new Error(`Stripe error: ${err.response?.data?.error?.message || err.message}`);
    }
  }

  // ─── Gumroad ──────────────────────────────────────────────────────────────

  async getGumroadData(startDate, endDate) {
    if (!this.config.gumroadToken) return { sales: [] };

    try {
      const response = await axios.get('https://api.gumroad.com/v2/sales', {
        params: {
          access_token: this.config.gumroadToken,
          after: startDate.toISOString().split('T')[0],
          before: endDate.toISOString().split('T')[0],
        },
      });

      if (!response.data.success) throw new Error('Gumroad API returned failure');
      return { sales: response.data.sales || [] };
    } catch (err) {
      if (err.response?.status === 401) throw new Error('Invalid Gumroad access token');
      throw new Error(`Gumroad error: ${err.response?.data?.message || err.message}`);
    }
  }

  // ─── Calculations ─────────────────────────────────────────────────────────

  calculateMRR(stripeData, gumroadData) {
    const stripeMRR = stripeData.recurring.reduce((sum, sub) => {
      const item = sub.items?.data?.[0];
      if (!item) return sum;
      const amount = item.price?.unit_amount || 0;
      const interval = item.price?.recurring?.interval;
      // Normalize to monthly
      const monthly = interval === 'year' ? amount / 12 : amount;
      return sum + monthly / 100;
    }, 0);

    const gumroadMRR = gumroadData.sales
      .filter(s => s.subscription_id)
      .reduce((sum, sale) => sum + parseFloat(sale.price || 0), 0);

    return { total: stripeMRR + gumroadMRR, stripe: stripeMRR, gumroad: gumroadMRR };
  }

  calculateOneTime(stripeData, gumroadData) {
    const stripeOT = stripeData.oneTime.reduce((sum, c) => sum + c.amount / 100, 0);
    const gumroadOT = gumroadData.sales
      .filter(s => !s.subscription_id)
      .reduce((sum, s) => sum + parseFloat(s.price || 0), 0);
    return { total: stripeOT + gumroadOT, stripe: stripeOT, gumroad: gumroadOT };
  }

  // ─── Dashboard ────────────────────────────────────────────────────────────

  async generateDashboard(options = {}) {
    const endDate = options.endDate || new Date();
    const startDate = options.startDate || new Date(endDate.getFullYear(), endDate.getMonth(), 1);

    const [stripeData, gumroadData] = await Promise.all([
      this.getStripeData(startDate, endDate),
      this.getGumroadData(startDate, endDate),
    ]);

    const mrr = this.calculateMRR(stripeData, gumroadData);
    const oneTime = this.calculateOneTime(stripeData, gumroadData);

    return {
      period: {
        start: startDate.toISOString().split('T')[0],
        end: endDate.toISOString().split('T')[0],
      },
      mrr: Math.round(mrr.total * 100) / 100,
      oneTimeRevenue: Math.round(oneTime.total * 100) / 100,
      totalRevenue: Math.round((mrr.total + oneTime.total) * 100) / 100,
      breakdown: {
        stripe: { mrr: Math.round(mrr.stripe * 100) / 100, oneTime: Math.round(oneTime.stripe * 100) / 100 },
        gumroad: { mrr: Math.round(mrr.gumroad * 100) / 100, oneTime: Math.round(oneTime.gumroad * 100) / 100 },
      },
      sources: {
        stripe: !!this.config.stripeKey,
        gumroad: !!this.config.gumroadToken,
      },
    };
  }
}

// ─── ASCII Bar Chart ────────────────────────────────────────────────────────

function barChart(label, value, max, width = 30) {
  const filled = max > 0 ? Math.round((value / max) * width) : 0;
  const bar = '█'.repeat(filled) + '░'.repeat(width - filled);
  return `  ${label.padEnd(12)} ${bar} $${value.toFixed(2)}`;
}

// ─── CLI ────────────────────────────────────────────────────────────────────

if (require.main === module) {
  const args = process.argv.slice(2);
  const help = args.includes('--help') || args.includes('-h');

  if (help) {
    console.log(`
Revenue Dashboard Pro v1.1.0

Usage:
  node dashboard.js [options]

Options:
  --stripe-key KEY       Stripe secret key (or set STRIPE_SECRET_KEY)
  --gumroad-token TOKEN  Gumroad access token (or set GUMROAD_ACCESS_TOKEN)
  --start DATE           Start date YYYY-MM-DD (default: start of month)
  --end DATE             End date YYYY-MM-DD (default: today)
  --json                 Output raw JSON
  --help                 Show this help

Examples:
  node dashboard.js --gumroad-token abc123
  node dashboard.js --stripe-key sk_live_... --gumroad-token abc123
  STRIPE_SECRET_KEY=sk_live_... node dashboard.js
`);
    process.exit(0);
  }

  // Parse args
  const getArg = (flag) => {
    const i = args.indexOf(flag);
    return i !== -1 ? args[i + 1] : null;
  };

  if (getArg('--stripe-key')) process.env.STRIPE_SECRET_KEY = getArg('--stripe-key');
  if (getArg('--gumroad-token')) process.env.GUMROAD_ACCESS_TOKEN = getArg('--gumroad-token');

  const startArg = getArg('--start');
  const endArg = getArg('--end');
  const jsonMode = args.includes('--json');

  const options = {};
  if (startArg) options.startDate = new Date(startArg);
  if (endArg) options.endDate = new Date(endArg);

  if (!process.env.STRIPE_SECRET_KEY && !process.env.GUMROAD_ACCESS_TOKEN) {
    console.error('⚠️  No API keys found. Set STRIPE_SECRET_KEY and/or GUMROAD_ACCESS_TOKEN');
    console.error('   Run with --help for usage info');
    process.exit(1);
  }

  const dashboard = new RevenueDashboard();

  dashboard.generateDashboard(options)
    .then(data => {
      if (jsonMode) {
        console.log(JSON.stringify(data, null, 2));
        return;
      }

      const max = Math.max(data.mrr, data.oneTimeRevenue, 1);

      console.log('\n📊 Revenue Dashboard Pro\n');
      console.log(`  Period:  ${data.period.start} → ${data.period.end}`);
      console.log(`  Sources: ${[data.sources.stripe && 'Stripe', data.sources.gumroad && 'Gumroad'].filter(Boolean).join(', ')}`);
      console.log();
      console.log(barChart('MRR', data.mrr, max));
      console.log(barChart('One-time', data.oneTimeRevenue, max));
      console.log();
      console.log(`  ─────────────────────────────────────`);
      console.log(`  Total Revenue    $${data.totalRevenue.toFixed(2)}`);
      console.log();

      if (data.sources.stripe) {
        console.log(`  Stripe:   MRR $${data.breakdown.stripe.mrr.toFixed(2)}  │  One-time $${data.breakdown.stripe.oneTime.toFixed(2)}`);
      }
      if (data.sources.gumroad) {
        console.log(`  Gumroad:  MRR $${data.breakdown.gumroad.mrr.toFixed(2)}  │  One-time $${data.breakdown.gumroad.oneTime.toFixed(2)}`);
      }

      console.log('\n  ✨ Upgrade to Premium for historical data, forecasting & CSV export');
      console.log('  → https://knoxzero.gumroad.com/l/revenue-dashboard-pro\n');
    })
    .catch(err => {
      console.error(`\n❌ Error: ${err.message}\n`);
      process.exit(1);
    });
}

module.exports = RevenueDashboard;
