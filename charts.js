const [mint,blue,amber,purple,aqua]=colors;
const unit=s=>'<small>'+s+'</small>';
const heading=(s,n='')=>'<h2>'+s+'<em>'+n+'</em></h2>';
const kpi=(s,v,u,c='')=>'<div class="metric" style="--accent:'+c+'"><label>'+s+'</label><strong>'+v+'</strong> '+unit(u)+'</div>';
const legend=(s,c)=>'<span class="key" style="--c:'+c+'">'+s+'</span>';
const row=(s,v,u,c)=>'<div class="item">'+legend(s,c)+'<b>'+v+' '+unit(u)+'</b></div>';
const legends=(s,c)=>'<div class="legend">'+s.map((a,i)=>legend(a,c[i])).join('')+'</div>';
const panel=(s,n,body)=>'<article>'+heading(s,n)+body+'</article>';
let serial=0;
function svg(w,h,content,cls='chart'){
 return '<svg class="'+cls+'" viewBox="0 0 '+w+' '+h+'" xmlns="http://www.w3.org/2000/svg">'+content+'</svg>'
}
function textAt(x,y,s,anchor='middle',cls='',c=''){
 return '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" class="'+cls+'" style="fill:'+c+'">'+s+'</text>'
}
function ring(parts,labels,cols,title,value){
 let a=0;
 const rings=parts.map((v,i)=>{
  const n=v*100/Math.max(.01,parts.reduce((a,b)=>a+b,0)),s='<circle cx="68" cy="68" r="54" pathLength="100" stroke="'+cols[i]+'" stroke-width="11" stroke-dasharray="'+Math.max(0,n-1.3)+' 100" stroke-dashoffset="'+(-a)+'" transform="rotate(-90 68 68)" fill="none"/>';a+=n;return s
 }).join('');
 return '<div class="ring">'+svg(136,136,'<circle cx="68" cy="68" r="65" fill="none" stroke="#91cede59" stroke-width="3" stroke-dasharray="1 4"/><circle cx="68" cy="68" r="43" fill="#0f2936" stroke="#284550"/>'+rings+textAt(68,68,value,'middle','large')+textAt(68,86,title))+'<div>'+labels.map((s,i)=>row(s,F(parts[i]*100/Math.max(1,parts.reduce((a,b)=>a+b,0))),"%",cols[i])).join('')+'</div></div>';
}
function graph(series,labels,cols,option={}){
 const {big=false,bar=false,fill=false,mark=false,days=false}=option;
 const W=big?760:304,H=big?328:142,L=big?65:35,R=W-11,B=H-(big?33:23),A=13;
 const largest=Math.max(1,...series.flat()),low=Math.min(0,...series.flat());
 const step=10**Math.floor(Math.log10((largest-low)/3));
 const tick=Math.ceil((largest-low)/3/step*2)*step/2;
 const min=low<0?(Math.abs(low)<tick*.25?-tick*.18:-Math.ceil(-low/tick)*tick):0;
 const max=Math.ceil(largest/tick)*tick;
 const n=series[0].length,dx=(R-L)/(n-(bar?0:1));
 const X=i=>L+dx*(i+(bar?.5:0)),Y=v=>B-(B-A)*(v-min)/(max-min);
 let body='',defs='';
 for(let j=min>-tick?0:min;j<=max+.0001;j+=tick){
  let y=Y(j);
  body+='<path d="M'+L+' '+y+'H'+R+'" class="grid"/>'+textAt(L-7,y+4,F(j,tick%1?1:0),'end')
 }
 const ticks=days?[0,1,2,3,4,5,6]:[0,24,48,72,95];
 for(const i of ticks)body+=textAt(X(i),H-4,days?(i===6?'今日':'D'+(i+1)):i===95?'24':time(i).slice(0,2));
 if(fill){
  for(let i=0;i<n-1;i++){
   let [a,b]=series;
   body+='<path d="M'+X(i)+' '+Y(a[i])+' L'+X(i+1)+' '+Y(a[i+1])+' L'+X(i+1)+' '+Y(b[i+1])+' L'+X(i)+' '+Y(b[i])+'Z" fill="#41efb546" stroke="#41efb525"/>'
  }
 }
 series.forEach((values,k)=>{
  const id='t'+serial++,c=cols[k];
  defs+='<linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+c+'" stop-opacity="'+(bar?1:.36)+'"/><stop offset="1" stop-color="'+c+'" stop-opacity="'+(bar?.31:.01)+'"/></linearGradient>';
  if(bar){
   let bw=dx*.62/series.length;
   values.forEach((v,i)=>body+='<rect rx="2" x="'+(X(i)-bw*series.length*.5+bw*k)+'" y="'+Math.min(Y(0),Y(v))+'" width="'+bw*.81+'" height="'+Math.max(.1,Math.abs(Y(0)-Y(v)))+'" opacity="'+(i===6?1:.7)+'" fill="url(#'+id+')"/>')
  }else{
   const line=values.map((v,i)=>(i?'L':'M')+X(i).toFixed(2)+','+Y(v).toFixed(2)).join('');
   if(!fill)body+='<path d="'+line+' L'+R+','+Y(0)+' H'+L+' Z" fill="url(#'+id+')"/>';
   body+='<path d="'+line+'" fill="none" stroke="'+c+'" stroke-linejoin="round" stroke-width="'+(big?2.7:2)+'" '+(fill&&k===0?'stroke-dasharray="7 4"':'')+'/>';
   if(mark)body+='<circle cx="'+X(index)+'" cy="'+Y(values[index])+'" r="4" stroke="#fff" stroke-width="1.4" fill="'+c+'"/>';
  }
 });
 if(mark)body+='<path d="M'+X(index)+' '+A+' V'+B+'" stroke="#dcfff99c" stroke-dasharray="3 3"/>';
 return '<div class="graph" data-chart="'+charts.push({series,labels,cols,L,R,W,bar,days})+'">'+svg(W,H,'<defs>'+defs+'</defs>'+body)+'</div>';
}
function percent(a,b){return F(b>0?a*100/b:0)+'%'}
function sankey(t){
 const a=[t.pv,t.buy,t.discharge],b=[t.building,t.ev,t.charge,t.sell],sum=a.reduce((u,v)=>u+v,0);
 let html='',rects='';
 const grd=(i,c,cc)=>'<linearGradient id="s'+i+'"><stop stop-color="'+c+'"/><stop offset="1" stop-color="'+cc+'"/></linearGradient>';
 const scale=244/Math.max(1,sum);
 function group(arr,names,cols,left){
  let y=(390-244-(arr.filter(v=>v>.01).length-1)*38)*.5,at=73;
  arr.forEach((v,i)=>{
   if(v<.01)return;
   let c=cols[i],x=left?142:610,r=left?x-13:x+21,X=left?373:387,anchor=left?'end':'start';
   let h=v*scale,u=left?y:at,z=left?at:y,x1=left?x+7:X,x2=left?X:x,id=left?i:i+4;
   let p='M'+x1+' '+u+' C'+(x1+97)+' '+u+' '+(x2-97)+' '+z+' '+x2+' '+z;
   html+=grd(id,left?c:aqua,left?aqua:c)+'<path d="'+p+'v'+h+' C'+(x2-97)+' '+(z+h)+' '+(x1+97)+' '+(u+h)+' '+x1+' '+(u+h)+'Z" fill="url(#s'+id+')" opacity=".43"/>';
   html+='<path d="M'+x1+' '+(u+h/2)+' C'+(x1+97)+' '+(u+h/2)+' '+(x2-97)+' '+(z+h/2)+' '+x2+' '+(z+h/2)+'" stroke="'+c+'" stroke-width="2" fill="none" class="stream"/>';
   rects+='<rect x="'+x+'" y="'+y+'" width="7" height="'+h+'" rx="3" fill="'+c+'"/>'+textAt(r,y+h/2-5,names[i],anchor,'node')+textAt(r,y+h/2+16,F(v),anchor,'amount',c);
   y+=h+38;at+=h;
  })
 }
 group(a,['光伏发电','电网购电','储能放电'],[mint,blue,amber],true);group(b,['建筑用电','车辆充电','储能充电','上网电量'],[aqua,purple,amber,blue],false);
 return svg(760,390,html+rects+'<rect x="373" y="73" width="14" height="244" rx="4" fill="#9beeff"/>'+textAt(380,52,'园区母线','middle','node')+textAt(380,344,F(sum)+' kWh','middle','amount',aqua),'sankey');
}
function waterfall(t){
 const vals=[t.solarValue,t.shift,t.saveValue,t.benefit],titles=['光伏收益','储能净收益','节能收益','综合净收益'];
 let sum=0,parts=vals.map((v,i)=>{if(i===3)sum=0;const lo=sum;sum+=v;return [lo,sum]});
 let lo=Math.min(0,...parts.flat()),hi=Math.max(1,...parts.flat()),y=v=>285-226*(v-lo)/(hi-lo);
 let chart='<path d="M20 '+y(0)+' H740" stroke="#8caabe88"/>';
 parts.forEach(([a,b],i)=>{
  let x=42+183*i,c=vals[i]<0?'#ff9978':[mint,blue,aqua,amber][i],top=Math.min(y(a),y(b)),h=Math.abs(y(a)-y(b));
  if(i<3)chart+='<path d="M'+(x+125)+' '+y(b)+'h58" stroke="#99b6cc" stroke-dasharray="4 4"/>';
  chart+='<defs><linearGradient id="wf'+i+'" x2="0" y2="1"><stop stop-color="'+c+'" stop-opacity=".84"/><stop offset="1" stop-color="'+c+'" stop-opacity=".12"/></linearGradient></defs>'+
   '<rect class="rise" x="'+x+'" y="'+top+'" width="125" height="'+Math.max(1,h)+'" rx="3" fill="url(#wf'+i+')"/><path d="M'+x+' '+y(b)+'h125" stroke-width="3" stroke="'+c+'"/>'+
   textAt(x+62,top-14,(i<3&&vals[i]>0?'+':'')+F(vals[i]),'middle','amount',c)+textAt(x+62,320,titles[i],'middle','node');
 });
 return svg(760,350,chart,'sankey');
}
function renderUI(){
 serial=0;charts.length=0;
 let a=rows[index],t=a.total,d=week.map(z=>z[index].total),r=rows.map(z=>z.total);
 let day=s=>d.map(v=>v[s]),series=s=>rows.map(v=>v[s]),cum=s=>r.map(v=>v[s]);
 const efficiency=percent(t.saving,t.baseline),green=percent(t.local,t.local+t.buy);
 const gen=kpi('光伏发电量',F(t.pv),'kWh',mint),avoided=kpi('光伏减排量',F(t.avoid),'kg CO₂',mint),economy=kpi('综合净收益',F(t.benefit),'元',amber);
 const demand=kpi('园区用电量',F(t.load),'kWh',aqua);
 let head='',left='',right='',main='';
 const big=(title,note,body,bottom)=>'<div class="big"><h1>'+title+'</h1><p>'+note+'</p>'+body+'<div class="caption">'+bottom+'</div></div>';
 const compare=(s,k,c,u)=>{
  const diff=t[k]-d[5][k],change=percent(Math.abs(diff),d[5][k]);
  return panel(s,u,'<div class="delta"><b>'+F(t[k])+'</b><span>较昨日同期　<strong style="color:'+c+'">'+(diff>0?'↗ ':diff<0?'↘ ':'')+(d[5][k]>0?change:'—')+'</strong></span></div>'+graph([day(k)],[s],[c],{days:true,bar:true}));
 };
 const stats=(s,items)=>panel(s,'',items.map(([a,k,u,c])=>row(a,F(t[k]),u,c)).join(''));
 const loads=panel('用电构成','kWh',ring([t.building,t.ev],['园区建筑','车辆充电'],[aqua,purple],'建筑占比',percent(t.building,t.load))+row('终端用电量',F(t.load),'kWh',mint));
 const source=panel('供电结构','kWh',ring([t.pv,t.buy,t.discharge],['光伏发电','电网购电','储能放电'],[mint,blue,amber],'光伏占比',percent(t.pv,t.pv+t.buy+t.discharge))+row('母线供电量',F(t.pv+t.buy+t.discharge),'kWh',aqua));
 const storage=panel('储能状态','SOC','<div class="battery"><div class="cells">'+Array.from({length:24},(_,i)=>'<i class="'+(i<a.soc*.24?'on':'')+'"></i>').join('')+'</div><strong>'+F(a.soc)+'<small> %</small></strong></div>'+row('累计充电',F(t.charge),'kWh',mint)+row('累计放电',F(t.discharge),'kWh',amber));
 const trend=panel('功率趋势','kW',legends(['园区负荷','光伏出力'],[blue,mint])+graph([series('load'),series('pv')],['园区负荷','光伏出力'],[blue,mint],{mark:true}));
 const savings=stats('节能分项',[['照明优化','light','kWh',mint],['空调优化','air','kWh',aqua],['其他设备','other','kWh',blue]]);
 if(current===0){
  head=gen+demand+avoided+economy;
  left=trend+source;
  right=storage+compare('近七日减排','avoid',mint,'kg CO₂');
 }else if(current===1){
  head=gen+demand+kpi('电网购电量',F(t.buy),'kWh',blue)+kpi('光伏自用率',percent(t.local,t.pv),'',mint);
  left=trend+source;right=storage+loads;
  main=big('电量流向','00:00 – '+endTime()+'　·　带宽表示累计电量（kWh）',sankey(t),'供给 '+F(t.pv+t.buy+t.discharge)+' kWh　 /　 去向 '+F(t.load+t.charge+t.sell)+' kWh');
 }else if(current===2){
  head=kpi('购电排放量',F(t.carbon),'kg CO₂',blue)+avoided+kpi('绿电占比',green,'',mint)+kpi('光伏自用量',F(t.local),'kWh',aqua);
  left=panel('累计碳排趋势','kg CO₂',legends(['购电排放','光伏减排'],[blue,mint])+graph([cum('carbon'),cum('avoid')],['购电排放','光伏减排'],[blue,mint],{mark:true}))+compare('近七日排放','carbon',blue,'kg CO₂');right=panel('碳排核算','',row('排放因子','0.52','kg CO₂/kWh',mint)+row('电网购电',F(t.buy),'kWh',blue)+row('光伏上网',F(t.sell),'kWh',aqua))+compare('近七日减排','avoid',mint,'kg CO₂');
  main='<div class="footnote">购电排放分布　 /　 按各时段用电与充电功率比例分摊</div>';
 }else if(current===3){
  head=kpi('基准用电量',F(t.baseline),'kWh',blue)+demand+kpi('节电量',F(t.saving),'kWh',mint)+kpi('节电率',efficiency,'',mint);
  left=savings+compare('近七日节电','saving',mint,'kWh');right=loads+compare('近七日用电','load',blue,'kWh');
  main=big('基准与实际负荷','模拟日 · kW',legends(['基准负荷','实际负荷','节电区间'],[blue,mint,'#26836a'])+graph([series('baseline'),series('load')],['基准负荷','实际负荷'],[blue,mint],{big:true,mark:true,fill:true}),'同工况仿真基线　 ·　 节电量按 15 分钟功率差积分');
 }else{
  head=economy+kpi('光伏收益',F(t.solarValue),'元',mint)+kpi('储能净收益',F(t.shift),'元',blue)+kpi('节能收益',F(t.saveValue),'元',aqua);
  left=panel('分时电价','元/kWh',row('峰时段','1.23','',amber)+row('平时段','0.74','',blue)+row('谷时段','0.36','',mint))+compare('近七日收益','benefit',amber,'元');
  right=panel('累计收益','元',legends(['综合收益','光伏收益'],[amber,mint])+graph([cum('benefit'),cum('solarValue')],['综合收益','光伏收益'],[amber,mint],{mark:true}))+compare('近七日购电','buy',blue,'kWh');
  main=big('收益贡献','00:00 – '+endTime()+'　·　元',waterfall(t),'储能净收益已扣除充电电费，未计入折旧与运维费用');
 }
 $('metrics').innerHTML=head;$('left').innerHTML=left;$('right').innerHTML=right;$('plot').innerHTML=main;
}
