/* Quiz per materi: soal numerik acak dari data materi + answer key (langkah perhitungan lengkap). */
(function(){
'use strict';
var S=null;
function fmt(x){return window.fmt(x);}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function strip(s){return String(s).replace(/<[^>]+>/g,'');}
function compute(m,v){
  var r={}, steps=[];
  m.steps.forEach(function(st){
    var rows=st.rows.map(function(row){var val;try{val=row.calc(v,r);}catch(e){val=NaN;}r[row.key]=val;return {row:row,val:val};});
    steps.push({st:st,rows:rows});
  });
  return {r:r,steps:steps};
}
function allRows(res){var a=[];res.steps.forEach(function(S){S.rows.forEach(function(R){a.push(R);});});return a;}
function genVals(m){
  var v={};
  m.inputs.forEach(function(i){
    var x=i.value;
    if(!i.options&&typeof x==='number'&&x!==0){
      var y=x*(0.88+Math.random()*0.24);
      if(Number.isInteger(x)){y=Math.round(y);if(y===x)y=x+(Math.random()<0.5?-1:1);if(y<1)y=x;}
      else y=Number(y.toPrecision(3));
      if(i.min!=null&&y<i.min)y=x;
      x=y;
    }
    v[i.id]=x;
  });
  return v;
}
function pickTargets(m,res){
  var t=[],used={};
  for(var s=res.steps.length-1;s>=0&&t.length<3;s--){
    var rows=res.steps[s].rows;
    for(var k=rows.length-1;k>=0;k--){
      var R=rows[k];
      if(used[R.row.key]) continue;
      if(typeof R.val==='number'&&isFinite(R.val)&&Math.abs(R.val)>1e-9&&R.row.key!=='nes'&&R.row.unit!=='(1 = ya)'&&R.row.unit!=='(1 = yes)'){t.push(R);used[R.row.key]=1;break;}
    }
  }
  return t;
}
function newProblem(){
  var m=S.m;
  for(var n=0;n<80;n++){
    var v=genVals(m),res=compute(m,v);
    var okAll=allRows(res).every(function(R){return typeof R.val==='number'&&!isNaN(R.val);});
    var tg=pickTargets(m,res);
    if(okAll&&tg.length>=3){S.v=v;S.res=res;S.targets=tg;S.ans={};S.done={};S.score=0;S.showKey=false;S.yn=null;return;}
  }
  // cadangan: pakai data bawaan
  var v0={};m.inputs.forEach(function(i){v0[i.id]=i.value;});
  var r0=compute(m,v0);S.v=v0;S.res=r0;S.targets=pickTargets(m,r0);S.ans={};S.done={};S.score=0;S.showKey=false;S.yn=null;
}
function checksOf(){
  var m=S.m,v=S.v,r=S.res.r;
  return m.checks.map(function(c){var ok;try{ok=c.ok(v,r);}catch(e){ok=false;}var msg;try{msg=c.msg(v,r,ok);}catch(e){msg='';}return {label:c.label,ok:ok,msg:msg};});
}
function stepsHtml(){
  var res=S.res,v=S.v,r=res.r,tmap={};
  S.targets.forEach(function(R,i){tmap[R.row.key]=i+1;});
  return res.steps.map(function(St,idx){
    var eqs=St.rows.map(function(R){
      var row=R.row,sub='';try{sub=row.sub?row.sub(v,r):'';}catch(e){}
      var q=tmap[row.key];
      return '<div class="eq'+(q?' target':'')+'">'+(q?'<span class="qbadge">Q'+q+'</span>':'')+'<div class="name">'+row.name+'</div><div class="f">'+row.formula+'</div>'+(sub?'<div class="s">= '+sub+'</div>':'')+
        '<div class="res">'+row.disp+' = <b>'+fmt(R.val)+'</b> '+((row.unit&&row.unit!=='–')?row.unit:'')+'</div></div>';
    }).join('');
    return '<section class="card qstep"><h3><span class="num">'+(idx+1)+'</span>'+St.st.title+'</h3><p class="why">'+(typeof St.st.why==='function'?St.st.why(v,r):St.st.why)+'</p>'+eqs+'</section>';
  }).join('');
}
function render(){
  var el=document.getElementById('quiz'); if(!el||!S) return;
  var m=S.m,v=S.v;
  var givens=m.inputs.map(function(i){
    var val=v[i.id];
    if(i.options){var o=i.options.filter(function(o){return String(o.value)===String(val);})[0];val=o?strip(o.label):val;}
    else val=fmt(val);
    return '<div><span style="color:var(--muted)">'+strip(i.label)+'</span> = <b>'+val+'</b> '+(i.unit||'')+'</div>';
  }).join('');
  var qs=S.targets.map(function(R,i){
    var d=S.done[i]; var fb='';
    if(d){fb=d.ok?'<span class="fb ok">✔ Correct</span>':'<span class="fb bad">✖ Not quite — answer: <b>'+fmt(R.val)+'</b> '+((R.row.unit&&R.row.unit!=='–')?R.row.unit:'')+'</span>';}
    return '<div class="q"><b>Q'+(i+1)+'.</b> <span>Calculate '+R.row.name+' (<i>'+R.row.disp+'</i>)</span> <input type="text" inputmode="decimal" id="qa'+i+'" data-i="'+i+'" value="'+esc(S.ans[i]||'')+'" autocomplete="off" placeholder="your answer"> <span>'+((R.row.unit&&R.row.unit!=='–')?R.row.unit:'')+'</span> <button class="qbtn" data-act="check" data-i="'+i+'">Check</button> '+fb+'</div>';
  }).join('');
  var chks=checksOf(), pass=chks.every(function(c){return c.ok;});
  var q4='';
  if(S.targets.length){
    var d4=S.done.yn;
    q4='<div class="q"><b>Q4.</b> <span>Does this design pass <i>all</i> the checks?</span> <label><input type="radio" name="qyn" value="1"'+(S.yn==='1'?' checked':'')+'> Yes</label> <label><input type="radio" name="qyn" value="0"'+(S.yn==='0'?' checked':'')+'> No</label> <button class="qbtn" data-act="yn">Check</button> '+
      (d4?(d4.ok?'<span class="fb ok">✔ Correct</span>':'<span class="fb bad">✖ Not quite — the design '+(pass?'passes':'does not pass')+' all checks.</span>'):'')+'</div>';
  }
  var total=S.targets.length+1, ans=Object.keys(S.done).length;
  var key='';
  if(S.showKey){
    key='<div class="qkey"><h3>Answer key — worked solution</h3><p class="lead">Langkah perhitungan lengkap untuk data soal ini. Baris yang ditandai <b>Q1–Q3</b> adalah jawaban yang ditanyakan.</p>'+stepsHtml()+
      '<div class="card"><h3>Q4 — Checks</h3>'+chks.map(function(c){return '<div class="chk '+(c.ok?'ok':'bad')+'"><span class="b">'+(c.ok?'✔':'✖')+'</span><div><b>'+esc(c.label)+'</b><div class="t">'+c.msg+'</div></div></div>';}).join('')+'<p><b>Answer: '+(pass?'Yes':'No')+'</b> — '+(pass?'all checks pass.':'at least one check fails.')+'</p></div></div>';
  }
  el.innerHTML='<h2>Quiz</h2><div class="card quiz"><p style="margin-top:0">Hitung dengan data berikut (berbeda dari contoh di atas). Jawaban dianggap benar bila selisih ≤ 2%.</p><div class="givens">'+givens+'</div>'+qs+q4+
    '<div class="qbar"><button class="qbtn primary" data-act="key">'+(S.showKey?'Hide answer key':'Show answer key')+'</button> <button class="qbtn" data-act="new">New problem</button> <span class="score">Score: <b>'+S.score+'</b> / '+total+' <span style="color:var(--muted)">('+ans+' answered)</span></span></div></div>'+key;
}
function parse(s){var x=parseFloat(String(s).replace(/\s/g,'').replace(',','.'));return isNaN(x)?null:x;}
function onClick(e){
  var b=e.target.closest('[data-act]'); if(!b||!S) return;
  var act=b.getAttribute('data-act');
  if(act==='new'){newProblem();render();return;}
  if(act==='key'){S.showKey=!S.showKey;S.targets.forEach(function(R,i){var inp=document.getElementById('qa'+i);if(inp)S.ans[i]=inp.value;});render();return;}
  if(act==='check'){
    var i=+b.getAttribute('data-i'), inp=document.getElementById('qa'+i), a=parse(inp.value), R=S.targets[i];
    S.ans[i]=inp.value;
    if(a===null){return;}
    var ok=Math.abs(a-R.val)<=Math.max(0.02*Math.abs(R.val),1e-9);
    if(!S.done[i]){S.done[i]={ok:ok};if(ok)S.score++;}else if(S.done[i].ok!==ok){S.score+=ok?1:-1;S.done[i]={ok:ok};}
    S.targets.forEach(function(Rr,k){var q=document.getElementById('qa'+k);if(q)S.ans[k]=q.value;});
    render();return;
  }
  if(act==='yn'){
    var r=document.querySelector('#quiz input[name=qyn]:checked'); if(!r) return;
    S.yn=r.value; var pass=checksOf().every(function(c){return c.ok;}), ok=(r.value==='1')===pass;
    if(!S.done.yn){S.done.yn={ok:ok};if(ok)S.score++;}else if(S.done.yn.ok!==ok){S.score+=ok?1:-1;S.done.yn={ok:ok};}
    S.targets.forEach(function(Rr,k){var q=document.getElementById('qa'+k);if(q)S.ans[k]=q.value;});
    render();
  }
}
document.addEventListener('click',onClick);
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target&&e.target.id&&/^qa\d+$/.test(e.target.id)){var b=document.querySelector('#quiz [data-act=check][data-i="'+e.target.getAttribute('data-i')+'"]');if(b)b.click();}});
window.Quiz={init:function(m){S={m:m};newProblem();render();},_state:function(){return S;}};
})();
