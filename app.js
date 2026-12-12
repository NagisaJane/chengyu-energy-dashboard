const $=id=>document.getElementById(id),modal=$('detail'),charts=[];
let current=0,index=54,playing=false,orbit=false,touring=false,began=0;
const endTime=()=>time(index+1);
const paths={
 home:'M3 9 12 4l9 5-9 5z M3 13l9 5 9-5 M3 17l9 5 9-5',
 flow:'M3 6h3q5 0 6 6t6 6h3 M17 14l4 4-4 4 M3 18h3q2 0 4-3M14 9q2-3 4-3h3m-4-4 4 4-4 4',
 leaf:'M20 3C18 7 5 3 4 13a7 7 0 0 0 7 7c10 0 10-10 9-17ZM3 22l12-12',
 save:'M13 2 4 14h7l-1 8 10-13h-8Z',
 money:'M3 3v18h18 M6 15l5-5 4 3 6-8 M15 5h6v6',
 full:'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6',
 shrink:'M3 9h6V3M15 3v6h6M21 15h-6v6M9 21v-6H3',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 11v5m0-9v.5',
 reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6',
 orbit:'M16 5c2 2-1 7-5 11s-8 5-9 3 1-6 5-10 8-6 9-4ZM12 12a3 3 0 1 1 6 0 3 3 0 1 1-6 0M21 6v4m-2-2h4',
 play:'M6 4 19 12 6 20Z',pause:'M8 5v14M16 5v14',x:'M5 5l14 14M19 5 5 19',
 tour:'M3 5h18v13H3z M9 22h6 M10 9l5 2.5-5 2.5Z'
};
function icon(k){return '<svg viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(k==='pause'?3:1.7)+'" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'}
$('tabs').innerHTML=sceneNames.map((s,i)=>'<button>'+icon(['home','flow','leaf','save','money'][i])+s+'</button>').join('');
$('ticks').innerHTML=rows.map((_,i)=>'<i class="'+(i%12===0?'long':'')+'"></i>').join('');
$('times').innerHTML=Array.from({length:9},(_,i)=>'<span>'+time(12*i)+'</span>').join('');
$('info').innerHTML=icon('info');$('reset').innerHTML=icon('reset');
document.querySelector('.x').innerHTML=icon('x');
function buttons(){
 $('app').classList.toggle('playing',playing);
 $('play').innerHTML=icon(playing?'pause':'play');$('play').title=playing?'暂停日内回放':'播放日内回放';$('play').setAttribute('aria-label',$('play').title);
 $('tour').innerHTML=icon(touring?'pause':'tour')+(touring?'停止轮播':'自动轮播');$('tour').classList.toggle('active',touring);
 $('orbit').innerHTML=icon(orbit?'pause':'orbit')+(orbit?'停止巡航':'园区巡航');$('orbit').classList.toggle('active',orbit);
 $('full').innerHTML=icon(document.fullscreenElement?'shrink':'full');
}
function refresh(){
 $('app').style.setProperty('--light',.60+.40*Math.min(1,rows[index].pv/560));
 $('stamp').textContent=endTime();$('slider').value=index;$('slider').setAttribute('aria-valuetext',endTime());
 $('timebar').style.setProperty('--p',index/95*100+'%');
 $('tip').style.display='none';renderUI();
}
const view=campusView();
function go(k,auto=false){
 if(!auto){if(orbit)view.reset();touring=false;orbit=false}
 const before=current;
 current=(k+5)%5;
 [...$('tabs').children].forEach((b,i)=>{b.classList.toggle('chosen',i===current);b.setAttribute('aria-pressed',String(i===current))});
 $('app').classList.toggle('analysis',current!==0&&current!==2);
 $('app').dataset.scene=current;
 $('space').getAnimations().forEach(a=>a.cancel());
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('space').animate([{opacity:.24,transform:'scale(.985)'},{opacity:1,transform:'none'}],{duration:500,easing:'ease-out'});
 refresh();buttons();
 if(!current||current===2){view.resize();if(auto||before===2||current===2)view.reset()}
}
function inspect(i){
 if(current===2){
  const key=['coS','coEV','coB'][i-2],v=rows[index].total,labels=['储能充电','车辆充电','建筑用电'];
  openDialog('<h1>'+labels[i-2]+' · 购电排放</h1><p>按各时段购电量与用电功率占比分摊，计入充电时段，不重复计入储能放电。</p><div class="details">'+kpi('分摊排放量',F(v[key]),'kg CO₂',mint)+kpi('园区排放占比',percent(v[key],v.carbon),'',blue)+'</div>'+legends(['日内累计 · kg CO₂'],[mint])+graph([rows.map(r=>r.total[key])],['累计排放量'],[mint],{big:true,mark:true}));
  return
 }
 const a=rows[index],key=['pv','grid','bat','ev','building'][i],vals=rows.map(z=>z[key]);
 let pair=[['光伏发电','pv','自发自用','local'],['电网购电','buy','上网电量','sell'],['储能充电','charge','储能放电','discharge'],['车辆充电','ev','终端用电','load'],['建筑用电','building','节约电量','saving']][i];
 const note=['屋顶光伏及车棚光伏合计出力','正值表示购电，负值表示上网','正值表示充电，负值表示放电。电池容量 2,400 kWh','充电站交流侧输入功率','建筑及生产负荷，不含车辆充电'][i];
 const alt=vals.some(v=>v<0);
 openDialog('<h1>'+systems[i]+'</h1><p>'+time(index)+' – '+endTime()+'　·　'+note+'</p><div class="details">'+kpi('时段功率',F(a[key]),'kW',colors[i])+kpi(pair[0],F(a.total[pair[1]]),'kWh',mint)+kpi(pair[2],F(a.total[pair[3]]),'kWh',blue)+'</div>'+
 legends(alt?(i===1?['购电','上网']:['充电','放电']):['功率 · kW'],[colors[i],mint])+graph(alt?[vals.map(v=>Math.max(v,0)),vals.map(v=>Math.max(-v,0))]:[vals],alt?(i===1?['购电','上网']:['充电','放电']):['功率'],[colors[i],mint],{big:true,mark:true}));
}
function openDialog(html){
 $('content').innerHTML=html;modal.showModal()
}
$('info').onclick=()=>openDialog('<h1>澄屿智慧能源园区</h1><p>独立展示版　 /　 离线仿真　 /　 15 分钟采样</p><section><h3>时间与来源</h3>数据来自虚构园区的七个连续展示日，各日独立模拟。当前为第七日。指标累计至所选时刻，曲线展示完整模拟日，近七日采用相同时段。<h3>能源与碳排</h3>园区用电包含建筑和车辆用电。购电排放、光伏自用减排分别按 0.52 kg CO₂/kWh 估算。绿电占比为光伏自用量占光伏自用与购电合计的比例。<h3>节能与收益</h3>节电量按模拟基准负荷与实际负荷的差值积分，空调、照明、其他设备按 56%、26%、18% 分摊。综合收益包含光伏自用与上网、储能放电抵扣与充电成本、节电收益。上网电价为 0.35 元/kWh。全部为演示假设。<h3>快捷操作</h3>左右方向键切换场景，空格播放日内序列，F 切换全屏。拖动园区旋转，滚轮缩放，点击设备标签查看详情。</section>');
document.querySelector('.x').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal&&e.clientX!==0){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}};
modal.onclose=()=>{began=performance.now();$('tip').style.display='none';refresh()};
[...$('tabs').children].forEach((b,i)=>b.onclick=()=>go(i));
$('orbit').onclick=()=>{touring=false;orbit=!orbit;view.reset();buttons()};
$('reset').onclick=()=>{touring=orbit=false;view.reset();buttons()};
$('tour').onclick=()=>{touring=!touring;orbit=touring;playing=false;began=performance.now();if(touring)go(0,true);else view.reset();buttons()};
function endTour(){if(touring){touring=orbit=false;view.reset()}}
$('play').onclick=()=>{playing=!playing;endTour();buttons()};
$('slider').oninput=e=>{playing=false;endTour();index=+e.target.value;buttons();refresh()};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{openDialog('<h1>全屏展示</h1><p>当前窗口限制全屏，请在独立浏览器使用 F11。</p>')}};
document.onfullscreenchange=buttons;
document.addEventListener('keydown',e=>{
 if(modal.open||e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='INPUT')return;
 if(e.key==='ArrowLeft')go(current-1);if(e.key==='ArrowRight')go(current+1);
 if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();$('play').click()}
 if(e.key.toLowerCase()==='f')$('full').click()
});
document.addEventListener('pointermove',e=>{
 const g=e.target.closest('.graph'),tip=$('tip');
 if(!g){tip.style.display='none';return}
 const data=charts[g.dataset.chart-1],r=g.querySelector('svg').getBoundingClientRect();
 const v=((e.clientX-r.left)/r.width*data.W-data.L)/(data.R-data.L);
 const i=Math.min(data.series[0].length-1,Math.max(0,data.bar?Math.floor(v*7):Math.round(v*95)));
 if(tip.parentElement!==(modal.open?modal:$('app')))(modal.open?modal:$('app')).appendChild(tip);
 tip.innerHTML=(data.days?(i===6?'今日':(6-i)+'天前')+' '+endTime():time(i)+' – '+time(i+1))+data.labels.map((s,k)=>row(s,F(data.series[k][i]),'',data.cols[k])).join('');
 tip.style.display='block';tip.style.left=Math.min(innerWidth-tip.offsetWidth-8,e.clientX+14)+'px';tip.style.top=Math.max(4,e.clientY-tip.offsetHeight-12)+'px'
});
let prev=0;
setInterval(()=>{
 const now=performance.now();
 if(modal.open||document.hidden){began=now;return}
 if(playing&&now-prev>=550){index=(index+1)%96;prev=now;refresh()}
 if(touring&&now-began>=[20000,11000,10000,10000,9000][current]){go(current+1,true);began=now}
},100);
go(0);
