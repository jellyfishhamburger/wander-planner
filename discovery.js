export const featured = [
  {
    id:'funami', theme:'雪中小城', recommendation:'优先安排',
    lead:'住札幌也能轻松走的一天。先看港口，再在傍晚去运河。',
    payoff:'短坡能拍到街道、屋顶与海港叠在一起。适合喜欢慢走、拍街景的人。',
    caveat:'这是日常通车的坡道。结冰时可跳过，直接沿平缓街道走去运河；没有必要为同款角度站到车道上。',
    fee:'街道本身免费；JR 与其他活动另计。',
    image:'https://www.visit-hokkaido.jp/lsc/upfile/spot/0001/0193/10193_1_l.jpg',
    photoBy:'北海道旅游局', notes:['rednote','march']
  },
  {
    id:'ski', theme:'第一次滑雪', recommendation:'先确认交通和课程',
    lead:'如果想真正学滑雪，就给它留一整天。先确认零基础课，再订往返车。',
    payoff:'适合想正式体验双板、愿意把一天留在雪场的人。预留时间给试穿、上课与归还装备。',
    caveat:'往返巴士有预约线路和不同开行日期。雪票只是部分成本，租具、课程、车票要分开确认；订不到合适的课就改日。',
    fee:'成人线上一日雪票公布价 ¥6,700 JPY。课程、租具和巴士另计。',
    image:'https://www.sapporo-kokusai.jp/info/wp-content/uploads/2021/02/5.9.jpg',
    photoPage:'https://www.sapporo-kokusai.jp/en/',
    photoBy:'札幌国际滑雪场', notes:['skiLocal'],
    extra:['https://www.sapporo-kokusai.jp/en/access/','雪场巴士与预约']
  },
  {
    id:'bath', theme:'雪中露天温泉', recommendation:'优先安排',
    lead:'想泡雪中温泉，可以札幌当天往返，空出晚上回市区吃饭。',
    payoff:'适合想放慢节奏、欣赏雪中户外浴池的人。可作为温泉旅馆太贵时的独立体验。',
    caveat:'游客遇过降雪影响回程的情况。先订回札幌的车，再决定泡多久。冬天不建议把它和滑雪硬塞进同一天。',
    fee:'官网成人入浴公布价 ¥1,300 JPY，往返交通和餐食另计。',
    image:'https://jozankei.jp/en/wp-content/uploads/sites/2/2022/02/fbafe51c712e8e662942d49643878bec-800x530.jpg',
    photoPage:'https://jozankei.jp/en/oneday/hoheikyo-onsen/',photoBy:'定山溪旅游协会',notes:['winter'],
    extra:['https://hoheikyo.co.jp/access/','丰平峡交通']
  },
  {
    id:'blue', theme:'远郊雪景', recommendation:'班次合适再排',
    lead:'更想看雪中点灯才安排。只想看湛蓝水面，冬季可能会失望。',
    payoff:'与白须瀑布可以作为同一区域研究。白金青池冬天可能结冰覆雪，体验重点会变成雪景与灯光。',
    caveat:'看完点灯怎样回札幌，比怎么去更重要。先查美瑛站往返巴士或有座的观光巴士，再查返程 JR。',
    fee:'JR 与道北巴士或观光巴士按日期查询。',
    image:'https://www.biei-hokkaido.jp/wp3/wp-content/uploads/2025/06/IMG_3887-scaled.jpg',
    photoBy:'美瑛旅游协会 · 景观参考',notes:['biei','rednote'],
    extra:['https://www.biei-hokkaido.jp/en/202627ws','美瑛冬季观光巴士']
  }
];
export const tripNotes = {
  rednote:{title:'小红书 · 札幌、小樽、美瑛三日游',type:'游客笔记 · 含平台导购',url:'https://www.rednote.com/discovery/item/6b07d35e000000002a00e6b6',text:'作者实走小樽与美瑛，提供了街景和交通经验。正文反复推荐通过 Klook 购票和订房；是否付费合作未核实，文内报价不能当作当前库存。'},
  march:{title:'Reddit · 札幌与小樽三月公共交通游记',type:'游客自述',url:'https://www.reddit.com/r/Hokkaido/comments/1roq4si/sapporo_otaru_march_trip_report/',text:'作者靠公共交通出游，在札幌遇到行人路结冰，小樽沿商店街游览。季节与路况可能和你的日期不同。'},
  winter:{title:'Reddit · 一月底北海道不自驾游记',type:'游客自述',url:'https://www.reddit.com/r/JapanTravel/comments/1qzngbo/report_late_january_early_february_in_hokkaido/',text:'作者喜欢丰平峡露天浴池，预约了巴士，但降雪时担心道路封闭并改乘较早班次。'},
  skiLocal:{title:'Reddit · 札幌周边无车滑雪经验',type:'当地人自述 · 身份未独立核实',url:'https://www.reddit.com/r/JapanTravelTips/comments/1xkaoe9/a_few_local_tips_for_anyone_doing_a_ski_day_trip/',text:'发帖者提醒提前订雪场巴士，并分开确认租具和配件。线路与开行日以雪场官网为准。'},
  biei:{title:'Letters from Asia · 美瑛冬日游记',type:'游客原文 · 公开部分',url:'https://lettersfromasia.com/hokkaido-trip-diaries-2024/',text:'作者住在美瑛，记述冬天的巴士拥挤和步行摄影；其付费后续篇章未作为证据。'}
};
export const draftOptions = [
  {id:'easy',name:'札幌连住 · 小樽、初学滑雪、日归温泉',days:[['funami','canal','musicbox'],['ski'],['bath']],note:'最适合优先体验这三件事的版本。初学课程或巴士订不上时，滑雪日保留为空，或改为札幌市区。'},
  {id:'photo',name:'札幌连住 · 小樽、美瑛、日归温泉',days:[['funami','canal','musicbox'],['blue','falls'],['bath']],note:'把初学滑雪换成美瑛拍摄。接不上点灯后的回程时，把美瑛改成日间，或改走札幌市区。'}
];
export function datedDraft(days,start){
  const first=Date.parse(start);
  if(!Number.isFinite(first))return null;
  return Object.fromEntries(days.map((items,i)=>[
    new Date(first+i*86400000).toISOString().slice(0,10),items
  ]));
}

