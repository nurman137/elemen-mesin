/* Materi bagian 5 (urutan sesuai sheet Excel) - menuntaskan seluruh sheet. */
(function(){
var H=window.MH, sv=H.sv,T=H.T,AL=H.AL,AD=H.AD,G=H.G,clamp=H.clamp,row=H.row,chk=H.chk,f=H.f,PI=H.PI;
var MODULES=window.MODULES;
function rad(x){return x*PI/180;}
function deg(x){return x*180/PI;}
function sel(arr,fn){return arr.map(function(x,i){return {label:fn(x),value:i};});}
function rg(a,b){return a+' – '+b;}

// ===== 31. SPLINE =====
var SPC=[['Tetap (tanpa gerak aksial)',80],['Bergeser tanpa beban',30],['Bergeser dengan beban',5]];
MODULES.push({
 id:'spline', cat:'Sambungan', title:'Sambungan spline',
 summary:'Memeriksa tekanan permukaan dan geser gigi spline untuk meneruskan torsi poros-naf.',
 concept:'<p>Spline adalah <b>pasak yang menyatu</b> dengan poros: sederetan gigi sepanjang poros yang masuk ke alur naf. Karena banyak gigi, torsi terbagi sehingga kapasitasnya jauh lebih besar dari satu pasak. Meski begitu, tidak semua gigi memikul beban sama besar, dikoreksi dengan <b>faktor pembagian beban K<sub>λ</sub></b> (≈ 0,75).</p>',
 inputs:[
  {id:'T',label:'Torsi T',unit:'N·m',value:500,min:0},{id:'fc',label:'Faktor servis',unit:'–',value:1.5,min:1},
  {id:'D',label:'Diameter luar D',unit:'mm',value:48,min:5},{id:'d',label:'Diameter dalam d',unit:'mm',value:42,min:5},
  {id:'z',label:'Jumlah gigi z',unit:'–',value:8,min:2},{id:'L',label:'Panjang kontak L',unit:'mm',value:60,min:1},
  {id:'bw',label:'Lebar gigi b',unit:'mm',value:8,min:1},{id:'Kl',label:'Faktor beban K<sub>λ</sub>',unit:'–',value:0.75,min:.3},
  {id:'cn',label:'Kondisi kerja',unit:'',value:0,options:sel(SPC,function(x){return x[0];})},
  {id:'Sy',label:'Luluh poros',unit:'MPa',value:450,min:1},{id:'SF',label:'Faktor keamanan',unit:'–',value:2,min:1}],
 steps:[
  {title:'Geometri & gaya keliling',hl:['geometri','gaya'],cap:'Gaya keliling bekerja pada diameter rata-rata gigi.',
   why:'Diameter rata-rata d<sub>m</sub> = (D+d)/2. Tinggi gigi efektif ≈ 0,4(D−d) (setelah chamfer). Gaya keliling total = 2·T<sub>d</sub>/d<sub>m</sub>.',
   rows:[row('dm','d<sub>m</sub>','Diameter rata-rata','(D + d)/2',function(v){return '('+f(v.D)+' + '+f(v.d)+')/2';},function(v){return (v.D+v.d)/2;},'mm'),
    row('h','h','Tinggi gigi efektif','0,4 (D − d)',function(v){return '0,4 × ('+f(v.D)+' − '+f(v.d)+')';},function(v){return 0.4*(v.D-v.d);},'mm'),
    row('Td','T<sub>d</sub>','Torsi rencana','f<sub>c</sub>·T',function(v){return f(v.fc)+' × '+f(v.T);},function(v){return v.fc*v.T;},'N·m'),
    row('Ft','F<sub>t</sub>','Gaya keliling','2000·T<sub>d</sub> / d<sub>m</sub>',function(v,r){return '2000 × '+f(r.Td)+' / '+f(r.dm);},function(v,r){return 2000*r.Td/r.dm;},'N')]},
  {title:'Tekanan permukaan gigi',hl:['tekanan'],cap:'Sisi gigi saling menekan.',
   why:'p = F<sub>t</sub> / (K<sub>λ</sub>·z·h·L): gaya dibagi luas kontak total dikalikan faktor beban. Tekanan izin tergantung apakah sambungan tetap atau bergeser.',
   rows:[row('pc','p','Tekanan permukaan','F<sub>t</sub> / (K<sub>λ</sub> z h L)',function(v,r){return f(r.Ft)+' / ('+f(v.Kl)+' × '+f(v.z)+' × '+f(r.h)+' × '+f(v.L)+')';},function(v,r){return r.Ft/(v.Kl*v.z*r.h*v.L);},'MPa'),
    row('pa','p<sub>izin</sub>','Tekanan izin','data kondisi kerja',function(v){return SPC[v.cn][0]+' → '+f(SPC[v.cn][1]);},function(v){return SPC[v.cn][1];},'MPa'),
    row('Lmin','L<sub>min</sub>','Panjang kontak minimum','F<sub>t</sub> / (K<sub>λ</sub> z h p<sub>izin</sub>)',function(v,r){return f(r.Ft)+' / ('+f(v.Kl)+' × '+f(v.z)+' × '+f(r.h)+' × '+f(r.pa)+')';},function(v,r){return r.Ft/(v.Kl*v.z*r.h*r.pa);},'mm')]},
  {title:'Geser gigi & puntir poros',hl:['geser'],cap:'Gigi dapat terpotong di akarnya; poros juga dipuntir.',
   why:'Geser akar gigi τ = F<sub>t</sub> / (K<sub>λ</sub> z b L). Poros di diameter dalam d menerima puntir 16T/(πd³). Geser izin = S<sub>y</sub>/(2SF).',
   rows:[row('ts','τ<sub>gigi</sub>','Geser akar gigi','F<sub>t</sub> / (K<sub>λ</sub> z b L)',function(v,r){return f(r.Ft)+' / ('+f(v.Kl)+' × '+f(v.z)+' × '+f(v.bw)+' × '+f(v.L)+')';},function(v,r){return r.Ft/(v.Kl*v.z*v.bw*v.L);},'MPa'),
    row('tt','τ<sub>poros</sub>','Puntir akar poros','16 T<sub>d</sub>·1000 / (π d³)',function(v,r){return '16 × '+f(r.Td)+' × 1000 / (π × '+f(v.d)+'³)';},function(v,r){return 16*r.Td*1000/(PI*Math.pow(v.d,3));},'MPa'),
    row('ta','τ<sub>izin</sub>','Geser izin','S<sub>y</sub> / (2 SF)',function(v){return f(v.Sy)+' / (2 × '+f(v.SF)+')';},function(v){return v.Sy/(2*v.SF);},'MPa')]}
 ],
 checks:[chk('Tekanan ≤ izin',function(v,r){return r.pc<=r.pa;},function(v,r){return 'p = '+f(r.pc)+' ≤ '+f(r.pa)+' MPa.';}),
  chk('Geser gigi aman',function(v,r){return r.ts<=r.ta;},function(v,r){return 'τ = '+f(r.ts)+' ≤ '+f(r.ta)+' MPa.';}),
  chk('Puntir poros aman',function(v,r){return r.tt<=r.ta;},function(v,r){return 'τ = '+f(r.tt)+' ≤ '+f(r.ta)+' MPa.';})],
 conclude:function(v,r,ok){return 'Tekanan <b>'+f(r.pc)+' MPa</b>, geser gigi <b>'+f(r.ts)+' MPa</b>; panjang kontak minimum <b>'+f(r.Lmin)+' mm</b>. '+(ok?'Spline memenuhi.':'Perpanjang L atau tambah gigi.');},
 note:'Metode pendekatan. Untuk final ikuti DIN 5480 / ISO 4156. Fretting dan pengerasan permukaan tidak dihitung.',
 svg:function(v,r){
  var cx=210, cy=140, Ro=clamp(v.D*1.8,70,90), Ri=Ro*v.d/v.D, z=Math.round(clamp(v.z,4,24)), teeth='';
  for(var k=0;k<z;k++){var a=k*2*PI/z, w=0.12; teeth+='<polygon class="fl" points="'+[[Ri,-w],[Ro,-w*0.8],[Ro,w*0.8],[Ri,w]].map(function(p){return (cx+p[0]*Math.cos(a)-p[0]*p[1]*Math.sin(a))+','+(cy+p[0]*Math.sin(a)+p[0]*p[1]*Math.cos(a));}).join(' ')+'"/>';}
  return sv('<circle cx="'+cx+'" cy="'+cy+'" r="'+(Ro+18)+'" fill="url(#hatchp)" stroke="var(--ink)" stroke-width="1.6"/><circle cx="'+cx+'" cy="'+cy+'" r="'+(Ro+3)+'" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.4"/>'+
   '<circle class="fl" cx="'+cx+'" cy="'+cy+'" r="'+Ri+'"/>'+teeth+'<circle class="ln" cx="'+cx+'" cy="'+cy+'" r="4"/>'+
   G('geometri',AD(cx-Ro,cy+Ro+34,cx+Ro,cy+Ro+34)+T(cx,cy+Ro+50,'D = '+f(v.D)+'   d = '+f(v.d)+' mm','td','middle'))+
   G('gaya',AL(cx+Ro-4,cy-40,cx+Ro-4,cy-4)+T(cx+Ro+6,cy-26,'F<sub>t</sub> = '+f(r.Ft)+' N','tl'))+
   G('tekanan','<line class="load glow" x1="'+(cx+Ri+(Ro-Ri)/2)+'" y1="'+(cy-6)+'" x2="'+(cx+Ro)+'" y2="'+(cy-6)+'" stroke-width="5"/>'+T(cx,cy-Ro-26,'p = '+f(r.pc)+' MPa','tl','middle'))+
   G('geser','<circle class="load glow" cx="'+(cx+Ri)+'" cy="'+cy+'" r="8"/>'+T(cx-Ri,cy+4,'τ = '+f(r.ts)+' MPa','tl','end'))
  );}
});

// ===== 32. PENA =====
MODULES.push({
 id:'pena', cat:'Sambungan', title:'Sambungan pena (cross pin)',
 summary:'Memeriksa geser pena, tumpu poros/naf, dan puntir poros yang berlubang akibat pena melintang.',
 concept:'<p>Pena melintang menembus poros dan naf. Torsi menjadi <b>gaya pada pena</b> yang ditahan dengan <b>geser ganda</b> (dua bidang). Selain pena itu sendiri, <b>dinding lubang</b> di poros dan naf mengalami tumpu, dan poros yang <b>berlubang</b> menjadi lebih lemah terhadap puntir karena penampangnya berkurang.</p>',
 inputs:[
  {id:'T',label:'Torsi T',unit:'N·m',value:300,min:0},{id:'fc',label:'Faktor servis',unit:'–',value:1.25,min:1},
  {id:'d',label:'Diameter poros d',unit:'mm',value:40,min:5},{id:'D',label:'Diameter luar naf D',unit:'mm',value:70,min:6},
  {id:'dp',label:'Diameter pena',unit:'mm',value:12,min:2},{id:'Sp',label:'Luluh pena',unit:'MPa',value:350,min:1},
  {id:'Ss',label:'Luluh poros',unit:'MPa',value:450,min:1},{id:'Sh',label:'Luluh naf',unit:'MPa',value:250,min:1},{id:'SF',label:'Faktor keamanan',unit:'–',value:2,min:1}],
 steps:[
  {title:'Gaya pada pena',hl:['gaya'],cap:'Torsi diubah menjadi gaya pada pena.',
   why:'Torsi rencana dibagi jari-jari poros menghasilkan gaya F = 2T<sub>d</sub>/d.',
   rows:[row('Td','T<sub>d</sub>','Torsi rencana','f<sub>c</sub>·T',function(v){return f(v.fc)+' × '+f(v.T);},function(v){return v.fc*v.T;},'N·m'),
    row('F','F','Gaya pada pena','2000·T<sub>d</sub> / d',function(v,r){return '2000 × '+f(r.Td)+' / '+f(v.d);},function(v,r){return 2000*r.Td/v.d;},'N')]},
  {title:'Geser pena',hl:['geser'],cap:'Pena terpotong pada dua bidang (kiri-kanan).',
   why:'Gaya F ditahan dua penampang pena: τ = F / (2·π d<sub>p</sub>²/4). Izin: 0,577·S<sub>p</sub>/SF.',
   rows:[row('tp','τ<sub>pena</sub>','Geser pena','F / (2 π d<sub>p</sub>²/4)',function(v,r){return f(r.F)+' / (2 × π × '+f(v.dp)+'²/4)';},function(v,r){return r.F/(2*PI*v.dp*v.dp/4);},'MPa'),
    row('tpa','τ<sub>izin</sub>','Geser izin pena','0,577 S<sub>p</sub> / SF',function(v){return '0,577 × '+f(v.Sp)+' / '+f(v.SF);},function(v){return 0.577*v.Sp/v.SF;},'MPa')]},
  {title:'Tumpu pada poros & naf',hl:['tumpu'],cap:'Dinding lubang menahan tekanan pena.',
   why:'Pada poros luas tumpu ≈ d<sub>p</sub>·d. Pada naf gaya terbagi dua sisi dengan luas d<sub>p</sub>·t (t = tebal dinding naf).',
   rows:[row('ts','σ<sub>poros</sub>','Tumpu pada poros','F / (d<sub>p</sub>·d)',function(v,r){return f(r.F)+' / ('+f(v.dp)+' × '+f(v.d)+')';},function(v,r){return r.F/(v.dp*v.d);},'MPa'),
    row('tsa','σ<sub>izin,poros</sub>','Izin poros','S<sub>s</sub>/SF',function(v){return f(v.Ss)+' / '+f(v.SF);},function(v){return v.Ss/v.SF;},'MPa'),
    row('t','t','Tebal dinding naf','(D − d)/2',function(v){return '('+f(v.D)+' − '+f(v.d)+')/2';},function(v){return (v.D-v.d)/2;},'mm'),
    row('th','σ<sub>naf</sub>','Tumpu pada naf','(F/2) / (d<sub>p</sub>·t)',function(v,r){return '('+f(r.F)+'/2) / ('+f(v.dp)+' × '+f(r.t)+')';},function(v,r){return (r.F/2)/(v.dp*r.t);},'MPa'),
    row('tha','σ<sub>izin,naf</sub>','Izin naf','S<sub>h</sub>/SF',function(v){return f(v.Sh)+' / '+f(v.SF);},function(v){return v.Sh/v.SF;},'MPa')]},
  {title:'Puntir poros yang berlubang',hl:['neto'],cap:'Lubang pena mengurangi penampang poros.',
   why:'Modulus puntir netto ≈ πd³/16 − d<sub>p</sub>·d²/6. Tegangan geser = T<sub>d</sub> / Z<sub>netto</sub>.',
   rows:[row('Zn','Z<sub>n</sub>','Modulus puntir netto','πd³/16 − d<sub>p</sub> d²/6',function(v){return 'π×'+f(v.d)+'³/16 − '+f(v.dp)+' × '+f(v.d)+'²/6';},function(v){return PI*Math.pow(v.d,3)/16-v.dp*v.d*v.d/6;},'mm³'),
    row('tn','τ<sub>poros</sub>','Geser puntir poros','T<sub>d</sub>·1000 / Z<sub>n</sub>',function(v,r){return f(r.Td)+' × 1000 / '+f(r.Zn);},function(v,r){return r.Td*1000/r.Zn;},'MPa'),
    row('tna','τ<sub>izin</sub>','Izin poros','S<sub>s</sub>/(2SF)',function(v){return f(v.Ss)+' / (2 × '+f(v.SF)+')';},function(v){return v.Ss/(2*v.SF);},'MPa')]}
 ],
 checks:[chk('Geser pena',function(v,r){return r.tp<=r.tpa;},function(v,r){return f(r.tp)+' ≤ '+f(r.tpa)+' MPa.';}),
  chk('Tumpu poros',function(v,r){return r.ts<=r.tsa;},function(v,r){return f(r.ts)+' ≤ '+f(r.tsa)+' MPa.';}),
  chk('Tumpu naf',function(v,r){return r.th<=r.tha;},function(v,r){return f(r.th)+' ≤ '+f(r.tha)+' MPa.';}),
  chk('Puntir poros berlubang',function(v,r){return r.tn<=r.tna;},function(v,r){return f(r.tn)+' ≤ '+f(r.tna)+' MPa.';})],
 conclude:function(v,r,ok){return 'Gaya pena <b>'+f(r.F)+' N</b>, geser pena <b>'+f(r.tp)+' MPa</b>. '+(ok?'Sambungan memenuhi.':'Perbesar pena atau poros.');},
 note:'Konsentrasi tegangan di lubang dan fatigue belum dicek. Untuk pasak lihat materi Pasak.',
 svg:function(v,r){
  var x0=60,x1=360,cy=130, sh=clamp(v.d*1.4,40,66), hh=clamp(v.D*1.4,70,100), dp=clamp(v.dp*1.3,12,24);
  return sv('<rect class="fl" x="'+x0+'" y="'+(cy-sh/2)+'" width="'+(x1-x0)+'" height="'+sh+'" fill-opacity=".5"/>'+
   '<rect class="fl" x="150" y="'+(cy-hh/2)+'" width="120" height="'+hh+'" fill-opacity=".7"/><rect class="fl" x="150" y="'+(cy-sh/2)+'" width="120" height="'+sh+'" fill-opacity=".5"/>'+
   '<rect class="fl glow" x="'+(210-dp/2)+'" y="'+(cy-hh/2-10)+'" width="'+dp+'" height="'+(hh+20)+'"/>'+
   G('gaya','<path class="load glow" d="M'+(x1+10)+' '+(cy-22)+' A12 22 0 1 1 '+(x1+10)+' '+(cy+22)+'" marker-end="url(#al)"/>'+T(x1+4,cy-34,'T','tl')+AL(210,cy-hh/2-40,210,cy-hh/2-12)+T(218,cy-hh/2-28,'F = '+f(r.F)+' N','tl'))+
   G('geser','<line class="load glow" x1="'+(150)+'" y1="'+(cy-sh/2)+'" x2="'+(270)+'" y2="'+(cy-sh/2)+'" stroke-width="3" stroke-dasharray="4 3"/>'+T(210,cy-sh/2-5,'2 bidang geser','tl','middle'))+
   G('tumpu','<line class="load glow" x1="'+(210-dp/2)+'" y1="'+(cy-sh/2)+'" x2="'+(210-dp/2)+'" y2="'+(cy+sh/2)+'" stroke-width="6"/>'+T(210,cy+hh/2+30,'tumpu d<sub>p</sub> × d','td','middle'))+
   G('neto','<circle class="dim glow" cx="210" cy="'+cy+'" r="'+(sh/2+4)+'" stroke-dasharray="3 3"/>'+T(210,cy+hh/2+48,'τ poros = '+f(r.tn)+' MPa','tl','middle'))
  );}
});

// ===== 33. LAS TUMPUL =====
MODULES.push({
 id:'las-tumpul', cat:'Sambungan', title:'Las tumpul (butt weld)',
 summary:'Memeriksa tegangan las tumpul akibat gaya normal, geser, dan momen lentur.',
 concept:'<p>Pada las tumpul penetrasi penuh, throat las sama dengan <b>tebal pelat</b>, sehingga penampang las seperti pelat utuh: <b>t × l</b>. Tegangan normal dari gaya aksial dan momen dijumlahkan, lalu digabung dengan tegangan geser menjadi <b>tegangan von Mises</b>. Kualitas inspeksi dinyatakan dengan faktor efisiensi sambungan φ.</p>',
 inputs:[
  {id:'t',label:'Tebal pelat t',unit:'mm',value:10,min:1},{id:'l',label:'Panjang las l',unit:'mm',value:150,min:1},
  {id:'F',label:'Gaya normal F',unit:'N',value:50000},{id:'V',label:'Gaya geser V',unit:'N',value:10000},
  {id:'M',label:'Momen lentur M',unit:'N·mm',value:3000000},{id:'Sy',label:'Luluh terlemah',unit:'MPa',value:250,min:1},
  {id:'ph',label:'Efisiensi sambungan φ',unit:'–',value:1,min:.3,hint:'1,0 inspeksi penuh · 0,7 tanpa inspeksi'},{id:'SF',label:'Faktor keamanan',unit:'–',value:1.5,min:1}],
 steps:[
  {title:'Penampang las',hl:['throat'],cap:'Throat = tebal pelat; panjang las = l.',
   why:'Luas las A = t·l, modulus penampang Z = t·l²/6 (seperti balok persegi panjang).',
   rows:[row('A','A','Luas throat','t · l',function(v){return f(v.t)+' × '+f(v.l);},function(v){return v.t*v.l;},'mm²'),
    row('Z','Z','Modulus penampang','t·l² / 6',function(v){return f(v.t)+' × '+f(v.l)+'² / 6';},function(v){return v.t*v.l*v.l/6;},'mm³')]},
  {title:'Tegangan normal & geser',hl:['normal','momen','geser'],cap:'Gaya normal dan momen sama-sama menimbulkan tegangan normal.',
   why:'σ<sub>F</sub> = F/A dan σ<sub>M</sub> = M/Z dijumlahkan (kasus terburuk). Geser τ = V/A.',
   rows:[row('s1','σ<sub>F</sub>','Tegangan akibat F','F / A',function(v,r){return f(v.F)+' / '+f(r.A);},function(v,r){return v.F/r.A;},'MPa'),
    row('s2','σ<sub>M</sub>','Tegangan akibat M','M / Z',function(v,r){return f(v.M)+' / '+f(r.Z);},function(v,r){return v.M/r.Z;},'MPa'),
    row('sg','σ','Tegangan normal total','|σ<sub>F</sub>| + |σ<sub>M</sub>|',function(v,r){return '|'+f(r.s1)+'| + |'+f(r.s2)+'|';},function(v,r){return Math.abs(r.s1)+Math.abs(r.s2);},'MPa'),
    row('tg','τ','Tegangan geser','V / A',function(v,r){return f(v.V)+' / '+f(r.A);},function(v,r){return v.V/r.A;},'MPa')]},
  {title:'Tegangan gabungan & faktor keamanan',hl:['throat'],cap:'Tegangan normal dan geser digabung.',
   why:'Tegangan von Mises σ<sub>vm</sub> = √(σ² + 3τ²) dibandingkan dengan tegangan izin S<sub>y</sub>·φ/SF.',
   rows:[row('sv','σ<sub>vm</sub>','Tegangan von Mises','√(σ² + 3τ²)',function(v,r){return '√('+f(r.sg)+'² + 3 × '+f(r.tg)+'²)';},function(v,r){return Math.sqrt(r.sg*r.sg+3*r.tg*r.tg);},'MPa'),
    row('sa','σ<sub>izin</sub>','Tegangan izin','S<sub>y</sub>·φ / SF',function(v){return f(v.Sy)+' × '+f(v.ph)+' / '+f(v.SF);},function(v){return v.Sy*v.ph/v.SF;},'MPa'),
    row('n','n','Faktor keamanan aktual','S<sub>y</sub>·φ / σ<sub>vm</sub>',function(v,r){return f(v.Sy)+' × '+f(v.ph)+' / '+f(r.sv);},function(v,r){return v.Sy*v.ph/r.sv;},'–')]}
 ],
 checks:[chk('Tegangan ≤ izin',function(v,r){return r.sv<=r.sa;},function(v,r){return 'σ<sub>vm</sub> = '+f(r.sv)+' ≤ '+f(r.sa)+' MPa.';})],
 conclude:function(v,r,ok){return 'Tegangan von Mises <b>'+f(r.sv)+' MPa</b>, faktor keamanan aktual <b>'+f(r.n)+'</b>. '+(ok?'Las memenuhi.':'Perbesar tebal atau panjang las.');},
 note:'Konsentrasi tegangan di toe las dan fatigue belum dicek. Izin AISC: tarik 0,6 S<sub>y</sub>, geser 0,4 S<sub>y</sub>.',
 svg:function(v,r){
  var y=130, th=clamp(v.t*3,18,40), x0=60, x1=360, mid=210;
  return sv('<rect class="fl" x="'+x0+'" y="'+(y-th/2)+'" width="'+(mid-x0-8)+'" height="'+th+'" fill-opacity=".6"/><rect class="fl" x="'+(mid+8)+'" y="'+(y-th/2)+'" width="'+(x1-mid-8)+'" height="'+th+'" fill-opacity=".6"/>'+
   G('throat','<polygon class="hatch glow" points="'+(mid-8)+','+(y-th/2)+' '+(mid+8)+','+(y-th/2)+' '+(mid+8)+','+(y+th/2)+' '+(mid-8)+','+(y+th/2)+'"/>'+AD(mid+22,y-th/2,mid+22,y+th/2)+T(mid+28,y+4,'t','td'))+
   G('normal',AL(x0-30,y,x0,y)+AL(x1+30,y,x1,y)+T(x0-24,y-10,'F','tl')+T(x1+14,y-10,'F','tl'))+
   G('geser',AL(mid-60,y-60,mid-60,y-th/2-4)+T(mid-54,y-50,'V','tl'))+
   G('momen','<path class="load glow" d="M'+(x1-20)+' '+(y+40)+' A30 30 0 0 0 '+(x1-60)+' '+(y+40)+'" marker-end="url(#al)"/>'+T(x1-40,y+66,'M','tl','middle'))+
   '<text x="210" y="250" class="td" text-anchor="middle">σ<tspan baseline-shift="sub" font-size="9">vm</tspan> = '+f(r.sv)+' MPa</text>'
  );}
});

// ===== 34. LAS TORSI =====
var LELK=[['E60xx',427],['E70xx',482],['E80xx',551],['E90xx',620]], LPT=['Dua las sejajar (b, d)','Persegi empat sisi (b, d)'];
MODULES.push({
 id:'las-torsi', cat:'Sambungan', title:'Las sudut – beban eksentris dalam bidang (torsi)',
 summary:'Menghitung tegangan di titik terjauh kelompok las yang dibebani gaya geser eksentris.',
 concept:'<p>Jika beban geser tidak lewat <b>titik berat</b> kelompok las, kelompok las ikut <b>terpuntir</b> (torsi dalam bidang). Tegangan di setiap titik las dijumlahkan: <b>geser langsung</b> (F/A, sama di mana-mana) dan <b>geser akibat torsi</b> (M·r/J, makin besar makin jauh dari titik berat). Titik <b>terjauh</b> menentukan.</p>',
 inputs:[
  {id:'pt',label:'Pola las',unit:'',value:0,options:sel(LPT,function(x){return x;})},{id:'F',label:'Beban geser F',unit:'N',value:8000,min:0},
  {id:'e',label:'Eksentrisitas e',unit:'mm',value:150,min:0},{id:'b',label:'Dimensi horizontal b',unit:'mm',value:80,min:1},
  {id:'d',label:'Dimensi vertikal d',unit:'mm',value:120,min:1},{id:'h',label:'Kaki las h',unit:'mm',value:6,min:1},
  {id:'tp',label:'Tebal pelat tertipis',unit:'mm',value:12,min:1},{id:'el',label:'Elektroda',unit:'',value:1,options:sel(LELK,function(x){return x[0]+' (Sut '+x[1]+' MPa)';})},{id:'SF',label:'Faktor keamanan',unit:'–',value:1,min:.5}],
 steps:[
  {title:'Properti kelompok las',hl:['geometri'],cap:'Panjang las dan inersia polar tergantung pola.',
   why:'Dua las sejajar: panjang 2d, I<sub>u</sub> = d(3b²+d²)/6. Persegi: panjang 2(b+d), I<sub>u</sub> = (b+d)³/6. Throat t = 0,707h. J = t·I<sub>u</sub>.',
   rows:[row('Au','ΣL','Panjang las total','dua sejajar: 2d · persegi: 2(b+d)',function(v){return v.pt==0?'2 × '+f(v.d):'2 × ('+f(v.b)+' + '+f(v.d)+')';},function(v){return v.pt==0?2*v.d:2*(v.b+v.d);},'mm'),
    row('Iu','I<sub>u</sub>','Inersia polar satuan','dua sejajar: d(3b²+d²)/6 · persegi: (b+d)³/6',function(v){return v.pt==0?f(v.d)+' × (3×'+f(v.b)+'² + '+f(v.d)+'²)/6':'('+f(v.b)+'+'+f(v.d)+')³/6';},function(v){return v.pt==0?v.d*(3*v.b*v.b+v.d*v.d)/6:Math.pow(v.b+v.d,3)/6;},'mm³'),
    row('t','t','Throat','0,707·h',function(v){return '0,707 × '+f(v.h);},function(v){return 0.707*v.h;},'mm'),
    row('A','A','Luas throat','t · ΣL',function(v,r){return f(r.t)+' × '+f(r.Au);},function(v,r){return r.t*r.Au;},'mm²'),
    row('J','J','Inersia polar throat','t · I<sub>u</sub>',function(v,r){return f(r.t)+' × '+f(r.Iu);},function(v,r){return r.t*r.Iu;},'mm⁴')]},
  {title:'Momen puntir & geser primer',hl:['torsi','geser'],cap:'Beban di jarak <b>e</b> dari titik berat memuntir kelompok las.',
   why:'M = F·e. Geser primer τ′ = F/A merata di seluruh las.',
   rows:[row('M','M','Momen puntir','F · e',function(v){return f(v.F)+' × '+f(v.e);},function(v){return v.F*v.e;},'N·mm'),
    row('ta1','τ′','Geser primer','F / A',function(v,r){return f(v.F)+' / '+f(r.A);},function(v,r){return v.F/r.A;},'MPa')]},
  {title:'Tegangan di titik terjauh',hl:['kritis'],cap:'Titik sudut kelompok las paling jauh dari titik berat.',
   why:'Komponen torsi: τ″<sub>x</sub> = M·(d/2)/J, τ″<sub>y</sub> = M·(b/2)/J. Dijumlahkan dengan geser primer (kasus terburuk searah): resultan = √(τ<sub>x</sub>² + τ<sub>y</sub>²).',
   rows:[row('tx','τ<sub>x</sub>','Komponen horizontal','M (d/2) / J',function(v,r){return f(r.M)+' × ('+f(v.d)+'/2) / '+f(r.J);},function(v,r){return r.M*(v.d/2)/r.J;},'MPa'),
    row('ty','τ<sub>y</sub>','Komponen vertikal','τ′ + M (b/2) / J',function(v,r){return f(r.ta1)+' + '+f(r.M)+' × ('+f(v.b)+'/2) / '+f(r.J);},function(v,r){return r.ta1+r.M*(v.b/2)/r.J;},'MPa'),
    row('tr','τ<sub>R</sub>','Resultan','√(τ<sub>x</sub>² + τ<sub>y</sub>²)',function(v,r){return '√('+f(r.tx)+'² + '+f(r.ty)+'²)';},function(v,r){return Math.sqrt(r.tx*r.tx+r.ty*r.ty);},'MPa')]},
  {title:'Kekuatan & kaki las',hl:['geometri'],cap:'Bandingkan dengan tegangan izin elektroda.',
   why:'Geser izin = 0,30·S<sub>ut</sub>/SF. Kaki las perlu = h·τ<sub>R</sub>/τ<sub>izin</sub>. Minimum AWS dari tebal pelat.',
   rows:[row('tall','τ<sub>izin</sub>','Geser izin','0,30·S<sub>ut</sub> / SF',function(v){return '0,30 × '+f(LELK[v.el][1])+' / '+f(v.SF);},function(v){return 0.3*LELK[v.el][1]/v.SF;},'MPa'),
    row('hr','h<sub>perlu</sub>','Kaki las perlu','h·τ<sub>R</sub>/τ<sub>izin</sub>',function(v,r){return f(v.h)+' × '+f(r.tr)+' / '+f(r.tall);},function(v,r){return v.h*r.tr/r.tall;},'mm'),
    row('hm','h<sub>min</sub>','Kaki minimum AWS','≤6→3, ≤12→5, ≤19→6, >19→8',function(v){return 'tebal '+f(v.tp)+' mm';},function(v){return v.tp<=6?3:v.tp<=12?5:v.tp<=19?6:8;},'mm')]}
 ],
 checks:[chk('Tegangan las aman',function(v,r){return r.tr<=r.tall;},function(v,r){return 'τ<sub>R</sub> = '+f(r.tr)+' ≤ '+f(r.tall)+' MPa.';}),
  chk('Kaki las ≥ minimum AWS',function(v,r){return v.h>=r.hm;},function(v,r){return 'h = '+f(v.h)+', minimum '+f(r.hm)+' mm.';})],
 conclude:function(v,r,ok){return 'Tegangan resultan <b>'+f(r.tr)+' MPa</b> (izin '+f(r.tall)+' MPa); kaki las minimum perlu <b>'+f(r.hr)+' mm</b>. '+(ok?'Memenuhi.':'Perbesar las atau kurangi eksentrisitas.');},
 note:'Metode Shigley Tabel 9-1; fatigue tidak dicek. Untuk bending luar bidang lihat materi Las sudut.',
 svg:function(v,r){
  var bw=clamp(v.b*1.3,60,130), dh=clamp(v.d*1.2,80,150), cx=170, cy=135, x0=cx-bw/2, y0=cy-dh/2;
  var rect=v.pt==1?'<rect class="load" x="'+x0+'" y="'+y0+'" width="'+bw+'" height="'+dh+'" fill="none" stroke-width="3"/>':'<line class="load" x1="'+x0+'" y1="'+y0+'" x2="'+x0+'" y2="'+(y0+dh)+'" stroke-width="4"/><line class="load" x1="'+(x0+bw)+'" y1="'+y0+'" x2="'+(x0+bw)+'" y2="'+(y0+dh)+'" stroke-width="4"/>';
  var ex=clamp(v.e*0.7,40,120);
  return sv('<rect class="fl" x="'+(x0-6)+'" y="'+(y0-6)+'" width="'+(bw+12)+'" height="'+(dh+12)+'" fill-opacity=".25"/>'+rect+'<circle cx="'+cx+'" cy="'+cy+'" r="4" fill="var(--ink)"/>'+
   G('geometri',AD(x0,y0-18,x0+bw,y0-18)+T(cx,y0-24,'b = '+f(v.b),'td','middle')+AD(x0-18,y0,x0-18,y0+dh)+T(x0-24,cy,'d = '+f(v.d),'td','end'))+
   G('geser',AL(cx+ex,cy-56,cx+ex,cy-6)+T(cx+ex+8,cy-40,'F = '+f(v.F)+' N','tl')+AD(cx,cy+8,cx+ex,cy+8)+T(cx+ex/2,cy+24,'e','td','middle'))+
   G('torsi','<path class="load glow" d="M'+(cx-26)+' '+(cy+16)+' A30 30 0 1 1 '+(cx+26)+' '+(cy+16)+'" marker-end="url(#al)"/>'+T(cx,cy+60,'M = '+f(r.M/1000)+' N·m','tl','middle'))+
   G('kritis','<circle class="load glow" cx="'+(x0+bw)+'" cy="'+(y0+dh)+'" r="10"/>'+T(x0+bw+14,y0+dh+14,'τ<sub>R</sub> = '+f(r.tr)+' MPa','tl'))
  );}
});

// ===== 35. BANTALAN LANJUTAN =====
var VGT=[['VG 22',22,4.1],['VG 32',32,5.4],['VG 46',46,6.8],['VG 68',68,8.7],['VG 100',100,11.4],['VG 150',150,15],['VG 220',220,19]];
var REL=[['90 %',1],['95 %',.64],['96 %',.55],['97 %',.47],['98 %',.37],['99 %',.25]];
function nuAt(v40,v100,Tc){var y40=Math.log10(Math.log10(v40+0.7)), y100=Math.log10(Math.log10(v100+0.7)), B=(y40-y100)/(Math.log10(373.15)-Math.log10(313.15)); return Math.pow(10,Math.pow(10,y40+B*(Math.log10(313.15)-Math.log10(Tc+273.15))))-0.7;}
MODULES.push({
 id:'bantalan-lanjut', cat:'Penumpu & pegas', title:'Bantalan gelinding lanjutan (umur modifikasi)',
 summary:'Umur bantalan dengan pengaruh pelumasan, kontaminasi, dan keandalan (ISO 281, bola radial).',
 concept:'<p>Umur dasar L₁₀ mengasumsikan pelumasan ideal. Pada kenyataannya <b>kualitas oli</b> (rasio viskositas κ), <b>kebersihan</b> (faktor kontaminasi), dan <b>keandalan</b> yang diminta mengubah umur: <b>L<sub>nm</sub> = a₁·a<sub>ISO</sub>·L₁₀</b>. Oli kental yang cukup memisahkan permukaan logam sehingga a<sub>ISO</sub> > 1, sedangkan oli encer atau kotor menurunkannya.</p>',
 inputs:[
  {id:'d',label:'Diameter dalam d',unit:'mm',value:50,min:5},{id:'D',label:'Diameter luar D',unit:'mm',value:110,min:10},
  {id:'C',label:'Beban dinamis C',unit:'N',value:61800,min:1},{id:'C0',label:'Beban statis C₀',unit:'N',value:38000,min:1},{id:'Pu',label:'Batas lelah P<sub>u</sub>',unit:'N',value:1600,min:1},
  {id:'Fr',label:'Beban radial',unit:'N',value:4000,min:0},{id:'Fa',label:'Beban aksial',unit:'N',value:800,min:0},{id:'X',label:'X',unit:'–',value:1,min:0},{id:'Y',label:'Y',unit:'–',value:0,min:0},
  {id:'n',label:'Putaran',unit:'rpm',value:1500,min:1},{id:'vg',label:'Oli (ISO VG)',unit:'',value:3,options:sel(VGT,function(x){return x[0];})},{id:'T',label:'Suhu kerja',unit:'°C',value:70,min:20},
  {id:'ec',label:'Faktor kontaminasi η<sub>c</sub>',unit:'–',value:0.6,min:.1,hint:'1,0 bersih · 0,5–0,6 normal · 0,2–0,3 kotor'},{id:'rl',label:'Keandalan',unit:'',value:0,options:sel(REL,function(x){return x[0];})},
  {id:'Lreq',label:'Umur diminta',unit:'jam',value:20000,min:1},{id:'dnl',label:'Batas n·d<sub>m</sub>',unit:'mm/min',value:500000,min:1}],
 steps:[
  {title:'Rasio viskositas κ',hl:['viskositas'],cap:'Oli harus cukup kental pada suhu kerja.',
   why:'Viskositas oli pada suhu kerja dihitung dengan persamaan Walther dari dua titik (40 dan 100 °C). Viskositas minimum ν₁ tergantung diameter rata-rata dan putaran. κ = ν/ν₁ ≥ 1 diinginkan.',
   rows:[row('dm','d<sub>m</sub>','Diameter rata-rata','(d + D)/2',function(v){return '('+f(v.d)+' + '+f(v.D)+')/2';},function(v){return (v.d+v.D)/2;},'mm'),
    row('nu','ν','Viskositas oli pada T','Walther: log log(ν+0,7) = A − B log T',function(v){return VGT[v.vg][0]+' pada '+f(v.T)+' °C';},function(v){return nuAt(VGT[v.vg][1],VGT[v.vg][2],v.T);},'mm²/s'),
    row('nu1','ν₁','Viskositas minimum','n<1000: 45000 n<sup>−0,83</sup> d<sub>m</sub><sup>−0,5</sup> · n≥1000: 4500 n<sup>−0,5</sup> d<sub>m</sub><sup>−0,5</sup>',function(v,r){return v.n<1000?'45000 × '+f(v.n)+'<sup>−0,83</sup> × '+f(r.dm)+'<sup>−0,5</sup>':'4500 × '+f(v.n)+'<sup>−0,5</sup> × '+f(r.dm)+'<sup>−0,5</sup>';},function(v,r){return v.n<1000?45000*Math.pow(v.n,-0.83)*Math.pow(r.dm,-0.5):4500*Math.pow(v.n,-0.5)*Math.pow(r.dm,-0.5);},'mm²/s'),
    row('ka','κ','Rasio viskositas','ν / ν₁',function(v,r){return f(r.nu)+' / '+f(r.nu1);},function(v,r){return r.nu/r.nu1;},'–')]},
  {title:'Umur dasar L₁₀',hl:['umur'],cap:'Umur dasar tanpa koreksi pelumasan.',
   why:'Beban ekuivalen P = X·F<sub>r</sub> + Y·F<sub>a</sub>; L₁₀ = (C/P)³ juta putaran.',
   rows:[row('P','P','Beban ekuivalen','X·F<sub>r</sub> + Y·F<sub>a</sub>',function(v){return f(v.X)+' × '+f(v.Fr)+' + '+f(v.Y)+' × '+f(v.Fa);},function(v){return v.X*v.Fr+v.Y*v.Fa;},'N'),
    row('L10','L₁₀','Umur dasar','(C/P)³',function(v,r){return '('+f(v.C)+' / '+f(r.P)+')³';},function(v,r){return Math.pow(v.C/r.P,3);},'juta putaran'),
    row('L10h','L<sub>10h</sub>','Umur dasar (jam)','L₁₀·10⁶ / (60 n)',function(v,r){return f(r.L10)+' × 10⁶ / (60 × '+f(v.n)+')';},function(v,r){return r.L10*1e6/(60*v.n);},'jam')]},
  {title:'Faktor a<sub>ISO</sub> dan umur modifikasi',hl:['umur'],cap:'Pelumasan baik memperpanjang umur.',
   why:'Faktor keandalan a₁ dari tabel. a<sub>ISO</sub> dihitung dari κ (dibatasi 0,5–4) dan rasio η<sub>c</sub>P<sub>u</sub>/P: a<sub>ISO</sub> = 0,1·[1 − B·(η<sub>c</sub>P<sub>u</sub>/P)<sup>1/3</sup>]<sup>−9,3</sup>, dengan B = (2,5671 − 2,2649/κ<sup>0,054381</sup>)<sup>0,83</sup>. Persamaan ini perkiraan; verifikasi dengan kalkulator pabrik.',
   rows:[row('a1','a₁','Faktor keandalan','data tabel',function(v){return REL[v.rl][0]+' → '+f(REL[v.rl][1]);},function(v){return REL[v.rl][1];},'–'),
    row('kk','κ','κ dipakai (0,5–4)','min(4 ; max(0,5 ; κ))',function(v,r){return 'min(4 ; max(0,5 ; '+f(r.ka)+'))';},function(v,r){return Math.min(4,Math.max(0.5,r.ka));},'–'),
    row('bs','B','Basis','(2,5671 − 2,2649 / κ<sup>0,054381</sup>)<sup>0,83</sup>',function(v,r){return '(2,5671 − 2,2649 / '+f(r.kk)+'<sup>0,054381</sup>)<sup>0,83</sup>';},function(v,r){return Math.pow(Math.max(0,2.5671-2.2649/Math.pow(r.kk,0.054381)),0.83);},'–'),
    row('aI','a<sub>ISO</sub>','Faktor a<sub>ISO</sub>','0,1·[1 − B(η<sub>c</sub>P<sub>u</sub>/P)<sup>1/3</sup>]<sup>−9,3</sup>',function(v,r){return '0,1 × [1 − '+f(r.bs)+' × ('+f(v.ec)+' × '+f(v.Pu)+' / '+f(r.P)+')<sup>1/3</sup>]<sup>−9,3</sup>';},function(v,r){var q=1-r.bs*Math.pow(v.ec*v.Pu/r.P,1/3);return q>0?Math.min(50,0.1*Math.pow(q,-9.3)):50;},'–'),
    row('Lnm','L<sub>nm</sub>','Umur modifikasi','a₁·a<sub>ISO</sub>·L₁₀',function(v,r){return f(r.a1)+' × '+f(r.aI)+' × '+f(r.L10);},function(v,r){return r.a1*r.aI*r.L10;},'juta putaran'),
    row('Lnmh','L<sub>nmh</sub>','Umur modifikasi (jam)','L<sub>nm</sub>·10⁶ / (60 n)',function(v,r){return f(r.Lnm)+' × 10⁶ / (60 × '+f(v.n)+')';},function(v,r){return r.Lnm*1e6/(60*v.n);},'jam')]},
  {title:'Keamanan statis & kecepatan',hl:['statis'],cap:'Bantalan juga tidak boleh terbebani statis berlebih.',
   why:'P₀ = maks(F<sub>r</sub> ; 0,6F<sub>r</sub>+0,5F<sub>a</sub>); faktor keamanan statis s₀ = C₀/P₀ (≥ 1,5–2). Batas kecepatan: n·d<sub>m</sub>.',
   rows:[row('P0','P₀','Beban statis ekuivalen','maks(F<sub>r</sub> ; 0,6F<sub>r</sub>+0,5F<sub>a</sub>)',function(v){return 'maks('+f(v.Fr)+' ; '+f(0.6*v.Fr+0.5*v.Fa)+')';},function(v){return Math.max(v.Fr,0.6*v.Fr+0.5*v.Fa);},'N'),
    row('s0','s₀','Faktor keamanan statis','C₀ / P₀',function(v,r){return f(v.C0)+' / '+f(r.P0);},function(v,r){return v.C0/r.P0;},'–'),
    row('dn','n·d<sub>m</sub>','Faktor kecepatan','n × d<sub>m</sub>',function(v,r){return f(v.n)+' × '+f(r.dm);},function(v,r){return v.n*r.dm;},'mm/min')]}
 ],
 checks:[chk('Umur modifikasi ≥ umur diminta',function(v,r){return r.Lnmh>=v.Lreq;},function(v,r){return f(r.Lnmh)+' jam vs '+f(v.Lreq)+' jam.';}),
  chk('κ ≥ 1',function(v,r){return r.ka>=1;},function(v,r){return 'κ = '+f(r.ka)+'.';}),
  chk('Statis s₀ ≥ 1,5',function(v,r){return r.s0>=1.5;},function(v,r){return 's₀ = '+f(r.s0)+'.';}),
  chk('Kecepatan ≤ batas',function(v,r){return r.dn<=v.dnl;},function(v,r){return 'n·d<sub>m</sub> = '+f(r.dn)+' ≤ '+f(v.dnl)+'.';})],
 conclude:function(v,r,ok){return 'κ = <b>'+f(r.ka)+'</b>, a<sub>ISO</sub> = <b>'+f(r.aI)+'</b>, umur modifikasi <b>'+f(r.Lnmh)+' jam</b> (dasar '+f(r.L10h)+' jam). '+(ok?'Memenuhi.':'Periksa butir yang gagal.');},
 note:'Persamaan a<sub>ISO</sub> untuk bantalan bola radial (perkiraan). Bantalan rol, tirus, dan aksial memakai koefisien lain.',
 svg:function(v,r){
  var cx=130, cy=130, bw=Math.min(r.ka,4)/4*140, ref=1/4*140;
  var l1=Math.min(r.L10h,r.Lnmh)>0?r.L10h:1, mx=Math.max(r.L10h,r.Lnmh,v.Lreq);
  return sv('<circle class="fl" cx="'+cx+'" cy="'+cy+'" r="80" fill-opacity=".5"/><circle cx="'+cx+'" cy="'+cy+'" r="60" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.6"/><circle class="fl" cx="'+cx+'" cy="'+cy+'" r="44"/><circle cx="'+cx+'" cy="'+cy+'" r="26" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.6"/>'+
   G('viskositas','<circle class="dim glow" cx="'+cx+'" cy="'+cy+'" r="52" stroke-dasharray="3 3"/>'+T(cx,cy+98,'oli '+VGT[v.vg][0]+' · ν = '+f(r.nu)+' mm²/s','td','middle')+
     '<rect class="hatch glow" x="250" y="60" width="'+bw+'" height="14"/><line class="load" x1="'+(250+ref)+'" y1="52" x2="'+(250+ref)+'" y2="82"/>'+T(250,50,'κ = '+f(r.ka),'td')+T(250+ref,92,'κ = 1','tl','middle'))+
   G('umur','<rect class="fl glow" x="250" y="130" width="'+(r.L10h/mx*140)+'" height="14"/><rect class="hatch glow" x="250" y="154" width="'+(r.Lnmh/mx*140)+'" height="14"/><line class="load" x1="'+(250+v.Lreq/mx*140)+'" y1="122" x2="'+(250+v.Lreq/mx*140)+'" y2="176"/>'+T(250,124,'L₁₀h','td')+T(250,186,'L<sub>nmh</sub> = '+f(r.Lnmh)+' jam','tl')+T(250+v.Lreq/mx*140,116,'diminta','tl','middle'))+
   G('statis','<text x="250" y="230" class="tl">s₀ = '+f(r.s0)+'</text>'+AL(cx,cy+90,cx,cy+44))
  );}
});

// ===== 36. PELUMASAN =====
var KT=[['Bola alur dalam / sudut',10],['Rol silinder',5],['Rol tirus / aksial',1]];
MODULES.push({
 id:'pelumasan', cat:'Penumpu & pegas', title:'Pelumasan bantalan',
 summary:'Menentukan interval pelumasan gemuk, memilih ISO VG oli, dan menghitung aliran oli pendingin.',
 concept:'<p><b>Gemuk</b> memiliki umur terbatas: makin tinggi putaran dan suhu, makin sering perlu diisi ulang. <b>Oli</b> dipilih dengan <b>ISO VG</b> yang memberi rasio viskositas κ cukup pada suhu kerja. Pada oli sirkulasi, oli juga berfungsi <b>membawa panas gesek</b> keluar dari bantalan.</p>',
 inputs:[
  {id:'d',label:'Diameter dalam d',unit:'mm',value:50,min:5},{id:'D',label:'Diameter luar D',unit:'mm',value:110,min:10},{id:'B',label:'Lebar B',unit:'mm',value:27,min:1},
  {id:'Fr',label:'Beban radial',unit:'N',value:4000,min:0},{id:'n',label:'Putaran',unit:'rpm',value:1500,min:1},{id:'T',label:'Suhu kerja',unit:'°C',value:70,min:20},
  {id:'ty',label:'Tipe bantalan',unit:'',value:0,options:sel(KT,function(x){return x[0];})},{id:'kt',label:'Target κ',unit:'–',value:1.5,min:.5},
  {id:'mu',label:'Koef. gesek',unit:'–',value:0.0015,min:.0005},{id:'dT',label:'Kenaikan suhu oli diizinkan',unit:'K',value:10,min:1},
  {id:'rho',label:'Massa jenis oli',unit:'kg/m³',value:870,min:500},{id:'cp',label:'Kalor jenis oli',unit:'J/kg·K',value:2000,min:1000}],
 steps:[
  {title:'Interval pelumasan ulang gemuk',hl:['gemuk'],cap:'Gemuk menua lebih cepat pada putaran dan suhu tinggi.',
   why:'Rumus SKF: t<sub>f</sub> = K·(14·10⁶/(n·√d) − 4d) jam. Setiap kenaikan 15 °C di atas 70 °C, interval kira-kira dibagi dua. Jumlah gemuk tiap pengisian G = 0,005·D·B.',
   rows:[row('Kt','K','Faktor tipe','data tipe bantalan',function(v){return KT[v.ty][0]+' → '+f(KT[v.ty][1]);},function(v){return KT[v.ty][1];},'–'),
    row('tf0','t<sub>f,70</sub>','Interval pada ≤ 70 °C','K·(14·10⁶/(n√d) − 4d)',function(v,r){return f(r.Kt)+' × (14·10⁶ / ('+f(v.n)+' × √'+f(v.d)+') − 4 × '+f(v.d)+')';},function(v,r){return Math.max(0,r.Kt*(14e6/(v.n*Math.sqrt(v.d))-4*v.d));},'jam'),
    row('tf','t<sub>f</sub>','Interval pada suhu kerja','× 0,5<sup>(T−70)/15</sup>',function(v,r){return f(r.tf0)+(v.T>70?' × 0,5<sup>('+f(v.T)+'−70)/15</sup>':' (T ≤ 70 °C)');},function(v,r){return r.tf0*(v.T>70?Math.pow(0.5,(v.T-70)/15):1);},'jam'),
    row('G','G','Gemuk per pengisian','0,005 · D · B',function(v){return '0,005 × '+f(v.D)+' × '+f(v.B);},function(v){return 0.005*v.D*v.B;},'g')]},
  {title:'Memilih ISO VG oli',hl:['oli'],cap:'Pilih VG terkecil yang memenuhi target κ.',
   why:'ν₁ dihitung dari diameter rata-rata dan putaran. Untuk tiap ISO VG, viskositas pada suhu kerja dihitung (Walther) lalu κ = ν/ν₁; dipilih VG terkecil dengan κ ≥ target.',
   rows:[row('dm','d<sub>m</sub>','Diameter rata-rata','(d + D)/2',function(v){return '('+f(v.d)+' + '+f(v.D)+')/2';},function(v){return (v.d+v.D)/2;},'mm'),
    row('nu1','ν₁','Viskositas minimum','45000 n<sup>−0,83</sup> d<sub>m</sub><sup>−0,5</sup> (n<1000) · 4500 n<sup>−0,5</sup> d<sub>m</sub><sup>−0,5</sup>',function(v,r){return v.n<1000?'45000 × '+f(v.n)+'<sup>−0,83</sup> × '+f(r.dm)+'<sup>−0,5</sup>':'4500 × '+f(v.n)+'<sup>−0,5</sup> × '+f(r.dm)+'<sup>−0,5</sup>';},function(v,r){return v.n<1000?45000*Math.pow(v.n,-0.83)*Math.pow(r.dm,-0.5):4500*Math.pow(v.n,-0.5)*Math.pow(r.dm,-0.5);},'mm²/s'),
    row('vgr','VG','Rekomendasi ISO VG','VG terkecil dengan κ ≥ target',function(v,r){var s='';VGT.forEach(function(x){s+=x[0]+': κ='+f(nuAt(x[1],x[2],v.T)/r.nu1)+'; ';});return s;},function(v,r){for(var i=0;i<VGT.length;i++) if(nuAt(VGT[i][1],VGT[i][2],v.T)/r.nu1>=v.kt) return VGT[i][1];return NaN;},'')]},
  {title:'Oli sirkulasi: panas gesek & aliran',hl:['pendinginan'],cap:'Oli membawa panas gesek keluar dari bantalan.',
   why:'Torsi gesek M = ½·μ·P·d, daya gesek = M·ω. Aliran oli yang diperlukan untuk menahan kenaikan suhu ΔT: Q = P<sub>gesek</sub> / (ρ·c<sub>p</sub>·ΔT).',
   rows:[row('M','M','Torsi gesek','½ μ F<sub>r</sub> d / 1000',function(v){return '½ × '+f(v.mu)+' × '+f(v.Fr)+' × '+f(v.d)+' / 1000';},function(v){return 0.5*v.mu*v.Fr*v.d/1000;},'N·m'),
    row('Pl','P<sub>gesek</sub>','Daya gesek','M · 2π · n / 60',function(v,r){return f(r.M)+' × 2π × '+f(v.n)+' / 60';},function(v,r){return r.M*2*PI*v.n/60;},'W'),
    row('Q','Q','Aliran oli diperlukan','P / (ρ c<sub>p</sub> ΔT) × 60000',function(v,r){return f(r.Pl)+' / ('+f(v.rho)+' × '+f(v.cp)+' × '+f(v.dT)+') × 60000';},function(v,r){return r.Pl/(v.rho*v.cp*v.dT)*60000;},'L/min')]}
 ],
 checks:[chk('Ada ISO VG yang memenuhi κ target',function(v,r){return isFinite(r.vgr);},function(v,r){return isFinite(r.vgr)?'Rekomendasi ISO VG '+f(r.vgr)+'.':'Tidak ada VG dalam tabel yang memenuhi; naikkan VG atau turunkan suhu.';}),
  chk('Interval gemuk ≥ 2000 jam',function(v,r){return r.tf>=2000;},function(v,r){return 't<sub>f</sub> = '+f(r.tf)+' jam.';})],
 conclude:function(v,r,ok){return 'Isi ulang gemuk tiap <b>'+f(r.tf)+' jam</b> sebanyak <b>'+f(r.G)+' g</b>; oli disarankan <b>ISO VG '+f(r.vgr)+'</b>; aliran pendingin <b>'+f(r.Q)+' L/min</b>. '+(ok?'Memenuhi.':'Periksa butir yang gagal.');},
 note:'Interval gemuk rumus SKF (perkiraan). Nilai ν₄₀ dan ν₁₀₀ tiap VG adalah nilai tipikal.',
 svg:function(v,r){
  var cx=130, cy=130;
  return sv('<circle class="fl" cx="'+cx+'" cy="'+cy+'" r="80" fill-opacity=".5"/><circle cx="'+cx+'" cy="'+cy+'" r="56" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.6"/><circle class="fl" cx="'+cx+'" cy="'+cy+'" r="40"/><circle cx="'+cx+'" cy="'+cy+'" r="22" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.6"/>'+
   G('gemuk','<rect class="hatch glow" x="'+(cx-8)+'" y="'+(cy-100)+'" width="16" height="18"/><circle class="dim glow" cx="'+cx+'" cy="'+(cy-106)+'" r="5"/>'+T(cx+14,cy-100,'nipel gemuk','td')+T(cx,cy+112,'isi ulang tiap '+f(r.tf)+' jam · '+f(r.G)+' g','td','middle'))+
   G('oli','<path class="dim glow" d="M240 40 L240 70 L300 70" marker-end="url(#ad)"/><rect class="fl glow" x="300" y="56" width="90" height="28"/>'+T(345,74,'ISO VG '+f(r.vgr),'td','middle')+T(245,36,'oli','td'))+
   G('pendinginan','<path class="load glow" d="M240 160 L330 160" marker-end="url(#al)"/><path class="load glow" d="M240 190 L330 190" marker-end="url(#al)"/>'+T(285,150,'Q = '+f(r.Q)+' L/min','tl','middle')+T(285,210,'P gesek = '+f(r.Pl)+' W','tl','middle'))
  );}
});

// ===== 37. GETARAN =====
MODULES.push({
 id:'getaran', cat:'Dasar perhitungan', title:'Getaran (1 DOF) & isolator',
 summary:'Frekuensi alami, resonansi, transmisibilitas, dan perancangan isolator getaran mesin.',
 concept:'<p>Mesin di atas pegas/karet dapat dimodelkan sebagai <b>massa–pegas–peredam</b>. Jika frekuensi gangguan mendekati <b>frekuensi alami</b>, terjadi <b>resonansi</b> (amplitudo membesar). Isolator baru efektif bila frekuensi gangguan <b>jauh di atas</b> frekuensi alami (r > √2); gaya yang diteruskan ke pondasi dinyatakan oleh <b>transmisibilitas</b>.</p>',
 inputs:[
  {id:'m',label:'Massa m',unit:'kg',value:500,min:.1},{id:'k',label:'Kekakuan k',unit:'N/mm',value:2000,min:.01},{id:'ze',label:'Rasio redaman ζ',unit:'–',value:0.05,min:0},
  {id:'n',label:'Putaran gangguan',unit:'rpm',value:1500,min:1},{id:'U',label:'Ketidakseimbangan U = m·e',unit:'g·mm',value:5000,min:0},{id:'Fa',label:'Gaya eksitasi tambahan',unit:'N',value:0,min:0},
  {id:'tg',label:'Target efisiensi isolasi',unit:'–',value:0.8,min:.1}],
 steps:[
  {title:'Frekuensi alami',hl:['sistem'],cap:'Sistem bergetar bebas pada frekuensi alami <b>ω<sub>n</sub></b>.',
   why:'ω<sub>n</sub> = √(k/m). Defleksi statis δ = m·g/k. Putaran resonansi = ω<sub>n</sub>·60/(2π).',
   rows:[row('wn','ω<sub>n</sub>','Frekuensi alami','√(k·1000/m)',function(v){return '√('+f(v.k)+' × 1000 / '+f(v.m)+')';},function(v){return Math.sqrt(v.k*1000/v.m);},'rad/s'),
    row('fn','f<sub>n</sub>','Frekuensi alami','ω<sub>n</sub> / (2π)',function(v,r){return f(r.wn)+' / (2π)';},function(v,r){return r.wn/(2*PI);},'Hz'),
    row('nn','n<sub>res</sub>','Putaran resonansi','ω<sub>n</sub>·60/(2π)',function(v,r){return f(r.wn)+' × 60 / (2π)';},function(v,r){return r.wn*60/(2*PI);},'rpm'),
    row('dst','δ<sub>st</sub>','Defleksi statis','m g / k',function(v){return f(v.m)+' × 9,81 / ('+f(v.k)+' × 1000) × 1000';},function(v){return v.m*9.81/(v.k*1000)*1000;},'mm')]},
  {title:'Respons terhadap gangguan',hl:['respons'],cap:'Amplitudo bergantung rasio frekuensi <b>r</b> dan redaman.',
   why:'r = ω/ω<sub>n</sub>. Gaya eksitasi dari ketidakseimbangan F₀ = U·ω² (U dalam kg·m). Faktor magnifikasi D = 1/√((1−r²)² + (2ζr)²). Amplitudo X = F₀/k × D.',
   rows:[row('w','ω','Frekuensi gangguan','2π n / 60',function(v){return '2π × '+f(v.n)+' / 60';},function(v){return 2*PI*v.n/60;},'rad/s'),
    row('r','r','Rasio frekuensi','ω / ω<sub>n</sub>',function(v,r){return f(r.w)+' / '+f(r.wn);},function(v,r){return r.w/r.wn;},'–'),
    row('F0','F₀','Gaya eksitasi','U·ω² + F<sub>a</sub>',function(v,r){return f(v.U/1e6)+' × '+f(r.w)+'² + '+f(v.Fa);},function(v,r){return v.U/1e6*r.w*r.w+v.Fa;},'N'),
    row('Dd','D','Faktor magnifikasi','1/√((1−r²)² + (2ζr)²)',function(v,r){return '1/√((1−'+f(r.r)+'²)² + (2 × '+f(v.ze)+' × '+f(r.r)+')²)';},function(v,r){return 1/Math.sqrt(Math.pow(1-r.r*r.r,2)+Math.pow(2*v.ze*r.r,2));},'–'),
    row('X','X','Amplitudo','F₀/(k·1000) · D · 1000',function(v,r){return f(r.F0)+' / ('+f(v.k)+' × 1000) × '+f(r.Dd)+' × 1000';},function(v,r){return r.F0/(v.k*1000)*r.Dd*1000;},'mm')]},
  {title:'Transmisibilitas & efisiensi isolasi',hl:['isolasi'],cap:'Gaya yang diteruskan ke pondasi.',
   why:'T = √(1+(2ζr)²) × D. Gaya ke pondasi = T·F₀; efisiensi isolasi = 1 − T.',
   rows:[row('Tr','T','Transmisibilitas','√(1+(2ζr)²)·D',function(v,r){return '√(1+(2 × '+f(v.ze)+' × '+f(r.r)+')²) × '+f(r.Dd);},function(v,r){return Math.sqrt(1+Math.pow(2*v.ze*r.r,2))*r.Dd;},'–'),
    row('Ft','F<sub>T</sub>','Gaya ke pondasi','T·F₀',function(v,r){return f(r.Tr)+' × '+f(r.F0);},function(v,r){return r.Tr*r.F0;},'N'),
    row('iso','η<sub>iso</sub>','Efisiensi isolasi','1 − T',function(v,r){return '1 − '+f(r.Tr);},function(v,r){return Math.max(0,1-r.Tr);},'–')]},
  {title:'Merancang isolator (target)',hl:['isolasi','sistem'],cap:'Cari kekakuan maksimum agar target isolasi tercapai.',
   why:'Tanpa redaman, T = 1/(r²−1). Untuk target efisiensi η: r = √(1 + 1/(1−η)). Frekuensi alami maksimum f<sub>n</sub> = f/r, dan k<sub>maks</sub> = m(2πf<sub>n</sub>)².',
   rows:[row('rq','r<sub>perlu</sub>','Rasio frekuensi perlu','√(1 + 1/(1−η))',function(v){return '√(1 + 1/(1−'+f(v.tg)+'))';},function(v){return Math.sqrt(1+1/(1-v.tg));},'–'),
    row('fq','f<sub>n,maks</sub>','Frekuensi alami maksimum','(n/60) / r<sub>perlu</sub>',function(v,r){return f(v.n/60)+' / '+f(r.rq);},function(v,r){return v.n/60/r.rq;},'Hz'),
    row('kq','k<sub>maks</sub>','Kekakuan maksimum','m(2πf<sub>n</sub>)² / 1000',function(v,r){return f(v.m)+' × (2π × '+f(r.fq)+')² / 1000';},function(v,r){return v.m*Math.pow(2*PI*r.fq,2)/1000;},'N/mm')]}
 ],
 checks:[chk('Jauh dari resonansi (r < 0,7 atau r > 1,4)',function(v,r){return r.r<0.7||r.r>1.4;},function(v,r){return 'r = '+f(r.r)+'.';}),
  chk('Target isolasi tercapai',function(v,r){return r.iso>=v.tg;},function(v,r){return 'η = '+f(r.iso)+' vs target '+f(v.tg)+'.';})],
 conclude:function(v,r,ok){return 'f<sub>n</sub> = <b>'+f(r.fn)+' Hz</b>, r = <b>'+f(r.r)+'</b>, gaya ke pondasi <b>'+f(r.Ft)+' N</b> (isolasi '+f(r.iso*100)+'%). '+(ok?'Isolator memadai.':'Turunkan kekakuan (k ≤ '+f(r.kq)+' N/mm).');},
 note:'Model 1 DOF dengan eksitasi harmonik. Untuk poros lihat materi Poros luwes.',
 svg:function(v,r){
  var px=240, py=50, pw=150, ph=110, pts='', maxT=4;
  for(var i=0;i<=60;i++){var x=i/60*3, Dd=1/Math.sqrt(Math.pow(1-x*x,2)+Math.pow(2*v.ze*x,2)), Tt=Math.sqrt(1+Math.pow(2*v.ze*x,2))*Dd; pts+=(i?'L':'M')+(px+x/3*pw)+' '+(py+ph-Math.min(Tt,maxT)/maxT*ph)+' ';}
  var rx=px+Math.min(r.r,3)/3*pw, ry=py+ph-Math.min(r.Tr,maxT)/maxT*ph;
  return sv('<rect class="fl" x="60" y="40" width="110" height="60" fill-opacity=".7"/>'+
   G('sistem','<path class="ln glow" d="M95 100 l0 14 l-10 8 l20 12 l-20 12 l20 12 l-10 8 l0 14" fill="none"/><path class="ln glow" d="M135 100 l0 30 M125 130 h20 M125 148 h20 M135 148 l0 40" fill="none"/>'+T(115,70,'m = '+f(v.m)+' kg','tl','middle')+T(75,210,'k','td','end')+T(150,210,'c','td')+'<rect class="hatch" x="60" y="190" width="110" height="12"/>'+T(115,232,'f<sub>n</sub> = '+f(r.fn)+' Hz','td','middle'))+
   '<line class="thin" x1="'+px+'" y1="'+(py+ph)+'" x2="'+(px+pw)+'" y2="'+(py+ph)+'"/><line class="thin" x1="'+px+'" y1="'+py+'" x2="'+px+'" y2="'+(py+ph)+'"/>'+
   G('respons','<path class="dim glow" d="'+pts+'" stroke-width="2"/>'+T(px,py-8,'T','td')+T(px+pw,py+ph+14,'r = ω/ω<sub>n</sub>','td','end'))+
   G('isolasi','<circle class="load glow" cx="'+rx+'" cy="'+ry+'" r="6"/>'+T(rx,ry-12,'T = '+f(r.Tr),'tl','middle')+'<line class="load" x1="'+(px+1.414/3*pw)+'" y1="'+py+'" x2="'+(px+1.414/3*pw)+'" y2="'+(py+ph)+'" stroke-dasharray="3 3"/>'+T(px+1.414/3*pw+4,py+10,'√2','tl'))
  );}
});

// ===== 38. BEJANA TEKAN =====
var MATV=[['SA-516 Gr 70',138],['SA-285 Gr C',108],['SA-240 304',138],['SA-106 Gr B',118]], HEADS=['Elips 2:1','Setengah bola','Torispherical (L = D)'];
MODULES.push({
 id:'bejana-tekan', cat:'Dasar perhitungan', title:'Bejana tekan & tangki',
 summary:'Tebal shell dan head (ASME VIII Div.1), MAWP, tekanan uji, dan tebal dasar tangki atmosferik (API 650).',
 concept:'<p>Dinding bejana tekan menahan tekanan dari dalam. Pada silinder, tegangan <b>keliling</b> (hoop) dua kali tegangan <b>memanjang</b>, jadi <b>tegangan keliling menentukan</b> tebal shell. Faktor <b>efisiensi las E</b> mengurangi kekuatan di sambungan, dan <b>corrosion allowance</b> menambah tebal cadangan. <b>MAWP</b> adalah tekanan kerja maksimum yang masih diizinkan bila tebal sudah ditetapkan.</p>',
 inputs:[
  {id:'P',label:'Tekanan desain',unit:'MPa',value:1.5,min:0},{id:'D',label:'Diameter dalam',unit:'mm',value:1200,min:50},{id:'Lt',label:'Panjang tangent–tangent',unit:'mm',value:3000,min:0},
  {id:'mt',label:'Bahan',unit:'',value:0,options:sel(MATV,function(x){return x[0]+' (S '+x[1]+' MPa)';})},{id:'hd',label:'Tipe head',unit:'',value:0,options:sel(HEADS,function(x){return x;})},
  {id:'E',label:'Efisiensi las E',unit:'–',value:0.85,min:.5},{id:'CA',label:'Corrosion allowance',unit:'mm',value:3,min:0},{id:'ta',label:'Tebal pelat terpasang',unit:'mm',value:12,min:1},
  {id:'Dk',label:'Diameter tangki',unit:'m',value:10,min:1},{id:'Hk',label:'Tinggi cairan',unit:'m',value:12,min:.5},{id:'Gc',label:'Berat jenis cairan',unit:'–',value:1,min:.5},
  {id:'Sd',label:'Tegangan desain tangki Sd',unit:'MPa',value:160,min:50},{id:'St',label:'Tegangan uji St',unit:'MPa',value:171,min:50},{id:'CAk',label:'CA tangki',unit:'mm',value:1.5,min:0}],
 steps:[
  {title:'Tebal shell silinder',hl:['shell'],cap:'Tegangan keliling menentukan tebal shell.',
   why:'t = P·R / (S·E − 0,6P) (keliling) dan t = P·R / (2S·E + 0,4P) (memanjang); dipakai yang terbesar lalu ditambah CA.',
   rows:[row('S','S','Tegangan izin bahan','data bahan',function(v){return MATV[v.mt][0]+' → '+f(MATV[v.mt][1]);},function(v){return MATV[v.mt][1];},'MPa'),
    row('R','R','Radius dalam','D/2',function(v){return f(v.D)+'/2';},function(v){return v.D/2;},'mm'),
    row('tc','t<sub>c</sub>','Tebal (keliling)','P R / (S E − 0,6 P)',function(v,r){return f(v.P)+' × '+f(r.R)+' / ('+f(r.S)+' × '+f(v.E)+' − 0,6 × '+f(v.P)+')';},function(v,r){return v.P*r.R/(r.S*v.E-0.6*v.P);},'mm'),
    row('tl','t<sub>l</sub>','Tebal (memanjang)','P R / (2 S E + 0,4 P)',function(v,r){return f(v.P)+' × '+f(r.R)+' / (2 × '+f(r.S)+' × '+f(v.E)+' + 0,4 × '+f(v.P)+')';},function(v,r){return v.P*r.R/(2*r.S*v.E+0.4*v.P);},'mm'),
    row('ts','t<sub>shell</sub>','Tebal shell diperlukan','maks(t<sub>c</sub>, t<sub>l</sub>) + CA',function(v,r){return 'maks('+f(r.tc)+' ; '+f(r.tl)+') + '+f(v.CA);},function(v,r){return Math.max(r.tc,r.tl)+v.CA;},'mm')]},
  {title:'Tebal head',hl:['head'],cap:'Bentuk head mempengaruhi tebal yang diperlukan.',
   why:'Elips 2:1: t = P·D/(2SE−0,2P). Setengah bola: t = P·R/(2SE−0,2P). Torispherical (L=D): t = 0,885·P·D/(SE−0,1P). Ditambah CA.',
   rows:[row('th','t<sub>head</sub>','Tebal head diperlukan','sesuai tipe + CA',function(v,r){return HEADS[v.hd];},function(v,r){var S=r.S,P=v.P,E=v.E; return [P*v.D/(2*S*E-0.2*P),P*r.R/(2*S*E-0.2*P),0.885*P*v.D/(S*E-0.1*P)][v.hd]+v.CA;},'mm')]},
  {title:'MAWP & tekanan uji',hl:['mawp'],cap:'Dengan tebal terpasang, tekanan maksimum yang diizinkan dihitung.',
   why:'Tebal bersih = tebal terpasang − CA. MAWP shell = S·E·t/(R+0,6t); head sesuai tipe. MAWP bejana = yang terkecil. Tekanan uji hidrostatik ≈ 1,3 × MAWP.',
   rows:[row('tn','t<sub>net</sub>','Tebal bersih','t<sub>terpasang</sub> − CA',function(v){return f(v.ta)+' − '+f(v.CA);},function(v){return v.ta-v.CA;},'mm'),
    row('Ps','P<sub>shell</sub>','MAWP shell','S E t / (R + 0,6 t)',function(v,r){return f(r.S)+' × '+f(v.E)+' × '+f(r.tn)+' / ('+f(r.R)+' + 0,6 × '+f(r.tn)+')';},function(v,r){return r.S*v.E*r.tn/(r.R+0.6*r.tn);},'MPa'),
    row('Ph','P<sub>head</sub>','MAWP head','sesuai tipe',function(v){return HEADS[v.hd];},function(v,r){var S=r.S,E=v.E,t=r.tn; return [2*S*E*t/(v.D+0.2*t),2*S*E*t/(r.R+0.2*t),S*E*t/(0.885*v.D+0.1*t)][v.hd];},'MPa'),
    row('Pm','MAWP','MAWP bejana','min(P<sub>shell</sub>, P<sub>head</sub>)',function(v,r){return 'min('+f(r.Ps)+' ; '+f(r.Ph)+')';},function(v,r){return Math.min(r.Ps,r.Ph);},'MPa'),
    row('Pt','P<sub>uji</sub>','Tekanan uji hidrostatik','1,3 × MAWP',function(v,r){return '1,3 × '+f(r.Pm);},function(v,r){return 1.3*r.Pm;},'MPa'),
    row('V','V','Volume dalam','π D²/4·L<sub>t</sub> + 2×head',function(v){return 'shell + 2 head';},function(v){return (PI*v.D*v.D/4*v.Lt+2*[PI*Math.pow(v.D,3)/24,PI*Math.pow(v.D,3)/12,0.0809*Math.pow(v.D,3)][v.hd])/1e6;},'L')]},
  {title:'Tangki atmosferik (API 650)',hl:['tangki'],cap:'Tekanan hidrostatik terbesar di dasar tangki.',
   why:'Metode 1-foot: t<sub>d</sub> = 4,9·D(H−0,3)·G / S<sub>d</sub> + CA, t<sub>t</sub> = 4,9·D(H−0,3) / S<sub>t</sub>. Dipakai maksimum dengan tebal minimum nominal API.',
   rows:[row('td','t<sub>d</sub>','Tebal desain','4,9 D (H−0,3) G / S<sub>d</sub> + CA',function(v){return '4,9 × '+f(v.Dk)+' × ('+f(v.Hk)+' − 0,3) × '+f(v.Gc)+' / '+f(v.Sd)+' + '+f(v.CAk);},function(v){return 4.9*v.Dk*(v.Hk-0.3)*v.Gc/v.Sd+v.CAk;},'mm'),
    row('tt','t<sub>t</sub>','Tebal uji','4,9 D (H−0,3) / S<sub>t</sub>',function(v){return '4,9 × '+f(v.Dk)+' × ('+f(v.Hk)+' − 0,3) / '+f(v.St);},function(v){return 4.9*v.Dk*(v.Hk-0.3)/v.St;},'mm'),
    row('tmn','t<sub>min</sub>','Tebal minimum nominal API','D<15→5 · 15–36→6 · 36–60→8 · >60→10',function(v){return 'D = '+f(v.Dk)+' m';},function(v){return v.Dk<15?5:v.Dk<36?6:v.Dk<60?8:10;},'mm'),
    row('tg','t<sub>dasar</sub>','Tebal course dasar dipakai','maks(t<sub>d</sub>, t<sub>t</sub>, t<sub>min</sub>)',function(v,r){return 'maks('+f(r.td)+' ; '+f(r.tt)+' ; '+f(r.tmn)+')';},function(v,r){return Math.max(r.td,r.tt,r.tmn);},'mm'),
    row('Vk','V<sub>tangki</sub>','Volume tangki','π D²/4·H',function(v){return 'π × '+f(v.Dk)+'²/4 × '+f(v.Hk);},function(v){return PI*v.Dk*v.Dk/4*v.Hk;},'m³')]}
 ],
 checks:[chk('Tebal shell terpasang cukup',function(v,r){return v.ta>=r.ts;},function(v,r){return 'Terpasang '+f(v.ta)+' mm ≥ perlu '+f(r.ts)+' mm.';}),
  chk('Tebal head terpasang cukup',function(v,r){return v.ta>=r.th;},function(v,r){return 'Terpasang '+f(v.ta)+' mm ≥ perlu '+f(r.th)+' mm.';}),
  chk('MAWP ≥ tekanan desain',function(v,r){return r.Pm>=v.P;},function(v,r){return 'MAWP '+f(r.Pm)+' ≥ '+f(v.P)+' MPa.';})],
 conclude:function(v,r,ok){return 'Tebal shell <b>'+f(r.ts)+' mm</b>, head <b>'+f(r.th)+' mm</b>; MAWP <b>'+f(r.Pm)+' MPa</b>, uji <b>'+f(r.Pt)+' MPa</b>. Tangki '+f(v.Dk)+' m: course dasar <b>'+f(r.tg)+' mm</b>. '+(ok?'Bejana memenuhi.':'Naikkan tebal pelat.');},
 note:'Nozzle, penguat bukaan, beban angin/gempa, dan tumpuan belum termasuk. Tegangan izin tipikal; ambil dari ASME II-D untuk suhu desain.',
 svg:function(v,r){
  var x0=70,x1=330,y0=100,y1=190, hh=40;
  var head=function(side){return side<0?'<path class="fl" d="M'+x0+' '+y0+' Q'+(x0-hh)+' '+((y0+y1)/2)+' '+x0+' '+y1+' Z"/>':'<path class="fl" d="M'+x1+' '+y0+' Q'+(x1+hh)+' '+((y0+y1)/2)+' '+x1+' '+y1+' Z"/>';};
  return sv('<rect class="fl" x="'+x0+'" y="'+y0+'" width="'+(x1-x0)+'" height="'+(y1-y0)+'" fill-opacity=".5"/>'+head(-1)+head(1)+
   G('shell','<rect class="fl glow" x="'+x0+'" y="'+(y0-8)+'" width="'+(x1-x0)+'" height="8"/><rect class="fl glow" x="'+x0+'" y="'+y1+'" width="'+(x1-x0)+'" height="8"/>'+T((x0+x1)/2,y0-14,'t<sub>shell</sub> = '+f(r.ts)+' mm','td','middle')+AD(x0,y1+30,x1,y1+30)+T((x0+x1)/2,y1+46,'D = '+f(v.D)+' mm','td','middle'))+
   G('head','<path class="dim glow" d="M'+x1+' '+y0+' Q'+(x1+hh)+' '+((y0+y1)/2)+' '+x1+' '+y1+'" stroke-width="3"/>'+T(x1+hh-10,y0-30,'head '+f(r.th)+' mm','td','end'))+
   G('mawp',AL((x0+x1)/2-40,(y0+y1)/2,(x0+x1)/2-40,y0+6)+AL((x0+x1)/2-40,(y0+y1)/2,(x0+x1)/2-40,y1-6)+AL((x0+x1)/2-40,(y0+y1)/2,x0+10,(y0+y1)/2)+T((x0+x1)/2,(y0+y1)/2+4,'MAWP = '+f(r.Pm)+' MPa','tl','middle'))+
   G('tangki','<rect class="fl glow" x="'+(x1-110)+'" y="250" width="110" height="36" fill-opacity=".6"/><line class="dim" x1="'+(x1-110)+'" y1="262" x2="'+x1+'" y2="262"/>'+T(x0,274,'tangki · t dasar = '+f(r.tg)+' mm','td'))
  );}
});

// ===== 39. POROS TRANSMISI (fatigue) =====
var SURF=[['Dimesin / ditarik dingin',4.51,-0.265],['Digerinda',1.58,-0.085],['Canai panas',57.7,-0.718],['Tempa',272,-0.995]], RELI=[['50 %',1],['90 %',.897],['95 %',.868],['99 %',.814],['99,9 %',.753]];
MODULES.push({
 id:'poros-transmisi', cat:'Dasar perhitungan', title:'Poros transmisi – fatigue (DE-Goodman)',
 summary:'Memeriksa poros berputar terhadap kelelahan dengan faktor Marin dan kriteria DE-Goodman.',
 concept:'<p>Poros berputar yang dibebani lentur mengalami <b>tegangan bolak-balik penuh</b> pada setiap putaran, sedangkan torsi biasanya tetap. Kegagalan sering akibat <b>kelelahan</b> (fatigue), bukan luluh. Batas lelah bahan <b>S<sub>e</sub></b> diturunkan oleh faktor Marin (permukaan, ukuran, keandalan) dari batas lelah ideal 0,5·S<sub>ut</sub>, lalu faktor keamanan dihitung dengan <b>kriteria Goodman</b>.</p>',
 inputs:[
  {id:'P',label:'Daya',unit:'kW',value:7.5,min:0},{id:'n',label:'Putaran',unit:'rpm',value:500,min:1},{id:'dg',label:'Diameter roda gigi',unit:'mm',value:200,min:10},{id:'an',label:'Sudut tekan',unit:'°',value:20,min:10},
  {id:'L',label:'Jarak antar bantalan',unit:'mm',value:400,min:10},{id:'xa',label:'Posisi roda gigi dari bantalan kiri',unit:'mm',value:150,min:1},
  {id:'Sut',label:'Kekuatan tarik S<sub>ut</sub>',unit:'MPa',value:600,min:1},{id:'Sy',label:'Luluh S<sub>y</sub>',unit:'MPa',value:420,min:1},
  {id:'sf',label:'Permukaan',unit:'',value:0,options:sel(SURF,function(x){return x[0];})},{id:'rl',label:'Keandalan',unit:'',value:3,options:sel(RELI,function(x){return x[0];})},
  {id:'kc',label:'k<sub>c</sub> (beban)',unit:'–',value:1,min:.5},{id:'kd',label:'k<sub>d</sub> (suhu)',unit:'–',value:1,min:.5},
  {id:'Kf',label:'K<sub>f</sub> (lentur, alur pasak)',unit:'–',value:2,min:1},{id:'Kfs',label:'K<sub>fs</sub> (puntir)',unit:'–',value:1.6,min:1},
  {id:'nt',label:'Faktor keamanan target',unit:'–',value:2,min:1},{id:'dt',label:'Diameter percobaan',unit:'mm',value:35,min:5}],
 steps:[
  {title:'Gaya & momen lentur',hl:['gaya'],cap:'Roda gigi menekan poros dengan gaya tangensial dan radial.',
   why:'Torsi dari daya; gaya tangensial = 2T/d<sub>g</sub>, radial = F<sub>t</sub>·tan α. Resultan di roda gigi menimbulkan momen lentur maksimum di posisinya pada poros dua tumpuan: M = R·a·(L−a)/L.',
   rows:[row('T','T','Torsi','9549 P / n',function(v){return '9549 × '+f(v.P)+' / '+f(v.n);},function(v){return 9549*v.P/v.n;},'N·m'),
    row('Ft','F<sub>t</sub>','Gaya tangensial','2000 T / d<sub>g</sub>',function(v,r){return '2000 × '+f(r.T)+' / '+f(v.dg);},function(v,r){return 2000*r.T/v.dg;},'N'),
    row('Fr','F<sub>r</sub>','Gaya radial','F<sub>t</sub>·tan α',function(v,r){return f(r.Ft)+' × tan '+f(v.an)+'°';},function(v,r){return r.Ft*Math.tan(rad(v.an));},'N'),
    row('R','R','Gaya resultan','√(F<sub>t</sub>² + F<sub>r</sub>²)',function(v,r){return '√('+f(r.Ft)+'² + '+f(r.Fr)+'²)';},function(v,r){return Math.sqrt(r.Ft*r.Ft+r.Fr*r.Fr);},'N'),
    row('M','M','Momen lentur','R·a·(L−a)/L / 1000',function(v,r){return f(r.R)+' × '+f(v.xa)+' × ('+f(v.L)+' − '+f(v.xa)+') / '+f(v.L)+' / 1000';},function(v,r){return r.R*v.xa*(v.L-v.xa)/v.L/1000;},'N·m')]},
  {title:'Batas lelah terkoreksi (faktor Marin)',hl:['marin'],cap:'Batas lelah bahan turun karena permukaan, ukuran, dan keandalan.',
   why:'S<sub>e</sub> = k<sub>a</sub>·k<sub>b</sub>·k<sub>c</sub>·k<sub>d</sub>·k<sub>e</sub>·S′<sub>e</sub>. S′<sub>e</sub> = 0,5·S<sub>ut</sub>. k<sub>a</sub> = a·S<sub>ut</sub><sup>b</sup> (permukaan), k<sub>b</sub> = 1,24·d<sup>−0,107</sup> (ukuran, 2,79–51 mm), k<sub>e</sub> dari tabel keandalan.',
   rows:[row('ka','k<sub>a</sub>','Faktor permukaan','a·S<sub>ut</sub><sup>b</sup>',function(v){return f(SURF[v.sf][1])+' × '+f(v.Sut)+'<sup>'+f(SURF[v.sf][2])+'</sup>';},function(v){return SURF[v.sf][1]*Math.pow(v.Sut,SURF[v.sf][2]);},'–'),
    row('kb','k<sub>b</sub>','Faktor ukuran','1,24·d<sup>−0,107</sup> (d ≤ 51)',function(v){return v.dt<=51?'1,24 × '+f(v.dt)+'<sup>−0,107</sup>':'1,51 × '+f(v.dt)+'<sup>−0,157</sup>';},function(v){return v.dt<=51?1.24*Math.pow(v.dt,-0.107):1.51*Math.pow(v.dt,-0.157);},'–'),
    row('ke','k<sub>e</sub>','Faktor keandalan','data tabel',function(v){return RELI[v.rl][0]+' → '+f(RELI[v.rl][1]);},function(v){return RELI[v.rl][1];},'–'),
    row('Sep','S′<sub>e</sub>','Batas lelah ideal','0,5 S<sub>ut</sub> (maks 700)',function(v){return '0,5 × '+f(v.Sut);},function(v){return v.Sut<=1400?0.5*v.Sut:700;},'MPa'),
    row('Se','S<sub>e</sub>','Batas lelah terkoreksi','k<sub>a</sub>k<sub>b</sub>k<sub>c</sub>k<sub>d</sub>k<sub>e</sub> S′<sub>e</sub>',function(v,r){return f(r.ka)+' × '+f(r.kb)+' × '+f(v.kc)+' × '+f(v.kd)+' × '+f(r.ke)+' × '+f(r.Sep);},function(v,r){return r.ka*r.kb*v.kc*v.kd*r.ke*r.Sep;},'MPa')]},
  {title:'Faktor keamanan fatigue (DE-Goodman)',hl:['goodman'],cap:'Titik kerja dibandingkan garis Goodman.',
   why:'Lentur bolak-balik (alternating), torsi tetap (mean): 1/n = 16/(πd³)·[ 2K<sub>f</sub>M / S<sub>e</sub> + √3·K<sub>fs</sub>T / S<sub>ut</sub> ] (M, T dalam N·mm). Diameter yang diperlukan diperoleh dengan menukar n menjadi target.',
   rows:[row('ib','1/n','Kebalikan SF fatigue','16/(πd³)·[2K<sub>f</sub>M/S<sub>e</sub> + √3K<sub>fs</sub>T/S<sub>ut</sub>]',function(v,r){return '16/(π × '+f(v.dt)+'³) × [2 × '+f(v.Kf)+' × '+f(r.M*1000)+'/'+f(r.Se)+' + √3 × '+f(v.Kfs)+' × '+f(r.T*1000)+'/'+f(v.Sut)+']';},function(v,r){return 16/(PI*Math.pow(v.dt,3))*(2*v.Kf*r.M*1000/r.Se+Math.sqrt(3)*v.Kfs*r.T*1000/v.Sut);},'–'),
    row('nf','n<sub>f</sub>','Faktor keamanan fatigue','1 / (1/n)',function(v,r){return '1 / '+f(r.ib);},function(v,r){return 1/r.ib;},'–'),
    row('dr','d<sub>perlu</sub>','Diameter perlu untuk n target','( (16 n<sub>t</sub>/π)·[…] )<sup>1/3</sup>',function(v,r){return 'dengan n = '+f(v.nt);},function(v,r){return Math.cbrt(16*v.nt/PI*(2*v.Kf*r.M*1000/r.Se+Math.sqrt(3)*v.Kfs*r.T*1000/v.Sut));},'mm')]},
  {title:'Cek luluh statis',hl:['gaya'],cap:'Selain lelah, poros tidak boleh luluh.',
   why:'Tegangan von Mises maksimum σ′ = 16/(πd³)·√(4(K<sub>f</sub>M)² + 3(K<sub>fs</sub>T)²); faktor keamanan luluh n<sub>y</sub> = S<sub>y</sub>/σ′.',
   rows:[row('sv','σ′','Tegangan von Mises','16/(πd³)·√(4(K<sub>f</sub>M)² + 3(K<sub>fs</sub>T)²)',function(v,r){return '16/(π × '+f(v.dt)+'³) × √(4 × ('+f(v.Kf)+' × '+f(r.M*1000)+')² + 3 × ('+f(v.Kfs)+' × '+f(r.T*1000)+')²)';},function(v,r){return 16/(PI*Math.pow(v.dt,3))*Math.sqrt(4*Math.pow(v.Kf*r.M*1000,2)+3*Math.pow(v.Kfs*r.T*1000,2));},'MPa'),
    row('ny','n<sub>y</sub>','Faktor keamanan luluh','S<sub>y</sub> / σ′',function(v,r){return f(v.Sy)+' / '+f(r.sv);},function(v,r){return v.Sy/r.sv;},'–')]}
 ],
 checks:[chk('SF fatigue ≥ target',function(v,r){return r.nf>=v.nt;},function(v,r){return 'n<sub>f</sub> = '+f(r.nf)+' vs target '+f(v.nt)+'.';}),
  chk('SF luluh ≥ target',function(v,r){return r.ny>=v.nt;},function(v,r){return 'n<sub>y</sub> = '+f(r.ny)+'.';}),
  chk('Diameter percobaan ≥ diameter perlu',function(v,r){return v.dt>=r.dr;},function(v,r){return 'd<sub>t</sub> = '+f(v.dt)+' ≥ '+f(r.dr)+' mm.';})],
 conclude:function(v,r,ok){return 'SF fatigue <b>'+f(r.nf)+'</b>, SF luluh <b>'+f(r.ny)+'</b>, diameter perlu <b>'+f(r.dr)+' mm</b>. '+(ok?'Poros aman.':'Perbesar diameter percobaan lalu ulangi.');},
 note:'Satu roda gigi, torsi konstan. Karena k<sub>b</sub> bergantung diameter, ulangi dengan d<sub>t</sub> yang mendekati d perlu. Koefisien Marin dari Shigley (ingatan; cocokkan dengan sumber).',
 svg:function(v,r){
  var gx=60, gy=40, gw=150, gh=80, sx=gw/Math.max(v.Sut,1), sy=gh/Math.max(r.Se*1.4,1);
  var op=[gx+Math.min(gw,(1/r.ib>0?0:0)),0];
  var sm=(Math.sqrt(3)*v.Kfs*r.T*1000*16/(PI*Math.pow(v.dt,3))), sa=(2*v.Kf*r.M*1000*16/(PI*Math.pow(v.dt,3))/2*1);
  var px=gx+clamp(sm*sx,0,gw), py=gy+gh-clamp(sa*sy,0,gh);
  var x1=gx+v.Sut*sx, y1=gy+gh-r.Se*sy;
  return sv('<rect class="fl" x="40" y="120" width="320" height="24" rx="3" fill-opacity=".5"/><path class="fl" d="M90 144 l-8 14 h16z"/><path class="fl" d="M310 144 l-8 14 h16z"/><rect class="fl" x="190" y="100" width="20" height="64" rx="3"/>'+
   G('gaya',AL(200,70,200,98)+T(208,86,'R = '+f(r.R)+' N','tl')+'<path class="load glow" d="M366 108 A12 20 0 1 1 366 156" marker-end="url(#al)"/>'+T(366,100,'T','tl','middle'))+
      '<g transform="translate(0,132)"><line class="thin" x1="'+gx+'" y1="'+(gy+gh)+'" x2="'+(gx+gw)+'" y2="'+(gy+gh)+'"/><line class="thin" x1="'+gx+'" y1="'+gy+'" x2="'+gx+'" y2="'+(gy+gh)+'"/>'+
   G('marin','<circle class="dim glow" cx="'+gx+'" cy="'+y1+'" r="5"/>'+T(gx-6,y1+4,'S<sub>e</sub> = '+f(r.Se),'td','end'))+
   G('goodman','<line class="dim glow" x1="'+gx+'" y1="'+y1+'" x2="'+x1+'" y2="'+(gy+gh)+'" stroke-width="2.6"/><circle class="load glow" cx="'+px+'" cy="'+py+'" r="6"/>'+T(px+8,py-6,'titik kerja','tl')+T(x1,gy+gh+14,'S<sub>ut</sub>','td','middle')+T(gx+gw/2,gy+gh+30,'σ<sub>m</sub> →','td','middle')+T(gx+4,gy-4,'σ<sub>a</sub>','td'))+'</g>'
  );}
});

// ===== 40. GEAR TRAIN =====
var GT=[[20,62,2.5],[20,62,3.5],[20,62,5],[20,62,6]];
(function(){
 var inputs=[{id:'P',label:'Daya masuk',unit:'kW',value:7.5,min:0},{id:'nin',label:'Putaran masuk',unit:'rpm',value:1450,min:1},{id:'N',label:'Jumlah tahap (1–4)',unit:'–',value:3,min:1},
  {id:'it',label:'Rasio total target',unit:'–',value:30,min:1},{id:'eta',label:'Efisiensi per tahap',unit:'–',value:0.97,min:.5},{id:'zref',label:'Gigi pinion acuan',unit:'–',value:20,min:8}];
 var steps=[{title:'Torsi masuk & pembagian rasio',hl:['tahap'],cap:'Rasio total dibagi ke tiap tahap.',
   why:'Pembagian merata i<sub>tahap</sub> = i<sub>total</sub><sup>1/N</sup> adalah titik awal yang baik. Dari rasio itu dicari jumlah gigi roda besar untuk pinion acuan.',
   rows:[row('Tin','T<sub>masuk</sub>','Torsi masuk','9549 P / n',function(v){return '9549 × '+f(v.P)+' / '+f(v.nin);},function(v){return 9549*v.P/v.nin;},'N·m'),
    row('is','i<sub>s</sub>','Rasio per tahap (merata)','i<sub>total</sub><sup>1/N</sup>',function(v){return f(v.it)+'<sup>1/'+f(v.N)+'</sup>';},function(v){return Math.pow(v.it,1/v.N);},'–'),
    row('zs','z₂<sub>saran</sub>','Gigi roda besar (saran)','round(z<sub>ref</sub>·i<sub>s</sub>)',function(v,r){return 'round('+f(v.zref)+' × '+f(r.is)+')';},function(v,r){return Math.round(v.zref*r.is);},'–')]}];
 var checks=[];
 for(var k=1;k<=4;k++){(function(k){
   inputs.push({id:'z1_'+k,label:'Tahap '+k+': gigi pinion',unit:'–',value:GT[k-1][0],min:8},{id:'z2_'+k,label:'Tahap '+k+': gigi roda besar',unit:'–',value:GT[k-1][1],min:8},{id:'m_'+k,label:'Tahap '+k+': modul',unit:'mm',value:GT[k-1][2],min:.5});
   function prodI(r,k){var p=1;for(var j=1;j<=k;j++)p*=r['i_'+j];return p;}
   steps.push({title:'Tahap '+k,hl:['tahap'],cap:'Tahap '+k+' menurunkan putaran dan menaikkan torsi.',
    why:k===1?'Rasio tahap = z₂/z₁. Putaran keluar dan torsi keluar diteruskan ke tahap berikutnya; torsi dikalikan efisiensi tiap tahap aktif.':'Tahap ini aktif hanya jika k ≤ N; bila tidak, rasio dianggap 1.',
    rows:[row('i_'+k,'i<sub>'+k+'</sub>','Rasio tahap '+k,'z₂ / z₁',function(v){return k>v.N?'tidak aktif (rasio 1)':f(v['z2_'+k])+' / '+f(v['z1_'+k]);},function(v){return k<=v.N?v['z2_'+k]/v['z1_'+k]:1;},'–'),
     row('n_'+k,'n<sub>'+k+'</sub>','Putaran keluar','n<sub>masuk</sub> / Πi',function(v,r){var s=f(v.nin);for(var j=1;j<=k;j++)s+=' / '+f(r['i_'+j]);return s;},function(v,r){return v.nin/prodI(r,k);},'rpm'),
     row('T_'+k,'T<sub>'+k+'</sub>','Torsi keluar','T<sub>masuk</sub> · Πi · η<sup>N<sub>aktif</sub></sup>',function(v,r){return f(r.Tin)+' × '+f(prodI(r,k))+' × '+f(v.eta)+'<sup>'+f(Math.min(k,v.N))+'</sup>';},function(v,r){return r.Tin*prodI(r,k)*Math.pow(v.eta,Math.min(k,v.N));},'N·m'),
     row('a_'+k,'a<sub>'+k+'</sub>','Jarak sumbu','m(z₁+z₂)/2',function(v){return k>v.N?'tidak aktif':f(v['m_'+k])+' × ('+f(v['z1_'+k])+' + '+f(v['z2_'+k])+')/2';},function(v){return k<=v.N?v['m_'+k]*(v['z1_'+k]+v['z2_'+k])/2:0;},'mm')]});
   checks.push(chk('Tahap '+k,function(v,r){return k>v.N||(v['z1_'+k]>=17&&r['i_'+k]<=8);},function(v,r){return k>v.N?'tidak aktif.':'z₁ = '+f(v['z1_'+k])+' (≥17), i = '+f(r['i_'+k])+' (≤8).';}));
 })(k);}
 steps.push({title:'Total',hl:['total'],cap:'Gabungan seluruh tahap.',
   why:'Rasio total = perkalian rasio tahap; efisiensi total = η<sup>N</sup>; daya keluar = P × efisiensi total.',
   rows:[row('itot','i<sub>total</sub>','Rasio total','i₁·i₂·i₃·i₄',function(v,r){return f(r.i_1)+' × '+f(r.i_2)+' × '+f(r.i_3)+' × '+f(r.i_4);},function(v,r){return r.i_1*r.i_2*r.i_3*r.i_4;},'–'),
    row('err','Δ','Selisih dari target','(i<sub>total</sub> − target)/target',function(v,r){return '('+f(r.itot)+' − '+f(v.it)+')/'+f(v.it)+' × 100';},function(v,r){return (r.itot-v.it)/v.it*100;},'%'),
    row('nout','n<sub>keluar</sub>','Putaran keluar','n<sub>masuk</sub>/i<sub>total</sub>',function(v,r){return f(v.nin)+' / '+f(r.itot);},function(v,r){return v.nin/r.itot;},'rpm'),
    row('etat','η<sub>total</sub>','Efisiensi total','η<sup>N</sup>',function(v){return f(v.eta)+'<sup>'+f(v.N)+'</sup>';},function(v){return Math.pow(v.eta,v.N);},'–'),
    row('Pout','P<sub>keluar</sub>','Daya keluar','P · η<sub>total</sub>',function(v,r){return f(v.P)+' × '+f(r.etat);},function(v,r){return v.P*r.etat;},'kW'),
    row('Tout','T<sub>keluar</sub>','Torsi keluar','9549·P<sub>keluar</sub>/n<sub>keluar</sub>',function(v,r){return '9549 × '+f(r.Pout)+' / '+f(r.nout);},function(v,r){return 9549*r.Pout/r.nout;},'N·m')]});
 checks.push(chk('Rasio total dekat target (±5%)',function(v,r){return Math.abs(r.err)<=5;},function(v,r){return 'Selisih '+f(r.err)+'%.';}));
 MODULES.push({id:'gear-train', cat:'Transmisi daya', title:'Sistem roda gigi multi-tahap', summary:'Rasio, putaran, torsi, dan efisiensi total reducer roda gigi 1–4 tahap.',
  concept:'<p>Rasio besar sulit dicapai satu pasang roda gigi, sehingga dipakai <b>beberapa tahap</b>. Rasio total adalah <b>perkalian</b> rasio tiap tahap, putaran turun sebesar rasio, dan torsi naik sebesar rasio dikalikan <b>efisiensi</b> tiap tahap. Pembagian rasio yang merata adalah titik awal yang baik; hasilnya diperiksa dengan jumlah gigi minimum dan rasio maksimum per tahap.</p>',
  inputs:inputs, steps:steps, checks:checks,
  conclude:function(v,r,ok){return 'Rasio total <b>'+f(r.itot)+'</b>, putaran keluar <b>'+f(r.nout)+' rpm</b>, torsi keluar <b>'+f(r.Tout)+' N·m</b>, efisiensi '+f(r.etat)+'. '+(ok?'Memenuhi.':'Periksa tahap yang gagal.');},
  note:'Kekuatan tiap tahap dihitung di materi Roda gigi lurus/miring memakai torsi tiap tahap.',
  svg:function(v,r){
   var x=8, s='', N=Math.round(clamp(v.N,1,4));
   for(var k=1;k<=N;k++){var z1=v['z1_'+k], z2=v['z2_'+k], r1=16, r2=clamp(16*z2/z1,16,40), c1=x+r1, c2=c1+r1+r2, cy=110;
     s+='<circle class="fl" cx="'+c1+'" cy="'+cy+'" r="'+r1+'" fill-opacity=".6"/><circle class="fl" cx="'+c2+'" cy="'+cy+'" r="'+r2+'" fill-opacity=".6"/>'+
        '<circle cx="'+c1+'" cy="'+cy+'" r="'+(r1+2)+'" fill="none" stroke="var(--ink)" stroke-width="4" stroke-dasharray="3 3"/><circle cx="'+c2+'" cy="'+cy+'" r="'+(r2+2)+'" fill="none" stroke="var(--ink)" stroke-width="4" stroke-dasharray="3 3"/>'+
        G('tahap',T((c1+c2)/2,cy-r2-10,'i='+f(r['i_'+k]),'td','middle')+T((c1+c2)/2,cy+r2+20,f(r['n_'+k])+' rpm','tl','middle')+T((c1+c2)/2,cy+r2+34,f(r['T_'+k])+' N·m','td','middle'));
     x=c2+r2+(k<N?8:0);}
   var sc=Math.min(1,400/(x+8));
   return sv('<g transform="translate(0,0) scale('+sc+')">'+s+G('total',AL(6,200,x,200)+T(x/2,222,'i total = '+f(r.itot)+'  ·  η = '+f(r.etat),'tl','middle')+T(x/2,240,'keluar: '+f(r.nout)+' rpm · '+f(r.Tout)+' N·m','td','middle'))+'</g>');
  }});
})();

// ===== 41. PEGAS MAJEMUK =====
MODULES.push({
 id:'pegas-majemuk', cat:'Penumpu & pegas', title:'Pegas ulir majemuk (dua pegas konsentris)',
 summary:'Pembagian beban, tegangan, dan geometri dua pegas ulir tekan yang dipasang satu di dalam yang lain.',
 concept:'<p>Dua pegas konsentris (satu di dalam yang lain) <b>menanggung beban bersama</b> sehingga kekakuan total adalah jumlah keduanya. Bila pegas dalam dibuat sedikit lebih pendek, ia baru <b>ikut bekerja</b> setelah pegas luar berdefleksi sebesar selisih panjang. Lilitan keduanya dibuat <b>berlawanan arah</b> agar tidak saling mengunci.</p>',
 inputs:[{id:'F',label:'Gaya total F',unit:'N',value:1200,min:0},{id:'G',label:'Modulus geser G',unit:'MPa',value:79300,min:1},{id:'Ssy',label:'Tegangan geser izin',unit:'MPa',value:700,min:1},{id:'ec',label:'Lilitan mati total',unit:'–',value:2,min:0},
  {id:'d1',label:'Luar: kawat d₁',unit:'mm',value:6,min:.5},{id:'D1',label:'Luar: D₁',unit:'mm',value:40,min:3},{id:'N1',label:'Luar: lilitan aktif',unit:'–',value:6,min:1},{id:'L1',label:'Luar: panjang bebas',unit:'mm',value:100,min:5},
  {id:'d2',label:'Dalam: kawat d₂',unit:'mm',value:4,min:.5},{id:'D2',label:'Dalam: D₂',unit:'mm',value:26,min:3},{id:'N2',label:'Dalam: lilitan aktif',unit:'–',value:8,min:1},{id:'L2',label:'Dalam: panjang bebas',unit:'mm',value:95,min:5}],
 steps:[
  {title:'Kekakuan tiap pegas',hl:['luar','dalam'],cap:'Masing-masing pegas punya kekakuan sendiri.',
   why:'k = G d⁴ / (8 D³ N) untuk tiap pegas. Selisih panjang bebas Δ menentukan kapan pegas dalam mulai aktif.',
   rows:[row('k1','k₁','Kekakuan luar','G d₁⁴ / (8 D₁³ N₁)',function(v){return f(v.G)+' × '+f(v.d1)+'⁴ / (8 × '+f(v.D1)+'³ × '+f(v.N1)+')';},function(v){return v.G*Math.pow(v.d1,4)/(8*Math.pow(v.D1,3)*v.N1);},'N/mm'),
    row('k2','k₂','Kekakuan dalam','G d₂⁴ / (8 D₂³ N₂)',function(v){return f(v.G)+' × '+f(v.d2)+'⁴ / (8 × '+f(v.D2)+'³ × '+f(v.N2)+')';},function(v){return v.G*Math.pow(v.d2,4)/(8*Math.pow(v.D2,3)*v.N2);},'N/mm'),
    row('dl','Δ','Selisih panjang bebas','maks(0 ; L₁ − L₂)',function(v){return 'maks(0 ; '+f(v.L1)+' − '+f(v.L2)+')';},function(v){return Math.max(0,v.L1-v.L2);},'mm')]},
  {title:'Defleksi & pembagian beban',hl:['defleksi','luar','dalam'],cap:'Pegas dalam menanggung beban setelah defleksi melewati Δ.',
   why:'Jika F/k₁ ≤ Δ hanya pegas luar bekerja. Jika lebih, keduanya bekerja: y = (F + k₂Δ)/(k₁+k₂). Gaya pegas luar = k₁y, pegas dalam = k₂(y − Δ).',
   rows:[row('y','y','Defleksi bersama','F/k₁ jika ≤ Δ, selain itu (F + k₂Δ)/(k₁+k₂)',function(v,r){return v.F/r.k1>r.dl?'('+f(v.F)+' + '+f(r.k2)+' × '+f(r.dl)+') / ('+f(r.k1)+' + '+f(r.k2)+')':f(v.F)+' / '+f(r.k1);},function(v,r){return v.F/r.k1>r.dl?(v.F+r.k2*r.dl)/(r.k1+r.k2):v.F/r.k1;},'mm'),
    row('F1','F<sub>luar</sub>','Gaya pegas luar','k₁·y',function(v,r){return f(r.k1)+' × '+f(r.y);},function(v,r){return r.k1*r.y;},'N'),
    row('F2','F<sub>dalam</sub>','Gaya pegas dalam','k₂·(y − Δ)',function(v,r){return f(r.k2)+' × ('+f(r.y)+' − '+f(r.dl)+')';},function(v,r){return r.k2*Math.max(0,r.y-r.dl);},'N'),
    row('ke','k<sub>efektif</sub>','Kekakuan efektif','F / y',function(v,r){return f(v.F)+' / '+f(r.y);},function(v,r){return v.F/r.y;},'N/mm')]},
  {title:'Tegangan tiap pegas',hl:['luar','dalam'],cap:'Pegas dengan indeks kecil biasanya lebih tegang.',
   why:'Tegangan geser dengan faktor Wahl untuk tiap pegas pada gaya masing-masing.',
   rows:[row('C1','C₁','Indeks luar','D₁/d₁',function(v){return f(v.D1)+' / '+f(v.d1);},function(v){return v.D1/v.d1;},'–'),
    row('C2','C₂','Indeks dalam','D₂/d₂',function(v){return f(v.D2)+' / '+f(v.d2);},function(v){return v.D2/v.d2;},'–'),
    row('K1','K<sub>w1</sub>','Faktor Wahl luar','(4C−1)/(4C−4)+0,615/C',function(v,r){return '(4×'+f(r.C1)+'−1)/(4×'+f(r.C1)+'−4) + 0,615/'+f(r.C1);},function(v,r){return (4*r.C1-1)/(4*r.C1-4)+0.615/r.C1;},'–'),
    row('K2','K<sub>w2</sub>','Faktor Wahl dalam','(4C−1)/(4C−4)+0,615/C',function(v,r){return '(4×'+f(r.C2)+'−1)/(4×'+f(r.C2)+'−4) + 0,615/'+f(r.C2);},function(v,r){return (4*r.C2-1)/(4*r.C2-4)+0.615/r.C2;},'–'),
    row('t1','τ₁','Tegangan luar','K<sub>w1</sub>·8·F<sub>luar</sub>·D₁/(π d₁³)',function(v,r){return f(r.K1)+' × 8 × '+f(r.F1)+' × '+f(v.D1)+' / (π × '+f(v.d1)+'³)';},function(v,r){return r.K1*8*r.F1*v.D1/(PI*Math.pow(v.d1,3));},'MPa'),
    row('t2','τ₂','Tegangan dalam','K<sub>w2</sub>·8·F<sub>dalam</sub>·D₂/(π d₂³)',function(v,r){return f(r.K2)+' × 8 × '+f(r.F2)+' × '+f(v.D2)+' / (π × '+f(v.d2)+'³)';},function(v,r){return r.K2*8*r.F2*v.D2/(PI*Math.pow(v.d2,3));},'MPa'),
    row('SF1','SF₁','Faktor keamanan luar','τ<sub>izin</sub>/τ₁',function(v,r){return f(v.Ssy)+' / '+f(r.t1);},function(v,r){return v.Ssy/r.t1;},'–'),
    row('SF2','SF₂','Faktor keamanan dalam','τ<sub>izin</sub>/τ₂',function(v,r){return f(v.Ssy)+' / '+f(r.t2);},function(v,r){return r.t2>0?v.Ssy/r.t2:Infinity;},'–')]},
  {title:'Celah & tinggi blok',hl:['celah','defleksi'],cap:'Jangan sampai bersentuhan atau menutup penuh.',
   why:'Celah radial = ½[(D₁−d₁) − (D₂+d₂)] ≥ 1 mm. Tinggi blok = (N + lilitan mati)·d. Sisa defleksi sampai blok harus positif.',
   rows:[row('cl','c','Celah radial','((D₁−d₁) − (D₂+d₂))/2',function(v){return '(('+f(v.D1)+'−'+f(v.d1)+') − ('+f(v.D2)+'+'+f(v.d2)+'))/2';},function(v){return ((v.D1-v.d1)-(v.D2+v.d2))/2;},'mm'),
    row('H1','H₁','Tinggi blok luar','(N₁ + ec)·d₁',function(v){return '('+f(v.N1)+' + '+f(v.ec)+') × '+f(v.d1);},function(v){return (v.N1+v.ec)*v.d1;},'mm'),
    row('H2','H₂','Tinggi blok dalam','(N₂ + ec)·d₂',function(v){return '('+f(v.N2)+' + '+f(v.ec)+') × '+f(v.d2);},function(v){return (v.N2+v.ec)*v.d2;},'mm'),
    row('m1','m₁','Sisa defleksi luar','L₁ − H₁ − y',function(v,r){return f(v.L1)+' − '+f(r.H1)+' − '+f(r.y);},function(v,r){return v.L1-r.H1-r.y;},'mm'),
    row('m2','m₂','Sisa defleksi dalam','L₂ − H₂ − (y − Δ)',function(v,r){return f(v.L2)+' − '+f(r.H2)+' − '+f(Math.max(0,r.y-r.dl));},function(v,r){return v.L2-r.H2-Math.max(0,r.y-r.dl);},'mm')]}
 ],
 checks:[chk('Tegangan luar aman',function(v,r){return r.SF1>=1;},function(v,r){return 'SF = '+f(r.SF1)+'.';}),
  chk('Tegangan dalam aman',function(v,r){return r.F2<=0||r.SF2>=1;},function(v,r){return 'SF = '+f(r.SF2)+'.';}),
  chk('Celah radial ≥ 1 mm',function(v,r){return r.cl>=1;},function(v,r){return 'c = '+f(r.cl)+' mm.';}),
  chk('Tidak menutup penuh',function(v,r){return r.m1>0&&r.m2>0;},function(v,r){return 'Sisa luar '+f(r.m1)+' mm, dalam '+f(r.m2)+' mm.';})],
 conclude:function(v,r,ok){return 'Defleksi <b>'+f(r.y)+' mm</b>, gaya luar <b>'+f(r.F1)+' N</b> dan dalam <b>'+f(r.F2)+' N</b>, tegangan <b>'+f(r.t1)+' / '+f(r.t2)+' MPa</b>. '+(ok?'Memenuhi.':'Periksa butir yang gagal.');},
 note:'Fatigue dan surge tidak dicek; usahakan indeks luar dan dalam mendekati sama.',
 svg:function(v,r){
  var cx=170, top=50, bot=250, R1=clamp(v.D1*1.1,34,68), R2=clamp(v.D2*1.1,22,R1-12), n1=Math.round(clamp(v.N1,3,9)), n2=Math.round(clamp(v.N2,3,11)), s1='', s2='';
  for(var k=0;k<=n1;k++){var y=top+(bot-top)*k/(n1+0.5)+6; s1+='<path d="M'+(cx-R1)+' '+(y+10)+' Q'+cx+' '+(y-10)+' '+(cx+R1)+' '+(y+2)+'" fill="none" stroke="var(--ink)" stroke-width="'+clamp(v.d1*1.2,3,7)+'" stroke-linecap="round"/>';}
  for(var j=0;j<=n2;j++){var y2=top+8+(bot-top-14)*j/(n2+0.5)+6; s2+='<path d="M'+(cx-R2)+' '+(y2+8)+' Q'+cx+' '+(y2-8)+' '+(cx+R2)+' '+(y2+2)+'" fill="none" stroke="var(--dim)" stroke-width="'+clamp(v.d2*1.2,2.5,6)+'" stroke-linecap="round"/>';}
  return sv('<rect class="fl" x="'+(cx-R1-14)+'" y="'+(top-16)+'" width="'+(2*R1+28)+'" height="10"/><rect class="fl" x="'+(cx-R1-14)+'" y="'+(bot+8)+'" width="'+(2*R1+28)+'" height="10"/>'+
   G('luar',s1+T(cx+R1+14,top+24,'luar F = '+f(r.F1)+' N','tl'))+G('dalam',s2+T(cx+R1+14,top+44,'dalam F = '+f(r.F2)+' N','td'))+
   G('celah',AD(cx+R2+ v.d2*0.6,150,cx+R1-v.d1*0.6,150)+T(cx+R1+14,164,'celah '+f(r.cl)+' mm','td'))+
   G('defleksi',AL(cx,6,cx,top-18)+T(cx+8,22,'F = '+f(v.F)+' N','tl')+AD(cx-R1-30,top-16,cx-R1-30,top-16+clamp(r.y*1.5,24,60))+T(cx-R1-36,top+12,'y = '+f(r.y)+' mm','td','end'))
  );}
});

// ===== 42. BAUT DINAMIS =====
var GR=[['ISO 8.8',600,660,830,129],['ISO 9.8',650,720,900,140],['ISO 10.9',830,940,1040,162],['ISO 12.9',970,1100,1220,190]];
MODULES.push({
 id:'baut-dinamis', cat:'Sambungan', title:'Sambungan baut beban dinamis',
 summary:'Kekakuan baut dan bahan, preload, tegangan alternating, dan faktor keamanan fatigue Goodman.',
 concept:'<p>Pada sambungan baut yang dibebani berulang, baut <b>tidak menahan seluruh beban luar</b>. Beban terbagi menurut kekakuan: baut menerima fraksi <b>C = k<sub>b</sub>/(k<sub>b</sub>+k<sub>m</sub>)</b>, sisanya mengurangi tekanan jepit pada bahan. Dengan <b>preload</b> tinggi, tegangan <i>bolak-balik</i> pada baut kecil sehingga umur fatigue panjang; karena itu baut dikencangkan sampai preload yang ditentukan.</p>',
 inputs:[{id:'gr',label:'Kelas baut',unit:'',value:0,options:sel(GR,function(x){return x[0];})},{id:'d',label:'Diameter nominal d',unit:'mm',value:12,min:3},{id:'p',label:'Pitch p',unit:'mm',value:1.75,min:.3},
  {id:'l',label:'Tebal yang dijepit (grip)',unit:'mm',value:30,min:3},{id:'ld',label:'Panjang tak berulir dalam grip',unit:'mm',value:10,min:0},{id:'Eb',label:'E baut',unit:'MPa',value:207000,min:1},{id:'Em',label:'E bahan dijepit',unit:'MPa',value:207000,min:1},
  {id:'fi',label:'Preload (fraksi S<sub>p</sub>A<sub>t</sub>)',unit:'–',value:0.75,min:.3},{id:'K',label:'Koefisien torsi K',unit:'–',value:0.2,min:.05},{id:'Pmax',label:'Beban maksimum',unit:'N',value:6000,min:1},{id:'Pmin',label:'Beban minimum',unit:'N',value:0,min:0}],
 steps:[
  {title:'Properti baut',hl:['kekakuan'],cap:'Luas berulir dan tak berulir berbeda.',
   why:'A<sub>t</sub> adalah luas tegangan tarik; A<sub>d</sub> luas batang tak berulir. Kekuatan kelas baut dari tabel (S<sub>p</sub>, S<sub>y</sub>, S<sub>ut</sub>, S<sub>e</sub>).',
   rows:[row('Sp','S<sub>p</sub>','Proof strength','data kelas',function(v){return GR[v.gr][0]+' → '+f(GR[v.gr][1]);},function(v){return GR[v.gr][1];},'MPa'),
    row('Sut','S<sub>ut</sub>','Kekuatan tarik','data kelas',function(v){return f(GR[v.gr][3]);},function(v){return GR[v.gr][3];},'MPa'),
    row('Se','S<sub>e</sub>','Batas lelah baut','data kelas (ulir digulung)',function(v){return f(GR[v.gr][4]);},function(v){return GR[v.gr][4];},'MPa'),
    row('At','A<sub>t</sub>','Luas tegangan tarik','π/4 (d − 0,9382 p)²',function(v){return 'π/4 × ('+f(v.d)+' − 0,9382 × '+f(v.p)+')²';},function(v){return PI/4*Math.pow(v.d-0.9382*v.p,2);},'mm²'),
    row('Ad','A<sub>d</sub>','Luas batang','π d²/4',function(v){return 'π × '+f(v.d)+'²/4';},function(v){return PI*v.d*v.d/4;},'mm²')]},
  {title:'Kekakuan baut & bahan, konstanta C',hl:['kekakuan'],cap:'Baut dan bahan yang dijepit seperti dua pegas paralel.',
   why:'Kekakuan baut k<sub>b</sub> = A<sub>d</sub>A<sub>t</sub>E / (A<sub>d</sub>l<sub>t</sub> + A<sub>t</sub>l<sub>d</sub>). Bahan dijepit dimodelkan kerucut 30°: k<sub>m</sub> = 0,5774πEd / (2 ln(5(0,5774l+0,5d)/(0,5774l+2,5d))). C = k<sub>b</sub>/(k<sub>b</sub>+k<sub>m</sub>).',
   rows:[row('lt','l<sub>t</sub>','Panjang berulir dalam grip','l − l<sub>d</sub>',function(v){return f(v.l)+' − '+f(v.ld);},function(v){return v.l-v.ld;},'mm'),
    row('kb','k<sub>b</sub>','Kekakuan baut','A<sub>d</sub>A<sub>t</sub>E / (A<sub>d</sub>l<sub>t</sub> + A<sub>t</sub>l<sub>d</sub>)',function(v,r){return f(r.Ad)+' × '+f(r.At)+' × '+f(v.Eb)+' / ('+f(r.Ad)+' × '+f(r.lt)+' + '+f(r.At)+' × '+f(v.ld)+')';},function(v,r){return r.Ad*r.At*v.Eb/(r.Ad*r.lt+r.At*v.ld);},'N/mm'),
    row('km','k<sub>m</sub>','Kekakuan bahan dijepit','0,5774πE d / (2 ln(…))',function(v){return '0,5774 × π × '+f(v.Em)+' × '+f(v.d)+' / (2 × ln(5×(0,5774×'+f(v.l)+'+0,5×'+f(v.d)+')/(0,5774×'+f(v.l)+'+2,5×'+f(v.d)+')))';},function(v){return 0.5774*PI*v.Em*v.d/(2*Math.log(5*(0.5774*v.l+0.5*v.d)/(0.5774*v.l+2.5*v.d)));},'N/mm'),
    row('Cj','C','Konstanta sambungan','k<sub>b</sub> / (k<sub>b</sub> + k<sub>m</sub>)',function(v,r){return f(r.kb)+' / ('+f(r.kb)+' + '+f(r.km)+')';},function(v,r){return r.kb/(r.kb+r.km);},'–')]},
  {title:'Preload & tegangan',hl:['preload'],cap:'Preload membuat tegangan rata-rata tinggi tetapi bolak-balik kecil.',
   why:'F<sub>i</sub> = fraksi·S<sub>p</sub>·A<sub>t</sub>. Tegangan alternating σ<sub>a</sub> = C(P<sub>maks</sub>−P<sub>min</sub>)/(2A<sub>t</sub>); rata-rata σ<sub>m</sub> = C(P<sub>maks</sub>+P<sub>min</sub>)/(2A<sub>t</sub>) + F<sub>i</sub>/A<sub>t</sub>.',
   rows:[row('Fi','F<sub>i</sub>','Preload','fi·S<sub>p</sub>·A<sub>t</sub>',function(v,r){return f(v.fi)+' × '+f(r.Sp)+' × '+f(r.At);},function(v,r){return v.fi*r.Sp*r.At;},'N'),
    row('Tq','T','Torsi pengencangan','K·F<sub>i</sub>·d / 1000',function(v,r){return f(v.K)+' × '+f(r.Fi)+' × '+f(v.d)+' / 1000';},function(v,r){return v.K*r.Fi*v.d/1000;},'N·m'),
    row('si','σ<sub>i</sub>','Tegangan preload','F<sub>i</sub> / A<sub>t</sub>',function(v,r){return f(r.Fi)+' / '+f(r.At);},function(v,r){return r.Fi/r.At;},'MPa'),
    row('sa','σ<sub>a</sub>','Tegangan alternating','C (P<sub>maks</sub> − P<sub>min</sub>) / (2A<sub>t</sub>)',function(v,r){return f(r.Cj)+' × ('+f(v.Pmax)+' − '+f(v.Pmin)+') / (2 × '+f(r.At)+')';},function(v,r){return r.Cj*(v.Pmax-v.Pmin)/(2*r.At);},'MPa'),
    row('sm','σ<sub>m</sub>','Tegangan rata-rata','C(P<sub>maks</sub>+P<sub>min</sub>)/(2A<sub>t</sub>) + σ<sub>i</sub>',function(v,r){return f(r.Cj)+' × ('+f(v.Pmax)+' + '+f(v.Pmin)+') / (2 × '+f(r.At)+') + '+f(r.si);},function(v,r){return r.Cj*(v.Pmax+v.Pmin)/(2*r.At)+r.si;},'MPa')]},
  {title:'Faktor keamanan',hl:['fatigue'],cap:'Fatigue, luluh, proof, dan pemisahan sambungan.',
   why:'Goodman dengan preload: n<sub>f</sub> = S<sub>e</sub>(S<sub>ut</sub> − σ<sub>i</sub>) / (S<sub>ut</sub>σ<sub>a</sub> + S<sub>e</sub>(σ<sub>m</sub> − σ<sub>i</sub>)). Faktor beban n<sub>L</sub> = (S<sub>p</sub>A<sub>t</sub> − F<sub>i</sub>)/(C·P). Pemisahan n₀ = F<sub>i</sub> / (P(1−C)).',
   rows:[row('nf','n<sub>f</sub>','Fatigue (Goodman)','S<sub>e</sub>(S<sub>ut</sub>−σ<sub>i</sub>) / (S<sub>ut</sub>σ<sub>a</sub> + S<sub>e</sub>(σ<sub>m</sub>−σ<sub>i</sub>))',function(v,r){return f(r.Se)+' × ('+f(r.Sut)+' − '+f(r.si)+') / ('+f(r.Sut)+' × '+f(r.sa)+' + '+f(r.Se)+' × ('+f(r.sm)+' − '+f(r.si)+'))';},function(v,r){return r.Se*(r.Sut-r.si)/(r.Sut*r.sa+r.Se*(r.sm-r.si));},'–'),
    row('nl','n<sub>L</sub>','Faktor beban','(S<sub>p</sub>A<sub>t</sub> − F<sub>i</sub>) / (C P<sub>maks</sub>)',function(v,r){return '('+f(r.Sp)+' × '+f(r.At)+' − '+f(r.Fi)+') / ('+f(r.Cj)+' × '+f(v.Pmax)+')';},function(v,r){return (r.Sp*r.At-r.Fi)/(r.Cj*v.Pmax);},'–'),
    row('np','n<sub>p</sub>','Proof pada beban maks','S<sub>p</sub>A<sub>t</sub> / (C P<sub>maks</sub> + F<sub>i</sub>)',function(v,r){return f(r.Sp)+' × '+f(r.At)+' / ('+f(r.Cj)+' × '+f(v.Pmax)+' + '+f(r.Fi)+')';},function(v,r){return r.Sp*r.At/(r.Cj*v.Pmax+r.Fi);},'–'),
    row('n0','n₀','Pemisahan sambungan','F<sub>i</sub> / (P<sub>maks</sub>(1−C))',function(v,r){return f(r.Fi)+' / ('+f(v.Pmax)+' × (1 − '+f(r.Cj)+'))';},function(v,r){return r.Fi/(v.Pmax*(1-r.Cj));},'–')]}
 ],
 checks:[chk('Fatigue n<sub>f</sub> ≥ 1,5',function(v,r){return r.nf>=1.5;},function(v,r){return 'n<sub>f</sub> = '+f(r.nf)+'.';}),
  chk('Faktor beban n<sub>L</sub> ≥ 1,2',function(v,r){return r.nl>=1.2;},function(v,r){return 'n<sub>L</sub> = '+f(r.nl)+'.';}),
  chk('Proof n<sub>p</sub> ≥ 1',function(v,r){return r.np>=1;},function(v,r){return 'n<sub>p</sub> = '+f(r.np)+'.';}),
  chk('Tidak terpisah (n₀ ≥ 1,5)',function(v,r){return r.n0>=1.5;},function(v,r){return 'n₀ = '+f(r.n0)+'.';})],
 conclude:function(v,r,ok){return 'C = <b>'+f(r.Cj)+'</b>, preload <b>'+f(r.Fi)+' N</b> (torsi '+f(r.Tq)+' N·m), n<sub>f</sub> = <b>'+f(r.nf)+'</b>. '+(ok?'Sambungan memenuhi.':'Periksa butir faktor keamanan.');},
 note:'Pendekatan Shigley Bab 8: satu bahan, kerucut 30°. Gasket, beban geser, dan relaksasi diabaikan. Untuk kritis ikuti VDI 2230.',
 svg:function(v,r){
  var cx=130, w=clamp(v.d*1.6,20,34);
  return sv('<rect class="fl" x="70" y="110" width="120" height="30"/><rect class="fl" x="70" y="140" width="120" height="30"/>'+
   '<rect class="fl" x="'+(cx-w/2)+'" y="96" width="'+w+'" height="100" fill-opacity=".8"/><polygon class="fl" points="'+(cx-w)+',80 '+(cx+w)+',80 '+(cx+w)+',96 '+(cx-w)+',96"/><polygon class="fl" points="'+(cx-w)+',180 '+(cx+w)+',180 '+(cx+w)+',198 '+(cx-w)+',198"/>'+
   G('preload',AL(cx,40,cx,78)+AL(cx,236,cx,200)+T(cx+8,56,'F<sub>i</sub> = '+f(r.Fi)+' N','tl')+T(cx+8,230,'P','tl'))+
   G('kekakuan','<path class="ln glow" d="M240 100 l0 12 l-10 8 l20 12 l-20 12 l20 12 l-10 8 l0 12" fill="none"/>'+T(240,198,'k<sub>b</sub>','td','middle')+'<path class="ln glow" d="M300 100 l0 12 l-10 8 l20 12 l-20 12 l20 12 l-10 8 l0 12" fill="none"/>'+T(300,198,'k<sub>m</sub>','td','middle')+T(270,224,'C = '+f(r.Cj),'td','middle'))+
   G('fatigue','<line class="thin" x1="330" y1="80" x2="400" y2="80"/><polyline class="load glow" points="332,56 346,40 360,56 374,40 388,56" fill="none"/>'+T(360,100,'σ<sub>a</sub> = '+f(r.sa)+' MPa','tl','middle')+T(360,118,'n<sub>f</sub> = '+f(r.nf),'tl','middle'))
  );}
});

// ===== 43. NAF KERUCUT =====
MODULES.push({
 id:'naf-kerucut', cat:'Sambungan', title:'Sambungan poros-naf kerucut',
 summary:'Kapasitas torsi sambungan kerucut dengan mur penarik, tekanan kontak, gaya lepas, dan tegangan naf.',
 concept:'<p>Pada sambungan kerucut, naf ditarik ke poros berkerucut oleh <b>mur penarik</b>. Gaya aksial diubah menjadi <b>gaya normal</b> pada permukaan miring (baji) sehingga tekanan kontak besar dan sambungan meneruskan torsi lewat gesekan. Karena sudutnya kecil, gaya normal jauh lebih besar dari gaya aksial. Jika μ lebih besar dari tan α, sambungan <b>menahan sendiri</b> (self-holding).</p>',
 inputs:[{id:'T',label:'Torsi T',unit:'N·m',value:400,min:0},{id:'fs',label:'Faktor keamanan slip',unit:'–',value:1.5,min:1},{id:'d1',label:'Diameter kecil d₁',unit:'mm',value:40,min:5},
  {id:'C',label:'Kemiringan kerucut C',unit:'–',value:0.1,min:.01,hint:'1:10 = 0,1 · 1:5 = 0,2 · 1:20 = 0,05'},{id:'L',label:'Panjang dudukan L',unit:'mm',value:50,min:5},{id:'Dh',label:'Diameter luar naf',unit:'mm',value:80,min:10},
  {id:'mu',label:'Koefisien gesek',unit:'–',value:0.12,min:.02},{id:'Fa',label:'Gaya aksial mur penarik',unit:'N',value:40000,min:0},{id:'Sy',label:'Luluh naf',unit:'MPa',value:350,min:1}],
 steps:[
  {title:'Geometri kerucut',hl:['geometri'],cap:'Setengah sudut kerucut kecil.',
   why:'Kemiringan C = perubahan diameter per panjang. d₂ = d₁ + C·L, setengah sudut α = atan(C/2). Luas kontak = π·d<sub>m</sub>·L / cos α.',
   rows:[row('d2','d₂','Diameter besar','d₁ + C·L',function(v){return f(v.d1)+' + '+f(v.C)+' × '+f(v.L);},function(v){return v.d1+v.C*v.L;},'mm'),
    row('dm','d<sub>m</sub>','Diameter rata-rata','(d₁+d₂)/2',function(v,r){return '('+f(v.d1)+' + '+f(r.d2)+')/2';},function(v,r){return (v.d1+r.d2)/2;},'mm'),
    row('al','α','Setengah sudut kerucut','atan(C/2)',function(v){return 'atan('+f(v.C)+'/2)';},function(v){return deg(Math.atan(v.C/2));},'°'),
    row('A','A','Luas kontak','π d<sub>m</sub> L / cos α',function(v,r){return 'π × '+f(r.dm)+' × '+f(v.L)+' / cos '+f(r.al)+'°';},function(v,r){return PI*r.dm*v.L/Math.cos(rad(r.al));},'mm²')]},
  {title:'Gaya normal & tekanan kontak',hl:['gaya'],cap:'Gaya aksial menjadi gaya normal besar pada permukaan miring.',
   why:'Keseimbangan aksial: F<sub>a</sub> = N(sin α + μ cos α), sehingga N = F<sub>a</sub> / (sin α + μ cos α). Tekanan p = N/A.',
   rows:[row('f','φ','Faktor gaya aksial','sin α + μ cos α',function(v,r){return 'sin '+f(r.al)+'° + '+f(v.mu)+' × cos '+f(r.al)+'°';},function(v,r){return Math.sin(rad(r.al))+v.mu*Math.cos(rad(r.al));},'–'),
    row('N','N','Gaya normal','F<sub>a</sub> / φ',function(v,r){return f(v.Fa)+' / '+f(r.f);},function(v,r){return v.Fa/r.f;},'N'),
    row('pc','p','Tekanan kontak','N / A',function(v,r){return f(r.N)+' / '+f(r.A);},function(v,r){return r.N/r.A;},'MPa')]},
  {title:'Kapasitas torsi & gaya lepas',hl:['torsi'],cap:'Gesekan pada permukaan kerucut meneruskan torsi.',
   why:'T<sub>c</sub> = μ·N·d<sub>m</sub>/2. Gaya aksial minimum untuk torsi yang diperlukan dihitung balik. Gaya lepas = N(μ cos α − sin α); positif berarti self-holding.',
   rows:[row('Tc','T<sub>c</sub>','Torsi kapasitas','μ N d<sub>m</sub> / 2 / 1000',function(v,r){return f(v.mu)+' × '+f(r.N)+' × '+f(r.dm)+' / 2 / 1000';},function(v,r){return v.mu*r.N*r.dm/2/1000;},'N·m'),
    row('ss','SF<sub>slip</sub>','Faktor keamanan slip','T<sub>c</sub> / T',function(v,r){return f(r.Tc)+' / '+f(v.T);},function(v,r){return r.Tc/v.T;},'–'),
    row('Fr','F<sub>a,min</sub>','Gaya aksial minimum','2000·T·f<sub>s</sub>·φ / (μ d<sub>m</sub>)',function(v,r){return '2000 × '+f(v.T)+' × '+f(v.fs)+' × '+f(r.f)+' / ('+f(v.mu)+' × '+f(r.dm)+')';},function(v,r){return 2*1000*v.T*v.fs*r.f/(v.mu*r.dm);},'N'),
    row('Fp','F<sub>lepas</sub>','Gaya lepas','N(μ cos α − sin α)',function(v,r){return f(r.N)+' × ('+f(v.mu)+' × cos '+f(r.al)+'° − sin '+f(r.al)+'°)';},function(v,r){return r.N*(v.mu*Math.cos(rad(r.al))-Math.sin(rad(r.al)));},'N')]},
  {title:'Tegangan naf',hl:['tegangan'],cap:'Naf menerima tegangan keliling.',
   why:'σ<sub>t</sub> = p(D²+d<sub>m</sub>²)/(D²−d<sub>m</sub>²); setara Tresca 2pD²/(D²−d<sub>m</sub>²). Self-holding bila μ > tan α.',
   rows:[row('she','σ<sub>naf</sub>','Tegangan setara Tresca','2 p D<sub>h</sub>² / (D<sub>h</sub>² − d<sub>m</sub>²)',function(v,r){return '2 × '+f(r.pc)+' × '+f(v.Dh)+'² / ('+f(v.Dh)+'² − '+f(r.dm)+'²)';},function(v,r){return 2*r.pc*v.Dh*v.Dh/(v.Dh*v.Dh-r.dm*r.dm);},'MPa'),
    row('SFh','SF<sub>naf</sub>','Faktor keamanan naf','S<sub>y</sub> / σ<sub>naf</sub>',function(v,r){return f(v.Sy)+' / '+f(r.she);},function(v,r){return v.Sy/r.she;},'–')]}
 ],
 checks:[chk('Slip aman',function(v,r){return r.ss>=v.fs;},function(v,r){return 'SF slip = '+f(r.ss)+' (target '+f(v.fs)+').';}),
  chk('Naf aman (SF ≥ 1,5)',function(v,r){return r.SFh>=1.5;},function(v,r){return 'SF naf = '+f(r.SFh)+'.';}),
  chk('Self-holding (μ > tan α)',function(v,r){return v.mu>Math.tan(rad(r.al));},function(v,r){return 'μ = '+f(v.mu)+', tan α = '+f(Math.tan(rad(r.al)))+'.';})],
 conclude:function(v,r,ok){return 'Tekanan kontak <b>'+f(r.pc)+' MPa</b>, torsi kapasitas <b>'+f(r.Tc)+' N·m</b> (SF '+f(r.ss)+'), gaya lepas <b>'+f(r.Fp)+' N</b>. '+(ok?'Memenuhi.':'Periksa butir yang gagal.');},
 note:'Pendekatan elastis dengan gesek konstan; hasil sensitif terhadap μ. Pasak kecil sering ditambahkan sebagai pengaman.',
 svg:function(v,r){
  var cx=200, cy=130, L=170, d1=clamp(v.d1*1.4,40,70), d2=d1+clamp(v.C*L,6,26), x0=cx-L/2, x1=cx+L/2;
  return sv('<polygon class="fl" points="'+x0+','+(cy-d1/2)+' '+x1+','+(cy-d2/2)+' '+x1+','+(cy+d2/2)+' '+x0+','+(cy+d1/2)+'" fill-opacity=".6"/>'+
   '<polygon class="hatch" points="'+x0+','+(cy-d1/2)+' '+x1+','+(cy-d2/2)+' '+x1+','+(cy-d2/2-26)+' '+x0+','+(cy-d1/2-26)+'"/><polygon class="hatch" points="'+x0+','+(cy+d1/2)+' '+x1+','+(cy+d2/2)+' '+x1+','+(cy+d2/2+26)+' '+x0+','+(cy+d1/2+26)+'"/>'+
   G('geometri',AD(x0,cy+d2/2+50,x1,cy+d2/2+50)+T(cx,cy+d2/2+66,'L = '+f(v.L)+' mm · C = '+f(v.C),'td','middle')+'<path class="load glow" d="M'+(x0+34)+' '+(cy-d1/2-2)+' A34 34 0 0 1 '+(x0+34*Math.cos(rad(r.al)))+' '+(cy-d1/2-34*Math.sin(rad(r.al)))+'"/>'+T(x0+40,cy-d1/2-16,'α = '+f(r.al)+'°','tl'))+
   G('gaya',AL(x0-50,cy,x0-4,cy)+T(x0-50,cy-8,'F<sub>a</sub> = '+f(v.Fa)+' N','tl')+AL(cx,cy-d1/2-60+0,cx,cy-d1/2-34+8)+T(cx+8,cy-d1/2-46,'N = '+f(r.N)+' N','tl'))+
   G('torsi','<path class="load glow" d="M'+(x1+14)+' '+(cy-24)+' A12 24 0 1 1 '+(x1+14)+' '+(cy+24)+'" marker-end="url(#al)"/>'+T(x1+6,cy-34,'T<sub>c</sub> = '+f(r.Tc)+' N·m','tl'))+
   G('tegangan','<circle class="dim glow" cx="'+cx+'" cy="'+(cy-d1/2-14)+'" r="12"/>'+T(cx,cy+d2/2+94,'σ naf = '+f(r.she)+' MPa','td','middle'))
  );}
});

// ===== 44. PEGAS KERUCUT =====
MODULES.push({
 id:'pegas-kerucut', cat:'Penumpu & pegas', title:'Pegas ulir kerucut',
 summary:'Kekakuan awal, defleksi, tegangan, dan batas blok pegas ulir tekan kerucut.',
 concept:'<p>Pegas kerucut memiliki lilitan dengan <b>diameter bertingkat</b>. Karena diameternya bervariasi, kekakuan dihitung dengan teori <b>Castigliano</b> dan <b>tegangan terbesar</b> terjadi pada lilitan paling besar. Ketika dibebani, lilitan besar mulai menumpuk lebih dulu sehingga pegas menjadi <b>progresif</b> (makin kaku). Bila selisih diameter cukup besar, lilitan dapat <b>masuk satu sama lain (telescoping)</b> sehingga tinggi blok sangat rendah.</p>',
 inputs:[{id:'d',label:'Diameter kawat d',unit:'mm',value:3,min:.3},{id:'D1',label:'Diameter lilitan kecil D₁',unit:'mm',value:20,min:3},{id:'D2',label:'Diameter lilitan besar D₂',unit:'mm',value:40,min:3},
  {id:'Na',label:'Lilitan aktif',unit:'–',value:6,min:1},{id:'ec',label:'Lilitan mati',unit:'–',value:1,min:0},{id:'L0',label:'Panjang bebas',unit:'mm',value:60,min:3},{id:'F',label:'Gaya kerja',unit:'N',value:60,min:0},
  {id:'G',label:'Modulus geser G',unit:'MPa',value:79300,min:1},{id:'Ssy',label:'Tegangan geser izin',unit:'MPa',value:700,min:1}],
 steps:[
  {title:'Kekakuan & defleksi awal',hl:['kekakuan'],cap:'Kekakuan awal pegas kerucut (linear).',
   why:'k = G·d⁴ / (2·N<sub>a</sub>·(D₁+D₂)(D₁²+D₂²)). Jika D₁ = D₂ rumus ini kembali ke pegas silinder G·d⁴/(8D³N). Defleksi linear y = F/k.',
   rows:[row('k','k','Kekakuan awal','G d⁴ / (2 N<sub>a</sub> (D₁+D₂)(D₁²+D₂²))',function(v){return f(v.G)+' × '+f(v.d)+'⁴ / (2 × '+f(v.Na)+' × ('+f(v.D1)+'+'+f(v.D2)+') × ('+f(v.D1)+'²+'+f(v.D2)+'²))';},function(v){return v.G*Math.pow(v.d,4)/(2*v.Na*(v.D1+v.D2)*(v.D1*v.D1+v.D2*v.D2));},'N/mm'),
    row('y','y','Defleksi linear','F / k',function(v,r){return f(v.F)+' / '+f(r.k);},function(v,r){return v.F/r.k;},'mm')]},
  {title:'Tinggi blok & batas defleksi',hl:['blok'],cap:'Apakah lilitan dapat masuk satu sama lain?',
   why:'Lilitan dapat telescoping bila selisih radial per lilitan (D₂−D₁)/(2N<sub>a</sub>) ≥ d. Jika ya, tinggi blok ≈ (lilitan mati + 1)·d; bila tidak, tinggi blok = (N<sub>a</sub> + lilitan mati)·d.',
   rows:[row('rad','Δr','Selisih radial per lilitan','(D₂ − D₁)/(2 N<sub>a</sub>)',function(v){return '('+f(v.D2)+' − '+f(v.D1)+')/(2 × '+f(v.Na)+')';},function(v){return (v.D2-v.D1)/(2*v.Na);},'mm'),
    row('nes','telescoping','Bisa masuk satu sama lain?','Δr ≥ d',function(v,r){return f(r.rad)+' ≥ '+f(v.d);},function(v,r){return r.rad>=v.d?1:0;},'(1 = ya)'),
    row('Hs','H<sub>s</sub>','Tinggi blok','telescoping: (ec+1)d · selain itu (N<sub>a</sub>+ec)d',function(v,r){return r.nes?'('+f(v.ec)+'+1) × '+f(v.d):'('+f(v.Na)+'+'+f(v.ec)+') × '+f(v.d);},function(v,r){return r.nes?(v.ec+1)*v.d:(v.Na+v.ec)*v.d;},'mm'),
    row('dmax','δ<sub>maks</sub>','Defleksi maksimum','L₀ − H<sub>s</sub>',function(v,r){return f(v.L0)+' − '+f(r.Hs);},function(v,r){return v.L0-r.Hs;},'mm'),
    row('Fs','F<sub>blok</sub>','Gaya saat blok (estimasi linear)','k·δ<sub>maks</sub>',function(v,r){return f(r.k)+' × '+f(r.dmax);},function(v,r){return r.k*r.dmax;},'N')]},
  {title:'Tegangan pada lilitan terbesar',hl:['tegangan'],cap:'Tegangan terbesar di lilitan berdiameter D₂.',
   why:'Dihitung pada D₂ dengan faktor Wahl. Dicek pada gaya kerja dan pada gaya saat blok.',
   rows:[row('C2','C','Indeks lilitan besar','D₂ / d',function(v){return f(v.D2)+' / '+f(v.d);},function(v){return v.D2/v.d;},'–'),
    row('Kw','K<sub>w</sub>','Faktor Wahl','(4C−1)/(4C−4)+0,615/C',function(v,r){return '(4×'+f(r.C2)+'−1)/(4×'+f(r.C2)+'−4) + 0,615/'+f(r.C2);},function(v,r){return (4*r.C2-1)/(4*r.C2-4)+0.615/r.C2;},'–'),
    row('t','τ','Tegangan pada F','K<sub>w</sub>·8·F·D₂/(π d³)',function(v,r){return f(r.Kw)+' × 8 × '+f(v.F)+' × '+f(v.D2)+' / (π × '+f(v.d)+'³)';},function(v,r){return r.Kw*8*v.F*v.D2/(PI*Math.pow(v.d,3));},'MPa'),
    row('SF','SF','Faktor keamanan','τ<sub>izin</sub> / τ',function(v,r){return f(v.Ssy)+' / '+f(r.t);},function(v,r){return v.Ssy/r.t;},'–'),
    row('ts','τ<sub>blok</sub>','Tegangan pada gaya blok','K<sub>w</sub>·8·F<sub>blok</sub>·D₂/(π d³)',function(v,r){return f(r.Kw)+' × 8 × '+f(r.Fs)+' × '+f(v.D2)+' / (π × '+f(v.d)+'³)';},function(v,r){return r.Kw*8*r.Fs*v.D2/(PI*Math.pow(v.d,3));},'MPa')]}
 ],
 checks:[chk('Faktor keamanan ≥ 1,2',function(v,r){return r.SF>=1.2;},function(v,r){return 'SF = '+f(r.SF)+'.';}),
  chk('Defleksi ≤ batas blok',function(v,r){return r.y<=r.dmax;},function(v,r){return 'y = '+f(r.y)+' ≤ '+f(r.dmax)+' mm.';}),
  chk('Tegangan pada blok ≤ izin',function(v,r){return r.ts<=v.Ssy;},function(v,r){return 'τ<sub>blok</sub> = '+f(r.ts)+' vs '+f(v.Ssy)+' MPa.';})],
 conclude:function(v,r,ok){return 'k awal <b>'+f(r.k)+' N/mm</b>, defleksi <b>'+f(r.y)+' mm</b>, tegangan <b>'+f(r.t)+' MPa</b>, tinggi blok <b>'+f(r.Hs)+' mm</b>. '+(ok?'Memenuhi.':'Periksa butir yang gagal.');},
 note:'Kekakuan awal linear; karakter progresif karena lilitan besar menumpuk bertahap tidak dimodelkan. Fatigue tidak dicek.',
 svg:function(v,r){
  var cx=170, top=50, bot=250, n=Math.round(clamp(v.Na,3,10)), Rb=clamp(v.D2*1.4,40,72), Rt=clamp(v.D1*1.4,18,Rb-10), s='';
  for(var k=0;k<=n;k++){var y=top+(bot-top)*k/(n+0.3)+8, R=Rt+(Rb-Rt)*k/n; s+='<path d="M'+(cx-R)+' '+(y+8)+' Q'+cx+' '+(y-10)+' '+(cx+R)+' '+(y)+'" fill="none" stroke="var(--ink)" stroke-width="'+clamp(v.d*1.5,3,7)+'" stroke-linecap="round"/>';}
  return sv('<rect class="fl" x="'+(cx-Rt-12)+'" y="'+(top-16)+'" width="'+(2*Rt+24)+'" height="10"/><rect class="fl" x="'+(cx-Rb-12)+'" y="'+(bot+14)+'" width="'+(2*Rb+24)+'" height="10"/>'+s+
   G('kekakuan',AL(cx,6,cx,top-18)+T(cx+8,24,'F = '+f(v.F)+' N','tl')+AD(cx+Rb+26,top,cx+Rb+26,top+clamp(r.y*2,24,70))+T(cx+Rb+32,top+16,'y = '+f(r.y)+' mm','td'))+
   G('blok',AD(cx-Rb-32,top,cx-Rb-32,bot)+T(cx-Rb-36,150,'L₀','td','end')+T(cx-Rb-36,168,'H<sub>s</sub> = '+f(r.Hs),'td','end'))+
   G('tegangan','<circle class="load glow" cx="'+(cx+Rb)+'" cy="'+(bot-6)+'" r="12"/>'+T(cx+Rb+18,bot-2,'τ = '+f(r.t)+' MPa','tl')+T(cx+Rb+18,bot+14,'D₂','td'))
  );}
});
})();
