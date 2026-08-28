function calculate(input) {
  const mode = document.querySelector('[data-key="mode"]') ? document.querySelector('[data-key="mode"]').value : 'of';
  const val1 = parseFloat(document.querySelector('[data-key="val1"]').value || '0') || 0;
  const val2 = parseFloat(document.querySelector('[data-key="val2"]').value || '0') || 0;
  const fmt = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (mode === 'of') {
    // What is X% of Y?
    if (val2 < 0) return 'Enter a positive number.';
    const result = (val1 / 100) * val2;
    return val1 + '% of ' + fmt(val2) + ' = ' + fmt(result);
  }
  if (mode === 'iswhat') {
    // X is what % of Y?
    if (val2 === 0) return 'Cannot divide by zero.';
    const pct = (val1 / val2) * 100;
    return fmt(val1) + ' is ' + pct.toFixed(2) + '% of ' + fmt(val2);
  }
  if (mode === 'change') {
    // % increase/decrease from val1 to val2
    if (val1 === 0) return 'Original value cannot be zero.';
    const pct = ((val2 - val1) / Math.abs(val1)) * 100;
    const dir = pct >= 0 ? 'increase' : 'decrease';
    return 'From ' + fmt(val1) + ' to ' + fmt(val2) + ' = ' + Math.abs(pct).toFixed(2) + '% ' + dir;
  }
  return 'Select a calculation mode.';
}
module.exports = { calculate };
