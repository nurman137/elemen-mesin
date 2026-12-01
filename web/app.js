/* Mesin render: membaca MODULES (modules.js) -> UI belajar bertahap */
(function(){
'use strict';

// ---------- utilitas ----------
function fmt(x){
  if(typeof x!=='number'||!isFinite(x)) return '–';
  if(x===0) return '0';
  var a=Math.abs(x), s;
  if(a>=1000) s=String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
  else s=String(Number(x.toPrecision(4)));
  return s.replace('.',',');
}
window.fmt=fmt;
function $(sel,el){return (el||document).querySelector(sel);}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}

var CATS=['Basic calculation','Joints','Power transmission','Support & spring'];
var mods=window.MODULES||[];
var current=null, vals={}, activeStep=0, observer=null;

// ---------- navigasi ----------
var ALIAS={poros:['shaft'],baut:['bolt'],pasak:['key'],gigi:['gear','teeth'],bantalan:['bearing'],pegas:['spring'],sabuk:['belt'],rantai:['chain'],las:['weld'],balok:['beam'],cacing:['worm'],kerucut:['bevel','conical'],miring:['helical'],planetari:['planetary'],rem:['brake'],kopling:['coupling','clutch'],ulir:['thread','screw'],paku:['rivet'],keling:['rivet'],engkol:['crank'],gila:['flywheel'],getaran:['vibration'],bejana:['vessel'],tangki:['tank'],pelumasan:['lubrication'],tekan:['compression','press'],tarik:['extension','tension'],torsi:['torque','torsion'],cakram:['disc'],tekuk:['buckling'],kelelahan:['fatigue'],tegangan:['stress'],geser:['shear'],lentur:['bending'],puntir:['torsion','twist'],roda:['wheel','gear'],lurus:['spur'],cam:['cam'],pena:['pin'],sambungan:['joint'],kecepatan:['speed'],getar:['vibration'],umur:['life'],gesek:['friction'],panas:['heat'],daya:['power'],momen:['moment']};
function norm(s){return String(s).toLowerCase().replace(/<[^>]+>/g,' ').replace(/[^a-z0-9α-ωδσθτλμηφ ]+/g,' ').replace(/\s+/g,' ').trim();}
function haystack(x){
  var t=[x.title,x.summary,x.cat,x.id.replace(/-/g,' ')];
  x.inputs.forEach(function(i){t.push(i.label);});
  x.steps.forEach(function(s){t.push(s.title);});
  return norm(t.join(' '));
}
function buildNav(){
  var nav=$('#nav'), html='<div class="navsearch"><input id="navq" type="search" placeholder="Search topics…  ( / )" aria-label="Search topics" autocomplete="off"><div id="navcount" class="navcount"></div></div><div id="navlist"><a href="#" data-id="">Beranda</a>';
  CATS.forEach(function(c){
    var m=mods.filter(function(x){return x.cat===c;});
    if(!m.length) return;
    html+='<h4 data-cat="'+esc(c)+'">'+esc(c)+'</h4>';
    m.forEach(function(x){html+='<a href="#'+x.id+'" data-id="'+x.id+'" data-cat="'+esc(c)+'" data-h="'+esc(haystack(x))+'">'+esc(x.title)+'</a>';});
  });
  html+='</div><div id="navnone" class="navnone" hidden>No topics match. Try another word, e.g. <i>gear</i>, <i>spring</i>, <i>bolt</i>, <i>fatigue</i>.</div>';
  nav.innerHTML=html;
  var q=$('#navq');
  q.addEventListener('input',filterNav);
  q.addEventListener('keydown',function(e){
    if(e.key==='Enter'){var first=document.querySelector('#navlist a[data-h]:not([hidden])'); if(first){location.hash=first.getAttribute('href').slice(1);q.blur();document.body.classList.remove('navopen');}}
    else if(e.key==='Escape'){q.value='';filterNav();q.blur();}
  });
  document.addEventListener('keydown',function(e){
    if(e.key==='/'&&!/^(INPUT|TEXTAREA|SELECT)$/.test((e.target&&e.target.tagName)||'')){e.preventDefault();document.body.classList.add('navopen');q.focus();q.select();}
  });
  filterNav();
}
function filterNav(){
  var q=norm($('#navq').value), terms=q?q.split(' '):[], shown=0, cats={};
  document.querySelectorAll('#navlist a[data-h]').forEach(function(a){
    var h=a.getAttribute('data-h');
    var ok=terms.every(function(t){
      if(h.indexOf(t)>=0) return true;
      var al=ALIAS[t]; return !!al&&al.some(function(e){return h.indexOf(e)>=0;});
    });
    a.hidden=!ok; if(ok){shown++;cats[a.getAttribute('data-cat')]=1;}
  });
  document.querySelectorAll('#navlist h4').forEach(function(h){h.hidden=!cats[h.getAttribute('data-cat')];});
  var home=document.querySelector('#navlist a[data-id=""]'); if(home) home.hidden=!!terms.length;
  $('#navnone').hidden=!(terms.length&&!shown);
  $('#navcount').textContent=terms.length?(shown+' of '+mods.length+' topics'):(mods.length+' topics');
}
function markNav(id){
  document.querySelectorAll('#nav a').forEach(function(a){a.classList.toggle('on',a.dataset.id===id);});
}

// ---------- beranda ----------
function renderHome(){
  current=null; markNav('');
  var tiles=mods.map(function(m){
    return '<a class="tile" href="#'+m.id+'"><div class="card"><span class="pill">'+esc(m.cat)+'</span><h3 style="margin:.4em 0 .2em">'+esc(m.title)+'</h3><div style="color:var(--muted);font-size:.9rem">'+esc(m.summary)+'</div></div></a>';
  }).join('');
  $('#main').innerHTML=
   '<div class="home"><h1>Learn Machine Elements</h1>'+
   '<p class="lead">Pelajari perhitungan machine elements <b>selangkah demi selangkah</b>. Setiap materi punya input yang bisa Anda ubah, tahapan hitung lengkap dengan substitusi angka, dan ilustrasi yang menyorot bagian machine yang sedang dibahas.</p>'+
   '<div class="card concept"><b>Cara belajar:</b><ol style="margin:.4em 0 0;padding-left:1.2em"><li>Pilih materi di menu kiri.</li><li>Baca ide dasarnya, lalu ubah input dan perhatikan hasilnya.</li><li>Gulir langkah demi langkah &mdash; ilustrasi di samping menyorot bagian yang sesuai.</li><li>Tutup dengan membaca <i>kesimpulan &amp; check</i> di akhir.</li></ol></div>'+
   '<h2>Materi</h2><div class="grid">'+tiles+'</div>'+
   '<p class="foot">Value material dan factor adalah angka typical untuk belajar. Untuk design nyata selalu rujuk standard dan catalog manufacturer.</p></div>';
  window.scrollTo(0,0);
}

// ---------- modul ----------
function defaults(m){var v={};m.inputs.forEach(function(i){v[i.id]=i.value;});return v;}
function renderModule(m){
  current=m; markNav(m.id); vals=defaults(m); activeStep=0;
  var inp=m.inputs.map(function(i){
    var fld;
    if(i.options){
      fld='<select data-k="'+i.id+'">'+i.options.map(function(o){return '<option value="'+o.value+'"'+(String(o.value)===String(i.value)?' selected':'')+'>'+esc(String(o.label).replace(/<[^>]+>/g,''))+'</option>';}).join('')+'</select>';
    } else {
      fld='<input type="number" inputmode="decimal" data-k="'+i.id+'" value="'+i.value+'"'+(i.min!=null?' min="'+i.min+'"':'')+(i.step?' step="'+i.step+'"':' step="any"')+'>';
    }
    return '<div><label>'+i.label+'<div class="field">'+fld+'<span class="unit">'+(i.unit||'')+'</span></div></label>'+(i.hint?'<small>'+i.hint+'</small>':'')+'</div>';
  }).join('');
  $('#main').innerHTML=
   '<h1>'+esc(m.title)+'</h1><p class="lead">'+esc(m.summary)+'</p>'+
   '<div class="card concept"><b>Basic concept</b>'+m.concept+'</div>'+
   '<h2>Input data</h2><div class="card"><div class="inputs" id="inputs">'+inp+'</div></div>'+
   '<h2>Calculation steps</h2>'+
   '<div class="work"><div id="steps"></div><aside class="fig"><div class="card"><div id="svgbox"></div><div class="cap" id="cap"></div></div></aside></div>'+
   '<div id="verdict"></div><div id="quiz"></div><p class="foot">'+(m.note||'')+'</p>';
  $('#inputs').addEventListener('input',function(e){
    var k=e.target.dataset.k; if(!k) return;
    var x=parseFloat(e.target.value);
    vals[k]=isNaN(x)?0:x; update();
  });
  update(true);
  if(window.Quiz) window.Quiz.init(m);
  window.scrollTo(0,0);
}

function compute(m,v){
  var r={}, steps=[];
  m.steps.forEach(function(st){
    var rows=st.rows.map(function(row){
      var val; try{val=row.calc(v,r);}catch(e){val=NaN;}
      r[row.key]=val;
      return {row:row,val:val};
    });
    steps.push({st:st,rows:rows});
  });
  return {r:r,steps:steps};
}

function update(first){
  var m=current, res=compute(m,vals), r=res.r;
  // langkah
  var html=res.steps.map(function(S,idx){
    var st=S.st;
    var eqs=S.rows.map(function(R){
      var row=R.row, sub=''; try{sub=row.sub?row.sub(vals,r):'';}catch(e){}
      return '<div class="eq"><div class="name">'+row.name+'</div><div class="f">'+row.formula+'</div>'+
        (sub?'<div class="s">= '+sub+'</div>':'')+
        '<div class="res">'+row.disp+' = <b>'+fmt(R.val)+'</b> '+((row.unit&&row.unit!=='–')?row.unit:'')+'</div></div>';
    }).join('');
    return '<section class="card step'+(idx===activeStep?' active':'')+'" data-i="'+idx+'"><h3><span class="num">'+(idx+1)+'</span>'+st.title+'</h3>'+
      '<p class="why">'+(typeof st.why==='function'?st.why(vals,r):st.why)+'</p>'+eqs+(st.tip?'<div class="tip">💡 '+st.tip+'</div>':'')+'</section>';
  }).join('');
  $('#steps').innerHTML=html;
  // kesimpulan
  var chk=m.checks.map(function(c){
    var ok; try{ok=c.ok(vals,r);}catch(e){ok=false;}
    var msg; try{msg=c.msg(vals,r,ok);}catch(e){msg='';}
    return '<div class="chk '+(ok?'ok':'bad')+'"><span class="b">'+(ok?'✔':'✖')+'</span><div><b>'+esc(c.label)+'</b><div class="t">'+msg+'</div></div></div>';
  }).join('');
  var all=m.checks.every(function(c){try{return c.ok(vals,r);}catch(e){return false;}});
  $('#verdict').innerHTML='<div class="card verdict"><h3>Kesimpulan &amp; check</h3><p>'+(m.conclude?m.conclude(vals,r,all):'')+'</p>'+chk+'</div>';
  drawFig();
  observe();
  window.__last={vals:vals,r:r};
}

function drawFig(){
  var m=current, res=compute(m,vals);
  var box=$('#svgbox'); box.innerHTML=m.svg(vals,res.r);
  setActive(activeStep,false);
}
function setActive(i,scroll){
  activeStep=i;
  var st=current.steps[i]; if(!st) return;
  var hl=st.hl||[];
  document.querySelectorAll('#svgbox .g').forEach(function(el){
    var g=(el.getAttribute('data-g')||'').split(' ');
    el.classList.toggle('on',g.some(function(x){return hl.indexOf(x)>=0;}));
  });
  document.querySelectorAll('.step').forEach(function(el){el.classList.toggle('active',+el.dataset.i===i);});
  var c=$('#cap'); if(c) c.innerHTML=st.cap||'';
}
function observe(){
  if(observer) observer.disconnect();
  observer=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ var i=+e.target.dataset.i; if(i!==activeStep) setActive(i,false);} });
  },{rootMargin:'-30% 0px -60% 0px',threshold:0});
  document.querySelectorAll('.step').forEach(function(el){
    observer.observe(el);
    el.onclick=function(){ setActive(+el.dataset.i,false); };
  });
}

// ---------- router ----------
function route(){
  var id=(location.hash||'#/').replace(/^#\/?/,'');
  var m=mods.filter(function(x){return x.id===id;})[0];
  if(m) renderModule(m); else renderHome();
  $('#nav').classList.remove('open');
}
window.addEventListener('hashchange',route);
buildNav();
$('#menuBtn').addEventListener('click',function(){document.body.classList.toggle('navopen');});
document.addEventListener('click',function(e){ if(e.target.closest('#nav a')) document.body.classList.remove('navopen'); });
route();
})();
