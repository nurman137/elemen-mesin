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
 id:'poros', cat:'Dasar perhitungan', title:'Poros transmisi',
 summary:'Menentukan diameter poros minimum dari daya, putaran, dan momen lentur dengan teori geser maksimum (Tresca).',
 concept:'<p>Poros meneruskan <b>daya</b> sambil berputar. Daya itu muncul sebagai <b>torsi</b> (puntir), sedangkan beban roda gigi/puli membuatnya <b>melentur</b>. Kita gabungkan keduanya menjadi satu <b>momen ekivalen</b>, lalu mencari diameter terkecil yang masih menjaga tegangan geser di bawah batas bahan.</p><p>Semakin besar tegangan, semakin besar diameter yang diperlukan — dan diameter berpengaruh <i>pangkat tiga</i>, sehingga sedikit tambahan diameter menurunkan tegangan sangat banyak.</p>',
 inputs:[
  {id:'P',label:'Daya P',unit:'kW',value:7.5,min:0,hint:'Daya yang diteruskan poros'},
  {id:'n',label:'Putaran n',unit:'rpm',value:1450,min:1},
  {id:'M',label:'Momen lentur maksimum M',unit:'N·m',value:60,min:0,hint:'Dari diagram momen lentur'},
  {id:'Kt',label:'Faktor kejut Kt',unit:'–',value:1.5,min:1,hint:'1,0 halus · 1,5–2,0 kejut ringan · 2–3 kejut berat'},
  {id:'Sy',label:'Tegangan luluh bahan Sy',unit:'MPa',value:350,min:1,hint:'Mis. S45C ≈ 350'},
  {id:'SF',label:'Faktor keamanan SF',unit:'–',value:2.5,min:1}
 ],
 steps:[
  {title:'Hitung torsi dari daya',hl:['torsi'],cap:'Torsi <b>T</b> bekerja memuntir poros dari ujung penggerak ke ujung beban.',
   why:'Daya adalah torsi dikali kecepatan sudut. Dari daya dan putaran, kita ambil torsinya.',
   tip:'Konstanta 9549 berasal dari 60·1000/(2π). Pakai P dalam kW dan n dalam rpm agar T keluar dalam N·m.',
   rows:[row('T','T','Torsi','T = 9549 · P / n',function(v){return '9549 × '+f(v.P)+' / '+f(v.n);},function(v){return 9549*v.P/v.n;},'N·m')]},
  {title:'Gabungkan lentur dan puntir',hl:['momen','torsi'],cap:'Beban roda gigi melentur poros (<b>M</b>) sementara torsi memuntirnya (<b>T</b>).',
   why:'Poros mengalami lentur dan puntir bersamaan. Teori geser maksimum menggabungkannya menjadi momen ekivalen <b>M<sub>e</sub></b>. Torsi dikali faktor kejut K<sub>t</sub> karena beban nyata jarang mulus.',
   rows:[row('Me','M<sub>e</sub>','Momen ekivalen','M<sub>e</sub> = √( M² + (K<sub>t</sub>·T)² )',function(v,r){return '√( '+f(v.M)+'² + ('+f(v.Kt)+' × '+f(r.T)+')² )';},function(v,r){return Math.sqrt(v.M*v.M+Math.pow(v.Kt*r.T,2));},'N·m')]},
  {title:'Tentukan tegangan geser izin',hl:['penampang'],cap:'Tegangan geser terbesar muncul di <b>permukaan luar</b> penampang poros.',
   why:'Bahan mulai luluh pada tegangan geser sebesar setengah tegangan luluh tarik (teori Tresca). Kita bagi dengan faktor keamanan agar ada cadangan.',
   rows:[row('ta','τ<sub>izin</sub>','Tegangan geser izin','τ<sub>izin</sub> = S<sub>y</sub> / (2 · SF)',function(v){return f(v.Sy)+' / (2 × '+f(v.SF)+')';},function(v){return v.Sy/(2*v.SF);},'MPa')]},
  {title:'Hitung diameter poros minimum',hl:['diameter','penampang'],cap:'Diameter <b>d</b> adalah ukuran paling kecil yang masih aman.',
   why:'Untuk poros pejal, τ = 16·M<sub>e</sub> / (π·d³). Kita susun ulang untuk mencari d. Momen dikalikan 1000 agar satuannya N·mm (konsisten dengan MPa = N/mm²).',
   rows:[row('d','d<sub>min</sub>','Diameter minimum','d<sub>min</sub> = ( 16 · M<sub>e</sub> · 1000 / (π · τ<sub>izin</sub>) )<sup>1/3</sup>',function(v,r){return '( 16 × '+f(r.Me)+' × 1000 / (π × '+f(r.ta)+') )<sup>1/3</sup>';},function(v,r){return Math.cbrt(16*r.Me*1000/(PI*r.ta));},'mm')]},
  {title:'Pilih diameter standar & periksa',hl:['diameter','penampang'],cap:'Diameter dibulatkan ke ukuran standar yang tersedia di pasaran.',
   why:'Diameter dibulatkan <b>ke atas</b> ke ukuran standar. Lalu kita hitung ulang tegangan dan faktor keamanan sebenarnya.',
   rows:[
    row('ds','d<sub>std</sub>','Diameter standar terdekat (≥ d<sub>min</sub>)','d<sub>std</sub> = ukuran standar ≥ d<sub>min</sub>',function(v,r){return 'ukuran standar ≥ '+f(r.d);},function(v,r){return stdD(r.d);},'mm'),
    row('tak','τ<sub>aktual</sub>','Tegangan geser aktual','τ<sub>aktual</sub> = 16 · M<sub>e</sub> · 1000 / (π · d<sub>std</sub>³)',function(v,r){return '16 × '+f(r.Me)+' × 1000 / (π × '+f(r.ds)+'³)';},function(v,r){return 16*r.Me*1000/(PI*Math.pow(r.ds,3));},'MPa'),
    row('SFa','SF<sub>aktual</sub>','Faktor keamanan aktual','SF<sub>aktual</sub> = S<sub>y</sub> / (2 · τ<sub>aktual</sub>)',function(v,r){return f(v.Sy)+' / (2 × '+f(r.tak)+')';},function(v,r){return v.Sy/(2*r.tak);},'–')]}
 ],
 checks:[
  chk('Diameter cukup',function(v,r){return r.ds>=r.d;},function(v,r){return 'Diameter terpasang '+f(r.ds)+' mm ≥ minimum '+f(r.d)+' mm.';}),
  chk('Faktor keamanan terpenuhi',function(v,r){return r.SFa>=v.SF;},function(v,r){return 'SF aktual '+f(r.SFa)+' dibanding target '+f(v.SF)+'.';})
 ],
 conclude:function(v,r,ok){return 'Poros memerlukan diameter minimum <b>'+f(r.d)+' mm</b>, dipakai ukuran standar <b>'+f(r.ds)+' mm</b>. '+(ok?'Perhitungan memenuhi kriteria.':'Ada kriteria yang belum terpenuhi — perbesar diameter atau bahan lebih kuat.');},
 note:'Belum memperhitungkan kelelahan (fatigue), konsentrasi tegangan alur pasak, defleksi, dan kecepatan kritis.',
 svg:function(v,r){
  return sv(
   '<rect class="fl" x="50" y="140" width="320" height="20"/>'+
   '<path class="fl" d="M90 160 L78 182 L102 182 Z"/><path class="fl" d="M330 160 L318 182 L342 182 Z"/>'+
   '<rect class="fl" x="198" y="112" width="24" height="76" rx="3"/>'+
   G('momen',AL(210,60,210,108)+T(218,76,'F beban roda gigi','tl')+'<polygon class="load glow" points="90,252 210,206 330,252" fill="var(--fill)"/>'+T(210,270,'diagram momen M = '+f(v.M)+' N·m','tl','middle'))+
   G('torsi','<path class="load glow" d="M372 128 A14 22 0 1 1 372 172" marker-end="url(#al)"/>'+T(410,112,'T = '+f(r.T)+' N·m','tl','end'))+
   G('penampang','<circle class="hatch glow" cx="70" cy="62" r="30"/>'+T(70,108,'penampang','td','middle'))+
   G('diameter',AD(40,62,100,62)+T(70,22,'d = '+(r.ds?f(r.ds):'?')+' mm','td','middle')+AD(300,140,300,160)+T(306,154,'d','td'))
  );}
});

// =====================================================================
// 2. BAUT
// =====================================================================
MODULES.push({
 id:'baut', cat:'Sambungan', title:'Baut pengikat',
 summary:'Memeriksa tegangan tarik pada baut dan menghitung torsi pengencangan yang tepat.',
 concept:'<p>Baut menahan beban tarik lewat luas penampang yang <b>kecil</b> di bagian berulir, bukan lewat diameter nominalnya. Luas ini disebut <b>luas tegangan tarik A<sub>s</sub></b>. Selain menahan beban, baut juga diberi <b>gaya awal (preload)</b> saat dikencangkan sehingga pelat terjepit rapat.</p>',
 inputs:[
  {id:'F',label:'Beban tarik per baut F',unit:'N',value:8000,min:0},
  {id:'d',label:'Diameter nominal d',unit:'mm',value:12,min:1,hint:'M12 → 12 mm'},
  {id:'p',label:'Pitch ulir p',unit:'mm',value:1.75,min:.1,hint:'M8:1,25 · M10:1,5 · M12:1,75 · M16:2'},
  {id:'Sy',label:'Kelas baut (Sy)',unit:'',value:640,options:[{label:'4.8 (Sy 320 MPa)',value:320},{label:'8.8 (Sy 640 MPa)',value:640},{label:'10.9 (Sy 940 MPa)',value:940},{label:'12.9 (Sy 1100 MPa)',value:1100}]},
  {id:'fi',label:'Preload (fraksi Sy·As)',unit:'–',value:0.75,min:.1,hint:'0,75 dapat dibongkar · 0,9 permanen'},
  {id:'K',label:'Koefisien torsi K',unit:'–',value:0.2,min:.05,hint:'0,2 kering · 0,15 berminyak'}
 ],
 steps:[
  {title:'Hitung luas tegangan tarik',hl:['luas'],cap:'Luas <b>A<sub>s</sub></b> adalah penampang berulir yang menahan tarik.',
   why:'Bagian berulir lebih kecil dari batang nominal. Rumus empiris ini memakai diameter efektif ulir.',
   rows:[row('As','A<sub>s</sub>','Luas tegangan tarik','A<sub>s</sub> = π/4 · ( d − 0,9382·p )²',function(v){return 'π/4 × ( '+f(v.d)+' − 0,9382 × '+f(v.p)+' )²';},function(v){return PI/4*Math.pow(v.d-0.9382*v.p,2);},'mm²')]},
  {title:'Hitung tegangan tarik pada baut',hl:['beban','luas'],cap:'Beban <b>F</b> menarik baut sepanjang sumbunya.',
   why:'Tegangan adalah gaya dibagi luas penampang yang menahannya.',
   rows:[row('s','σ','Tegangan tarik','σ = F / A<sub>s</sub>',function(v,r){return f(v.F)+' / '+f(r.As);},function(v,r){return v.F/r.As;},'MPa')]},
  {title:'Periksa faktor keamanan',hl:['luas'],cap:'Bandingkan <b>σ</b> dengan kekuatan luluh bahan baut.',
   why:'Bandingkan tegangan dengan tegangan luluh kelas baut. Semakin besar angkanya, semakin aman.',
   rows:[row('SF','SF','Faktor keamanan terhadap luluh','SF = S<sub>y</sub> / σ',function(v,r){return f(v.Sy)+' / '+f(r.s);},function(v,r){return v.Sy/r.s;},'–')]},
  {title:'Tentukan preload & torsi pengencangan',hl:['torsi','beban'],cap:'Mur dikencangkan dengan <b>torsi T</b> sehingga baut tertarik oleh gaya awal <b>F<sub>i</sub></b>.',
   why:'Baut harus dikencangkan sampai mencapai preload tertentu agar sambungan tidak longgar. Preload dibatasi sebagian dari kekuatan luluh, lalu dikonversi ke torsi kunci dengan koefisien K.',
   tip:'Koefisien K sangat dipengaruhi pelumasan. Ulir berminyak butuh torsi lebih kecil untuk preload yang sama.',
   rows:[
    row('Fi','F<sub>i</sub>','Preload','F<sub>i</sub> = fi · A<sub>s</sub> · S<sub>y</sub>',function(v,r){return f(v.fi)+' × '+f(r.As)+' × '+f(v.Sy);},function(v,r){return v.fi*r.As*v.Sy;},'N'),
    row('Tq','T','Torsi pengencangan','T = K · F<sub>i</sub> · d / 1000',function(v,r){return f(v.K)+' × '+f(r.Fi)+' × '+f(v.d)+' / 1000';},function(v,r){return v.K*r.Fi*v.d/1000;},'N·m')]}
 ],
 checks:[
  chk('Faktor keamanan ≥ 2',function(v,r){return r.SF>=2;},function(v,r){return 'SF = '+f(r.SF)+'.';}),
  chk('Preload di atas beban kerja',function(v,r){return r.Fi>v.F;},function(v,r){return 'F<sub>i</sub> = '+f(r.Fi)+' N dibanding beban '+f(v.F)+' N.';})
 ],
 conclude:function(v,r,ok){return 'Tegangan tarik baut <b>'+f(r.s)+' MPa</b> (SF '+f(r.SF)+'). Kencangkan dengan torsi sekitar <b>'+f(r.Tq)+' N·m</b>. '+(ok?'Sambungan memenuhi.':'Periksa kembali kelas baut atau ukuran.');},
 note:'Tidak memperhitungkan beban dinamis, geser, dan pengendoran. Lihat Excel “BautDinamis” untuk beban berulang.',
 svg:function(v,r){
  var w=clamp(v.d*2,14,36);
  return sv(
   '<rect class="fl" x="95" y="132" width="230" height="28"/><rect class="fl" x="95" y="160" width="230" height="28"/>'+
   '<rect class="fl" x="'+(210-w/2)+'" y="132" width="'+w+'" height="82"/>'+
   '<polygon class="fl" points="'+(210-w)+',110 '+(210+w)+',110 '+(210+w*1.2)+',132 '+(210-w*1.2)+',132"/>'+
   '<polygon class="fl" points="'+(210-w)+',188 '+(210+w)+',188 '+(210+w)+',210 '+(210-w)+',210"/>'+
   (function(){var s='';for(var y=190;y<=214;y+=6)s+='<line class="ln" x1="'+(210-w/2)+'" y1="'+y+'" x2="'+(210+w/2)+'" y2="'+(y+4)+'"/>';return s;})()+
   G('beban',AL(210,50,210,106)+AL(210,262,210,214)+T(220,70,'F','tl')+T(220,258,'F','tl'))+
   G('torsi','<path class="load glow" d="M150 222 A38 14 0 0 0 270 222" marker-end="url(#al)"/>'+T(210,246,'T = '+(r.Tq?f(r.Tq):'?')+' N·m','tl','middle'))+
   G('luas','<circle class="hatch glow" cx="360" cy="90" r="24"/>'+T(360,132,'A<sub>s</sub> = '+f(r.As)+' mm²','td','middle'))+
   '<line class="dim" x1="'+(210-w/2)+'" y1="224" x2="'+(210+w/2)+'" y2="224"/>'+T(210,278,'d = '+f(v.d)+' mm','td','middle')
  );}
});

// =====================================================================
// 3. PASAK
// =====================================================================
MODULES.push({
 id:'pasak', cat:'Sambungan', title:'Pasak (key)',
 summary:'Menghitung tegangan geser dan tumpu pada pasak serta panjang minimum yang dibutuhkan.',
 concept:'<p>Pasak menghubungkan poros dengan roda gigi/puli agar berputar bersama. Torsi diubah menjadi <b>gaya keliling</b> pada permukaan poros, dan gaya ini ditahan pasak dengan dua cara: <b>geser</b> (pasak terpotong sepanjang bidang antara poros dan naf) dan <b>tumpu</b> (sisi pasak tertekan dinding alur).</p>',
 inputs:[
  {id:'T',label:'Torsi T',unit:'N·m',value:50,min:0},
  {id:'d',label:'Diameter poros d',unit:'mm',value:30,min:1},
  {id:'b',label:'Lebar pasak b',unit:'mm',value:8,min:1},
  {id:'h',label:'Tinggi pasak h',unit:'mm',value:7,min:1},
  {id:'L',label:'Panjang pasak L',unit:'mm',value:35,min:1},
  {id:'Sy',label:'Tegangan luluh pasak Sy',unit:'MPa',value:350,min:1},
  {id:'SF',label:'Faktor keamanan',unit:'–',value:2,min:1}
 ],
 steps:[
  {title:'Gaya yang bekerja pada pasak',hl:['gaya','torsi'],cap:'Torsi <b>T</b> diubah menjadi gaya keliling <b>F</b> pada permukaan poros.',
   why:'Torsi dibagi jari-jari poros (d/2) memberi gaya yang harus ditahan pasak.',
   rows:[row('F','F','Gaya pada pasak','F = 2 · T · 1000 / d',function(v){return '2 × '+f(v.T)+' × 1000 / '+f(v.d);},function(v){return 2*v.T*1000/v.d;},'N')]},
  {title:'Tegangan geser pada pasak',hl:['geser'],cap:'Bidang geser berukuran <b>b × L</b>.',
   why:'Pasak bisa terpotong sepanjang bidang antara poros dan naf. Luas bidang geser = lebar × panjang.',
   rows:[row('ts','τ','Tegangan geser','τ = F / (b · L)',function(v,r){return f(r.F)+' / ( '+f(v.b)+' × '+f(v.L)+' )';},function(v,r){return r.F/(v.b*v.L);},'MPa')]},
  {title:'Tegangan tumpu',hl:['tumpu'],cap:'Bidang tumpu berukuran <b>(h/2) × L</b>.',
   why:'Setengah tinggi pasak masuk ke alur poros; sisi itulah yang menahan tekanan. Luas tumpu = (h/2) × panjang.',
   rows:[row('sb','σ<sub>b</sub>','Tegangan tumpu','σ<sub>b</sub> = F / ( (h/2) · L )',function(v,r){return f(r.F)+' / ( ('+f(v.h)+'/2) × '+f(v.L)+' )';},function(v,r){return r.F/((v.h/2)*v.L);},'MPa')]},
  {title:'Tegangan izin & panjang minimum',hl:['geser','tumpu','panjang'],cap:'Panjang <b>L</b> menentukan luas bidang geser dan tumpu.',
   why:'Tegangan izin geser ≈ 0,577·S<sub>y</sub>/SF (teori von Mises) dan tumpu ≈ S<sub>y</sub>/SF. Panjang minimum diambil dari kriteria yang paling menentukan.',
   rows:[
    row('ta','τ<sub>izin</sub>','Geser izin','τ<sub>izin</sub> = 0,577 · S<sub>y</sub> / SF',function(v){return '0,577 × '+f(v.Sy)+' / '+f(v.SF);},function(v){return 0.577*v.Sy/v.SF;},'MPa'),
    row('sa','σ<sub>b,izin</sub>','Tumpu izin','σ<sub>b,izin</sub> = S<sub>y</sub> / SF',function(v){return f(v.Sy)+' / '+f(v.SF);},function(v){return v.Sy/v.SF;},'MPa'),
    row('Lm','L<sub>min</sub>','Panjang pasak minimum','L<sub>min</sub> = maks( F/(b·τ<sub>izin</sub>) ; F/((h/2)·σ<sub>b,izin</sub>) )',function(v,r){return 'maks( '+f(r.F/(v.b*r.ta))+' ; '+f(r.F/((v.h/2)*r.sa))+' )';},function(v,r){return Math.max(r.F/(v.b*r.ta),r.F/((v.h/2)*r.sa));},'mm')]}
 ],
 checks:[
  chk('Geser aman',function(v,r){return r.ts<=r.ta;},function(v,r){return 'τ = '+f(r.ts)+' ≤ '+f(r.ta)+' MPa.';}),
  chk('Tumpu aman',function(v,r){return r.sb<=r.sa;},function(v,r){return 'σ<sub>b</sub> = '+f(r.sb)+' ≤ '+f(r.sa)+' MPa.';})
 ],
 conclude:function(v,r,ok){return 'Panjang pasak minimum <b>'+f(r.Lm)+' mm</b> (dipakai '+f(v.L)+' mm). '+(ok?'Pasak aman.':'Perpanjang pasak atau ganti bahan.');},
 note:'Pada praktiknya sering tumpu pada alur naf dan fatigue juga dicek. Lihat Excel “Spline” untuk alternatif.',
 svg:function(v,r){
  var bw=clamp(v.b*3,18,42), kh=clamp(v.h*3,16,36);
  return sv(
   '<circle class="fl" cx="130" cy="150" r="95" /><circle class="fl" cx="130" cy="150" r="58"/>'+
   '<rect class="fl" x="'+(130-bw/2)+'" y="'+(92-kh/2)+'" width="'+bw+'" height="'+kh+'"/>'+
   G('torsi','<path class="load glow" d="M52 210 A110 110 0 0 1 52 90" marker-end="url(#al)"/>'+T(30,150,'T','tl','middle'))+
   G('gaya',AL(130+bw/2+30,92,130+bw/2+2,92)+T(130+bw/2+34,96,'F','tl'))+
   G('geser','<line class="load glow" x1="'+(130-bw/2)+'" y1="92" x2="'+(130+bw/2)+'" y2="92" stroke-dasharray="4 3"/>'+T(130,60,'bidang geser b × L','td','middle'))+
   G('tumpu','<line class="load glow" x1="'+(130+bw/2)+'" y1="'+(92-kh/2)+'" x2="'+(130+bw/2)+'" y2="92" stroke-width="5"/>'+T(130,278,'tumpu (h/2) × L','td','middle'))+
   '<rect class="fl" x="250" y="145" width="150" height="40"/>'+
   '<rect class="hatch" x="285" y="125" width="'+clamp(v.L*1.3,40,100)+'" height="22"/>'+
   G('panjang',AD(285,115,285+clamp(v.L*1.3,40,100),115)+T(285+clamp(v.L*1.3,40,100)/2,108,'L = '+f(v.L)+' mm','td','middle'))
  );}
});

// =====================================================================
// 4. RODA GIGI LURUS
// =====================================================================
MODULES.push({
 id:'gigi-lurus', cat:'Transmisi daya', title:'Roda gigi lurus',
 summary:'Menghitung geometri dan memeriksa kekuatan lentur gigi dengan metode Lewis.',
 concept:'<p>Gigi roda gigi lurus bekerja seperti <b>balok kantilever</b>: gaya tangensial menekan ujung gigi, dan pangkal gigi menahan lentur. Metode Lewis memodelkan gigi sebagai balok dengan faktor bentuk <b>Y</b>, lalu faktor kecepatan <b>K<sub>v</sub></b> mengoreksi pengaruh beban dinamis.</p>',
 inputs:[
  {id:'P',label:'Daya P',unit:'kW',value:7.5,min:0},
  {id:'n1',label:'Putaran pinion n₁',unit:'rpm',value:1450,min:1},
  {id:'z1',label:'Gigi pinion z₁',unit:'–',value:20,min:8},
  {id:'z2',label:'Gigi roda besar z₂',unit:'–',value:60,min:8},
  {id:'m',label:'Modul m',unit:'mm',value:5,min:.5},
  {id:'b',label:'Lebar gigi b',unit:'mm',value:50,min:1},
  {id:'sa',label:'Tegangan lentur izin',unit:'MPa',value:200,min:1,hint:'Baja ≈ 200–300 · besi cor ≈ 60–100'},
  {id:'Ka',label:'Faktor aplikasi K<sub>a</sub>',unit:'–',value:1.25,min:1}
 ],
 steps:[
  {title:'Rasio dan putaran roda besar',hl:['geometri'],cap:'Roda besar berputar lebih lambat sebesar rasio gigi.',
   why:'Rasio transmisi adalah perbandingan jumlah gigi. Putaran roda besar = putaran pinion dibagi rasio.',
   rows:[row('i','i','Rasio transmisi','i = z₂ / z₁',function(v){return f(v.z2)+' / '+f(v.z1);},function(v){return v.z2/v.z1;},'–'),
         row('n2','n₂','Putaran roda besar','n₂ = n₁ / i',function(v,r){return f(v.n1)+' / '+f(r.i);},function(v,r){return v.n1/r.i;},'rpm')]},
  {title:'Diameter jarak bagi & jarak sumbu',hl:['geometri'],cap:'Lingkaran jarak bagi saling bersinggung di titik kontak.',
   why:'Diameter jarak bagi = modul × jumlah gigi. Jarak antar sumbu poros adalah rata-rata kedua diameter.',
   rows:[row('d1','d₁','Diameter pinion','d₁ = m · z₁',function(v){return f(v.m)+' × '+f(v.z1);},function(v){return v.m*v.z1;},'mm'),
         row('d2','d₂','Diameter roda besar','d₂ = m · z₂',function(v){return f(v.m)+' × '+f(v.z2);},function(v){return v.m*v.z2;},'mm'),
         row('a','a','Jarak sumbu','a = (d₁ + d₂) / 2',function(v,r){return '('+f(r.d1)+' + '+f(r.d2)+') / 2';},function(v,r){return (r.d1+r.d2)/2;},'mm')]},
  {title:'Kecepatan keliling & gaya tangensial',hl:['kecepatan','gaya'],cap:'Daya diteruskan sebagai gaya tangensial <b>F<sub>t</sub></b> pada titik kontak.',
   why:'Kecepatan keliling di lingkaran jarak bagi menentukan gaya yang diteruskan: F<sub>t</sub> = daya / kecepatan.',
   rows:[row('v','v','Kecepatan keliling','v = π · d₁ · n₁ / 60000',function(v,r){return 'π × '+f(r.d1)+' × '+f(v.n1)+' / 60000';},function(v,r){return PI*r.d1*v.n1/60000;},'m/s'),
         row('Ft','F<sub>t</sub>','Gaya tangensial','F<sub>t</sub> = 1000 · P / v',function(v,r){return '1000 × '+f(v.P)+' / '+f(r.v);},function(v,r){return 1000*v.P/r.v;},'N')]},
  {title:'Faktor kecepatan & bentuk gigi',hl:['gigi'],cap:'Gigi dianggap balok kantilever yang dibebani <b>F<sub>t</sub></b> di ujungnya.',
   why:'Semakin cepat putaran, semakin besar beban kejut (K<sub>v</sub> turun). Faktor bentuk Y bergantung jumlah gigi — gigi lebih banyak, bentuknya lebih kuat. Dihitung untuk kedua roda karena pinion biasanya lebih lemah.',
   rows:[row('Kv','K<sub>v</sub>','Faktor kecepatan (Barth)','K<sub>v</sub> = 3,05 / (3,05 + v)',function(v,r){return '3,05 / (3,05 + '+f(r.v)+')';},function(v,r){return 3.05/(3.05+r.v);},'–'),
         row('Y1','Y₁','Faktor bentuk pinion (20°)','Y = 0,154 − 0,912 / z',function(v){return '0,154 − 0,912 / '+f(v.z1);},function(v){return 0.154-0.912/v.z1;},'–'),
         row('Y2','Y₂','Faktor bentuk roda besar','Y = 0,154 − 0,912 / z',function(v){return '0,154 − 0,912 / '+f(v.z2);},function(v){return 0.154-0.912/v.z2;},'–')]},
  {title:'Tegangan lentur & faktor keamanan',hl:['gigi'],cap:'Tegangan terbesar muncul di <b>pangkal gigi</b> pada sisi tarik.',
   why:'Persamaan Lewis: σ = K<sub>a</sub>·F<sub>t</sub> / (K<sub>v</sub>·b·m·Y). Bandingkan dengan tegangan izin bahan.',
   rows:[row('s1','σ₁','Tegangan lentur pinion','σ₁ = K<sub>a</sub>·F<sub>t</sub> / (K<sub>v</sub>·b·m·Y₁)',function(v,r){return f(v.Ka)+' × '+f(r.Ft)+' / ('+f(r.Kv)+' × '+f(v.b)+' × '+f(v.m)+' × '+f(r.Y1)+')';},function(v,r){return v.Ka*r.Ft/(r.Kv*v.b*v.m*r.Y1);},'MPa'),
         row('s2','σ₂','Tegangan lentur roda besar','σ₂ = K<sub>a</sub>·F<sub>t</sub> / (K<sub>v</sub>·b·m·Y₂)',function(v,r){return f(v.Ka)+' × '+f(r.Ft)+' / ('+f(r.Kv)+' × '+f(v.b)+' × '+f(v.m)+' × '+f(r.Y2)+')';},function(v,r){return v.Ka*r.Ft/(r.Kv*v.b*v.m*r.Y2);},'MPa'),
         row('SF1','SF₁','Faktor keamanan pinion','SF₁ = σ<sub>izin</sub> / σ₁',function(v,r){return f(v.sa)+' / '+f(r.s1);},function(v,r){return v.sa/r.s1;},'–'),
         row('SF2','SF₂','Faktor keamanan roda besar','SF₂ = σ<sub>izin</sub> / σ₂',function(v,r){return f(v.sa)+' / '+f(r.s2);},function(v,r){return v.sa/r.s2;},'–')]}
 ],
 checks:[
  chk('Pinion aman (SF ≥ 1)',function(v,r){return r.SF1>=1;},function(v,r){return 'SF pinion = '+f(r.SF1)+'.';}),
  chk('Roda besar aman (SF ≥ 1)',function(v,r){return r.SF2>=1;},function(v,r){return 'SF roda besar = '+f(r.SF2)+'.';}),
  chk('Tanpa undercut (z ≥ 17)',function(v){return v.z1>=17;},function(v){return 'z₁ = '+f(v.z1)+'.';})
 ],
 conclude:function(v,r,ok){return 'Jarak sumbu <b>'+f(r.a)+' mm</b>, gaya tangensial <b>'+f(r.Ft)+' N</b>. SF terkecil = <b>'+f(Math.min(r.SF1,r.SF2))+'</b>. '+(ok?'Gigi memenuhi kekuatan lentur.':'Naikkan modul atau lebar gigi.');},
 note:'Pitting (tegangan kontak) belum diperiksa. Untuk desain final ikuti ISO 6336 atau AGMA.',
 svg:function(v,r){
  var i=v.z2/v.z1, r1=44, r2=clamp(44*i,30,100);
  var cx1=(420-2*(r1+r2))/2+r1, cx2=cx1+r1+r2, cy=120;
  function teeth(cx,r,z){var c=2*PI*(r+3), dash=c/(2*Math.max(z,6));return '<circle cx="'+cx+'" cy="'+cy+'" r="'+(r+3)+'" fill="none" stroke="var(--ink)" stroke-width="6" stroke-dasharray="'+dash+' '+dash+'"/>';}
  return sv(
   '<circle class="fl" cx="'+cx1+'" cy="'+cy+'" r="'+r1+'"/><circle class="fl" cx="'+cx2+'" cy="'+cy+'" r="'+r2+'"/>'+
   teeth(cx1,r1,Math.min(v.z1,60))+teeth(cx2,r2,Math.min(v.z2,90))+
   '<circle class="ln" cx="'+cx1+'" cy="'+cy+'" r="6"/><circle class="ln" cx="'+cx2+'" cy="'+cy+'" r="6"/>'+
   G('geometri',AD(cx1-r1,cy+r1+22,cx1+r1,cy+r1+22)+T(cx1,cy+r1+38,'d₁ = '+f(r.d1)+' mm','td','middle')+AD(cx1,cy+r1+55,cx2,cy+r1+55)+T((cx1+cx2)/2,cy+r1+71,'a = '+f(r.a)+' mm','td','middle'))+
   G('kecepatan',AL(cx1-20,cy-r1-14,cx1+30,cy-r1-14)+T(cx1+36,cy-r1-10,'v','tl'))+
   G('gaya',AL(cx1+r1,cy-34,cx1+r1,cy+8)+T(cx1+r1+8,cy-30,'F<sub>t</sub> = '+f(r.Ft)+' N','tl'))+
   G('gigi','<polygon class="fl glow" points="320,260 330,205 345,205 355,260"/><line class="load glow" x1="318" y1="205" x2="318" y2="205"/>'+AL(300,202,338,202)+T(300,194,'F<sub>t</sub>','tl')+'<line class="load glow" x1="320" y1="260" x2="355" y2="260" stroke-width="5"/>'+T(335,282,'penampang kritis','td','middle'))
  );}
});

// =====================================================================
// 5. BANTALAN GELINDING
// =====================================================================
MODULES.push({
 id:'bantalan', cat:'Penumpu & pegas', title:'Bantalan gelinding',
 summary:'Menghitung beban ekuivalen dan umur bantalan (L10) lalu membandingkan dengan umur yang diminta.',
 concept:'<p>Bantalan gelinding punya <b>kapasitas beban dinamis C</b> dari katalog: beban konstan yang dapat ditahan sekelompok bantalan selama <b>1 juta putaran</b> dengan 90% selamat. Beban sebenarnya (radial + aksial) disatukan menjadi <b>beban ekuivalen P</b>, lalu umur dihitung dengan perbandingan C/P dipangkatkan.</p>',
 inputs:[
  {id:'C',label:'Kapasitas dinamis C',unit:'N',value:25500,min:1,hint:'Dari katalog bantalan'},
  {id:'Fr',label:'Beban radial F<sub>r</sub>',unit:'N',value:3000,min:0},
  {id:'Fa',label:'Beban aksial F<sub>a</sub>',unit:'N',value:500,min:0},
  {id:'X',label:'Faktor X',unit:'–',value:0.56,min:0,hint:'Dari katalog (F<sub>a</sub>/F<sub>r</sub> > e)'},
  {id:'Y',label:'Faktor Y',unit:'–',value:1.6,min:0,hint:'Jika F<sub>a</sub>/F<sub>r</sub> ≤ e: X = 1, Y = 0'},
  {id:'n',label:'Putaran n',unit:'rpm',value:1450,min:1},
  {id:'p',label:'Jenis bantalan',unit:'',value:3,options:[{label:'Bola (p = 3)',value:3},{label:'Rol (p = 10/3)',value:10/3}]},
  {id:'Lreq',label:'Umur diminta',unit:'jam',value:20000,min:1,hint:'Mesin umum ≈ 20 000 jam'}
 ],
 steps:[
  {title:'Beban ekuivalen',hl:['beban'],cap:'Beban radial <b>F<sub>r</sub></b> dan aksial <b>F<sub>a</sub></b> digabung jadi satu beban ekuivalen.',
   why:'Beban gabungan radial dan aksial disetarakan dengan satu beban radial yang memberi umur sama. Faktor X dan Y diambil dari katalog.',
   rows:[row('P','P','Beban ekuivalen','P = X·F<sub>r</sub> + Y·F<sub>a</sub>',function(v){return f(v.X)+' × '+f(v.Fr)+' + '+f(v.Y)+' × '+f(v.Fa);},function(v){return v.X*v.Fr+v.Y*v.Fa;},'N')]},
  {title:'Umur dalam juta putaran',hl:['umur','kapasitas'],cap:'Semakin besar <b>C/P</b>, semakin panjang umur bantalan.',
   why:'Persamaan dasar umur L10: kapasitas dibagi beban, dipangkatkan p (3 untuk bola, 10/3 untuk rol).',
   rows:[row('L10','L₁₀','Umur dasar','L₁₀ = ( C / P )<sup>p</sup>',function(v,r){return '( '+f(v.C)+' / '+f(r.P)+' )<sup>'+f(v.p)+'</sup>';},function(v,r){return Math.pow(v.C/r.P,v.p);},'juta putaran')]},
  {title:'Ubah ke jam operasi',hl:['umur'],cap:'Putaran <b>n</b> menentukan berapa jam satu juta putaran habis.',
   why:'Dibagi jumlah putaran per jam (60·n) untuk mendapat umur dalam jam.',
   rows:[row('Lh','L<sub>10h</sub>','Umur dalam jam','L<sub>10h</sub> = L₁₀ · 10⁶ / (60 · n)',function(v,r){return f(r.L10)+' × 10⁶ / (60 × '+f(v.n)+')';},function(v,r){return r.L10*1e6/(60*v.n);},'jam')]},
  {title:'Bandingkan dengan umur diminta',hl:['kapasitas'],cap:'Jika umur kurang, pilih bantalan dengan <b>C</b> lebih besar.',
   why:'Cari kapasitas dinamis minimum yang dibutuhkan agar umur memenuhi target.',
   rows:[row('Cn','C<sub>min</sub>','Kapasitas minimum','C<sub>min</sub> = P · ( 60·n·L<sub>req</sub> / 10⁶ )<sup>1/p</sup>',function(v,r){return f(r.P)+' × ( 60 × '+f(v.n)+' × '+f(v.Lreq)+' / 10⁶ )<sup>1/'+f(v.p)+'</sup>';},function(v,r){return r.P*Math.pow(60*v.n*v.Lreq/1e6,1/v.p);},'N')]}
 ],
 checks:[
  chk('Umur memenuhi',function(v,r){return r.Lh>=v.Lreq;},function(v,r){return 'L₁₀h = '+f(r.Lh)+' jam dibanding '+f(v.Lreq)+' jam.';}),
  chk('Kapasitas cukup',function(v,r){return v.C>=r.Cn;},function(v,r){return 'C = '+f(v.C)+' N dibanding C<sub>min</sub> = '+f(r.Cn)+' N.';})
 ],
 conclude:function(v,r,ok){return 'Beban ekuivalen <b>'+f(r.P)+' N</b>, umur <b>'+f(r.Lh)+' jam</b>. '+(ok?'Bantalan memenuhi umur yang diminta.':'Pilih bantalan dengan kapasitas lebih besar (C ≥ '+f(r.Cn)+' N).');},
 note:'Umur dasar L₁₀ tanpa koreksi pelumasan/keandalan. Lihat Excel “BantalanLanjut” untuk umur modifikasi ISO 281.',
 svg:function(v,r){
  var balls='';for(var k=0;k<8;k++){var a=k*PI/4, x=140+57*Math.cos(a), y=130+57*Math.sin(a);balls+='<circle class="fl" cx="'+x+'" cy="'+y+'" r="9"/>';}
  return sv(
   '<circle class="fl" cx="140" cy="130" r="88"/><circle cx="140" cy="130" r="67" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.6"/>'+
   '<circle class="fl" cx="140" cy="130" r="47"/><circle cx="140" cy="130" r="28" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.6"/>'+
   G('umur',balls+'<path class="load glow" d="M110 24 A110 110 0 0 1 170 24" marker-end="url(#al)"/>'+T(140,14,'n = '+f(v.n)+' rpm','tl','middle'))+
   G('kapasitas','<circle class="dim glow" cx="140" cy="130" r="97" stroke-dasharray="3 3"/>'+T(140,240,'C = '+f(v.C)+' N','td','middle'))+
   G('beban',AL(140,130,140,222)+T(150,200,'F<sub>r</sub>','tl')+'<rect class="fl" x="270" y="120" width="130" height="24"/>'+AL(250,132,300,132)+T(255,118,'F<sub>a</sub>','tl')+T(335,160,'P = '+f(r.P)+' N','tl','middle')),
   ''
  );}
});

// =====================================================================
// 6. PEGAS ULIR TEKAN
// =====================================================================
MODULES.push({
 id:'pegas', cat:'Penumpu & pegas', title:'Pegas ulir tekan',
 summary:'Menghitung tegangan geser pada kawat, kekakuan, dan defleksi pegas ulir tekan.',
 concept:'<p>Walau pegas ulir ditekan dari atas, kawat di dalamnya sebenarnya <b>dipuntir</b>. Karena itu kita menghitung <b>tegangan geser puntir</b> pada kawat. Kelengkungan lilitan memusatkan tegangan di sisi dalam, dikoreksi dengan <b>faktor Wahl</b>.</p>',
 inputs:[
  {id:'d',label:'Diameter kawat d',unit:'mm',value:3,min:.2},
  {id:'D',label:'Diameter rata-rata D',unit:'mm',value:24,min:1,hint:'Diukur dari pusat kawat ke pusat kawat'},
  {id:'N',label:'Lilitan aktif N',unit:'–',value:8,min:1},
  {id:'G',label:'Modulus geser G',unit:'MPa',value:79300,min:1,hint:'Baja ≈ 79 300'},
  {id:'F',label:'Gaya kerja F',unit:'N',value:150,min:0},
  {id:'Ssy',label:'Tegangan geser izin',unit:'MPa',value:600,min:1}
 ],
 steps:[
  {title:'Indeks pegas',hl:['indeks'],cap:'Indeks <b>C = D/d</b> menyatakan seberapa “melengkung” lilitannya.',
   why:'Perbandingan diameter lilitan terhadap diameter kawat. Nilai 4–12 umum dipakai; terlalu kecil sulit dibuat, terlalu besar mudah kusut.',
   rows:[row('C','C','Indeks pegas','C = D / d',function(v){return f(v.D)+' / '+f(v.d);},function(v){return v.D/v.d;},'–')]},
  {title:'Faktor Wahl',hl:['tegangan'],cap:'Tegangan di sisi dalam lilitan lebih besar dari perkiraan teoretis.',
   why:'Faktor Wahl K<sub>w</sub> mengoreksi pemusatan tegangan akibat lengkungan kawat dan geser langsung.',
   rows:[row('Kw','K<sub>w</sub>','Faktor Wahl','K<sub>w</sub> = (4C − 1)/(4C − 4) + 0,615 / C',function(v,r){return '(4×'+f(r.C)+' − 1)/(4×'+f(r.C)+' − 4) + 0,615 / '+f(r.C);},function(v,r){return (4*r.C-1)/(4*r.C-4)+0.615/r.C;},'–')]},
  {title:'Tegangan geser pada kawat',hl:['beban','tegangan'],cap:'Gaya <b>F</b> memuntir kawat dan menimbulkan tegangan geser <b>τ</b>.',
   why:'Tegangan geser puntir kawat akibat gaya F pada jari-jari D/2, dikali faktor Wahl.',
   rows:[row('t','τ','Tegangan geser','τ = K<sub>w</sub> · 8 · F · D / (π · d³)',function(v,r){return f(r.Kw)+' × 8 × '+f(v.F)+' × '+f(v.D)+' / (π × '+f(v.d)+'³)';},function(v,r){return r.Kw*8*v.F*v.D/(PI*Math.pow(v.d,3));},'MPa')]},
  {title:'Kekakuan & defleksi',hl:['defleksi'],cap:'Defleksi <b>y</b> adalah pemendekan pegas saat dibebani <b>F</b>.',
   why:'Kekakuan k menyatakan gaya per satuan perpendekan; defleksi adalah gaya dibagi kekakuan.',
   rows:[row('k','k','Kekakuan','k = G · d⁴ / (8 · D³ · N)',function(v){return f(v.G)+' × '+f(v.d)+'⁴ / (8 × '+f(v.D)+'³ × '+f(v.N)+')';},function(v){return v.G*Math.pow(v.d,4)/(8*Math.pow(v.D,3)*v.N);},'N/mm'),
         row('y','y','Defleksi','y = F / k',function(v,r){return f(v.F)+' / '+f(r.k);},function(v,r){return v.F/r.k;},'mm')]},
  {title:'Faktor keamanan',hl:['tegangan'],cap:'Bandingkan <b>τ</b> dengan tegangan geser izin kawat.',
   why:'Bandingkan tegangan dengan tegangan izin kawat. SF di atas 1,2 umumnya dianggap cukup untuk beban statis.',
   rows:[row('SF','SF','Faktor keamanan','SF = τ<sub>izin</sub> / τ',function(v,r){return f(v.Ssy)+' / '+f(r.t);},function(v,r){return v.Ssy/r.t;},'–')]}
 ],
 checks:[
  chk('Indeks 4–12',function(v,r){return r.C>=4&&r.C<=12;},function(v,r){return 'C = '+f(r.C)+'.';}),
  chk('Faktor keamanan ≥ 1,2',function(v,r){return r.SF>=1.2;},function(v,r){return 'SF = '+f(r.SF)+'.';})
 ],
 conclude:function(v,r,ok){return 'Kekakuan pegas <b>'+f(r.k)+' N/mm</b>, defleksi <b>'+f(r.y)+' mm</b> pada '+f(v.F)+' N, tegangan <b>'+f(r.t)+' MPa</b>. '+(ok?'Pegas memenuhi.':'Periksa indeks atau perbesar kawat.');},
 note:'Fatigue, tekuk pegas panjang, dan getaran lonjakan belum dicek.',
 svg:function(v,r){
  var n=clamp(Math.round(v.N),3,10), cx=150, R=clamp(v.D*1.4,26,62), top=70, bot=250, step=(bot-top)/(n+1), sw=clamp(v.d*1.6,3,8), s='';
  for(var k=0;k<=n;k++){var y=top+step*(k+0.5);s+='<path d="M'+(cx-R)+' '+(y+step*0.4)+' Q'+cx+' '+(y-step*0.8)+' '+(cx+R)+' '+(y-step*0.1)+'" fill="none" stroke="var(--ink)" stroke-width="'+sw+'" stroke-linecap="round"/>';}
  var dd=clamp(r.y*1.2,0,40);
  return sv(
   '<rect class="fl" x="'+(cx-R-18)+'" y="'+(top-18)+'" width="'+(2*R+36)+'" height="12"/><rect class="fl" x="'+(cx-R-18)+'" y="'+(bot+6)+'" width="'+(2*R+36)+'" height="12"/>'+s+
   G('beban',AL(cx,10,cx,top-20)+T(cx+8,30,'F = '+f(v.F)+' N','tl'))+
   G('indeks',AD(cx-R,160,cx+R,160)+T(cx,152,'D','td','middle'))+
   G('defleksi',AD(cx+R+34,top-6,cx+R+34,top-6+dd+2)+T(cx+R+40,top+dd/2,'y = '+f(r.y)+' mm','td'))+
   G('tegangan','<circle class="hatch glow" cx="345" cy="160" r="'+clamp(v.d*5,10,28)+'"/>'+AL(325,125,365,125)+T(345,106,'τ = '+f(r.t)+' MPa','tl','middle')+T(345,205,'d = '+f(v.d)+' mm','td','middle'))
  );}
});

window.MODULES=MODULES;
window.MH={_head:_head,GEARP:GEARP,COIL:COIL,sv:sv,T:T,AL:AL,AD:AD,G:G,clamp:clamp,row:row,chk:chk,f:f,PI:PI,stdD:stdD};
})();
