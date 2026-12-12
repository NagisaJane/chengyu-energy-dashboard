// A repeatable 24 h dispatch. Power in kW, stored and metered energy in kWh.
const F = (x,p=1)=>Number(x).toLocaleString('en-US',{minimumFractionDigits:p,maximumFractionDigits:p});
const time = i=>String(Math.floor(i/4)).padStart(2,'0')+':'+String(i%4*15).padStart(2,'0');
const capacity=2400, carbonFactor=.52, eta=.95;
const bell=(x,c,s)=>Math.exp(-.5*((x-c)/s)**2);
function simulate(day=0){
 let soc=610, sum={};
 return Array.from({length:96},(_,i)=>{
  const h=i/4, sun=Math.max(0,Math.sin((h-5.75)*Math.PI/13.25));
  const pv=2140*sun**1.52*(.97+.025*Math.sin(h*3+day)-.24*bell(h,11+.3*day,.36)-.10*bell(h,15,.3))*(1-.24*Math.sin(day*1.13)**2);
  const ev=62+180*bell(h,10,1.6)+146*bell(h,14,1.7)+235*bell(h,19,1.3)+35*Math.sin(h*2+.2*day)**2;
  const base=(540+840*bell(h,10,2.45)+920*bell(h,15,2.55)+450*bell(h,20,1.85)+74*Math.sin(1.76*h+day)**2)*(1+.047*Math.sin(day));
  const saving=base*(.092+.055*sun+.015*Math.cos(h*1.6)), building=base-saving, load=building+ev;
  const charge=Math.min(Math.max(0,(capacity*.95-soc)*4/eta),h>=1&&h<5?220:h>=11.75&&h<15?Math.min(pv*.45,355):0);
  const discharge=Math.max(0,Math.min((soc-capacity*.12)*eta*4,Math.max(load-pv,0),h>=8&&h<10?248:h>=17&&h<21?465:0));
  soc+=.25*(charge*eta-discharge/eta);
  const bat=charge-discharge, grid=load+bat-pv, buy=Math.max(grid,0),sell=Math.max(-grid,0), local=pv-sell;
  const gridB=buy*building/(load+charge),gridEV=buy*ev/(load+charge),gridS=buy-gridB-gridEV;
  const price=h<7||h>=23?.36:h>=8&&h<11||h>=17&&h<21?1.23:.74;
  const avoid=local*carbonFactor, carbon=buy*carbonFactor;
  const solarValue=local*price+sell*.35,shift=-bat*price,saveValue=saving*price,benefit=solarValue+shift+saveValue;
  let row={coB:gridB*carbonFactor,coEV:gridEV*carbonFactor,coS:gridS*carbonFactor,pv,ev,load,building,baseline:base+ev,saving,light:saving*.26,air:saving*.56,other:saving*.18,charge,discharge,buy,sell,local,carbon,avoid,solarValue,shift,saveValue,benefit};
  for(const k in row)sum[k]=(sum[k]||0)+row[k]/4;
  return {...row,bat,grid,soc:soc/capacity*100,price,total:{...sum}};
 });
}
const rows=simulate(), week=Array.from({length:7},(_,i)=>simulate(i-6));
const sceneNames=['园区总览','能源流向','能碳分析','节能成效','经济收益'];
const colors=['#4cebc2','#5caaff','#ffc36b','#af9dff','#41dff5'];
const systems=['光伏电站','电网','储能电站','充电站','园区建筑'];
