/**
 * Revenue Dashboard Pro - Export Utilities (Premium)
 * CSV and JSON exports of revenue data
 */

const fs = require('fs');
const path = require('path');

class DataExporter {
  static toCSV(data) {
    const rows = [['Date', 'MRR', 'One-Time Revenue', 'Total Revenue', 'Stripe MRR', 'Gumroad MRR']];

    const addRow = (d) => rows.push([
      d.period?.start || new Date().toISOString().split('T')[0],
      d.mrr || 0,
      d.oneTimeRevenue || 0,
      d.totalRevenue || 0,
      d.breakdown?.stripe?.mrr || 0,
      d.breakdown?.gumroad?.mrr || 0,
    ]);

    if (Array.isArray(data)) {
      data.forEach(addRow);
    } else {
      addRow(data);
    }

    return rows.map(r => r.join(',')).join('\n');
  }

  static toJSON(data, pretty = true) {
    return JSON.stringify(data, null, pretty ? 2 : 0);
  }

  static async saveToFile(content, filepath) {
    return new Promise((resolve, reject) => {
      fs.writeFile(filepath, content, 'utf8', err => err ? reject(err) : resolve(filepath));
    });
  }

  static async exportCSV(data, outputDir = process.cwd()) {
    const filename = `revenue-${new Date().toISOString().split('T')[0]}.csv`;
    const filepath = path.join(outputDir, filename);
    const content = this.toCSV(data);
    await this.saveToFile(content, filepath);
    return filepath;
  }

  static async exportJSON(data, outputDir = process.cwd()) {
    const filename = `revenue-${new Date().toISOString().split('T')[0]}.json`;
    const filepath = path.join(outputDir, filename);
    const content = this.toJSON(data);
    await this.saveToFile(content, filepath);
    return filepath;
  }
}

module.exports = DataExporter;
