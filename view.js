function campusView(){
 const T=THREE,canvas=$('webgl'),fx=$('fx'),host=$('model'),ctx=fx.getContext('2d');
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,1,540);
 let renderer,lights=[],w=0,h=0,dpr=1;
 let yaw=.34,pitch=.66,zoom=1,px=0,pz=0,drag=null,last=0,dirty=true,now=0,cycle=0,focus=-1;
 const sites=[[-26,7.9,-20],[35,18,-22],[-25,4,16],[24,3.4,20],[12,22,-21]];
 const paths=[
 [[-26,7.9,-20],[-26,7,-4],[-26,1,0],[0,1,0]],
 [[35,18,-22],[35,10,-9],[35,1,0],[0,1,0]],
 [[0,1,0],[0,1,16],[-5,1,16],[-25,4,16]],
 [[0,1,0],[0,1,16],[24,1,16],[24,3.4,20]],
 [[0,1,0],[0,1,-10],[12,8,-10],[12,22,-21]]
 ];
 const dots=paths.map(()=>new T.CurvePath());
 paths.forEach((path,i)=>path.slice(1).forEach((b,k)=>dots[i].add(new T.LineCurve3(new T.Vector3(...path[k]),new T.Vector3(...b)))));
 const pins=sites.map((s,i)=>{
  const b=document.createElement('button');b.className='pin';b.style.setProperty('--c',colors[i]);
  b.onclick=()=>inspect(i);$('pins').appendChild(b);return b;
 });
 const pv=new T.Vector3();
 function project(x,y,z){
  pv.set(x,y,z).project(cam);return [(pv.x+1)*w/2,(1-pv.y)*h/2]
 }
 function resize(){
  if(!host.clientWidth)return;
  w=host.clientWidth;h=host.clientHeight;dpr=Math.max(1,Math.min(1.8,Math.max(1.35,devicePixelRatio),1850/w));
  if(renderer){renderer.setPixelRatio(dpr);renderer.setSize(w,h,false)}
  fx.width=Math.round(w*dpr);fx.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);dirty=true;
 }
 function boot(){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true})||canvas.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true});
  if(gl){renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.setClearColor(0,0);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true}
  lights=buildCampus(scene);
  if(!renderer){host.classList.add('fallback');$('modelTools').hidden=true}
  canvas.addEventListener('webglcontextlost',e=>{
   e.preventDefault();renderer=null;host.classList.add('fallback');$('modelTools').hidden=true;reset();
  },{once:true});
  new ResizeObserver(resize).observe(host);resize();
 }
 let S;
 function render(){
  S=Math.min(w/123,h/83)*zoom;
  const distance=143/zoom;
  cam.aspect=w/h;cam.fov=360/Math.PI*Math.atan(h/(2*distance*S));
  cam.position.set(px+distance*Math.sin(yaw)*Math.cos(pitch),distance*Math.sin(pitch)+2.5,pz+distance*Math.cos(yaw)*Math.cos(pitch));
  cam.lookAt(px,2.5,pz);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  if(renderer){
   // Keep the still frame sharp. Bound the render load during a continuous flight.
   const ratio=orbit||drag?Math.min(dpr,Math.max(.7,1230/w)):dpr;
   if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
   renderer.render(scene,cam)
  }
  else canvas.style.background='url("vendor/overview.webp") center / '+(123*S)+'px '+(83*S)+'px no-repeat';
  dirty=false;
 }
 const points=dots.map(d=>d.getSpacedPoints(90));
 const glowCache=new Map();
 function glow(x,y,r,c){
  if(!glowCache.has(c)){
   let q=document.createElement('canvas');q.width=q.height=80;let k=q.getContext('2d'),gr=k.createRadialGradient(40,40,0,40,40,40);
   gr.addColorStop(0,c+'ee');gr.addColorStop(.17,c+'66');gr.addColorStop(.45,c+'24');gr.addColorStop(1,c+'00');k.fillStyle=gr;k.fillRect(0,0,80,80);glowCache.set(c,q)
  }
  ctx.drawImage(glowCache.get(c),x-r,y-r,2*r,2*r);
 }
 function disc(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
 function halo(x,y,r,c,a,fill=false){
  ctx.beginPath();ctx.ellipse(x,y,r,r*.45,0,0,Math.PI*2);ctx.globalAlpha=a;
  if(fill){ctx.fillStyle=c;ctx.fill()}else{ctx.strokeStyle=c;ctx.lineWidth=1.45;ctx.stroke()}
  ctx.globalAlpha=1;
 }
 function carbonMap(t){
  const z=rows[index].total;
  pins.forEach((b,i)=>{
   b.hidden=i<2;
   if(i<2)return;
   const val=[z.coS,z.coEV,z.coB][i-2],ratio=val/z.carbon,c=[mint,blue,amber][i-2];
   const [x,y]=project(...sites[i]),r=S*(2+4*Math.sqrt(ratio)),height=ratio===0?0:S*(2+9*Math.sqrt(ratio));
   if(ratio>0){
   glow(x,y,r*3,c);
   const pulse=(t%2550)/2550;
   halo(x,y,r*(1+1.75*pulse),c,1-pulse);
   halo(x,y,r,c,.68,true);
   const grad=ctx.createLinearGradient(x-r,y,x+r,y);
   for(const [p,opacity] of [[0,'ea'],[.3,'88'],[.64,'38'],[1,'dc']])grad.addColorStop(p,c+opacity);
   ctx.fillStyle=grad;ctx.beginPath();ctx.ellipse(x,y,r,r*.45,0,0,Math.PI);ctx.lineTo(x-r,y-height);
   ctx.ellipse(x,y-height,r,r*.45,0,Math.PI,0,true);ctx.closePath();ctx.fill();
   halo(x,y-height,r,c,.75,true);halo(x,y-height,r,'#ffffff',.84);
   }
   if(b.dataset.value!=='carbon'+val){
    b.style.setProperty('--c',c);b.dataset.value='carbon'+val;
    b.innerHTML='<span>'+['储能充电','车辆充电','建筑用电'][i-2]+'　'+percent(val,z.carbon)+'</span><b>'+F(val)+' <small>kg CO₂</small></b>';
   }
   b.style.transform='translate('+Math.round(Math.min(w-b.offsetWidth-2,Math.max(1,x-b.offsetWidth/2)))+'px,'+Math.round(Math.max(0,y-height-b.offsetHeight-r*.55-6))+'px)';
  })
 }
 function line(list,c,weight){
  ctx.beginPath();for(const [x,y] of list)ctx.lineTo(x,y);ctx.lineWidth=weight;ctx.strokeStyle=c;ctx.stroke()
 }
 function draw(t){
  ctx.clearRect(0,0,w,h);ctx.lineJoin='round';ctx.lineCap='round';ctx.globalCompositeOperation='lighter';
  const night=1-Math.min(1,rows[index].pv/560);
  for(const [x,y,z,c,r] of lights)glow(...project(x,y,z),S*r*(1+.56*night),c);
  ctx.globalCompositeOperation='source-over';
  if(current===2){carbonMap(t);return}
  const a=rows[index],power=[a.pv,a.grid,a.bat,a.ev,a.building];
  points.forEach((list,i)=>{
   let c=colors[i],p=power[i],on=Math.abs(p)>.1;
   let coords=list.map(q=>project(q.x,q.y,q.z));
   if(on){
    line(coords,'#00152691',Math.min(9,S*.95));
    ctx.shadowColor=c;ctx.shadowBlur=10;line(coords,c+'78',Math.min(8,S*.84));line(coords,c,Math.min(4.2,S*.4));ctx.shadowBlur=0;line(coords,'#ffffffca',Math.min(1.7,S*.15));
    let count=Math.round(3+Math.min(6,Math.abs(p)/250));
    for(let j=0;j<count;j++){
     const l=(j/count+Math.sign(p)*(t%1000000)*(.00011+Math.min(.00017,Math.abs(p)*.00000013))+512)%1;
     let v=dots[i].getPoint(l),[x,y]=project(v.x,v.y,v.z);
     glow(x,y,S*1.8,c);disc(x,y,Math.min(3.7,S*.32),'#fff')
    }
   }else line(coords,c+'88',1.4);
  });
  const mid=project(0,1,0);glow(...mid,S*2.7,'#61f7ff');disc(...mid,S*.54,'white');
  const anchors=sites.map(q=>project(...q)),placed=[];
  const font=parseFloat(getComputedStyle(host).fontSize);
  for(let i of [4,1,0,2,3]){
   const b=pins[i],c=colors[i],[x,y]=anchors[i],p=power[i];
   b.hidden=(focus!==-1&&i!==focus)||x<0||x>w||y<0||y>h;
   if(b.hidden)continue;
   let txt=systems[i];if(i===1)txt=p<0?'余电上网':'电网购电';if(i===2)txt=p<-.1?'储能放电':p>.1?'储能充电':'储能待机';
   if(b.dataset.value!==txt+p){
    b.style.setProperty('--c',c);
    b.innerHTML='<span>'+txt+'</span><b>'+F(Math.abs(p))+' <small>kW</small></b>';b.dataset.value=txt+p
   }
   const bw=b.offsetWidth,bh=b.offsetHeight;
   let lower=i===2||i===3,dx=(x<w/2?-1:1)*S*(i===0?14:i===3?18:i===2?17:6);
   let X=Math.min(w-bw-4,Math.max(4,x+dx-bw*.5)),Y=Math.max(0,Math.min(h-bh-3,y+(lower?S*10:-S*(i===0?9:4.6)-bh)));
   if(i===3)Y=Math.min(Y,h-bh-font*2.7);
   if(focus===i){
    X=Math.max(10,Math.min(w-bw-10,x-bw/2+(i===3?-1:1)*w*.20));
    Y=Math.max(8,y-bh-h*.12);
   }
   for(const q of placed)if(X<q.x+q.w+7&&X+bw+7>q.x&&Y<q.y+bh+4&&Y+bh+4>q.y)Y=Math.min(h-bh,q.y+bh+6);
   placed.push({x:X,y:Y,w:bw});
   b.style.transform='translate('+Math.round(X)+'px,'+Math.round(Y)+'px)';
   let xt=X+bw/2,yt=Y>y?Y:Y+bh;
   line([[x,y],[x,y+(yt-y)*.48],[xt,yt]],c+'d8',1.25);
   const pulse=(t/2000+i*.2)%1;
   if(focus===i){halo(x,y,S*(3+pulse*5),c,1-pulse);halo(x,y,S*3,c,.2,true);glow(x,y,6*S,c)}
   ctx.beginPath();ctx.arc(x,y,5+8*pulse,0,Math.PI*2);ctx.strokeStyle=c;ctx.globalAlpha=1-pulse;ctx.stroke();ctx.globalAlpha=1;
   glow(x,y,15,c);disc(x,y,5,c);disc(x,y,2.6,'#fff');
  }
 }
 // [time, heading, tilt, zoom, target x, target z, featured system]
 const route=[[0,.34,.66,1,0,0,-1],[1450,.31,.64,1.035,-1,-1,-1],
  [4400,.05,.70,1.90,-21,-14,0],[5650,-.07,.64,2.03,-23,-15,0],
  [8900,.35,.48,2.21,-23,14,2],[10300,.57,.41,2.32,-21,16,2],
  [13800,.17,.41,2.22,20,17,3],[15100,.02,.44,2.09,22,16,3],
  [18600,.39,.69,1.06,2,1,-1],[20000,.34,.66,1,0,0,-1]];
 function travel(ms){
  const at=ms%20000,k=route.findIndex(v=>v[0]>at),a=route[k-1],b=route[k];
  const q=(at-a[0])/(b[0]-a[0]);
  const prev=route[Math.max(0,k-2)],next=route[Math.min(route.length-1,k+1)];
  [yaw,pitch,zoom,px,pz]=a.slice(1,6).map((v,i)=>{
   const j=i+1,d=b[0]-a[0];
   const m0=k===1?0:(b[j]-prev[j])*d/(b[0]-prev[0]),m1=k===route.length-1?0:(next[j]-a[j])*d/(next[0]-a[0]);
   return v+(b[j]-v)*q*q*(3-2*q)+q*(1-q)*((1-q)*m0-q*m1)
  });
  focus=q<.5?a[6]:b[6];host.classList.toggle('near',zoom>1.14);dirty=true
 }
 function frame(t){
  requestAnimationFrame(frame);
  if((current!==0&&current!==2)||document.hidden||!w||t-last<30)return;
  const dt=Math.min(700,t-last);last=t;now+=dt;
  if(renderer&&current===0&&orbit&&!drag&&!modal.open){
   cycle+=dt;travel(touring?Math.max(0,t-began):cycle);
  }
  if(dirty)render();draw(now);
 }
 function reset(){cycle=0;zoom=1;px=pz=0;yaw=.34;pitch=.66;dirty=true;focus=-1;host.classList.remove('near')}
 function stop(){if(orbit)reset();orbit=false;touring=false;buttons()}
 host.onpointerdown=e=>{if(current!==0||e.target.closest('button')||!renderer)return;stop();drag=[e.clientX,e.clientY,yaw,pitch];host.setPointerCapture(e.pointerId)};
 host.onpointermove=e=>{if(!drag)return;yaw=drag[2]-(e.clientX-drag[0])*.005;pitch=Math.max(.39,Math.min(1.23,drag[3]+(e.clientY-drag[1])*.005));dirty=true};
 host.onpointerup=host.onpointercancel=host.onlostpointercapture=()=>{drag=null;dirty=true};
 host.onwheel=e=>{if(current!==0||!renderer)return;e.preventDefault();stop();zoom=Math.max(.74,Math.min(1.96,zoom-e.deltaY*.0015));host.classList.toggle('near',zoom>1.1);dirty=true};
 boot();requestAnimationFrame(frame);return {reset,resize};
}
