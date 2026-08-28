function calculate(input){
 input=input||{};var subtotal=Number(input.subtotal),tax=Number(input.tax),tipPct=Number(input.tipPct),people=Number(input.people),tipOnTax=!!input.tipOnTax,roundMode=input.roundMode||'none';
 if(![subtotal,tax,tipPct,people].every(Number.isFinite))return {error:'Every input must be a finite number'};
 if(subtotal<0||tax<0)return {error:'Bill and tax amounts cannot be negative'};
 if(tipPct<0)return {error:'Tip rate cannot be negative'};
 if(!Number.isInteger(people)||people<1)return {error:'People must be a whole number of at least one'};
 if(['none','up-dollar','up-five'].indexOf(roundMode)<0)return {error:'Choose a supported rounding option'};
 var tipBase=subtotal+(tipOnTax?tax:0),tip=tipBase*tipPct/100,unroundedTotal=subtotal+tax+tip,rawShare=unroundedTotal/people,perPerson=rawShare;
 if(roundMode==='up-dollar')perPerson=Math.ceil(rawShare);if(roundMode==='up-five')perPerson=Math.ceil(rawShare/5)*5;
 var total=roundMode==='none'?unroundedTotal:perPerson*people,roundingExtra=Math.round((total-unroundedTotal)*100)/100,effectiveTipPct=tipBase?tip/tipBase*100:0;
 var out={subtotal:subtotal,tax:tax,tipPct:tipPct,tipBase:tipBase,tip:tip,unroundedTotal:unroundedTotal,total:total,people:people,perPerson:perPerson,roundingExtra:roundingExtra,effectiveTipPct:effectiveTipPct};
 if(Object.keys(out).some(function(k){return typeof out[k]==='number'&&!Number.isFinite(out[k])}))return {error:'The entered values produce a result outside the supported range'};return out;
}
module.exports = { calculate };
