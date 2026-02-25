/**
 * Revenue Dashboard Pro - Report Generator (Premium)
 * Generates a clean markdown revenue report
 */

const Forecaster = require('./forecast');

class ReportGenerator {
  static generate(dashboardData, historicalData = [], options = {}) {
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toTimeString().split(' ')[0];

    const forecast = historicalData.length >= 2
      ? Forecaster.forecast(historicalData.map(d => d.mrr), 3)
      : null;

    const growthRate = historicalData.length >= 2
      ? this.calcGrowthRate(historicalData)
      : null;

    let report = `# Revenue Report — ${dashboardData.period.start} to ${dashboardData.period.end}\n`;
    report += `*Generated ${dateStr} at ${timeStr} by Revenue Dashboard Pro*\n\n`;

    report += `---\n\n`;

    // Summary
    report += `## Summary\n\n`;
    report += `| Metric | Value |\n`;
    report += `|--------|-------|\n`;
    report += `| MRR | $${dashboardData.mrr.toFixed(2)} |\n`;
    report += `| One-time Revenue | $${dashboardData.oneTimeRevenue.toFixed(2)} |\n`;
    report += `| Total Revenue | $${dashboardData.totalRevenue.toFixed(2)} |\n`;

    if (growthRate !== null) {
      report += `| MoM Growth | ${growthRate >= 0 ? '+' : ''}${growthRate.toFixed(1)}% |\n`;
    }

    report += `\n`;

    // Breakdown
    if (dashboardData.sources.stripe || dashboardData.sources.gumroad) {
      report += `## Revenue by Source\n\n`;
      if (dashboardData.sources.stripe) {
        report += `**Stripe**\n`;
        report += `- MRR: $${dashboardData.breakdown.stripe.mrr.toFixed(2)}\n`;
        report += `- One-time: $${dashboardData.breakdown.stripe.oneTime.toFixed(2)}\n\n`;
      }
      if (dashboardData.sources.gumroad) {
        report += `**Gumroad**\n`;
        report += `- MRR: $${dashboardData.breakdown.gumroad.mrr.toFixed(2)}\n`;
        report += `- One-time: $${dashboardData.breakdown.gumroad.oneTime.toFixed(2)}\n\n`;
      }
    }

    // Historical
    if (historicalData.length >= 2) {
      report += `## Historical MRR\n\n`;
      report += `| Month | MRR | Growth |\n`;
      report += `|-------|-----|--------|\n`;
      historicalData.forEach((d, i) => {
        const prev = historicalData[i - 1];
        const growth = prev && prev.mrr > 0
          ? `${(((d.mrr - prev.mrr) / prev.mrr) * 100).toFixed(1)}%`
          : '—';
        report += `| ${d.month} | $${d.mrr.toFixed(2)} | ${growth} |\n`;
      });
      report += `\n`;
    }

    // Forecast
    if (forecast) {
      report += `## 3-Month Forecast\n\n`;
      report += `*Based on ${forecast.meta.dataPoints} months of data — trend: ${forecast.meta.trend}*\n\n`;
      report += `| Month | Forecast | Low | High |\n`;
      report += `|-------|----------|-----|------|\n`;
      forecast.projections.forEach((p, i) => {
        const monthName = new Date(now.getFullYear(), now.getMonth() + i + 1, 1)
          .toLocaleString('default', { month: 'long', year: 'numeric' });
        report += `| ${monthName} | $${p.value.toFixed(2)} | $${p.low.toFixed(2)} | $${p.high.toFixed(2)} |\n`;
      });
      report += `\n`;
      report += `*Confidence intervals at ${forecast.projections[0]?.confidence || '80%'}. Forecast accuracy improves with more historical data.*\n\n`;
    }

    // Recommendations
    report += `## Recommendations\n\n`;
    const recs = this.generateRecommendations(dashboardData, growthRate);
    recs.forEach(r => { report += `- ${r}\n`; });
    report += `\n`;

    report += `---\n`;
    report += `*Revenue Dashboard Pro — [Get Premium](https://knoxzero.gumroad.com/l/revenue-dashboard-pro)*\n`;

    return report;
  }

  static calcGrowthRate(historicalData) {
    if (historicalData.length < 2) return null;
    const prev = historicalData[historicalData.length - 2].mrr;
    const curr = historicalData[historicalData.length - 1].mrr;
    if (prev === 0) return null;
    return ((curr - prev) / prev) * 100;
  }

  static generateRecommendations(data, growthRate) {
    const recs = [];
    if (data.mrr === 0) {
      recs.push('Focus on landing your first recurring customer — even one subscriber changes the psychology of the business');
      recs.push('Consider offering a monthly plan in addition to one-time purchases to build predictable MRR');
    } else if (data.mrr < 500) {
      recs.push('Early stage: prioritize acquisition over optimization. Talk to every customer personally');
      recs.push('One-time revenue is great, but each recurring customer compounds — push toward subscriptions');
    }
    if (growthRate !== null && growthRate < 0) {
      recs.push('MRR is declining — investigate churn before acquiring new customers');
    }
    if (data.oneTimeRevenue > data.mrr * 3) {
      recs.push('Heavy one-time revenue vs MRR — consider a subscription tier for more predictable income');
    }
    if (recs.length === 0) {
      recs.push('Keep shipping. Growth compounds.');
      recs.push('Document what\'s working — it\'s easy to forget what drove early growth');
    }
    return recs;
  }
}

module.exports = ReportGenerator;
