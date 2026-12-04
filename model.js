export const statuses = ['未收藏','必去','感兴趣','待研究','不感兴趣'];
export const uid = () => globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
export function daysBetween(first,last) {
  if (!first || !last) return [];
  const start=Date.parse(first), end=Date.parse(last);
  return Number.isFinite(start+end) && end>=start && end-start<31*86400000
    ? Array.from({length:(end-start)/86400000+1},(_,i)=>new Date(start+i*86400000).toISOString().slice(0,10)) : [];
}
export function generate(plan, project, candidates) {
  const dates=daysBetween(plan.start,plan.end);
  if (!dates.length) return false;
  const locked=Object.fromEntries(Object.entries(plan.days).filter(([,day])=>day.locked));
  const seen=new Set(Object.values(locked).flatMap(day=>day.items.map(item=>item.id)));
  const base=(project.base||'').replace(/市区$/,'');
  const free=dates.filter(date=>!locked[date]);
  const canLeaveEndpoint=free.some(date=>date!==dates[0]&&date!==dates.at(-1)&&(!project.visa||date>=project.visa));
  const usable=free.filter(date=>(!project.visa||date>=project.visa)&&(!canLeaveEndpoint||date!==dates[0]&&date!==dates.at(-1)));
  const grouped=Map.groupBy ? Map.groupBy(candidates.filter(p=>!seen.has(p.id)),p=>p.area) : candidates.filter(p=>!seen.has(p.id)).reduce((m,p)=>m.set(p.area,[...(m.get(p.area)||[]),p]),new Map());
  const allocated={};
  const deferred=[];
  for (const [area, group] of grouped) {
    const cap=area.startsWith(base)&&base?360:300;
    let date, used=0;
    for (const place of group) {
      if (!date || used+place.min>cap) {date=usable.shift(); used=0;}
      if (!date) {deferred.push(place.id); continue;}
      (allocated[date]??=[]).push({id:place.id,min:place.min,cost:''});
      used+=place.min;
    }
  }
  plan.days={...Object.fromEntries(dates.map(date=>[date,{locked:false,items:allocated[date]||[]} ])),...locked};
  plan.deferred=deferred;
  return true;
}
export function priceFor(place,date) {
  return place?.price!==undefined && (!place.start||date>=place.start) && (!place.end||date<=place.end) ? place.price : null;
}
export function quoteValue(quote,rates) {
  const rate=quote.currency==='CNY'?1:Number(rates[quote.currency]);
  if (!(rate>0)||quote.amount===''||quote.amount==null) return null;
  return (Number(quote.amount)+Number(quote.taxes||0)+Number(quote.baggage||0)+Number(quote.extra||0))*rate;
}
export function quoteCategories(quotes,rates){
  const categories={flight:{total:0,count:0,missing:0},stay:{total:0,count:0,missing:0},other:{total:0,count:0,missing:0}};
  for(const quote of quotes){
    const category=quote.type==='机票'?'flight':['酒店','温泉住宿','额外住宿'].includes(quote.type)?'stay':'other';
    const row=categories[category];
    row.count++;
    const value=quoteValue(quote,rates);
    if(value===null)row.missing++;
    else row.total+=value;
  }
  return categories;
}
export function extract(text) {
  const data={};
  const aliases={名称:'name',地点:'name',总价:'amount',币种:'currency',房型:'room',取消截止:'cancel',预付款:'prepay',交通:'notes',体验:'notes',行李:'baggage',未含税费:'taxes',链接:'url',入住:'start',退房:'end',出发:'start',返程:'end'};
  for (const line of text.split(/\r?\n/)) {
    const match=line.trim().match(/^([^：:]+)[:：]\s*(.+)$/);
    if (!match||!Object.hasOwn(aliases,match[1])) continue;
    const key=aliases[match[1]], value=match[2].trim();
    if (['amount','baggage','taxes'].includes(key)) {
      const number=value.replace(/,/g,'').match(/(?:^|\s|[¥￥$])([\d]+(?:\.\d{1,2})?)(?![\d.])/);
      if (number) data[key]=number[1];
      const currency=value.match(/\b(JPY|CNY|HKD|USD|TWD|KRW|EUR|SGD)\b/i);
      if (key==='amount'&&currency) data.currency=currency[1].toUpperCase();
    } else if (key==='notes') data.notes=[data.notes, value].filter(Boolean).join('；');
    else data[key]=value;
  }
  return data;
}

