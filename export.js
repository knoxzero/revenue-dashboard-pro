/**
 * Export utilities for Revenue Dashboard Pro
 * Premium feature: CSV/JSON exports
 */

const fs = require('fs');
const path = require('path');

class DataExporter {
  /**
   * Export revenue data to CSV
   */
  static toCSV(data, options = {}) {
    const headers = options.headers || ['Date', 'MRR', 'One-Time', 'Total', 'Source'];
    const rows = [];

    // Add header row
    rows.push(headers.join(','));

    // Add data rows
    if (Array.isArray(data)) {
      data.forEach(row => {
        rows.push([
          row.date || '',
          row.mrr || 0,
          row.oneTime || 0,
          row.total || 0,
          row.source || 'combined'
        ].join(','));
      });
    } else {
      // Single data point
      rows.push([
        data.period?.start || new Date().toISOString().split('T')[0],
        data.mrr || 0,
        data.oneTimeRevenue || 0,
        data.totalRevenue || 0,
        'combined'
      ].join(','));
    }

    return rows.join('\n');
  }

  /**
   * Export revenue data to JSON
   */
  static toJSON(data, options = {}) {
    return JSON.stringify(data, null, options.pretty ? 2 : 0);
  }

  /**
   * Save export to file
   */
  static async saveToFile(content, filename, options = {}) {
    const outputDir = options.outputDir || process.cwd();
    const filepath = path.join(outputDir, filename);

    return new Promise((resolve, reject) => {
      fs.writeFile(filepath, content, 'utf8', (err) => {
        if (err) reject(err);
        else resolve(filepath);
      });
    });
  }

  /**
   * Premium feature check
   */
  static isPremium() {
    // Check for premium license file or environment variable
    const licenseFile = path.join(__dirname, '.license');
    const hasLicense = fs.existsSync(licenseFile);
    const hasEnvKey = !!process.env.REVENUE_DASHBOARD_PRO_LICENSE;

    return hasLicense || hasEnvKey;
  }

  /**
   * Export with premium check
   */
  static async export(data, format = 'csv', filename, options = {}) {
    if (!this.isPremium()) {
      throw new Error('Export feature requires premium license. Get it at https://knoxzero.gumroad.com/l/revenue-dashboard-pro');
    }

    let content;
    if (format === 'csv') {
      content = this.toCSV(data, options);
      filename = filename || `revenue-${new Date().toISOString().split('T')[0]}.csv`;
    } else if (format === 'json') {
      content = this.toJSON(data, options);
      filename = filename || `revenue-${new Date().toISOString().split('T')[0]}.json`;
    } else {
      throw new Error(`Unsupported format: ${format}`);
    }

    const filepath = await this.saveToFile(content, filename, options);
    return { filepath, format, records: Array.isArray(data) ? data.length : 1 };
  }
}

module.exports = DataExporter;
