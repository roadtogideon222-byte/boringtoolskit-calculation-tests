function calculate(input) {
  const weight = parseFloat(document.querySelector('[data-key="weight"]').value || '0') || 0;
  const heightFt = parseFloat(document.querySelector('[data-key="heightFt"]').value || '0') || 0;
  const heightIn = parseFloat(document.querySelector('[data-key="heightIn"]').value || '0') || 0;
  const heightM = (heightFt * 0.3048) + (heightIn * 0.0254);
  if (weight <= 0 || heightM <= 0) return {html:'<div class="result-message result-invalid"><strong>Check the inputs</strong><span>Enter a valid weight and height.</span></div>'};
  const weightKg = weight * 0.453592;
  const bmi = weightKg / (heightM * heightM);
  const cat = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese';
  const color = cat === 'Underweight' ? '#3b82f6' : cat === 'Normal' ? '#16a34a' : cat === 'Overweight' ? '#f59e0b' : '#dc2626';
  const pct = Math.max(0, Math.min(100, (bmi - 14) / (40 - 14) * 100));
  const esc = v => String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  return {html:
    '<div class="rich-result"><div class="result-hero"><span class="result-hero-label">Your BMI</span>' +
    '<strong class="result-hero-value">' + bmi.toFixed(1) + '</strong>' +
    '<p class="result-hero-summary"><span class="bmi-cat-chip" style="background:' + color + '">' + cat + '</span> for ' +
    esc(heightFt + '&prime;' + heightIn + '&Prime;') + ' / ' + weight + ' lb</p></div>' +
    '<div class="bmi-band" role="img" aria-label="CDC BMI categories band, marker at ' + bmi.toFixed(1) + '">' +
    '<span class="bmi-band-seg seg-under"></span><span class="bmi-band-seg seg-normal"></span><span class="bmi-band-seg seg-over"></span><span class="bmi-band-seg seg-obese"></span>' +
    '<span class="bmi-marker" style="left:' + pct.toFixed(1) + '%"></span></div>' +
    '<div class="bmi-scale"><span>14</span><span>18.5</span><span>25</span><span>30</span><span>40</span></div>' +
    '<p class="result-note">CDC adult categories: underweight &lt;18.5, normal 18.5–24.9, overweight 25–29.9, obese 30+. BMI is a screening estimate — it does not measure body fat directly and can misclassify muscular or older adults.</p></div>'
  };
}
module.exports = { calculate };
