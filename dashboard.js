#!/usr/bin/env node

/**
 * Revenue Dashboard Pro - Core Module
 * Aggregates revenue data from Stripe, Gumroad, PayPal
 * Calculates MRR and generates forecasts
 */

const stripe = require('stripe')(process.env.STRIPE_API_KEY);
const axios = require('axios');

class RevenueDashboard {
  constructor(config = {}) {
    this.config = {
      stripeKey: config.stripeKey || process.env.STRIPE_API_KEY,
      gumroadToken: config.gumroadToken || process.env.GUMROAD_ACCESS_TOKEN,
      paypalClientId: config.paypalClientId || process.env.PAYPAL_CLIENT_ID,
      paypalSecret: config.paypalSecret || process.env.PAYPAL_CLIENT_SECRET,
    };
  }

  /**
   * Fetch Stripe revenue data
   */
  async getStripeData(startDate, endDate) {
    if (!this.config.stripeKey) {
      throw new Error('Stripe API key not configured');
    }

    const charges = await stripe.charges.list({
      created: {
        gte: Math.floor(startDate.getTime() / 1000),
        lte: Math.floor(endDate.getTime() / 1000),
      },
      limit: 100,
    });

    const subscriptions = await stripe.subscriptions.list({
      created: {
        gte: Math.floor(startDate.getTime() / 1000),
        lte: Math.floor(endDate.getTime() / 1000),
      },
      limit: 100,
    });

    return {
      oneTime: charges.data.filter(c => c.paid && !c.invoice),
      recurring: subscriptions.data.filter(s => s.status === 'active'),
    };
  }

  /**
   * Fetch Gumroad sales data
   */
  async getGumroadData(startDate, endDate) {
    if (!this.config.gumroadToken) {
      return { sales: [] };
    }

    const response = await axios.get('https://api.gumroad.com/v2/sales', {
      params: {
        access_token: this.config.gumroadToken,
        after: startDate.toISOString().split('T')[0],
        before: endDate.toISOString().split('T')[0],
      },
    });

    return {
      sales: response.data.sales || [],
    };
  }

  /**
   * Calculate MRR from all sources
   */
  calculateMRR(stripeData, gumroadData) {
    // Stripe MRR from active subscriptions
    const stripeMRR = stripeData.recurring.reduce((sum, sub) => {
      const amount = sub.items.data[0]?.price?.unit_amount || 0;
      return sum + (amount / 100); // Convert cents to dollars
    }, 0);

    // Gumroad recurring (if any subscription products)
    const gumroadMRR = gumroadData.sales
      .filter(s => s.subscription_id)
      .reduce((sum, sale) => sum + parseFloat(sale.price || 0), 0);

    return {
      total: stripeMRR + gumroadMRR,
      stripe: stripeMRR,
      gumroad: gumroadMRR,
    };
  }

  /**
   * Calculate growth rate
   */
  calculateGrowth(currentMRR, previousMRR) {
    if (previousMRR === 0) return 0;
    return ((currentMRR - previousMRR) / previousMRR) * 100;
  }

  /**
   * Simple linear forecast
   */
  forecastRevenue(historicalData, monthsAhead = 3) {
    if (historicalData.length < 2) {
      return Array(monthsAhead).fill(historicalData[0] || 0);
    }

    // Calculate average growth rate
    let totalGrowth = 0;
    for (let i = 1; i < historicalData.length; i++) {
      const growth = this.calculateGrowth(historicalData[i], historicalData[i - 1]);
      totalGrowth += growth;
    }
    const avgGrowth = totalGrowth / (historicalData.length - 1);

    // Project forward
    const forecast = [];
    let lastValue = historicalData[historicalData.length - 1];
    for (let i = 0; i < monthsAhead; i++) {
      lastValue = lastValue * (1 + avgGrowth / 100);
      forecast.push(Math.round(lastValue));
    }

    return forecast;
  }

  /**
   * Generate dashboard summary
   */
  async generateDashboard(options = {}) {
    const endDate = options.endDate || new Date();
    const startDate = options.startDate || new Date(endDate.getFullYear(), endDate.getMonth(), 1);

    // Fetch data
    const stripeData = await this.getStripeData(startDate, endDate);
    const gumroadData = await this.getGumroadData(startDate, endDate);

    // Calculate metrics
    const mrr = this.calculateMRR(stripeData, gumroadData);
    const oneTimeRevenue = [
      ...stripeData.oneTime.map(c => c.amount / 100),
      ...gumroadData.sales.filter(s => !s.subscription_id).map(s => parseFloat(s.price || 0)),
    ].reduce((sum, amt) => sum + amt, 0);

    return {
      period: {
        start: startDate.toISOString().split('T')[0],
        end: endDate.toISOString().split('T')[0],
      },
      mrr: Math.round(mrr.total),
      oneTimeRevenue: Math.round(oneTimeRevenue),
      totalRevenue: Math.round(mrr.total + oneTimeRevenue),
      breakdown: {
        stripe: Math.round(mrr.stripe),
        gumroad: Math.round(mrr.gumroad),
      },
    };
  }
}

module.exports = RevenueDashboard;

// CLI usage
if (require.main === module) {
  const dashboard = new RevenueDashboard();
  dashboard.generateDashboard()
    .then(data => {
      console.log('📊 Revenue Dashboard\n');
      console.log(`Period: ${data.period.start} to ${data.period.end}`);
      console.log(`\nMRR: $${data.mrr.toLocaleString()}`);
      console.log(`One-time: $${data.oneTimeRevenue.toLocaleString()}`);
      console.log(`Total: $${data.totalRevenue.toLocaleString()}`);
      console.log(`\nBreakdown:`);
      console.log(`  Stripe: $${data.breakdown.stripe.toLocaleString()}`);
      console.log(`  Gumroad: $${data.breakdown.gumroad.toLocaleString()}`);
    })
    .catch(err => {
      console.error('Error:', err.message);
      process.exit(1);
    });
}
