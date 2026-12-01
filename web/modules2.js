/* Materi lanjutan (urutan sesuai sheet Excel). Memakai helper dari modules.js via window.MH */
(function(){
var H=window.MH, sv=H.sv,T=H.T,AL=H.AL,AD=H.AD,G=H.G,clamp=H.clamp,row=H.row,chk=H.chk,f=H.f,PI=H.PI;
var MODULES=window.MODULES;
window.MH2={};
function rad(x){return x*PI/180;}
var APPS=[{label:'Beban halus (fc 1,0)',value:1.0},{label:'Beban sedang (fc 1,2)',value:1.2},{label:'Kejut sedang (fc 1,4)',value:1.4},{label:'Kejut berat (fc 1,7)',value:1.7}];

// ---------- geometri sabuk/rantai (dipakai bersama) ----------
function beltGeom(D1,D2,C){
  var R1=34, R2=clamp(R1*D2/D1,22,76), k=C/((D1+D2)/2);
  var L=clamp(k*(R1+R2),R1+R2+22,400-R1-R2);
  var cx1=(420-(L+R1+R2))/2+R1, cx2=cx1+L, cy=118;
  var ph=Math.asin(clamp((R2-R1)/L,-0.95,0.95)), s=Math.sin(ph), c=Math.cos(ph);
  return {R1:R1,R2:R2,L:L,cx1:cx1,cx2:cx2,cy:cy,ph:ph,s:s,c:c,
    p1t:[cx1-R1*s,cy-R1*c],p2t:[cx2-R2*s,cy-R2*c],p1b:[cx1-R1*s,cy+R1*c],p2b:[cx2-R2*s,cy+R2*c]};
}
function beltPath(g){
  return '<path class="ln" d="M'+g.p1t+' L'+g.p2t+' A'+g.R2+' '+g.R2+' 0 1 1 '+g.p2b+' L'+g.p1b+' A'+g.R1+' '+g.R1+' 0 0 1 '+g.p1t+' Z" fill="none" stroke-width="3"/>';
}
function pulleys(g){
  return '<circle class="fl" cx="'+g.cx1+'" cy="'+g.cy+'" r="'+(g.R1-3)+'"/><circle class="fl" cx="'+g.cx2+'" cy="'+g.cy+'" r="'+(g.R2-3)+'"/>'+
         '<circle class="ln" cx="'+g.cx1+'" cy="'+g.cy+'" r="4"/><circle class="ln" cx="'+g.cx2+'" cy="'+g.cy+'" r="4"/>';
}
window.MH2.beltGeom=beltGeom;window.MH2.beltPath=beltPath;window.MH2.pulleys=pulleys;
function beltDrive(g,v,r,withForces,noDims){
  var mx=(g.p1t[0]+g.p2t[0])/2, my=(g.p1t[1]+g.p2t[1])/2, bx=(g.p1b[0]+g.p2b[0])/2, by=(g.p1b[1]+g.p2b[1])/2;
  var rr=g.R1-12;
  return pulleys(g)+beltPath(g)+
   G('sudut','<path class="load glow" d="M'+(g.cx1-rr*g.s)+' '+(g.cy-rr*g.c)+' A'+rr+' '+rr+' 0 0 0 '+(g.cx1-rr*g.s)+' '+(g.cy+rr*g.c)+'"/>'+T(g.cx1-g.R1-6,g.cy+4,'θ','tl','end'))+
   (noDims?'':G('diam',AD(g.cx1-g.R1,g.cy+g.R2+34,g.cx1+g.R1,g.cy+g.R2+34)+T(g.cx1,g.cy+g.R2+50,'D<sub>1</sub>','td','middle')+AD(g.cx2-g.R2,g.cy+g.R2+34,g.cx2+g.R2,g.cy+g.R2+34)+T(g.cx2,g.cy+g.R2+50,'D<sub>2</sub>','td','middle')))+
   G('jarak',AD(g.cx1,g.cy+g.R2+16,g.cx2,g.cy+g.R2+16)+T((g.cx1+g.cx2)/2,g.cy+g.R2+12,'C','td','middle'))+
   G('putaran','<path class="load glow" d="M'+(g.cx1-12)+' '+(g.cy-12)+' A17 17 0 1 1 '+(g.cx1+12)+' '+(g.cy-12)+'" marker-end="url(#al)"/>'+T(g.cx1,g.cy+26,'n<sub>1</sub>','tl','middle'))+
   (withForces?G('gaya',AL(mx-18,my-12,mx+22,my-12-(g.ph?(g.p2t[1]-g.p1t[1])*0.2:0))+T(mx+4,my-24,'T<sub>1</sub>','tl','middle')+AL(bx+22,by+12,bx-18,by+12)+T(bx,by+30,'T<sub>2</sub>','tl','middle')):'');
}

// =====================================================================
// 7. SABUK (geometri & tarikan)
// =====================================================================
MODULES.push({
 id:'sabuk', cat:'Transmisi daya', title:'Sabuk datar (geometri & tarikan)',
 summary:'Menghitung kecepatan, sudut kontak, panjang sabuk, dan tarikan T₁/T₂ pada transmisi sabuk.',
 concept:'<p>Sabuk meneruskan daya <b>lewat gesekan</b> pada puli. Sisi sabuk yang menarik (<b>T₁</b>, sisi tegang) lebih kencang daripada sisi yang mengendur (<b>T₂</b>). Selisih keduanya <b>(T₁ − T₂)</b> adalah gaya efektif yang membawa daya, dan perbandingannya dibatasi oleh gesek dan sudut kontak: <b>T₁/T₂ = e<sup>μθ</sup></b>.</p>',
 inputs:[
  {id:'P',label:'Daya P',unit:'kW',value:5.5,min:0},
  {id:'n1',label:'Putaran puli kecil n₁',unit:'rpm',value:1450,min:1},
  {id:'D1',label:'Diameter puli kecil D₁',unit:'mm',value:100,min:1},
  {id:'D2',label:'Diameter puli besar D₂',unit:'mm',value:250,min:1},
  {id:'C',label:'Jarak sumbu C',unit:'mm',value:450,min:1,hint:'Minimal sekitar D₂ + D₁/2'},
  {id:'mu',label:'Koefisien gesek μ',unit:'–',value:0.3,min:.05,hint:'Sabuk karet datar ≈ 0,3'}
 ],
 steps:[
  {title:'Rasio dan putaran puli besar',hl:['diam','putaran'],cap:'Puli yang lebih besar berputar lebih lambat.',
   why:'Rasio kecepatan ditentukan perbandingan diameter puli.',
   rows:[row('i','i','Rasio','i = D₂ / D₁',function(v){return f(v.D2)+' / '+f(v.D1);},function(v){return v.D2/v.D1;},'–'),
         row('n2','n₂','Putaran puli besar','n₂ = n₁ / i',function(v,r){return f(v.n1)+' / '+f(r.i);},function(v,r){return v.n1/r.i;},'rpm')]},
  {title:'Kecepatan sabuk',hl:['putaran','diam'],cap:'Kecepatan sabuk sama dengan kecepatan keliling puli.',
   why:'Kecepatan sabuk adalah kecepatan keliling puli kecil. Sabuk datar karet biasanya dibatasi ≤ 30 m/s.',
   rows:[row('v','v','Kecepatan sabuk','v = π · D₁ · n₁ / 60000',function(v){return 'π × '+f(v.D1)+' × '+f(v.n1)+' / 60000';},function(v){return PI*v.D1*v.n1/60000;},'m/s')]},
  {title:'Sudut kontak pada puli kecil',hl:['sudut','jarak'],cap:'Sudut kontak <b>θ</b> adalah busur sabuk yang menempel pada puli kecil.',
   why:'Makin besar sudut kontak, makin banyak gesekan yang tersedia. Pada sabuk terbuka, puli kecil punya sudut kontak lebih kecil dari 180°.',
   rows:[row('th','θ','Sudut kontak','θ = π − 2·asin( (D₂ − D₁) / (2C) )',function(v){return 'π − 2·asin( ('+f(v.D2)+' − '+f(v.D1)+') / (2 × '+f(v.C)+') )';},function(v){return PI-2*Math.asin((v.D2-v.D1)/(2*v.C));},'rad'),
         row('thd','θ','dalam derajat','θ° = θ × 180 / π',function(v,r){return f(r.th)+' × 180 / π';},function(v,r){return r.th*180/PI;},'°')]},
  {title:'Panjang sabuk',hl:['jarak','diam'],cap:'Panjang sabuk meliputi dua busur dan dua garis lurus.',
   why:'Panjang sabuk terbuka: dua kali jarak sumbu + setengah keliling gabungan + koreksi selisih diameter.',
   rows:[row('Ls','L','Panjang sabuk','L = 2C + π/2·(D₁ + D₂) + (D₂ − D₁)² / (4C)',function(v){return '2×'+f(v.C)+' + π/2×('+f(v.D1)+'+'+f(v.D2)+') + ('+f(v.D2)+'−'+f(v.D1)+')² / (4×'+f(v.C)+')';},function(v){return 2*v.C+PI/2*(v.D1+v.D2)+Math.pow(v.D2-v.D1,2)/(4*v.C);},'mm')]},
  {title:'Gaya efektif',hl:['gaya'],cap:'Selisih <b>T₁ − T₂</b> inilah yang meneruskan daya.',
   why:'Daya = gaya efektif × kecepatan, sehingga gaya efektif = daya / kecepatan sabuk.',
   rows:[row('Fe','F<sub>e</sub>','Gaya efektif','F<sub>e</sub> = 1000 · P / v',function(v,r){return '1000 × '+f(v.P)+' / '+f(r.v);},function(v,r){return 1000*v.P/r.v;},'N')]},
  {title:'Tarikan sisi tegang dan kendor',hl:['gaya','sudut'],cap:'T₁ pada sisi tegang, T₂ pada sisi kendor.',
   why:'Rasio tarikan dibatasi gesekan (persamaan Euler–Eytelwein). Dengan F<sub>e</sub> = T₁ − T₂ kita selesaikan keduanya.',
   rows:[row('r','T₁/T₂','Rasio tarikan','T₁/T₂ = e<sup>μθ</sup>',function(v,r){return 'e<sup>'+f(v.mu)+' × '+f(r.th)+'</sup>';},function(v,r){return Math.exp(v.mu*r.th);},'–'),
         row('T2','T₂','Tarikan sisi kendor','T₂ = F<sub>e</sub> / (T₁/T₂ − 1)',function(v,r){return f(r.Fe)+' / ('+f(r.r)+' − 1)';},function(v,r){return r.Fe/(r.r-1);},'N'),
         row('T1','T₁','Tarikan sisi tegang','T₁ = T₂ · (T₁/T₂)',function(v,r){return f(r.T2)+' × '+f(r.r);},function(v,r){return r.T2*r.r;},'N')]}
 ],
 checks:[
  chk('Kecepatan ≤ 30 m/s',function(v,r){return r.v<=30;},function(v,r){return 'v = '+f(r.v)+' m/s.';}),
  chk('Sudut kontak ≥ 120°',function(v,r){return r.thd>=120;},function(v,r){return 'θ = '+f(r.thd)+'°.';})
 ],
 conclude:function(v,r,ok){return 'Panjang sabuk <b>'+f(r.Ls)+' mm</b>, tarikan T₁ = <b>'+f(r.T1)+' N</b> dan T₂ = <b>'+f(r.T2)+' N</b>. '+(ok?'Parameter memenuhi.':'Perbesar jarak sumbu/puli atau kurangi kecepatan.');},
 note:'Pemilihan penampang dan jumlah sabuk-V dibahas di materi berikutnya.',
 svg:function(v,r){var g=beltGeom(v.D1,v.D2,v.C); return sv(beltDrive(g,v,r,true));}
});

// =====================================================================
// 8. SABUK-V
// =====================================================================
var VSEC=[['Z',0.06,80,50,0],['A',0.12,170,65,1.5],['B',0.19,320,115,5],['C',0.37,650,175,20],['D',0.66,1300,300,60],['E',0.96,1800,450,150]];
var VLEN=[630,710,800,900,1000,1120,1250,1400,1600,1800,2000,2240,2500,2800,3150,3550,4000,4500,5000,5600];
MODULES.push({
 id:'sabuk-v', cat:'Transmisi daya', title:'Sabuk-V',
 summary:'Memilih penampang, menghitung daya per sabuk, jumlah sabuk, dan panjang standar sabuk-V.',
 concept:'<p>Sabuk-V duduk di dalam alur puli sehingga gesekannya <b>terpusat oleh bentuk baji</b>: gesek efektif menjadi μ / sin(β/2), jauh lebih besar dari sabuk datar. Satu sabuk hanya mampu membawa daya terbatas, jadi bila daya besar dipakai <b>beberapa sabuk paralel</b>.</p>',
 inputs:[
  {id:'P',label:'Daya P',unit:'kW',value:5.5,min:0},
  {id:'n1',label:'Putaran puli kecil',unit:'rpm',value:1450,min:1},
  {id:'fc',label:'Jenis beban',unit:'',value:1.2,options:APPS},
  {id:'sec',label:'Penampang sabuk',unit:'',value:2,options:VSEC.map(function(x,i){return {label:x[0],value:i};})},
  {id:'D1',label:'Diameter puli kecil D₁',unit:'mm',value:140,min:1},
  {id:'D2',label:'Diameter puli besar D₂',unit:'mm',value:350,min:1},
  {id:'C',label:'Jarak sumbu perkiraan C',unit:'mm',value:600,min:1},
  {id:'mu',label:'Gesek μ',unit:'–',value:0.3,min:.05},
  {id:'beta',label:'Sudut alur β',unit:'°',value:40,min:20}
 ],
 steps:[
  {title:'Daya rencana',hl:['putaran'],cap:'Faktor servis menaikkan daya untuk menutup beban kejut.',
   why:'Daya dikalikan faktor servis agar sabuk tidak dipilih terlalu kecil untuk beban yang kasar.',
   rows:[row('Pd','P<sub>d</sub>','Daya rencana','P<sub>d</sub> = f<sub>c</sub> · P',function(v){return f(v.fc)+' × '+f(v.P);},function(v){return v.fc*v.P;},'kW')]},
  {title:'Kecepatan dan sudut kontak',hl:['jarak','sudut'],cap:'Sudut kontak puli kecil menentukan gesek yang tersedia.',
   why:'Kecepatan sabuk memengaruhi gaya sentrifugal, sedangkan sudut kontak memengaruhi rasio tarikan.',
   rows:[row('v','v','Kecepatan sabuk','v = π · D₁ · n₁ / 60000',function(v){return 'π × '+f(v.D1)+' × '+f(v.n1)+' / 60000';},function(v){return PI*v.D1*v.n1/60000;},'m/s'),
         row('th','θ','Sudut kontak','θ = π − 2·asin( (D₂ − D₁) / (2C) )',function(v){return 'π − 2·asin( ('+f(v.D2)+' − '+f(v.D1)+') / (2 × '+f(v.C)+') )';},function(v){return PI-2*Math.asin((v.D2-v.D1)/(2*v.C));},'rad')]},
  {title:'Gesek efektif pada alur-V & rasio tarikan',hl:['alur','sudut'],cap:'Alur-V memperbesar gesek efektif dengan efek baji.',
   why:'Sabuk menekan kedua dinding alur, sehingga gesek efektif lebih besar: μ<sub>e</sub> = μ / sin(β/2).',
   rows:[row('mue','μ<sub>e</sub>','Gesek efektif','μ<sub>e</sub> = μ / sin(β/2)',function(v){return f(v.mu)+' / sin('+f(v.beta)+'°/2)';},function(v){return v.mu/Math.sin(rad(v.beta/2));},'–'),
         row('r','T₁/T₂','Rasio tarikan','T₁/T₂ = e<sup>μ<sub>e</sub>θ</sup>',function(v,r){return 'e<sup>'+f(r.mue)+' × '+f(r.th)+'</sup>';},function(v,r){return Math.exp(r.mue*r.th);},'–')]},
  {title:'Daya per sabuk',hl:['gaya'],cap:'Tarikan maksimum dibatasi bahan sabuk, dikurangi gaya sentrifugal.',
   why:'Tarikan sentrifugal T<sub>c</sub> = m·v² mengurangi tarikan berguna. Daya satu sabuk = (T₁−T<sub>c</sub>)(1−1/(T₁/T₂))·v.',
   tip:'Tabel penampang (massa, tarikan maksimum) pada web ini adalah perkiraan; gunakan katalog pabrik untuk data resmi.',
   rows:[row('Tc','T<sub>c</sub>','Tarikan sentrifugal','T<sub>c</sub> = m · v²',function(v,r){return f(VSEC[v.sec][1])+' × '+f(r.v)+'²';},function(v,r){return VSEC[v.sec][1]*r.v*r.v;},'N'),
         row('T1a','T₁−T<sub>c</sub>','Tarikan berguna','T<sub>maks</sub> − T<sub>c</sub>',function(v,r){return f(VSEC[v.sec][2])+' − '+f(r.Tc);},function(v,r){return VSEC[v.sec][2]-r.Tc;},'N'),
         row('Pb','P<sub>b</sub>','Daya per sabuk','P<sub>b</sub> = (T<sub>maks</sub>−T<sub>c</sub>)(1 − 1/(T₁/T₂))·v / 1000',function(v,r){return f(r.T1a)+' × (1 − 1/'+f(r.r)+') × '+f(r.v)+' / 1000';},function(v,r){return Math.max(0,r.T1a*(1-1/r.r)*r.v/1000);},'kW')]},
  {title:'Jumlah sabuk',hl:['gaya'],cap:'Daya rencana dibagi daya per sabuk, dibulatkan ke atas.',
   why:'Jumlah sabuk = daya rencana / daya per sabuk, selalu dibulatkan ke atas.',
   rows:[row('Z','Z','Jumlah sabuk','Z = ⌈ P<sub>d</sub> / P<sub>b</sub> ⌉',function(v,r){return '⌈ '+f(r.Pd)+' / '+f(r.Pb)+' ⌉';},function(v,r){return Math.ceil(r.Pd/r.Pb);},'buah')]},
  {title:'Panjang sabuk standar & jarak sumbu',hl:['jarak'],cap:'Panjang dipilih dari seri standar, jarak sumbu dikoreksi.',
   why:'Panjang hitung dicocokkan ke panjang standar terdekat yang lebih panjang, lalu jarak sumbu dikoreksi sesuai panjang itu.',
   rows:[row('Lc','L<sub>hit</sub>','Panjang hitung','L = 2C + π/2·(D₁+D₂) + (D₂−D₁)²/(4C)',function(v){return '2×'+f(v.C)+' + π/2×('+f(v.D1)+'+'+f(v.D2)+') + ('+f(v.D2)+'−'+f(v.D1)+')²/(4×'+f(v.C)+')';},function(v){return 2*v.C+PI/2*(v.D1+v.D2)+Math.pow(v.D2-v.D1,2)/(4*v.C);},'mm'),
         row('Ls','L<sub>std</sub>','Panjang standar','terdekat ≥ L<sub>hit</sub>',function(v,r){return 'terdekat ≥ '+f(r.Lc);},function(v,r){for(var i=0;i<VLEN.length;i++) if(VLEN[i]>=r.Lc) return VLEN[i]; return VLEN[VLEN.length-1];},'mm'),
         row('Ca','C<sub>aktual</sub>','Jarak sumbu sebenarnya','C = [ b + √(b² − 8(D₂−D₁)²) ] / 8,  b = 2L − π(D₁+D₂)',function(v,r){var b=2*r.Ls-PI*(v.D1+v.D2);return 'b = '+f(b)+' → ['+f(b)+' + √('+f(b)+'² − 8×'+f(v.D2-v.D1)+'²)] / 8';},function(v,r){var b=2*r.Ls-PI*(v.D1+v.D2);return (b+Math.sqrt(b*b-8*Math.pow(v.D2-v.D1,2)))/8;},'mm')]}
 ],
 checks:[
  chk('Puli kecil tidak terlalu kecil',function(v){return v.D1>=VSEC[v.sec][3];},function(v){return 'D₁ = '+f(v.D1)+' mm, minimum penampang '+VSEC[v.sec][0]+' = '+f(VSEC[v.sec][3])+' mm.';}),
  chk('Kecepatan ≤ 30 m/s',function(v,r){return r.v<=30;},function(v,r){return 'v = '+f(r.v)+' m/s.';}),
  chk('Sudut kontak ≥ 120°',function(v,r){return r.th*180/PI>=120;},function(v,r){return 'θ = '+f(r.th*180/PI)+'°.';})
 ],
 conclude:function(v,r,ok){return 'Dipakai <b>'+f(r.Z)+' sabuk '+VSEC[v.sec][0]+'</b> dengan panjang standar <b>'+f(r.Ls)+' mm</b>, jarak sumbu sebenarnya '+f(r.Ca)+' mm. '+(ok?'Pemeriksaan terpenuhi.':'Periksa butir yang gagal.');},
 note:'Model tarikan adalah estimasi. Gunakan tabel daya katalog pabrik (Gates, Optibelt, dsb.) untuk desain nyata.',
 svg:function(v,r){
  var g=beltGeom(v.D1,v.D2,v.C), b=rad(v.beta/2), cx=205, cy=262;
  return sv(beltDrive(g,v,r,false,true)+
   G('alur','<path class="fl" d="M'+(cx-38)+' '+(cy-30)+' L'+(cx-10)+' '+(cy+16)+' L'+(cx+10)+' '+(cy+16)+' L'+(cx+38)+' '+(cy-30)+'" />'+
     '<polygon class="hatch glow" points="'+(cx-24)+','+(cy-26)+' '+(cx-7)+','+(cy+4)+' '+(cx+7)+','+(cy+4)+' '+(cx+24)+','+(cy-26)+'"/>'+
     T(cx,cy+34,'alur β = '+f(v.beta)+'°','td','middle')));
 }
});

// =====================================================================
// 9. RANTAI ROL
// =====================================================================
var CH=[['ISO 06B',9.525,9.0],['ISO 08B',12.7,17.8],['ANSI 40',12.7,13.9],['ISO 10B',15.875,22.2],['ANSI 50',15.875,21.8],['ISO 12B',19.05,28.9],['ANSI 60',19.05,31.3],['ISO 16B',25.4,60],['ANSI 80',25.4,55.6],['ISO 20B',31.75,95],['ANSI 100',31.75,86.7],['ISO 24B',38.1,160],['ANSI 120',38.1,124.6]];
MODULES.push({
 id:'rantai', cat:'Transmisi daya', title:'Rantai rol',
 summary:'Memilih rantai dari faktor keamanan, serta menghitung jumlah mata dan jarak sumbu.',
 concept:'<p>Rantai rol meneruskan daya <b>tanpa slip</b> karena mata rantai mengait gigi sprocket. Rantai dipilih dari <b>beban putus minimum</b> terhadap gaya tarik yang bekerja (dikali faktor servis). Rantai sebaiknya terdiri dari <b>jumlah mata genap</b> agar tidak perlu mata offset.</p>',
 inputs:[
  {id:'P',label:'Daya P',unit:'kW',value:5.5,min:0},
  {id:'n1',label:'Putaran sprocket kecil',unit:'rpm',value:500,min:1},
  {id:'z1',label:'Gigi sprocket kecil z₁',unit:'–',value:19,min:9,hint:'Disarankan ≥ 17'},
  {id:'z2',label:'Gigi sprocket besar z₂',unit:'–',value:57,min:9},
  {id:'ch',label:'Rantai',unit:'',value:5,options:CH.map(function(x,i){return {label:x[0]+' (p '+x[1]+' mm)',value:i};})},
  {id:'fc',label:'Jenis beban',unit:'',value:1.2,options:APPS},
  {id:'Cp',label:'Jarak sumbu rencana',unit:'pitch',value:40,min:10,hint:'Ideal 30–50 pitch'},
  {id:'SFm',label:'Faktor keamanan minimum',unit:'–',value:7,min:1}
 ],
 steps:[
  {title:'Rasio dan diameter sprocket',hl:['sprocket'],cap:'Diameter jarak bagi sprocket bergantung pitch dan jumlah gigi.',
   why:'Mata rantai berada pada lingkaran jarak bagi. Karena rantai terdiri dari ruas lurus, diameter jarak bagi: d = p / sin(180°/z).',
   rows:[row('p','p','Pitch rantai','data katalog',function(v){return CH[v.ch][0]+' → '+f(CH[v.ch][1])+' mm';},function(v){return CH[v.ch][1];},'mm'),
         row('i','i','Rasio','i = z₂ / z₁',function(v){return f(v.z2)+' / '+f(v.z1);},function(v){return v.z2/v.z1;},'–'),
         row('d1','d₁','Diameter jarak bagi kecil','d₁ = p / sin(180°/z₁)',function(v,r){return f(r.p)+' / sin(180°/'+f(v.z1)+')';},function(v,r){return r.p/Math.sin(PI/v.z1);},'mm'),
         row('d2','d₂','Diameter jarak bagi besar','d₂ = p / sin(180°/z₂)',function(v,r){return f(r.p)+' / sin(180°/'+f(v.z2)+')';},function(v,r){return r.p/Math.sin(PI/v.z2);},'mm')]},
  {title:'Kecepatan dan gaya tarik rantai',hl:['gaya'],cap:'Gaya tarik rantai dari daya dan kecepatan.',
   why:'Kecepatan rantai = jumlah gigi × pitch × putaran. Gaya = daya / kecepatan, lalu dikali faktor servis.',
   rows:[row('v','v','Kecepatan rantai','v = z₁ · p · n₁ / 60000',function(v,r){return f(v.z1)+' × '+f(r.p)+' × '+f(v.n1)+' / 60000';},function(v,r){return v.z1*r.p*v.n1/60000;},'m/s'),
         row('F','F','Gaya tarik','F = 1000 · P / v',function(v,r){return '1000 × '+f(v.P)+' / '+f(r.v);},function(v,r){return 1000*v.P/r.v;},'N'),
         row('Fd','F<sub>d</sub>','Gaya rencana','F<sub>d</sub> = f<sub>c</sub> · F',function(v,r){return f(v.fc)+' × '+f(r.F);},function(v,r){return v.fc*r.F;},'N')]},
  {title:'Faktor keamanan rantai',hl:['gaya'],cap:'Bandingkan beban putus dengan gaya rencana.',
   why:'Beban putus minimum rantai dibagi gaya rencana. Dipakai SF 7–10 karena beban kejut, aus, dan fatigue.',
   rows:[row('Q','Q','Beban putus minimum','data katalog',function(v){return f(CH[v.ch][2])+' kN';},function(v){return CH[v.ch][2];},'kN'),
         row('SF','SF','Faktor keamanan','SF = Q · 1000 / F<sub>d</sub>',function(v,r){return f(r.Q)+' × 1000 / '+f(r.Fd);},function(v,r){return r.Q*1000/r.Fd;},'–')]},
  {title:'Jumlah mata rantai',hl:['sprocket','jarak'],cap:'Panjang rantai dinyatakan dalam jumlah mata (link).',
   why:'Jumlah mata teoretis lalu dibulatkan ke bilangan <b>genap</b>.',
   rows:[row('Lw','X','Jumlah mata teoretis','X = 2C<sub>p</sub> + (z₁+z₂)/2 + ((z₂−z₁)/(2π))² / C<sub>p</sub>',function(v){return '2×'+f(v.Cp)+' + ('+f(v.z1)+'+'+f(v.z2)+')/2 + (('+f(v.z2)+'−'+f(v.z1)+')/(2π))² / '+f(v.Cp);},function(v){return 2*v.Cp+(v.z1+v.z2)/2+Math.pow((v.z2-v.z1)/(2*PI),2)/v.Cp;},'mata'),
         row('Lr','X<sub>genap</sub>','Dibulatkan genap','X<sub>genap</sub> = 2 · ⌈ X / 2 ⌉',function(v,r){return '2 × ⌈ '+f(r.Lw)+' / 2 ⌉';},function(v,r){return 2*Math.ceil(r.Lw/2);},'mata')]},
  {title:'Jarak sumbu sebenarnya',hl:['jarak'],cap:'Jarak sumbu dikoreksi sesuai jumlah mata genap.',
   why:'Setelah jumlah mata dibulatkan, jarak sumbu dihitung ulang.',
   rows:[row('Cr','C','Jarak sumbu sebenarnya','C = p/4 · [ (X−(z₁+z₂)/2) + √( (X−(z₁+z₂)/2)² − 8((z₂−z₁)/(2π))² ) ]',function(v,r){var a=r.Lr-(v.z1+v.z2)/2;return f(r.p)+'/4 × ['+f(a)+' + √('+f(a)+'² − 8×'+f(Math.pow((v.z2-v.z1)/(2*PI),2))+')]';},function(v,r){var a=r.Lr-(v.z1+v.z2)/2;return r.p/4*(a+Math.sqrt(a*a-8*Math.pow((v.z2-v.z1)/(2*PI),2)));},'mm')]}
 ],
 checks:[
  chk('Faktor keamanan memenuhi',function(v,r){return r.SF>=v.SFm;},function(v,r){return 'SF = '+f(r.SF)+' (minimum '+f(v.SFm)+').';}),
  chk('Kecepatan ≤ 15 m/s',function(v,r){return r.v<=15;},function(v,r){return 'v = '+f(r.v)+' m/s.';}),
  chk('z₁ ≥ 17',function(v){return v.z1>=17;},function(v){return 'z₁ = '+f(v.z1)+'.';})
 ],
 conclude:function(v,r,ok){return 'Rantai '+CH[v.ch][0]+': SF <b>'+f(r.SF)+'</b>, <b>'+f(r.Lr)+' mata</b>, jarak sumbu <b>'+f(r.Cr)+' mm</b>. '+(ok?'Memenuhi.':'Pilih rantai lebih besar atau tambah gigi.');},
 note:'Pelumasan, beban dinamis, dan jumlah gigi sprocket maksimum (~120) perlu ditinjau terpisah.',
 svg:function(v,r){
  var g=beltGeom(r.d1,r.d2,Math.max(r.Cr,(r.d1+r.d2)/2*1.2));
  function sp(cx,R,z){var c=2*PI*(R+2), d=c/(2*Math.max(z,6));return '<circle cx="'+cx+'" cy="'+g.cy+'" r="'+(R+2)+'" fill="none" stroke="var(--ink)" stroke-width="5" stroke-dasharray="'+d+' '+d+'"/>';}
  var dots='';
  [[g.p1t,g.p2t],[g.p1b,g.p2b]].forEach(function(pr){for(var k=0;k<=8;k++){var t=k/8;dots+='<circle cx="'+(pr[0][0]+(pr[1][0]-pr[0][0])*t)+'" cy="'+(pr[0][1]+(pr[1][1]-pr[0][1])*t)+'" r="3.2" fill="var(--card)" stroke="var(--ink)" stroke-width="1.4"/>';}});
  var mx=(g.p1t[0]+g.p2t[0])/2, my=(g.p1t[1]+g.p2t[1])/2;
  return sv(pulleys(g)+sp(g.cx1,g.R1-3,Math.min(v.z1,40))+sp(g.cx2,g.R2-3,Math.min(v.z2,80))+beltPath(g).replace('stroke-width="3"','stroke-width="1" stroke-dasharray="2 2"')+
   G('sprocket',dots+AD(g.p1t[0]+8,g.p1t[1]-14,g.p1t[0]+8+Math.min(40,(g.p2t[0]-g.p1t[0])/8),g.p1t[1]-14)+T(g.p1t[0]+16,g.p1t[1]-20,'p','td'))+
   G('gaya',AL(mx-20,my-16,mx+24,my-16+(g.p2t[1]-g.p1t[1])*0.15)+T(mx,my-26,'F = '+f(r.F)+' N','tl','middle'))+
   G('jarak',AD(g.cx1,g.cy+g.R2+16,g.cx2,g.cy+g.R2+16)+T((g.cx1+g.cx2)/2,g.cy+g.R2+34,'C = '+f(r.Cr)+' mm','td','middle')));
 }
});

// =====================================================================
// 10. PEGAS ULIR TARIK
// =====================================================================
var SMAT=[['A228 Kawat piano',2211,0.145,81700,207000],['A227 Hard-drawn',1783,0.190,79300,198600],['A229 Oil-tempered',1855,0.187,77200,196500],['A232 Cr-V',1974,0.168,77200,203400],['A313 Stainless 302',1867,0.146,69000,193000]];
MODULES.push({
 id:'pegas-tarik', cat:'Penumpu & pegas', title:'Pegas ulir tarik',
 summary:'Menghitung kekakuan, defleksi, dan tegangan pada badan serta kait pegas tarik.',
 concept:'<p>Pegas tarik bekerja menahan <b>tarikan</b> sehingga dibuat dengan <b>tegangan awal (Fi)</b>: lilitan saling menempel dan baru mulai merenggang ketika gaya melebihi F<sub>i</sub>. Selain <b>badan</b> yang dipuntir, bagian paling kritis biasanya <b>kait</b> (ujung) karena tegangan lentur dan puntir terkonsentrasi di sana.</p>',
 inputs:[
  {id:'mat',label:'Material kawat',unit:'',value:0,options:SMAT.map(function(x,i){return {label:x[0],value:i};})},
  {id:'d',label:'Diameter kawat d',unit:'mm',value:2,min:.2},
  {id:'D',label:'Diameter rata-rata D',unit:'mm',value:16,min:1},
  {id:'Nb',label:'Lilitan badan N<sub>b</sub>',unit:'–',value:12,min:1},
  {id:'Fi',label:'Gaya awal F<sub>i</sub>',unit:'N',value:10,min:0},
  {id:'F',label:'Gaya kerja F',unit:'N',value:60,min:0},
  {id:'r1',label:'Radius kait r₁',unit:'mm',value:8,min:1,hint:'Bending kait (titik A)'},
  {id:'r2',label:'Radius lekukan r₂',unit:'mm',value:4,min:1,hint:'Torsi kait (titik B)'}
 ],
 steps:[
  {title:'Kekuatan bahan & indeks pegas',hl:['badan'],cap:'Kekuatan tarik bergantung diameter kawat.',
   why:'Kawat yang lebih tipis lebih kuat per satuan luas (efek proses tarik). Dipakai pendekatan S<sub>ut</sub> = A / d<sup>m</sup>.',
   rows:[row('Sut','S<sub>ut</sub>','Kekuatan tarik kawat','S<sub>ut</sub> = A / d<sup>m</sup>',function(v){return f(SMAT[v.mat][1])+' / '+f(v.d)+'<sup>'+f(SMAT[v.mat][2])+'</sup>';},function(v){return SMAT[v.mat][1]/Math.pow(v.d,SMAT[v.mat][2]);},'MPa'),
         row('C','C','Indeks pegas','C = D / d',function(v){return f(v.D)+' / '+f(v.d);},function(v){return v.D/v.d;},'–'),
         row('Kw','K<sub>w</sub>','Faktor Wahl','K<sub>w</sub> = (4C−1)/(4C−4) + 0,615/C',function(v,r){return '(4×'+f(r.C)+'−1)/(4×'+f(r.C)+'−4) + 0,615/'+f(r.C);},function(v,r){return (4*r.C-1)/(4*r.C-4)+0.615/r.C;},'–')]},
  {title:'Kekakuan & defleksi',hl:['badan','defleksi'],cap:'Gaya baru merenggangkan pegas setelah melampaui <b>F<sub>i</sub></b>.',
   why:'Ujung kait ikut berdefleksi sehingga lilitan aktif ditambah G/E. Defleksi dihitung dari kelebihan gaya di atas F<sub>i</sub>.',
   rows:[row('Na','N<sub>a</sub>','Lilitan aktif','N<sub>a</sub> = N<sub>b</sub> + G/E',function(v){return f(v.Nb)+' + '+f(SMAT[v.mat][3])+'/'+f(SMAT[v.mat][4]);},function(v){return v.Nb+SMAT[v.mat][3]/SMAT[v.mat][4];},'–'),
         row('k','k','Kekakuan','k = G · d⁴ / (8 · D³ · N<sub>a</sub>)',function(v,r){return f(SMAT[v.mat][3])+' × '+f(v.d)+'⁴ / (8 × '+f(v.D)+'³ × '+f(r.Na)+')';},function(v,r){return SMAT[v.mat][3]*Math.pow(v.d,4)/(8*Math.pow(v.D,3)*r.Na);},'N/mm'),
         row('y','y','Defleksi','y = (F − F<sub>i</sub>) / k',function(v,r){return '('+f(v.F)+' − '+f(v.Fi)+') / '+f(r.k);},function(v,r){return (v.F-v.Fi)/r.k;},'mm')]},
  {title:'Tegangan pada badan',hl:['badan'],cap:'Badan dipuntir oleh gaya <b>F</b>.',
   why:'Sama seperti pegas tekan: tegangan geser puntir dengan faktor Wahl.',
   rows:[row('tb','τ<sub>badan</sub>','Tegangan geser badan','τ = K<sub>w</sub>·8·F·D / (π·d³)',function(v,r){return f(r.Kw)+' × 8 × '+f(v.F)+' × '+f(v.D)+' / (π × '+f(v.d)+'³)';},function(v,r){return r.Kw*8*v.F*v.D/(PI*Math.pow(v.d,3));},'MPa')]},
  {title:'Tegangan pada kait',hl:['kait'],cap:'Titik <b>A</b> (lentur) dan <b>B</b> (puntir) pada kait biasanya paling kritis.',
   why:'Kait melengkung tajam sehingga tegangannya dikoreksi faktor kelengkungan. Titik A mengalami lentur + tarik, titik B mengalami puntir.',
   rows:[row('C1','C₁','Indeks kait A','C₁ = 2r₁ / d',function(v){return '2 × '+f(v.r1)+' / '+f(v.d);},function(v){return 2*v.r1/v.d;},'–'),
         row('KA','(K)<sub>A</sub>','Faktor lengkung A','(K)<sub>A</sub> = (4C₁²−C₁−1) / (4C₁(C₁−1))',function(v,r){return '(4×'+f(r.C1)+'²−'+f(r.C1)+'−1) / (4×'+f(r.C1)+'×('+f(r.C1)+'−1))';},function(v,r){return (4*r.C1*r.C1-r.C1-1)/(4*r.C1*(r.C1-1));},'–'),
         row('sA','σ<sub>A</sub>','Tegangan lentur kait','σ<sub>A</sub> = F [ (K)<sub>A</sub>·16D/(π d³) + 4/(π d²) ]',function(v,r){return f(v.F)+' × [ '+f(r.KA)+'×16×'+f(v.D)+'/(π×'+f(v.d)+'³) + 4/(π×'+f(v.d)+'²) ]';},function(v,r){return v.F*(r.KA*16*v.D/(PI*Math.pow(v.d,3))+4/(PI*v.d*v.d));},'MPa'),
         row('C2','C₂','Indeks lekukan B','C₂ = 2r₂ / d',function(v){return '2 × '+f(v.r2)+' / '+f(v.d);},function(v){return 2*v.r2/v.d;},'–'),
         row('KB','(K)<sub>B</sub>','Faktor B','(K)<sub>B</sub> = (4C₂−1)/(4C₂−4)',function(v,r){return '(4×'+f(r.C2)+'−1)/(4×'+f(r.C2)+'−4)';},function(v,r){return (4*r.C2-1)/(4*r.C2-4);},'–'),
         row('tB','τ<sub>B</sub>','Tegangan geser kait','τ<sub>B</sub> = (K)<sub>B</sub>·8·F·D / (π d³)',function(v,r){return f(r.KB)+' × 8 × '+f(v.F)+' × '+f(v.D)+' / (π × '+f(v.d)+'³)';},function(v,r){return r.KB*8*v.F*v.D/(PI*Math.pow(v.d,3));},'MPa')]},
  {title:'Faktor keamanan',hl:['badan','kait'],cap:'Setiap bagian punya batas izin sendiri.',
   why:'Batas statis (Shigley): badan 0,45·S<sub>ut</sub>, kait A (lentur) 0,75·S<sub>ut</sub>, kait B (puntir) 0,40·S<sub>ut</sub>.',
   rows:[row('SF1','SF<sub>badan</sub>','Badan','0,45·S<sub>ut</sub> / τ',function(v,r){return '0,45 × '+f(r.Sut)+' / '+f(r.tb);},function(v,r){return 0.45*r.Sut/r.tb;},'–'),
         row('SF2','SF<sub>A</sub>','Kait A','0,75·S<sub>ut</sub> / σ<sub>A</sub>',function(v,r){return '0,75 × '+f(r.Sut)+' / '+f(r.sA);},function(v,r){return 0.75*r.Sut/r.sA;},'–'),
         row('SF3','SF<sub>B</sub>','Kait B','0,40·S<sub>ut</sub> / τ<sub>B</sub>',function(v,r){return '0,40 × '+f(r.Sut)+' / '+f(r.tB);},function(v,r){return 0.40*r.Sut/r.tB;},'–')]}
 ],
 checks:[
  chk('Semua SF ≥ 1',function(v,r){return Math.min(r.SF1,r.SF2,r.SF3)>=1;},function(v,r){return 'SF terkecil = '+f(Math.min(r.SF1,r.SF2,r.SF3))+'.';}),
  chk('F lebih besar dari F<sub>i</sub>',function(v){return v.F>v.Fi;},function(v){return 'F = '+f(v.F)+' N, F<sub>i</sub> = '+f(v.Fi)+' N.';}),
  chk('Indeks 4–12',function(v,r){return r.C>=4&&r.C<=12;},function(v,r){return 'C = '+f(r.C)+'.';})
 ],
 conclude:function(v,r,ok){return 'k = <b>'+f(r.k)+' N/mm</b>, defleksi <b>'+f(r.y)+' mm</b>. SF terkecil <b>'+f(Math.min(r.SF1,r.SF2,r.SF3))+'</b>. '+(ok?'Pegas memenuhi.':'Perbesar kawat/radius kait.');},
 note:'Fatigue (Goodman/Gerber) dan frekuensi alami belum dicek.',
 svg:function(v,r){
  var n=clamp(Math.round(v.Nb),4,14), cx=210, R=clamp(v.D*1.3,22,48), top=88, h=n*9, s='';
  for(var k=0;k<n;k++){var y=top+k*9;s+='<ellipse cx="'+cx+'" cy="'+y+'" rx="'+R+'" ry="5" fill="none" stroke="var(--ink)" stroke-width="'+clamp(v.d*1.8,2.5,6)+'"/>';}
  var yb=top+h;
  return sv(s+
   G('kait','<path class="ln glow" d="M'+(cx-R)+' '+top+' C'+(cx-R-18)+' '+(top-20)+' '+(cx+8)+' '+(top-26)+' '+cx+' '+(top-46)+'" stroke-width="4"/><circle class="ln glow" cx="'+cx+'" cy="'+(top-52)+'" r="10"/>'+
     '<path class="ln glow" d="M'+(cx+R)+' '+yb+' C'+(cx+R+18)+' '+(yb+20)+' '+(cx-8)+' '+(yb+26)+' '+cx+' '+(yb+46)+'" stroke-width="4"/><circle class="ln glow" cx="'+cx+'" cy="'+(yb+52)+'" r="10"/>'+
     T(cx+22,top-44,'kait A / B','td'))+
   G('beban',AL(cx,top-74,cx,top-64)+AL(cx,yb+64,cx,yb+90)+T(cx+14,top-70,'F = '+f(v.F)+' N','tl'))+
   G('badan',AD(cx-R,top+h/2,cx+R,top+h/2)+T(cx,top+h/2-6,'D','td','middle'))+
   G('defleksi',AD(cx+R+30,top,cx+R+30,top+clamp(r.y*2.5,24,70))+T(cx+R+38,top+16,'y = '+f(r.y)+' mm','td'))
  );}
});

// =====================================================================
// 11. PEGAS ULIR TORSI
// =====================================================================
MODULES.push({
 id:'pegas-torsi', cat:'Penumpu & pegas', title:'Pegas ulir torsi',
 summary:'Menghitung kekakuan putar, sudut defleksi, dan tegangan lentur pegas torsi.',
 concept:'<p>Pegas torsi menahan <b>momen</b>, bukan gaya lurus. Kawat bekerja menahan <b>lentur</b> (bukan puntir) sehingga tegangan yang dicek adalah tegangan lentur. Beban harus <b>menutup</b> lilitan (memperkecil diameter) dan pegas biasanya dipasang pada batang penuntun (mandrel).</p>',
 inputs:[
  {id:'mat',label:'Material kawat',unit:'',value:0,options:SMAT.map(function(x,i){return {label:x[0],value:i};})},
  {id:'d',label:'Diameter kawat d',unit:'mm',value:2,min:.2},
  {id:'D',label:'Diameter rata-rata D',unit:'mm',value:18,min:2},
  {id:'Nb',label:'Lilitan badan N<sub>b</sub>',unit:'–',value:6,min:1},
  {id:'l1',label:'Lengan 1',unit:'mm',value:30,min:0},
  {id:'l2',label:'Lengan 2',unit:'mm',value:30,min:0},
  {id:'F',label:'Gaya pada ujung lengan F',unit:'N',value:20,min:0},
  {id:'r',label:'Jarak gaya dari sumbu r',unit:'mm',value:40,min:1},
  {id:'fy',label:'Rasio S<sub>y</sub>/S<sub>ut</sub>',unit:'–',value:0.78,min:.3,hint:'0,78 piano/hard-drawn · 0,87 oil-tempered'}
 ],
 steps:[
  {title:'Momen pada pegas',hl:['beban'],cap:'Gaya <b>F</b> pada jarak <b>r</b> menghasilkan momen <b>M</b>.',
   why:'Momen adalah gaya dikali lengan momen.',
   rows:[row('M','M','Momen','M = F · r',function(v){return f(v.F)+' × '+f(v.r);},function(v){return v.F*v.r;},'N·mm')]},
  {title:'Indeks pegas & faktor tegangan',hl:['badan'],cap:'Kawat melengkung sehingga tegangan di sisi dalam lebih besar.',
   why:'Pada pegas torsi tegangan terbesar terjadi di sisi dalam lilitan; faktor K<sub>i</sub> memperhitungkannya.',
   rows:[row('C','C','Indeks','C = D / d',function(v){return f(v.D)+' / '+f(v.d);},function(v){return v.D/v.d;},'–'),
         row('Ki','K<sub>i</sub>','Faktor tegangan dalam','K<sub>i</sub> = (4C²−C−1)/(4C(C−1))',function(v,r){return '(4×'+f(r.C)+'²−'+f(r.C)+'−1)/(4×'+f(r.C)+'×('+f(r.C)+'−1))';},function(v,r){return (4*r.C*r.C-r.C-1)/(4*r.C*(r.C-1));},'–')]},
  {title:'Kekakuan & sudut defleksi',hl:['sudut'],cap:'Sudut defleksi bergantung kekakuan putar pegas.',
   why:'Lengan ikut melenturkan sehingga lilitan aktif ditambah (l₁+l₂)/(3πD). Kekakuan dihitung per putaran (faktor 10,8 sudah memasukkan gesekan).',
   rows:[row('Na','N<sub>a</sub>','Lilitan aktif','N<sub>a</sub> = N<sub>b</sub> + (l₁+l₂)/(3πD)',function(v){return f(v.Nb)+' + ('+f(v.l1)+'+'+f(v.l2)+')/(3π×'+f(v.D)+')';},function(v){return v.Nb+(v.l1+v.l2)/(3*PI*v.D);},'–'),
         row('kr','k′','Kekakuan putar','k′ = d⁴·E / (10,8 · D · N<sub>a</sub>)',function(v,r){return f(v.d)+'⁴ × '+f(SMAT[v.mat][4])+' / (10,8 × '+f(v.D)+' × '+f(r.Na)+')';},function(v,r){return Math.pow(v.d,4)*SMAT[v.mat][4]/(10.8*v.D*r.Na);},'N·mm/putaran'),
         row('th','θ','Defleksi','θ = M / k′',function(v,r){return f(v.F*v.r)+' / '+f(r.kr);},function(v,r){return r.M/r.kr;},'putaran'),
         row('thd','θ','dalam derajat','θ° = 360 · θ',function(v,r){return '360 × '+f(r.th);},function(v,r){return 360*r.th;},'°')]},
  {title:'Tegangan lentur & faktor keamanan',hl:['badan'],cap:'Tegangan lentur kawat dibandingkan dengan kekuatan luluh.',
   why:'Kawat dilentur oleh momen M. Batas luluh dari S<sub>y</sub> = rasio × S<sub>ut</sub>.',
   rows:[row('Sut','S<sub>ut</sub>','Kekuatan tarik','S<sub>ut</sub> = A / d<sup>m</sup>',function(v){return f(SMAT[v.mat][1])+' / '+f(v.d)+'<sup>'+f(SMAT[v.mat][2])+'</sup>';},function(v){return SMAT[v.mat][1]/Math.pow(v.d,SMAT[v.mat][2]);},'MPa'),
         row('s','σ','Tegangan lentur','σ = K<sub>i</sub> · 32 · M / (π · d³)',function(v,r){return f(r.Ki)+' × 32 × '+f(r.M)+' / (π × '+f(v.d)+'³)';},function(v,r){return r.Ki*32*r.M/(PI*Math.pow(v.d,3));},'MPa'),
         row('SF','SF','Faktor keamanan','SF = (S<sub>y</sub>/S<sub>ut</sub>)·S<sub>ut</sub> / σ',function(v,r){return f(v.fy)+' × '+f(r.Sut)+' / '+f(r.s);},function(v,r){return v.fy*r.Sut/r.s;},'–')]},
  {title:'Perubahan diameter & mandrel',hl:['badan'],cap:'Saat menutup, lilitan mengecil sehingga perlu celah ke mandrel.',
   why:'Lilitan memutar menutup, diameter rata-rata mengecil. Mandrel harus lebih kecil dari diameter dalam terkecil.',
   rows:[row('Dp','D′','Diameter setelah dibebani','D′ = D · N<sub>b</sub> / (N<sub>b</sub> + θ)',function(v,r){return f(v.D)+' × '+f(v.Nb)+' / ('+f(v.Nb)+' + '+f(r.th)+')';},function(v,r){return v.D*v.Nb/(v.Nb+r.th);},'mm'),
         row('dm','d<sub>mandrel</sub>','Diameter mandrel maksimum','0,9 · (D′ − d)',function(v,r){return '0,9 × ('+f(r.Dp)+' − '+f(v.d)+')';},function(v,r){return 0.9*(r.Dp-v.d);},'mm')]}
 ],
 checks:[
  chk('Faktor keamanan ≥ 1',function(v,r){return r.SF>=1;},function(v,r){return 'SF = '+f(r.SF)+'.';}),
  chk('Indeks 4–14',function(v,r){return r.C>=4&&r.C<=14;},function(v,r){return 'C = '+f(r.C)+'.';})
 ],
 conclude:function(v,r,ok){return 'Defleksi <b>'+f(r.thd)+'°</b> pada momen '+f(r.M)+' N·mm, tegangan <b>'+f(r.s)+' MPa</b>, SF <b>'+f(r.SF)+'</b>. '+(ok?'Pegas memenuhi.':'Perbesar kawat atau kurangi beban.');},
 note:'Fatigue dan tegangan pada tikungan lengan belum dicek.',
 svg:function(v,r){
  var cx=140, cy=150, R=clamp(v.D*3.4,54,86), n=clamp(Math.round(v.Nb),3,7), s='';
  for(var k=0;k<n;k++){s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(R-k*3)+'" fill="none" stroke="var(--ink)" stroke-width="'+clamp(v.d*1.4,2,5)+'"/>';}
  var L=clamp((v.l1+v.l2)*1.4,70,140);
  return sv(s+'<circle class="ln" cx="'+cx+'" cy="'+cy+'" r="6"/>'+
   '<line class="ln" x1="'+(cx+R)+'" y1="'+cy+'" x2="'+(cx+R+L)+'" y2="'+cy+'" stroke-width="3"/>'+
   '<line class="ln" x1="'+cx+'" y1="'+(cy-R)+'" x2="'+cx+'" y2="'+(cy-R-L*0.75)+'" stroke-width="3"/>'+
   G('beban',AL(cx+R+L,cy+54,cx+R+L,cy+6)+T(cx+R+L+8,cy+40,'F = '+f(v.F)+' N','tl')+AD(cx,cy+28,cx+R+L,cy+28)+T(cx+(R+L)/2,cy+44,'r','td','middle'))+
   G('sudut','<path class="load glow" d="M'+(cx+R*0.55)+' '+(cy-R*0.4)+' A'+(R*0.7)+' '+(R*0.7)+' 0 0 0 '+(cx+R*0.5)+' '+(cy+R*0.5)+'" marker-end="url(#al)"/>'+T(cx+R*0.9,cy-R*0.5,'θ = '+f(r.thd)+'°','tl'))+
   G('badan','<circle class="dim glow" cx="'+cx+'" cy="'+cy+'" r="'+(R+8)+'" stroke-dasharray="3 3"/>'+AD(cx-R,cy-6,cx+R,cy-6)+T(cx,cy-10,'D','td','middle'))
  );}
});

// =====================================================================
// 12. LAS SUDUT (bending)
// =====================================================================
var ELEK=[['E60xx',427],['E70xx',482],['E80xx',551],['E90xx',620]];
MODULES.push({
 id:'las', cat:'Sambungan', title:'Las sudut (fillet) – dua las sejajar',
 summary:'Memeriksa kekuatan dua las sudut sejajar yang menahan beban eksentris pada bracket.',
 concept:'<p>Pada las sudut, bagian yang kritis adalah <b>throat</b> — tinggi segitiga terkecil dari las, sebesar 0,707 × kaki las. Beban <b>eksentris</b> menimbulkan dua efek yang dijumlahkan: <b>geser langsung</b> (F dibagi luas throat) dan <b>akibat momen</b> (M = F·e) yang menekan las dengan tegangan terbesar di ujung las.</p>',
 inputs:[
  {id:'F',label:'Beban geser F',unit:'N',value:12000,min:0},
  {id:'e',label:'Eksentrisitas e',unit:'mm',value:100,min:0,hint:'Jarak beban tegak lurus bidang las'},
  {id:'d',label:'Panjang tiap las d',unit:'mm',value:120,min:1},
  {id:'h',label:'Kaki las h',unit:'mm',value:6,min:1},
  {id:'tp',label:'Tebal pelat tertipis',unit:'mm',value:12,min:1},
  {id:'el',label:'Elektroda',unit:'',value:482,options:ELEK.map(function(x){return {label:x[0]+' (Sut '+x[1]+' MPa)',value:x[1]};})},
  {id:'SF',label:'Faktor keamanan',unit:'–',value:1,min:.5,hint:'0,30·S<sub>ut</sub> sudah memuat margin'}
 ],
 steps:[
  {title:'Tegangan geser izin elektroda',hl:['throat'],cap:'Tegangan izin ditentukan elektroda las.',
   why:'Praktik AISC/Shigley memakai 0,30 × S<sub>ut</sub> elektroda sebagai tegangan geser izin las sudut.',
   rows:[row('ta','τ<sub>izin</sub>','Geser izin','τ<sub>izin</sub> = 0,30 · S<sub>ut</sub> / SF',function(v){return '0,30 × '+f(v.el)+' / '+f(v.SF);},function(v){return 0.3*v.el/v.SF;},'MPa')]},
  {title:'Throat dan luas las',hl:['throat'],cap:'Throat <b>t</b> adalah ketebalan efektif las.',
   why:'Throat adalah tinggi segitiga siku-siku dengan kaki h: t = 0,707 h. Ada dua las, masing-masing sepanjang d.',
   rows:[row('t','t','Throat','t = 0,707 · h',function(v){return '0,707 × '+f(v.h);},function(v){return 0.707*v.h;},'mm'),
         row('A','A','Luas throat total','A = 2 · t · d',function(v,r){return '2 × '+f(r.t)+' × '+f(v.d);},function(v,r){return 2*r.t*v.d;},'mm²')]},
  {title:'Momen dan inersia las',hl:['momen','panjang'],cap:'Beban <b>F</b> di jarak <b>e</b> menimbulkan momen yang melenturkan kelompok las.',
   why:'Dua las sejajar sepanjang d berperilaku seperti penampang I<sub>u</sub> = d³/6 (per satuan throat). Dikalikan t untuk inersia sebenarnya.',
   rows:[row('M','M','Momen','M = F · e',function(v){return f(v.F)+' × '+f(v.e);},function(v){return v.F*v.e;},'N·mm'),
         row('Iu','I<sub>u</sub>','Inersia satuan','I<sub>u</sub> = d³ / 6',function(v){return f(v.d)+'³ / 6';},function(v){return Math.pow(v.d,3)/6;},'mm³'),
         row('I','I','Inersia throat','I = t · I<sub>u</sub>',function(v,r){return f(r.t)+' × '+f(r.Iu);},function(v,r){return r.t*r.Iu;},'mm⁴')]},
  {title:'Tegangan gabungan',hl:['geser','momen'],cap:'Geser langsung dan geser akibat momen dijumlahkan secara vektor.',
   why:'Geser langsung τ′ = F/A dan geser akibat momen τ″ = M·(d/2)/I saling tegak lurus, sehingga resultannya akar jumlah kuadrat.',
   rows:[row('t1','τ′','Geser langsung','τ′ = F / A',function(v,r){return f(v.F)+' / '+f(r.A);},function(v,r){return v.F/r.A;},'MPa'),
         row('t2','τ″','Geser akibat momen','τ″ = M · (d/2) / I',function(v,r){return f(r.M)+' × ('+f(v.d)+'/2) / '+f(r.I);},function(v,r){return r.M*(v.d/2)/r.I;},'MPa'),
         row('tr','τ<sub>R</sub>','Tegangan resultan','τ<sub>R</sub> = √( τ′² + τ″² )',function(v,r){return '√( '+f(r.t1)+'² + '+f(r.t2)+'² )';},function(v,r){return Math.sqrt(r.t1*r.t1+r.t2*r.t2);},'MPa')]},
  {title:'Kaki las yang diperlukan',hl:['throat'],cap:'Bandingkan kaki las terpasang dengan yang diperlukan dan aturan minimum.',
   why:'Tegangan sebanding 1/h, sehingga kaki las minimum = h × τ<sub>R</sub>/τ<sub>izin</sub>. Selain itu ada kaki minimum berdasarkan tebal pelat.',
   rows:[row('hr','h<sub>perlu</sub>','Kaki las perlu','h<sub>perlu</sub> = h · τ<sub>R</sub> / τ<sub>izin</sub>',function(v,r){return f(v.h)+' × '+f(r.tr)+' / '+f(r.ta);},function(v,r){return v.h*r.tr/r.ta;},'mm'),
         row('hm','h<sub>min</sub>','Kaki minimum (AWS)','dari tebal pelat: ≤6→3, ≤12→5, ≤19→6, >19→8',function(v){return 'tebal pelat '+f(v.tp)+' mm';},function(v){return v.tp<=6?3:v.tp<=12?5:v.tp<=19?6:8;},'mm')]}
 ],
 checks:[
  chk('Tegangan las aman',function(v,r){return r.tr<=r.ta;},function(v,r){return 'τ<sub>R</sub> = '+f(r.tr)+' ≤ '+f(r.ta)+' MPa.';}),
  chk('Kaki las ≥ minimum AWS',function(v,r){return v.h>=r.hm;},function(v,r){return 'h = '+f(v.h)+' mm, minimum '+f(r.hm)+' mm.';})
 ],
 conclude:function(v,r,ok){return 'Tegangan resultan las <b>'+f(r.tr)+' MPa</b> dibanding izin <b>'+f(r.ta)+' MPa</b>. '+(ok?'Las memenuhi.':'Perbesar kaki las, panjang las, atau kurangi eksentrisitas.');},
 note:'Fatigue las dan tegangan logam induk (HAZ) belum dicek.',
 svg:function(v,r){
  var dpx=clamp(v.d*1.1,60,150), cy=130, ex=clamp(v.e*1.3,40,170), x0=100;
  return sv('<rect class="hatch" x="'+(x0-30)+'" y="40" width="30" height="230"/>'+
   '<rect class="fl" x="'+x0+'" y="'+(cy-6)+'" width="'+(ex+80)+'" height="12"/>'+
   G('panjang',AD(x0-6,cy-dpx/2,x0-6,cy+dpx/2).replace('x1="'+(x0-6)+'"','x1="'+(x0-44)+'"').replace('x2="'+(x0-6)+'"','x2="'+(x0-44)+'"')+T(x0-48,cy+4,'d','td','end'))+
   G('throat','<line class="load glow" x1="'+(x0+3)+'" y1="'+(cy-dpx/2)+'" x2="'+(x0+3)+'" y2="'+(cy+dpx/2)+'" stroke-width="5"/><line class="load glow" x1="'+(x0+9)+'" y1="'+(cy-dpx/2)+'" x2="'+(x0+9)+'" y2="'+(cy+dpx/2)+'" stroke-width="5"/>'+T(x0+14,cy-dpx/2-8,'dua las, kaki h = '+f(v.h)+' mm','tl'))+
   G('momen',AL(x0+ex,cy+60,x0+ex,cy+10)+T(x0+ex+8,cy+50,'F','tl')+AD(x0,cy+72,x0+ex,cy+72)+T(x0+ex/2,cy+88,'e = '+f(v.e)+' mm','td','middle'))+
   G('geser',AL(x0+4,cy-dpx/2-26,x0+4,cy-dpx/2-4)+T(x0+14,cy-dpx/2-30,'geser langsung','tl'))
  );}
});

// =====================================================================
// 13. BALOK
// =====================================================================
var LOADS=['Tumpuan sederhana · beban titik di tengah (P)','Tumpuan sederhana · beban terbagi rata (w)','Kantilever · beban titik di ujung (P)','Kantilever · beban terbagi rata (w)'];
var SECT=['Persegi panjang (b × h)','Lingkaran (d)','Pipa (D<sub>o</sub>, D<sub>i</sub>)'];
MODULES.push({
 id:'balok', cat:'Dasar perhitungan', title:'Balok (lentur, geser, defleksi)',
 summary:'Menghitung momen, tegangan lentur, geser, dan defleksi maksimum pada empat kasus beban dasar.',
 concept:'<p>Balok menahan beban tegak lurus sumbunya dan <b>melengkung</b>. Serat atas dan bawah mengalami tegangan terbesar (satu tekan, satu tarik), sedangkan serat tengah (sumbu netral) bebas tegangan lentur. Kekuatan balok bergantung pada <b>momen inersia I</b>, dan kekakuannya (menahan defleksi) bergantung pada <b>E·I</b>.</p>',
 inputs:[
  {id:'ld',label:'Kasus beban',unit:'',value:0,options:LOADS.map(function(x,i){return {label:x,value:i};})},
  {id:'L',label:'Panjang bentang L',unit:'mm',value:1000,min:1},
  {id:'W',label:'Beban W',unit:'N atau N/mm',value:5000,min:0,hint:'P dalam N (titik) atau w dalam N/mm (merata)'},
  {id:'sc',label:'Penampang',unit:'',value:0,options:SECT.map(function(x,i){return {label:x.replace(/<\/?sub>/g,''),value:i};})},
  {id:'b',label:'b (persegi)',unit:'mm',value:40,min:0},
  {id:'h',label:'h (persegi)',unit:'mm',value:60,min:0},
  {id:'dd',label:'d (lingkaran)',unit:'mm',value:0,min:0},
  {id:'Do',label:'D<sub>o</sub> (pipa)',unit:'mm',value:0,min:0},
  {id:'Di',label:'D<sub>i</sub> (pipa)',unit:'mm',value:0,min:0},
  {id:'E',label:'Modulus elastis E',unit:'MPa',value:207000,min:1,hint:'Baja 207 000 · aluminium 69 000'},
  {id:'Sy',label:'Tegangan luluh S<sub>y</sub>',unit:'MPa',value:250,min:1},
  {id:'SF',label:'Faktor keamanan',unit:'–',value:2,min:1}
 ],
 steps:[
  {title:'Properti penampang',hl:['penampang'],cap:'Penampang menentukan kekuatan dan kekakuan.',
   why:'I (momen inersia) mengukur kekakuan lentur; c adalah jarak serat terluar; Z = I/c adalah modulus penampang yang menentukan kekuatan.',
   rows:[row('I','I','Momen inersia','persegi: bh³/12 · lingkaran: πd⁴/64 · pipa: π(D<sub>o</sub>⁴−D<sub>i</sub>⁴)/64',function(v){return v.sc==0?f(v.b)+' × '+f(v.h)+'³ / 12':v.sc==1?'π × '+f(v.dd)+'⁴ / 64':'π × ('+f(v.Do)+'⁴ − '+f(v.Di)+'⁴) / 64';},function(v){return v.sc==0?v.b*Math.pow(v.h,3)/12:v.sc==1?PI*Math.pow(v.dd,4)/64:PI*(Math.pow(v.Do,4)-Math.pow(v.Di,4))/64;},'mm⁴'),
         row('c','c','Jarak serat terluar','persegi: h/2 · lingkaran: d/2 · pipa: D<sub>o</sub>/2',function(v){return v.sc==0?f(v.h)+'/2':v.sc==1?f(v.dd)+'/2':f(v.Do)+'/2';},function(v){return v.sc==0?v.h/2:v.sc==1?v.dd/2:v.Do/2;},'mm'),
         row('Z','Z','Modulus penampang','Z = I / c',function(v,r){return f(r.I)+' / '+f(r.c);},function(v,r){return r.I/r.c;},'mm³')]},
  {title:'Momen & gaya geser maksimum',hl:['momen'],cap:'Diagram momen menunjukkan di mana balok paling terlentur.',
   why:'Rumus tergantung kasus beban. Momen maksimum menentukan tegangan lentur.',
   rows:[row('Mx','M<sub>maks</sub>','Momen maksimum','kasus 1: WL/4 · 2: wL²/8 · 3: WL · 4: wL²/2',function(v){var W=f(v.W),L=f(v.L);return [W+' × '+L+' / 4',W+' × '+L+'² / 8',W+' × '+L,W+' × '+L+'² / 2'][v.ld];},function(v){return [v.W*v.L/4,v.W*v.L*v.L/8,v.W*v.L,v.W*v.L*v.L/2][v.ld];},'N·mm'),
         row('V','V<sub>maks</sub>','Gaya geser maksimum','kasus 1: W/2 · 2: wL/2 · 3: W · 4: wL',function(v){var W=f(v.W),L=f(v.L);return [W+' / 2',W+' × '+L+' / 2',W,W+' × '+L][v.ld];},function(v){return [v.W/2,v.W*v.L/2,v.W,v.W*v.L][v.ld];},'N')]},
  {title:'Tegangan lentur & faktor keamanan',hl:['tegangan','penampang'],cap:'Tegangan lentur terbesar ada di serat terluar.',
   why:'σ = M / Z. Bandingkan dengan tegangan luluh.',
   rows:[row('s','σ','Tegangan lentur','σ = M<sub>maks</sub> / Z',function(v,r){return f(r.Mx)+' / '+f(r.Z);},function(v,r){return r.Mx/r.Z;},'MPa'),
         row('SFa','SF','Faktor keamanan','SF = S<sub>y</sub> / σ',function(v,r){return f(v.Sy)+' / '+f(r.s);},function(v,r){return v.Sy/r.s;},'–')]},
  {title:'Defleksi maksimum',hl:['defleksi'],cap:'Defleksi terbesar di tengah (tumpuan) atau di ujung (kantilever).',
   why:'Defleksi dibatasi agar balok tidak terlalu lentur (umumnya L/360).',
   rows:[row('dl','δ','Defleksi maksimum','kasus 1: WL³/48EI · 2: 5wL⁴/384EI · 3: WL³/3EI · 4: wL⁴/8EI',function(v,r){var W=f(v.W),L=f(v.L),EI='('+f(v.E)+' × '+f(r.I)+')';return [W+' × '+L+'³ / (48 × '+EI+')','5 × '+W+' × '+L+'⁴ / (384 × '+EI+')',W+' × '+L+'³ / (3 × '+EI+')',W+' × '+L+'⁴ / (8 × '+EI+')'][v.ld];},function(v,r){var q=v.W,L=v.L,EI=v.E*r.I;return [q*Math.pow(L,3)/(48*EI),5*q*Math.pow(L,4)/(384*EI),q*Math.pow(L,3)/(3*EI),q*Math.pow(L,4)/(8*EI)][v.ld];},'mm'),
         row('dlim','δ<sub>izin</sub>','Defleksi izin','δ<sub>izin</sub> = L / 360',function(v){return f(v.L)+' / 360';},function(v){return v.L/360;},'mm')]}
 ],
 checks:[
  chk('Kekuatan lentur',function(v,r){return r.SFa>=v.SF;},function(v,r){return 'SF = '+f(r.SFa)+' (target '+f(v.SF)+').';}),
  chk('Defleksi ≤ L/360',function(v,r){return r.dl<=r.dlim;},function(v,r){return 'δ = '+f(r.dl)+' mm ≤ '+f(r.dlim)+' mm.';})
 ],
 conclude:function(v,r,ok){return 'Momen maksimum <b>'+f(r.Mx/1000)+' N·m</b>, tegangan <b>'+f(r.s)+' MPa</b>, defleksi <b>'+f(r.dl)+' mm</b>. '+(ok?'Balok memenuhi.':'Perbesar penampang atau pendekkan bentang.');},
 note:'Berat sendiri, tekuk lateral, dan geser lokal diabaikan.',
 svg:function(v,r){
  var x0=70,x1=350,y=130, cant=v.ld>=2, udl=(v.ld%2===1);
  var s='';
  if(cant){ s+='<rect class="hatch" x="'+(x0-22)+'" y="'+(y-40)+'" width="22" height="90"/><rect class="fl" x="'+x0+'" y="'+(y-6)+'" width="'+(x1-x0)+'" height="12"/>'; }
  else { s+='<rect class="fl" x="'+x0+'" y="'+(y-6)+'" width="'+(x1-x0)+'" height="12"/><path class="fl" d="M'+x0+' '+(y+6)+' l-12 22 h24z"/><path class="fl" d="M'+x1+' '+(y+6)+' l-12 22 h24z"/>'; }
  var load='', q=Math.min(1,Math.max(0.3,0));
  if(udl){ for(var xx=x0+10;xx<=x1-6;xx+=24) load+=AL(xx,y-52,xx,y-10); load+='<line class="load" x1="'+(x0+10)+'" y1="'+(y-52)+'" x2="'+(x1-6)+'" y2="'+(y-52)+'"/>'+T((x0+x1)/2,y-60,'w','tl','middle'); }
  else { var xp=cant?x1:(x0+x1)/2; load=AL(xp,y-60,xp,y-8)+T(xp+8,y-44,'P','tl'); }
  var dx=(x1-x0), curve;
  if(cant){ curve='M'+x0+' '+y+' Q'+(x0+dx*0.6)+' '+y+' '+x1+' '+(y+38); }
  else { curve='M'+x0+' '+y+' Q'+(x0+dx/2)+' '+(y+56)+' '+x1+' '+y; }
  var mom;
  if(cant){ mom='<polygon class="load glow" points="'+x0+',232 '+x0+',186 '+x1+',232" fill="var(--fill)"/>'; }
  else if(udl){ mom='<path class="load glow" d="M'+x0+' 232 Q'+((x0+x1)/2)+' 160 '+x1+' 232 Z" fill="var(--fill)"/>'; }
  else { mom='<polygon class="load glow" points="'+x0+',232 '+((x0+x1)/2)+',186 '+x1+',232" fill="var(--fill)"/>'; }
  return sv(s+G('beban',load)+
    G('defleksi','<path class="dim glow" d="'+curve+'" stroke-dasharray="5 3"/>'+T((x0+x1)/2,cant?y+66:y+48,'δ = '+f(r.dl)+' mm','td','middle'))+
    G('momen',mom+T((x0+x1)/2,252,'diagram momen · M = '+f(r.Mx/1000)+' N·m','tl','middle'))+
    G('penampang tegangan','<rect class="hatch glow" x="372" y="40" width="26" height="'+clamp(v.sc==0?v.h*.8:40,26,60)+'"/>'+T(385,30,'σ','tl','middle'))+
    G('tegangan','<line class="load glow" x1="372" y1="40" x2="400" y2="40" stroke-width="4"/>'+T(414,118,'σ = '+f(r.s)+' MPa','tl','end'))
  );}
});

// =====================================================================
// 14. RODA GIGI MIRING
// =====================================================================
MODULES.push({
 id:'gigi-miring', cat:'Transmisi daya', title:'Roda gigi miring (helical)',
 summary:'Menghitung geometri, gaya tangensial/aksial/radial, dan tegangan lentur pada roda gigi miring.',
 concept:'<p>Gigi roda gigi miring <b>tidak lurus sejajar sumbu</b> melainkan membentuk sudut helix <b>β</b>. Akibatnya beberapa gigi saling bersentuhan sekaligus sehingga lebih halus dan senyap, tetapi timbul <b>gaya aksial</b> yang harus ditahan bantalan. Perhitungan memakai <b>modul normal</b> (diukur tegak lurus gigi) dan <b>gigi ekuivalen</b> (z / cos³β).</p>',
 inputs:[
  {id:'P',label:'Daya P',unit:'kW',value:7.5,min:0},
  {id:'n1',label:'Putaran pinion',unit:'rpm',value:1450,min:1},
  {id:'z1',label:'Gigi pinion z₁',unit:'–',value:20,min:8},
  {id:'z2',label:'Gigi roda besar z₂',unit:'–',value:60,min:8},
  {id:'mn',label:'Modul normal m<sub>n</sub>',unit:'mm',value:5,min:.5},
  {id:'be',label:'Sudut helix β',unit:'°',value:15,min:0,hint:'Umum 8–20°'},
  {id:'an',label:'Sudut tekan normal',unit:'°',value:20,min:10},
  {id:'b',label:'Lebar gigi b',unit:'mm',value:65,min:1},
  {id:'sa',label:'Tegangan lentur izin',unit:'MPa',value:200,min:1},
  {id:'Ka',label:'Faktor aplikasi K<sub>a</sub>',unit:'–',value:1.25,min:1}
 ],
 steps:[
  {title:'Geometri roda gigi miring',hl:['geometri'],cap:'Sudut helix membuat modul transversal lebih besar dari modul normal.',
   why:'Modul normal diukur tegak lurus gigi; modul pada bidang putar (transversal) lebih besar: m<sub>t</sub> = m<sub>n</sub>/cos β.',
   rows:[row('mt','m<sub>t</sub>','Modul transversal','m<sub>t</sub> = m<sub>n</sub> / cos β',function(v){return f(v.mn)+' / cos '+f(v.be)+'°';},function(v){return v.mn/Math.cos(rad(v.be));},'mm'),
         row('d1','d₁','Diameter pinion','d₁ = m<sub>t</sub> · z₁',function(v,r){return f(r.mt)+' × '+f(v.z1);},function(v,r){return r.mt*v.z1;},'mm'),
         row('d2','d₂','Diameter roda besar','d₂ = m<sub>t</sub> · z₂',function(v,r){return f(r.mt)+' × '+f(v.z2);},function(v,r){return r.mt*v.z2;},'mm'),
         row('a','a','Jarak sumbu','a = (d₁ + d₂)/2',function(v,r){return '('+f(r.d1)+' + '+f(r.d2)+')/2';},function(v,r){return (r.d1+r.d2)/2;},'mm')]},
  {title:'Rasio kontak aksial',hl:['helix'],cap:'Gigi miring bersentuhan bertahap sepanjang lebar gigi.',
   why:'Jika lebar gigi cukup, ujung gigi yang satu mulai bersentuhan sebelum gigi sebelumnya lepas. Rasio kontak aksial ε<sub>β</sub> ≥ 1 menjamin kelancaran.',
   rows:[row('eb','ε<sub>β</sub>','Rasio kontak aksial','ε<sub>β</sub> = b · sin β / (π · m<sub>n</sub>)',function(v){return f(v.b)+' × sin '+f(v.be)+'° / (π × '+f(v.mn)+')';},function(v){return v.b*Math.sin(rad(v.be))/(PI*v.mn);},'–')]},
  {title:'Gaya tangensial, aksial, radial',hl:['gaya'],cap:'Gaya normal terurai menjadi tiga komponen.',
   why:'Gaya tangensial membawa daya. Karena gigi miring, muncul gaya aksial F<sub>a</sub> = F<sub>t</sub>·tan β dan gaya radial F<sub>r</sub> = F<sub>t</sub>·tan α<sub>n</sub> / cos β.',
   rows:[row('v','v','Kecepatan keliling','v = π·d₁·n₁/60000',function(v,r){return 'π × '+f(r.d1)+' × '+f(v.n1)+' / 60000';},function(v,r){return PI*r.d1*v.n1/60000;},'m/s'),
         row('Ft','F<sub>t</sub>','Gaya tangensial','F<sub>t</sub> = 1000·P / v',function(v,r){return '1000 × '+f(v.P)+' / '+f(r.v);},function(v,r){return 1000*v.P/r.v;},'N'),
         row('Fa','F<sub>a</sub>','Gaya aksial','F<sub>a</sub> = F<sub>t</sub>·tan β',function(v,r){return f(r.Ft)+' × tan '+f(v.be)+'°';},function(v,r){return r.Ft*Math.tan(rad(v.be));},'N'),
         row('Fr','F<sub>r</sub>','Gaya radial','F<sub>r</sub> = F<sub>t</sub>·tan α<sub>n</sub> / cos β',function(v,r){return f(r.Ft)+' × tan '+f(v.an)+'° / cos '+f(v.be)+'°';},function(v,r){return r.Ft*Math.tan(rad(v.an))/Math.cos(rad(v.be));},'N')]},
  {title:'Gigi ekuivalen & faktor bentuk',hl:['gigi'],cap:'Penampang normal gigi miring mirip gigi lurus dengan jumlah gigi lebih banyak.',
   why:'Dalam bidang normal, gigi miring berperilaku seperti gigi lurus dengan jumlah gigi ekuivalen z<sub>v</sub> = z / cos³β, sehingga faktor bentuk Y dihitung dari z<sub>v</sub>.',
   rows:[row('Kv','K<sub>v</sub>','Faktor kecepatan','K<sub>v</sub> = 3,05 / (3,05 + v)',function(v,r){return '3,05 / (3,05 + '+f(r.v)+')';},function(v,r){return 3.05/(3.05+r.v);},'–'),
         row('zv1','z<sub>v1</sub>','Gigi ekuivalen pinion','z<sub>v</sub> = z₁ / cos³β',function(v){return f(v.z1)+' / cos³ '+f(v.be)+'°';},function(v){return v.z1/Math.pow(Math.cos(rad(v.be)),3);},'–'),
         row('Y1','Y₁','Faktor bentuk pinion','Y = 0,154 − 0,912 / z<sub>v</sub>',function(v,r){return '0,154 − 0,912 / '+f(r.zv1);},function(v,r){return 0.154-0.912/r.zv1;},'–'),
         row('zv2','z<sub>v2</sub>','Gigi ekuivalen roda besar','z<sub>v</sub> = z₂ / cos³β',function(v){return f(v.z2)+' / cos³ '+f(v.be)+'°';},function(v){return v.z2/Math.pow(Math.cos(rad(v.be)),3);},'–'),
         row('Y2','Y₂','Faktor bentuk roda besar','Y = 0,154 − 0,912 / z<sub>v</sub>',function(v,r){return '0,154 − 0,912 / '+f(r.zv2);},function(v,r){return 0.154-0.912/r.zv2;},'–')]},
  {title:'Tegangan lentur & faktor keamanan',hl:['gigi'],cap:'Tegangan terbesar di pangkal gigi.',
   why:'σ = K<sub>a</sub>·F<sub>t</sub> / (cos β · K<sub>v</sub> · b · m<sub>n</sub> · Y). Pembagi cos β membuat hasil konservatif (tanpa memanfaatkan rasio kontak).',
   rows:[row('s1','σ₁','Tegangan pinion','σ₁ = K<sub>a</sub>F<sub>t</sub> / (cos β · K<sub>v</sub> · b · m<sub>n</sub> · Y₁)',function(v,r){return f(v.Ka)+' × '+f(r.Ft)+' / (cos '+f(v.be)+'° × '+f(r.Kv)+' × '+f(v.b)+' × '+f(v.mn)+' × '+f(r.Y1)+')';},function(v,r){return v.Ka*r.Ft/(Math.cos(rad(v.be))*r.Kv*v.b*v.mn*r.Y1);},'MPa'),
         row('s2','σ₂','Tegangan roda besar','σ₂ = K<sub>a</sub>F<sub>t</sub> / (cos β · K<sub>v</sub> · b · m<sub>n</sub> · Y₂)',function(v,r){return f(v.Ka)+' × '+f(r.Ft)+' / (cos '+f(v.be)+'° × '+f(r.Kv)+' × '+f(v.b)+' × '+f(v.mn)+' × '+f(r.Y2)+')';},function(v,r){return v.Ka*r.Ft/(Math.cos(rad(v.be))*r.Kv*v.b*v.mn*r.Y2);},'MPa'),
         row('SF1','SF₁','Faktor keamanan pinion','σ<sub>izin</sub> / σ₁',function(v,r){return f(v.sa)+' / '+f(r.s1);},function(v,r){return v.sa/r.s1;},'–'),
         row('SF2','SF₂','Faktor keamanan roda besar','σ<sub>izin</sub> / σ₂',function(v,r){return f(v.sa)+' / '+f(r.s2);},function(v,r){return v.sa/r.s2;},'–')]}
 ],
 checks:[
  chk('Pinion aman (SF ≥ 1)',function(v,r){return r.SF1>=1;},function(v,r){return 'SF pinion = '+f(r.SF1)+'.';}),
  chk('Roda besar aman (SF ≥ 1)',function(v,r){return r.SF2>=1;},function(v,r){return 'SF roda besar = '+f(r.SF2)+'.';}),
  chk('Rasio kontak aksial ≥ 1',function(v,r){return r.eb>=1;},function(v,r){return 'ε<sub>β</sub> = '+f(r.eb)+'.';})
 ],
 conclude:function(v,r,ok){return 'Gaya aksial <b>'+f(r.Fa)+' N</b> harus ditahan bantalan. SF terkecil <b>'+f(Math.min(r.SF1,r.SF2))+'</b>, ε<sub>β</sub> = '+f(r.eb)+'. '+(ok?'Memenuhi.':'Perbesar lebar/modul atau β.');},
 note:'Pitting (tegangan kontak) belum dicek. Pasangan harus berlawanan arah helix.',
 svg:function(v,r){
  var be=rad(v.be), x0=70, y0=70, w=190, hgt=120, s='';
  for(var k=0;k<=10;k++){var x=x0+k*w/10; s+='<line class="ln" x1="'+x+'" y1="'+(y0+hgt)+'" x2="'+(x+hgt*Math.tan(be))+'" y2="'+y0+'"/>';}
  var cxm=x0+w/2+hgt*Math.tan(be)/2;
  return sv('<rect class="fl" x="'+x0+'" y="'+y0+'" width="'+(w+hgt*Math.tan(be))+'" height="'+hgt+'" fill-opacity=".35"/>'+s+
   G('helix','<line class="dim glow" x1="'+(x0+w)+'" y1="'+(y0+hgt)+'" x2="'+(x0+w+hgt*Math.tan(be))+'" y2="'+y0+'" stroke-width="3"/><line class="dim" x1="'+(x0+w)+'" y1="'+(y0+hgt)+'" x2="'+(x0+w)+'" y2="'+y0+'" stroke-dasharray="4 3"/>'+T(x0+w+8,y0+hgt-22,'β = '+f(v.be)+'°','td'))+
   G('geometri',AD(x0,y0+hgt+20,x0+w,y0+hgt+20)+T(x0+w/2,y0+hgt+36,'b = '+f(v.b)+' mm','td','middle'))+
   G('gaya',AL(cxm-30,y0+hgt/2,cxm-30,y0+hgt/2+36)+T(cxm-24,y0+hgt/2+34,'F<sub>t</sub> = '+f(r.Ft)+' N','tl')+AL(cxm-30,y0+hgt/2,cxm+20,y0+hgt/2)+T(cxm-30,y0+hgt/2-8,'F<sub>a</sub> = '+f(r.Fa)+' N','tl'))+
   G('gigi','<polygon class="fl glow" points="320,262 330,222 346,222 356,262"/>'+AL(300,220,338,220)+T(300,212,'F<sub>t</sub>','tl')+'<line class="load glow" x1="320" y1="262" x2="356" y2="262" stroke-width="5"/>'+T(338,282,'penampang kritis','td','middle'))
  );}
});
})();
