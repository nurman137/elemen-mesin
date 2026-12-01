/* Materi lanjutan (urutan sesuai sheet Excel). Memakai helper dari modules.js via window.MH */
(function(){
var H=window.MH, sv=H.sv,T=H.T,AL=H.AL,AD=H.AD,G=H.G,clamp=H.clamp,row=H.row,chk=H.chk,f=H.f,PI=H.PI;
var MODULES=window.MODULES;
window.MH2={};
function rad(x){return x*PI/180;}
var APPS=[{label:'Smooth load (fc 1,0)',value:1.0},{label:'Moderate load (fc 1,2)',value:1.2},{label:'Moderate shock (fc 1,4)',value:1.4},{label:'Shock heavy (fc 1,7)',value:1.7}];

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
   G('angle','<path class="load glow" d="M'+(g.cx1-rr*g.s)+' '+(g.cy-rr*g.c)+' A'+rr+' '+rr+' 0 0 0 '+(g.cx1-rr*g.s)+' '+(g.cy+rr*g.c)+'"/>'+T(g.cx1-g.R1-6,g.cy+4,'θ','tl','end'))+
   (noDims?'':G('diam',AD(g.cx1-g.R1,g.cy+g.R2+34,g.cx1+g.R1,g.cy+g.R2+34)+T(g.cx1,g.cy+g.R2+50,'D<sub>1</sub>','td','middle')+AD(g.cx2-g.R2,g.cy+g.R2+34,g.cx2+g.R2,g.cy+g.R2+34)+T(g.cx2,g.cy+g.R2+50,'D<sub>2</sub>','td','middle')))+
   G('distance',AD(g.cx1,g.cy+g.R2+16,g.cx2,g.cy+g.R2+16)+T((g.cx1+g.cx2)/2,g.cy+g.R2+12,'C','td','middle'))+
   G('speed','<path class="load glow" d="M'+(g.cx1-12)+' '+(g.cy-12)+' A17 17 0 1 1 '+(g.cx1+12)+' '+(g.cy-12)+'" marker-end="url(#al)"/>'+T(g.cx1,g.cy+26,'n<sub>1</sub>','tl','middle'))+
   (withForces?G('force',AL(mx-18,my-12,mx+22,my-12-(g.ph?(g.p2t[1]-g.p1t[1])*0.2:0))+T(mx+4,my-24,'T<sub>1</sub>','tl','middle')+AL(bx+22,by+12,bx-18,by+12)+T(bx,by+30,'T<sub>2</sub>','tl','middle')):'');
}

// =====================================================================
// 7. SABUK (geometri & tarikan)
// =====================================================================
MODULES.push({
 id:'flat-belt', cat:'Power transmission', title:'Flat belt (geometry & tension)',
 summary:'Menghitung speed, contact angle, belt length, dan tension T₁/T₂ pada transmission belt.',
 concept:'<p>Belt meneruskan power <b>lewat friction</b> pada pulley. Side belt yang menarik (<b>T₁</b>, side tight) lebih kencang daripada side yang mengendur (<b>T₂</b>). Selisih keduanya <b>(T₁ − T₂)</b> adalah effective force yang membawa power, dan perbandingannya dibatasi oleh friction dan contact angle: <b>T₁/T₂ = e<sup>μθ</sup></b>.</p>',
 inputs:[
  {id:'P',label:'Power P',unit:'kW',value:5.5,min:0},
  {id:'n1',label:'Small pulley speed n₁',unit:'rpm',value:1450,min:1},
  {id:'D1',label:'Small pulley diameter D₁',unit:'mm',value:100,min:1},
  {id:'D2',label:'Pulley large diameter D₂',unit:'mm',value:250,min:1},
  {id:'C',label:'Center distance C',unit:'mm',value:450,min:1,hint:'Minimal sekitar D₂ + D₁/2'},
  {id:'mu',label:'Friction coefficient μ',unit:'–',value:0.3,min:.05,hint:'Belt rubber datar ≈ 0,3'}
 ],
 steps:[
  {title:'Ratio dan large pulley speed',hl:['diam','speed'],cap:'Pulley yang lebih large berputar lebih lambat.',
   why:'Ratio speed ditentukan ratio pulley diameter.',
   rows:[row('i','i','Ratio','i = D₂ / D₁',function(v){return f(v.D2)+' / '+f(v.D1);},function(v){return v.D2/v.D1;},'–'),
         row('n2','n₂','Large pulley speed','n₂ = n₁ / i',function(v,r){return f(v.n1)+' / '+f(r.i);},function(v,r){return v.n1/r.i;},'rpm')]},
  {title:'Belt speed',hl:['speed','diam'],cap:'Belt speed sama dengan peripheral speed pulley.',
   why:'Belt speed adalah small peripheral speed pulley. Flat belt rubber biasanya dibatasi ≤ 30 m/s.',
   rows:[row('v','v','Belt speed','v = π · D₁ · n₁ / 60000',function(v){return 'π × '+f(v.D1)+' × '+f(v.n1)+' / 60000';},function(v){return PI*v.D1*v.n1/60000;},'m/s')]},
  {title:'Contact angle pada small pulley',hl:['angle','distance'],cap:'Contact angle <b>θ</b> adalah arc belt yang menempel pada small pulley.',
   why:'Makin large contact angle, makin banyak friction yang tersedia. Pada belt terbuka, small pulley punya contact angle lebih small dari 180°.',
   rows:[row('th','θ','Contact angle','θ = π − 2·asin( (D₂ − D₁) / (2C) )',function(v){return 'π − 2·asin( ('+f(v.D2)+' − '+f(v.D1)+') / (2 × '+f(v.C)+') )';},function(v){return PI-2*Math.asin((v.D2-v.D1)/(2*v.C));},'rad'),
         row('thd','θ','dalam degrees','θ° = θ × 180 / π',function(v,r){return f(r.th)+' × 180 / π';},function(v,r){return r.th*180/PI;},'°')]},
  {title:'Belt length',hl:['distance','diam'],cap:'Belt length meliputi dua arc dan dua line straight.',
   why:'Belt length terbuka: dua kali center distance + half peripheral combined + correction selisih diameter.',
   rows:[row('Ls','L','Belt length','L = 2C + π/2·(D₁ + D₂) + (D₂ − D₁)² / (4C)',function(v){return '2×'+f(v.C)+' + π/2×('+f(v.D1)+'+'+f(v.D2)+') + ('+f(v.D2)+'−'+f(v.D1)+')² / (4×'+f(v.C)+')';},function(v){return 2*v.C+PI/2*(v.D1+v.D2)+Math.pow(v.D2-v.D1,2)/(4*v.C);},'mm')]},
  {title:'Effective force',hl:['force'],cap:'Selisih <b>T₁ − T₂</b> inilah yang meneruskan power.',
   why:'Power = effective force × speed, sehingga effective force = power / belt speed.',
   rows:[row('Fe','F<sub>e</sub>','Effective force','F<sub>e</sub> = 1000 · P / v',function(v,r){return '1000 × '+f(v.P)+' / '+f(r.v);},function(v,r){return 1000*v.P/r.v;},'N')]},
  {title:'Tension side tight dan slack',hl:['force','angle'],cap:'T₁ pada side tight, T₂ pada side slack.',
   why:'Tension ratio dibatasi friction (equation Euler–Eytelwein). Dengan F<sub>e</sub> = T₁ − T₂ kita selesaikan keduanya.',
   rows:[row('r','T₁/T₂','Tension ratio','T₁/T₂ = e<sup>μθ</sup>',function(v,r){return 'e<sup>'+f(v.mu)+' × '+f(r.th)+'</sup>';},function(v,r){return Math.exp(v.mu*r.th);},'–'),
         row('T2','T₂','Tension side slack','T₂ = F<sub>e</sub> / (T₁/T₂ − 1)',function(v,r){return f(r.Fe)+' / ('+f(r.r)+' − 1)';},function(v,r){return r.Fe/(r.r-1);},'N'),
         row('T1','T₁','Tension side tight','T₁ = T₂ · (T₁/T₂)',function(v,r){return f(r.T2)+' × '+f(r.r);},function(v,r){return r.T2*r.r;},'N')]}
 ],
 checks:[
  chk('Speed ≤ 30 m/s',function(v,r){return r.v<=30;},function(v,r){return 'v = '+f(r.v)+' m/s.';}),
  chk('Contact angle ≥ 120°',function(v,r){return r.thd>=120;},function(v,r){return 'θ = '+f(r.thd)+'°.';})
 ],
 conclude:function(v,r,ok){return 'Belt length <b>'+f(r.Ls)+' mm</b>, tension T₁ = <b>'+f(r.T1)+' N</b> dan T₂ = <b>'+f(r.T2)+' N</b>. '+(ok?'Parameter memenuhi.':'Perbesar center distance/pulley atau kurangi speed.');},
 note:'Pemilihan cross-section dan number of belts-V dibahas di materi berikutnya.',
 svg:function(v,r){var g=beltGeom(v.D1,v.D2,v.C); return sv(beltDrive(g,v,r,true));}
});

// =====================================================================
// 8. SABUK-V
// =====================================================================
var VSEC=[['Z',0.06,80,50,0],['A',0.12,170,65,1.5],['B',0.19,320,115,5],['C',0.37,650,175,20],['D',0.66,1300,300,60],['E',0.96,1800,450,150]];
var VLEN=[630,710,800,900,1000,1120,1250,1400,1600,1800,2000,2240,2500,2800,3150,3550,4000,4500,5000,5600];
MODULES.push({
 id:'v-belt', cat:'Power transmission', title:'V-belt',
 summary:'Memilih cross-section, menghitung power per belt, number of belts, dan standard length V-belt.',
 concept:'<p>V-belt duduk di dalam groove pulley sehingga gesekannya <b>terpusat oleh shape wedge</b>: effective friction menjadi μ / sin(β/2), jauh lebih large dari flat belt. Satu belt hanya mampu membawa power terbatas, jadi bila large power dipakai <b>beberapa belt parallel</b>.</p>',
 inputs:[
  {id:'P',label:'Power P',unit:'kW',value:5.5,min:0},
  {id:'n1',label:'Small pulley speed',unit:'rpm',value:1450,min:1},
  {id:'fc',label:'Type load',unit:'',value:1.2,options:APPS},
  {id:'sec',label:'Cross-section belt',unit:'',value:2,options:VSEC.map(function(x,i){return {label:x[0],value:i};})},
  {id:'D1',label:'Small pulley diameter D₁',unit:'mm',value:140,min:1},
  {id:'D2',label:'Pulley large diameter D₂',unit:'mm',value:350,min:1},
  {id:'C',label:'Center distance estimate C',unit:'mm',value:600,min:1},
  {id:'mu',label:'Friction μ',unit:'–',value:0.3,min:.05},
  {id:'beta',label:'Groove angle β',unit:'°',value:40,min:20}
 ],
 steps:[
  {title:'Design power',hl:['speed'],cap:'Service factor menaikkan power untuk menutup load shock.',
   why:'Power dikalikan service factor agar belt tidak dipilih terlalu small untuk load yang kasar.',
   rows:[row('Pd','P<sub>d</sub>','Design power','P<sub>d</sub> = f<sub>c</sub> · P',function(v){return f(v.fc)+' × '+f(v.P);},function(v){return v.fc*v.P;},'kW')]},
  {title:'Speed dan contact angle',hl:['distance','angle'],cap:'Small contact angle pulley menentukan friction yang tersedia.',
   why:'Belt speed memengaruhi centrifugal force, sedangkan contact angle memengaruhi tension ratio.',
   rows:[row('v','v','Belt speed','v = π · D₁ · n₁ / 60000',function(v){return 'π × '+f(v.D1)+' × '+f(v.n1)+' / 60000';},function(v){return PI*v.D1*v.n1/60000;},'m/s'),
         row('th','θ','Contact angle','θ = π − 2·asin( (D₂ − D₁) / (2C) )',function(v){return 'π − 2·asin( ('+f(v.D2)+' − '+f(v.D1)+') / (2 × '+f(v.C)+') )';},function(v){return PI-2*Math.asin((v.D2-v.D1)/(2*v.C));},'rad')]},
  {title:'Effective friction pada groove-V & tension ratio',hl:['groove','angle'],cap:'Groove-V memperbesar effective friction dengan efek wedge.',
   why:'Belt menekan kedua wall groove, sehingga effective friction lebih large: μ<sub>e</sub> = μ / sin(β/2).',
   rows:[row('mue','μ<sub>e</sub>','Effective friction','μ<sub>e</sub> = μ / sin(β/2)',function(v){return f(v.mu)+' / sin('+f(v.beta)+'°/2)';},function(v){return v.mu/Math.sin(rad(v.beta/2));},'–'),
         row('r','T₁/T₂','Tension ratio','T₁/T₂ = e<sup>μ<sub>e</sub>θ</sup>',function(v,r){return 'e<sup>'+f(r.mue)+' × '+f(r.th)+'</sup>';},function(v,r){return Math.exp(r.mue*r.th);},'–')]},
  {title:'Power per belt',hl:['force'],cap:'Maximum tension dibatasi material belt, dikurangi centrifugal force.',
   why:'Tension centrifugal T<sub>c</sub> = m·v² mengurangi tension berguna. Power satu belt = (T₁−T<sub>c</sub>)(1−1/(T₁/T₂))·v.',
   tip:'Table cross-section (mass, maximum tension) pada web ini adalah estimate; gunakan catalog manufacturer untuk data resmi.',
   rows:[row('Tc','T<sub>c</sub>','Tension centrifugal','T<sub>c</sub> = m · v²',function(v,r){return f(VSEC[v.sec][1])+' × '+f(r.v)+'²';},function(v,r){return VSEC[v.sec][1]*r.v*r.v;},'N'),
         row('T1a','T₁−T<sub>c</sub>','Tension berguna','T<sub>max</sub> − T<sub>c</sub>',function(v,r){return f(VSEC[v.sec][2])+' − '+f(r.Tc);},function(v,r){return VSEC[v.sec][2]-r.Tc;},'N'),
         row('Pb','P<sub>b</sub>','Power per belt','P<sub>b</sub> = (T<sub>max</sub>−T<sub>c</sub>)(1 − 1/(T₁/T₂))·v / 1000',function(v,r){return f(r.T1a)+' × (1 − 1/'+f(r.r)+') × '+f(r.v)+' / 1000';},function(v,r){return Math.max(0,r.T1a*(1-1/r.r)*r.v/1000);},'kW')]},
  {title:'Number of belts',hl:['force'],cap:'Design power dibagi power per belt, dibulatkan ke atas.',
   why:'Number of belts = design power / power per belt, selalu dibulatkan ke atas.',
   rows:[row('Z','Z','Number of belts','Z = ⌈ P<sub>d</sub> / P<sub>b</sub> ⌉',function(v,r){return '⌈ '+f(r.Pd)+' / '+f(r.Pb)+' ⌉';},function(v,r){return Math.ceil(r.Pd/r.Pb);},'buah')]},
  {title:'Standard belt length & center distance',hl:['distance'],cap:'Length dipilih dari standard series, center distance dikoreksi.',
   why:'Calculated length dicocokkan ke standard length terdekat yang lebih length, lalu center distance dikoreksi sesuai length itu.',
   rows:[row('Lc','L<sub>calc</sub>','Calculated length','L = 2C + π/2·(D₁+D₂) + (D₂−D₁)²/(4C)',function(v){return '2×'+f(v.C)+' + π/2×('+f(v.D1)+'+'+f(v.D2)+') + ('+f(v.D2)+'−'+f(v.D1)+')²/(4×'+f(v.C)+')';},function(v){return 2*v.C+PI/2*(v.D1+v.D2)+Math.pow(v.D2-v.D1,2)/(4*v.C);},'mm'),
         row('Ls','L<sub>std</sub>','Standard length','terdekat ≥ L<sub>calc</sub>',function(v,r){return 'terdekat ≥ '+f(r.Lc);},function(v,r){for(var i=0;i<VLEN.length;i++) if(VLEN[i]>=r.Lc) return VLEN[i]; return VLEN[VLEN.length-1];},'mm'),
         row('Ca','C<sub>act</sub>','Center distance sebenarnya','C = [ b + √(b² − 8(D₂−D₁)²) ] / 8,  b = 2L − π(D₁+D₂)',function(v,r){var b=2*r.Ls-PI*(v.D1+v.D2);return 'b = '+f(b)+' → ['+f(b)+' + √('+f(b)+'² − 8×'+f(v.D2-v.D1)+'²)] / 8';},function(v,r){var b=2*r.Ls-PI*(v.D1+v.D2);return (b+Math.sqrt(b*b-8*Math.pow(v.D2-v.D1,2)))/8;},'mm')]}
 ],
 checks:[
  chk('Small pulley tidak terlalu small',function(v){return v.D1>=VSEC[v.sec][3];},function(v){return 'D₁ = '+f(v.D1)+' mm, minimum cross-section '+VSEC[v.sec][0]+' = '+f(VSEC[v.sec][3])+' mm.';}),
  chk('Speed ≤ 30 m/s',function(v,r){return r.v<=30;},function(v,r){return 'v = '+f(r.v)+' m/s.';}),
  chk('Contact angle ≥ 120°',function(v,r){return r.th*180/PI>=120;},function(v,r){return 'θ = '+f(r.th*180/PI)+'°.';})
 ],
 conclude:function(v,r,ok){return 'Dipakai <b>'+f(r.Z)+' belt '+VSEC[v.sec][0]+'</b> dengan standard length <b>'+f(r.Ls)+' mm</b>, center distance sebenarnya '+f(r.Ca)+' mm. '+(ok?'Check terpenuhi.':'Periksa butir yang gagal.');},
 note:'Model tension adalah estimate. Gunakan table power catalog manufacturer (Gates, Optibelt, dsb.) untuk design nyata.',
 svg:function(v,r){
  var g=beltGeom(v.D1,v.D2,v.C), b=rad(v.beta/2), cx=205, cy=262;
  return sv(beltDrive(g,v,r,false,true)+
   G('groove','<path class="fl" d="M'+(cx-38)+' '+(cy-30)+' L'+(cx-10)+' '+(cy+16)+' L'+(cx+10)+' '+(cy+16)+' L'+(cx+38)+' '+(cy-30)+'" />'+
     '<polygon class="hatch glow" points="'+(cx-24)+','+(cy-26)+' '+(cx-7)+','+(cy+4)+' '+(cx+7)+','+(cy+4)+' '+(cx+24)+','+(cy-26)+'"/>'+
     T(cx,cy+34,'groove β = '+f(v.beta)+'°','td','middle')));
 }
});

// =====================================================================
// 9. RANTAI ROL
// =====================================================================
var CH=[['ISO 06B',9.525,9.0],['ISO 08B',12.7,17.8],['ANSI 40',12.7,13.9],['ISO 10B',15.875,22.2],['ANSI 50',15.875,21.8],['ISO 12B',19.05,28.9],['ANSI 60',19.05,31.3],['ISO 16B',25.4,60],['ANSI 80',25.4,55.6],['ISO 20B',31.75,95],['ANSI 100',31.75,86.7],['ISO 24B',38.1,160],['ANSI 120',38.1,124.6]];
MODULES.push({
 id:'chain', cat:'Power transmission', title:'Roller chain',
 summary:'Memilih chain dari safety factor, serta menghitung number of links dan center distance.',
 concept:'<p>Roller chain meneruskan power <b>tanpa slip</b> karena links chain mengait sprocket teeth. Chain dipilih dari <b>minimum breaking load</b> terhadap tensile force yang bekerja (dikali service factor). Chain sebaiknya terdiri dari <b>number of links genap</b> agar tidak perlu links offset.</p>',
 inputs:[
  {id:'P',label:'Power P',unit:'kW',value:5.5,min:0},
  {id:'n1',label:'Small speed sprocket',unit:'rpm',value:500,min:1},
  {id:'z1',label:'Small sprocket teeth z₁',unit:'–',value:19,min:9,hint:'Disarankan ≥ 17'},
  {id:'z2',label:'Large sprocket teeth z₂',unit:'–',value:57,min:9},
  {id:'ch',label:'Chain',unit:'',value:5,options:CH.map(function(x,i){return {label:x[0]+' (p '+x[1]+' mm)',value:i};})},
  {id:'fc',label:'Type load',unit:'',value:1.2,options:APPS},
  {id:'Cp',label:'Center distance design',unit:'pitch',value:40,min:10,hint:'Ideal 30–50 pitch'},
  {id:'SFm',label:'Minimum safety factor',unit:'–',value:7,min:1}
 ],
 steps:[
  {title:'Ratio dan diameter sprocket',hl:['sprocket'],cap:'Pitch diameter sprocket bergantung pitch dan number of teeth.',
   why:'Links chain berada pada pitch circle. Karena chain terdiri dari ruas straight, pitch diameter: d = p / sin(180°/z).',
   rows:[row('p','p','Pitch chain','data catalog',function(v){return CH[v.ch][0]+' → '+f(CH[v.ch][1])+' mm';},function(v){return CH[v.ch][1];},'mm'),
         row('i','i','Ratio','i = z₂ / z₁',function(v){return f(v.z2)+' / '+f(v.z1);},function(v){return v.z2/v.z1;},'–'),
         row('d1','d₁','Small pitch diameter','d₁ = p / sin(180°/z₁)',function(v,r){return f(r.p)+' / sin(180°/'+f(v.z1)+')';},function(v,r){return r.p/Math.sin(PI/v.z1);},'mm'),
         row('d2','d₂','Pitch large diameter','d₂ = p / sin(180°/z₂)',function(v,r){return f(r.p)+' / sin(180°/'+f(v.z2)+')';},function(v,r){return r.p/Math.sin(PI/v.z2);},'mm')]},
  {title:'Speed dan tensile force chain',hl:['force'],cap:'Tensile force chain dari power dan speed.',
   why:'Chain speed = number of teeth × pitch × speed. Force = power / speed, lalu dikali service factor.',
   rows:[row('v','v','Chain speed','v = z₁ · p · n₁ / 60000',function(v,r){return f(v.z1)+' × '+f(r.p)+' × '+f(v.n1)+' / 60000';},function(v,r){return v.z1*r.p*v.n1/60000;},'m/s'),
         row('F','F','Tensile force','F = 1000 · P / v',function(v,r){return '1000 × '+f(v.P)+' / '+f(r.v);},function(v,r){return 1000*v.P/r.v;},'N'),
         row('Fd','F<sub>d</sub>','Design force','F<sub>d</sub> = f<sub>c</sub> · F',function(v,r){return f(v.fc)+' × '+f(r.F);},function(v,r){return v.fc*r.F;},'N')]},
  {title:'Safety factor chain',hl:['force'],cap:'Bandingkan breaking load dengan design force.',
   why:'Breaking load minimum chain dibagi design force. Dipakai SF 7–10 karena load shock, wear, dan fatigue.',
   rows:[row('Q','Q','Minimum breaking load','data catalog',function(v){return f(CH[v.ch][2])+' kN';},function(v){return CH[v.ch][2];},'kN'),
         row('SF','SF','Safety factor','SF = Q · 1000 / F<sub>d</sub>',function(v,r){return f(r.Q)+' × 1000 / '+f(r.Fd);},function(v,r){return r.Q*1000/r.Fd;},'–')]},
  {title:'Number of links chain',hl:['sprocket','distance'],cap:'Length chain dinyatakan dalam number of links (link).',
   why:'Number of links theoretical lalu dibulatkan ke number <b>genap</b>.',
   rows:[row('Lw','X','Number of links theoretical','X = 2C<sub>p</sub> + (z₁+z₂)/2 + ((z₂−z₁)/(2π))² / C<sub>p</sub>',function(v){return '2×'+f(v.Cp)+' + ('+f(v.z1)+'+'+f(v.z2)+')/2 + (('+f(v.z2)+'−'+f(v.z1)+')/(2π))² / '+f(v.Cp);},function(v){return 2*v.Cp+(v.z1+v.z2)/2+Math.pow((v.z2-v.z1)/(2*PI),2)/v.Cp;},'links'),
         row('Lr','X<sub>genap</sub>','Dibulatkan genap','X<sub>genap</sub> = 2 · ⌈ X / 2 ⌉',function(v,r){return '2 × ⌈ '+f(r.Lw)+' / 2 ⌉';},function(v,r){return 2*Math.ceil(r.Lw/2);},'links')]},
  {title:'Center distance sebenarnya',hl:['distance'],cap:'Center distance dikoreksi sesuai number of links genap.',
   why:'Setelah number of links dibulatkan, center distance dihitung ulang.',
   rows:[row('Cr','C','Center distance sebenarnya','C = p/4 · [ (X−(z₁+z₂)/2) + √( (X−(z₁+z₂)/2)² − 8((z₂−z₁)/(2π))² ) ]',function(v,r){var a=r.Lr-(v.z1+v.z2)/2;return f(r.p)+'/4 × ['+f(a)+' + √('+f(a)+'² − 8×'+f(Math.pow((v.z2-v.z1)/(2*PI),2))+')]';},function(v,r){var a=r.Lr-(v.z1+v.z2)/2;return r.p/4*(a+Math.sqrt(a*a-8*Math.pow((v.z2-v.z1)/(2*PI),2)));},'mm')]}
 ],
 checks:[
  chk('Safety factor memenuhi',function(v,r){return r.SF>=v.SFm;},function(v,r){return 'SF = '+f(r.SF)+' (minimum '+f(v.SFm)+').';}),
  chk('Speed ≤ 15 m/s',function(v,r){return r.v<=15;},function(v,r){return 'v = '+f(r.v)+' m/s.';}),
  chk('z₁ ≥ 17',function(v){return v.z1>=17;},function(v){return 'z₁ = '+f(v.z1)+'.';})
 ],
 conclude:function(v,r,ok){return 'Chain '+CH[v.ch][0]+': SF <b>'+f(r.SF)+'</b>, <b>'+f(r.Lr)+' links</b>, center distance <b>'+f(r.Cr)+' mm</b>. '+(ok?'Memenuhi.':'Pilih chain lebih large atau tambah teeth.');},
 note:'Lubrication, dynamic load, dan number of maximum teeth sprocket (~120) perlu ditinjau terpisah.',
 svg:function(v,r){
  var g=beltGeom(r.d1,r.d2,Math.max(r.Cr,(r.d1+r.d2)/2*1.2));
  function sp(cx,R,z){var c=2*PI*(R+2), d=c/(2*Math.max(z,6));return '<circle cx="'+cx+'" cy="'+g.cy+'" r="'+(R+2)+'" fill="none" stroke="var(--ink)" stroke-width="5" stroke-dasharray="'+d+' '+d+'"/>';}
  var dots='';
  [[g.p1t,g.p2t],[g.p1b,g.p2b]].forEach(function(pr){for(var k=0;k<=8;k++){var t=k/8;dots+='<circle cx="'+(pr[0][0]+(pr[1][0]-pr[0][0])*t)+'" cy="'+(pr[0][1]+(pr[1][1]-pr[0][1])*t)+'" r="3.2" fill="var(--card)" stroke="var(--ink)" stroke-width="1.4"/>';}});
  var mx=(g.p1t[0]+g.p2t[0])/2, my=(g.p1t[1]+g.p2t[1])/2;
  return sv(pulleys(g)+sp(g.cx1,g.R1-3,Math.min(v.z1,40))+sp(g.cx2,g.R2-3,Math.min(v.z2,80))+beltPath(g).replace('stroke-width="3"','stroke-width="1" stroke-dasharray="2 2"')+
   G('sprocket',dots+AD(g.p1t[0]+8,g.p1t[1]-14,g.p1t[0]+8+Math.min(40,(g.p2t[0]-g.p1t[0])/8),g.p1t[1]-14)+T(g.p1t[0]+16,g.p1t[1]-20,'p','td'))+
   G('force',AL(mx-20,my-16,mx+24,my-16+(g.p2t[1]-g.p1t[1])*0.15)+T(mx,my-26,'F = '+f(r.F)+' N','tl','middle'))+
   G('distance',AD(g.cx1,g.cy+g.R2+16,g.cx2,g.cy+g.R2+16)+T((g.cx1+g.cx2)/2,g.cy+g.R2+34,'C = '+f(r.Cr)+' mm','td','middle')));
 }
});

// =====================================================================
// 10. PEGAS ULIR TARIK
// =====================================================================
var SMAT=[['A228 Wire piano',2211,0.145,81700,207000],['A227 Hard-drawn',1783,0.190,79300,198600],['A229 Oil-tempered',1855,0.187,77200,196500],['A232 Cr-V',1974,0.168,77200,203400],['A313 Stainless 302',1867,0.146,69000,193000]];
MODULES.push({
 id:'extension-spring', cat:'Support & spring', title:'Extension spring',
 summary:'Menghitung stiffness, deflection, dan stress pada body serta hook extension spring.',
 concept:'<p>Extension spring bekerja menahan <b>tension</b> sehingga dibuat dengan <b>initial stress (Fi)</b>: coils saling menempel dan baru mulai merenggang ketika force melebihi F<sub>i</sub>. Selain <b>body</b> yang dipuntir, bagian paling critical biasanya <b>hook</b> (end) karena bending stress dan torsion terkonsentrasi di sana.</p>',
 inputs:[
  {id:'mat',label:'Material wire',unit:'',value:0,options:SMAT.map(function(x,i){return {label:x[0],value:i};})},
  {id:'d',label:'Wire diameter d',unit:'mm',value:2,min:.2},
  {id:'D',label:'Mean diameter D',unit:'mm',value:16,min:1},
  {id:'Nb',label:'Body coils N<sub>b</sub>',unit:'–',value:12,min:1},
  {id:'Fi',label:'Initial force F<sub>i</sub>',unit:'N',value:10,min:0},
  {id:'F',label:'Working force F',unit:'N',value:60,min:0},
  {id:'r1',label:'Radius hook r₁',unit:'mm',value:8,min:1,hint:'Bending hook (point A)'},
  {id:'r2',label:'Radius lekukan r₂',unit:'mm',value:4,min:1,hint:'Torque hook (point B)'}
 ],
 steps:[
  {title:'Strength material & spring index',hl:['body'],cap:'Tensile strength bergantung wire diameter.',
   why:'Wire yang lebih thin lebih kuat per unit area (efek proses tension). Dipakai approximation S<sub>ut</sub> = A / d<sup>m</sup>.',
   rows:[row('Sut','S<sub>ut</sub>','Tensile strength wire','S<sub>ut</sub> = A / d<sup>m</sup>',function(v){return f(SMAT[v.mat][1])+' / '+f(v.d)+'<sup>'+f(SMAT[v.mat][2])+'</sup>';},function(v){return SMAT[v.mat][1]/Math.pow(v.d,SMAT[v.mat][2]);},'MPa'),
         row('C','C','Spring index','C = D / d',function(v){return f(v.D)+' / '+f(v.d);},function(v){return v.D/v.d;},'–'),
         row('Kw','K<sub>w</sub>','Wahl factor','K<sub>w</sub> = (4C−1)/(4C−4) + 0,615/C',function(v,r){return '(4×'+f(r.C)+'−1)/(4×'+f(r.C)+'−4) + 0,615/'+f(r.C);},function(v,r){return (4*r.C-1)/(4*r.C-4)+0.615/r.C;},'–')]},
  {title:'Stiffness & deflection',hl:['body','deflection'],cap:'Force baru merenggangkan spring setelah melampaui <b>F<sub>i</sub></b>.',
   why:'End hook ikut berdefleksi sehingga active coils ditambah G/E. Deflection dihitung dari kelebihan force di atas F<sub>i</sub>.',
   rows:[row('Na','N<sub>a</sub>','Active coils','N<sub>a</sub> = N<sub>b</sub> + G/E',function(v){return f(v.Nb)+' + '+f(SMAT[v.mat][3])+'/'+f(SMAT[v.mat][4]);},function(v){return v.Nb+SMAT[v.mat][3]/SMAT[v.mat][4];},'–'),
         row('k','k','Stiffness','k = G · d⁴ / (8 · D³ · N<sub>a</sub>)',function(v,r){return f(SMAT[v.mat][3])+' × '+f(v.d)+'⁴ / (8 × '+f(v.D)+'³ × '+f(r.Na)+')';},function(v,r){return SMAT[v.mat][3]*Math.pow(v.d,4)/(8*Math.pow(v.D,3)*r.Na);},'N/mm'),
         row('y','y','Deflection','y = (F − F<sub>i</sub>) / k',function(v,r){return '('+f(v.F)+' − '+f(v.Fi)+') / '+f(r.k);},function(v,r){return (v.F-v.Fi)/r.k;},'mm')]},
  {title:'Stress pada body',hl:['body'],cap:'Body dipuntir oleh force <b>F</b>.',
   why:'Sama seperti compression spring: shear stress torsion dengan Wahl factor.',
   rows:[row('tb','τ<sub>body</sub>','Shear stress body','τ = K<sub>w</sub>·8·F·D / (π·d³)',function(v,r){return f(r.Kw)+' × 8 × '+f(v.F)+' × '+f(v.D)+' / (π × '+f(v.d)+'³)';},function(v,r){return r.Kw*8*v.F*v.D/(PI*Math.pow(v.d,3));},'MPa')]},
  {title:'Stress pada hook',hl:['hook'],cap:'Point <b>A</b> (bending) dan <b>B</b> (torsion) pada hook biasanya paling critical.',
   why:'Hook melengkung tajam sehingga tegangannya dikoreksi factor kelengkungan. Point A mengalami bending + tension, point B mengalami torsion.',
   rows:[row('C1','C₁','Index hook A','C₁ = 2r₁ / d',function(v){return '2 × '+f(v.r1)+' / '+f(v.d);},function(v){return 2*v.r1/v.d;},'–'),
         row('KA','(K)<sub>A</sub>','Curvature factor A','(K)<sub>A</sub> = (4C₁²−C₁−1) / (4C₁(C₁−1))',function(v,r){return '(4×'+f(r.C1)+'²−'+f(r.C1)+'−1) / (4×'+f(r.C1)+'×('+f(r.C1)+'−1))';},function(v,r){return (4*r.C1*r.C1-r.C1-1)/(4*r.C1*(r.C1-1));},'–'),
         row('sA','σ<sub>A</sub>','Bending stress hook','σ<sub>A</sub> = F [ (K)<sub>A</sub>·16D/(π d³) + 4/(π d²) ]',function(v,r){return f(v.F)+' × [ '+f(r.KA)+'×16×'+f(v.D)+'/(π×'+f(v.d)+'³) + 4/(π×'+f(v.d)+'²) ]';},function(v,r){return v.F*(r.KA*16*v.D/(PI*Math.pow(v.d,3))+4/(PI*v.d*v.d));},'MPa'),
         row('C2','C₂','Index lekukan B','C₂ = 2r₂ / d',function(v){return '2 × '+f(v.r2)+' / '+f(v.d);},function(v){return 2*v.r2/v.d;},'–'),
         row('KB','(K)<sub>B</sub>','Factor B','(K)<sub>B</sub> = (4C₂−1)/(4C₂−4)',function(v,r){return '(4×'+f(r.C2)+'−1)/(4×'+f(r.C2)+'−4)';},function(v,r){return (4*r.C2-1)/(4*r.C2-4);},'–'),
         row('tB','τ<sub>B</sub>','Shear stress hook','τ<sub>B</sub> = (K)<sub>B</sub>·8·F·D / (π d³)',function(v,r){return f(r.KB)+' × 8 × '+f(v.F)+' × '+f(v.D)+' / (π × '+f(v.d)+'³)';},function(v,r){return r.KB*8*v.F*v.D/(PI*Math.pow(v.d,3));},'MPa')]},
  {title:'Safety factor',hl:['body','hook'],cap:'Setiap bagian punya allowable limit sendiri.',
   why:'Static limit (Shigley): body 0,45·S<sub>ut</sub>, hook A (bending) 0,75·S<sub>ut</sub>, hook B (torsion) 0,40·S<sub>ut</sub>.',
   rows:[row('SF1','SF<sub>body</sub>','Body','0,45·S<sub>ut</sub> / τ',function(v,r){return '0,45 × '+f(r.Sut)+' / '+f(r.tb);},function(v,r){return 0.45*r.Sut/r.tb;},'–'),
         row('SF2','SF<sub>A</sub>','Hook A','0,75·S<sub>ut</sub> / σ<sub>A</sub>',function(v,r){return '0,75 × '+f(r.Sut)+' / '+f(r.sA);},function(v,r){return 0.75*r.Sut/r.sA;},'–'),
         row('SF3','SF<sub>B</sub>','Hook B','0,40·S<sub>ut</sub> / τ<sub>B</sub>',function(v,r){return '0,40 × '+f(r.Sut)+' / '+f(r.tB);},function(v,r){return 0.40*r.Sut/r.tB;},'–')]}
 ],
 checks:[
  chk('Semua SF ≥ 1',function(v,r){return Math.min(r.SF1,r.SF2,r.SF3)>=1;},function(v,r){return 'SF terkecil = '+f(Math.min(r.SF1,r.SF2,r.SF3))+'.';}),
  chk('F lebih large dari F<sub>i</sub>',function(v){return v.F>v.Fi;},function(v){return 'F = '+f(v.F)+' N, F<sub>i</sub> = '+f(v.Fi)+' N.';}),
  chk('Index 4–12',function(v,r){return r.C>=4&&r.C<=12;},function(v,r){return 'C = '+f(r.C)+'.';})
 ],
 conclude:function(v,r,ok){return 'k = <b>'+f(r.k)+' N/mm</b>, deflection <b>'+f(r.y)+' mm</b>. SF terkecil <b>'+f(Math.min(r.SF1,r.SF2,r.SF3))+'</b>. '+(ok?'Spring memenuhi.':'Perbesar wire/radius hook.');},
 note:'Fatigue (Goodman/Gerber) dan natural frequency belum dicek.',
 svg:function(v,r){
  var n=clamp(Math.round(v.Nb),4,14), cx=210, R=clamp(v.D*1.3,22,48), top=88, h=n*9, s='';
  for(var k=0;k<n;k++){var y=top+k*9;s+='<ellipse cx="'+cx+'" cy="'+y+'" rx="'+R+'" ry="5" fill="none" stroke="var(--ink)" stroke-width="'+clamp(v.d*1.8,2.5,6)+'"/>';}
  var yb=top+h;
  return sv(s+
   G('hook','<path class="ln glow" d="M'+(cx-R)+' '+top+' C'+(cx-R-18)+' '+(top-20)+' '+(cx+8)+' '+(top-26)+' '+cx+' '+(top-46)+'" stroke-width="4"/><circle class="ln glow" cx="'+cx+'" cy="'+(top-52)+'" r="10"/>'+
     '<path class="ln glow" d="M'+(cx+R)+' '+yb+' C'+(cx+R+18)+' '+(yb+20)+' '+(cx-8)+' '+(yb+26)+' '+cx+' '+(yb+46)+'" stroke-width="4"/><circle class="ln glow" cx="'+cx+'" cy="'+(yb+52)+'" r="10"/>'+
     T(cx+22,top-44,'hook A / B','td'))+
   G('load',AL(cx,top-74,cx,top-64)+AL(cx,yb+64,cx,yb+90)+T(cx+14,top-70,'F = '+f(v.F)+' N','tl'))+
   G('body',AD(cx-R,top+h/2,cx+R,top+h/2)+T(cx,top+h/2-6,'D','td','middle'))+
   G('deflection',AD(cx+R+30,top,cx+R+30,top+clamp(r.y*2.5,24,70))+T(cx+R+38,top+16,'y = '+f(r.y)+' mm','td'))
  );}
});

// =====================================================================
// 11. PEGAS ULIR TORSI
// =====================================================================
MODULES.push({
 id:'torsion-spring', cat:'Support & spring', title:'Torsion spring',
 summary:'Menghitung rotational stiffness, deflection angle, dan bending stress torsion spring.',
 concept:'<p>Torsion spring menahan <b>moment</b>, bukan force straight. Wire bekerja menahan <b>bending</b> (bukan torsion) sehingga stress yang dicek adalah bending stress. Load harus <b>menutup</b> coils (memperkecil diameter) dan spring biasanya dipasang pada bar penuntun (mandrel).</p>',
 inputs:[
  {id:'mat',label:'Material wire',unit:'',value:0,options:SMAT.map(function(x,i){return {label:x[0],value:i};})},
  {id:'d',label:'Wire diameter d',unit:'mm',value:2,min:.2},
  {id:'D',label:'Mean diameter D',unit:'mm',value:18,min:2},
  {id:'Nb',label:'Body coils N<sub>b</sub>',unit:'–',value:6,min:1},
  {id:'l1',label:'Arm 1',unit:'mm',value:30,min:0},
  {id:'l2',label:'Arm 2',unit:'mm',value:30,min:0},
  {id:'F',label:'Force on end arm F',unit:'N',value:20,min:0},
  {id:'r',label:'Force distance dari axis r',unit:'mm',value:40,min:1},
  {id:'fy',label:'Ratio S<sub>y</sub>/S<sub>ut</sub>',unit:'–',value:0.78,min:.3,hint:'0,78 piano/hard-drawn · 0,87 oil-tempered'}
 ],
 steps:[
  {title:'Moment pada spring',hl:['load'],cap:'Force <b>F</b> pada distance <b>r</b> menghasilkan moment <b>M</b>.',
   why:'Moment adalah force dikali arm moment.',
   rows:[row('M','M','Moment','M = F · r',function(v){return f(v.F)+' × '+f(v.r);},function(v){return v.F*v.r;},'N·mm')]},
  {title:'Spring index & stress factor',hl:['body'],cap:'Wire melengkung sehingga stress di inner side lebih large.',
   why:'Pada torsion spring stress terbesar terjadi di inner side coils; factor K<sub>i</sub> memperhitungkannya.',
   rows:[row('C','C','Index','C = D / d',function(v){return f(v.D)+' / '+f(v.d);},function(v){return v.D/v.d;},'–'),
         row('Ki','K<sub>i</sub>','Stress factor dalam','K<sub>i</sub> = (4C²−C−1)/(4C(C−1))',function(v,r){return '(4×'+f(r.C)+'²−'+f(r.C)+'−1)/(4×'+f(r.C)+'×('+f(r.C)+'−1))';},function(v,r){return (4*r.C*r.C-r.C-1)/(4*r.C*(r.C-1));},'–')]},
  {title:'Stiffness & deflection angle',hl:['angle'],cap:'Deflection angle bergantung rotational stiffness spring.',
   why:'Arm ikut melenturkan sehingga active coils ditambah (l₁+l₂)/(3πD). Stiffness dihitung per speed (factor 10,8 sudah memasukkan friction).',
   rows:[row('Na','N<sub>a</sub>','Active coils','N<sub>a</sub> = N<sub>b</sub> + (l₁+l₂)/(3πD)',function(v){return f(v.Nb)+' + ('+f(v.l1)+'+'+f(v.l2)+')/(3π×'+f(v.D)+')';},function(v){return v.Nb+(v.l1+v.l2)/(3*PI*v.D);},'–'),
         row('kr','k′','Rotational stiffness','k′ = d⁴·E / (10,8 · D · N<sub>a</sub>)',function(v,r){return f(v.d)+'⁴ × '+f(SMAT[v.mat][4])+' / (10,8 × '+f(v.D)+' × '+f(r.Na)+')';},function(v,r){return Math.pow(v.d,4)*SMAT[v.mat][4]/(10.8*v.D*r.Na);},'N·mm/speed'),
         row('th','θ','Deflection','θ = M / k′',function(v,r){return f(v.F*v.r)+' / '+f(r.kr);},function(v,r){return r.M/r.kr;},'speed'),
         row('thd','θ','dalam degrees','θ° = 360 · θ',function(v,r){return '360 × '+f(r.th);},function(v,r){return 360*r.th;},'°')]},
  {title:'Bending stress & safety factor',hl:['body'],cap:'Bending stress wire dibandingkan dengan yield strength.',
   why:'Wire dilentur oleh moment M. Limit yield dari S<sub>y</sub> = ratio × S<sub>ut</sub>.',
   rows:[row('Sut','S<sub>ut</sub>','Tensile strength','S<sub>ut</sub> = A / d<sup>m</sup>',function(v){return f(SMAT[v.mat][1])+' / '+f(v.d)+'<sup>'+f(SMAT[v.mat][2])+'</sup>';},function(v){return SMAT[v.mat][1]/Math.pow(v.d,SMAT[v.mat][2]);},'MPa'),
         row('s','σ','Bending stress','σ = K<sub>i</sub> · 32 · M / (π · d³)',function(v,r){return f(r.Ki)+' × 32 × '+f(r.M)+' / (π × '+f(v.d)+'³)';},function(v,r){return r.Ki*32*r.M/(PI*Math.pow(v.d,3));},'MPa'),
         row('SF','SF','Safety factor','SF = (S<sub>y</sub>/S<sub>ut</sub>)·S<sub>ut</sub> / σ',function(v,r){return f(v.fy)+' × '+f(r.Sut)+' / '+f(r.s);},function(v,r){return v.fy*r.Sut/r.s;},'–')]},
  {title:'Perubahan diameter & mandrel',hl:['body'],cap:'Saat menutup, coils mengecil sehingga perlu clearance ke mandrel.',
   why:'Coils memutar menutup, mean diameter mengecil. Mandrel harus lebih small dari inner diameter terkecil.',
   rows:[row('Dp','D′','Diameter setelah dibebani','D′ = D · N<sub>b</sub> / (N<sub>b</sub> + θ)',function(v,r){return f(v.D)+' × '+f(v.Nb)+' / ('+f(v.Nb)+' + '+f(r.th)+')';},function(v,r){return v.D*v.Nb/(v.Nb+r.th);},'mm'),
         row('dm','d<sub>mandrel</sub>','Maximum mandrel diameter','0,9 · (D′ − d)',function(v,r){return '0,9 × ('+f(r.Dp)+' − '+f(v.d)+')';},function(v,r){return 0.9*(r.Dp-v.d);},'mm')]}
 ],
 checks:[
  chk('Safety factor ≥ 1',function(v,r){return r.SF>=1;},function(v,r){return 'SF = '+f(r.SF)+'.';}),
  chk('Index 4–14',function(v,r){return r.C>=4&&r.C<=14;},function(v,r){return 'C = '+f(r.C)+'.';})
 ],
 conclude:function(v,r,ok){return 'Deflection <b>'+f(r.thd)+'°</b> pada moment '+f(r.M)+' N·mm, stress <b>'+f(r.s)+' MPa</b>, SF <b>'+f(r.SF)+'</b>. '+(ok?'Spring memenuhi.':'Perbesar wire atau kurangi load.');},
 note:'Fatigue dan stress pada tikungan arm belum dicek.',
 svg:function(v,r){
  var cx=140, cy=150, R=clamp(v.D*3.4,54,86), n=clamp(Math.round(v.Nb),3,7), s='';
  for(var k=0;k<n;k++){s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(R-k*3)+'" fill="none" stroke="var(--ink)" stroke-width="'+clamp(v.d*1.4,2,5)+'"/>';}
  var L=clamp((v.l1+v.l2)*1.4,70,140);
  return sv(s+'<circle class="ln" cx="'+cx+'" cy="'+cy+'" r="6"/>'+
   '<line class="ln" x1="'+(cx+R)+'" y1="'+cy+'" x2="'+(cx+R+L)+'" y2="'+cy+'" stroke-width="3"/>'+
   '<line class="ln" x1="'+cx+'" y1="'+(cy-R)+'" x2="'+cx+'" y2="'+(cy-R-L*0.75)+'" stroke-width="3"/>'+
   G('load',AL(cx+R+L,cy+54,cx+R+L,cy+6)+T(cx+R+L+8,cy+40,'F = '+f(v.F)+' N','tl')+AD(cx,cy+28,cx+R+L,cy+28)+T(cx+(R+L)/2,cy+44,'r','td','middle'))+
   G('angle','<path class="load glow" d="M'+(cx+R*0.55)+' '+(cy-R*0.4)+' A'+(R*0.7)+' '+(R*0.7)+' 0 0 0 '+(cx+R*0.5)+' '+(cy+R*0.5)+'" marker-end="url(#al)"/>'+T(cx+R*0.9,cy-R*0.5,'θ = '+f(r.thd)+'°','tl'))+
   G('body','<circle class="dim glow" cx="'+cx+'" cy="'+cy+'" r="'+(R+8)+'" stroke-dasharray="3 3"/>'+AD(cx-R,cy-6,cx+R,cy-6)+T(cx,cy-10,'D','td','middle'))
  );}
});

// =====================================================================
// 12. LAS SUDUT (bending)
// =====================================================================
var ELEK=[['E60xx',427],['E70xx',482],['E80xx',551],['E90xx',620]];
MODULES.push({
 id:'fillet-weld', cat:'Joints', title:'Fillet weld – two parallel welds',
 summary:'Memeriksa strength dua fillet weld parallel yang menahan eccentric load pada bracket.',
 concept:'<p>Pada fillet weld, bagian yang critical adalah <b>throat</b> — height segitiga terkecil dari weld, sebesar 0,707 × weld leg. Load <b>eccentric</b> menimbulkan dua efek yang dijumlahkan: <b>direct shear</b> (F dibagi throat area) dan <b>akibat moment</b> (M = F·e) yang menekan weld dengan stress terbesar di end weld.</p>',
 inputs:[
  {id:'F',label:'Shear load F',unit:'N',value:12000,min:0},
  {id:'e',label:'Eccentricity e',unit:'mm',value:100,min:0,hint:'Distance load perpendicular to plane weld'},
  {id:'d',label:'Length tiap weld d',unit:'mm',value:120,min:1},
  {id:'h',label:'Weld leg h',unit:'mm',value:6,min:1},
  {id:'tp',label:'Plate thickness tertipis',unit:'mm',value:12,min:1},
  {id:'el',label:'Electrode',unit:'',value:482,options:ELEK.map(function(x){return {label:x[0]+' (Sut '+x[1]+' MPa)',value:x[1]};})},
  {id:'SF',label:'Safety factor',unit:'–',value:1,min:.5,hint:'0,30·S<sub>ut</sub> sudah memuat margin'}
 ],
 steps:[
  {title:'Allowable shear stress electrode',hl:['throat'],cap:'Allowable stress ditentukan electrode weld.',
   why:'Praktik AISC/Shigley memakai 0,30 × S<sub>ut</sub> electrode sebagai allowable shear stress fillet weld.',
   rows:[row('ta','τ<sub>allow</sub>','Allowable shear','τ<sub>allow</sub> = 0,30 · S<sub>ut</sub> / SF',function(v){return '0,30 × '+f(v.el)+' / '+f(v.SF);},function(v){return 0.3*v.el/v.SF;},'MPa')]},
  {title:'Throat dan area weld',hl:['throat'],cap:'Throat <b>t</b> adalah ketebalan effective weld.',
   why:'Throat adalah height segitiga siku-siku dengan leg h: t = 0,707 h. Ada dua weld, masing-masing sepanjang d.',
   rows:[row('t','t','Throat','t = 0,707 · h',function(v){return '0,707 × '+f(v.h);},function(v){return 0.707*v.h;},'mm'),
         row('A','A','Total throat area','A = 2 · t · d',function(v,r){return '2 × '+f(r.t)+' × '+f(v.d);},function(v,r){return 2*r.t*v.d;},'mm²')]},
  {title:'Moment dan inertia weld',hl:['moment','length'],cap:'Load <b>F</b> di distance <b>e</b> menimbulkan moment yang melenturkan group weld.',
   why:'Dua weld parallel sepanjang d berperilaku seperti cross-section I<sub>u</sub> = d³/6 (per unit throat). Dikalikan t untuk inertia sebenarnya.',
   rows:[row('M','M','Moment','M = F · e',function(v){return f(v.F)+' × '+f(v.e);},function(v){return v.F*v.e;},'N·mm'),
         row('Iu','I<sub>u</sub>','Inertia unit','I<sub>u</sub> = d³ / 6',function(v){return f(v.d)+'³ / 6';},function(v){return Math.pow(v.d,3)/6;},'mm³'),
         row('I','I','Inertia throat','I = t · I<sub>u</sub>',function(v,r){return f(r.t)+' × '+f(r.Iu);},function(v,r){return r.t*r.Iu;},'mm⁴')]},
  {title:'Combined stress',hl:['shear','moment'],cap:'Shear direct dan shear akibat moment dijumlahkan secara vektor.',
   why:'Shear direct τ′ = F/A dan shear akibat moment τ″ = M·(d/2)/I saling perpendicular, sehingga resultannya root number of kuadrat.',
   rows:[row('t1','τ′','Shear direct','τ′ = F / A',function(v,r){return f(v.F)+' / '+f(r.A);},function(v,r){return v.F/r.A;},'MPa'),
         row('t2','τ″','Shear akibat moment','τ″ = M · (d/2) / I',function(v,r){return f(r.M)+' × ('+f(v.d)+'/2) / '+f(r.I);},function(v,r){return r.M*(v.d/2)/r.I;},'MPa'),
         row('tr','τ<sub>R</sub>','Resultant stress','τ<sub>R</sub> = √( τ′² + τ″² )',function(v,r){return '√( '+f(r.t1)+'² + '+f(r.t2)+'² )';},function(v,r){return Math.sqrt(r.t1*r.t1+r.t2*r.t2);},'MPa')]},
  {title:'Weld leg yang diperlukan',hl:['throat'],cap:'Bandingkan weld leg installed dengan yang diperlukan dan aturan minimum.',
   why:'Stress sebanding 1/h, sehingga minimum weld leg = h × τ<sub>R</sub>/τ<sub>allow</sub>. Selain itu ada minimum leg berdasarkan plate thickness.',
   rows:[row('hr','h<sub>perlu</sub>','Weld leg perlu','h<sub>perlu</sub> = h · τ<sub>R</sub> / τ<sub>allow</sub>',function(v,r){return f(v.h)+' × '+f(r.tr)+' / '+f(r.ta);},function(v,r){return v.h*r.tr/r.ta;},'mm'),
         row('hm','h<sub>min</sub>','Minimum leg (AWS)','dari plate thickness: ≤6→3, ≤12→5, ≤19→6, >19→8',function(v){return 'plate thickness '+f(v.tp)+' mm';},function(v){return v.tp<=6?3:v.tp<=12?5:v.tp<=19?6:8;},'mm')]}
 ],
 checks:[
  chk('Stress weld aman',function(v,r){return r.tr<=r.ta;},function(v,r){return 'τ<sub>R</sub> = '+f(r.tr)+' ≤ '+f(r.ta)+' MPa.';}),
  chk('Weld leg ≥ minimum AWS',function(v,r){return v.h>=r.hm;},function(v,r){return 'h = '+f(v.h)+' mm, minimum '+f(r.hm)+' mm.';})
 ],
 conclude:function(v,r,ok){return 'Resultant stress weld <b>'+f(r.tr)+' MPa</b> dibanding allowable <b>'+f(r.ta)+' MPa</b>. '+(ok?'Weld memenuhi.':'Perbesar weld leg, weld length, atau kurangi eccentricity.');},
 note:'Fatigue weld dan stress metal induk (HAZ) belum dicek.',
 svg:function(v,r){
  var dpx=clamp(v.d*1.1,60,150), cy=130, ex=clamp(v.e*1.3,40,170), x0=100;
  return sv('<rect class="hatch" x="'+(x0-30)+'" y="40" width="30" height="230"/>'+
   '<rect class="fl" x="'+x0+'" y="'+(cy-6)+'" width="'+(ex+80)+'" height="12"/>'+
   G('length',AD(x0-6,cy-dpx/2,x0-6,cy+dpx/2).replace('x1="'+(x0-6)+'"','x1="'+(x0-44)+'"').replace('x2="'+(x0-6)+'"','x2="'+(x0-44)+'"')+T(x0-48,cy+4,'d','td','end'))+
   G('throat','<line class="load glow" x1="'+(x0+3)+'" y1="'+(cy-dpx/2)+'" x2="'+(x0+3)+'" y2="'+(cy+dpx/2)+'" stroke-width="5"/><line class="load glow" x1="'+(x0+9)+'" y1="'+(cy-dpx/2)+'" x2="'+(x0+9)+'" y2="'+(cy+dpx/2)+'" stroke-width="5"/>'+T(x0+14,cy-dpx/2-8,'dua weld, leg h = '+f(v.h)+' mm','tl'))+
   G('moment',AL(x0+ex,cy+60,x0+ex,cy+10)+T(x0+ex+8,cy+50,'F','tl')+AD(x0,cy+72,x0+ex,cy+72)+T(x0+ex/2,cy+88,'e = '+f(v.e)+' mm','td','middle'))+
   G('shear',AL(x0+4,cy-dpx/2-26,x0+4,cy-dpx/2-4)+T(x0+14,cy-dpx/2-30,'direct shear','tl'))
  );}
});

// =====================================================================
// 13. BALOK
// =====================================================================
var LOADS=['Support simple · point load di center (P)','Support simple · distributed load (w)','Cantilever · point load di end (P)','Cantilever · distributed load (w)'];
var SECT=['Rectangular length (b × h)','Circle (d)','Pipe (D<sub>o</sub>, D<sub>i</sub>)'];
MODULES.push({
 id:'beam', cat:'Basic calculation', title:'Beam (bending, shear, deflection)',
 summary:'Menghitung moment, bending stress, shear, dan maximum deflection pada empat basic case load.',
 concept:'<p>Beam menahan load perpendicular sumbunya dan <b>melengkung</b>. Fiber atas dan bawah mengalami stress terbesar (satu compression, satu tension), sedangkan fiber center (axis netral) free bending stress. Strength beam bergantung pada <b>moment of inertia I</b>, dan kekakuannya (menahan deflection) bergantung pada <b>E·I</b>.</p>',
 inputs:[
  {id:'ld',label:'Case load',unit:'',value:0,options:LOADS.map(function(x,i){return {label:x,value:i};})},
  {id:'L',label:'Span length L',unit:'mm',value:1000,min:1},
  {id:'W',label:'Load W',unit:'N atau N/mm',value:5000,min:0,hint:'P dalam N (point) atau w dalam N/mm (merata)'},
  {id:'sc',label:'Cross-section',unit:'',value:0,options:SECT.map(function(x,i){return {label:x.replace(/<\/?sub>/g,''),value:i};})},
  {id:'b',label:'b (rectangular)',unit:'mm',value:40,min:0},
  {id:'h',label:'h (rectangular)',unit:'mm',value:60,min:0},
  {id:'dd',label:'d (circle)',unit:'mm',value:0,min:0},
  {id:'Do',label:'D<sub>o</sub> (pipe)',unit:'mm',value:0,min:0},
  {id:'Di',label:'D<sub>i</sub> (pipe)',unit:'mm',value:0,min:0},
  {id:'E',label:'Elastic modulus E',unit:'MPa',value:207000,min:1,hint:'Steel 207 000 · aluminium 69 000'},
  {id:'Sy',label:'Yield stress S<sub>y</sub>',unit:'MPa',value:250,min:1},
  {id:'SF',label:'Safety factor',unit:'–',value:2,min:1}
 ],
 steps:[
  {title:'Properti cross-section',hl:['cross-section'],cap:'Cross-section menentukan strength dan stiffness.',
   why:'I (moment of inertia) mengukur stiffness bending; c adalah outer fiber distance; Z = I/c adalah section modulus yang menentukan strength.',
   rows:[row('I','I','Moment of inertia','rectangular: bh³/12 · circle: πd⁴/64 · pipe: π(D<sub>o</sub>⁴−D<sub>i</sub>⁴)/64',function(v){return v.sc==0?f(v.b)+' × '+f(v.h)+'³ / 12':v.sc==1?'π × '+f(v.dd)+'⁴ / 64':'π × ('+f(v.Do)+'⁴ − '+f(v.Di)+'⁴) / 64';},function(v){return v.sc==0?v.b*Math.pow(v.h,3)/12:v.sc==1?PI*Math.pow(v.dd,4)/64:PI*(Math.pow(v.Do,4)-Math.pow(v.Di,4))/64;},'mm⁴'),
         row('c','c','Outer fiber distance','rectangular: h/2 · circle: d/2 · pipe: D<sub>o</sub>/2',function(v){return v.sc==0?f(v.h)+'/2':v.sc==1?f(v.dd)+'/2':f(v.Do)+'/2';},function(v){return v.sc==0?v.h/2:v.sc==1?v.dd/2:v.Do/2;},'mm'),
         row('Z','Z','Section modulus','Z = I / c',function(v,r){return f(r.I)+' / '+f(r.c);},function(v,r){return r.I/r.c;},'mm³')]},
  {title:'Moment & maximum shear force',hl:['moment'],cap:'Moment diagram menunjukkan di mana beam paling terlentur.',
   why:'Formula tergantung case load. Maximum moment menentukan bending stress.',
   rows:[row('Mx','M<sub>max</sub>','Maximum moment','case 1: WL/4 · 2: wL²/8 · 3: WL · 4: wL²/2',function(v){var W=f(v.W),L=f(v.L);return [W+' × '+L+' / 4',W+' × '+L+'² / 8',W+' × '+L,W+' × '+L+'² / 2'][v.ld];},function(v){return [v.W*v.L/4,v.W*v.L*v.L/8,v.W*v.L,v.W*v.L*v.L/2][v.ld];},'N·mm'),
         row('V','V<sub>max</sub>','Maximum shear force','case 1: W/2 · 2: wL/2 · 3: W · 4: wL',function(v){var W=f(v.W),L=f(v.L);return [W+' / 2',W+' × '+L+' / 2',W,W+' × '+L][v.ld];},function(v){return [v.W/2,v.W*v.L/2,v.W,v.W*v.L][v.ld];},'N')]},
  {title:'Bending stress & safety factor',hl:['stress','cross-section'],cap:'Bending stress terbesar ada di fiber terluar.',
   why:'σ = M / Z. Bandingkan dengan yield stress.',
   rows:[row('s','σ','Bending stress','σ = M<sub>max</sub> / Z',function(v,r){return f(r.Mx)+' / '+f(r.Z);},function(v,r){return r.Mx/r.Z;},'MPa'),
         row('SFa','SF','Safety factor','SF = S<sub>y</sub> / σ',function(v,r){return f(v.Sy)+' / '+f(r.s);},function(v,r){return v.Sy/r.s;},'–')]},
  {title:'Maximum deflection',hl:['deflection'],cap:'Deflection terbesar di center (support) atau di end (cantilever).',
   why:'Deflection dibatasi agar beam tidak terlalu bending (umumnya L/360).',
   rows:[row('dl','δ','Maximum deflection','case 1: WL³/48EI · 2: 5wL⁴/384EI · 3: WL³/3EI · 4: wL⁴/8EI',function(v,r){var W=f(v.W),L=f(v.L),EI='('+f(v.E)+' × '+f(r.I)+')';return [W+' × '+L+'³ / (48 × '+EI+')','5 × '+W+' × '+L+'⁴ / (384 × '+EI+')',W+' × '+L+'³ / (3 × '+EI+')',W+' × '+L+'⁴ / (8 × '+EI+')'][v.ld];},function(v,r){var q=v.W,L=v.L,EI=v.E*r.I;return [q*Math.pow(L,3)/(48*EI),5*q*Math.pow(L,4)/(384*EI),q*Math.pow(L,3)/(3*EI),q*Math.pow(L,4)/(8*EI)][v.ld];},'mm'),
         row('dlim','δ<sub>allow</sub>','Allowable deflection','δ<sub>allow</sub> = L / 360',function(v){return f(v.L)+' / 360';},function(v){return v.L/360;},'mm')]}
 ],
 checks:[
  chk('Strength bending',function(v,r){return r.SFa>=v.SF;},function(v,r){return 'SF = '+f(r.SFa)+' (target '+f(v.SF)+').';}),
  chk('Deflection ≤ L/360',function(v,r){return r.dl<=r.dlim;},function(v,r){return 'δ = '+f(r.dl)+' mm ≤ '+f(r.dlim)+' mm.';})
 ],
 conclude:function(v,r,ok){return 'Maximum moment <b>'+f(r.Mx/1000)+' N·m</b>, stress <b>'+f(r.s)+' MPa</b>, deflection <b>'+f(r.dl)+' mm</b>. '+(ok?'Beam memenuhi.':'Perbesar cross-section atau pendekkan bentang.');},
 note:'Heavy sendiri, buckling lateral, dan shear lokal diabaikan.',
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
  return sv(s+G('load',load)+
    G('deflection','<path class="dim glow" d="'+curve+'" stroke-dasharray="5 3"/>'+T((x0+x1)/2,cant?y+66:y+48,'δ = '+f(r.dl)+' mm','td','middle'))+
    G('moment',mom+T((x0+x1)/2,252,'moment diagram · M = '+f(r.Mx/1000)+' N·m','tl','middle'))+
    G('cross-section stress','<rect class="hatch glow" x="372" y="40" width="26" height="'+clamp(v.sc==0?v.h*.8:40,26,60)+'"/>'+T(385,30,'σ','tl','middle'))+
    G('stress','<line class="load glow" x1="372" y1="40" x2="400" y2="40" stroke-width="4"/>'+T(414,118,'σ = '+f(r.s)+' MPa','tl','end'))
  );}
});

// =====================================================================
// 14. RODA GIGI MIRING
// =====================================================================
MODULES.push({
 id:'helical-gear', cat:'Power transmission', title:'Helical gear',
 summary:'Menghitung geometry, tangential force/axial/radial, dan bending stress pada helical gear.',
 concept:'<p>Helical teeth gear <b>tidak straight parallel axis</b> melainkan membentuk helix angle <b>β</b>. Akibatnya beberapa teeth saling bersentuhan sekaligus sehingga lebih smooth dan senyap, tetapi timbul <b>axial force</b> yang harus ditahan bearing. Calculation memakai <b>module normal</b> (diukur perpendicular teeth) dan <b>equivalent teeth</b> (z / cos³β).</p>',
 inputs:[
  {id:'P',label:'Power P',unit:'kW',value:7.5,min:0},
  {id:'n1',label:'Speed pinion',unit:'rpm',value:1450,min:1},
  {id:'z1',label:'Pinion teeth z₁',unit:'–',value:20,min:8},
  {id:'z2',label:'Large gear teeth z₂',unit:'–',value:60,min:8},
  {id:'mn',label:'Module normal m<sub>n</sub>',unit:'mm',value:5,min:.5},
  {id:'be',label:'Helix angle β',unit:'°',value:15,min:0,hint:'Umum 8–20°'},
  {id:'an',label:'Pressure angle normal',unit:'°',value:20,min:10},
  {id:'b',label:'Face width b',unit:'mm',value:65,min:1},
  {id:'sa',label:'Allowable bending stress',unit:'MPa',value:200,min:1},
  {id:'Ka',label:'Application factor K<sub>a</sub>',unit:'–',value:1.25,min:1}
 ],
 steps:[
  {title:'Geometry helical gear',hl:['geometry'],cap:'Helix angle membuat module transverse lebih large dari module normal.',
   why:'Module normal diukur perpendicular teeth; module pada plane putar (transverse) lebih large: m<sub>t</sub> = m<sub>n</sub>/cos β.',
   rows:[row('mt','m<sub>t</sub>','Module transverse','m<sub>t</sub> = m<sub>n</sub> / cos β',function(v){return f(v.mn)+' / cos '+f(v.be)+'°';},function(v){return v.mn/Math.cos(rad(v.be));},'mm'),
         row('d1','d₁','Diameter pinion','d₁ = m<sub>t</sub> · z₁',function(v,r){return f(r.mt)+' × '+f(v.z1);},function(v,r){return r.mt*v.z1;},'mm'),
         row('d2','d₂','Diameter large gear','d₂ = m<sub>t</sub> · z₂',function(v,r){return f(r.mt)+' × '+f(v.z2);},function(v,r){return r.mt*v.z2;},'mm'),
         row('a','a','Center distance','a = (d₁ + d₂)/2',function(v,r){return '('+f(r.d1)+' + '+f(r.d2)+')/2';},function(v,r){return (r.d1+r.d2)/2;},'mm')]},
  {title:'Axial contact ratio',hl:['helix'],cap:'Helical teeth bersentuhan bertahap sepanjang face width.',
   why:'Jika face width cukup, tooth tip yang satu mulai bersentuhan sebelum teeth sebelumnya release. Axial contact ratio ε<sub>β</sub> ≥ 1 menjamin kelancaran.',
   rows:[row('eb','ε<sub>β</sub>','Axial contact ratio','ε<sub>β</sub> = b · sin β / (π · m<sub>n</sub>)',function(v){return f(v.b)+' × sin '+f(v.be)+'° / (π × '+f(v.mn)+')';},function(v){return v.b*Math.sin(rad(v.be))/(PI*v.mn);},'–')]},
  {title:'Tangential force, axial, radial',hl:['force'],cap:'Normal force terurai menjadi tiga component.',
   why:'Tangential force membawa power. Karena helical teeth, muncul axial force F<sub>a</sub> = F<sub>t</sub>·tan β dan radial force F<sub>r</sub> = F<sub>t</sub>·tan α<sub>n</sub> / cos β.',
   rows:[row('v','v','Peripheral speed','v = π·d₁·n₁/60000',function(v,r){return 'π × '+f(r.d1)+' × '+f(v.n1)+' / 60000';},function(v,r){return PI*r.d1*v.n1/60000;},'m/s'),
         row('Ft','F<sub>t</sub>','Tangential force','F<sub>t</sub> = 1000·P / v',function(v,r){return '1000 × '+f(v.P)+' / '+f(r.v);},function(v,r){return 1000*v.P/r.v;},'N'),
         row('Fa','F<sub>a</sub>','Axial force','F<sub>a</sub> = F<sub>t</sub>·tan β',function(v,r){return f(r.Ft)+' × tan '+f(v.be)+'°';},function(v,r){return r.Ft*Math.tan(rad(v.be));},'N'),
         row('Fr','F<sub>r</sub>','Radial force','F<sub>r</sub> = F<sub>t</sub>·tan α<sub>n</sub> / cos β',function(v,r){return f(r.Ft)+' × tan '+f(v.an)+'° / cos '+f(v.be)+'°';},function(v,r){return r.Ft*Math.tan(rad(v.an))/Math.cos(rad(v.be));},'N')]},
  {title:'Equivalent teeth & form factor',hl:['teeth'],cap:'Normal cross-section of helical teeth mirip teeth straight dengan number of teeth lebih banyak.',
   why:'Dalam plane normal, helical teeth berperilaku seperti teeth straight dengan number of equivalent teeth z<sub>v</sub> = z / cos³β, sehingga form factor Y dihitung dari z<sub>v</sub>.',
   rows:[row('Kv','K<sub>v</sub>','Velocity factor','K<sub>v</sub> = 3,05 / (3,05 + v)',function(v,r){return '3,05 / (3,05 + '+f(r.v)+')';},function(v,r){return 3.05/(3.05+r.v);},'–'),
         row('zv1','z<sub>v1</sub>','Equivalent teeth pinion','z<sub>v</sub> = z₁ / cos³β',function(v){return f(v.z1)+' / cos³ '+f(v.be)+'°';},function(v){return v.z1/Math.pow(Math.cos(rad(v.be)),3);},'–'),
         row('Y1','Y₁','Form factor pinion','Y = 0,154 − 0,912 / z<sub>v</sub>',function(v,r){return '0,154 − 0,912 / '+f(r.zv1);},function(v,r){return 0.154-0.912/r.zv1;},'–'),
         row('zv2','z<sub>v2</sub>','Equivalent teeth large gear','z<sub>v</sub> = z₂ / cos³β',function(v){return f(v.z2)+' / cos³ '+f(v.be)+'°';},function(v){return v.z2/Math.pow(Math.cos(rad(v.be)),3);},'–'),
         row('Y2','Y₂','Form factor large gear','Y = 0,154 − 0,912 / z<sub>v</sub>',function(v,r){return '0,154 − 0,912 / '+f(r.zv2);},function(v,r){return 0.154-0.912/r.zv2;},'–')]},
  {title:'Bending stress & safety factor',hl:['teeth'],cap:'Stress terbesar di tooth root.',
   why:'σ = K<sub>a</sub>·F<sub>t</sub> / (cos β · K<sub>v</sub> · b · m<sub>n</sub> · Y). Pembagi cos β membuat hasil konservatif (tanpa memanfaatkan contact ratio).',
   rows:[row('s1','σ₁','Stress pinion','σ₁ = K<sub>a</sub>F<sub>t</sub> / (cos β · K<sub>v</sub> · b · m<sub>n</sub> · Y₁)',function(v,r){return f(v.Ka)+' × '+f(r.Ft)+' / (cos '+f(v.be)+'° × '+f(r.Kv)+' × '+f(v.b)+' × '+f(v.mn)+' × '+f(r.Y1)+')';},function(v,r){return v.Ka*r.Ft/(Math.cos(rad(v.be))*r.Kv*v.b*v.mn*r.Y1);},'MPa'),
         row('s2','σ₂','Stress large gear','σ₂ = K<sub>a</sub>F<sub>t</sub> / (cos β · K<sub>v</sub> · b · m<sub>n</sub> · Y₂)',function(v,r){return f(v.Ka)+' × '+f(r.Ft)+' / (cos '+f(v.be)+'° × '+f(r.Kv)+' × '+f(v.b)+' × '+f(v.mn)+' × '+f(r.Y2)+')';},function(v,r){return v.Ka*r.Ft/(Math.cos(rad(v.be))*r.Kv*v.b*v.mn*r.Y2);},'MPa'),
         row('SF1','SF₁','Safety factor pinion','σ<sub>allow</sub> / σ₁',function(v,r){return f(v.sa)+' / '+f(r.s1);},function(v,r){return v.sa/r.s1;},'–'),
         row('SF2','SF₂','Safety factor large gear','σ<sub>allow</sub> / σ₂',function(v,r){return f(v.sa)+' / '+f(r.s2);},function(v,r){return v.sa/r.s2;},'–')]}
 ],
 checks:[
  chk('Pinion aman (SF ≥ 1)',function(v,r){return r.SF1>=1;},function(v,r){return 'SF pinion = '+f(r.SF1)+'.';}),
  chk('Large gear aman (SF ≥ 1)',function(v,r){return r.SF2>=1;},function(v,r){return 'SF large gear = '+f(r.SF2)+'.';}),
  chk('Axial contact ratio ≥ 1',function(v,r){return r.eb>=1;},function(v,r){return 'ε<sub>β</sub> = '+f(r.eb)+'.';})
 ],
 conclude:function(v,r,ok){return 'Axial force <b>'+f(r.Fa)+' N</b> harus ditahan bearing. SF terkecil <b>'+f(Math.min(r.SF1,r.SF2))+'</b>, ε<sub>β</sub> = '+f(r.eb)+'. '+(ok?'Memenuhi.':'Perbesar width/module atau β.');},
 note:'Pitting (contact stress) belum dicek. Pasangan harus berlawanan direction helix.',
 svg:function(v,r){
  var be=rad(v.be), x0=70, y0=70, w=190, hgt=120, s='';
  for(var k=0;k<=10;k++){var x=x0+k*w/10; s+='<line class="ln" x1="'+x+'" y1="'+(y0+hgt)+'" x2="'+(x+hgt*Math.tan(be))+'" y2="'+y0+'"/>';}
  var cxm=x0+w/2+hgt*Math.tan(be)/2;
  return sv('<rect class="fl" x="'+x0+'" y="'+y0+'" width="'+(w+hgt*Math.tan(be))+'" height="'+hgt+'" fill-opacity=".35"/>'+s+
   G('helix','<line class="dim glow" x1="'+(x0+w)+'" y1="'+(y0+hgt)+'" x2="'+(x0+w+hgt*Math.tan(be))+'" y2="'+y0+'" stroke-width="3"/><line class="dim" x1="'+(x0+w)+'" y1="'+(y0+hgt)+'" x2="'+(x0+w)+'" y2="'+y0+'" stroke-dasharray="4 3"/>'+T(x0+w+8,y0+hgt-22,'β = '+f(v.be)+'°','td'))+
   G('geometry',AD(x0,y0+hgt+20,x0+w,y0+hgt+20)+T(x0+w/2,y0+hgt+36,'b = '+f(v.b)+' mm','td','middle'))+
   G('force',AL(cxm-30,y0+hgt/2,cxm-30,y0+hgt/2+36)+T(cxm-24,y0+hgt/2+34,'F<sub>t</sub> = '+f(r.Ft)+' N','tl')+AL(cxm-30,y0+hgt/2,cxm+20,y0+hgt/2)+T(cxm-30,y0+hgt/2-8,'F<sub>a</sub> = '+f(r.Fa)+' N','tl'))+
   G('teeth','<polygon class="fl glow" points="320,262 330,222 346,222 356,262"/>'+AL(300,220,338,220)+T(300,212,'F<sub>t</sub>','tl')+'<line class="load glow" x1="320" y1="262" x2="356" y2="262" stroke-width="5"/>'+T(338,282,'critical section','td','middle'))
  );}
});
})();
