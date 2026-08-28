var DAY=86400000;

function parseDate(value){if(typeof value!=='string'||!/^(\d{4})-(\d{2})-(\d{2})$/.test(value))return null;var a=value.split('-').map(Number),d=new Date(Date.UTC(a[0],a[1]-1,a[2]));return d.getUTCFullYear()===a[0]&&d.getUTCMonth()===a[1]-1&&d.getUTCDate()===a[2]?d:null}

function iso(d){return d.toISOString().slice(0,10)}

function weekday(d){return new Intl.DateTimeFormat('en-US',{weekday:'long',timeZone:'UTC'}).format(d)}

function lastDay(y,m){return new Date(Date.UTC(y,m+1,0)).getUTCDate()}

function weekdayCount(a,b,inclusive){var sign=b>=a?1:-1,start=sign===1?a:b,end=sign===1?b:a,count=0,limit=end.getTime()+(inclusive?DAY:0);for(var t=start.getTime();t<limit;t+=DAY){var w=new Date(t).getUTCDay();if(w!==0&&w!==6)count++}return count*sign}

function calculate(input){input=input||{};var mode=input.mode==='add'?'add':'difference';
 if(mode==='difference'){var start=parseDate(input.startDate),end=parseDate(input.endDate);if(!start||!end)return {error:'Enter valid calendar dates'};var signed=(end-start)/DAY,direction=signed===0?0:(signed>0?1:-1),inclusive=!!input.inclusive,total=signed;if(inclusive)total+=direction===0?1:direction;var absolute=Math.abs(total),out={mode:mode,startDate:iso(start),endDate:iso(end),direction:direction,totalDays:total,absoluteDays:absolute,fullWeeks:Math.floor(absolute/7),remainingDays:absolute%7,weekdayDays:weekdayCount(start,end,inclusive),excludeWeekends:!!input.excludeWeekends};return out}
 var base=parseDate(input.baseDate);if(!base)return {error:'Enter a valid starting date'};var vals=['years','months','weeks','days'].map(function(k){return Number(input[k]||0)});if(!vals.every(Number.isFinite)||vals.some(function(v){return v<0||!Number.isInteger(v)}))return {error:'Years, months, weeks, and days must be whole numbers of zero or more'};var sign=input.direction==='subtract'?-1:1,y=base.getUTCFullYear(),m=base.getUTCMonth(),day=base.getUTCDate(),wasLast=day===lastDay(y,m),targetMonth=m+sign*(vals[0]*12+vals[1]),targetY=y+Math.floor(targetMonth/12),targetM=((targetMonth%12)+12)%12,max=lastDay(targetY,targetM),targetDay=(input.preserveLastDay&&wasLast)?max:Math.min(day,max),result=new Date(Date.UTC(targetY,targetM,targetDay));result=new Date(result.getTime()+sign*(vals[2]*7+vals[3])*DAY);return {mode:mode,baseDate:iso(base),resultDate:iso(result),weekday:weekday(result),direction:sign,years:vals[0],months:vals[1],weeks:vals[2],days:vals[3]};
}
module.exports = { calculate };
