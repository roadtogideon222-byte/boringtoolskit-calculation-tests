'use strict';
/**
 * Electricity cost calculator — pure calculation core.
 *
 * kWh = watts / 1000 × hours × days
 * cost = kWh × tariff
 *
 * Extracted from the BoringToolsKit formula. Validation mirrors the site:
 * inputs must be finite, non-negative, within stated limits.
 */
function calculate(input) {
  input = input || {};
  const W = 1e7, H = 24, D = 31;
  const kW2W = (val, unit) => (unit === 'kW' ? val * 1000 : val);
  const n = (k) => Number(input[k] || 0);
  const v = (k) => (input[k] === undefined ? '' : String(input[k]));
  const watts = kW2W(n('watts'), v('wattsUnit') || 'W');
  const hours = n('hours');
  const days = n('days');
  const rate = n('rate');
  const ok = (x, max) => Number.isFinite(x) && x >= 0 && (max === undefined || x <= max);
  if (!ok(watts, W) || !ok(hours, H) || !ok(days, D) || !ok(rate)) {
    return { error: 'Values cannot be negative or non-finite and must stay within the stated limits.' };
  }
  const use = (w, h, d) => {
    const activeDayKwh = (w / 1000) * h;
    const monthlyKwh = activeDayKwh * d;
    const annualKwh = monthlyKwh * 12;
    return {
      activeDayKwh,
      monthlyKwh,
      annualKwh,
      monthlyCost: monthlyKwh * rate,
      annualCost: annualKwh * rate,
    };
  };
  const A = use(watts, hours, days);
  return {
    mode: 'single',
    monthlyKwh: A.monthlyKwh,
    annualKwh: A.annualKwh,
    monthlyCost: A.monthlyCost,
    annualCost: A.annualCost,
    activeDayKwh: A.activeDayKwh,
  };
}

module.exports = { calculate };
