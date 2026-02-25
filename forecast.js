/**
 * Revenue Dashboard Pro - Statistical Forecasting (Premium)
 * Methods: Linear Regression, Exponential Smoothing, Moving Average
 */

class Forecaster {
  /**
   * Linear regression forecast
   * Best for: steady, consistent growth
   */
  static linearRegression(data) {
    const n = data.length;
    if (n < 2) return { slope: 0, intercept: data[0] || 0, r2: 0 };

    const xMean = (n - 1) / 2;
    const yMean = data.reduce((a, b) => a + b, 0) / n;

    let ssXY = 0, ssXX = 0, ssYY = 0;
    for (let i = 0; i < n; i++) {
      ssXY += (i - xMean) * (data[i] - yMean);
      ssXX += (i - xMean) ** 2;
      ssYY += (data[i] - yMean) ** 2;
    }

    const slope = ssXX !== 0 ? ssXY / ssXX : 0;
    const intercept = yMean - slope * xMean;
    const r2 = ssYY !== 0 ? (ssXY ** 2) / (ssXX * ssYY) : 0;

    return { slope, intercept, r2 };
  }

  /**
   * Exponential smoothing forecast
   * Best for: recent trends matter more than old ones
   */
  static exponentialSmoothing(data, alpha = 0.3) {
    if (data.length === 0) return [];
    let smoothed = data[0];
    const result = [smoothed];
    for (let i = 1; i < data.length; i++) {
      smoothed = alpha * data[i] + (1 - alpha) * smoothed;
      result.push(smoothed);
    }
    return { lastSmoothed: smoothed, alpha };
  }

  /**
   * Moving average
   * Best for: smoothing out noise
   */
  static movingAverage(data, window = 3) {
    if (data.length < window) return data[data.length - 1] || 0;
    const recent = data.slice(-window);
    return recent.reduce((a, b) => a + b, 0) / window;
  }

  /**
   * Confidence interval based on historical variance
   */
  static confidenceInterval(data, predicted, confidence = 0.8) {
    if (data.length < 2) return { low: predicted * 0.8, high: predicted * 1.2 };

    const mean = data.reduce((a, b) => a + b, 0) / data.length;
    const variance = data.reduce((sum, v) => sum + (v - mean) ** 2, 0) / (data.length - 1);
    const stdDev = Math.sqrt(variance);

    // Simple z-score for confidence: 80% = 1.28, 90% = 1.645, 95% = 1.96
    const z = confidence === 0.95 ? 1.96 : confidence === 0.9 ? 1.645 : 1.28;
    const margin = z * stdDev;

    return {
      low: Math.max(0, Math.round(predicted - margin)),
      high: Math.round(predicted + margin),
      confidence: `${Math.round(confidence * 100)}%`,
    };
  }

  /**
   * Main forecast function — combines all methods
   */
  static forecast(historicalMRR, monthsAhead = 3) {
    if (!historicalMRR || historicalMRR.length === 0) {
      return Array(monthsAhead).fill({ value: 0, low: 0, high: 0, confidence: '80%' });
    }

    const linReg = this.linearRegression(historicalMRR);
    const expSmooth = this.exponentialSmoothing(historicalMRR);
    const movAvg = this.movingAverage(historicalMRR);

    const n = historicalMRR.length;
    const projections = [];

    for (let i = 1; i <= monthsAhead; i++) {
      // Linear regression projection
      const linValue = linReg.intercept + linReg.slope * (n - 1 + i);

      // Exponential smoothing projection (flat from last smoothed)
      const expValue = expSmooth.lastSmoothed + (linReg.slope * i * 0.5);

      // Weighted average: weight by r² quality of linear fit
      const r2 = Math.min(Math.max(linReg.r2, 0), 1);
      const blended = r2 * linValue + (1 - r2) * expValue;
      const predicted = Math.max(0, Math.round(blended * 100) / 100);

      const ci = this.confidenceInterval(historicalMRR, predicted);

      projections.push({
        month: i,
        value: predicted,
        low: ci.low,
        high: ci.high,
        confidence: ci.confidence,
        method: r2 > 0.7 ? 'linear-regression' : 'exponential-smoothing',
      });
    }

    return {
      projections,
      meta: {
        dataPoints: n,
        r2: Math.round(linReg.r2 * 100) / 100,
        trend: linReg.slope > 0 ? 'growing' : linReg.slope < 0 ? 'declining' : 'flat',
        monthlyGrowthRate: historicalMRR.length > 1
          ? `${(linReg.slope / (historicalMRR[0] || 1) * 100).toFixed(1)}%`
          : 'insufficient data',
      },
    };
  }
}

module.exports = Forecaster;
