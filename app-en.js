(function(){
function $(i){return document.getElementById(i)}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function pct(h,n){return n?Math.round(h/n*100)+"%":"—"}
function fmtDay(d){var m=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];return parseInt(d.slice(8,10),10)+" "+m[parseInt(d.slice(5,7),10)-1]}
function load(cb){fetch("results.json?t="+Date.now()).then(function(r){return r.json()}).then(cb).catch(function(){cb(null)})}
function rows(items){
  var o="";
  items.forEach(function(x){
    o+="<tr><td>"+esc(x.m)+"</td><td>"+esc(x.s)+"</td><td>"+(x.p?x.p.toFixed(2):"—")+"</td><td>"+(x.h?"<span class='won'>✅ Won</span>":"<span class='lost'>❌ Lost</span>")+" <span class='note'>"+esc(x.f)+"</span></td></tr>"});
  return o;
}
function part(title,items){
  if(!items.length)return "";
  var h=0;items.forEach(function(x){h+=x.h});
  return "<h4 class='part'>"+title+" <span class='note'>"+h+" of "+items.length+" won · "+pct(h,items.length)+"</span></h4><div class='tbl'><table><tr><th>Match</th><th>Signal</th><th>Price</th><th>Result</th></tr>"+rows(items)+"</table></div>";
}
function dayTable(day){
  var h=0;day.items.forEach(function(x){h+=x.h});
  var pre=day.items.filter(function(x){return !x.lv}),live=day.items.filter(function(x){return x.lv});
  return "<div class='daybox'><div class='dayhead'><h3>"+fmtDay(day.day)+"</h3><span class='daysum'>"+h+" of "+day.items.length+" won · "+pct(h,day.items.length)+"</span></div>"+part("Pre-game signals",pre)+part("Live signals",live)+"</div>";
}
function typeTable(types){
  if(!types||!types.length)return "<p class='note'>The first results appear here after the first matches finish.</p>";
  var o="<div class='tbl'><table><tr><th>Signal</th><th>Won</th><th>Rate</th><th></th></tr>";
  types.forEach(function(t){var p=t.n?t.hits/t.n*100:0;
    o+="<tr><td>"+esc(t.name)+(t.n<30?" <span class='note'>(few signals so far)</span>":"")+"</td><td>"+t.hits+" / "+t.n+"</td><td><b>"+pct(t.hits,t.n)+"</b></td><td style='width:26%'><div class='bar'><i style='width:"+p+"%'></i></div></td></tr>"});
  return o+"</table></div>";
}
function winsChart(sd){
  if(!sd||!sd.length)return "";
  var days=sd.slice(0,14).slice().reverse().map(function(d){var h=0;d.items.forEach(function(x){h+=x.h});return{day:d.day,h:h,n:d.items.length}}),mx=1;
  days.forEach(function(x){if(x.n>mx)mx=x.n});
  var cols=days.map(function(x){var H=Math.max(14,Math.round(x.n/mx*118)),hp=x.n?x.h/x.n*100:0;
    return "<div class='col' title='"+x.day+": "+x.h+" won of "+x.n+"'><b style='font-size:11px;margin-bottom:3px'>"+x.h+"/"+x.n+"</b><div class='stack' style='height:"+H+"px'><i class='m' style='height:"+(100-hp)+"%'></i><i class='h' style='height:"+hp+"%'></i></div><span>"+x.day.slice(8,10)+"</span></div>"}).join("");
  var T=0,W=0;days.forEach(function(x){T+=x.n;W+=x.h});
  return "<div class='proof'><div class='days'>"+cols+"</div><p class='note' style='margin:8px 0 0'>Green = won, red = lost. Last "+days.length+" days: "+W+" won, "+(T-W)+" lost, out of "+T+" signals. Counts, not percentages.</p></div>";
}
// home: proof block
var hs=$("live-summary");
if(hs)load(function(d){
  if(!d||d.error){hs.innerHTML="<div class='proof'><p class='note' style='margin:0'>Results are loading. See <a href='signals.html'>all signals</a>.</p></div>";return}
  var days=(d.live_by_day||[]).slice(-14),mx=1;days.forEach(function(x){if(x.n>mx)mx=x.n});
  var cols=days.map(function(x){var H=Math.max(14,Math.round(x.n/mx*118)),hp=x.n?x.hits/x.n*100:0;
    return "<div class='col' title='"+x.day+": "+x.hits+" of "+x.n+"'><div class='stack' style='height:"+H+"px'><i class='m' style='height:"+(100-hp)+"%'></i><i class='h' style='height:"+hp+"%'></i></div><span>"+x.day.slice(8,10)+"</span></div>"}).join("");
  hs.innerHTML="<div class='proof'><div class='proof-top'><div><div class='bignum'>"+pct(d.live_total[0],d.live_total[1])+"</div><div class='cap'>won, out of the last "+d.live_total[1]+" live signals</div></div></div><div class='days'>"+cols+"</div><div class='legend'><span><b style='background:var(--pitch)'></b>won</span><span><b style='background:var(--miss)'></b>lost</span><span>Day of the month, last "+days.length+" days. Updated "+esc(d.updated)+"</span></div></div>";
});
// home: latest signals (last 3 days) + by type
var ls=$("latest-signals");
if(ls)load(function(d){
  var sd=(d&&d.signal_days)||[];
  ls.innerHTML=sd.length?sd.slice(0,3).map(dayTable).join(""):"<p class='note'>The daily signal list starts today. The first signals and their results appear here as matches finish.</p>";
});
var ty=$("by-type");
if(ty)load(function(d){ty.innerHTML=typeTable(d&&d.signal_types)});
// signals page: 14 days
var fs=$("signals-full");
if(fs)load(function(d){
  var sd=(d&&d.signal_days)||[];
  var wc=$("wins-chart");if(wc)wc.innerHTML=winsChart(sd);
  fs.innerHTML=sd.length?sd.slice(0,3).map(dayTable).join("")+(sd.length>3?"<p class='note'>Older days are in the PDF history above.</p>":""):"<p class='note'>The daily signal list starts today. Come back tomorrow morning for the first results.</p>";
});
// calculator
var c1=$("be-odds");
if(c1){function be(){var o=parseFloat(c1.value.replace(",","."));var r=$("be-out");if(!(o>1)){r.innerHTML="Enter a price above 1.";return}
  var p=100/o;r.innerHTML="At price <b>"+o+"</b> you need to win <span class='big'>"+p.toFixed(1)+"%</span> of your bets just to break even.<br><span class='note'>Below that, you lose over time, however high the hit rate looks.</span>"}
  c1.addEventListener("input",be);be()}
var s1=$("st-p");
if(s1){function st(){var p=parseFloat(s1.value.replace(",","."))/100,n=parseInt($("st-n").value,10),r=$("st-out");if(!(p>0&&p<=1&&n>0)){r.innerHTML="Enter a rate (1-100) and a number of bets.";return}
  var q=Math.pow(p,n)*100;r.innerHTML="Chance that <b>all "+n+"</b> come in, in a row: <span class='big'>"+(q<0.1?q.toFixed(3):q.toFixed(1))+"%</span><br><span class='note'>The more in a row, the more likely you lose somewhere. That is why there is no “sure thing”.</span>"}
  s1.addEventListener("input",st);$("st-n").addEventListener("input",st);st()}
var tb=$("be-table");
if(tb){var h="<table><tr><th>Price</th><th>Rate needed to break even</th></tr>";[1.03,1.05,1.07,1.10,1.15,1.20,1.30,1.50,1.80,2.00,2.50,3.00].forEach(function(o){h+="<tr><td>"+o.toFixed(2)+"</td><td>"+(100/o).toFixed(1)+"%</td></tr>"});tb.innerHTML=h+"</table>"}
})();
