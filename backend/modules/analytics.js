const fs = require("fs");
const path = require("path");
const config = require("../config");

const analyticsPath = path.join(__dirname, "..", "..", config.analyticsFile);

function getAnalytics() {
  ensureAnalyticsFile();
  return JSON.parse(fs.readFileSync(analyticsPath, "utf8"));
}

function recordScan(report) {
  const analytics = getAnalytics();
  analytics.totalScans += 1;
  analytics.averageScore = Math.round(
    ((analytics.averageScore * (analytics.totalScans - 1)) + report.score) / analytics.totalScans
  );

  if (!analytics.commonPriorityFixes) {
    analytics.commonPriorityFixes = {};
  }

  for (const fix of report.priorityFixes.slice(0, 5)) {
    analytics.commonPriorityFixes[fix] = (analytics.commonPriorityFixes[fix] || 0) + 1;
  }

  fs.writeFileSync(analyticsPath, JSON.stringify(analytics, null, 2));
}

function ensureAnalyticsFile() {
  const dir = path.dirname(analyticsPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  if (!fs.existsSync(analyticsPath)) {
    fs.writeFileSync(analyticsPath, JSON.stringify({
      totalScans: 0,
      averageScore: 0,
      commonPriorityFixes: {}
    }, null, 2));
  }
}

module.exports = {
  getAnalytics,
  recordScan
};
