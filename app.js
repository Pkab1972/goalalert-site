(function(){
var API=(window.GA_API||"").replace(/\/$/,"");
function pct(a){return a[1]?Math.round(a[0]/a[1]*100)+"%":"—"}
function esc(s){return String(s).replace(/[&<>]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;"}[c]})}
function row(l,a){if(!a[1])return"<tr><td>"+esc(l)+"</td><td colspan='3' class='note'>δεν υπάρχουν ακόμα δεδομένα</td></tr>";return"<tr><td>"+esc(l)+"</td><td>"+a[0]+" / "+a[1]+"</td><td>"+pct(a)+"</td><td style='width:30%'><div class='bar'><i style='width:"+(a[1]?a[0]/a[1]*100:0)+"%'></i></div></td></tr>"}
function load(cb){
  fetch((API?API+"/":"")+"results.json?t="+Date.now()).then(function(r){return r.json()}).then(cb).catch(function(){cb(null)});
}
window.GA_load=load;
// home summary
var h=document.getElementById("live-summary");
if(h)load(function(d){
  if(!d||d.error){h.innerHTML="<div class='proof'><p class='note' style='margin:0'>Τα αποτελέσματα φορτώνουν σε λίγο. Δες τη σελίδα <a href='apotelesmata.html'>Αποτελέσματα</a>.</p></div>";return}
  var v=d.live_by_verdict||{},days=(d.live_by_day||[]).slice(-14),mx=1;
  days.forEach(function(x){if(x.n>mx)mx=x.n});
  var cols=days.map(function(x){var H=Math.max(14,Math.round(x.n/mx*118)),hp=x.n?x.hits/x.n*100:0;
    var dd=x.day.slice(8,10)+"/"+x.day.slice(5,7);
    return "<div class='col' title='"+dd+": "+x.hits+" από "+x.n+" ("+Math.round(hp)+"%)'><div class='stack' style='height:"+H+"px'><i class='m' style='height:"+(100-hp)+"%'></i><i class='h' style='height:"+hp+"%'></i></div><span>"+x.day.slice(8,10)+"</span></div>"}).join("");
  function mini(l,a){return "<div class='mini'>"+l+"<b>"+(a[1]?pct(a):"—")+"</b>"+(a[1]?a[0]+" από "+a[1]:"δεν υπάρχουν ακόμα δεδομένα")+"</div>"}
  h.innerHTML="<div class='proof'><div class='proof-top'><div><div class='bignum'>"+pct(d.live_total)+"</div><div class='cap'>βγήκαν από τα τελευταία "+d.live_total[1]+" live σήματα</div></div>"+
   ""+"</div>"+
   "<div class='days'>"+cols+"</div>"+
   "<div class='legend'><span><b style='background:var(--pitch)'></b>βγήκαν</span><span><b style='background:var(--miss)'></b>δεν βγήκαν</span><span>Αριθμός ημέρας του μήνα, τελευταίες "+days.length+" μέρες. Ενημερώθηκε "+esc(d.updated)+"</span></div></div>";
});
function winsChart(sd){
  if(!sd||!sd.length)return "";
  var days=sd.slice(0,14).slice().reverse().map(function(d){var h=0;d.items.forEach(function(x){h+=x.h});return{day:d.day,h:h,n:d.items.length}}),mx=1;
  days.forEach(function(x){if(x.n>mx)mx=x.n});
  var cols=days.map(function(x){var H=Math.max(14,Math.round(x.n/mx*118)),hp=x.n?x.h/x.n*100:0;
    return "<div class='col' title='"+x.day+": "+x.h+" βγήκαν από "+x.n+"'><b style='font-size:11px;margin-bottom:3px'>"+x.h+"/"+x.n+"</b><div class='stack' style='height:"+H+"px'><i class='m' style='height:"+(100-hp)+"%'></i><i class='h' style='height:"+hp+"%'></i></div><span>"+x.day.slice(8,10)+"</span></div>"}).join("");
  var T=0,W=0;days.forEach(function(x){T+=x.n;W+=x.h});
  return "<div class='proof'><div class='days'>"+cols+"</div><p class='note' style='margin:8px 0 0'>Πράσινο = βγήκε, κόκκινο = δεν βγήκε. Τελευταίες "+days.length+" ημέρες: "+W+" βγήκαν, "+(T-W)+" δεν βγήκαν, από "+T+" σήματα. Αριθμοί, όχι ποσοστά.</p></div>";
}
// full results page - 14/12 (user: only what we really play/send): the real signals of the channel, per type and per day
var f=document.getElementById("live-full");
if(f)load(function(d){
  if(!d||d.error){f.innerHTML="<p class='note'>Δεν μπορώ να φορτώσω τα αποτελέσματα αυτή τη στιγμή. Δοκίμασε ξανά σε λίγο.</p>";return}
  var mo=["Ιαν","Φεβ","Μαρ","Απρ","Μαΐ","Ιουν","Ιουλ","Αυγ","Σεπ","Οκτ","Νοε","Δεκ"];
  function fmtDay(x){return parseInt(x.slice(8,10),10)+" "+mo[parseInt(x.slice(5,7),10)-1]}
  function P(h,n){return n?Math.round(h/n*100)+"%":"—"}
  function part(title,items){
    if(!items.length)return "";
    var h=0;items.forEach(function(x){h+=x.h});
    var o="<h4 class='part'>"+title+" <span class='note'>"+h+" από "+items.length+" βγήκαν · "+P(h,items.length)+"</span></h4><div class='tbl'><table><tr><th>Ματς</th><th>Σήμα</th><th>Απόδοση</th><th>Αποτέλεσμα</th></tr>";
    items.forEach(function(x){o+="<tr><td>"+esc(x.m)+"</td><td>"+esc(x.s)+"</td><td>"+(x.p?x.p.toFixed(2):"—")+"</td><td>"+(x.h?"<span class='won'>✅ Βγήκε</span>":"<span class='lost'>❌ Δεν βγήκε</span>")+" <span class='note'>"+esc(x.f)+"</span></td></tr>"});
    return o+"</table></div>";
  }
  var o="<p class='note'>Ενημερώθηκε: "+esc(d.updated)+" · μόνο τα σήματα που στάλθηκαν πραγματικά στο κανάλι, με το αποτέλεσμά τους</p>";
  var ty=d.signal_types||[];
  o+="<p><a class='btn' href='history-el.pdf'>Κατέβασε όλο το ιστορικό (PDF, ανανεώνεται καθημερινά)</a></p>";
  o+="<h2>Βγήκαν και δεν βγήκαν ανά μέρα</h2>"+winsChart(d.signal_days||[]);
  o+="<h2 style='margin-top:26px'>Ποσοστό ανά σήμα</h2>";
  if(ty.length){o+="<div class='tbl'><table><tr><th>Σήμα</th><th>Βγήκαν</th><th>%</th><th></th></tr>";
    ty.forEach(function(t){var p=t.n?t.hits/t.n*100:0;o+="<tr><td>"+esc(t.name)+(t.n<30?" <span class='note'>(λίγα ακόμα)</span>":"")+"</td><td>"+t.hits+" / "+t.n+"</td><td><b>"+P(t.hits,t.n)+"</b></td><td style='width:26%'><div class='bar'><i style='width:"+p+"%'></i></div></td></tr>"});
    o+="</table></div>"}
  else o+="<p class='note'>Τα πρώτα αποτελέσματα εμφανίζονται μόλις τελειώσουν τα πρώτα ματς.</p>";
  o+="<h2 style='margin-top:26px'>Ανά μέρα</h2>";
  var sd=d.signal_days||[];
  if(sd.length){sd.slice(0,3).forEach(function(day){var h=0;day.items.forEach(function(x){h+=x.h});
    var pre=day.items.filter(function(x){return !x.lv}),live=day.items.filter(function(x){return x.lv});
    o+="<div class='daybox'><div class='dayhead'><h3>"+fmtDay(day.day)+"</h3><span class='daysum'>"+h+" από "+day.items.length+" βγήκαν · "+P(h,day.items.length)+"</span></div>"+part("Σήματα pre-game",pre)+part("Σήματα live",live)+"</div>"})}
  else o+="<p class='note'>Η καθημερινή λίστα ξεκινά σήμερα. Ξαναμπές αύριο το πρωί.</p>";
  if(sd.length>3)o+="<p class='note'>Οι παλαιότερες μέρες είναι στο PDF ιστορικό παραπάνω.</p>";
  o+="<p class='note'>Οι αποδόσεις είναι από τη Bet365. Άλλοι στοιχηματικοί μπορεί να δίνουν περισσότερα.</p>";
  o+="<p class='note'>"+esc(d.note||"")+"</p>";
  f.innerHTML=o;
});
// calculators
function $(i){return document.getElementById(i)}
var c1=$("be-odds");
if(c1){function be(){var o=parseFloat(c1.value.replace(",","."));var r=$("be-out");if(!(o>1)){r.innerHTML="Γράψε απόδοση μεγαλύτερη από 1.";return}
  var p=100/o;r.innerHTML="Για να βγεις στα ίσα με απόδοση <b>"+o+"</b> πρέπει να κερδίζεις <span class='big'>"+p.toFixed(1)+"%</span> των στοιχημάτων.<br><span class='note'>Αν κερδίζεις λιγότερα, χάνεις μακροπρόθεσμα, όσο ψηλό κι αν φαίνεται το ποσοστό σου.</span>"}
  c1.addEventListener("input",be);be()}
var s1=$("st-p");
if(s1){function st(){var p=parseFloat(s1.value.replace(",","."))/100,n=parseInt($("st-n").value,10),r=$("st-out");if(!(p>0&&p<=1&&n>0)){r.innerHTML="Συμπλήρωσε ποσοστό (1-100) και αριθμό στοιχημάτων.";return}
  var q=Math.pow(p,n)*100;r.innerHTML="Πιθανότητα να βγουν <b>και τα "+n+"</b> στη σειρά: <span class='big'>"+(q<0.1?q.toFixed(3):q.toFixed(1))+"%</span><br><span class='note'>Όσα περισσότερα στη σειρά, τόσο πιο πιθανό να χάσεις κάπου. Γι' αυτό δεν υπάρχει «σίγουρο».</span>"}
  s1.addEventListener("input",st);$("st-n").addEventListener("input",st);st()}
var t=$("be-table");
if(t){var h="<table><tr><th>Απόδοση</th><th>Ποσοστό για να βγεις στα ίσα</th></tr>";[1.03,1.05,1.07,1.10,1.15,1.20,1.30,1.50,1.80,2.00,2.50,3.00].forEach(function(o){h+="<tr><td>"+o.toFixed(2)+"</td><td>"+(100/o).toFixed(1)+"%</td></tr>"});t.innerHTML=h+"</table>"}
})();
