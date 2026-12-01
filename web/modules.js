/* Data materi. Tiap modul: input, langkah (rumus + substitusi), ilustrasi SVG, pemeriksaan. */
(function(){
function f(x){return (window.fmt||String)(x);}
var PI=Math.PI;

// ---------- helper SVG ----------
function sv(inner){
  return '<svg viewBox="0 0 420 300" role="img" xmlns="http://www.w3.org/2000/svg"><defs>'+
  '<pattern id="hatchp" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="var(--hatch)" stroke-width="2"/></pattern>'+
  '<marker id="al" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--load)"/></marker>'+
  '<marker id="ad" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--dim)"/></marker>'+
  '</defs>'+inner+'</svg>';
}
function T(x,y,s,cls,anchor){s=String(s).replace(/<sub>(.*?)<\/sub>/g,'<tspan baseline-shift="sub" font-size="9">$1</tspan>').replace(/<sup>(.*?)<\/sup>/g,'<tspan baseline-shift="super" font-size="9">$1</tspan>');return '<text x="'+x+'" y="'+y+'" class="'+(cls||'')+'" text-anchor="'+(anchor||'start')+'">'+s+'</text>';}
function _head(x2,y2,ux,uy,len,w,cls){var bx=x2-ux*len,by=y2-uy*len;return '<polygon class="'+cls+'f" points="'+x2+','+y2+' '+(bx-uy*w)+','+(by+ux*w)+' '+(bx+uy*w)+','+(by-ux*w)+'"/>';}
function AL(x1,y1,x2,y2){var dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,h=Math.min(11,L*0.5);
  return '<line class="load glow" x1="'+x1+'" y1="'+y1+'" x2="'+(x2-ux*h*0.8)+'" y2="'+(y2-uy*h*0.8)+'"/>'+_head(x2,y2,ux,uy,h,h*0.36,'load');}
function AD(x1,y1,x2,y2){var dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,h=L<24?0:8,nx=-uy*4.5,ny=ux*4.5;
  var s='<line class="dim glow" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"/>';
  s+='<line class="dim" x1="'+(x1-nx)+'" y1="'+(y1-ny)+'" x2="'+(x1+nx)+'" y2="'+(y1+ny)+'"/><line class="dim" x1="'+(x2-nx)+'" y1="'+(y2-ny)+'" x2="'+(x2+nx)+'" y2="'+(y2+ny)+'"/>';
  if(h){s+=_head(x1,y1,-ux,-uy,h,h*0.36,'dim')+_head(x2,y2,ux,uy,h,h*0.36,'dim');}
  return s;}
// roda gigi bergigi trapesium
function GEARP(cx,cy,r,z,cls){var zv=Math.max(8,Math.min(z,Math.round(r/2.4))), h=clamp(r*0.11,2.5,6), p=2*PI/zv, pts=[];
  for(var k=0;k<zv;k++){var a=k*p; [[-0.34,-h],[-0.16,h],[0.16,h],[0.34,-h]].forEach(function(q){var rr=r+q[1],aa=a+q[0]*p*0.95;pts.push((cx+rr*Math.cos(aa)).toFixed(1)+','+(cy+rr*Math.sin(aa)).toFixed(1));});}
  return '<polygon class="'+(cls||'fl')+'" points="'+pts.join(' ')+'" stroke-linejoin="round"/>';}
// pegas ulir tampak samping (gulungan depan berbentuk S)
function COIL(cx,top,bot,R,n,wire,cls){var s='',p=(bot-top)/n;
  for(var k=0;k<n;k++){var y=top+k*p;
    s+='<path d="M'+(cx-R)+' '+(y+p*0.85)+' C'+(cx-R*0.45)+' '+(y+p*1.15)+' '+(cx+R*0.45)+' '+(y-p*0.15)+' '+(cx+R)+' '+(y+p*0.15)+'" fill="none" stroke="'+(cls||'var(--ink)')+'" stroke-width="'+wire+'" stroke-linecap="round"/>';}
  return s;}
function G(g,inner){return '<g class="g" data-g="'+g+'">'+inner+'</g>';}
function clamp(x,a,b){return Math.max(a,Math.min(b,x));}
var STD=[6,8,10,12,14,15,16,18,19,20,22,24,25,28,30,32,35,38,40,42,45,48,50,55,60,65,70,75,80,85,90,95,100,110,120,130,140,150];
function stdD(d){for(var i=0;i<STD.length;i++) if(STD[i]>=d) return STD[i]; return Math.ceil(d/10)*10;}
function row(key,disp,name,formula,sub,calc,unit){return {key:key,disp:disp,name:name,formula:formula,sub:sub,calc:calc,unit:unit};}
function chk(label,ok,msg){return {label:label,ok:ok,msg:msg};}

var MODULES=[];

// =====================================================================
// 1. POROS
// =====================================================================
MODULES.push({
 id:'shaft', cat:'Basic calculation', title:'Transmission shaft',
 summary:'Menentukan shaft minimum diameter dari power, speed, dan bending moment dengan maximum shear theory (Tresca).',
 concept:'<p>Shaft meneruskan <b>power</b> sambil berputar. Power itu muncul sebagai <b>torque</b> (torsion), sedangkan load gear/pulley membuatnya <b>melentur</b>. Kita gabungkan keduanya menjadi satu <b>equivalent moment</b>, lalu mencari diameter terkecil yang masih menjaga shear stress di bawah limit material.</p><p>Semakin large stress, semakin large diameter yang diperlukan — dan diameter berpengaruh <i>pangkat tiga</i>, sehingga sedikit tambahan diameter menurunkan stress sangat banyak.</p>',
 inputs:[
  {id:'P',label:'Power P',unit:'kW',value:7.5,min:0,hint:'Power yang diteruskan shaft'},
  {id:'n',label:'Speed n',unit:'rpm',value:1450,min:1},
  {id:'M',label:'Maximum bending moment M',unit:'N·m',value:60,min:0,hint:'Dari moment diagram bending'},
  {id:'Kt',label:'Shock factor Kt',unit:'–',value:1.5,min:1,hint:'1,0 smooth · 1,5–2,0 shock ringan · 2–3 shock heavy'},
  {id:'Sy',label:'Yield stress material Sy',unit:'MPa',value:350,min:1,hint:'Mis. S45C ≈ 350'},
  {id:'SF',label:'Safety factor SF',unit:'–',value:2.5,min:1}
 ],
 steps:[
  {title:'Hitung torque dari power',hl:['torque'],cap:'Torque <b>T</b> bekerja memuntir shaft dari end drive ke end load.',
   why:'Power adalah torque dikali angular velocity. Dari power dan speed, kita ambil torsinya.',
   tip:'Constant 9549 berasal dari 60·1000/(2π). Pakai P dalam kW dan n dalam rpm agar T output dalam N·m.',
   rows:[row('T','T','Torque','T = 9549 · P / n',function(v){return '9549 × '+f(v.P)+' / '+f(v.n);},function(v){return 9549*v.P/v.n;},'N·m')]},
  {title:'Gabungkan bending dan torsion',hl:['moment','torque'],cap:'Load gear melentur shaft (<b>M</b>) sementara torque memuntirnya (<b>T</b>).',
   why:'Shaft mengalami bending dan torsion bersamaan. Maximum shear theory menggabungkannya menjadi equivalent moment <b>M<sub>e</sub></b>. Torque dikali shock factor K<sub>t</sub> karena load nyata jarang mulus.',
   rows:[row('Me','M<sub>e</sub>','Equivalent moment','M<sub>e</sub> = √( M² + (K<sub>t</sub>·T)² )',function(v,r){return '√( '+f(v.M)+'² + ('+f(v.Kt)+' × '+f(r.T)+')² )';},function(v,r){return Math.sqrt(v.M*v.M+Math.pow(v.Kt*r.T,2));},'N·m')]},
  {title:'Tentukan allowable shear stress',hl:['cross-section'],cap:'Shear stress terbesar muncul di <b>surface outer</b> cross-section shaft.',
   why:'Material mulai yield pada shear stress sebesar half yield stress tension (theory Tresca). Kita bagi dengan safety factor agar ada cadangan.',
   rows:[row('ta','τ<sub>allow</sub>','Allowable shear stress','τ<sub>allow</sub> = S<sub>y</sub> / (2 · SF)',function(v){return f(v.Sy)+' / (2 × '+f(v.SF)+')';},function(v){return v.Sy/(2*v.SF);},'MPa')]},
  {title:'Hitung shaft minimum diameter',hl:['diameter','cross-section'],cap:'Diameter <b>d</b> adalah size paling small yang masih aman.',
   why:'Untuk shaft solid, τ = 16·M<sub>e</sub> / (π·d³). Kita susun ulang untuk mencari d. Moment dikalikan 1000 agar satuannya N·mm (konsisten dengan MPa = N/mm²).',
   rows:[row('d','d<sub>min</sub>','Minimum diameter','d<sub>min</sub> = ( 16 · M<sub>e</sub> · 1000 / (π · τ<sub>allow</sub>) )<sup>1/3</sup>',function(v,r){return '( 16 × '+f(r.Me)+' × 1000 / (π × '+f(r.ta)+') )<sup>1/3</sup>';},function(v,r){return Math.cbrt(16*r.Me*1000/(PI*r.ta));},'mm')]},
  {title:'Pilih standard diameter & periksa',hl:['diameter','cross-section'],cap:'Diameter dibulatkan ke standard size yang tersedia di pasaran.',
   why:'Diameter dibulatkan <b>ke atas</b> ke standard size. Lalu kita hitung ulang stress dan safety factor sebenarnya.',
   rows:[
    row('ds','d<sub>std</sub>','Standard diameter terdekat (≥ d<sub>min</sub>)','d<sub>std</sub> = standard size ≥ d<sub>min</sub>',function(v,r){return 'standard size ≥ '+f(r.d);},function(v,r){return stdD(r.d);},'mm'),
    row('tak','τ<sub>act</sub>','Actual shear stress','τ<sub>act</sub> = 16 · M<sub>e</sub> · 1000 / (π · d<sub>std</sub>³)',function(v,r){return '16 × '+f(r.Me)+' × 1000 / (π × '+f(r.ds)+'³)';},function(v,r){return 16*r.Me*1000/(PI*Math.pow(r.ds,3));},'MPa'),
    row('SFa','SF<sub>act</sub>','Actual safety factor','SF<sub>act</sub> = S<sub>y</sub> / (2 · τ<sub>act</sub>)',function(v,r){return f(v.Sy)+' / (2 × '+f(r.tak)+')';},function(v,r){return v.Sy/(2*r.tak);},'–')]}
 ],
 checks:[
  chk('Diameter cukup',function(v,r){return r.ds>=r.d;},function(v,r){return 'Diameter installed '+f(r.ds)+' mm ≥ minimum '+f(r.d)+' mm.';}),
  chk('Safety factor terpenuhi',function(v,r){return r.SFa>=v.SF;},function(v,r){return 'SF actual '+f(r.SFa)+' dibanding target '+f(v.SF)+'.';})
 ],
 conclude:function(v,r,ok){return 'Shaft memerlukan minimum diameter <b>'+f(r.d)+' mm</b>, dipakai standard size <b>'+f(r.ds)+' mm</b>. '+(ok?'Calculation memenuhi criteria.':'Ada criteria yang belum terpenuhi — perbesar diameter atau material lebih kuat.');},
 note:'Belum memperhitungkan kelelahan (fatigue), concentration stress groove key, deflection, dan critical speed.',
 svg:function(v,r){
  return sv(
   '<rect class="fl" x="50" y="140" width="320" height="20"/>'+
   '<path class="fl" d="M90 160 L78 182 L102 182 Z"/><path class="fl" d="M330 160 L318 182 L342 182 Z"/>'+
   '<rect class="fl" x="198" y="112" width="24" height="76" rx="3"/>'+
   G('moment',AL(210,60,210,108)+T(218,76,'F load gear','tl')+'<polygon class="load glow" points="90,252 210,206 330,252" fill="var(--fill)"/>'+T(210,270,'moment diagram M = '+f(v.M)+' N·m','tl','middle'))+
   G('torque','<path class="load glow" d="M372 128 A14 22 0 1 1 372 172" marker-end="url(#al)"/>'+T(410,112,'T = '+f(r.T)+' N·m','tl','end'))+
   G('cross-section','<circle class="hatch glow" cx="70" cy="62" r="30"/>'+T(70,108,'cross-section','td','middle'))+
   G('diameter',AD(40,62,100,62)+T(70,22,'d = '+(r.ds?f(r.ds):'?')+' mm','td','middle')+AD(300,140,300,160)+T(306,154,'d','td'))
  );}
});

// =====================================================================
// 2. BAUT
// =====================================================================
MODULES.push({
 id:'bolt', cat:'Joints', title:'Fastening bolt',
 summary:'Memeriksa tensile stress pada bolt dan menghitung torque tightening yang tepat.',
 concept:'<p>Bolt menahan tensile load lewat cross-sectional area yang <b>small</b> di bagian threaded, bukan lewat diameter nominalnya. Area ini disebut <b>tensile stress area A<sub>s</sub></b>. Selain menahan load, bolt juga diberi <b>initial force (preload)</b> saat dikencangkan sehingga plate terjepit rapat.</p>',
 inputs:[
  {id:'F',label:'Tensile load per bolt F',unit:'N',value:8000,min:0},
  {id:'d',label:'Nominal diameter d',unit:'mm',value:12,min:1,hint:'M12 → 12 mm'},
  {id:'p',label:'Pitch thread p',unit:'mm',value:1.75,min:.1,hint:'M8:1,25 · M10:1,5 · M12:1,75 · M16:2'},
  {id:'Sy',label:'Grade bolt (Sy)',unit:'',value:640,options:[{label:'4.8 (Sy 320 MPa)',value:320},{label:'8.8 (Sy 640 MPa)',value:640},{label:'10.9 (Sy 940 MPa)',value:940},{label:'12.9 (Sy 1100 MPa)',value:1100}]},
  {id:'fi',label:'Preload (fraction Sy·As)',unit:'–',value:0.75,min:.1,hint:'0,75 dapat dibongkar · 0,9 permanen'},
  {id:'K',label:'Torque coefficient K',unit:'–',value:0.2,min:.05,hint:'0,2 kering · 0,15 oiled'}
 ],
 steps:[
  {title:'Hitung tensile stress area',hl:['area'],cap:'Area <b>A<sub>s</sub></b> adalah cross-section threaded yang menahan tension.',
   why:'Bagian threaded lebih small dari nominal bar. Formula empiris ini memakai diameter effective thread.',
   rows:[row('As','A<sub>s</sub>','Tensile stress area','A<sub>s</sub> = π/4 · ( d − 0,9382·p )²',function(v){return 'π/4 × ( '+f(v.d)+' − 0,9382 × '+f(v.p)+' )²';},function(v){return PI/4*Math.pow(v.d-0.9382*v.p,2);},'mm²')]},
  {title:'Hitung tensile stress pada bolt',hl:['load','area'],cap:'Load <b>F</b> menarik bolt sepanjang sumbunya.',
   why:'Stress adalah force dibagi cross-sectional area yang menahannya.',
   rows:[row('s','σ','Tensile stress','σ = F / A<sub>s</sub>',function(v,r){return f(v.F)+' / '+f(r.As);},function(v,r){return v.F/r.As;},'MPa')]},
  {title:'Periksa safety factor',hl:['area'],cap:'Bandingkan <b>σ</b> dengan yield strength material bolt.',
   why:'Bandingkan stress dengan yield stress grade bolt. Semakin large angkanya, semakin aman.',
   rows:[row('SF','SF','Safety factor terhadap yield','SF = S<sub>y</sub> / σ',function(v,r){return f(v.Sy)+' / '+f(r.s);},function(v,r){return v.Sy/r.s;},'–')]},
  {title:'Tentukan preload & torque tightening',hl:['torque','load'],cap:'Nut dikencangkan dengan <b>torque T</b> sehingga bolt tertarik oleh initial force <b>F<sub>i</sub></b>.',
   why:'Bolt harus dikencangkan sampai mencapai preload tertentu agar joint tidak longgar. Preload dibatasi sebagian dari yield strength, lalu dikonversi ke torque kunci dengan coefficient K.',
   tip:'Coefficient K sangat dipengaruhi lubrication. Thread oiled butuh torque lebih small untuk preload yang sama.',
   rows:[
    row('Fi','F<sub>i</sub>','Preload','F<sub>i</sub> = fi · A<sub>s</sub> · S<sub>y</sub>',function(v,r){return f(v.fi)+' × '+f(r.As)+' × '+f(v.Sy);},function(v,r){return v.fi*r.As*v.Sy;},'N'),
    row('Tq','T','Torque tightening','T = K · F<sub>i</sub> · d / 1000',function(v,r){return f(v.K)+' × '+f(r.Fi)+' × '+f(v.d)+' / 1000';},function(v,r){return v.K*r.Fi*v.d/1000;},'N·m')]}
 ],
 checks:[
  chk('Safety factor ≥ 2',function(v,r){return r.SF>=2;},function(v,r){return 'SF = '+f(r.SF)+'.';}),
  chk('Preload di atas working load',function(v,r){return r.Fi>v.F;},function(v,r){return 'F<sub>i</sub> = '+f(r.Fi)+' N dibanding load '+f(v.F)+' N.';})
 ],
 conclude:function(v,r,ok){return 'Tensile stress bolt <b>'+f(r.s)+' MPa</b> (SF '+f(r.SF)+'). Kencangkan dengan torque sekitar <b>'+f(r.Tq)+' N·m</b>. '+(ok?'Joint memenuhi.':'Periksa kembali grade bolt atau size.');},
 note:'Tidak memperhitungkan dynamic load, shear, dan pengendoran. Lihat Excel “BautDinamis” untuk load berulang.',
 svg:function(v,r){
  var w=clamp(v.d*2,14,36);
  return sv(
   '<rect class="fl" x="95" y="132" width="230" height="28"/><rect class="fl" x="95" y="160" width="230" height="28"/>'+
   '<rect class="fl" x="'+(210-w/2)+'" y="132" width="'+w+'" height="82"/>'+
   '<polygon class="fl" points="'+(210-w)+',110 '+(210+w)+',110 '+(210+w*1.2)+',132 '+(210-w*1.2)+',132"/>'+
   '<polygon class="fl" points="'+(210-w)+',188 '+(210+w)+',188 '+(210+w)+',210 '+(210-w)+',210"/>'+
   (function(){var s='';for(var y=190;y<=214;y+=6)s+='<line class="ln" x1="'+(210-w/2)+'" y1="'+y+'" x2="'+(210+w/2)+'" y2="'+(y+4)+'"/>';return s;})()+
   G('load',AL(210,50,210,106)+AL(210,262,210,214)+T(220,70,'F','tl')+T(220,258,'F','tl'))+
   G('torque','<path class="load glow" d="M150 222 A38 14 0 0 0 270 222" marker-end="url(#al)"/>'+T(210,246,'T = '+(r.Tq?f(r.Tq):'?')+' N·m','tl','middle'))+
   G('area','<circle class="hatch glow" cx="360" cy="90" r="24"/>'+T(360,132,'A<sub>s</sub> = '+f(r.As)+' mm²','td','middle'))+
   '<line class="dim" x1="'+(210-w/2)+'" y1="224" x2="'+(210+w/2)+'" y2="224"/>'+T(210,278,'d = '+f(v.d)+' mm','td','middle')
  );}
});

// =====================================================================
// 3. PASAK
// =====================================================================
MODULES.push({
 id:'key', cat:'Joints', title:'Key',
 summary:'Menghitung shear stress dan bearing pada key serta minimum length yang dibutuhkan.',
 concept:'<p>Key menghubungkan shaft dengan gear/pulley agar berputar bersama. Torque diubah menjadi <b>peripheral force</b> pada surface shaft, dan force ini ditahan key dengan dua cara: <b>shear</b> (key terpotong sepanjang plane antara shaft dan hub) dan <b>bearing</b> (side key tertekan wall groove).</p>',
 inputs:[
  {id:'T',label:'Torque T',unit:'N·m',value:50,min:0},
  {id:'d',label:'Shaft diameter d',unit:'mm',value:30,min:1},
  {id:'b',label:'Key width b',unit:'mm',value:8,min:1},
  {id:'h',label:'Height key h',unit:'mm',value:7,min:1},
  {id:'L',label:'Key length L',unit:'mm',value:35,min:1},
  {id:'Sy',label:'Yield stress key Sy',unit:'MPa',value:350,min:1},
  {id:'SF',label:'Safety factor',unit:'–',value:2,min:1}
 ],
 steps:[
  {title:'Force yang bekerja pada key',hl:['force','torque'],cap:'Torque <b>T</b> diubah menjadi peripheral force <b>F</b> pada surface shaft.',
   why:'Torque dibagi radius-radius shaft (d/2) memberi force yang harus ditahan key.',
   rows:[row('F','F','Force on key','F = 2 · T · 1000 / d',function(v){return '2 × '+f(v.T)+' × 1000 / '+f(v.d);},function(v){return 2*v.T*1000/v.d;},'N')]},
  {title:'Shear stress pada key',hl:['shear'],cap:'Shear plane berukuran <b>b × L</b>.',
   why:'Key bisa terpotong sepanjang plane antara shaft dan hub. Area shear plane = width × length.',
   rows:[row('ts','τ','Shear stress','τ = F / (b · L)',function(v,r){return f(r.F)+' / ( '+f(v.b)+' × '+f(v.L)+' )';},function(v,r){return r.F/(v.b*v.L);},'MPa')]},
  {title:'Bearing stress',hl:['bearing'],cap:'Bearing plane berukuran <b>(h/2) × L</b>.',
   why:'Half height key input ke groove shaft; side itulah yang menahan pressure. Area bearing = (h/2) × length.',
   rows:[row('sb','σ<sub>b</sub>','Bearing stress','σ<sub>b</sub> = F / ( (h/2) · L )',function(v,r){return f(r.F)+' / ( ('+f(v.h)+'/2) × '+f(v.L)+' )';},function(v,r){return r.F/((v.h/2)*v.L);},'MPa')]},
  {title:'Allowable stress & minimum length',hl:['shear','bearing','length'],cap:'Length <b>L</b> menentukan area shear plane dan bearing.',
   why:'Allowable stress shear ≈ 0,577·S<sub>y</sub>/SF (theory von Mises) dan bearing ≈ S<sub>y</sub>/SF. Minimum length diambil dari criteria yang paling menentukan.',
   rows:[
    row('ta','τ<sub>allow</sub>','Allowable shear','τ<sub>allow</sub> = 0,577 · S<sub>y</sub> / SF',function(v){return '0,577 × '+f(v.Sy)+' / '+f(v.SF);},function(v){return 0.577*v.Sy/v.SF;},'MPa'),
    row('sa','σ<sub>b,allowable</sub>','Allowable bearing','σ<sub>b,allowable</sub> = S<sub>y</sub> / SF',function(v){return f(v.Sy)+' / '+f(v.SF);},function(v){return v.Sy/v.SF;},'MPa'),
    row('Lm','L<sub>min</sub>','Minimum key length','L<sub>min</sub> = max( F/(b·τ<sub>allow</sub>) ; F/((h/2)·σ<sub>b,allowable</sub>) )',function(v,r){return 'max( '+f(r.F/(v.b*r.ta))+' ; '+f(r.F/((v.h/2)*r.sa))+' )';},function(v,r){return Math.max(r.F/(v.b*r.ta),r.F/((v.h/2)*r.sa));},'mm')]}
 ],
 checks:[
  chk('Shear aman',function(v,r){return r.ts<=r.ta;},function(v,r){return 'τ = '+f(r.ts)+' ≤ '+f(r.ta)+' MPa.';}),
  chk('Bearing aman',function(v,r){return r.sb<=r.sa;},function(v,r){return 'σ<sub>b</sub> = '+f(r.sb)+' ≤ '+f(r.sa)+' MPa.';})
 ],
 conclude:function(v,r,ok){return 'Minimum key length <b>'+f(r.Lm)+' mm</b> (dipakai '+f(v.L)+' mm). '+(ok?'Key aman.':'Perpanjang key atau ganti material.');},
 note:'Pada praktiknya sering bearing pada groove hub dan fatigue juga dicek. Lihat Excel “Spline” untuk alternatif.',
 svg:function(v,r){
  var bw=clamp(v.b*3,18,42), kh=clamp(v.h*3,16,36);
  return sv(
   '<circle class="fl" cx="130" cy="150" r="95" /><circle class="fl" cx="130" cy="150" r="58"/>'+
   '<rect class="fl" x="'+(130-bw/2)+'" y="'+(92-kh/2)+'" width="'+bw+'" height="'+kh+'"/>'+
   G('torque','<path class="load glow" d="M52 210 A110 110 0 0 1 52 90" marker-end="url(#al)"/>'+T(30,150,'T','tl','middle'))+
   G('force',AL(130+bw/2+30,92,130+bw/2+2,92)+T(130+bw/2+34,96,'F','tl'))+
   G('shear','<line class="load glow" x1="'+(130-bw/2)+'" y1="92" x2="'+(130+bw/2)+'" y2="92" stroke-dasharray="4 3"/>'+T(130,60,'shear plane b × L','td','middle'))+
   G('bearing','<line class="load glow" x1="'+(130+bw/2)+'" y1="'+(92-kh/2)+'" x2="'+(130+bw/2)+'" y2="92" stroke-width="5"/>'+T(130,278,'bearing (h/2) × L','td','middle'))+
   '<rect class="fl" x="250" y="145" width="150" height="40"/>'+
   '<rect class="hatch" x="285" y="125" width="'+clamp(v.L*1.3,40,100)+'" height="22"/>'+
   G('length',AD(285,115,285+clamp(v.L*1.3,40,100),115)+T(285+clamp(v.L*1.3,40,100)/2,108,'L = '+f(v.L)+' mm','td','middle'))
  );}
});

// =====================================================================
// 4. RODA GIGI LURUS
// =====================================================================
MODULES.push({
 id:'spur-gear', cat:'Power transmission', title:'Spur gear',
 summary:'Menghitung geometry dan memeriksa strength bending teeth dengan method Lewis.',
 concept:'<p>Spur gear teeth bekerja seperti <b>beam cantilever</b>: tangential force menekan tooth tip, dan tooth root menahan bending. Method Lewis memodelkan teeth sebagai beam dengan form factor <b>Y</b>, lalu velocity factor <b>K<sub>v</sub></b> mengoreksi pengaruh dynamic load.</p>',
 inputs:[
  {id:'P',label:'Power P',unit:'kW',value:7.5,min:0},
  {id:'n1',label:'Speed pinion n₁',unit:'rpm',value:1450,min:1},
  {id:'z1',label:'Pinion teeth z₁',unit:'–',value:20,min:8},
  {id:'z2',label:'Large gear teeth z₂',unit:'–',value:60,min:8},
  {id:'m',label:'Module m',unit:'mm',value:5,min:.5},
  {id:'b',label:'Face width b',unit:'mm',value:50,min:1},
  {id:'sa',label:'Allowable bending stress',unit:'MPa',value:200,min:1,hint:'Steel ≈ 200–300 · cast iron ≈ 60–100'},
  {id:'Ka',label:'Application factor K<sub>a</sub>',unit:'–',value:1.25,min:1}
 ],
 steps:[
  {title:'Ratio dan speed large gear',hl:['geometry'],cap:'Large gear berputar lebih lambat sebesar ratio teeth.',
   why:'Transmission ratio adalah ratio number of teeth. Speed large gear = speed pinion dibagi ratio.',
   rows:[row('i','i','Transmission ratio','i = z₂ / z₁',function(v){return f(v.z2)+' / '+f(v.z1);},function(v){return v.z2/v.z1;},'–'),
         row('n2','n₂','Speed large gear','n₂ = n₁ / i',function(v,r){return f(v.n1)+' / '+f(r.i);},function(v,r){return v.n1/r.i;},'rpm')]},
  {title:'Pitch diameter & center distance',hl:['geometry'],cap:'Pitch circle saling bersinggung di point contact.',
   why:'Pitch diameter = module × number of teeth. Distance between shaft axes adalah mean kedua diameter.',
   rows:[row('d1','d₁','Diameter pinion','d₁ = m · z₁',function(v){return f(v.m)+' × '+f(v.z1);},function(v){return v.m*v.z1;},'mm'),
         row('d2','d₂','Diameter large gear','d₂ = m · z₂',function(v){return f(v.m)+' × '+f(v.z2);},function(v){return v.m*v.z2;},'mm'),
         row('a','a','Center distance','a = (d₁ + d₂) / 2',function(v,r){return '('+f(r.d1)+' + '+f(r.d2)+') / 2';},function(v,r){return (r.d1+r.d2)/2;},'mm')]},
  {title:'Peripheral speed & tangential force',hl:['speed','force'],cap:'Power diteruskan sebagai tangential force <b>F<sub>t</sub></b> pada point contact.',
   why:'Peripheral speed di pitch circle menentukan force yang diteruskan: F<sub>t</sub> = power / speed.',
   rows:[row('v','v','Peripheral speed','v = π · d₁ · n₁ / 60000',function(v,r){return 'π × '+f(r.d1)+' × '+f(v.n1)+' / 60000';},function(v,r){return PI*r.d1*v.n1/60000;},'m/s'),
         row('Ft','F<sub>t</sub>','Tangential force','F<sub>t</sub> = 1000 · P / v',function(v,r){return '1000 × '+f(v.P)+' / '+f(r.v);},function(v,r){return 1000*v.P/r.v;},'N')]},
  {title:'Velocity factor & tooth shape',hl:['teeth'],cap:'Teeth dianggap beam cantilever yang dibebani <b>F<sub>t</sub></b> di ujungnya.',
   why:'Semakin cepat speed, semakin large load shock (K<sub>v</sub> turun). Form factor Y bergantung number of teeth — teeth lebih banyak, bentuknya lebih kuat. Dihitung untuk kedua wheel karena pinion biasanya lebih weak.',
   rows:[row('Kv','K<sub>v</sub>','Velocity factor (Barth)','K<sub>v</sub> = 3,05 / (3,05 + v)',function(v,r){return '3,05 / (3,05 + '+f(r.v)+')';},function(v,r){return 3.05/(3.05+r.v);},'–'),
         row('Y1','Y₁','Form factor pinion (20°)','Y = 0,154 − 0,912 / z',function(v){return '0,154 − 0,912 / '+f(v.z1);},function(v){return 0.154-0.912/v.z1;},'–'),
         row('Y2','Y₂','Form factor large gear','Y = 0,154 − 0,912 / z',function(v){return '0,154 − 0,912 / '+f(v.z2);},function(v){return 0.154-0.912/v.z2;},'–')]},
  {title:'Bending stress & safety factor',hl:['teeth'],cap:'Stress terbesar muncul di <b>tooth root</b> pada side tension.',
   why:'Equation Lewis: σ = K<sub>a</sub>·F<sub>t</sub> / (K<sub>v</sub>·b·m·Y). Bandingkan dengan allowable stress material.',
   rows:[row('s1','σ₁','Bending stress pinion','σ₁ = K<sub>a</sub>·F<sub>t</sub> / (K<sub>v</sub>·b·m·Y₁)',function(v,r){return f(v.Ka)+' × '+f(r.Ft)+' / ('+f(r.Kv)+' × '+f(v.b)+' × '+f(v.m)+' × '+f(r.Y1)+')';},function(v,r){return v.Ka*r.Ft/(r.Kv*v.b*v.m*r.Y1);},'MPa'),
         row('s2','σ₂','Bending stress large gear','σ₂ = K<sub>a</sub>·F<sub>t</sub> / (K<sub>v</sub>·b·m·Y₂)',function(v,r){return f(v.Ka)+' × '+f(r.Ft)+' / ('+f(r.Kv)+' × '+f(v.b)+' × '+f(v.m)+' × '+f(r.Y2)+')';},function(v,r){return v.Ka*r.Ft/(r.Kv*v.b*v.m*r.Y2);},'MPa'),
         row('SF1','SF₁','Safety factor pinion','SF₁ = σ<sub>allow</sub> / σ₁',function(v,r){return f(v.sa)+' / '+f(r.s1);},function(v,r){return v.sa/r.s1;},'–'),
         row('SF2','SF₂','Safety factor large gear','SF₂ = σ<sub>allow</sub> / σ₂',function(v,r){return f(v.sa)+' / '+f(r.s2);},function(v,r){return v.sa/r.s2;},'–')]}
 ],
 checks:[
  chk('Pinion aman (SF ≥ 1)',function(v,r){return r.SF1>=1;},function(v,r){return 'SF pinion = '+f(r.SF1)+'.';}),
  chk('Large gear aman (SF ≥ 1)',function(v,r){return r.SF2>=1;},function(v,r){return 'SF large gear = '+f(r.SF2)+'.';}),
  chk('Tanpa undercut (z ≥ 17)',function(v){return v.z1>=17;},function(v){return 'z₁ = '+f(v.z1)+'.';})
 ],
 conclude:function(v,r,ok){return 'Center distance <b>'+f(r.a)+' mm</b>, tangential force <b>'+f(r.Ft)+' N</b>. SF terkecil = <b>'+f(Math.min(r.SF1,r.SF2))+'</b>. '+(ok?'Teeth memenuhi strength bending.':'Naikkan module atau face width.');},
 note:'Pitting (contact stress) belum diperiksa. Untuk design final ikuti ISO 6336 atau AGMA.',
 svg:function(v,r){
  var i=v.z2/v.z1, r1=44, r2=clamp(44*i,30,100);
  var cx1=(420-2*(r1+r2))/2+r1, cx2=cx1+r1+r2, cy=120;
  function teeth(cx,r,z){var c=2*PI*(r+3), dash=c/(2*Math.max(z,6));return '<circle cx="'+cx+'" cy="'+cy+'" r="'+(r+3)+'" fill="none" stroke="var(--ink)" stroke-width="6" stroke-dasharray="'+dash+' '+dash+'"/>';}
  return sv(
   '<circle class="fl" cx="'+cx1+'" cy="'+cy+'" r="'+r1+'"/><circle class="fl" cx="'+cx2+'" cy="'+cy+'" r="'+r2+'"/>'+
   teeth(cx1,r1,Math.min(v.z1,60))+teeth(cx2,r2,Math.min(v.z2,90))+
   '<circle class="ln" cx="'+cx1+'" cy="'+cy+'" r="6"/><circle class="ln" cx="'+cx2+'" cy="'+cy+'" r="6"/>'+
   G('geometry',AD(cx1-r1,cy+r1+22,cx1+r1,cy+r1+22)+T(cx1,cy+r1+38,'d₁ = '+f(r.d1)+' mm','td','middle')+AD(cx1,cy+r1+55,cx2,cy+r1+55)+T((cx1+cx2)/2,cy+r1+71,'a = '+f(r.a)+' mm','td','middle'))+
   G('speed',AL(cx1-20,cy-r1-14,cx1+30,cy-r1-14)+T(cx1+36,cy-r1-10,'v','tl'))+
   G('force',AL(cx1+r1,cy-34,cx1+r1,cy+8)+T(cx1+r1+8,cy-30,'F<sub>t</sub> = '+f(r.Ft)+' N','tl'))+
   G('teeth','<polygon class="fl glow" points="320,260 330,205 345,205 355,260"/><line class="load glow" x1="318" y1="205" x2="318" y2="205"/>'+AL(300,202,338,202)+T(300,194,'F<sub>t</sub>','tl')+'<line class="load glow" x1="320" y1="260" x2="355" y2="260" stroke-width="5"/>'+T(335,282,'critical section','td','middle'))
  );}
});

// =====================================================================
// 5. BANTALAN GELINDING
// =====================================================================
MODULES.push({
 id:'bearing', cat:'Support & spring', title:'Rolling bearing',
 summary:'Menghitung equivalent load dan life bearing (L10) lalu membandingkan dengan life yang diminta.',
 concept:'<p>Rolling bearing punya <b>capacity dynamic load C</b> dari catalog: load constant yang dapat ditahan sekelompok bearing selama <b>1 million revolutions</b> dengan 90% selamat. Load sebenarnya (radial + axial) disatukan menjadi <b>equivalent load P</b>, lalu life dihitung dengan ratio C/P dipangkatkan.</p>',
 inputs:[
  {id:'C',label:'Dynamic capacity C',unit:'N',value:25500,min:1,hint:'Dari catalog bearing'},
  {id:'Fr',label:'Radial load F<sub>r</sub>',unit:'N',value:3000,min:0},
  {id:'Fa',label:'Axial load F<sub>a</sub>',unit:'N',value:500,min:0},
  {id:'X',label:'Factor X',unit:'–',value:0.56,min:0,hint:'Dari catalog (F<sub>a</sub>/F<sub>r</sub> > e)'},
  {id:'Y',label:'Factor Y',unit:'–',value:1.6,min:0,hint:'Jika F<sub>a</sub>/F<sub>r</sub> ≤ e: X = 1, Y = 0'},
  {id:'n',label:'Speed n',unit:'rpm',value:1450,min:1},
  {id:'p',label:'Type bearing',unit:'',value:3,options:[{label:'Ball (p = 3)',value:3},{label:'Roller (p = 10/3)',value:10/3}]},
  {id:'Lreq',label:'Required life',unit:'hours',value:20000,min:1,hint:'Machine umum ≈ 20 000 hours'}
 ],
 steps:[
  {title:'Equivalent load',hl:['load'],cap:'Radial load <b>F<sub>r</sub></b> dan axial <b>F<sub>a</sub></b> digabung jadi satu equivalent load.',
   why:'Load combined radial dan axial disetarakan dengan satu radial load yang memberi life sama. Factor X dan Y diambil dari catalog.',
   rows:[row('P','P','Equivalent load','P = X·F<sub>r</sub> + Y·F<sub>a</sub>',function(v){return f(v.X)+' × '+f(v.Fr)+' + '+f(v.Y)+' × '+f(v.Fa);},function(v){return v.X*v.Fr+v.Y*v.Fa;},'N')]},
  {title:'Life dalam million revolutions',hl:['life','capacity'],cap:'Semakin large <b>C/P</b>, semakin length life bearing.',
   why:'Equation basic life L10: capacity dibagi load, dipangkatkan p (3 untuk ball, 10/3 untuk roller).',
   rows:[row('L10','L₁₀','Basic life','L₁₀ = ( C / P )<sup>p</sup>',function(v,r){return '( '+f(v.C)+' / '+f(r.P)+' )<sup>'+f(v.p)+'</sup>';},function(v,r){return Math.pow(v.C/r.P,v.p);},'million revolutions')]},
  {title:'Ubah ke hours operasi',hl:['life'],cap:'Speed <b>n</b> menentukan berapa hours satu million revolutions habis.',
   why:'Dibagi number of revolutions per hour (60·n) untuk mendapat life dalam hours.',
   rows:[row('Lh','L<sub>10h</sub>','Life dalam hours','L<sub>10h</sub> = L₁₀ · 10⁶ / (60 · n)',function(v,r){return f(r.L10)+' × 10⁶ / (60 × '+f(v.n)+')';},function(v,r){return r.L10*1e6/(60*v.n);},'hours')]},
  {title:'Bandingkan dengan required life',hl:['capacity'],cap:'Jika life kurang, pilih bearing dengan <b>C</b> lebih large.',
   why:'Cari dynamic minimum capacity yang dibutuhkan agar life memenuhi target.',
   rows:[row('Cn','C<sub>min</sub>','Minimum capacity','C<sub>min</sub> = P · ( 60·n·L<sub>req</sub> / 10⁶ )<sup>1/p</sup>',function(v,r){return f(r.P)+' × ( 60 × '+f(v.n)+' × '+f(v.Lreq)+' / 10⁶ )<sup>1/'+f(v.p)+'</sup>';},function(v,r){return r.P*Math.pow(60*v.n*v.Lreq/1e6,1/v.p);},'N')]}
 ],
 checks:[
  chk('Life memenuhi',function(v,r){return r.Lh>=v.Lreq;},function(v,r){return 'L₁₀h = '+f(r.Lh)+' hours dibanding '+f(v.Lreq)+' hours.';}),
  chk('Capacity cukup',function(v,r){return v.C>=r.Cn;},function(v,r){return 'C = '+f(v.C)+' N dibanding C<sub>min</sub> = '+f(r.Cn)+' N.';})
 ],
 conclude:function(v,r,ok){return 'Equivalent load <b>'+f(r.P)+' N</b>, life <b>'+f(r.Lh)+' hours</b>. '+(ok?'Bearing memenuhi life yang diminta.':'Pilih bearing dengan capacity lebih large (C ≥ '+f(r.Cn)+' N).');},
 note:'Basic life L₁₀ tanpa correction lubrication/reliability. Lihat Excel “BantalanLanjut” untuk modified life ISO 281.',
 svg:function(v,r){
  var balls='';for(var k=0;k<8;k++){var a=k*PI/4, x=140+57*Math.cos(a), y=130+57*Math.sin(a);balls+='<circle class="fl" cx="'+x+'" cy="'+y+'" r="9"/>';}
  return sv(
   '<circle class="fl" cx="140" cy="130" r="88"/><circle cx="140" cy="130" r="67" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.6"/>'+
   '<circle class="fl" cx="140" cy="130" r="47"/><circle cx="140" cy="130" r="28" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.6"/>'+
   G('life',balls+'<path class="load glow" d="M110 24 A110 110 0 0 1 170 24" marker-end="url(#al)"/>'+T(140,14,'n = '+f(v.n)+' rpm','tl','middle'))+
   G('capacity','<circle class="dim glow" cx="140" cy="130" r="97" stroke-dasharray="3 3"/>'+T(140,240,'C = '+f(v.C)+' N','td','middle'))+
   G('load',AL(140,130,140,222)+T(150,200,'F<sub>r</sub>','tl')+'<rect class="fl" x="270" y="120" width="130" height="24"/>'+AL(250,132,300,132)+T(255,118,'F<sub>a</sub>','tl')+T(335,160,'P = '+f(r.P)+' N','tl','middle')),
   ''
  );}
});

// =====================================================================
// 6. PEGAS ULIR TEKAN
// =====================================================================
MODULES.push({
 id:'compression-spring', cat:'Support & spring', title:'Compression spring',
 summary:'Menghitung shear stress pada wire, stiffness, dan deflection compression spring.',
 concept:'<p>Walau helical spring ditekan dari atas, wire di dalamnya sebenarnya <b>dipuntir</b>. Karena itu kita menghitung <b>shear stress torsion</b> pada wire. Kelengkungan coils memusatkan stress di inner side, dikoreksi dengan <b>Wahl factor</b>.</p>',
 inputs:[
  {id:'d',label:'Wire diameter d',unit:'mm',value:3,min:.2},
  {id:'D',label:'Mean diameter D',unit:'mm',value:24,min:1,hint:'Diukur dari center wire ke center wire'},
  {id:'N',label:'Active coils N',unit:'–',value:8,min:1},
  {id:'G',label:'Shear modulus G',unit:'MPa',value:79300,min:1,hint:'Steel ≈ 79 300'},
  {id:'F',label:'Working force F',unit:'N',value:150,min:0},
  {id:'Ssy',label:'Allowable shear stress',unit:'MPa',value:600,min:1}
 ],
 steps:[
  {title:'Spring index',hl:['index'],cap:'Index <b>C = D/d</b> menyatakan seberapa “melengkung” lilitannya.',
   why:'Ratio coil diameter terhadap wire diameter. Value 4–12 umum dipakai; terlalu small sulit dibuat, terlalu large mudah kusut.',
   rows:[row('C','C','Spring index','C = D / d',function(v){return f(v.D)+' / '+f(v.d);},function(v){return v.D/v.d;},'–')]},
  {title:'Wahl factor',hl:['stress'],cap:'Stress di inner side coils lebih large dari estimate theoretical.',
   why:'Wahl factor K<sub>w</sub> mengoreksi pemusatan stress akibat lengkungan wire dan direct shear.',
   rows:[row('Kw','K<sub>w</sub>','Wahl factor','K<sub>w</sub> = (4C − 1)/(4C − 4) + 0,615 / C',function(v,r){return '(4×'+f(r.C)+' − 1)/(4×'+f(r.C)+' − 4) + 0,615 / '+f(r.C);},function(v,r){return (4*r.C-1)/(4*r.C-4)+0.615/r.C;},'–')]},
  {title:'Shear stress pada wire',hl:['load','stress'],cap:'Force <b>F</b> memuntir wire dan menimbulkan shear stress <b>τ</b>.',
   why:'Shear stress torsion wire akibat force F pada radius-radius D/2, dikali Wahl factor.',
   rows:[row('t','τ','Shear stress','τ = K<sub>w</sub> · 8 · F · D / (π · d³)',function(v,r){return f(r.Kw)+' × 8 × '+f(v.F)+' × '+f(v.D)+' / (π × '+f(v.d)+'³)';},function(v,r){return r.Kw*8*v.F*v.D/(PI*Math.pow(v.d,3));},'MPa')]},
  {title:'Stiffness & deflection',hl:['deflection'],cap:'Deflection <b>y</b> adalah pemendekan spring saat dibebani <b>F</b>.',
   why:'Stiffness k menyatakan force per unit perpendekan; deflection adalah force dibagi stiffness.',
   rows:[row('k','k','Stiffness','k = G · d⁴ / (8 · D³ · N)',function(v){return f(v.G)+' × '+f(v.d)+'⁴ / (8 × '+f(v.D)+'³ × '+f(v.N)+')';},function(v){return v.G*Math.pow(v.d,4)/(8*Math.pow(v.D,3)*v.N);},'N/mm'),
         row('y','y','Deflection','y = F / k',function(v,r){return f(v.F)+' / '+f(r.k);},function(v,r){return v.F/r.k;},'mm')]},
  {title:'Safety factor',hl:['stress'],cap:'Bandingkan <b>τ</b> dengan allowable shear stress wire.',
   why:'Bandingkan stress dengan allowable stress wire. SF di atas 1,2 umumnya dianggap cukup untuk static load.',
   rows:[row('SF','SF','Safety factor','SF = τ<sub>allow</sub> / τ',function(v,r){return f(v.Ssy)+' / '+f(r.t);},function(v,r){return v.Ssy/r.t;},'–')]}
 ],
 checks:[
  chk('Index 4–12',function(v,r){return r.C>=4&&r.C<=12;},function(v,r){return 'C = '+f(r.C)+'.';}),
  chk('Safety factor ≥ 1,2',function(v,r){return r.SF>=1.2;},function(v,r){return 'SF = '+f(r.SF)+'.';})
 ],
 conclude:function(v,r,ok){return 'Spring stiffness <b>'+f(r.k)+' N/mm</b>, deflection <b>'+f(r.y)+' mm</b> pada '+f(v.F)+' N, stress <b>'+f(r.t)+' MPa</b>. '+(ok?'Spring memenuhi.':'Periksa index atau perbesar wire.');},
 note:'Fatigue, buckling spring length, dan vibration lonjakan belum dicek.',
 svg:function(v,r){
  var n=clamp(Math.round(v.N),3,10), cx=150, R=clamp(v.D*1.4,26,62), top=70, bot=250, step=(bot-top)/(n+1), sw=clamp(v.d*1.6,3,8), s='';
  for(var k=0;k<=n;k++){var y=top+step*(k+0.5);s+='<path d="M'+(cx-R)+' '+(y+step*0.4)+' Q'+cx+' '+(y-step*0.8)+' '+(cx+R)+' '+(y-step*0.1)+'" fill="none" stroke="var(--ink)" stroke-width="'+sw+'" stroke-linecap="round"/>';}
  var dd=clamp(r.y*1.2,0,40);
  return sv(
   '<rect class="fl" x="'+(cx-R-18)+'" y="'+(top-18)+'" width="'+(2*R+36)+'" height="12"/><rect class="fl" x="'+(cx-R-18)+'" y="'+(bot+6)+'" width="'+(2*R+36)+'" height="12"/>'+s+
   G('load',AL(cx,10,cx,top-20)+T(cx+8,30,'F = '+f(v.F)+' N','tl'))+
   G('index',AD(cx-R,160,cx+R,160)+T(cx,152,'D','td','middle'))+
   G('deflection',AD(cx+R+34,top-6,cx+R+34,top-6+dd+2)+T(cx+R+40,top+dd/2,'y = '+f(r.y)+' mm','td'))+
   G('stress','<circle class="hatch glow" cx="345" cy="160" r="'+clamp(v.d*5,10,28)+'"/>'+AL(325,125,365,125)+T(345,106,'τ = '+f(r.t)+' MPa','tl','middle')+T(345,205,'d = '+f(v.d)+' mm','td','middle'))
  );}
});

window.MODULES=MODULES;
window.MH={_head:_head,GEARP:GEARP,COIL:COIL,sv:sv,T:T,AL:AL,AD:AD,G:G,clamp:clamp,row:row,chk:chk,f:f,PI:PI,stdD:stdD};
})();
