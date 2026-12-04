const tileSize=256;
const cities=[['小樽',43.206,140.97],['札幌',43.092,141.42],['美瑛',43.565,142.53],['旭川',43.80,142.43],['洞爷湖',42.62,140.85],['富良野',43.31,142.45]];
function project(lat,lng,zoom) {
  const size=tileSize*2**zoom;
  const sin=Math.sin(lat*Math.PI/180);
  return [(lng+180)/360*size,(.5-Math.log((1+sin)/(1-sin))/(4*Math.PI))*size];
}
function unproject(x,y,zoom) {
  const size=tileSize*2**zoom;
  return [Math.atan(Math.sinh(Math.PI*(1-2*y/size)))*180/Math.PI,x/size*360-180];
}
export const hokkaidoView=Object.freeze({lat:42.77,lng:141.55,zoom:7});
export const camera={...hokkaidoView};
export function mountMap(map,places,selected,choose,cleanups,resetView=()=>Object.assign(camera,hokkaidoView)) {
  const tiles=new Map();
  const hint=document.querySelector('.map-hint');
  const tileLayer=document.createElement('div');
  const markers=document.createElement('div');
  map.append(tileLayer,markers);
  const pointers=new Map();
  let gesture, suppressClick=false;
  const zoomLimit=z=>Math.min(15,Math.max(6,z));
  function measure(){
    const [a,b]=pointers.values();
    return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}:{...a,d:0};
  }
  function beginGesture(){
    if(!pointers.size){gesture=null;return;}
    const point=measure();
    const [x,y]=project(camera.lat,camera.lng,camera.zoom);
    const anchor=unproject(x+point.x-map.clientWidth/2,y+point.y-map.clientHeight/2,camera.zoom);
    gesture={point,anchor,zoom:camera.zoom};
  }
  const positionOf=e=>{const box=map.getBoundingClientRect();return {x:e.clientX-box.left,y:e.clientY-box.top};};
  function draw() {
    const [x,y]=project(camera.lat,camera.lng,camera.zoom);
    const left=x-map.clientWidth/2,top=y-map.clientHeight/2;
    const needed=new Set();
    const position=(node,a,b)=>{node.style.left=a+'px';node.style.top=b+'px';};
    for(let tx=Math.floor(left/tileSize);tx<=Math.floor((left+map.clientWidth)/tileSize);tx++)
      for(let ty=Math.floor(top/tileSize);ty<=Math.floor((top+map.clientHeight)/tileSize);ty++) {
        const limit=2**camera.zoom;
        if(tx<0||ty<0||tx>=limit||ty>=limit) continue;
        const path=camera.zoom+'/'+tx+'/'+ty;
        needed.add(path);
        if(!tiles.has(path)){
          const img=document.createElement('img');
          img.alt=''; img.className='tile'; img.draggable=false;
          img.addEventListener('error',()=>{img.hidden=true; img.style.display='none';});
          img.addEventListener('load',()=>{hint.textContent='单指拖动，双指捏合缩放。也可使用 ＋／− 按钮。';});
          img.src='https://tile.openstreetmap.org/'+path+'.png';
          tiles.set(path,img);tileLayer.append(img);
        }
        position(tiles.get(path),tx*tileSize-left,ty*tileSize-top);
      }
    for(const [path,img] of tiles) if(!needed.has(path)){img.remove();tiles.delete(path);}
    markers.replaceChildren();
    for(const [name,lat,lng,place] of [...cities,...places.map(p=>[p.name,p.lat,p.lng,p])]) {
      const [px,py]=project(lat,lng,camera.zoom);
      if(px<left||py<top||px>left+map.clientWidth||py>top+map.clientHeight)continue;
      const el=document.createElement(place?'button':'span');
      el.className=place?'pin':'city';
      el.textContent=place?String(places.indexOf(place)+1):name;
      if(place){el.setAttribute('aria-label',name);el.setAttribute('aria-pressed',String(place.id===selected));el.title=name;el.onclick=()=>choose(place.id);}
      position(el,px-left,py-top);markers.append(el);
    }
  }
  function zoom(delta){camera.zoom=zoomLimit(camera.zoom+delta);draw();}
  map.onpointerdown=e=>{
    if(e.button!==0||pointers.size>=2)return;
    if(!pointers.size)suppressClick=false;
    pointers.set(e.pointerId,positionOf(e));
    if(pointers.size===2)suppressClick=true;
    beginGesture();
  };
  map.onpointermove=e=>{
    if(!pointers.has(e.pointerId)||!gesture)return;
    pointers.set(e.pointerId,positionOf(e));
    const now=measure();
    if(!suppressClick&&Math.hypot(now.x-gesture.point.x,now.y-gesture.point.y)<5)return;
    suppressClick=true;
    if(!map.hasPointerCapture(e.pointerId))map.setPointerCapture(e.pointerId);
    const delta=gesture.point.d>0&&now.d>0?Math.round(Math.log2(now.d/gesture.point.d)):0;
    camera.zoom=zoomLimit(gesture.zoom+delta);
    const [x,y]=project(...gesture.anchor,camera.zoom);
    [camera.lat,camera.lng]=unproject(x-now.x+map.clientWidth/2,y-now.y+map.clientHeight/2,camera.zoom);
    draw();
  };
  map.onpointerup=map.onpointercancel=e=>{if(pointers.delete(e.pointerId))beginGesture();};
  map.onpointerleave=e=>{if(!map.hasPointerCapture(e.pointerId)&&pointers.delete(e.pointerId))beginGesture();};
  map.addEventListener('click',e=>{if(suppressClick){e.stopImmediatePropagation();e.preventDefault();}},true);
  map.onkeydown=e=>{
    const offsets={ArrowUp:[0,-70],ArrowDown:[0,70],ArrowLeft:[-70,0],ArrowRight:[70,0]};
    if(!(e.key in offsets)||e.target!==map)return;
    e.preventDefault();const [x,y]=project(camera.lat,camera.lng,camera.zoom);
    [camera.lat,camera.lng]=unproject(x+offsets[e.key][0],y+offsets[e.key][1],camera.zoom);draw();
  };
  document.querySelector('#zoom-in').onclick=()=>zoom(1);
  document.querySelector('#zoom-out').onclick=()=>zoom(-1);
  document.querySelector('#zoom-home').onclick=()=>{resetView();draw();};
  const observer=new ResizeObserver(()=>draw());
  observer.observe(map);cleanups.push(()=>observer.disconnect());
  draw();
}

