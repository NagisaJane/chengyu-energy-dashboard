const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
let days=vm.runInNewContext(fs.readFileSync(__dirname+'/data.js','utf8')+'\nweek');
const near=(a,b)=>assert(Math.abs(a-b)<1e-6, a+' != '+b);
for(let day of days){
 assert.equal(day.length,96);let soc=610;
 for(let r of day){
  near(r.buy+r.pv+r.discharge,r.load+r.charge+r.sell);
  const t=r.total;
  near(t.pv+t.buy+t.discharge,t.charge+t.sell+t.load);
  near(t.coS+t.coB+t.coEV,t.carbon);
  near(t.saving,t.baseline-t.load);
  near(t.light+t.air+t.other,t.saving);
  near(t.solarValue+t.shift+t.saveValue,t.benefit);
  near(r.benefit,(r.baseline-r.buy)*r.price+r.sell*.35);
  soc+=(r.charge*.95-r.discharge/.95)/4;
  near(soc,r.soc*24);
  assert(r.soc>=11.9999&&r.soc<=95.0001);
  for(const key in t)assert(Number.isFinite(t[key]));
 }
}
assert(days[6].some(t=>t.grid<0) && days[6].some(t=>t.grid>0));
console.log('7 days x 96 slots: power, energy, carbon, savings, tariffs, grid reversal and SOC passed.');
