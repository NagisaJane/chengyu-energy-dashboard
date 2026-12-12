// Procedural architecture. One atlas, batched static geometry, world-space routes.
function buildCampus(scene){
 const T=THREE, V=T.Vector3;
 let seed=309;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const atlas=document.createElement('canvas');atlas.width=atlas.height=1024;
 const g=atlas.getContext('2d');
 function tile(id,fill,fn){
  g.save();g.translate(id%4*256,(id>>2)*256);
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  rect(0,0,256,256,fill);if(fn)fn(rect);g.restore();
 }
 tile(0,'white');
 for(let k=1;k<=3;k++)tile(k,'#19314b',r=>{
  let cols=k===1?10:6,levels=k===1?12:5;
  for(let i=0;i<cols;i++)for(let j=0;j<levels;j++){
   let w=256/cols,h=256/levels;
   const c=random()<.35?(random()<.36?'#ffdaa1':'#98e6ff'):['#40668c','#244663','#285679','#5380a0'][Math.floor(random()*4)];
   r(i*w+1,j*h+2,w-2,h*.7,c);r(i*w+2,j*h+3,w-5,h*.09,'#ffffff68');
   r(i*w+w*.55,j*h+2,1,h*.72,'#08142c99');r(i*w,j*h+h-2,w,2,k===3?'#a0bccc':'#62849d');
  }
 });
 tile(4,'#557cad',r=>{
  for(let i=0;i<8;i++)for(let j=0;j<4;j++){
   r(i*32+1,j*64+1,30,62,random()<.5?'#16468c':'#173d7c');
   for(let k=1;k<6;k++)r(i*32+1,j*64+k*10,30,.8,'#80caef60');
   r(i*32+16,j*64,1,64,'#b3e5ff91');
  }
  let grd=g.createLinearGradient(0,0,140,256);grd.addColorStop(0,'#16caff55');grd.addColorStop(.5,'#658de906');grd.addColorStop(1,'#080b440a');g.fillStyle=grd;g.fillRect(0,0,256,256);
 });
 tile(5,'#cbdbe6',r=>{for(let i=0;i<256;i+=8)r(i,0,2,256,'#849bb1');r(0,190,256,21,'#279eae');r(12,16,40,151,'#748c9e');for(let i=0;i<13;i++)r(15,21+i*10,34,5,'#25384c');r(76,22,7,133,'#f6fafa');r(200,22,7,133,'#f6fafa')});
 tile(6,'#324963',r=>{for(let i=0;i<256;i+=7)r(i,0,2,256,'#597089')});
 tile(7,'#0a2538',r=>{for(let i=0;i<256;i+=16)for(let j=0;j<256;j+=16)r(i+2,j+2,12,12,random()<.2?'#68edff':'#15566e')});
 tile(1,'#2e5269',r=>{
  for(let j=0;j<13;j++){
   r(j*20,0,19,256,['#51758b','#47738e','#547d98','#3d6479'][Math.floor(random()*4)]);
   r(j*20+2,0,2,256,'#99adba');r(j*20+4,20,15,31,'#c5ebff4f');
   r(j*20+1,138,19,6,'#294353');
   r(j*20,221,19,33,'#304959');if(j%4===0)r(j*20,9,20,116,'#92d7e544')
  }
 });
 tile(8,'#cbd3d7',r=>{for(let i=0;i<256;i+=6){r(i,0,1,256,'#919ca3');r(i+1,0,1,256,'#e0ebee')}});
 tile(9,'#4b6071',r=>{for(let i=6;i<253;i+=12)r(5,i,246,7,'#6f8391');r(15,82,225,16,'#254154')});
 tile(10,'#234054',r=>{g.save();g.translate(128,134);g.scale(.25,1);g.fillStyle='#fafbf9';g.font='bold 107px Microsoft YaHei';g.textAlign='center';g.fillText('澄 屿 能 源 园 区',0,30);g.restore()});
 tile(11,'#aebac4',r=>{
  g.fillStyle='#354450';g.beginPath();g.arc(128,128,104,0,Math.PI*2);g.fill();
  for(let i=0;i<6;i++){g.beginPath();g.ellipse(128+Math.cos(i*1.047)*54,128+Math.sin(i*1.047)*54,46,25,i*1.047+.45,0,6.29);g.fillStyle='#7c919d';g.fill()}
  for(let i=16;i<241;i+=10)r(i,15,2,225,'#afbdc6');
 });
 const map=new T.CanvasTexture(atlas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const pos=[],uv=[],rgb=[],cache={};
 function quad(a,b,c,d,color,t=0,brightness=1){
  let C=cache[color]||(cache[color]=new T.Color(color));
  let u=(t%4)*.25+.001,v=1-(t>>2)*.25-.001,s=.248;
  pos.push(...a,...b,...c,...a,...c,...d);
  uv.push(u,v-s,u+s,v-s,u+s,v,u,v-s,u+s,v,u,v);
  for(let i=0;i<6;i++)rgb.push(C.r*brightness,C.g*brightness,C.b*brightness);
 }
 function box(x,y,z,w,h,l,col,tex=0,top=0,rot=0){
  let a=Math.cos(rot),b=Math.sin(rot);
  // Inclination about x, positive on the back edge.
  function p(i,j,m){return [x+i*w*.5,y+m*h*a-b*j*l*.5,z+j*l*.5*a+b*m*h]}
  const A=p(-1,1,0),B=p(1,1,0),C=p(1,-1,0),D=p(-1,-1,0),E=p(-1,1,1),H=p(1,1,1),I=p(1,-1,1),J=p(-1,-1,1);
  if(h>0){
   quad(A,B,H,E,col,tex,.8);quad(B,C,I,H,col,tex,.45);quad(C,D,J,I,col,tex,.5);quad(D,A,E,J,col,tex,.66);
  }
  quad(E,H,I,J,col,top);
 }
 function rod(a,b,r,col){
  const A=new V(...a),B=new V(...b),dir=B.clone().sub(A).normalize(),u=new V().crossVectors(dir,Math.abs(dir.y)<.95?new V(0,1,0):new V(1,0,0)).normalize().multiplyScalar(r),v=new V().crossVectors(dir,u);
  let corners=[u,v,u.clone().negate(),v.clone().negate()];
  const at=(p,i)=>p.clone().add(corners[i%4]).toArray();
  for(let i=0;i<4;i++)quad(at(A,i),at(B,i),at(B,i+1),at(A,i+1),col,0,.63+i*.1)
 }
 function plane(x,z,w,l,c,y=.025){box(x,y,z,w,0,l,c)}
 const ink='#172b40',silver='#b3cbd9',white='#f6fcff',cyan='#5bf9fc',gold='#ffd98b';
 const lamps=[];
 function light(x,y,z,color,size=1){lamps.push([x,y,z,color,size]);}
 // Cast shadows only once as the aerial camera moves around a fixed site.
 scene.add(new T.HemisphereLight(0xd1e4ff,0xb7bac1,1.68));
 const sun=new T.DirectionalLight(0xffefce,2.32);
 sun.position.set(-58,76,43);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-73,right:73,top:76,bottom:-76,near:1,far:209});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(2048,2048);
 sun.shadow.bias=-.00009;sun.shadow.normalBias=.045;sun.shadow.radius=1.8;scene.add(sun);
 scene.fog=new T.Fog(0x7196ab,145,270);
 // Ground with road paint, rounded kerbs, turnouts, yards and contact shadows.
 const ground=document.createElement('canvas');ground.width=ground.height=3072;
 const pen=ground.getContext('2d');pen.translate(1536,1536);pen.scale(16,16);
 function pave(x,z,w,d,r,c){
  pen.beginPath();pen.roundRect(x-w/2,z-d/2,w,d,r);pen.fillStyle=c;pen.fill()
 }
 function mark(x,z,X,Z,c='#e1e1d4',thick=.09,dash=[]){
  pen.beginPath();pen.moveTo(x,z);pen.lineTo(X,Z);pen.lineWidth=thick;pen.strokeStyle=c;pen.setLineDash(dash);pen.stroke()
 }
 function lawn(x,z,w,d,r=1){
  pave(x,z,w,d,r,'#afb8b2');pave(x,z,w-.38,d-.38,r*.9,'#5a7c43')
 }
 function shadow(x,z,w,d,s=1){
  for(let i=12;i>0;i--)pave(x,z,w+i*.17*s,d+i*.17*s,.12*i*s,'#11182423');
 }
 const asphalt='#53606a',concrete='#a7b0b5',grass='#547644';
 pave(0,0,192,192,0,grass);
 for(let i=0;i<14000;i++){
  const x=random()*192-96,z=random()*192-96;
  pave(x,z,1+random()*9,1+random()*6,.5,random()<.5?'#364f300d':'#d3d36c10');
 }
 for(let x of [-46,0,46])pave(x,0,5.5,192,0,asphalt);
 for(let z of [-33,0,33,47,-48])pave(0,z,192,z===47?9:5.5,0,asphalt);
 for(let x of [-23,23])for(let z of [-16.5,16.5]){
  pave(x,z,46,33,0,asphalt);pave(x,z,40.9,27.9,2.5,'#92979a');pave(x,z,40.4,27.4,2.3,'#e3e2d9');
  pave(x,z,40,27,2.15,concrete);pave(x,z,38.4,25.4,1.56,z<0?'#adb5b4':'#888f94');for(let j=0;j<12;j++)mark(x-17+j*3,z-12,x-17+j*3,z+12,'#38435630',.052);
  for(let side of [-1,1]){lawn(x,z+side*12.56,36.5,1.5,.68);lawn(x+side*19,z,1.52,23.6,.7)}
 }
 for(let z of [-33,0,33,47,-48]){
  for(const s of [-1,1])mark(-95,z+.09*s,95,z+.09*s,'#f6bf54',.09);
  for(const x of [-46,0,46])for(const s of [-1,1]){
   pave(x,z,6.2,5.45,0,asphalt);
   if(z!==47){
    mark(x+s*3.7,z+.24,x+s*3.7,z+2.45,'#f8efdf',.17);
    for(let j=-4;j<=4;j++){
     pave(x+s*5,z+j*.52,1.32,.26,0,'#e8e7db');
     pave(x+j*.52,z+s*5,.26,1.36,0,'#e8e7db')
    }
   }
  }
 }
 for(let x of [-46,0,46])for(let z of [-33,0])mark(x,z+4,x,z+29,'#f4cb68',.105,[1.5,1]);
 for(let s of [-1,1])mark(-96,47+s*2,96,47+s*2,'#ddd',.12,[2,2]);
 for(let x of [-23,23]){
  pave(x,40,40,4.5,1,'#b6bbb6');lawn(x,40,39.5,4.1,1);
  for(let z of [8.8,20.2])if(x>0)pave(x,z+1.7,36,6.6,.45,'#466e6a');
 }
 // Entrance pavilion on the southern approach.
 pave(0,39,10,6.2,0,asphalt);
 box(0,.05,39,1.8,1.7,3.3,white,3);box(0,1.79,39,11.8,.25,3.7,'#e4ecec');
 for(let i of [-5.3,5.3])box(i,.1,39,.32,1.7,2.9,silver);
 for(let i of [-1,1])box(i*3,.62,38.2,3.95,.09,.12,'#f5a44e');
 box(-10,.02,38.5,8,1.6,.38,'#345066');box(-10,1.63,38.5,8.1,.09,.51,white);
 quad([-14,.08,38.71],[-6,.08,38.71],[-6,1.55,38.71],[-14,1.55,38.71],white,10);
 // Neighbouring warehouse roofs give the camera depth, without an artificial plinth.
 for(let x=-2;x<=2;x++)for(const s of [-1,1]){
  if(Math.abs(x)===2)for(let z of [-21,14]){
   if(x===-2)continue;
   const X=s*65;
   pave(X,z,28,25,1,'#7e898c');
   const H=3+random()*3;box(X,0,z,23,H,20,'#9ca6af',8,8);
   for(let a of [-1,1]){
    box(X+11.5*a,H*.5,z,.08,.83,18,'#7c98a6',1);
    box(X+5*a,H+.06,z,3.7,.14,17,'#9cbbc8',0,1);
    for(let j=-1;j<2;j++)box(X+1*a,H+.06,z+j*5,1.6,.51,1.5,'#9eafbc',0,11)
   }
  }
  if(x!==0){
   const X=(x-Math.sign(x)*.5)*37;
   pave(X,s*68,34,30,1,'#778684');
   for(let j of [-1,1]){
    let z=s*68+j*6.4;
    box(X,0,z,28,4.7,11.7,'#9babb0',8,8);
    box(X,2,z+5.87,26,1,.12,'#748d9c',1);
    for(let k of [-1,1]){
     box(X,4.75,z+k*2.9,26,.24,1.45,'#afc2ce',0,1);
     box(X+k*8,4.75,z,2,.5,1.9,'#96a2a9',0,11)
    }
   }
  }
 }
 // Industrial halls with continuous clerestories and rows of PV strings.
 function hall(x,z,w,d,h,panels){
  shadow(x,z,w,d,1.8);
  box(x,.12,z,w,h,d,'#d9e2e7',8);
  box(x,.12,z,w+.11,.46,d+.1,'#576474');
  for(const s of [-1,1]){
   const front=z+s*d/2;
   for(let k=0;k<2;k++)box(x,1.4+k*1.7,front,w+.08,.69,.14,'#b6cbd9',1);
   for(let k=0;k<=10;k++)box(x-w/2+k*w/10,.3,front,.13,h-.3,.29,silver);
   box(x,h-.35,front,w+.4,.36,.3,'#246ca4');
  }
  box(x,h+.15,z,w+.4,.29,d+.35,'#e8edf1',0,8);
  for(let i=0;i<panels;i++){
   const xx=x-w/2+1.2+(w-2.4)*(i+.5)/panels;
   for(let j of [-1,1]){
    box(xx,h+.79,z+j*d*.218,(w-2.4)/panels-.25,.10,d*.378,white,0,4,.117);
    for(let side of [-1,1])box(xx+side*(w-2.4)/panels*.4,h+.38,z+j*d*.218-.64,.09,.59,.08,silver)
   }
  }
  for(let i=-1;i<=1;i++){
   box(x+i*w*.34,h+.44,z,2.2,.24,.53,'#e6e6db');
   box(x+i*w*.34,h+.69,z,2,.02,.45,'#5a859e');
  }
 }
 hall(-23.8,-22.4,34,10.1,6.6,5);
 hall(-26.6,-10.1,28.6,9.25,4.9,4);
 for(let i=0;i<4;i++){
  let x=-38+i*4.5;
  box(x,.15,-5.39,3.65,2.34,.25,silver,9);
  box(x,2.57,-5.22,3.9,.13,1.17,'#c3d3de');
  for(let k of [-1,1])box(x+1.65*k,.13,-5.02,.12,.66,.12,'#ffc45c');
 }
 // Outdoor service tanks and insulated pipe rack.
 function cylinder(x,y,z,r,h,c,n=16){
  for(let i=0;i<n;i++){
   const p=(j,t)=>[x+r*Math.cos(j*Math.PI*2/n),y+t,z+r*Math.sin(j*Math.PI*2/n)];
   quad(p(i+1,0),p(i,0),p(i,h),p(i+1,h),c);
   quad(p(i+1,h),p(i,h),[x,y+h,z],[x,y+h,z],c);
  }
 }
 for(let z of [-13,-10,-7]){
  cylinder(-8.2,.2,z,1.14,5.6,'#d1dae0');cylinder(-8.2,4.56,z,1.17,.34,'#358599');
  cylinder(-8.2,5.83,z,.68,.18,white);rod([-8.2,6,z],[-8.2,6.62,z],.13,silver);
 }
 rod([-8.2,6.61,-7],[-8.2,6.61,-13],.14,silver);
 // Glazed office with horizontal sunshades, brise-soleil, terrace and roof plant.
 function office(x,z,w,d,n){
  const pitch=1.96;
  shadow(x,z,w+.48,d+.48,1.8);
  box(x,.04,z,w+.65,.36,d+.65,'#c4c6c3');
  for(let j=0;j<n;j++){
   const y=.42+pitch*j;
   box(x,y,z,w,pitch,d,'#fbffff',1);
   box(x,y+pitch-.28,z,w+.58,.28,d+.58,j===n-1?'#edf3f3':'#c6d0d6');
   box(x,y+pitch-.39,z,w+.13,.11,d+.13,'#223a50');
  }
  const Y=.42+pitch*n;
  for(let side of [-1,1]){
   box(x+side*w*.5,0,z-d*.21,.42,Y+.38,d*.36,'#b9c8d1',8);
   for(let j=-1;j<=1;j++)box(x+side*(w*.5+.23),.42,z-d*.2+j*.9,.19,Y,.22,'#42596c');
   for(let j=0;j<=6;j++)box(x+(j/6-.5)*w,.4,z+side*d*.5,.11,Y,.41,'#b2c2d1');
  }
  box(x,Y,z,w-.3,.06,d-.3,'#8f9da2');
  box(x-2,Y,z-1,w*.46,1.34,d*.54,'#c3d0d8',8);
  for(let k=0;k<3;k++)box(x+w*.28,Y+.1,z-2+1.8*k,2.35,.85,1.4,'#c9d4d6',8,11);
  for(let k of [-1,1]){
   box(x+w*.5*k,Y,z,.14,.5,d,silver);box(x,Y,z+d*.5*k,w,.5,.14,silver)
  }
  rod([x-2,Y+1,z],[x-2,Y+3.47,z],.054,silver);
  light(x-2,Y+3.5,z,'#ffb28b',.7);
 }
 office(10.6,-21.3,12.5,11,10);office(21.7,-20,8.9,9.3,6);
 office(14.7,-10.2,18.5,5.8,3);
 box(14.5,2.79,-6.35,7.6,.21,2.37,'#d8e6eb');
 for(let x of [11,18])box(x,.12,-5.36,.15,2.75,.16,silver);
 for(let i=0;i<4;i++)box(14.5,.04,-5.34-i*.45,7.3,.1*(i+1),.46,'#b0b6b7');
 for(let x of [8.2,21.3])lawn(x,-6.1,3.9,1.5);
 // Substation: switchgear, bushings, service road.
 pave(34.7,-17,12.9,23.8,1,'#858c8f');
 for(let j=0;j<3;j++){
  let x=30.7+j*4;
  box(x,.12,-15.7,3.46,1.93,3.3,'#96a1a7',8);
  for(let i=-1;i<=1;i++){
   cylinder(x+i*.88,2,-15.7,.16,1.2,'#523830',8);
   for(let k=0;k<4;k++)cylinder(x+i*.88,2.3+k*.22,-15.7,.25,.11,'#784f39',8)
  }
 }
 // Grid yard: lattice towers, insulators and sagging conductors.
 function pylon(x,z,h){
  let s=h/19;
  const point=(dx,y,dz)=>[x+dx*s,.6+y*s,z+dz*s];
  function beam(a,b,r=.095,c='#b6cede'){rod(point(...a),point(...b),r*s,c)}
  for(let k of [-1,1])for(let j of [-1,1]){
   for(let level=0;level<5;level++){
    let a=[2.7,1.85,1.25,.8,.45,.1][level],b=[1.85,1.25,.8,.45,.1][level];
    let t=level*3.7;
    beam([k*a,t,j*a],[k*b,t+3.7,j*b],.16);beam([k*a,t,j*a],[-k*b,t+3.7,j*b]);beam([k*a,t,j*a],[k*b,t+3.7,-j*b]);
   }
   for(let Y of [11,15]){
    beam([0,Y,j*.7],[5*k,Y,j*.7],.14);beam([0,Y+1.7,j*.6],[5*k,Y,j*.7],.14);beam([5*k,Y,j*.7],[5*k,Y-1.2,j*.7],.16,gold);
   }
  }
  light(x,.6+18.5*s,z,gold,1.6)
 }
 pylon(34.7,-22.5,18);pylon(34.7,-9,13);
 for(let dx of [-5,5])for(let y of [9.8,13.8])for(let i=0;i<10;i++){
  const p=k=>[34.7+dx*(18-.5*k)/19,.6+y*(18-.5*k)/19-Math.sin(k*.314)*1.3,-22.5+1.35*k];
  rod(p(i),p(i+1),.049,'#9ab3c9')
 }
 // Battery compound with separate inverter skids and service clearances.
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
  let x=-35.55+i*11.28,z=8.7+7.33*j;
  shadow(x,z,8.7,3.77);
  box(x,.06,z,8.8,.32,3.7,'#aeb7b8');box(x,.39,z,8.46,3.14,3.47,white,5);
  for(let k=0;k<4;k++){
   box(x-3.4+k*1.6,1.47,z+1.76,.18,.57,.08,'#3a5668');
   box(x-2.6+k*1.6,.45,z+1.755,.05,2.84,.06,'#768c9e');
  }
  box(x,3.53,z,8.58,.13,3.56,'#cbd8dd',0,8);
  box(x+3.1,.44,z+1.77,1.56,2.96,.12,'#738b9b',9);
  for(let k=-1;k<=1;k++)box(x+k*2.32,3.672,z,1.83,.21,1.85,'#d7e4ed',0,11);
  for(let k of [-1,1])box(x+k*4,.2,z+1.77,.13,3.45,.11,'#859294');
  box(x+4.24,.42,z,.13,2.88,2.99,'#6c8698',9);
  box(x+4.34,2.98,z,.1,.12,2.6,cyan);
  pave(x,z+2.34,9,.097,0,'#ffcd59')
 }
 for(let i=0;i<3;i++)box(-35+11.35*i,.14,27.3,5.8,1.8,1.68,'#c5d1d3',9,8);
 // Cars are in the same scale as the gate, kerbside signs and stalls.
 function car(x,z,col,side=false){
  const pt=(a,y,b)=>side?[x+b,y,z-a]:[x+a,y,z+b];
  const slab=(a,y,b,w,h,d,c)=>box(...pt(a,y,b),side?d:w,h,side?w:d,c);
  shadow(x,z,side?3:1.4,side?1.4:3,.42);
  slab(0,.16,0,1.36,.42,2.98,col);
  slab(0,.58,-.06,1.31,.11,2.7,col);
  for(let s of [-1,1]){
   quad(pt(s*.63,.7,-1.08),pt(s*.63,.7,1),pt(s*.52,1.04,.48),pt(s*.52,1.04,-.65),'#1a3649');
   quad(pt(-.63,.7,s*1.02),pt(.63,.7,s*1.02),pt(.52,1.04,s*.555),pt(-.52,1.04,s*.555),'#29516b');
   slab(.47*s,.43,1.5,.33,.13,.03,'#f5fbff');slab(.47*s,.43,-1.5,.32,.14,.03,'#bd3825');
   for(let j of [-1,1])slab(.61*s,.03,j*.94,.22,.36,.41,'#16232a');
  }
  slab(0,1.04,-.05,1.11,.07,1.22,col)
 }
 for(let row=0;row<2;row++){
  let z=8.5+11.4*row;
  for(let i=0;i<13;i++){
   let x=7.49+i*2.58;
   pave(x,z+2,2.47,5.3,0,'#428778');
   pave(x-1.26,z+2,.076,5.3,0,white);pave(x,z+4.6,2.5,.086,0,white);
   pave(x,z+3.9,.98,.22,0,'#ecfcfa');
   box(x,.12,z,.69,1.44,.49,'#eef9ff');box(x,1.07,z+.245,.64,.48,.04,ink);box(x,1.43,z+.27,.49,.06,.04,cyan);
   if(![1,2,6,11].includes((i+row*5)%13))car(x,z+2.57,[white,'#305978','#e8e5d7','#242d32','#c0c7ce','#b6c1bf','#a34f37'][i%7]);
  }
  for(let i=0;i<6;i++)box(7.3+i*6.25,.01,z-.13,.18,3.03,.19,white);
  for(let i=0;i<4;i++){
   box(10.8+8.18*i,3.11,z+.33,8.07,.13,4.5,white,0,4,.095);
   box(10.8+8.18*i,2.91,z+2.58,8.15,.15,.1,'#dee5eb')
  }
 }
 for(let k=0;k<2;k++){
  let x=-30+k*36,z=k?31.9:1.37;
  shadow(x,z,7.32,1.66,.8);
  box(x,.32,z,5.2,1.98,1.76,white,8);box(x+3.38,.14,z,1.32,1.7,1.72,'#2c7caa');
  box(x+4.08,1.1,z,.06,.56,1.65,'#223e52');
  for(let i of [-2,-1.35,2.26,3.6])box(x+i,.02,z,.52,.52,1.81,'#192e41')
 }
 for(const [x,z,c] of [[-38,44,white],[-30,46,silver],[-10,50,ink],[14,48.15,'#c4ccd7'],[35,44,white]])car(x,z,c,true);
 car(15,-1.28,white,true);car(44.88,10,'#ecf1eb');car(1.3,18,'#1f6c88');car(-1.27,-11,white);
 // Shrubs are small irregular clusters of shaded leaves. Reuse crown meshes.
 const treeSets=[[],[],[]];
 function tree(x,z,s=1){
  const scale=s*(.79+random()*.4);
  if(Math.abs(x)<4&&Math.abs(z)<36)return;
  const y=scale*1.95;
  rod([x,0,z],[x,y,z],.085*scale,'#584a3b');
  const type=Math.floor(random()*3);
  treeSets[type].push([x,y,z,scale,random()*6.28]);
  shadow(x,z,scale*.92,scale*.92,.54*scale);
 }
 for(let z of [-29.1,-4.05,4.06,29.07]){
  for(let x=-41;x<=41;x+=2.35+random()*.8){
   if(z===-4.05&&(x<0||Math.abs(x-14.5)<5)||z===29.07&&x>14&&x<22)continue;
   tree(x,z,.6+random()*.26)
  }
 }
 for(let z=-27;z<29;z+=2.52)if(Math.abs(z)>4.5){
  for(let x of [-42,-4,4,42])if(random()<.87)tree(x,z,.65+random()*.43);
 }
 for(let i=0;i<410;i++){
  const x=random()*178-89,z=random()*85-42;
  if(Math.abs(x)<5||Math.abs(z)<4||Math.abs(z)>29&&Math.abs(z)<36||Math.abs(x)<49&&Math.abs(z)<35)continue;
  if(z>36&&Math.abs(x)<15)continue;
  if(Math.abs(x)>51&&Math.abs(x)<79&&(Math.abs(z-14)<12.5||Math.abs(z+21)<12.5))continue;
  tree(x,z,.78+random()*.73);
 }
 for(let j=0;j<120;j++)tree(random()*178-89,-36.7-random()*7,1+random()*.55);
 for(let x=-46;x<=46;x+=2.52)if(Math.abs(x)>15)tree(x,39+random()*2,.85);
 for(let x=-40;x<=40;x+=10)for(let z of [-30,30,-3,3])if(x!==0){
  const dz=z>0?.49:-.49;
  box(x,.04,z,.07,3.76,.07,'#828c90');rod([x,3.8,z],[x,4,z+dz],.05,white);
  box(x,4,z+dz,.21,.09,.55,white);light(x,3.98,z+dz,gold,.80)
 }
 const grassColor=['#547237','#386445','#748f3d'];
 for(let type=0;type<3;type++){
  const blob=new T.IcosahedronGeometry(1,0);
  const P=[],C=[];
  for(let m=0;m<8;m++){
   const phi=random()*Math.PI*2,R=m?random()*.88:0,bx=R*Math.sin(phi),bz=R*Math.cos(phi),by=m?random()*1.37-.57:.86;
   const size=m?.4+random()*.38:.77;
   const verts=blob.attributes.position;
   const clr=new T.Color(grassColor[type]).multiplyScalar(.7+random()*.54);
   for(let j=0;j<verts.count;j++){
    let a=verts.getX(j),b=verts.getY(j),c=verts.getZ(j);
    let s=size*(1+.17*Math.sin(38*a+53*b+67*c+phi)),y=by+b*s;
    P.push(.76*(bx+a*s),.82*y*(type===1?1.34:.98),.76*(bz+c*s));
    const v=.61+.29*y+.16*Math.sin(j);
    C.push(clr.r*v,clr.g*v,clr.b*v);
   }
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(P,3));geom.setAttribute('color',new T.Float32BufferAttribute(C,3));geom.computeVertexNormals();
  const obj=new T.InstancedMesh(geom,new T.MeshLambertMaterial({vertexColors:true}),treeSets[type].length),dummy=new T.Object3D();
  treeSets[type].forEach(([x,y,z,s,angle],i)=>{
   dummy.position.set(x,y,z);dummy.rotation.y=angle;dummy.scale.setScalar(s);dummy.updateMatrix();obj.setMatrixAt(i,dummy.matrix);
  });
  obj.receiveShadow=obj.castShadow=true;scene.add(obj);
 }
  // A transparent cutout of several hundred twigs and leaf clusters softens silhouettes.
 const crown=document.createElement('canvas');crown.height=crown.width=256;
 const ct=crown.getContext('2d');
 for(let n=0;n<46;n++){
  const f=Math.PI*2*random(),r=95*Math.pow(random(),.54),xx=128+r*Math.cos(f),yy=128+r*Math.sin(f);
  const value=105+random()*84+(128-yy)*.52;
  for(let j=0;j<280;j++){
   const angle=random()*6.28,s=30*Math.sqrt(random()),x=xx+s*Math.cos(angle),y=yy+s*Math.sin(angle);
   const v=Math.round(value+random()*54-(y-yy)*2.2);
   ct.fillStyle='rgb('+v+','+v+','+v+')';ct.beginPath();ct.ellipse(x,y,1+random()*3,.9+random()*1.6,angle,0,6.29);ct.fill()
  }
 }
 const crownTex=new T.CanvasTexture(crown);crownTex.colorSpace=T.SRGBColorSpace;
 const canopy=new T.MeshBasicMaterial({map:crownTex,alphaTest:.42,side:T.DoubleSide});
 const foliage=new T.InstancedMesh(new T.PlaneGeometry(1,1),canopy,treeSets.flat().length*4);
 let leaf=0;
 for(let k=0;k<3;k++)for(let [x,y,z,s,a] of treeSets[k]){
  for(let j=0;j<4;j++){
   const dummy=new T.Object3D();
   dummy.position.set(x,y+.26*s,z);dummy.rotation.order='YXZ';dummy.rotation.y=a+[0,1.047,2.094,0][j];
   dummy.rotation.x=j===3?-1.34:-.15;
   dummy.scale.set(3.33*s,(k===1?4.47:3.51)*s,s);
   dummy.updateMatrix();foliage.setMatrixAt(leaf,dummy.matrix);
   foliage.setColorAt(leaf++,new T.Color(['#82a653','#63895a','#a7b751'][k]).multiplyScalar(.95+random()*.35));
  }
 }
 scene.add(foliage);
 const pixels=pen.getImageData(0,0,3072,3072);
 for(let i=0;i<pixels.data.length;i+=4){
  const n=13*(random()-.5);
  pixels.data[i]+=n;pixels.data[i+1]+=n;pixels.data[i+2]+=n
 }
 pen.putImageData(pixels,0,0);
 const horizon=new T.Mesh(new T.PlaneGeometry(900,900),new T.MeshLambertMaterial({color:0x526f50}));
 horizon.rotation.x=-Math.PI/2;horizon.position.y=-.15;scene.add(horizon);
 const tex=new T.CanvasTexture(ground);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
 const land=new T.Mesh(new T.PlaneGeometry(192,192),new T.MeshLambertMaterial({map:tex}));
 land.rotation.x=-Math.PI/2;land.receiveShadow=true;scene.add(land);
 const mesh=new T.BufferGeometry();
 for(const [k,a,n] of [['position',pos,3],['color',rgb,3],['uv',uv,2]])mesh.setAttribute(k,new T.Float32BufferAttribute(a,n));
 mesh.computeVertexNormals();
 const structures=new T.Mesh(mesh,new T.MeshLambertMaterial({vertexColors:true,map,side:T.DoubleSide,shadowSide:T.DoubleSide}));
 structures.receiveShadow=structures.castShadow=true;scene.add(structures);
 return lamps;
}
