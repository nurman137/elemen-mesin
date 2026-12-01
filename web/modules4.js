/* Materi bagian 4 (urutan sesuai sheet Excel). */
(function(){
var H=window.MH, sv=H.sv,T=H.T,AL=H.AL,AD=H.AD,G=H.G,clamp=H.clamp,row=H.row,chk=H.chk,f=H.f,PI=H.PI;
var MODULES=window.MODULES;
function rad(x){return x*PI/180;}
function deg(x){return x*180/PI;}

// =====================================================================
// 23. POROS LUWES
// =====================================================================
MODULES.push({
 id:'poros-luwes', cat:'Dasar perhitungan', title:'Poros luwes (puntir & kecepatan kritis)',
 summary:'Memeriksa puntir poros, kecepatan kritis lentur, dan kapasitas poros fleksibel tipe kabel.',
 concept:'<p>Selain kuat, poros harus cukup <b>kaku</b>. Poros yang terlalu lentur akan <b>terpuntir</b> berlebihan atau mulai <b>bergoyang (whirling)</b> ketika putarannya mendekati <b>kecepatan kritis</b> — frekuensi alami lentur poros bersama massa yang dibawanya. Sebagai tambahan, poros fleksibel tipe kabel dapat dibengkokkan tetapi kapasitas torsinya turun bila radius lengkung terlalu kecil.</p>',
 inputs:[
  {id:'T',label:'Torsi T',unit:'N·m',value:150,min:0},
  {id:'L',label:'Panjang poros L',unit:'mm',value:800,min:1},
  {id:'d',label:'Diameter luar d',unit:'mm',value:40,min:1},
  {id:'di',label:'Diameter dalam (0 = pejal)',unit:'mm',value:0,min:0},
  {id:'G',label:'Modulus geser G',unit:'MPa',value:79300,min:1},
  {id:'lim',label:'Batas puntir',unit:'°/m',value:0.5,min:.01,hint:'0,25–0,5 umum'},
  {id:'E',label:'Modulus elastis E',unit:'MPa',value:207000,min:1},
  {id:'rho',label:'Massa jenis',unit:'kg/m³',value:7850,min:100},
  {id:'md',label:'Massa cakram di tengah',unit:'kg',value:10,min:0},
  {id:'nop',label:'Putaran operasi',unit:'rpm',value:1450,min:1},
  {id:'Tr',label:'Torsi nominal kabel',unit:'N·m',value:3,min:0},
  {id:'Rm',label:'Radius lengkung min kabel',unit:'mm',value:150,min:1},
  {id:'R',label:'Radius lengkung terpasang',unit:'mm',value:300,min:1},
  {id:'Pf',label:'Daya kabel',unit:'kW',value:0.15,min:0},
  {id:'nf',label:'Putaran kabel',unit:'rpm',value:1000,min:1},
  {id:'fs',label:'Faktor servis kabel',unit:'–',value:1.5,min:1}
 ],
 steps:[
  {title:'Sudut puntir poros',hl:['puntir'],cap:'Torsi memuntir poros sebesar sudut <b>θ</b> sepanjang <b>L</b>.',
   why:'Sudut puntir θ = T·L / (G·J). J adalah momen inersia polar penampang. Sudut sering dinyatakan per meter agar mudah dibandingkan batas.',
   rows:[row('J','J','Momen inersia polar','J = π (d⁴ − d<sub>i</sub>⁴) / 32',function(v){return 'π × ('+f(v.d)+'⁴ − '+f(v.di)+'⁴) / 32';},function(v){return PI*(Math.pow(v.d,4)-Math.pow(v.di,4))/32;},'mm⁴'),
    row('th','θ','Sudut puntir','θ = T·L·1000 / (G·J)',function(v,r){return f(v.T)+' × '+f(v.L)+' × 1000 / ('+f(v.G)+' × '+f(r.J)+')';},function(v,r){return v.T*v.L*1000/(v.G*r.J);},'rad'),
    row('thm','θ/L','Puntir per meter','θ° / (L/1000)',function(v,r){return f(deg(r.th))+'° / '+f(v.L/1000);},function(v,r){return deg(r.th)/(v.L/1000);},'°/m'),
    row('ta','τ','Tegangan geser','τ = 16·T·1000·d / (π (d⁴ − d<sub>i</sub>⁴))',function(v){return '16 × '+f(v.T)+' × 1000 × '+f(v.d)+' / (π × ('+f(v.d)+'⁴ − '+f(v.di)+'⁴))';},function(v){return 16*v.T*1000*v.d/(PI*(Math.pow(v.d,4)-Math.pow(v.di,4)));},'MPa')]},
  {title:'Kecepatan kritis lentur',hl:['kritis'],cap:'Poros bersama cakram bergetar pada frekuensi alami lenturnya.',
   why:'Poros ditumpu sederhana dengan satu cakram di tengah. Kekakuan lentur k = 48EI/L³. Massa poros ikut dihitung (0,4857 × m<sub>poros</sub>). Putaran kritis = ω<sub>n</sub> × 60/(2π).',
   rows:[row('I','I','Momen inersia penampang','I = π (d⁴ − d<sub>i</sub>⁴) / 64',function(v){return 'π × ('+f(v.d)+'⁴ − '+f(v.di)+'⁴) / 64';},function(v){return PI*(Math.pow(v.d,4)-Math.pow(v.di,4))/64;},'mm⁴'),
    row('ms','m<sub>s</sub>','Massa poros','ρ·π/4·(d²−d<sub>i</sub>²)·L / 10⁹',function(v){return f(v.rho)+' × π/4 × ('+f(v.d)+'² − '+f(v.di)+'²) × '+f(v.L)+' / 10⁹';},function(v){return v.rho*PI/4*(v.d*v.d-v.di*v.di)*v.L/1e9;},'kg'),
    row('kb','k','Kekakuan lateral','k = 48·E·I / L³',function(v,r){return '48 × '+f(v.E)+' × '+f(r.I)+' / '+f(v.L)+'³';},function(v,r){return 48*v.E*r.I/Math.pow(v.L,3);},'N/mm'),
    row('wn','ω<sub>n</sub>','Frekuensi alami','ω<sub>n</sub> = √( k·1000 / (m<sub>d</sub> + 0,4857·m<sub>s</sub>) )',function(v,r){return '√( '+f(r.kb)+' × 1000 / ('+f(v.md)+' + 0,4857 × '+f(r.ms)+') )';},function(v,r){return Math.sqrt(r.kb*1000/(v.md+0.4857*r.ms));},'rad/s'),
    row('nc','n<sub>kritis</sub>','Putaran kritis','ω<sub>n</sub> · 60 / (2π)',function(v,r){return f(r.wn)+' × 60 / (2π)';},function(v,r){return r.wn*60/(2*PI);},'rpm'),
    row('rt','r','Rasio n operasi / n kritis','n<sub>op</sub> / n<sub>kritis</sub>',function(v,r){return f(v.nop)+' / '+f(r.nc);},function(v,r){return v.nop/r.nc;},'–')]},
  {title:'Poros fleksibel (kabel)',hl:['kabel'],cap:'Radius lengkung kecil menurunkan torsi yang boleh dipindahkan.',
   why:'Torsi diperlukan memakai faktor servis. Kapasitas kabel diturunkan bila radius lengkung terpasang lebih kecil dari radius minimum katalog.',
   rows:[row('Tn','T<sub>perlu</sub>','Torsi diperlukan','f<sub>s</sub>·9549·P / n',function(v){return f(v.fs)+' × 9549 × '+f(v.Pf)+' / '+f(v.nf);},function(v){return v.fs*9549*v.Pf/v.nf;},'N·m'),
    row('kbd','k<sub>b</sub>','Faktor penurunan lengkung','min(1 ; R / R<sub>m</sub>)',function(v){return 'min(1 ; '+f(v.R)+' / '+f(v.Rm)+')';},function(v){return Math.min(1,v.R/v.Rm);},'–'),
    row('Tc','T<sub>izin</sub>','Torsi izin pada lengkung','T<sub>r</sub> × k<sub>b</sub>',function(v,r){return f(v.Tr)+' × '+f(r.kbd);},function(v,r){return v.Tr*r.kbd;},'N·m')]}
 ],
 checks:[
  chk('Puntir ≤ batas',function(v,r){return r.thm<=v.lim;},function(v,r){return f(r.thm)+' °/m ≤ '+f(v.lim)+' °/m.';}),
  chk('Jauh dari putaran kritis',function(v,r){return r.rt<0.7||r.rt>1.3;},function(v,r){return 'rasio n/n<sub>kritis</sub> = '+f(r.rt)+' (hindari 0,7–1,3).';}),
  chk('Kabel: radius ≥ minimum & torsi cukup',function(v,r){return v.R>=v.Rm&&r.Tc>=r.Tn;},function(v,r){return 'T izin '+f(r.Tc)+' ≥ T perlu '+f(r.Tn)+' N·m; R '+f(v.R)+' ≥ '+f(v.Rm)+' mm.';})
 ],
 conclude:function(v,r,ok){return 'Puntir <b>'+f(r.thm)+' °/m</b>, putaran kritis <b>'+f(r.nc)+' rpm</b> (rasio '+f(r.rt)+'). '+(ok?'Poros cukup kaku.':'Perbesar diameter atau ubah posisi/kecepatan.');},
 note:'Kecepatan kritis memakai pendekatan Rayleigh untuk satu massa terpusat. Beberapa cakram: gunakan Dunkerley.',
 svg:function(v,r){
  var x0=50,x1=330,y=100, tw=clamp(deg(r.th)*6,2,18), s='';
  for(var k=0;k<=6;k++){var x=x0+k*(x1-x0)/6, off=(k/6)*tw; s+='<line class="ln" x1="'+x+'" y1="'+(y-14+off*0.3)+'" x2="'+(x+8)+'" y2="'+(y+14-off*0.3)+'" opacity=".6"/>';}
  var sag=clamp(r.rt<1?20/(1-Math.min(r.rt,0.9)*0.7):20,20,40);
  return sv('<rect class="fl" x="'+x0+'" y="'+(y-14)+'" width="'+(x1-x0)+'" height="28" rx="3" fill-opacity=".5"/>'+s+
   G('puntir','<path class="load glow" d="M'+(x1+14)+' '+(y-24)+' A14 24 0 1 1 '+(x1+14)+' '+(y+24)+'" marker-end="url(#al)"/>'+T(x1+30,y-28,'T','tl')+T(x0,y-24,'θ = '+f(deg(r.th))+'°','td')+AD(x0,y+30,x1,y+30)+T((x0+x1)/2,y+46,'L = '+f(v.L)+' mm','td','middle'))+
   '<path class="dim" d="M'+x0+' 190 Q'+((x0+x1)/2)+' '+(190+sag)+' '+x1+' 190" stroke-dasharray="4 3"/><path class="fl" d="M'+x0+' 190 l-8 14 h16z"/><path class="fl" d="M'+x1+' 190 l-8 14 h16z"/>'+
   G('kritis','<circle class="fl glow" cx="'+((x0+x1)/2)+'" cy="'+(190+sag/2)+'" r="14"/><path class="load glow" d="M'+(((x0+x1)/2)-30)+' '+(190+sag/2-24)+' a30 12 0 1 1 60 0" marker-end="url(#al)"/>'+T((x0+x1)/2,190+sag+30,'n<sub>kritis</sub> = '+f(r.nc)+' rpm','tl','middle'))+
   G('kabel','<path class="load glow" d="M60 262 C120 262 120 232 190 232 S270 262 330 262" stroke-width="4"/>'+T(195,222,'R = '+f(v.R)+' mm','td','middle')+T(195,288,'kabel · T izin = '+f(r.Tc)+' N·m','tl','middle'))
  );}
});

// =====================================================================
// 24. CAM
// =====================================================================
function camCalc(v){
  var w=2*PI*v.n/60, br=rad(v.be), Rp=v.Rb+v.Rr, pm=0, rm=1e6, mg=1e9, pts=[];
  for(var k=0;k<=20;k++){var x=k/20, f0,f1,f2;
    if(v.law==0){f0=(1-Math.cos(PI*x))/2; f1=PI/2*Math.sin(PI*x); f2=PI*PI/2*Math.cos(PI*x);}
    else{f0=x-Math.sin(2*PI*x)/(2*PI); f1=1-Math.cos(2*PI*x); f2=2*PI*Math.sin(2*PI*x);}
    var s=v.h*f0, sp=v.h/br*f1, spp=v.h/(br*br)*f2, a=spp*w*w;
    var ph=deg(Math.atan(Math.abs(sp)/(Rp+s))); pm=Math.max(pm,ph);
    var den=Math.pow(Rp+s,2)+2*sp*sp-(Rp+s)*spp, rho=den>0?Math.pow(Math.pow(Rp+s,2)+sp*sp,1.5)/den:1e6; rm=Math.min(rm,rho);
    mg=Math.min(mg,v.Fo+v.ks*s+v.mf*a/1000);
    pts.push([x,s,a,ph]);}
  return {w:w,br:br,Rp:Rp,pmax:pm,rmin:rm,mg:mg,pts:pts};
}
MODULES.push({
 id:'cam', cat:'Transmisi daya', title:'Cam & follower',
 summary:'Menganalisis gerak naik follower: kecepatan, percepatan, sudut tekan, radius lengkung, dan gaya pegas.',
 concept:'<p>Cam mengubah putaran menjadi <b>gerak lurus follower</b> menurut kurva yang dirancang. Pilihan kurva menentukan <b>kecepatan, percepatan, dan jerk</b>: kurva yang mulus (sikloid) memberi gerak lembut tetapi percepatan puncaknya lebih besar. Pemeriksaan penting: <b>sudut tekan</b> tidak terlalu besar (≤ 30°), profil tidak <b>undercut</b>, dan <b>pegas</b> menjaga follower selalu menempel.</p>',
 inputs:[
  {id:'law',label:'Hukum gerak',unit:'',value:1,options:[{label:'Harmonik sederhana',value:0},{label:'Sikloid',value:1}]},
  {id:'h',label:'Langkah naik h',unit:'mm',value:15,min:.1},
  {id:'be',label:'Sudut naik β',unit:'°',value:90,min:10},
  {id:'n',label:'Putaran cam',unit:'rpm',value:600,min:1},
  {id:'Rb',label:'Radius lingkaran dasar',unit:'mm',value:40,min:5},
  {id:'Rr',label:'Radius rol',unit:'mm',value:10,min:1},
  {id:'mf',label:'Massa follower',unit:'kg',value:0.3,min:0},
  {id:'ks',label:'Kekakuan pegas',unit:'N/mm',value:3,min:0},
  {id:'Fo',label:'Gaya awal pegas',unit:'N',value:20,min:0}
 ],
 steps:[
  {title:'Kecepatan sudut & radius pitch',hl:['gerak'],cap:'Gerak follower diplot terhadap sudut putar cam.',
   why:'Kecepatan sudut ω dibutuhkan untuk mengubah turunan terhadap sudut menjadi turunan terhadap waktu. Radius pitch R<sub>p</sub> = radius dasar + radius rol adalah jari-jari lintasan pusat rol.',
   rows:[row('w','ω','Kecepatan sudut cam','ω = 2π·n / 60',function(v){return '2π × '+f(v.n)+' / 60';},function(v){return 2*PI*v.n/60;},'rad/s'),
    row('br','β','Sudut naik','β = β° · π/180',function(v){return f(v.be)+'° × π/180';},function(v){return rad(v.be);},'rad'),
    row('Rp','R<sub>p</sub>','Radius pitch','R<sub>p</sub> = R<sub>b</sub> + R<sub>r</sub>',function(v){return f(v.Rb)+' + '+f(v.Rr);},function(v){return v.Rb+v.Rr;},'mm')]},
  {title:'Kecepatan, percepatan, jerk maksimum',hl:['kecepatan','gerak'],cap:'Kurva yang berbeda memberi puncak kecepatan dan percepatan berbeda.',
   why:'Rumus puncak tergantung hukum gerak. Percepatan besar → gaya inersia besar. Pada harmonik sederhana jerk secara teori tak hingga di awal dan akhir (kejutan).',
   rows:[row('vmax','v<sub>maks</sub>','Kecepatan maksimum','SHM: πhω/(2β) · Sikloid: 2hω/β',function(v,r){return v.law==0?'π × '+f(v.h)+' × '+f(r.w)+' / (2 × '+f(r.br)+')':'2 × '+f(v.h)+' × '+f(r.w)+' / '+f(r.br);},function(v,r){return v.law==0?PI*v.h*r.w/(2*r.br):2*v.h*r.w/r.br;},'mm/s'),
    row('amax','a<sub>maks</sub>','Percepatan maksimum','SHM: π²hω²/(2β²) · Sikloid: 2πhω²/β²',function(v,r){return v.law==0?'π² × '+f(v.h)+' × '+f(r.w)+'² / (2 × '+f(r.br)+'²)':'2π × '+f(v.h)+' × '+f(r.w)+'² / '+f(r.br)+'²';},function(v,r){return v.law==0?PI*PI*v.h*r.w*r.w/(2*r.br*r.br):2*PI*v.h*r.w*r.w/(r.br*r.br);},'mm/s²'),
    row('jmax','j<sub>maks</sub>','Jerk maksimum','Sikloid: 4π²hω³/β³',function(v,r){return v.law==0?'tak hingga (SHM)':'4π² × '+f(v.h)+' × '+f(r.w)+'³ / '+f(r.br)+'³';},function(v,r){return v.law==0?Infinity:4*PI*PI*v.h*Math.pow(r.w,3)/Math.pow(r.br,3);},'mm/s³')]},
  {title:'Sudut tekan & radius lengkung',hl:['tekan'],cap:'Sudut tekan <b>φ</b> antara gaya cam dan arah gerak follower.',
   why:'Sudut tekan φ = atan( |ds/dθ| / (R<sub>p</sub> + s) ); bila terlalu besar follower macet. Radius lengkung kurva pitch harus lebih besar dari radius rol, kalau tidak profil terpotong (undercut). Nilai dihitung pada 21 titik sepanjang langkah naik.',
   rows:[row('pmax','φ<sub>maks</sub>','Sudut tekan maksimum','φ = atan(|s′| / (R<sub>p</sub> + s)), nilai terbesar',function(v){return 'dari 21 titik sepanjang β';},function(v){return camCalc(v).pmax;},'°'),
    row('rmin','ρ<sub>min</sub>','Radius lengkung pitch minimum','ρ = ((R<sub>p</sub>+s)²+s′²)<sup>3/2</sup> / ((R<sub>p</sub>+s)²+2s′²−(R<sub>p</sub>+s)s″)',function(v){return 'nilai terkecil dari 21 titik';},function(v){return camCalc(v).rmin;},'mm')]},
  {title:'Gaya pegas menjaga kontak',hl:['pegas'],cap:'Pegas harus menahan gaya inersia saat follower melambat.',
   why:'Saat pelambatan, gaya inersia m·a cenderung melepas follower dari cam. Margin = F<sub>o</sub> + k·s + m·a (a negatif saat melambat) harus tetap positif.',
   rows:[row('mg','margin','Margin gaya pegas minimum','F<sub>o</sub> + k·s + m·a / 1000, nilai terkecil',function(v){return f(v.Fo)+' + '+f(v.ks)+'·s + '+f(v.mf)+'·a / 1000';},function(v){return camCalc(v).mg;},'N')]}
 ],
 checks:[
  chk('Sudut tekan ≤ 30°',function(v,r){return r.pmax<=30;},function(v,r){return 'φ<sub>maks</sub> = '+f(r.pmax)+'°.';}),
  chk('Tidak undercut (ρ > R<sub>r</sub>)',function(v,r){return r.rmin>v.Rr;},function(v,r){return 'ρ<sub>min</sub> = '+f(r.rmin)+' mm, rol '+f(v.Rr)+' mm.';}),
  chk('Follower tidak lompat',function(v,r){return r.mg>0;},function(v,r){return 'Margin pegas = '+f(r.mg)+' N.';})
 ],
 conclude:function(v,r,ok){return 'v<sub>maks</sub> = <b>'+f(r.vmax)+' mm/s</b>, a<sub>maks</sub> = <b>'+f(r.amax/1000)+' m/s²</b>, sudut tekan <b>'+f(r.pmax)+'°</b>. '+(ok?'Desain cam memenuhi.':'Perbesar radius dasar atau tambah pegas.');},
 note:'Hanya fase naik, follower translasi dengan rol (offset 0). Tegangan kontak Hertz belum dicek.',
 svg:function(v,r){
  var c=camCalc(v), px=40, py=40, pw=200, ph=90, path='';
  c.pts.forEach(function(p,i){path+=(i?'L':'M')+(px+p[0]*pw)+' '+(py+ph-p[1]/v.h*ph)+' ';});
  var maxa=Math.max.apply(null,c.pts.map(function(p){return Math.abs(p[2]);}))||1, pa='';
  c.pts.forEach(function(p,i){pa+=(i?'L':'M')+(px+p[0]*pw)+' '+(py+ph+60-p[2]/maxa*22)+' ';});
  var ccx=330, ccy=210, Rb=clamp(v.Rb*1.1,30,60), Rr=clamp(v.Rr*1.1,6,16), lift=clamp(v.h*1.2,8,30);
  var fy=ccy-Rb-Rr-lift*0.5;
  return sv('<line class="thin" x1="'+px+'" y1="'+(py+ph)+'" x2="'+(px+pw)+'" y2="'+(py+ph)+'"/><line class="thin" x1="'+px+'" y1="'+py+'" x2="'+px+'" y2="'+(py+ph)+'"/>'+
   G('gerak','<path class="dim glow" d="'+path+'" stroke-width="2.6"/>'+T(px+pw+6,py+10,'s','td')+T(px+pw/2,py+ph+14,'θ → β = '+f(v.be)+'°','td','middle')+T(px,py-8,'h = '+f(v.h)+' mm','td'))+
   G('kecepatan','<path class="load glow" d="'+pa+'" stroke-width="2"/>'+T(px+pw+6,py+ph+60,'a','tl')+T(px,py+ph+34,'a<sub>maks</sub> = '+f(r.amax/1000)+' m/s²','tl'))+
   '<circle class="fl" cx="'+ccx+'" cy="'+ccy+'" r="'+Rb+'" fill-opacity=".6"/><circle class="ln" cx="'+ccx+'" cy="'+ccy+'" r="4"/>'+
   '<circle class="fl" cx="'+ccx+'" cy="'+(ccy-Rb-Rr)+'" r="'+Rr+'"/>'+
   '<rect class="fl" x="'+(ccx-6)+'" y="'+(ccy-Rb-Rr-Rr-lift-30)+'" width="12" height="'+(lift+30)+'"/>'+
   G('tekan','<line class="load glow" x1="'+ccx+'" y1="'+(ccy-Rb-Rr)+'" x2="'+(ccx+26)+'" y2="'+(ccy-Rb-Rr-26*Math.tan(rad(c.pmax)))+'"/><line class="dim" x1="'+ccx+'" y1="'+(ccy-Rb-Rr)+'" x2="'+ccx+'" y2="'+(ccy-Rb-Rr-40)+'" stroke-dasharray="3 3"/>'+T(ccx+34,ccy-Rb-Rr-6,'φ = '+f(c.pmax)+'°','tl'))+
   G('pegas','<path class="ln glow" d="M'+(ccx+10)+' '+(ccy-Rb-Rr*2-lift-6)+' l8 6 l-16 6 l16 6 l-16 6 l8 6" fill="none"/>'+T(ccx+26,ccy-Rb-Rr*2-lift+10,'pegas','td'))
  );}
});

// =====================================================================
// 25. BATANG TORSI
// =====================================================================
MODULES.push({
 id:'batang-torsi', cat:'Penumpu & pegas', title:'Pegas batang torsi',
 summary:'Menghitung kekakuan, sudut puntir, tegangan, dan energi tersimpan pada batang torsi.',
 concept:'<p>Batang torsi adalah <b>batang lurus yang dipuntir</b> sebagai pegas — sering dipakai pada suspensi kendaraan. Satu ujung dijepit, ujung lainnya diberi <b>lengan</b> tempat gaya bekerja. Karena batang hanya mengalami puntir murni, perhitungannya langsung: sudut puntir sebanding dengan momen dan panjang, berbanding terbalik dengan kekakuan puntir <b>G·J</b>.</p>',
 inputs:[
  {id:'d',label:'Diameter luar d',unit:'mm',value:22,min:1},
  {id:'di',label:'Diameter dalam (0 = pejal)',unit:'mm',value:0,min:0},
  {id:'L',label:'Panjang efektif L',unit:'mm',value:900,min:1},
  {id:'G',label:'Modulus geser G',unit:'MPa',value:79300,min:1},
  {id:'r',label:'Panjang lengan r',unit:'mm',value:300,min:1},
  {id:'F',label:'Gaya kerja F',unit:'N',value:2500,min:0},
  {id:'Ssy',label:'Tegangan geser izin',unit:'MPa',value:700,min:1,hint:'Prasetel ≈ 700–1000'},
  {id:'thl',label:'Batas sudut puntir',unit:'°',value:40,min:1}
 ],
 steps:[
  {title:'Momen puntir dan inersia polar',hl:['beban','batang'],cap:'Gaya <b>F</b> pada lengan <b>r</b> memuntir batang.',
   why:'Momen puntir T = F·r. J adalah momen inersia polar; untuk batang berongga dikurangi bagian dalam.',
   rows:[row('T','T','Momen puntir','T = F · r',function(v){return f(v.F)+' × '+f(v.r);},function(v){return v.F*v.r;},'N·mm'),
    row('J','J','Inersia polar','J = π (d⁴ − d<sub>i</sub>⁴) / 32',function(v){return 'π × ('+f(v.d)+'⁴ − '+f(v.di)+'⁴) / 32';},function(v){return PI*(Math.pow(v.d,4)-Math.pow(v.di,4))/32;},'mm⁴')]},
  {title:'Kekakuan & sudut puntir',hl:['sudut'],cap:'Ujung batang berputar sebesar sudut <b>θ</b>.',
   why:'Kekakuan puntir k<sub>t</sub> = G·J/L. Sudut puntir θ = T/k<sub>t</sub>. Defleksi di ujung lengan y = θ·r dan kekakuan efektif di titik beban k = F/y.',
   rows:[row('kt','k<sub>t</sub>','Kekakuan puntir','k<sub>t</sub> = G·J / L',function(v,r){return f(v.G)+' × '+f(r.J)+' / '+f(v.L);},function(v,r){return v.G*r.J/v.L;},'N·mm/rad'),
    row('th','θ','Sudut puntir','θ = T / k<sub>t</sub>',function(v,r){return f(r.T)+' / '+f(r.kt);},function(v,r){return r.T/r.kt;},'rad'),
    row('thd','θ','Sudut puntir','θ° = θ · 180/π',function(v,r){return f(r.th)+' × 180/π';},function(v,r){return deg(r.th);},'°'),
    row('y','y','Defleksi di ujung lengan','y = θ · r',function(v,r){return f(r.th)+' × '+f(v.r);},function(v,r){return r.th*v.r;},'mm'),
    row('kw','k','Kekakuan di titik beban','k = F / y',function(v,r){return f(v.F)+' / '+f(r.y);},function(v,r){return v.F/r.y;},'N/mm')]},
  {title:'Tegangan & energi',hl:['penampang'],cap:'Tegangan geser terbesar di permukaan batang.',
   why:'Tegangan geser puntir τ = 16·T·d / (π (d⁴ − d<sub>i</sub>⁴)). Energi tersimpan sama dengan setengah momen kali sudut.',
   rows:[row('tau','τ','Tegangan geser','τ = 16·T·d / (π (d⁴ − d<sub>i</sub>⁴))',function(v,r){return '16 × '+f(r.T)+' × '+f(v.d)+' / (π × ('+f(v.d)+'⁴ − '+f(v.di)+'⁴))';},function(v,r){return 16*r.T*v.d/(PI*(Math.pow(v.d,4)-Math.pow(v.di,4)));},'MPa'),
    row('SF','SF','Faktor keamanan','τ<sub>izin</sub> / τ',function(v,r){return f(v.Ssy)+' / '+f(r.tau);},function(v,r){return v.Ssy/r.tau;},'–'),
    row('U','U','Energi tersimpan','U = ½·T·θ / 1000',function(v,r){return '½ × '+f(r.T)+' × '+f(r.th)+' / 1000';},function(v,r){return 0.5*r.T*r.th/1000;},'J')]}
 ],
 checks:[
  chk('Tegangan aman (SF ≥ 1)',function(v,r){return r.SF>=1;},function(v,r){return 'SF = '+f(r.SF)+'.';}),
  chk('Sudut ≤ batas',function(v,r){return r.thd<=v.thl;},function(v,r){return 'θ = '+f(r.thd)+'° ≤ '+f(v.thl)+'°.';})
 ],
 conclude:function(v,r,ok){return 'Kekakuan di titik beban <b>'+f(r.kw)+' N/mm</b>, sudut puntir <b>'+f(r.thd)+'°</b>, tegangan <b>'+f(r.tau)+' MPa</b>, energi <b>'+f(r.U)+' J</b>. '+(ok?'Memenuhi.':'Perbesar diameter atau perpanjang batang.');},
 note:'Konsentrasi tegangan di ujung (serrasi/heksagon) dan fatigue belum dicek; prasetel menambah umur.',
 svg:function(v,r){
  var x0=60,x1=300,y=140,hh=clamp(v.d*1.2,14,34), tw=clamp(r.thd,3,40), s='';
  for(var k=1;k<=7;k++){var x=x0+k*(x1-x0)/8, off=k/8*tw; s+='<line class="ln" x1="'+x+'" y1="'+(y-hh/2)+'" x2="'+(x+off*0.25)+'" y2="'+(y+hh/2)+'" opacity=".5"/>';}
  var a=rad(Math.min(r.thd,45)), lx=x1+56*Math.cos(a), ly=y-56*Math.sin(a)+56*0;
  return sv('<rect class="hatch" x="'+(x0-26)+'" y="'+(y-48)+'" width="26" height="96"/><rect class="fl glow" x="'+x0+'" y="'+(y-hh/2)+'" width="'+(x1-x0)+'" height="'+hh+'" fill-opacity=".6"/>'+s+
   '<line class="ln" x1="'+x1+'" y1="'+y+'" x2="'+x1+'" y2="'+(y-80)+'" stroke-width="3"/><line class="thin" x1="'+x1+'" y1="'+y+'" x2="'+x1+'" y2="'+(y+80)+'"/>'+
   '<line class="ln" x1="'+x1+'" y1="'+y+'" x2="'+(x1+Math.sin(a)*80)+'" y2="'+(y-Math.cos(a)*80)+'" stroke-width="3" opacity="0"/>'+
   G('beban',AL(x1+70,y-80,x1+70,y-24)+T(x1+78,y-60,'F = '+f(v.F)+' N','tl')+'<line class="ln" x1="'+x1+'" y1="'+(y-80)+'" x2="'+(x1+70)+'" y2="'+(y-80)+'" stroke-width="3"/>'+AD(x1,y-96,x1+70,y-96)+T(x1+35,y-102,'r','td','middle'))+
   G('batang',AD(x0,y+hh/2+26,x1,y+hh/2+26)+T((x0+x1)/2,y+hh/2+42,'L = '+f(v.L)+' mm','td','middle'))+
   G('sudut','<path class="load glow" d="M'+(x1+28)+' '+(y-8)+' A30 30 0 0 0 '+(x1+28*Math.cos(a))+' '+(y-28*Math.sin(a))+'" marker-end="url(#al)"/>'+T(x1+36,y+30,'θ = '+f(r.thd)+'°','tl'))+
   G('penampang','<circle class="hatch glow" cx="360" cy="230" r="'+clamp(v.d*0.9,12,28)+'"/>'+T(360,276,'τ = '+f(r.tau)+' MPa','tl','middle'))
  );}
});

// =====================================================================
// 26. ULIR DAYA
// =====================================================================
var THR=[['Persegi (square)',0],['ACME 29°',14.5],['Trapesium ISO 30°',15]];
MODULES.push({
 id:'ulir-daya', cat:'Sambungan', title:'Ulir daya (power screw)',
 summary:'Menghitung torsi, efisiensi, tegangan, tumpu mur, dan tekuk pada ulir penggerak.',
 concept:'<p>Ulir daya (dongkrak, ragum, penggerak linear) mengubah <b>putaran menjadi gerak lurus</b> dengan gaya besar. Ulir bekerja seperti bidang miring yang membelit silinder: <b>sudut lead λ</b> menentukan efisiensi dan apakah ulir <b>swakunci</b> (tidak turun sendiri). Perhitungannya: torsi, tegangan pada batang, tekanan pada ulir mur, dan <b>tekuk</b> bila batang panjang.</p>',
 inputs:[
  {id:'th',label:'Tipe ulir',unit:'',value:2,options:THR.map(function(x,i){return {label:x[0],value:i};})},
  {id:'d',label:'Diameter nominal d',unit:'mm',value:36,min:5},
  {id:'p',label:'Pitch p',unit:'mm',value:6,min:.5},
  {id:'ns',label:'Jumlah ulir (start)',unit:'–',value:1,min:1},
  {id:'F',label:'Beban aksial F',unit:'N',value:20000,min:0},
  {id:'mu',label:'Gesek ulir',unit:'–',value:0.15,min:.02},
  {id:'muc',label:'Gesek kerah',unit:'–',value:0.12,min:0},
  {id:'rc',label:'Radius rata-rata kerah',unit:'mm',value:25,min:0},
  {id:'H',label:'Tinggi mur H',unit:'mm',value:50,min:1},
  {id:'wr',label:'Tebal akar ulir (fraksi pitch)',unit:'–',value:0.65,min:.3},
  {id:'Sy',label:'Luluh poros S<sub>y</sub>',unit:'MPa',value:350,min:1},
  {id:'pa',label:'Tumpu izin mur',unit:'MPa',value:12,min:1},
  {id:'Lc',label:'Panjang bebas tekan',unit:'mm',value:500,min:1},
  {id:'Kc',label:'Faktor ujung K',unit:'–',value:2,min:.5,hint:'1 sendi-sendi · 0,5 jepit-jepit · 2 jepit-bebas'},
  {id:'E',label:'Modulus E',unit:'MPa',value:207000,min:1},
  {id:'n',label:'Putaran ulir',unit:'rpm',value:100,min:0}
 ],
 steps:[
  {title:'Geometri ulir',hl:['geometri'],cap:'Diameter rata-rata d<sub>m</sub> dan akar d<sub>r</sub> dipakai dalam perhitungan.',
   why:'Lead l adalah gerak aksial per satu putaran = jumlah start × pitch. Diameter rata-rata dan akar mendekati d − p/2 dan d − p.',
   rows:[row('al','α','Setengah sudut ulir','data tipe ulir',function(v){return THR[v.th][0]+' → '+f(THR[v.th][1])+'°';},function(v){return THR[v.th][1];},'°'),
    row('l','l','Lead','l = n<sub>s</sub> · p',function(v){return f(v.ns)+' × '+f(v.p);},function(v){return v.ns*v.p;},'mm'),
    row('dm','d<sub>m</sub>','Diameter rata-rata','d − p/2',function(v){return f(v.d)+' − '+f(v.p)+'/2';},function(v){return v.d-v.p/2;},'mm'),
    row('dr','d<sub>r</sub>','Diameter akar','d − p',function(v){return f(v.d)+' − '+f(v.p);},function(v){return v.d-v.p;},'mm'),
    row('sec','sec α','Faktor sudut','1 / cos α',function(v,r){return '1 / cos '+f(r.al)+'°';},function(v,r){return 1/Math.cos(rad(r.al));},'–')]},
  {title:'Torsi & efisiensi',hl:['torsi'],cap:'Torsi menggerakkan ulir dan melawan gesek kerah.',
   why:'Torsi mengangkat beban T<sub>u</sub> = F·d<sub>m</sub>/2 · (l + π μ d<sub>m</sub> sec α) / (π d<sub>m</sub> − μ l sec α) + F μ<sub>c</sub> r<sub>c</sub>. Menurunkan: tanda l dibalik. Efisiensi η = F·l / (2π·T<sub>u</sub>).',
   rows:[row('Tu','T<sub>naik</sub>','Torsi mengangkat','T = F·d<sub>m</sub>/2·(l+πμd<sub>m</sub>secα)/(πd<sub>m</sub>−μl secα) + F μ<sub>c</sub> r<sub>c</sub>',function(v,r){return f(v.F)+' × '+f(r.dm)+'/2 × ('+f(r.l)+' + π×'+f(v.mu)+'×'+f(r.dm)+'×'+f(r.sec)+') / (π×'+f(r.dm)+' − '+f(v.mu)+'×'+f(r.l)+'×'+f(r.sec)+') + '+f(v.F)+'×'+f(v.muc)+'×'+f(v.rc);},function(v,r){return v.F*r.dm/2*(r.l+PI*v.mu*r.dm*r.sec)/(PI*r.dm-v.mu*r.l*r.sec)+v.F*v.muc*v.rc;},'N·mm'),
    row('Tl','T<sub>turun</sub>','Torsi menurunkan','tanda l dibalik',function(v,r){return 'rumus yang sama dengan (πμd<sub>m</sub>secα − l)';},function(v,r){return v.F*r.dm/2*(PI*v.mu*r.dm*r.sec-r.l)/(PI*r.dm+v.mu*r.l*r.sec)+v.F*v.muc*v.rc;},'N·mm'),
    row('eta','η','Efisiensi','η = F·l / (2π·T<sub>naik</sub>)',function(v,r){return f(v.F)+' × '+f(r.l)+' / (2π × '+f(r.Tu)+')';},function(v,r){return v.F*r.l/(2*PI*r.Tu);},'–'),
    row('Pw','P','Daya penggerak','T·ω / 1000',function(v,r){return f(r.Tu/1000)+' × 2π × '+f(v.n)+'/60';},function(v,r){return r.Tu/1000*2*PI*v.n/60;},'W')]},
  {title:'Tegangan pada batang ulir',hl:['batang'],cap:'Batang menahan tekan dan puntir sekaligus.',
   why:'Tegangan aksial dan geser puntir dihitung pada diameter akar, lalu digabung menjadi tegangan von Mises.',
   rows:[row('sg','σ','Tegangan aksial','4F / (π d<sub>r</sub>²)',function(v,r){return '4 × '+f(v.F)+' / (π × '+f(r.dr)+'²)';},function(v,r){return 4*v.F/(PI*r.dr*r.dr);},'MPa'),
    row('tg','τ','Geser puntir','16 T / (π d<sub>r</sub>³)',function(v,r){return '16 × '+f(r.Tu)+' / (π × '+f(r.dr)+'³)';},function(v,r){return 16*r.Tu/(PI*Math.pow(r.dr,3));},'MPa'),
    row('sv','σ<sub>vm</sub>','Tegangan von Mises','√(σ² + 3τ²)',function(v,r){return '√('+f(r.sg)+'² + 3 × '+f(r.tg)+'²)';},function(v,r){return Math.sqrt(r.sg*r.sg+3*r.tg*r.tg);},'MPa'),
    row('SF1','SF','Faktor keamanan','S<sub>y</sub> / σ<sub>vm</sub>',function(v,r){return f(v.Sy)+' / '+f(r.sv);},function(v,r){return v.Sy/r.sv;},'–')]},
  {title:'Ulir pada mur',hl:['mur'],cap:'Beban dibagi pada beberapa ulir sepanjang tinggi mur.',
   why:'Jumlah ulir yang memikul beban n<sub>t</sub> = H/p. Tekanan tumpu ulir dan geser akar ulir diperiksa.',
   rows:[row('nt','n<sub>t</sub>','Ulir menahan beban','H / p',function(v){return f(v.H)+' / '+f(v.p);},function(v){return v.H/v.p;},'–'),
    row('pb','p<sub>tumpu</sub>','Tekanan tumpu ulir','2F / (π d<sub>m</sub> n<sub>t</sub> p)',function(v,r){return '2 × '+f(v.F)+' / (π × '+f(r.dm)+' × '+f(r.nt)+' × '+f(v.p)+')';},function(v,r){return 2*v.F/(PI*r.dm*r.nt*v.p);},'MPa'),
    row('ts','τ<sub>akar</sub>','Geser akar ulir','F / (π d<sub>r</sub> n<sub>t</sub> w<sub>r</sub> p)',function(v,r){return f(v.F)+' / (π × '+f(r.dr)+' × '+f(r.nt)+' × '+f(v.wr)+' × '+f(v.p)+')';},function(v,r){return v.F/(PI*r.dr*r.nt*v.wr*v.p);},'MPa')]},
  {title:'Tekuk batang',hl:['tekuk'],cap:'Batang langsing dapat tekuk sebelum luluh.',
   why:'Kelangsingan λ = K·L / (d<sub>r</sub>/4). Jika λ besar → Euler; jika kecil → Johnson. Faktor keamanan tekuk disarankan ≥ 3.',
   rows:[row('lam','λ','Kelangsingan','K·L / (d<sub>r</sub>/4)',function(v,r){return f(v.Kc)+' × '+f(v.Lc)+' / ('+f(r.dr)+'/4)';},function(v,r){return v.Kc*v.Lc/(r.dr/4);},'–'),
    row('lc','λ<sub>c</sub>','Kelangsingan batas','√(2π²E / S<sub>y</sub>)',function(v){return '√(2π² × '+f(v.E)+' / '+f(v.Sy)+')';},function(v){return Math.sqrt(2*PI*PI*v.E/v.Sy);},'–'),
    row('Fcr','F<sub>cr</sub>','Beban kritis','Euler: π²E·I/(K L)² · Johnson: A·S<sub>y</sub>(1 − S<sub>y</sub>λ²/(4π²E))',function(v,r){return r.lam>=r.lc?'Euler':'Johnson';},function(v,r){return r.lam>=r.lc?PI*PI*v.E*PI*Math.pow(r.dr,4)/64/Math.pow(v.Kc*v.Lc,2):PI*r.dr*r.dr/4*v.Sy*(1-v.Sy*r.lam*r.lam/(4*PI*PI*v.E));},'N'),
    row('nb','SF<sub>tekuk</sub>','Faktor keamanan tekuk','F<sub>cr</sub> / F',function(v,r){return f(r.Fcr)+' / '+f(v.F);},function(v,r){return r.Fcr/v.F;},'–')]}
 ],
 checks:[
  chk('Poros aman (SF ≥ 2)',function(v,r){return r.SF1>=2;},function(v,r){return 'SF = '+f(r.SF1)+'.';}),
  chk('Tumpu ulir ≤ izin',function(v,r){return r.pb<=v.pa;},function(v,r){return 'p = '+f(r.pb)+' ≤ '+f(v.pa)+' MPa.';}),
  chk('Tekuk aman (SF ≥ 3)',function(v,r){return r.nb>=3;},function(v,r){return 'SF tekuk = '+f(r.nb)+'.';}),
  chk('Swakunci',function(v,r){return Math.PI*v.mu*r.dm*r.sec>r.l;},function(v,r){return Math.PI*v.mu*r.dm*r.sec>r.l?'Ulir swakunci (tidak turun sendiri) — jangan diandalkan bila ada getaran.':'Ulir TIDAK swakunci; perlu rem/penahan beban.';})
 ],
 conclude:function(v,r,ok){return 'Torsi mengangkat <b>'+f(r.Tu/1000)+' N·m</b>, efisiensi <b>'+f(r.eta)+'</b>, SF tekuk <b>'+f(r.nb)+'</b>. '+(ok?'Memenuhi.':'Periksa butir yang gagal.');},
 note:'Fatigue ulir dan keausan mur belum dicek; ulir tunggal sebagai pendekatan.',
 svg:function(v,r){
  var cx=210, w=clamp(v.d*1.4,26,46), s='';
  for(var y=100;y<=260;y+=14) s+='<line class="ln" x1="'+(cx-w/2)+'" y1="'+y+'" x2="'+(cx+w/2)+'" y2="'+(y+6)+'"/>';
  var nutTop=180;
  return sv('<rect class="fl" x="'+(cx-w/2)+'" y="60" width="'+w+'" height="214" fill-opacity=".4"/>'+s+
   '<rect class="fl" x="130" y="48" width="160" height="12"/><rect class="hatch" x="'+(cx-w/2-22)+'" y="'+nutTop+'" width="'+(w+44)+'" height="'+clamp(v.H*0.9,24,60)+'" fill-opacity=".8"/>'+
   '<rect class="hatch" x="110" y="276" width="200" height="12"/>'+
   G('beban',AL(cx,10,cx,46)+T(cx+8,24,'F = '+f(v.F)+' N','tl'))+
   G('torsi','<path class="load glow" d="M'+(cx-w/2-30)+' 120 A'+(w/2+30)+' 12 0 0 0 '+(cx+w/2+30)+' 120" marker-end="url(#al)"/>'+T(cx,142,'T = '+f(r.Tu/1000)+' N·m','tl','middle'))+
   G('geometri',AD(cx-w/2,92,cx+w/2,92)+T(cx+w/2+8,90,'d','td')+AD(cx+w/2+30,100,cx+w/2+30,114)+T(cx+w/2+36,112,'p','td')+T(cx+w/2+30,128,'λ = '+f(deg(Math.atan(r.l/(PI*r.dm))))+'°','td'))+
   G('mur',AD(cx+w/2+34,nutTop,cx+w/2+34,nutTop+clamp(v.H*0.9,24,60))+T(cx+w/2+42,nutTop+24,'H','td'))+
   G('batang',T(cx-w/2-8,240,'σ<sub>vm</sub> = '+f(r.sv)+' MPa','tl','end'))+
   G('tekuk','<path class="dim glow" d="M'+(cx-w/2-30)+' 62 q-14 110 0 214" stroke-dasharray="5 3"/>'+T(cx-w/2-38,170,'L<sub>c</sub>','td','end'))
  );}
});

// =====================================================================
// 27. POROS ENGKOL
// =====================================================================
MODULES.push({
 id:'poros-engkol', cat:'Dasar perhitungan', title:'Poros engkol (center crank)',
 summary:'Memeriksa crankpin, web, dan journal poros engkol satu throw pada dua kasus beban.',
 concept:'<p>Poros engkol mengubah <b>gerak bolak-balik piston</b> menjadi putaran. Ada dua kasus beban penting: (1) <b>Engkol di titik mati atas</b> — gaya gas maksimum, tidak ada torsi, bagian ditahan <b>lentur</b>; (2) <b>Torsi maksimum</b> — gaya lebih kecil tetapi engkol miring sehingga timbul torsi dan lentur bersama. Setiap bagian (<b>crankpin, web, journal</b>) diperiksa terpisah.</p>',
 inputs:[
  {id:'D',label:'Diameter silinder',unit:'mm',value:100,min:10},
  {id:'pm',label:'Tekanan gas maks',unit:'MPa',value:4,min:0},
  {id:'p2',label:'Tekanan pada torsi maks',unit:'MPa',value:1.5,min:0},
  {id:'th',label:'Sudut engkol (kasus 2)',unit:'°',value:30,min:1},
  {id:'r',label:'Radius engkol r',unit:'mm',value:60,min:1},
  {id:'nl',label:'Rasio l/r',unit:'–',value:4,min:2},
  {id:'dp',label:'Diameter crankpin',unit:'mm',value:60,min:5},
  {id:'lp',label:'Panjang crankpin',unit:'mm',value:70,min:5},
  {id:'dj',label:'Diameter journal',unit:'mm',value:60,min:5},
  {id:'lc',label:'Panjang bantalan utama',unit:'mm',value:80,min:5},
  {id:'w',label:'Lebar web',unit:'mm',value:90,min:5},
  {id:'tw',label:'Tebal web',unit:'mm',value:35,min:5},
  {id:'Sy',label:'Luluh bahan',unit:'MPa',value:450,min:1},
  {id:'SF',label:'Faktor keamanan',unit:'–',value:3,min:1},
  {id:'pba',label:'Tekanan izin bantalan pin',unit:'MPa',value:8,min:1}
 ],
 steps:[
  {title:'Gaya gas & reaksi bantalan (kasus 1)',hl:['beban'],cap:'Gaya gas menekan engkol lurus ke bawah di titik mati atas.',
   why:'Gaya gas = tekanan × luas piston. Untuk engkol tengah, gaya terbagi dua pada kedua bantalan.',
   rows:[row('Fp','F<sub>p</sub>','Gaya gas','π D² p<sub>m</sub> / 4',function(v){return 'π × '+f(v.D)+'² × '+f(v.pm)+' / 4';},function(v){return PI*v.D*v.D*v.pm/4;},'N'),
    row('R1','R₁','Reaksi tiap bantalan','F<sub>p</sub> / 2',function(v,r){return f(r.Fp)+' / 2';},function(v,r){return r.Fp/2;},'N'),
    row('b','b','Jarak bantalan ke pin','l<sub>c</sub>/2 + t<sub>w</sub> + l<sub>p</sub>/2',function(v){return f(v.lc)+'/2 + '+f(v.tw)+' + '+f(v.lp)+'/2';},function(v){return v.lc/2+v.tw+v.lp/2;},'mm'),
    row('sa','σ<sub>izin</sub>','Lentur izin','S<sub>y</sub> / SF',function(v){return f(v.Sy)+' / '+f(v.SF);},function(v){return v.Sy/v.SF;},'MPa'),
    row('ta','τ<sub>izin</sub>','Geser izin','S<sub>y</sub> / (2 SF)',function(v){return f(v.Sy)+' / (2 × '+f(v.SF)+')';},function(v){return v.Sy/(2*v.SF);},'MPa')]},
  {title:'Crankpin',hl:['pin'],cap:'Crankpin berperilaku seperti balok dibebani di tengah dan ditumpu pada web.',
   why:'Tekanan bantalan p = F / (d<sub>p</sub>·l<sub>p</sub>); momen lentur M = F·l<sub>p</sub>/4; diameter minimum dari tegangan lentur izin.',
   rows:[row('pb','p<sub>b</sub>','Tekanan bantalan pin','F<sub>p</sub> / (d<sub>p</sub> l<sub>p</sub>)',function(v,r){return f(r.Fp)+' / ('+f(v.dp)+' × '+f(v.lp)+')';},function(v,r){return r.Fp/(v.dp*v.lp);},'MPa'),
    row('Mp','M<sub>p</sub>','Momen crankpin','F<sub>p</sub> l<sub>p</sub> / 4',function(v,r){return f(r.Fp)+' × '+f(v.lp)+' / 4';},function(v,r){return r.Fp*v.lp/4;},'N·mm'),
    row('sp','σ<sub>p</sub>','Tegangan lentur pin','32 M<sub>p</sub> / (π d<sub>p</sub>³)',function(v,r){return '32 × '+f(r.Mp)+' / (π × '+f(v.dp)+'³)';},function(v,r){return 32*r.Mp/(PI*Math.pow(v.dp,3));},'MPa'),
    row('dpm','d<sub>p,min</sub>','Diameter pin minimum','(32 M<sub>p</sub> / (π σ<sub>izin</sub>))<sup>1/3</sup>',function(v,r){return '(32 × '+f(r.Mp)+' / (π × '+f(r.sa)+'))<sup>1/3</sup>';},function(v,r){return Math.cbrt(32*r.Mp/(PI*r.sa));},'mm')]},
  {title:'Web',hl:['web'],cap:'Web mengalami tekan langsung dan lentur.',
   why:'Reaksi R₁ pada lengan (b − l<sub>c</sub>/2 − t<sub>w</sub>/2) menimbulkan momen. Tegangan = tekan langsung R₁/(w·t<sub>w</sub>) + lentur 6 M<sub>w</sub>/(w·t<sub>w</sub>²).',
   rows:[row('Mw','M<sub>w</sub>','Momen web','R₁ (b − l<sub>c</sub>/2 − t<sub>w</sub>/2)',function(v,r){return f(r.R1)+' × ('+f(r.b)+' − '+f(v.lc/2)+' − '+f(v.tw/2)+')';},function(v,r){return r.R1*(r.b-v.lc/2-v.tw/2);},'N·mm'),
    row('sw','σ<sub>web</sub>','Tegangan web','R₁/(w t<sub>w</sub>) + 6M<sub>w</sub>/(w t<sub>w</sub>²)',function(v,r){return f(r.R1)+'/('+f(v.w)+'×'+f(v.tw)+') + 6×'+f(r.Mw)+'/('+f(v.w)+'×'+f(v.tw)+'²)';},function(v,r){return r.R1/(v.w*v.tw)+6*r.Mw/(v.w*v.tw*v.tw);},'MPa')]},
  {title:'Journal utama',hl:['journal'],cap:'Journal menahan lentur akibat reaksi bantalan.',
   why:'Momen lentur pada pangkal journal M<sub>j</sub> = R₁(b − l<sub>c</sub>/2).',
   rows:[row('Mj','M<sub>j</sub>','Momen journal','R₁ (b − l<sub>c</sub>/2)',function(v,r){return f(r.R1)+' × ('+f(r.b)+' − '+f(v.lc/2)+')';},function(v,r){return r.R1*(r.b-v.lc/2);},'N·mm'),
    row('sj','σ<sub>j</sub>','Tegangan lentur journal','32 M<sub>j</sub> / (π d<sub>j</sub>³)',function(v,r){return '32 × '+f(r.Mj)+' / (π × '+f(v.dj)+'³)';},function(v,r){return 32*r.Mj/(PI*Math.pow(v.dj,3));},'MPa')]},
  {title:'Kasus 2: torsi maksimum',hl:['torsi'],cap:'Engkol miring → ada torsi dan lentur sekaligus.',
   why:'Sudut batang penghubung φ dari sin φ = sin θ / (l/r). Gaya gas pada sudut itu diuraikan menjadi tangensial F<sub>t</sub> (menghasilkan torsi) dan radial F<sub>r</sub>. Diameter journal dari momen ekivalen.',
   rows:[row('phi','φ','Sudut batang','asin( sin θ / (l/r) )',function(v){return 'asin( sin '+f(v.th)+'° / '+f(v.nl)+' )';},function(v){return deg(Math.asin(Math.sin(rad(v.th))/v.nl));},'°'),
    row('F2','F<sub>p2</sub>','Gaya gas pada sudut θ','π D² p₂ / 4',function(v){return 'π × '+f(v.D)+'² × '+f(v.p2)+' / 4';},function(v){return PI*v.D*v.D*v.p2/4;},'N'),
    row('Ft','F<sub>t</sub>','Gaya tangensial','F<sub>p2</sub> sin(θ+φ) / cos φ',function(v,r){return f(r.F2)+' × sin('+f(v.th)+'°+'+f(r.phi)+'°) / cos '+f(r.phi)+'°';},function(v,r){return r.F2*Math.sin(rad(v.th+r.phi))/Math.cos(rad(r.phi));},'N'),
    row('Fr','F<sub>r</sub>','Gaya radial','F<sub>p2</sub> cos(θ+φ) / cos φ',function(v,r){return f(r.F2)+' × cos('+f(v.th)+'°+'+f(r.phi)+'°) / cos '+f(r.phi)+'°';},function(v,r){return r.F2*Math.cos(rad(v.th+r.phi))/Math.cos(rad(r.phi));},'N'),
    row('T','T','Torsi poros','F<sub>t</sub>·r / 1000',function(v,r){return f(r.Ft)+' × '+f(v.r)+' / 1000';},function(v,r){return r.Ft*v.r/1000;},'N·m'),
    row('M2','M','Momen lentur journal','(F<sub>r</sub>/2)(b − l<sub>c</sub>/2)',function(v,r){return '('+f(r.Fr)+'/2) × ('+f(r.b)+' − '+f(v.lc/2)+')';},function(v,r){return r.Fr/2*(r.b-v.lc/2);},'N·mm'),
    row('Me','M<sub>e</sub>','Momen ekivalen','√(M² + T²)',function(v,r){return '√('+f(r.M2)+'² + ('+f(r.T*1000)+')²)';},function(v,r){return Math.sqrt(r.M2*r.M2+Math.pow(r.T*1000,2));},'N·mm'),
    row('dmin','d<sub>j,min</sub>','Diameter journal minimum','(16 M<sub>e</sub> / (π τ<sub>izin</sub>))<sup>1/3</sup>',function(v,r){return '(16 × '+f(r.Me)+' / (π × '+f(r.ta)+'))<sup>1/3</sup>';},function(v,r){return Math.cbrt(16*r.Me/(PI*r.ta));},'mm')]}
 ],
 checks:[
  chk('Tekanan bantalan pin',function(v,r){return r.pb<=v.pba;},function(v,r){return 'p = '+f(r.pb)+' ≤ '+f(v.pba)+' MPa.';}),
  chk('Crankpin',function(v,r){return r.sp<=r.sa;},function(v,r){return 'σ = '+f(r.sp)+' ≤ '+f(r.sa)+' MPa.';}),
  chk('Web',function(v,r){return r.sw<=r.sa;},function(v,r){return 'σ = '+f(r.sw)+' ≤ '+f(r.sa)+' MPa.';}),
  chk('Journal',function(v,r){return r.sj<=r.sa&&v.dj>=r.dmin;},function(v,r){return 'σ = '+f(r.sj)+' MPa; d = '+f(v.dj)+' ≥ d<sub>min</sub> = '+f(r.dmin)+' mm.';})
 ],
 conclude:function(v,r,ok){return 'Gaya gas <b>'+f(r.Fp)+' N</b>; tegangan pin <b>'+f(r.sp)+'</b>, web <b>'+f(r.sw)+'</b>, journal <b>'+f(r.sj)+' MPa</b>; torsi maks <b>'+f(r.T)+' N·m</b>. '+(ok?'Semua bagian memenuhi.':'Perbesar bagian yang berstatus gagal.');},
 note:'Engkol tengah, beban statis puncak. Gaya inersia, fatigue, dan fillet belum diperhitungkan.',
 svg:function(v,r){
  var x0=30, yS=190, sc=clamp(300/(v.lc*2+v.tw*2+v.lp),0.6,1.2), jl=v.lc*sc*0.5, tw=v.tw*sc*0.7, lp=v.lp*sc*0.7, rr=clamp(v.r*1.0,40,70);
  var xa=x0, xb=xa+jl, xc=xb+tw, xd=xc+lp, xe=xd+tw, xf=xe+jl;
  var dj=clamp(v.dj*0.8,22,40), dp=clamp(v.dp*0.8,22,40);
  return sv('<rect class="fl" x="'+xa+'" y="'+(yS-dj/2)+'" width="'+jl+'" height="'+dj+'"/><rect class="fl" x="'+xe+'" y="'+(yS-dj/2)+'" width="'+jl+'" height="'+dj+'"/>'+
   G('journal','<rect class="fl glow" x="'+xa+'" y="'+(yS-dj/2)+'" width="'+jl+'" height="'+dj+'" fill-opacity=".6"/><rect class="fl glow" x="'+xe+'" y="'+(yS-dj/2)+'" width="'+jl+'" height="'+dj+'" fill-opacity=".6"/>'+T(xa,yS+dj/2+18,'journal d = '+f(v.dj),'td')+
     AL(xa+jl/2,yS+dj/2+50,xa+jl/2,yS+dj/2+4)+AL(xe+jl/2,yS+dj/2+50,xe+jl/2,yS+dj/2+4)+T(xa+jl/2+6,yS+dj/2+48,'R₁','tl'))+
   G('web','<rect class="fl glow" x="'+xb+'" y="'+(yS-rr-10)+'" width="'+tw+'" height="'+(rr+10+dj/2)+'" fill-opacity=".6"/><rect class="fl glow" x="'+xd+'" y="'+(yS-rr-10)+'" width="'+tw+'" height="'+(rr+10+dj/2)+'" fill-opacity=".6"/>'+T(xb-4,yS+dj/2+36,'web t = '+f(v.tw),'td','end'))+
   G('pin','<rect class="fl glow" x="'+xc+'" y="'+(yS-rr-dp/2)+'" width="'+lp+'" height="'+dp+'"/>'+AD(xc,yS-rr-dp/2-12,xc+lp,yS-rr-dp/2-12)+T(xc+lp/2,yS-rr-dp/2-18,'l<sub>p</sub>','td','middle')+T(xc+lp+6,yS-rr+4,'pin d = '+f(v.dp),'td'))+
   G('beban',AL((xc+xd)/2,yS-rr-dp/2-70,(xc+xd)/2,yS-rr-dp/2-18)+T((xc+xd)/2+8,yS-rr-dp/2-56,'F<sub>p</sub> = '+f(r.Fp)+' N','tl'))+
   G('torsi','<path class="load glow" d="M'+(xf+16)+' '+(yS-26)+' A18 26 0 1 1 '+(xf+16)+' '+(yS+26)+'" marker-end="url(#al)"/>'+T(xf+34,yS-30,'T = '+f(r.T)+' N·m','tl'))
  );}
});

// =====================================================================
// 28. RODA GILA
// =====================================================================
MODULES.push({
 id:'roda-gila', cat:'Dasar perhitungan', title:'Roda gila (flywheel)',
 summary:'Menghitung inersia yang dibutuhkan, dimensi roda gila, dan tegangan akibat putaran.',
 concept:'<p>Roda gila adalah <b>penampung energi</b>. Saat daya mesin berfluktuasi (misalnya piston satu silinder), roda gila menyerap energi berlebih dan melepasnya kembali sehingga putaran stabil. Ukurannya ditentukan oleh <b>fluktuasi energi ΔE</b> dan <b>koefisien fluktuasi C<sub>s</sub></b> yang diizinkan: I = ΔE / (C<sub>s</sub>·ω²). Bahan harus mampu menahan <b>tegangan sentrifugal</b>.</p>',
 inputs:[
  {id:'P',label:'Daya rata-rata',unit:'kW',value:10,min:0},
  {id:'n',label:'Putaran rata-rata',unit:'rpm',value:1000,min:1},
  {id:'ncyc',label:'Putaran per siklus',unit:'rev',value:2,min:1,hint:'4-langkah = 2'},
  {id:'q',label:'Fluktuasi ΔE / E siklus',unit:'–',value:1,min:.05,hint:'Dari luas diagram torsi'},
  {id:'Cs',label:'Koefisien fluktuasi C<sub>s</sub>',unit:'–',value:0.05,min:.001},
  {id:'ty',label:'Tipe',unit:'',value:0,options:[{label:'Cincin tipis (rim)',value:0},{label:'Cakram pejal',value:1}]},
  {id:'Dm',label:'Diameter rim / cakram',unit:'mm',value:500,min:50},
  {id:'b',label:'Lebar aksial rim',unit:'mm',value:80,min:5},
  {id:'rho',label:'Massa jenis',unit:'kg/m³',value:7200,min:100},
  {id:'sa',label:'Tegangan izin',unit:'MPa',value:20,min:1,hint:'Besi cor ≈ 15–25'},
  {id:'nu',label:'Poisson ν',unit:'–',value:0.3,min:.1}
 ],
 steps:[
  {title:'Energi per siklus & fluktuasi',hl:['energi'],cap:'Energi per siklus dikali fraksi fluktuasi = energi yang harus disimpan.',
   why:'Torsi rata-rata dari daya; energi per siklus = T × 2π × putaran per siklus. Fluktuasi ΔE dibaca dari diagram torsi (di sini sebagai fraksi q).',
   rows:[row('w','ω','Kecepatan sudut','2π n / 60',function(v){return '2π × '+f(v.n)+' / 60';},function(v){return 2*PI*v.n/60;},'rad/s'),
    row('Tm','T<sub>m</sub>','Torsi rata-rata','9549 P / n',function(v){return '9549 × '+f(v.P)+' / '+f(v.n);},function(v){return 9549*v.P/v.n;},'N·m'),
    row('Ec','E<sub>siklus</sub>','Energi per siklus','T<sub>m</sub>·2π·n<sub>cyc</sub>',function(v,r){return f(r.Tm)+' × 2π × '+f(v.ncyc);},function(v,r){return r.Tm*2*PI*v.ncyc;},'J'),
    row('dE','ΔE','Fluktuasi energi','q · E<sub>siklus</sub>',function(v,r){return f(v.q)+' × '+f(r.Ec);},function(v,r){return v.q*r.Ec;},'J')]},
  {title:'Inersia yang dibutuhkan',hl:['energi'],cap:'Inersia besar → putaran lebih stabil.',
   why:'I = ΔE / (C<sub>s</sub>·ω²). Koefisien fluktuasi C<sub>s</sub> adalah perbandingan variasi kecepatan terhadap kecepatan rata-rata.',
   rows:[row('I','I','Inersia','I = ΔE / (C<sub>s</sub> ω²)',function(v,r){return f(r.dE)+' / ('+f(v.Cs)+' × '+f(r.w)+'²)';},function(v,r){return r.dE/(v.Cs*r.w*r.w);},'kg·m²')]},
  {title:'Dimensi roda gila',hl:['geometri'],cap:'Massa dan tebal dihitung dari inersia dan diameter.',
   why:'Rim tipis: I ≈ m·(D/2)². Cakram pejal: I = ½·m·(D/2)². Volume dari massa/massa jenis, lalu tebal dari volume dan lebar.',
   rows:[row('m','m','Massa','rim: I/(D/2)² · cakram: 2I/(D/2)²',function(v,r){return (v.ty==0?'':'2 × ')+f(r.I)+' / ('+f(v.Dm)+'/2000)²';},function(v,r){return (v.ty==0?1:2)*r.I/Math.pow(v.Dm/2000,2);},'kg'),
    row('vol','V','Volume bahan','m / ρ × 10⁹',function(v,r){return f(r.m)+' / '+f(v.rho)+' × 10⁹';},function(v,r){return r.m/v.rho*1e9;},'mm³'),
    row('tt','t','Tebal radial rim / tebal aksial cakram','rim: V/(π D b) · cakram: V/(π (D/2)²)',function(v,r){return v.ty==0?f(r.vol)+' / (π × '+f(v.Dm)+' × '+f(v.b)+')':f(r.vol)+' / (π × ('+f(v.Dm)+'/2)²)';},function(v,r){return v.ty==0?r.vol/(PI*v.Dm*v.b):r.vol/(PI*Math.pow(v.Dm/2,2));},'mm')]},
  {title:'Tegangan sentrifugal',hl:['tegangan'],cap:'Gaya sentrifugal menarik rim ke arah luar.',
   why:'Rim tipis: σ = ρ·v². Cakram pejal: σ = (3+ν)/8·ρ·v². Putaran meledak ≈ n·√SF.',
   rows:[row('v','v','Kecepatan keliling','ω·D/2000',function(v,r){return f(r.w)+' × '+f(v.Dm)+' / 2000';},function(v,r){return r.w*v.Dm/2000;},'m/s'),
    row('sg','σ','Tegangan maksimum','rim: ρ v² · cakram: (3+ν)/8·ρ v²',function(v,r){return (v.ty==0?'':'(3+'+f(v.nu)+')/8 × ')+f(v.rho)+' × '+f(r.v)+'² / 10⁶';},function(v,r){return (v.ty==0?1:(3+v.nu)/8)*v.rho*r.v*r.v/1e6;},'MPa'),
    row('SF','SF','Faktor keamanan','σ<sub>izin</sub> / σ',function(v,r){return f(v.sa)+' / '+f(r.sg);},function(v,r){return v.sa/r.sg;},'–'),
    row('nb','n<sub>meledak</sub>','Putaran meledak (perkiraan)','n·√SF',function(v,r){return f(v.n)+' × √'+f(r.SF);},function(v,r){return v.n*Math.sqrt(r.SF);},'rpm')]}
 ],
 checks:[
  chk('Faktor keamanan ≥ 3',function(v,r){return r.SF>=3;},function(v,r){return 'SF = '+f(r.SF)+'.';}),
  chk('Rim tipis (t/D ≤ 0,25)',function(v,r){return v.ty==1||r.tt/v.Dm<=0.25;},function(v,r){return v.ty==1?'Cakram pejal.':'t/D = '+f(r.tt/v.Dm)+'.';})
 ],
 conclude:function(v,r,ok){return 'Inersia <b>'+f(r.I)+' kg·m²</b>, massa <b>'+f(r.m)+' kg</b>, tebal <b>'+f(r.tt)+' mm</b>, tegangan <b>'+f(r.sg)+' MPa</b> (SF '+f(r.SF)+'). '+(ok?'Memenuhi.':'Perkecil diameter atau pakai bahan lebih kuat.');},
 note:'Tegangan lengan/hub, sambungan baut, dan keseimbangan dinamis tidak dicek. ΔE sebaiknya dibaca dari diagram torsi sebenarnya.',
 svg:function(v,r){
  var cx=210, cy=145, R=100, tw=clamp((v.ty==0?r.tt/v.Dm:0.5)*R*2.6,10,R-20);
  var hub=18, sp='';
  for(var k=0;k<6;k++){var a=k*PI/3; sp+='<line class="ln" x1="'+(cx+hub*Math.cos(a))+'" y1="'+(cy+hub*Math.sin(a))+'" x2="'+(cx+(R-tw)*Math.cos(a))+'" y2="'+(cy+(R-tw)*Math.sin(a))+'" stroke-width="5"/>';}
  var ar='';for(var k2=0;k2<8;k2++){var a2=k2*PI/4+0.4;ar+=AL(cx+(R+4)*Math.cos(a2),cy+(R+4)*Math.sin(a2),cx+(R+26)*Math.cos(a2),cy+(R+26)*Math.sin(a2));}
  return sv((v.ty==0?'<circle class="fl" cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill-opacity=".5"/><circle cx="'+cx+'" cy="'+cy+'" r="'+(R-tw)+'" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.6"/>'+sp:'<circle class="fl" cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill-opacity=".6"/>')+
   '<circle class="fl" cx="'+cx+'" cy="'+cy+'" r="'+hub+'"/><circle class="ln" cx="'+cx+'" cy="'+cy+'" r="4"/>'+
   G('energi','<path class="load glow" d="M'+(cx-34)+' '+(cy-10)+' A36 36 0 1 1 '+(cx+34)+' '+(cy-10)+'" marker-end="url(#al)"/>'+T(cx,cy+54,'ω = '+f(r.w)+' rad/s','tl','middle')+T(cx,cy+68,'ΔE = '+f(r.dE)+' J','tl','middle'))+
   G('geometri',AD(cx-R,cy+R+16,cx+R,cy+R+16)+T(cx,cy+R+32,'D = '+f(v.Dm)+' mm','td','middle')+(v.ty==0?T(cx+R-tw/2,cy-R-8+10,'t = '+f(r.tt)+' mm','td','middle'):''))+
   G('tegangan',ar.replace(/class="load glow"/g,'class="load glow" opacity=".9"')+T(414,cy-R+6,'σ = '+f(r.sg)+' MPa','tl','end'))
  );}
});

// =====================================================================
// 29. PAKU KELING
// =====================================================================
var RJ=[['Tumpang (lap) – geser tunggal',1],['Butt cover ganda – geser ganda',1.875]];
MODULES.push({
 id:'paku-keling', cat:'Sambungan', title:'Sambungan paku keling',
 summary:'Menghitung kekuatan per pitch sambungan paku keling terhadap tiga mode kegagalan dan efisiensinya.',
 concept:'<p>Sambungan paku keling dapat gagal dengan <b>tiga cara</b>: <b>pelat sobek</b> di antara lubang, <b>paku terpotong</b> (geser), atau <b>tumpu</b> (paku/pelat remuk di lubang). Kekuatan sambungan ditentukan oleh yang <b>paling lemah</b>. <b>Efisiensi</b> sambungan adalah perbandingan kekuatannya terhadap pelat utuh tanpa lubang.</p>',
 inputs:[
  {id:'jt',label:'Tipe sambungan',unit:'',value:0,options:RJ.map(function(x,i){return {label:x[0],value:i};})},
  {id:'t',label:'Tebal pelat t',unit:'mm',value:10,min:1},
  {id:'d',label:'Diameter lubang d',unit:'mm',value:20,min:1},
  {id:'p',label:'Pitch p',unit:'mm',value:70,min:1,hint:'Minimal 2d'},
  {id:'n',label:'Paku per pitch n',unit:'–',value:2,min:1},
  {id:'m',label:'Jarak tepi m',unit:'mm',value:30,min:1,hint:'Minimal 1,5d'},
  {id:'F',label:'Beban per pitch F',unit:'N',value:30000,min:0},
  {id:'st',label:'Tarik izin pelat',unit:'MPa',value:90,min:1},
  {id:'ts',label:'Geser izin paku',unit:'MPa',value:70,min:1},
  {id:'sc',label:'Tumpu izin',unit:'MPa',value:140,min:1}
 ],
 steps:[
  {title:'Sobek pelat di antara lubang',hl:['sobek'],cap:'Penampang pelat yang tersisa di antara dua lubang menahan tarik.',
   why:'Lebar yang tersisa = pitch dikurangi diameter lubang. Kekuatan = (p − d)·t·σ<sub>tarik izin</sub>.',
   rows:[row('Pt','P<sub>t</sub>','Kekuatan sobek pelat','(p − d)·t·σ<sub>t</sub>',function(v){return '('+f(v.p)+' − '+f(v.d)+') × '+f(v.t)+' × '+f(v.st);},function(v){return (v.p-v.d)*v.t*v.st;},'N')]},
  {title:'Geser paku keling',hl:['geser'],cap:'Paku terpotong pada bidang antara dua pelat.',
   why:'Kekuatan geser = jumlah paku × faktor bidang geser × luas penampang paku × τ izin. Geser ganda (butt) ≈ 1,875 kali geser tunggal.',
   rows:[row('fs','f<sub>s</sub>','Faktor bidang geser','data tipe sambungan',function(v){return RJ[v.jt][0]+' → '+f(RJ[v.jt][1]);},function(v){return RJ[v.jt][1];},'–'),
    row('Ps','P<sub>s</sub>','Kekuatan geser','n·f<sub>s</sub>·(π/4)d²·τ',function(v,r){return f(v.n)+' × '+f(r.fs)+' × π/4 × '+f(v.d)+'² × '+f(v.ts);},function(v,r){return v.n*r.fs*PI/4*v.d*v.d*v.ts;},'N')]},
  {title:'Tumpu (crushing)',hl:['tumpu'],cap:'Paku menekan dinding lubang.',
   why:'Luas tumpu = diameter × tebal pelat per paku. Kekuatan = n·d·t·σ<sub>c</sub>.',
   rows:[row('Pc','P<sub>c</sub>','Kekuatan tumpu','n·d·t·σ<sub>c</sub>',function(v){return f(v.n)+' × '+f(v.d)+' × '+f(v.t)+' × '+f(v.sc);},function(v){return v.n*v.d*v.t*v.sc;},'N')]},
  {title:'Kekuatan sambungan & efisiensi',hl:['sobek','geser','tumpu'],cap:'Mode terlemah menentukan kekuatan sambungan.',
   why:'P<sub>m</sub> = nilai terkecil dari tiga mode. Efisiensi η = P<sub>m</sub> / (p·t·σ<sub>t</sub>) membandingkan dengan pelat utuh.',
   rows:[row('Pm','P<sub>m</sub>','Kekuatan sambungan','min(P<sub>t</sub> ; P<sub>s</sub> ; P<sub>c</sub>)',function(v,r){return 'min('+f(r.Pt)+' ; '+f(r.Ps)+' ; '+f(r.Pc)+')';},function(v,r){return Math.min(r.Pt,r.Ps,r.Pc);},'N'),
    row('Pf','P<sub>utuh</sub>','Kekuatan pelat utuh','p·t·σ<sub>t</sub>',function(v){return f(v.p)+' × '+f(v.t)+' × '+f(v.st);},function(v){return v.p*v.t*v.st;},'N'),
    row('eta','η','Efisiensi','P<sub>m</sub> / P<sub>utuh</sub>',function(v,r){return f(r.Pm)+' / '+f(r.Pf);},function(v,r){return r.Pm/r.Pf;},'–'),
    row('SF','SF','Faktor keamanan','P<sub>m</sub> / F',function(v,r){return f(r.Pm)+' / '+f(v.F);},function(v,r){return r.Pm/v.F;},'–')]}
 ],
 checks:[
  chk('Kekuatan ≥ beban (SF ≥ 1)',function(v,r){return r.SF>=1;},function(v,r){var m=r.Pm===r.Pt?'sobek pelat':r.Pm===r.Ps?'geser paku':'tumpu';return 'SF = '+f(r.SF)+', mode terlemah: '+m+'.';}),
  chk('Pitch ≥ 2d',function(v){return v.p>=2*v.d;},function(v){return 'p = '+f(v.p)+' mm, 2d = '+f(2*v.d)+' mm.';}),
  chk('Jarak tepi ≥ 1,5d',function(v){return v.m>=1.5*v.d;},function(v){return 'm = '+f(v.m)+' mm, 1,5d = '+f(1.5*v.d)+' mm.';})
 ],
 conclude:function(v,r,ok){return 'Kekuatan sambungan <b>'+f(r.Pm)+' N</b> per pitch, efisiensi <b>'+f(r.eta*100)+'%</b>, SF <b>'+f(r.SF)+'</b>. '+(ok?'Memenuhi.':'Periksa butir yang gagal.');},
 note:'Metode klasik. Kode bejana tekan (ASME/SNI) memakai aturan efisiensi tersendiri. Beban eksentris dan fatigue belum dicek.',
 svg:function(v,r){
  var px=clamp(v.p*1.4,70,130), dd=clamp(v.d*1.4,18,32), x0=60, y=80, hole='';
  for(var k=0;k<3;k++){hole+='<circle class="fl glow" cx="'+(x0+40+k*px)+'" cy="'+y+'" r="'+(dd/2)+'" fill="var(--bg)"/>';}
  return sv('<rect class="fl" x="'+x0+'" y="'+(y-36)+'" width="'+(px*2+110)+'" height="72" fill-opacity=".5"/>'+hole+
   G('sobek','<line class="load glow" x1="'+(x0+40+dd/2)+'" y1="'+y+'" x2="'+(x0+40+px-dd/2)+'" y2="'+y+'" stroke-width="5"/>'+AD(x0+40,y+48,x0+40+px,y+48)+T(x0+40+px/2,y+64,'p = '+f(v.p)+' mm','td','middle')+T(x0+40+px/2,y-10,'sobek','tl','middle'))+
   G('geser',AL(x0-30,196,x0+20,196)+AL(x0+px*2+140,214,x0+px*2+90,214)+'<rect class="fl" x="'+(x0+10)+'" y="180" width="'+(px*2+80)+'" height="16"/><rect class="fl" x="'+(x0+10)+'" y="196" width="'+(px*2+80)+'" height="16"/>'+
     '<line class="load glow" x1="'+(x0+10)+'" y1="196" x2="'+(x0+px*2+90)+'" y2="196" stroke-dasharray="4 3"/>'+T(x0+px+50,172,'bidang geser paku','tl','middle'))+
   '<rect class="fl" x="'+(x0+40+px-8)+'" y="176" width="16" height="40" fill-opacity=".9"/><polygon class="fl" points="'+(x0+40+px-14)+',176 '+(x0+40+px+14)+',176 '+(x0+40+px)+',166"/>'+
   G('tumpu','<line class="load glow" x1="'+(x0+40+px-8)+'" y1="180" x2="'+(x0+40+px-8)+'" y2="196" stroke-width="6"/>'+T(x0+40+px-14,236,'tumpu d × t','td','end')+T(x0+40,262,'η = '+f(r.eta*100)+' %','tl'))
  );}
});

// =====================================================================
// 30. SAMBUNGAN TEKAN
// =====================================================================
MODULES.push({
 id:'sambungan-tekan', cat:'Sambungan', title:'Sambungan tekan (press/shrink fit)',
 summary:'Menghitung tekanan kontak, kapasitas torsi, tegangan naf, dan pemanasan untuk sambungan interferensi.',
 concept:'<p>Pada sambungan tekan, poros sedikit <b>lebih besar</b> dari lubang naf (interferensi). Setelah dipasang, naf meregang dan poros menyusut sehingga timbul <b>tekanan kontak</b> pada bidang pertemuan. Gesekan akibat tekanan ini meneruskan <b>torsi</b> dan menahan gaya aksial — tanpa pasak. Perhitungan memakai teori <b>Lamé</b> untuk silinder tebal.</p>',
 inputs:[
  {id:'d',label:'Diameter sambungan d',unit:'mm',value:50,min:5},
  {id:'di',label:'Diameter dalam poros (0 = pejal)',unit:'mm',value:0,min:0},
  {id:'D',label:'Diameter luar naf D',unit:'mm',value:90,min:6},
  {id:'L',label:'Panjang sambungan L',unit:'mm',value:60,min:1},
  {id:'dl',label:'Interferensi nominal',unit:'mm',value:0.05,min:.001,hint:'0,05 mm = 50 µm'},
  {id:'Rz',label:'Kekasaran Rz (poros + naf)',unit:'µm',value:10,min:0},
  {id:'Es',label:'E poros',unit:'MPa',value:207000,min:1},
  {id:'Eh',label:'E naf',unit:'MPa',value:207000,min:1},
  {id:'ns',label:'ν poros',unit:'–',value:0.3,min:.1},
  {id:'nh',label:'ν naf',unit:'–',value:0.3,min:.1},
  {id:'mu',label:'Koefisien gesek',unit:'–',value:0.12,min:.02},
  {id:'Sy',label:'Luluh naf',unit:'MPa',value:350,min:1},
  {id:'Sys',label:'Luluh poros',unit:'MPa',value:450,min:1},
  {id:'Tq',label:'Torsi yang diteruskan',unit:'N·m',value:1000,min:0},
  {id:'al',label:'Koefisien muai naf',unit:'1/K',value:0.000012,min:0},
  {id:'cl',label:'Celah perakitan',unit:'mm',value:0.03,min:0}
 ],
 steps:[
  {title:'Interferensi efektif',hl:['tekanan'],cap:'Kekasaran permukaan “memakan” sebagian interferensi.',
   why:'Puncak kekasaran ikut tergencet saat pemasangan sehingga interferensi efektif lebih kecil dari nominal: δ<sub>e</sub> = δ − 0,8·R<sub>z</sub>.',
   rows:[row('de','δ<sub>e</sub>','Interferensi efektif','δ<sub>e</sub> = δ − 0,8·R<sub>z</sub> / 1000',function(v){return f(v.dl)+' − 0,8 × '+f(v.Rz)+' / 1000';},function(v){return v.dl-0.8*v.Rz/1000;},'mm')]},
  {title:'Tekanan kontak (teori Lamé)',hl:['tekanan'],cap:'Tekanan kontak <b>p</b> bekerja merata di seluruh bidang sambungan.',
   why:'Interferensi dibagi oleh kelenturan naf dan poros: p = δ<sub>e</sub> / ( d·[ k<sub>h</sub>/E<sub>h</sub> + k<sub>s</sub>/E<sub>s</sub> ] ) dengan k<sub>h</sub> = (D²+d²)/(D²−d²)+ν<sub>h</sub> dan k<sub>s</sub> = (d²+d<sub>i</sub>²)/(d²−d<sub>i</sub>²)−ν<sub>s</sub>.',
   rows:[row('kh','k<sub>h</sub>','Kelenturan naf','(D²+d²)/(D²−d²) + ν<sub>h</sub>',function(v){return '('+f(v.D)+'²+'+f(v.d)+'²)/('+f(v.D)+'²−'+f(v.d)+'²) + '+f(v.nh);},function(v){return (v.D*v.D+v.d*v.d)/(v.D*v.D-v.d*v.d)+v.nh;},'–'),
    row('ksf','k<sub>s</sub>','Kelenturan poros','(d²+d<sub>i</sub>²)/(d²−d<sub>i</sub>²) − ν<sub>s</sub>',function(v){return '('+f(v.d)+'²+'+f(v.di)+'²)/('+f(v.d)+'²−'+f(v.di)+'²) − '+f(v.ns);},function(v){return (v.d*v.d+v.di*v.di)/(v.d*v.d-v.di*v.di)-v.ns;},'–'),
    row('pc','p','Tekanan kontak','p = δ<sub>e</sub> / ( d (k<sub>h</sub>/E<sub>h</sub> + k<sub>s</sub>/E<sub>s</sub>) )',function(v,r){return f(r.de)+' / ( '+f(v.d)+' × ('+f(r.kh)+'/'+f(v.Eh)+' + '+f(r.ksf)+'/'+f(v.Es)+') )';},function(v,r){return r.de/(v.d*(r.kh/v.Eh+r.ksf/v.Es));},'MPa')]},
  {title:'Kapasitas torsi & gaya aksial',hl:['torsi'],cap:'Gesekan pada bidang kontak meneruskan torsi.',
   why:'Gaya gesek = μ·p·luas kontak. Torsi = gaya gesek × jari-jari; gaya aksial yang ditahan = gaya gesek.',
   rows:[row('Tc','T<sub>c</sub>','Torsi kapasitas','μ p π d² L / 2 / 1000',function(v,r){return f(v.mu)+' × '+f(r.pc)+' × π × '+f(v.d)+'² × '+f(v.L)+' / 2 / 1000';},function(v,r){return v.mu*r.pc*PI*v.d*v.d*v.L/2/1000;},'N·m'),
    row('Fa','F<sub>a</sub>','Gaya aksial yang ditahan','μ p π d L',function(v,r){return f(v.mu)+' × '+f(r.pc)+' × π × '+f(v.d)+' × '+f(v.L);},function(v,r){return v.mu*r.pc*PI*v.d*v.L;},'N'),
    row('ss','SF<sub>slip</sub>','Faktor keamanan slip','T<sub>c</sub> / T',function(v,r){return f(r.Tc)+' / '+f(v.Tq);},function(v,r){return r.Tc/v.Tq;},'–')]},
  {title:'Tegangan pada naf & poros',hl:['tegangan'],cap:'Naf menerima tegangan keliling di lubangnya.',
   why:'Tegangan keliling di lubang naf σ<sub>t</sub> = p (D²+d²)/(D²−d²); tegangan setara Tresca 2pD²/(D²−d²). Poros menerima tekanan (d²+d<sub>i</sub>²)/(d²−d<sub>i</sub>²)·p.',
   rows:[row('she','σ<sub>naf</sub>','Tegangan setara Tresca naf','2 p D² / (D² − d²)',function(v,r){return '2 × '+f(r.pc)+' × '+f(v.D)+'² / ('+f(v.D)+'² − '+f(v.d)+'²)';},function(v,r){return 2*r.pc*v.D*v.D/(v.D*v.D-v.d*v.d);},'MPa'),
    row('SFh','SF<sub>naf</sub>','Faktor keamanan naf','S<sub>y</sub> / σ<sub>naf</sub>',function(v,r){return f(v.Sy)+' / '+f(r.she);},function(v,r){return v.Sy/r.she;},'–'),
    row('sse','σ<sub>poros</sub>','Tegangan tekan poros','p (d²+d<sub>i</sub>²)/(d²−d<sub>i</sub>²)',function(v,r){return f(r.pc)+' × ('+f(v.d)+'²+'+f(v.di)+'²)/('+f(v.d)+'²−'+f(v.di)+'²)';},function(v,r){return r.pc*(v.d*v.d+v.di*v.di)/(v.d*v.d-v.di*v.di);},'MPa'),
    row('SFs','SF<sub>poros</sub>','Faktor keamanan poros','S<sub>y,poros</sub> / σ<sub>poros</sub>',function(v,r){return f(v.Sys)+' / '+f(r.sse);},function(v,r){return v.Sys/r.sse;},'–')]},
  {title:'Pemasangan: pemanasan naf',hl:['panas'],cap:'Naf dipanaskan agar lubangnya melebar dan mudah dipasang.',
   why:'Naf dipanaskan sampai lubangnya membesar sebesar (interferensi + celah perakitan): ΔT = (δ + celah) / (α·d).',
   rows:[row('dT','ΔT','Pemanasan naf','(δ + c) / (α·d)',function(v){return '('+f(v.dl)+' + '+f(v.cl)+') / ('+f(v.al)+' × '+f(v.d)+')';},function(v){return (v.dl+v.cl)/(v.al*v.d);},'K')]}
 ],
 checks:[
  chk('Slip aman (SF ≥ 1,5)',function(v,r){return r.ss>=1.5;},function(v,r){return 'SF slip = '+f(r.ss)+'.';}),
  chk('Naf aman (SF ≥ 1,2)',function(v,r){return r.SFh>=1.2;},function(v,r){return 'SF naf = '+f(r.SFh)+'.';}),
  chk('Poros aman (SF ≥ 1,2)',function(v,r){return r.SFs>=1.2;},function(v,r){return 'SF poros = '+f(r.SFs)+'.';})
 ],
 conclude:function(v,r,ok){return 'Tekanan kontak <b>'+f(r.pc)+' MPa</b>, torsi kapasitas <b>'+f(r.Tc)+' N·m</b> (SF slip '+f(r.ss)+'). Panaskan naf ±<b>'+f(r.dT)+' K</b> di atas suhu ruang. '+(ok?'Memenuhi.':'Ubah interferensi atau dimensi.');},
 note:'Teori elastis. Konsentrasi tegangan di tepi naf dan fretting tidak dicek. Pilih toleransi ISO (mis. H7/s6) sesuai interferensi.',
 svg:function(v,r){
  var cx=130, cy=140, Rh=clamp(v.D*1.2,70,100), Rs=clamp(v.d*1.2,35,Rh-22), ar='', ar2='';
  for(var k=0;k<8;k++){var a=k*PI/4; ar+=AL(cx+(Rs+22)*Math.cos(a),cy+(Rs+22)*Math.sin(a),cx+(Rs+3)*Math.cos(a),cy+(Rs+3)*Math.sin(a));}
  for(var k2=0;k2<8;k2++){var a2=k2*PI/4+PI/8; ar2+='<line class="load" x1="'+(cx+(Rh-8)*Math.cos(a2))+'" y1="'+(cy+(Rh-8)*Math.sin(a2))+'" x2="'+(cx+(Rh-8)*Math.cos(a2)+8*Math.sin(a2))+'" y2="'+(cy+(Rh-8)*Math.sin(a2)-8*Math.cos(a2))+'" marker-end="url(#al)"/>';}
  return sv('<circle class="fl" cx="'+cx+'" cy="'+cy+'" r="'+Rh+'" fill-opacity=".5"/><circle class="fl" cx="'+cx+'" cy="'+cy+'" r="'+Rs+'" fill-opacity=".9"/><circle class="ln" cx="'+cx+'" cy="'+cy+'" r="4"/>'+
   G('tekanan',ar+T(cx,cy+Rs+40,'p = '+f(r.pc)+' MPa','tl','middle'))+
   G('torsi','<path class="load glow" d="M'+(cx-24)+' '+(cy-8)+' A26 26 0 1 1 '+(cx+24)+' '+(cy-8)+'" marker-end="url(#al)"/>'+T(cx,cy+6,'T','tl','middle'))+
   G('tegangan',ar2+T(cx,cy-Rh-8,'σ keliling naf','tl','middle'))+
   '<rect class="fl" x="290" y="'+(cy-30)+'" width="110" height="60" fill-opacity=".5"/><rect class="fl" x="260" y="'+(cy-14)+'" width="170" height="28"/>'+
   G('panas','<path class="load glow" d="M300 '+(cy-44)+' q8 -12 0 -24" marker-end="url(#al)"/><path class="load glow" d="M335 '+(cy-44)+' q8 -12 0 -24" marker-end="url(#al)"/><path class="load glow" d="M370 '+(cy-44)+' q8 -12 0 -24" marker-end="url(#al)"/>'+T(345,cy+56,'naf dipanaskan ΔT = '+f(r.dT)+' K','tl','middle')+AD(290,cy+78,400,cy+78)+T(345,cy+94,'L = '+f(v.L)+' mm','td','middle'))
  );}
});
})();
