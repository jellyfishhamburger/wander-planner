import { places, routes, sources, checked } from './data.js';
import { statuses, uid, daysBetween, generate, priceFor, quoteValue, quoteCategories, extract } from './model.js';
import { camera, hokkaidoView, mountMap } from './map.js';
import { fallback, latestRates, rateSource } from './rates.js';
import { featured, tripNotes, draftOptions, datedDraft } from './discovery.js';

const key='wander-planner-v1';
const tabs=[[0,'发现'],[1,'收藏'],[3,'规划'],[4,'决策']];
const newPlan=(name='方案 A',start='',end='')=>({id:uid(),name,start,end,days:{},deferred:[]});
const initialPlan=newPlan();
const defaults={
  project:{name:'北海道旅行',party:2,base:'札幌',airports:'',visa:'',transport:'',budget:'',notes:''},
  saved:{}, wishes:[], articles:[], routeIds:[], quotes:[], plans:[initialPlan], planId:initialPlan.id, currency:'JPY', jpyRate:''
};
let state;
try {state=JSON.parse(localStorage.getItem(key))||defaults;} catch {state=defaults;}
let tab=0,selected='tengu',category='全部',editingProject=false,editingQuote=null,dragged=null;
let guideId=null, region='全部地区';
let cleanups=[],noticeTimer;
let fx=fallback;
const $=id=>document.getElementById(id);
const view=$('view');
const h=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=value=>{try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)?h(u.href):'';}catch{return '';}};
const link=(value,label)=>url(value)?'<a href="'+url(value)+'" target="_blank" rel="noopener noreferrer">'+h(label)+'</a>':'';
const find=id=>places.find(p=>p.id===id);
const plan=()=>state.plans.find(p=>p.id===state.planId);
const button=(act,label,id='',extra='')=>`<button type="button" data-action="${act}" data-id="${h(id)}" ${extra}>${h(label)}</button>`;
const input=(label,name,value='',type='text',attrs='')=>`<label>${h(label)}<input name="${name}" type="${type}" value="${h(value)}" ${attrs}></label>`;
const textArea=(label,name,value='')=>`<label>${h(label)}<textarea name="${name}">${h(value)}</textarea></label>`;
const select=(label,name,options,value,attrs='')=>`<label>${h(label)}<select name="${name}" ${attrs}>${options.map(o=>`<option ${o===value?'selected':''}>${h(o)}</option>`).join('')}</select></label>`;
const n=value=>new Intl.NumberFormat('zh-CN',{maximumFractionDigits:2}).format(value);
const yuan=value=>'¥'+n(value);
function toast(message) {
  $('notice').textContent=message;clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>$('notice').textContent='',5500);
}
function save(message) {
  try{localStorage.setItem(key,JSON.stringify(state));}
  catch{toast('浏览器存储空间不足，本次更改可能无法在刷新后保留。');return;}
  if(message)toast(message);
}
function photo(place) {
  const photos={
    tengu:['https://www.visit-hokkaido.jp/lsc/upfile/spot/0001/0038/10038_9_l.jpg',place.url,'北海道旅游局'],
    bath:['https://jozankei.jp/en/wp-content/uploads/sites/2/2022/02/fbafe51c712e8e662942d49643878bec-800x530.jpg','https://jozankei.jp/en/oneday/hoheikyo-onsen/','定山溪旅游协会'],
    market:['https://www.sapporo.travel/cms/wp-content/uploads/2020/10/MV_slide4.jpg',place.url,'札幌旅游局']
  };
  const info=photos[place.id];
  return info?`<img class="place-photo" src="${info[0]}" alt="${h(place.name)}实景" loading="lazy"><p class="subtle">实景来源 ${link(info[1],info[2])}</p>`:`<p class="subtle">${link(place.url,'查看来源页图文')}</p>`;
}
function projectView(){
  const p=state.project;
  return `<form class="card" data-form="project"><h2>旅行项目</h2><div class="field-grid">
  ${input('项目名称','name',p.name,'text','required')}${input('成人数','party',p.party,'number','min="1" max="20" required')}
  ${input('住宿基地','base',p.base)}${input('候选出发机场','airports',p.airports)}${input('签证最早取得日','visa',p.visa,'date')}
  ${input('交通偏好','transport',p.transport)}${input('预算上限与币种','budget',p.budget)}</div>
  ${textArea('偏好与约束','notes',p.notes)}<div class="actions"><button class="primary">保存旅行项目</button>${button('project','关闭')}</div></form>`;
}
function guide(place,id='place-guide'){
  const story=featured.find(entry=>entry.id===place.id);
  if(!story)return '';
  const notes=story.notes.map(key=>tripNotes[key]);
  return `<article class="card judgment" id="${id}">
  <div class="guide-heading"><div><p class="eyebrow">${h(story.theme)}</p><h2>${h(place.name)}</h2></div><span class="pill">${h(story.recommendation)}</span></div>
  <p class="guide-lead">${h(story.lead)}</p>
  <dl><dt>为什么去</dt><dd>${h(story.payoff)}</dd><dt>什么情况下跳过</dt><dd>${h(story.caveat)}</dd>
  <dt>无车怎么去</dt><dd>${h(place.travel)}</dd><dt>费用</dt><dd>${h(story.fee)}</dd></dl>
  <div class="guide-sources"><h3>读到的实际经历</h3>
  ${notes.map(note=>`<section class="source-entry"><span class="pill">${h(note.type)}</span><h4>${link(note.url,note.title)}</h4><p>${h(note.text)}</p></section>`).join('')}
  <p class="subtle">人工编选 · 查阅 2026-12-05 · ${link(place.url,'官方资料')}${story.extra?' · '+link(...story.extra):''}</p></div>
  <div class="actions">${button('save-place',state.saved[place.id]&&state.saved[place.id]!=='不感兴趣'?'取消收藏':'收藏体验',place.id,'class="primary"')}${button('show-on-map','在地图看位置',place.id)}</div>
  </article>`;
}
function discovery(){
  const active=guideId&&find(guideId);
  return `${explore()}<section class="discovery-heading" id="featured"><div><h2>发现你喜欢的北海道</h2><p>从札幌出发，挑几件真正想做的事。</p></div>
  ${button('tab','看三日草案',3,'class="planner-link"')}</section><div class="discovery-grid">
  ${featured.map(story=>{
    const place=find(story.id), saved=Boolean(state.saved[place.id]&&state.saved[place.id]!=='不感兴趣');
    return `<article class="experience-card">
    <div class="experience-cover"><img src="${h(story.image)}" alt="${h(place.name)}实景" ${story.id==='funami'?'fetchpriority="high"':'loading="lazy"'}><span class="cover-tag">${h(place.area)}</span>
    ${button('save-place',saved?'♥':'♡',place.id,'class="heart" aria-label="'+(saved?'取消收藏':'收藏')+h(place.name)+'" aria-pressed="'+saved+'"')}</div>
    <div class="experience-copy"><p class="subtle">${h(story.theme)} · ${h(story.recommendation)}</p><h3>${h(place.name)}</h3><p>${h(story.lead)}</p>
    <p class="photo-credit">${link(story.photoPage||place.url,story.photoBy+'实景')}</p>
    ${button('guide','看体验与依据',place.id,'class="evidence-button" aria-expanded="'+(guideId===place.id)+'"')}</div></article>`;
  }).join('')}</div>${active?guide(active):''}
  <p class="source-policy">精选依据为已读游客原文及官方交通资料，按冬季无车出行的取舍人工编选。具有明确导购内容的原文单独标记；没有计算全站口碑排名。</p>`;
}
const areas=['全部地区',...new Set(places.map(p=>p.area))];
const regionPlaces=()=>places.filter(p=>region==='全部地区'||p.area===region);
const visiblePlaces=()=>regionPlaces().filter(p=>category==='全部'||p.tags.includes(category));
function fitVisiblePlaces(){
  if(region==='全部地区'&&category==='全部'){Object.assign(camera,hokkaidoView);return;}
  const filtered=visiblePlaces();
  const bounds=key=>[Math.min(...filtered.map(p=>p[key])),Math.max(...filtered.map(p=>p[key]))];
  const [south,north]=bounds('lat'),[west,east]=bounds('lng');
  const span=Math.max((north-south)*1.4,east-west,.07);
  Object.assign(camera,{lat:(north+south)/2,lng:(east+west)/2,zoom:Math.min(12,Math.max(6,Math.floor(Math.log2(360/span))))});
}
function explore(){
  const filters=['全部',...new Set(regionPlaces().flatMap(p=>p.tags))];
  const visible=visiblePlaces();
  const place=visible.find(p=>p.id===selected)||visible[0];
  selected=place.id;
  const articles=[...(['blue','falls','tree'].includes(place.id)?[{type:'游客原文',title:'Letters from Asia 美瑛冬日游记',url:sources.diary,body:'作者记述了冬季公共巴士拥挤、订餐和摄影步行经历，其公开目录提到青池、白须瀑布和圣诞树。',published:'2025-01-12',checked}]:[]),
    ...(place.id==='tengu'?[{type:'新闻原文',title:'北海道 UHB ·《情书》取景地报道',url:sources.film,published:'2024-12-07',checked}]:[]),
    ...(['tengu','canal','funami','musicbox','shiki','nakajima','tanuki','susukino','choco'].includes(place.id)?[{type:'游客笔记来源',title:'北海道三日游｜小樽、美瑛、札幌',url:sources.rednoteTrip,body:'作者记录了从札幌搭公共交通往返小樽、美瑛，以及札幌市区步行游览。八音盒博物馆来自作者的评论补充。车次和费用以本次实际查询为准。',checked:'2026-12-05'}]:[]),
    ...(['sankaku','tv','beer','odori','market'].includes(place.id)?[{type:'游客原文',title:'札幌与小樽三月公共交通游记 · Reddit',url:sources.marchTrip,body:'作者分享了不租车出游、机场列车拥挤、地下通道与餐厅排队的经历。三角市场的用餐评价属于个人体验。',checked:'2026-12-05'}]:[]),
    ...(['shrine','bath','hell'].includes(place.id)?[{type:'游客原文',title:'一月底北海道不自驾游记 · Reddit',url:sources.winterTrip,body:'作者去了雪中的北海道神宫，并预约巴士往返丰平峡温泉。其行程遇到降雪和停运风险，班次须重新查询。',checked:'2026-12-05'}]:[]),
    ...state.articles.filter(x=>x.place===place.id)];
  return `<div class="map-heading"><h2>北海道景点地图</h2><a href="#featured">看精选体验 ↓</a></div>
  <div class="map-filters">${select('地区','region',areas,region)}${select('体验','category',filters,category)}</div>
  <div class="explore"><div class="map-shell"><div id="map" class="map" tabindex="0" aria-label="北海道地点地图"></div>
  <div class="map-controls"><button id="zoom-in" aria-label="放大">＋</button><button id="zoom-out" aria-label="缩小">−</button><button id="zoom-home">复位</button></div>
  <div class="attribution">${link('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors')}</div><p class="map-hint subtle">底图载入中。离线时可用坐标点和地点列表。</p></div>
  <aside>${guide(place,'map-place-guide')}<article class="card detail"><span class="pill">${h(place.area)} · ${h(place.tags.join(' / '))}</span><h2>${h(place.name)}</h2>${photo(place)}
  <p>${h(place.travel)}</p><p class="subtle">${place.price!==undefined?'¥'+n(place.price)+'／成人 · '+h(place.priceNote):'活动费用待核对'}<br>官方资料 · 查询 ${h(place.checked||checked)} · ${link(place.url,'打开来源')}</p>
  <div class="actions">${select('收藏状态','place-status',statuses,state.saved[place.id]||statuses[0],'data-place="'+place.id+'"')}
  ${button('save-place',state.saved[place.id]&&state.saved[place.id]!=='不感兴趣'?'取消收藏':'收藏地点',place.id)}</div>
  <details><summary>攻略与来源（${articles.length}）</summary>
  ${articles.map(a=>`<div class="item"><strong>${link(a.url,a.title)||h(a.title)}</strong><p class="subtle">${h(a.type)} · ${a.published?'发布 '+h(a.published)+' · ':''}记录 ${h(a.checked)}</p>
  ${a.body?`<p>${a.type==='游客原文'?'AI 摘要 · ':''}${h(a.body)}</p>`:''}</div>`).join('')||'<p>等待补充游客记录。</p>'}
  <form data-form="article"><input type="hidden" name="place" value="${place.id}"><div class="field-grid">
  ${input('标题','title','','text','required')}${input('原始分享链接','url','','url')}${select('内容类型','type',['用户提供 · 未核验','游客原文链接 · 用户标记','AI 摘要 · 未核验'],'用户提供 · 未核验')}
  ${input('发布日','published','','date')}</div>${textArea('笔记摘录或自己的记录','body')}<div class="actions"><button>保存来源</button></div></form>
  <form data-form="article-batch"><input type="hidden" name="place" value="${place.id}"><p class="subtle">一次粘贴多条小红书分享文字，每条一行。将链接关联到当前地点，正文仍需打开来源核对。</p>
  ${textArea('小红书分享文字','shares')}<div class="actions"><button>批量保存链接</button></div></form></details></article>
  <section class="card"><h3>地点列表 · ${visible.length}</h3><div class="place-list">${visible.map((p,i)=>`<button data-action="place" data-id="${p.id}" aria-pressed="${p.id===place.id}"><span>${i+1}. ${h(p.name)}</span><small>${h(p.area)}</small></button>`).join('')}</div></section></aside></div>`;
}
function wishes(){
  return `<form data-form="wish" class="card"><h2>记下想体验的事</h2><div class="field-grid">
  ${input('想做什么','title','','text','required placeholder="例如：想泡雪中温泉"')}${select('状态','status',statuses.slice(1),'感兴趣')}</div>
  <div class="actions"><button class="primary">添加愿望</button></div></form><div class="grid">
  ${[...Object.entries(state.saved).map(([id,status])=>({id,title:find(id)?.name,status,place:true})),...state.wishes].map(w=>`<article class="card"><h3>${h(w.title)}</h3>
  ${w.place?select('状态','place-status',statuses,w.status,'data-place="'+w.id+'"'):select('状态','wish-status',statuses.slice(1),w.status,'data-wish="'+w.id+'"')}
  <div class="actions">${w.place?button('go-place','地图查看',w.id):button('remove-wish','移除愿望',w.id)}</div></article>`).join('')||'<p>还没有收藏或愿望。</p>'}</div>`;
}
function reference(){
  return `${planningNav()}<p>按耗时、覆盖地点和已知费用比较。团体巴士依赖整条产品的集合与接送安排，单独收藏景点后请另查公共交通。</p>
  <div class="grid">${routes.map(r=>`<article class="card"><span class="pill">${h(r.type)}</span><h2>${h(r.name)}</h2><p class="metric">${h(r.time)} · ${h(r.price||'日期报价未核验')}</p><p>${h(r.detail)}</p>
  <p class="subtle">公开资料查阅 ${checked} · ${link(r.url,r.type==='自由行参考'?'设施原文':'产品与库存查询')}</p><div class="actions">${button('route',state.routeIds.includes(r.id)?'取消收藏路线':'收藏整条路线',r.id)}
  </div>${r.places.length?`<ol class="route-timeline">${r.places.map(id=>`<li><span>${h(find(id).name)}</span>${button('route-place',state.saved[id]&&state.saved[id]!=='不感兴趣'?'已收藏':'收藏地点',id)}</li>`).join('')}</ol>`:''}</article>`).join('')}</div>`;
}
function planningNav(){
  return `<div class="chips">${button('tab','我的方案',3,'aria-pressed="'+(tab===3)+'"')}${button('tab','参考路线',2,'aria-pressed="'+(tab===2)+'"')}</div>`;
}
function suggestedPlans(){
  return `<section class="starter"><h2>先拿一份能改的三日草案</h2><p>每天从札幌出发并回札幌。填写第一个完整游览日，草案会另存为新方案。</p>
  <div class="grid">${draftOptions.map(option=>`<form class="card" data-form="draft"><input type="hidden" name="option" value="${option.id}">
  <span class="pill">自由行草案 · 班次和名额待确认</span><h3>${h(option.name)}</h3>
  <ol class="route-timeline">${option.days.map(ids=>`<li><span>${ids.map(id=>h(find(id).name)).join(' → ')}</span></li>`).join('')}</ol>
  <p class="subtle">${h(option.note)}</p>${input('第一个完整游览日','start','','date','required')}<div class="actions"><button class="primary">另存这份草案</button></div></form>`).join('')}</div></section>`;
}
function tripTotals(p) {
  let activity=0, missing=0, minutes=0;
  for(const [date,day] of Object.entries(p.days)) for(const item of day.items){
    const price=priceFor(find(item.id),date);
    if(item.cost!==''&&item.cost!=null)activity+=Number(item.cost);
    else if(price===null)missing++;
    else activity+=price*state.project.party;
    minutes+=Number(item.min||0);
  }
  return {activity,missing,minutes};
}
function itinerary(){
  const p=plan(), dates=daysBetween(p.start,p.end), totals=tripTotals(p);
  const dayKeys=[...new Set([...dates,...Object.keys(p.days)])].sort();
  return `${planningNav()}${suggestedPlans()}<section class="card" id="trip-plan"><div class="actions">${state.plans.map(x=>button('plan',x.name,x.id,'aria-pressed="'+(p.id===x.id)+'"')).join('')}${button('new-plan','复制新方案')}</div>
  <form data-form="plan"><h2>日期与候选地点</h2><div class="field-grid">${input('方案名','name',p.name,'text','required')}
  ${input('抵达日','start',p.start,'date','required')}${input('离开日','end',p.end,'date','required')}</div>
  <div class="actions"><button name="intent" value="save">更新日期</button><button name="intent" value="generate" class="primary">从收藏生成</button></div></form>
  <p class="subtle">按必去优先及区域分组，参考住宿基地与签证日期。默认保留抵离日。生成会替换未锁定日；行程默认时间为可编辑的停留估算。</p>
  ${p.deferred.length?`<p class="warning">待安排 ${p.deferred.map(id=>h(find(id)?.name)).join('、')}</p>`:''}
  <p class="metric">已计活动 ${yuan(totals.activity*fx.rates.JPY)} 人民币 · 停留 ${n(totals.minutes/60)} 小时 · ${totals.missing} 项费用待填</p>
  <p class="subtle">按 ${state.project.party} 成人计算公布单价。雪票、入浴只是活动部分。交通、用餐和其他支出按已录报价计入。</p></section>
  <div class="grid">${dayKeys.map(date=>{
    const day=p.days[date]||{locked:false,items:[]};
    const minutes=day.items.reduce((sum,item)=>sum+Number(item.min||0),0);
    const areas=new Set(day.items.map(item=>find(item.id)?.area));
    return `<section class="card day" data-day="${date}"><div class="actions"><h2>${date}</h2>${button('lock',day.locked?'解锁':'锁定',date)}</div>
    ${!dates.includes(date)?'<p class="warning">原日期安排保留，移到新日期后可清空。</p>':''}
    ${state.project.visa&&date<state.project.visa?'<p class="warning">早于项目签证预计日期。</p>':''}
    ${minutes>360||areas.size>1?'<p class="warning">当天停留较长或跨区，需核对公共交通衔接。</p>':''}
    ${day.items.map((item,i)=>{
      const place=find(item.id), pub=priceFor(place,date);
      return `<div class="item" data-item="${date}|${i}" draggable="${!day.locked}"><h3>${h(place?.name)}</h3><p class="subtle">${h(place?.travel)}<br>
      ${pub===null?'活动价格待确认':'公布价格 ¥'+n(pub)+'／成人 · '+link(place.url,'官方来源')}</p>
      ${day.locked?`<p>停留 ${item.min} 分钟 · 手动活动费用 ${item.cost===''?'未填':'¥'+n(item.cost)}</p>`:`<div class="field-grid">
      ${input('停留分钟','item-min',item.min,'number','min="0" max="1440" data-row="'+date+'|'+i+'"')}
      ${input('全员活动费用 JPY（留空用公布价）','item-cost',item.cost,'number','min="0" step="0.01" data-row="'+date+'|'+i+'"')}
      <label>移到日期<select name="move-day" data-row="${date}|${i}"><option value="">选择日期</option>${dates.filter(d=>d!==date&&!p.days[d]?.locked).map(d=>'<option>'+d+'</option>').join('')}</select></label>
      <label>替换地点<select name="replace-item" data-row="${date}|${i}"><option value="">选择地点</option>${places.filter(a=>a.id!==item.id).map(a=>`<option value="${a.id}">${h(a.name)}</option>`).join('')}</select></label></div>
      <div class="actions">${button('up','上移',date+'|'+i)}${button('down','下移',date+'|'+i)}${button('delete-item','删除',date+'|'+i)}</div>`}</div>`;
    }).join('')||'<p>暂未安排</p>'}
    ${day.locked?'':`<form data-form="day"><input type="hidden" name="date" value="${date}"><div class="actions"><label>加入地点<select name="place">${places.map(a=>`<option value="${a.id}">${h(a.name)}</option>`).join('')}</select></label><button>加入当天</button></div></form>`}</section>`;
  }).join('')}</div>`;
}
function decisions(){
  const p=plan(), totals=tripTotals(p);
  const activity=totals.activity*fx.rates.JPY;
  const seed=editingQuote?state.quotes.find(q=>q.id===editingQuote)||{}:{};
  const types=['机票','酒店','温泉住宿','地面交通','额外住宿','其他'];
  const priceStates=['用户手动录入','用户截图转录','缓存价格 · 用户提供','历史价格 · 用户提供','可订价格 · 用户观察未复核'];
  const groups=state.quotes.reduce((result,quote)=>{
    (result[quote.group]??=[]).push(quote);
    return result;
  },Object.create(null));
  const comparisons=Object.entries(groups).map(([group,quotes])=>{
    const known=quotes.map(q=>quoteValue(q,fx.rates));
    const categories=quoteCategories(quotes,fx.rates);
    const subtotal=known.reduce((sum,v)=>sum+(v||0),0);
    const mismatch=quotes.some(q=>p.start&&q.start&&q.start<p.start||p.end&&q.end&&q.end>p.end);
    const partyMismatch=quotes.some(q=>q.party&&Number(q.party)!==Number(state.project.party));
    const missingDates=quotes.some(q=>['机票','酒店','温泉住宿','额外住宿'].includes(q.type)&&(!q.start||!q.end));
    const pendingTax=quotes.some(q=>!q.taxStatus||q.taxStatus==='待核对'||q.taxStatus==='报价有未含税费'&&!q.taxes);
    const incomplete=known.some(x=>x===null)||mismatch||partyMismatch||missingDates||pendingTax||!categories.flight.count||!categories.stay.count||totals.missing>0;
    return {group,quotes,known,categories,subtotal,mismatch,partyMismatch,missingDates,pendingTax,incomplete};
  });
  const cell=row=>!row.count?'未录入':yuan(row.total)+(row.missing?'（部分已知）':'');
  return `<section class="card"><h2>机票与住宿方案比较</h2><p>按 ${state.project.party} 名成人比较。各组合分别加总机票、住宿和其他已录费用。报价以原币录入，表格统一换算为人民币。</p>
  <p class="subtle">${fx.date} · ${fx.state} · ${link(rateSource,'Frankfurter 数据源')} · 实际支付可能含换汇手续费</p>
  ${comparisons.length?`<div class="table-scroll"><table><thead><tr>${['组合','机票','住宿','其他已录','本行程活动','已知合计（CNY）'].map(title=>'<th scope="col">'+title+'</th>').join('')}</tr></thead><tbody>
  ${comparisons.map(({group,categories,subtotal,incomplete})=>`<tr><th scope="row">${h(group)}</th><td>${cell(categories.flight)}</td><td>${cell(categories.stay)}</td><td>${cell(categories.other)}</td><td>${yuan(activity)}${totals.missing?'（部分已知）':''}</td><td>${yuan(subtotal+activity)}${incomplete?' · 待补齐':''}</td></tr>`).join('')}</tbody></table></div>`:''}</section>
  <div class="grid">${comparisons.map(({group,quotes,known,mismatch,partyMismatch,missingDates,pendingTax})=>{
    return `<article class="card"><h3>${h(group)}</h3>
    ${mismatch?'<p class="warning">报价日期超出当前行程，需复查。</p>':''}
    ${partyMismatch?'<p class="warning">报价人数与旅行项目不同，需重新询价。</p>':''}
    ${missingDates||pendingTax?'<p class="warning">有报价缺少日期或税费确认，合计仅供参考。</p>':''}
    ${!quotes.some(q=>q.type==='机票')||!quotes.some(q=>['酒店','温泉住宿','额外住宿'].includes(q.type))?'<p class="warning">组合缺少机票或住宿报价。</p>':''}
    ${quotes.map((q,i)=>`<div class="compare"><strong>${h(q.name)}</strong> · ${h(q.type)}<p>${h(q.start||'日期待填')} → ${h(q.end||'日期待填')} · ${h(q.party||'未填')} 成人</p>
    <p><strong>${known[i]===null?'汇率暂缺':yuan(known[i])+' 人民币（含已录加项）'}</strong> · 原报价 ${h(q.currency)} ${n(q.amount)}</p>
    <p class="subtle">${h(q.status)} · 查价 ${h(q.observed)} · ${q.url?link(q.url,'报价来源'):'来源链接未提供'} · ${h(q.taxStatus||'税费未确认')}</p>
    ${q.ticket==='分开出票'?`<p class="warning">分开出票，需独立确认误机责任、行李重托和转机保障。 ${q.wait?'计划等候 '+h(q.wait)+' 分钟。':'等待时间未填。'} ${q.airports?h(q.airports):'转机机场未确认。'}</p>`:''}
    ${q.room||q.cancel||q.prepay?`<p>房型 ${h(q.room||'待查')} · 取消截止 ${h(q.cancel||'待查')} · 预付 ${h(q.prepay||'待查')}</p>`:''}
    ${q.notes?`<p>${h(q.notes)}</p>`:''}
    <div class="actions">${button('edit-quote','编辑',q.id)}${button('delete-quote','移除',q.id)}${q.type==='温泉住宿'?button('day-bath','改为丰平峡日归',q.id):''}</div></div>`).join('')}</article>`;
  }).join('')||'<p>暂无报价。录入后可按组合对比。</p>'}</div>
  <form data-form="quote" class="card" id="quote-form"><h2>${seed.id?'编辑报价':'录入手动报价'}</h2>
  <details><summary>从截图或文字录入</summary><label>在本页预览报价截图<input type="file" accept="image/*" id="quote-image"></label><img id="quote-preview" class="upload-preview" hidden alt="所选本地报价截图">
  <p class="subtle">截图留在设备内，本版支持截图预览和人工转录。可用 iPhone 照片实况文本复制内容，再整理为「总价：JPY 12345」「房型：双床房」「取消截止：……」等带标签的行。</p>
  ${textArea('带标签的转录','transcript')}<div class="actions">${button('parse','提取字段到表单')}</div></details>
  <div class="field-grid">
  ${input('组合名','group',seed.group,'text','required list="groups"')}${input('报价名称','name',seed.name,'text','required')}${select('项目','type',types,seed.type||types[0])}
  ${input('出发或入住日','start',seed.start,'date')}${input('回程或退房日','end',seed.end,'date')}${input('适用成人数','party',seed.party||state.project.party,'number','min="1" max="20" required')}
  ${input('全员 / 一间房总额','amount',seed.amount,'number','min="0" step="0.01" required')}
  ${select('原始币种','currency',['JPY','CNY','HKD','USD','TWD','KRW','EUR','SGD'],seed.currency||'JPY')}
  ${select('税费状态','taxStatus',['待核对','报价已含税','报价有未含税费'],seed.taxStatus||'待核对')}
  ${input('未含税费','taxes',seed.taxes,'number','min="0" step="0.01"')}${input('未含托运行李','baggage',seed.baggage,'number','min="0" step="0.01"')}
  ${input('机场交通、额外住宿等加项','extra',seed.extra,'number','min="0" step="0.01"')}${input('原始预订或报价链接','url',seed.url,'url')}
  ${input('报价观察日期及时间（本地）','observed',seed.observed||new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16),'datetime-local','required')}
  ${select('来源状态','status',priceStates,seed.status||priceStates[0])}
  ${select('出票方式','ticket',['不适用或待核对','联程出票','分开出票'],seed.ticket||'不适用或待核对')}
  ${input('转机机场（到达 → 出发）','airports',seed.airports)}${input('转机等待分钟','wait',seed.wait,'number','min="0"')}
  ${input('房型','room',seed.room)}${input('免费取消截止与时区','cancel',seed.cancel)}${input('预付款条件','prepay',seed.prepay)}
  </div><datalist id="groups">${Object.keys(groups).map(x=>`<option value="${h(x)}"></option>`).join('')}</datalist>
  ${textArea('航段、房晚、站点步行、早餐、温泉或接驳备注','notes',seed.notes)}
  <div class="actions"><button class="primary">保存报价</button>${seed.id?button('cancel-quote','取消编辑'):''}</div></form>`;
}
const renderers=[discovery,wishes,reference,itinerary,decisions];
function render(){
  cleanups.forEach(fn=>fn());cleanups=[];
  $('trip-name').textContent=state.project.name;
  $('trip-meta').textContent=[state.project.party+' 成人',state.project.base,state.project.transport,state.project.airports].filter(Boolean).join(' · ');
  $('trip-count').textContent=Object.values(state.saved).filter(x=>x!=='不感兴趣').length+' 个收藏 · '+state.plans.length+' 个方案';
  $('navigation').innerHTML=tabs.map(([i,name])=>button('tab',name,i,'aria-pressed="'+((tab===i||tab===2&&i===3)&&!editingProject)+'"')).join('');
  view.innerHTML=editingProject?projectView():renderers[tab]();
  if(!editingProject&&tab===0){
    const visible=visiblePlaces();
    mountMap($('map'),visible,selected,id=>{choosePlace(id,false);if(matchMedia('(max-width:720px)').matches)($('map-place-guide')||view.querySelector('.detail'))?.scrollIntoView({block:'start'});},cleanups,fitVisiblePlaces);
    for(const img of view.querySelectorAll('.place-photo')) img.addEventListener('error',()=>{img.hidden=true;img.style.display='none';});
  }
}
function choosePlace(id,center=true){
  const p=find(id); selected=id;
  if(center&&p){camera.lat=p.lat;camera.lng=p.lng;}
  render();
}
function ensureDay(date){return plan().days[date]??={locked:false,items:[]};}
function moveItem(from,index,to,before){
  const p=plan();
  if(!to||p.days[from]?.locked||p.days[to]?.locked||!p.days[from]?.items[index]||(from===to&&index===before))return;
  const item=p.days[from].items.splice(index,1)[0], target=ensureDay(to).items;
  if(before==null)target.push(item);
  else target.splice(from===to&&index<before?before-1:before,0,item);
}
document.addEventListener('click',event=>{
  const el=event.target.closest('button[data-action]');
  if(!el)return;
  const {action,id}=el.dataset;
  const p=plan();
  if(action==='tab'){editingProject=false;tab=Number(id);render();return;}
  if(action==='guide'){guideId=id;render();$('place-guide')?.scrollIntoView({block:'start'});return;}
  if(action==='show-on-map'){region='全部地区';category='全部';choosePlace(id);$('map')?.scrollIntoView({block:'start'});return;}
  if(action==='project'){editingProject=!editingProject;render();return;}
  if(action==='place'||action==='go-place'){tab=0;if(action==='go-place'){region='全部地区';category='全部';}choosePlace(id);return;}
  if(action==='edit-quote'||action==='cancel-quote'){
    editingQuote=action==='edit-quote'?id:null;render();$('quote-form')?.scrollIntoView({block:'start'});return;
  }
  if(action==='parse'){
    const form=el.closest('form'), data=extract(form.elements.transcript.value);
    for(const [field,value] of Object.entries(data))if(form.elements[field])form.elements[field].value=value;
    if(form.querySelector('#quote-image').files.length)form.elements.status.value='用户截图转录';
    toast(Object.keys(data).length?'已填入识别字段，请对照原件确认。':'未找到带标签的字段。');return;
  }
  if(action==='save-place'||action==='route-place'){
    if(state.saved[id]&&state.saved[id]!=='不感兴趣')delete state.saved[id];else state.saved[id]='感兴趣';
  }else if(action==='route'){
    if(state.routeIds.includes(id))state.routeIds=state.routeIds.filter(x=>x!==id);else state.routeIds.push(id);
  }else if(action==='remove-wish')state.wishes=state.wishes.filter(x=>x.id!==id);
  else if(action==='plan')state.planId=id;
  else if(action==='new-plan'){
    const copy=JSON.parse(JSON.stringify(p));
    copy.id=uid();copy.name='方案 '+(state.plans.length+1);
    state.plans.push(copy);state.planId=copy.id;
  }else if(action==='lock')ensureDay(id).locked=!ensureDay(id).locked;
  else if(action==='delete-quote')state.quotes=state.quotes.filter(x=>x.id!==id);
  else if(action==='day-bath'){
    const quote=state.quotes.find(q=>q.id===id), place=find('bath');
    const dates=daysBetween(p.start,p.end), preferred=quote.start||dates[1]||dates[0];
    const date=dates.includes(preferred)&&!p.days[preferred]?.locked?preferred:dates.find(d=>!p.days[d]?.locked);
    if(!date){toast('请先设置行程日期，并保留一个未锁定日期。');return;}
    if(!confirm('从「'+quote.group+'」移除温泉住宿报价，把丰平峡加入当前行程 '+date+'？请另补该晚住宿。'))return;
    const target=ensureDay(date).items;
    if(!target.some(item=>item.id==='bath'))target.push({id:'bath',min:place.min,cost:''});
    state.quotes=state.quotes.filter(x=>x.id!==id);tab=3;
  }else if(['up','down','delete-item'].includes(action)){
    const [date,indexText]=id.split('|'), items=p.days[date]?.items, i=Number(indexText);
    if(!items||p.days[date].locked)return;
    if(action==='delete-item')items.splice(i,1);
    else {
      const j=i+(action==='up'?-1:1);
      if(j<0||j>=items.length)return;
      [items[i],items[j]]=[items[j],items[i]];
    }
  }else return;
  save('已保存');render();
});
view.addEventListener('change',event=>{
  const el=event.target;
  if(tab===0&&(el.name==='region'||el.name==='category')){
    if(el.name==='region'){region=el.value;category='全部';}else category=el.value;
    const filtered=visiblePlaces();
    fitVisiblePlaces();
    choosePlace(filtered[0].id,false);
    return;
  }
  if(el.id==='quote-image'){
    const preview=$('quote-preview'), file=el.files[0];
    if(!file){preview.hidden=true;return;}
    const fileUrl=URL.createObjectURL(file);
    preview.onload=preview.onerror=()=>URL.revokeObjectURL(fileUrl);
    preview.hidden=false;preview.src=fileUrl;return;
  }
  if(el.dataset.place){
    if(el.value===statuses[0])delete state.saved[el.dataset.place];else state.saved[el.dataset.place]=el.value;
  }else if(el.dataset.wish)state.wishes.find(w=>w.id===el.dataset.wish).status=el.value;
  else if(el.dataset.row){
    if(!el.checkValidity()){el.reportValidity();return;}
    const [date,index]=el.dataset.row.split('|'), day=plan().days[date], item=day.items[index];
    if(day.locked)return;
    if(el.name==='item-min')item.min=Number(el.value);
    if(el.name==='item-cost')item.cost=el.value;
    if(el.name==='move-day')moveItem(date,Number(index),el.value);
    if(el.name==='replace-item'&&el.value){const place=find(el.value);day.items[index]={id:place.id,min:place.min,cost:''};}
  }else return;
  save('已保存');render();
});
view.addEventListener('submit',event=>{
  const form=event.target;
  if(!form.dataset.form)return;
  event.preventDefault();
  const data=Object.fromEntries(new FormData(form)), p=plan();
  const hasBadUrl=data.url&&!url(data.url);
  if(hasBadUrl){toast('请输入 http 或 https 来源链接。');return;}
  switch(form.dataset.form){
    case 'draft':{
      const option=draftOptions.find(item=>item.id===data.option);
      if(!option)return;
      const dates=datedDraft(option.days,data.start);
      if(!dates)return;
      const range=Object.keys(dates), next=newPlan(option.name,range[0],range.at(-1));
      next.days=Object.fromEntries(Object.entries(dates).map(([date,ids])=>[date,{locked:false,items:ids.map(id=>({id,min:find(id).min,cost:''}))}]));
      state.plans.push(next);state.planId=next.id;
      save('已另存为新方案');render();$('trip-plan')?.scrollIntoView({block:'start'});return;
    }
    case 'project':state.project=data;editingProject=false;break;
    case 'wish':state.wishes.push({...data,id:uid()});break;
    case 'article':state.articles.push({...data,checked:new Date().toISOString()});break;
    case 'day':{
      const day=ensureDay(data.date), place=find(data.place);
      if(!day.locked)day.items.push({id:place.id,min:place.min,cost:''});
      break;
    }
    case 'plan':{
      if(!daysBetween(data.start,data.end).length){toast('请选择有效日期，最多 31 天。');return;}
      Object.assign(p,data);
      if(event.submitter?.value==='generate'){
        const candidates=places.filter(x=>['必去','感兴趣'].includes(state.saved[x.id])).sort((a,b)=>statuses.indexOf(state.saved[a.id])-statuses.indexOf(state.saved[b.id]));
        generate(p,state.project,candidates);
      }else for(const [date,day] of Object.entries(p.days))if(!day.items.length&&!day.locked&&(date<p.start||date>p.end))delete p.days[date];
      break;
    }
    case 'article-batch':{
      const matches=[...data.shares.matchAll(/https:\/\/(?:xhslink\.cn|xiaohongshu\.com|www\.xiaohongshu\.com)\/[^\s，。！）】]+/gi)];
      let added=0;
      for(const match of matches){
        const [whole]=match, share=whole.replace(/[),.]+$/,'');
        if(state.articles.some(x=>x.place===data.place&&x.url===share))continue;
        const beginning=data.shares.lastIndexOf('\n',match.index)+1;
        const title=data.shares.slice(beginning,match.index).trim().slice(0,120)||'小红书分享';
        state.articles.push({place:data.place,title,url:share,type:'小红书分享 · 正文未核验',checked:new Date().toISOString()});added++;
      }
      if(!added){toast('没有找到新的小红书分享链接。');return;}
      break;
    }
    case 'quote':{
      if(data.end&&data.start&&data.end<data.start){toast('结束日期需要晚于或等于开始日期。');return;}
      if(!data.group.trim()||!data.name.trim()){toast('请填写组合名称和报价名称。');return;}
      delete data.transcript;
      const quote={...data,group:data.group.trim(),name:data.name.trim(),id:editingQuote||uid()};
      state.quotes=state.quotes.filter(x=>x.id!==quote.id).concat(quote);editingQuote=null;break;
    }
  }
  save('已保存');render();
});
view.addEventListener('dragstart',e=>{const item=e.target.closest('[draggable="true"]');if(item){dragged=item.dataset.item;e.dataTransfer.setData('text/plain',dragged);e.dataTransfer.effectAllowed='move';}});
view.addEventListener('dragend',()=>{dragged=null;});
view.addEventListener('dragover',e=>{if(dragged&&e.target.closest('.day'))e.preventDefault();});
view.addEventListener('drop',e=>{
  const day=e.target.closest('.day');if(!dragged||!day)return;
  e.preventDefault();const [date,index]=dragged.split('|'), row=e.target.closest('[data-item]');
  moveItem(date,Number(index),day.dataset.day,row?Number(row.dataset.item.split('|')[1]):undefined);
  dragged=null;save('已保存');render();
});
render();
latestRates().then(value=>{
  fx=value;
  if([3,4].includes(tab)&&!editingProject&&!view.contains(document.activeElement))render();
}).catch(()=>{});


