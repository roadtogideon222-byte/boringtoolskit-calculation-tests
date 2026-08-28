function money(v){return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(v)}

function calculate(i){const a=Number(i.amount),r=Number(i.inflationRate)/100,y=Number(i.years);if(!Number.isFinite(a)||a<0)return{error:'Amount cannot be negative.'};if(!Number.isFinite(r)||r<=-1)return{error:'Inflation rate must be above −100%.'};if(!Number.isFinite(y)||y<0||y>100)return{error:'Years must be between 0 and 100.'};const f=Math.pow(1+r,y);return{futureCost:a*f,purchasingPower:a/f,priceIncrease:a*(f-1),purchasingPowerLoss:a-a/f}}
module.exports = { calculate };
