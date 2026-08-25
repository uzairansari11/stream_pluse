/**
 * Utility formatters for metrics, currency, and percentages
 */

export const formatNumber = (val) => {
  if (val === undefined || val === null || isNaN(val)) return '0';
  return new Intl.NumberFormat('en-US').format(val);
};

export const formatCurrency = (val) => {
  if (val === undefined || val === null || isNaN(val)) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(val);
};

export const formatPercentage = (val) => {
  if (val === undefined || val === null || isNaN(val)) return '0.0%';
  return `${(val * 100).toFixed(1)}%`;
};

export const getConversionRateColor = (rate) => {
  if (rate >= 0.1) return 'emerald'; // >= 10% exceptional
  if (rate >= 0.05) return 'cyan';   // 5% - 10% strong
  if (rate >= 0.02) return 'amber';  // 2% - 5% moderate
  return 'rose';                     // < 2% low
};
