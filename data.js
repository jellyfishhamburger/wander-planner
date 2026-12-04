export const checked = '2026-12-04';
export const sources = {
  diary:'https://lettersfromasia.com/hokkaido-trip-diaries-2024/',
  rednoteTrip:'https://www.rednote.com/discovery/item/6b07d35e000000002a00e6b6',
  marchTrip:'https://www.reddit.com/r/Hokkaido/comments/1roq4si/sapporo_otaru_march_trip_report/',
  winterTrip:'https://www.reddit.com/r/JapanTravel/comments/1qzngbo/report_late_january_early_february_in_hokkaido/',
  film:'https://www.youtube.com/watch?v=AOFHS0DPr5A',
  bus:'https://www.sapporo-kokusai.jp/en/access/',
  ski:'https://www.sapporo-kokusai.jp/en/price/',
  bath:'https://hoheikyo.co.jp/onsen/',
  stay:'https://jozankei.jp/en/hotel/',
  rail:'https://www.jrhokkaido.co.jp/global/'
};
export const places = [
  {id:'tengu',name:'小樽天狗山',area:'小樽',tags:['电影取景','摄影','自然风光'],lat:43.1762,lng:140.9745,min:120,url:'https://www.visit-hokkaido.jp/en/spot/detail_10038.html',travel:'JR 小樽站转巴士，旅游局标注约 20 分钟。缆车停运和票价请查官网。'},
  {id:'temiya',name:'旧手宫线遗址',area:'小樽',tags:['摄影'],lat:43.1982,lng:141.0006,min:50,url:'https://www.visit-hokkaido.jp/en/spot/detail_10528.html',travel:'北海道旅游局标注，从 JR 小樽站步行约 15 分钟。'},
  {id:'canal',name:'小樽运河',area:'小樽',tags:['摄影','特色体验'],lat:43.1995,lng:141.0018,min:60,url:'https://otaru.gr.jp/shop/otarucanal',travel:'从 JR 小樽站步行至运河，入夜后冬季路面可能结冰。'},
  {id:'sankaku',name:'小樽三角市场',area:'小樽',tags:['美食'],lat:43.1983,lng:140.9941,min:45,url:'https://otaru.gr.jp/shop/otarusankakuichiba',travel:'紧邻 JR 小樽站，可在前往运河前顺路看看。各店营业时间和餐费不同。'},
  {id:'funami',name:'船见坂',area:'小樽',tags:['摄影'],lat:43.1998,lng:140.9919,min:35,url:'https://www.visit-hokkaido.jp/en/spot/detail_10193.html',travel:'从 JR 小樽站步行。坡度较大，雪天注意脚下，从人行道取景。'},
  {id:'musicbox',name:'小樽八音盒博物馆',area:'小樽',tags:['摄影','特色体验'],lat:43.1909,lng:141.0075,min:60,url:'https://www.visit-hokkaido.jp/en/spot/detail_10110.html',travel:'主馆在堺町一带，从 JR 南小樽站步行。'},
  {id:'shiki',name:'美瑛四季之塔',area:'美瑛',tags:['摄影','特色体验'],lat:43.5883,lng:142.4669,min:40,url:'https://www.biei-hokkaido.jp/en/facility/shiki-no-tou-tower',travel:'位于美瑛町役场旁。旅游协会标注从 JR 美瑛站步行约 7 分钟。'},
  {id:'blue',name:'白金青池',area:'美瑛',tags:['自然风光','摄影'],lat:43.4934,lng:142.6147,min:60,url:'https://www.biei-hokkaido.jp/en/facility/shirogane-blue-pond',travel:'从美瑛站搭道北巴士。先核对末班和点灯日期，冬季积雪可能覆盖水面。'},
  {id:'falls',name:'白须瀑布',area:'美瑛',tags:['自然风光','摄影'],lat:43.4755,lng:142.6393,min:45,url:'https://www.biei-hokkaido.jp/en/27188',travel:'到白金温泉一带，冬季巴士班次和步行路况需查。'},
  {id:'tree',name:'美瑛圣诞树',area:'美瑛',tags:['自然风光','摄影'],lat:43.5413,lng:142.4424,min:45,url:'https://www.biei-hokkaido.jp/en/27961',travel:'可查美瑛站旁观光案内所出发的冬季接驳。周围是私人农田，请遵守现场标识。'},
  {id:'ningle',name:'森林精灵露台',area:'富良野',tags:['摄影','特色体验'],lat:43.3224,lng:142.3546,min:50,url:'https://www.princehotels.co.jp/shinfurano/files/2025_10_hotelmap.pdf#page=2',travel:'位于新富良野王子酒店旁。冬季返程巴士和运营时间需确认。'},
  {id:'zoo',name:'旭山动物园',area:'旭川',tags:['特色体验'],lat:43.7684,lng:142.4812,min:150,url:'https://www.city.asahikawa.hokkaido.jp/asahiyamazoo/',travel:'在旭川站换乘巴士。冬季开放和企鹅散步以园方当天公告为准。'},
  {id:'ski',name:'札幌国际滑雪场',area:'札幌郊外',tags:['滑雪','特色体验'],lat:43.0725,lng:141.0812,min:300,url:sources.ski,travel:'往返雪场巴士需核对冬季班表并预约。初学者需确认教练、租具和雪道开放。',price:6700,priceNote:'成人常规季线上一日雪票，含税。租具、课程、接驳和可退押金另计。',start:'2026-11-20',end:'2027-03-31'},
  {id:'bath',name:'丰平峡温泉',area:'定山溪',tags:['温泉','特色体验'],lat:42.9528,lng:141.1542,min:120,url:sources.bath,travel:'搭乘往定山溪方向巴士，按设施官网核对到站与回程。',price:1300,priceNote:'成人日归入浴含税公布价，交通和毛巾另计。'},
  {id:'market',name:'二条市场',area:'札幌市区',tags:['美食'],lat:43.0587,lng:141.3578,min:60,url:'https://www.sapporo.travel/en/spot/facility/nijo_fish_market/',travel:'札幌市区，可从大通一带步行。各店营业和餐费不同。'},
  {id:'odori',name:'大通公园',area:'札幌市区',tags:['摄影','特色体验'],lat:43.0599,lng:141.3476,min:60,url:'https://www.sapporo.travel/en/spot/facility/odori_park/',travel:'可搭地铁到大通站。冬季活动与点灯以当天公告为准。'},
  {id:'tv',name:'札幌电视塔',area:'札幌市区',tags:['摄影','特色体验'],lat:43.0611,lng:141.3564,min:45,url:'https://www.tv-tower.co.jp/pricetime/access.html',travel:'地铁大通站 27 号出口附近，从札幌站也可走地下通道。',price:1200,priceNote:'官网成人普通展望台入场价；活动及停业日期请查官网。'},
  {id:'beer',name:'札幌啤酒园',area:'札幌市区',tags:['美食','特色体验'],lat:43.0712,lng:141.3697,min:90,url:'https://sapporo-bier-garten.jp/access/',travel:'查看官网的市区巴士路线，如以晚餐为目的可先预约。'},
  {id:'shrine',name:'北海道神宫',area:'札幌市区',tags:['摄影','特色体验'],lat:43.0542,lng:141.3074,min:60,url:'https://www.sapporo.travel/en/spot/facility/hokkaido_shrine/',travel:'从地铁圆山公园站经圆山公园步行；留意冬季关门时间。'},
  {id:'nakajima',name:'中岛公园',area:'札幌市区',tags:['自然风光','摄影'],lat:43.0441,lng:141.3544,min:60,url:'https://www.sapporo.travel/en/spot/facility/nakajima_park/',travel:'地铁南北线至中岛公园站。园内设施请分别查看冬季开放情况。'},
  {id:'tanuki',name:'狸小路商店街',area:'札幌市区',tags:['美食','特色体验'],lat:43.0566,lng:141.3523,min:60,url:'https://www.sapporo.travel/en/spot/facility/tanukikoji_shopping_arcade/',travel:'大通和薄野之间的有顶商店街，可与薄野步行串联。'},
  {id:'susukino',name:'薄野十字路口',area:'札幌市区',tags:['摄影','美食'],lat:43.0555,lng:141.3535,min:35,url:'https://www.sapporo.travel/en/night-view-guide/spot/cocono-susukino/',travel:'地铁薄野站。可在 COCONO TERRACE 望向路口和 Nikka 霓虹招牌。'},
  {id:'moiwa',name:'藻岩山夜景',area:'札幌市区',tags:['摄影','自然风光'],lat:43.0222,lng:141.3222,min:120,url:'https://www.sapporo.travel/en/spot/facility/mount_moiwayama/',travel:'可乘市电至缆车入口站再换乘。出发前确认缆车风雪停运与回程时刻。'},
  {id:'choco',name:'白色恋人公园',area:'札幌市区',tags:['美食','特色体验'],lat:43.0880,lng:141.2716,min:90,url:'https://www.sapporo.travel/en/spot/facility/shiroi_koibito_park/',travel:'从地铁宫之泽站步行。工厂参观、体验内容和费用请查园方。'},
  {id:'moere',name:'莫埃来沼公园',area:'札幌市区',tags:['自然风光','摄影'],lat:43.1244,lng:141.4300,min:120,url:'https://www.sapporo.travel/en/spot/facility/moerenuma_park/',travel:'从市区搭乘地铁及巴士。冬季优先核对东入口和玻璃金字塔开放时间。'},
  {id:'hell',name:'登别地狱谷',area:'登别',tags:['自然风光','摄影'],lat:42.4964,lng:141.1483,min:75,url:'https://noboribetsu-spa.jp/en/spot/spot0034/',travel:'JR 登别站转巴士至登别温泉。确认冬季步道状况。'},
  {id:'toya',name:'洞爷湖温泉街',area:'洞爷湖',tags:['自然风光','温泉'],lat:42.5668,lng:140.8212,min:75,url:'https://www.laketoya.com/en/',travel:'JR 洞爷站与湖畔温泉街之间需换乘巴士。'}
];
export const routes = [
  {id:'furano',name:'美瑛与富良野冬季点灯',type:'旅行团产品',places:['blue','falls','ningle'],time:'约 10 小时',detail:'札幌出发。冬季套餐含点灯景点，随道路、季节与官方点灯时间调整。',url:'https://www.klook.com/activity/178974-furano-winter-reverie-christmas-tree-blue-pond-ningle-terrace/'},
  {id:'asahi',name:'旭山动物园与美瑛',type:'旅行团产品',places:['zoo','falls','ningle','blue'],time:'约 10 小时',detail:'札幌出发，多种套餐。以实际所选套餐确认景点覆盖与集合点。',price:'页面显示 US$64.35，未选择日期',url:'https://www.klook.com/activity/110247-asahiyama-zoo-shikisai-hill-ningle-terrace-day-tour-from-sapporo/'},
  {id:'toya',name:'登别与洞爷湖',type:'旅行团产品',places:['toya','hell'],time:'07:20–17:30',detail:'示例从札幌站北口集合。积雪不足时行程可能替换，雪地摩托费用按套餐确认。',url:'https://www.klook.com/activity/241271-sapporo-snowmobile-lake-toya-noboribetsu-full-day-tour/'},
  {id:'kamui',name:'神居滑雪体验与教学',type:'产品存档，库存未验证',places:[],time:'约 10 小时 10 分',detail:'页面列出札幌往返接驳、全套租具与三小时团课，雪票视选项而定。',url:'https://www.klook.com/en-US/activity/102604-sapporo-asahikawa-kamui-ski-experience-lessons-hokkaido/'},
  {id:'bath',name:'札幌往返丰平峡日归温泉',type:'自由行参考',places:['bath'],time:'设施停留由用户设定',price:'¥1,300／成人入浴',detail:'先核对去程与末班巴士。交通费用另计。',url:sources.bath},
  {id:'bieibus',name:'美瑛 View Bus 冬季点灯',type:'旅游协会售票路线',places:['blue'],time:'约 2 小时',detail:'美瑛站旁观光案内所出发。2026–27 冬季有指定开行日，需另查当日 JR 与剩余座位。',url:'https://www.biei-hokkaido.jp/en/202627ws'}
];
