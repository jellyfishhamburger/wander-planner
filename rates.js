export const rateSource='https://api.frankfurter.dev/v2/rates?base=CNY&quotes=JPY,HKD,USD,TWD,KRW,EUR,SGD';
const snapshot={EUR:0.13871,HKD:1.1775,JPY:24.15,KRW:198.46,SGD:0.19446,TWD:4.953,USD:0.15021};
export const fallback={date:'2026-12-04',state:'内置参考汇率快照',rates:toCny(snapshot)};
function toCny(quotes){
  return Object.fromEntries(Object.entries(quotes).map(([currency,rate])=>[currency,1/rate]));
}
export async function latestRates(){
  const response=await fetch(rateSource,{signal:AbortSignal.timeout(8000)});
  if(!response.ok)throw Error('汇率请求失败');
  const rows=await response.json();
  if(!Array.isArray(rows))throw Error('无汇率数据');
  const valid=rows.filter(row=>row.base==='CNY'&&Object.hasOwn(snapshot,row.quote)&&Number.isFinite(row.rate)&&row.rate>0&&/^\d{4}-\d{2}-\d{2}$/.test(row.date));
  const date=valid.map(row=>row.date).sort().at(-1);
  const quotes=Object.fromEntries(valid.filter(row=>row.date===date).map(row=>[row.quote,row.rate]));
  if(Object.keys(quotes).length!==Object.keys(snapshot).length||date<fallback.date)throw Error('参考汇率未齐或过旧');
  return {date,state:'在线参考汇率',rates:toCny(quotes)};
}
