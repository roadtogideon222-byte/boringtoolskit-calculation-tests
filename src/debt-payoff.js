function calculate(input) {
  const read = (key) => Number(document.querySelector(`[data-key="${key}"]`)?.value || 0);
  const balance = read('balance');
  const apr = read('apr');
  const payment = read('payment');
  const extra = read('extra');
  if (!(balance > 0) || apr < 0 || !(payment > 0) || extra < 0) {
    return 'Enter a positive balance and payment, a non-negative APR, and a non-negative extra payment.';
  }

  const monthlyRate = apr / 100 / 12;
  const firstMonthInterest = balance * monthlyRate;
  if (payment <= firstMonthInterest) {
    return 'Payment too low. First-month interest ($' + firstMonthInterest.toFixed(2) + ') meets or exceeds the base payment, so this debt will not amortize under these assumptions.';
  }

  function amortize(monthlyPayment) {
    let remaining = balance;
    let months = 0;
    let interest = 0;
    let paid = 0;
    while (remaining > 0.005 && months < 1200) {
      const charge = remaining * monthlyRate;
      const due = remaining + charge;
      const actualPayment = Math.min(monthlyPayment, due);
      if (actualPayment <= charge) return { valid: false };
      remaining = due - actualPayment;
      interest += charge;
      paid += actualPayment;
      months += 1;
    }
    return { valid: remaining <= 0.005, months, interest, paid };
  }

  const baseSchedule = amortize(payment);
  const acceleratedSchedule = amortize(payment + extra);
  if (!baseSchedule.valid || !acceleratedSchedule.valid) {
    return 'The balance does not pay off within 100 years under these assumptions. Increase the payment or verify the inputs.';
  }

  const money = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const duration = (months) => {
    const years = Math.floor(months / 12);
    const remainder = months % 12;
    const parts = [];
    if (years) parts.push(years + ' year' + (years === 1 ? '' : 's'));
    if (remainder || !parts.length) parts.push(remainder + ' month' + (remainder === 1 ? '' : 's'));
    return parts.join(' ');
  };
  const monthsSaved = Math.max(0, baseSchedule.months - acceleratedSchedule.months);
  const interestSaved = Math.max(0, baseSchedule.interest - acceleratedSchedule.interest);

  return 'Scope: Single-debt payoff estimate\n' +
    'Monthly Payment With Extra: $' + money(payment + extra) + '\n' +
    'Payoff Time: ' + duration(acceleratedSchedule.months) + '\n' +
    'Total Interest: $' + money(acceleratedSchedule.interest) + '\n' +
    'Total Paid: $' + money(acceleratedSchedule.paid) + '\n' +
    'Base Payment Payoff: ' + duration(baseSchedule.months) + '\n' +
    'Time Saved With Extra Payment: ' + duration(monthsSaved) + '\n' +
    'Interest Saved With Extra Payment: $' + money(interestSaved);
}
module.exports = { calculate };
