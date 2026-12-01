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
 id:'flexible-shaft', cat:'Basic calculation', title:'Flexible shaft (torsion & critical speed)',
 summary:'Memeriksa torsion shaft, critical speed bending, dan capacity shaft flexible type cable.',
 concept:'<p>Selain kuat, shaft harus cukup <b>rigid</b>. Shaft yang terlalu bending akan <b>terpuntir</b> berlebihan atau mulai <b>bergoyang (whirling)</b> ketika putarannya mendekati <b>critical speed</b> — natural frequency bending shaft bersama mass yang dibawanya. Sebagai tambahan, shaft flexible type cable dapat dibengkokkan tetapi capacity torsinya turun bila radius curvature terlalu small.</p>',
 inputs:[
  {id:'T',label:'Torque T',unit:'N·m',value:150,min:0},
  {id:'L',label:'Shaft length L',unit:'mm',value:800,min:1},
  {id:'d',label:'Outer diameter d',unit:'mm',value:40,min:1},
  {id:'di',label:'Inner diameter (0 = solid)',unit:'mm',value:0,min:0},
  {id:'G',label:'Shear modulus G',unit:'MPa',value:79300,min:1},
  {id:'lim',label:'Limit torsion',unit:'°/m',value:0.5,min:.01,hint:'0,25–0,5 umum'},
  {id:'E',label:'Elastic modulus E',unit:'MPa',value:207000,min:1},
  {id:'rho',label:'Mass type',unit:'kg/m³',value:7850,min:100},
  {id:'md',label:'Mass disc di center',unit:'kg',value:10,min:0},
  {id:'nop',label:'Operating speed',unit:'rpm',value:1450,min:1},
  {id:'Tr',label:'Torque nominal cable',unit:'N·m',value:3,min:0},
  {id:'Rm',label:'Radius curvature min cable',unit:'mm',value:150,min:1},
  {id:'R',label:'Radius curvature installed',unit:'mm',value:300,min:1},
  {id:'Pf',label:'Power cable',unit:'kW',value:0.15,min:0},
  {id:'nf',label:'Speed cable',unit:'rpm',value:1000,min:1},
  {id:'fs',label:'Service factor cable',unit:'–',value:1.5,min:1}
 ],
 steps:[
  {title:'Angle of twist shaft',hl:['torsion'],cap:'Torque memuntir shaft sebesar angle <b>θ</b> sepanjang <b>L</b>.',
   why:'Angle of twist θ = T·L / (G·J). J adalah moment of inertia polar cross-section. Angle sering dinyatakan per meter agar mudah dibandingkan limit.',
   rows:[row('J','J','Moment of inertia polar','J = π (d⁴ − d<sub>i</sub>⁴) / 32',function(v){return 'π × ('+f(v.d)+'⁴ − '+f(v.di)+'⁴) / 32';},function(v){return PI*(Math.pow(v.d,4)-Math.pow(v.di,4))/32;},'mm⁴'),
    row('th','θ','Angle of twist','θ = T·L·1000 / (G·J)',function(v,r){return f(v.T)+' × '+f(v.L)+' × 1000 / ('+f(v.G)+' × '+f(r.J)+')';},function(v,r){return v.T*v.L*1000/(v.G*r.J);},'rad'),
    row('thm','θ/L','Torsion per meter','θ° / (L/1000)',function(v,r){return f(deg(r.th))+'° / '+f(v.L/1000);},function(v,r){return deg(r.th)/(v.L/1000);},'°/m'),
    row('ta','τ','Shear stress','τ = 16·T·1000·d / (π (d⁴ − d<sub>i</sub>⁴))',function(v){return '16 × '+f(v.T)+' × 1000 × '+f(v.d)+' / (π × ('+f(v.d)+'⁴ − '+f(v.di)+'⁴))';},function(v){return 16*v.T*1000*v.d/(PI*(Math.pow(v.d,4)-Math.pow(v.di,4)));},'MPa')]},
  {title:'Critical speed bending',hl:['critical'],cap:'Shaft bersama disc bergetar pada natural frequency lenturnya.',
   why:'Shaft ditumpu simple dengan satu disc di center. Stiffness bending k = 48EI/L³. Mass shaft ikut dihitung (0,4857 × m<sub>shaft</sub>). Critical speed = ω<sub>n</sub> × 60/(2π).',
   rows:[row('I','I','Moment of inertia cross-section','I = π (d⁴ − d<sub>i</sub>⁴) / 64',function(v){return 'π × ('+f(v.d)+'⁴ − '+f(v.di)+'⁴) / 64';},function(v){return PI*(Math.pow(v.d,4)-Math.pow(v.di,4))/64;},'mm⁴'),
    row('ms','m<sub>s</sub>','Mass shaft','ρ·π/4·(d²−d<sub>i</sub>²)·L / 10⁹',function(v){return f(v.rho)+' × π/4 × ('+f(v.d)+'² − '+f(v.di)+'²) × '+f(v.L)+' / 10⁹';},function(v){return v.rho*PI/4*(v.d*v.d-v.di*v.di)*v.L/1e9;},'kg'),
    row('kb','k','Lateral stiffness','k = 48·E·I / L³',function(v,r){return '48 × '+f(v.E)+' × '+f(r.I)+' / '+f(v.L)+'³';},function(v,r){return 48*v.E*r.I/Math.pow(v.L,3);},'N/mm'),
    row('wn','ω<sub>n</sub>','Natural frequency','ω<sub>n</sub> = √( k·1000 / (m<sub>d</sub> + 0,4857·m<sub>s</sub>) )',function(v,r){return '√( '+f(r.kb)+' × 1000 / ('+f(v.md)+' + 0,4857 × '+f(r.ms)+') )';},function(v,r){return Math.sqrt(r.kb*1000/(v.md+0.4857*r.ms));},'rad/s'),
    row('nc','n<sub>cr</sub>','Critical speed','ω<sub>n</sub> · 60 / (2π)',function(v,r){return f(r.wn)+' × 60 / (2π)';},function(v,r){return r.wn*60/(2*PI);},'rpm'),
    row('rt','r','Ratio n operasi / n critical','n<sub>op</sub> / n<sub>cr</sub>',function(v,r){return f(v.nop)+' / '+f(r.nc);},function(v,r){return v.nop/r.nc;},'–')]},
  {title:'Shaft flexible (cable)',hl:['cable'],cap:'Small radius curvature menurunkan torque yang boleh dipindahkan.',
   why:'Torque diperlukan memakai service factor. Capacity cable diturunkan bila radius curvature installed lebih small dari radius minimum catalog.',
   rows:[row('Tn','T<sub>perlu</sub>','Torque diperlukan','f<sub>s</sub>·9549·P / n',function(v){return f(v.fs)+' × 9549 × '+f(v.Pf)+' / '+f(v.nf);},function(v){return v.fs*9549*v.Pf/v.nf;},'N·m'),
    row('kbd','k<sub>b</sub>','Derating factor curvature','min(1 ; R / R<sub>m</sub>)',function(v){return 'min(1 ; '+f(v.R)+' / '+f(v.Rm)+')';},function(v){return Math.min(1,v.R/v.Rm);},'–'),
    row('Tc','T<sub>allow</sub>','Allowable torque pada curvature','T<sub>r</sub> × k<sub>b</sub>',function(v,r){return f(v.Tr)+' × '+f(r.kbd);},function(v,r){return v.Tr*r.kbd;},'N·m')]}
 ],
 checks:[
  chk('Torsion ≤ limit',function(v,r){return r.thm<=v.lim;},function(v,r){return f(r.thm)+' °/m ≤ '+f(v.lim)+' °/m.';}),
  chk('Jauh dari critical speed',function(v,r){return r.rt<0.7||r.rt>1.3;},function(v,r){return 'ratio n/n<sub>cr</sub> = '+f(r.rt)+' (hindari 0,7–1,3).';}),
  chk('Cable: radius ≥ minimum & torque cukup',function(v,r){return v.R>=v.Rm&&r.Tc>=r.Tn;},function(v,r){return 'T allowable '+f(r.Tc)+' ≥ T perlu '+f(r.Tn)+' N·m; R '+f(v.R)+' ≥ '+f(v.Rm)+' mm.';})
 ],
 conclude:function(v,r,ok){return 'Torsion <b>'+f(r.thm)+' °/m</b>, critical speed <b>'+f(r.nc)+' rpm</b> (ratio '+f(r.rt)+'). '+(ok?'Shaft cukup rigid.':'Perbesar diameter atau ubah posisi/speed.');},
 note:'Critical speed memakai approximation Rayleigh untuk satu mass terpusat. Beberapa disc: gunakan Dunkerley.',
 svg:function(v,r){
  var x0=50,x1=330,y=100, tw=clamp(deg(r.th)*6,2,18), s='';
  for(var k=0;k<=6;k++){var x=x0+k*(x1-x0)/6, off=(k/6)*tw; s+='<line class="ln" x1="'+x+'" y1="'+(y-14+off*0.3)+'" x2="'+(x+8)+'" y2="'+(y+14-off*0.3)+'" opacity=".6"/>';}
  var sag=clamp(r.rt<1?20/(1-Math.min(r.rt,0.9)*0.7):20,20,40);
  return sv('<rect class="fl" x="'+x0+'" y="'+(y-14)+'" width="'+(x1-x0)+'" height="28" rx="3" fill-opacity=".5"/>'+s+
   G('torsion','<path class="load glow" d="M'+(x1+14)+' '+(y-24)+' A14 24 0 1 1 '+(x1+14)+' '+(y+24)+'" marker-end="url(#al)"/>'+T(x1+30,y-28,'T','tl')+T(x0,y-24,'θ = '+f(deg(r.th))+'°','td')+AD(x0,y+30,x1,y+30)+T((x0+x1)/2,y+46,'L = '+f(v.L)+' mm','td','middle'))+
   '<path class="dim" d="M'+x0+' 190 Q'+((x0+x1)/2)+' '+(190+sag)+' '+x1+' 190" stroke-dasharray="4 3"/><path class="fl" d="M'+x0+' 190 l-8 14 h16z"/><path class="fl" d="M'+x1+' 190 l-8 14 h16z"/>'+
   G('critical','<circle class="fl glow" cx="'+((x0+x1)/2)+'" cy="'+(190+sag/2)+'" r="14"/><path class="load glow" d="M'+(((x0+x1)/2)-30)+' '+(190+sag/2-24)+' a30 12 0 1 1 60 0" marker-end="url(#al)"/>'+T((x0+x1)/2,190+sag+30,'n<sub>cr</sub> = '+f(r.nc)+' rpm','tl','middle'))+
   G('cable','<path class="load glow" d="M60 262 C120 262 120 232 190 232 S270 262 330 262" stroke-width="4"/>'+T(195,222,'R = '+f(v.R)+' mm','td','middle')+T(195,288,'cable · allowable T = '+f(r.Tc)+' N·m','tl','middle'))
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
 id:'cam', cat:'Power transmission', title:'Cam & follower',
 summary:'Menganalisis motion rise follower: speed, acceleration, pressure angle, radius curvature, dan spring force.',
 concept:'<p>Cam mengubah speed menjadi <b>motion straight follower</b> menurut curve yang dirancang. Pilihan curve menentukan <b>speed, acceleration, dan jerk</b>: curve yang mulus (cycloidal) memberi motion lembut tetapi acceleration puncaknya lebih large. Check penting: <b>pressure angle</b> tidak terlalu large (≤ 30°), profile tidak <b>undercut</b>, dan <b>spring</b> menjaga follower selalu menempel.</p>',
 inputs:[
  {id:'law',label:'Hukum motion',unit:'',value:1,options:[{label:'Harmonic simple',value:0},{label:'Cycloidal',value:1}]},
  {id:'h',label:'Langkah rise h',unit:'mm',value:15,min:.1},
  {id:'be',label:'Rise angle β',unit:'°',value:90,min:10},
  {id:'n',label:'Cam speed',unit:'rpm',value:600,min:1},
  {id:'Rb',label:'Radius base circle',unit:'mm',value:40,min:5},
  {id:'Rr',label:'Radius roller',unit:'mm',value:10,min:1},
  {id:'mf',label:'Mass follower',unit:'kg',value:0.3,min:0},
  {id:'ks',label:'Spring stiffness',unit:'N/mm',value:3,min:0},
  {id:'Fo',label:'Initial force spring',unit:'N',value:20,min:0}
 ],
 steps:[
  {title:'Angular velocity & radius pitch',hl:['motion'],cap:'Motion follower diplot terhadap angle putar cam.',
   why:'Angular velocity ω dibutuhkan untuk mengubah turunan terhadap angle menjadi turunan terhadap time. Radius pitch R<sub>p</sub> = basic radius + radius roller adalah radius-radius lintasan center roller.',
   rows:[row('w','ω','Angular velocity cam','ω = 2π·n / 60',function(v){return '2π × '+f(v.n)+' / 60';},function(v){return 2*PI*v.n/60;},'rad/s'),
    row('br','β','Rise angle','β = β° · π/180',function(v){return f(v.be)+'° × π/180';},function(v){return rad(v.be);},'rad'),
    row('Rp','R<sub>p</sub>','Radius pitch','R<sub>p</sub> = R<sub>b</sub> + R<sub>r</sub>',function(v){return f(v.Rb)+' + '+f(v.Rr);},function(v){return v.Rb+v.Rr;},'mm')]},
  {title:'Speed, acceleration, maximum jerk',hl:['speed','motion'],cap:'Curve yang berbeda memberi peak speed dan acceleration berbeda.',
   why:'Formula peak tergantung hukum motion. Large acceleration → large inertia force. Pada harmonic simple jerk secara theory infinite di initial dan akhir (kejutan).',
   rows:[row('vmax','v<sub>max</sub>','Maximum speed','SHM: πhω/(2β) · Cycloidal: 2hω/β',function(v,r){return v.law==0?'π × '+f(v.h)+' × '+f(r.w)+' / (2 × '+f(r.br)+')':'2 × '+f(v.h)+' × '+f(r.w)+' / '+f(r.br);},function(v,r){return v.law==0?PI*v.h*r.w/(2*r.br):2*v.h*r.w/r.br;},'mm/s'),
    row('amax','a<sub>max</sub>','Maximum acceleration','SHM: π²hω²/(2β²) · Cycloidal: 2πhω²/β²',function(v,r){return v.law==0?'π² × '+f(v.h)+' × '+f(r.w)+'² / (2 × '+f(r.br)+'²)':'2π × '+f(v.h)+' × '+f(r.w)+'² / '+f(r.br)+'²';},function(v,r){return v.law==0?PI*PI*v.h*r.w*r.w/(2*r.br*r.br):2*PI*v.h*r.w*r.w/(r.br*r.br);},'mm/s²'),
    row('jmax','j<sub>max</sub>','Maximum jerk','Cycloidal: 4π²hω³/β³',function(v,r){return v.law==0?'infinite (SHM)':'4π² × '+f(v.h)+' × '+f(r.w)+'³ / '+f(r.br)+'³';},function(v,r){return v.law==0?Infinity:4*PI*PI*v.h*Math.pow(r.w,3)/Math.pow(r.br,3);},'mm/s³')]},
  {title:'Pressure angle & radius curvature',hl:['compression'],cap:'Pressure angle <b>φ</b> antara force cam dan direction motion follower.',
   why:'Pressure angle φ = atan( |ds/dθ| / (R<sub>p</sub> + s) ); bila terlalu large follower macet. Radius curvature curve pitch harus lebih large dari radius roller, kalau tidak profile terpotong (undercut). Value dihitung pada 21 point sepanjang langkah rise.',
   rows:[row('pmax','φ<sub>max</sub>','Maximum pressure angle','φ = atan(|s′| / (R<sub>p</sub> + s)), largest value',function(v){return 'dari 21 point sepanjang β';},function(v){return camCalc(v).pmax;},'°'),
    row('rmin','ρ<sub>min</sub>','Minimum radius curvature pitch','ρ = ((R<sub>p</sub>+s)²+s′²)<sup>3/2</sup> / ((R<sub>p</sub>+s)²+2s′²−(R<sub>p</sub>+s)s″)',function(v){return 'smallest value dari 21 point';},function(v){return camCalc(v).rmin;},'mm')]},
  {title:'Spring force menjaga contact',hl:['spring'],cap:'Spring harus menahan inertia force saat follower melambat.',
   why:'Saat pelambatan, inertia force m·a cenderung melepas follower dari cam. Margin = F<sub>o</sub> + k·s + m·a (a negatif saat melambat) harus fixed positif.',
   rows:[row('mg','margin','Margin minimum spring force','F<sub>o</sub> + k·s + m·a / 1000, smallest value',function(v){return f(v.Fo)+' + '+f(v.ks)+'·s + '+f(v.mf)+'·a / 1000';},function(v){return camCalc(v).mg;},'N')]}
 ],
 checks:[
  chk('Pressure angle ≤ 30°',function(v,r){return r.pmax<=30;},function(v,r){return 'φ<sub>max</sub> = '+f(r.pmax)+'°.';}),
  chk('Tidak undercut (ρ > R<sub>r</sub>)',function(v,r){return r.rmin>v.Rr;},function(v,r){return 'ρ<sub>min</sub> = '+f(r.rmin)+' mm, roller '+f(v.Rr)+' mm.';}),
  chk('Follower tidak lompat',function(v,r){return r.mg>0;},function(v,r){return 'Margin spring = '+f(r.mg)+' N.';})
 ],
 conclude:function(v,r,ok){return 'v<sub>max</sub> = <b>'+f(r.vmax)+' mm/s</b>, a<sub>max</sub> = <b>'+f(r.amax/1000)+' m/s²</b>, pressure angle <b>'+f(r.pmax)+'°</b>. '+(ok?'Design cam memenuhi.':'Perbesar basic radius atau tambah spring.');},
 note:'Hanya fase rise, follower translasi dengan roller (offset 0). Contact stress Hertz belum dicek.',
 svg:function(v,r){
  var c=camCalc(v), px=40, py=40, pw=200, ph=90, path='';
  c.pts.forEach(function(p,i){path+=(i?'L':'M')+(px+p[0]*pw)+' '+(py+ph-p[1]/v.h*ph)+' ';});
  var maxa=Math.max.apply(null,c.pts.map(function(p){return Math.abs(p[2]);}))||1, pa='';
  c.pts.forEach(function(p,i){pa+=(i?'L':'M')+(px+p[0]*pw)+' '+(py+ph+60-p[2]/maxa*22)+' ';});
  var ccx=330, ccy=210, Rb=clamp(v.Rb*1.1,30,60), Rr=clamp(v.Rr*1.1,6,16), lift=clamp(v.h*1.2,8,30);
  var fy=ccy-Rb-Rr-lift*0.5;
  return sv('<line class="thin" x1="'+px+'" y1="'+(py+ph)+'" x2="'+(px+pw)+'" y2="'+(py+ph)+'"/><line class="thin" x1="'+px+'" y1="'+py+'" x2="'+px+'" y2="'+(py+ph)+'"/>'+
   G('motion','<path class="dim glow" d="'+path+'" stroke-width="2.6"/>'+T(px+pw+6,py+10,'s','td')+T(px+pw/2,py+ph+14,'θ → β = '+f(v.be)+'°','td','middle')+T(px,py-8,'h = '+f(v.h)+' mm','td'))+
   G('speed','<path class="load glow" d="'+pa+'" stroke-width="2"/>'+T(px+pw+6,py+ph+60,'a','tl')+T(px,py+ph+34,'a<sub>max</sub> = '+f(r.amax/1000)+' m/s²','tl'))+
   '<circle class="fl" cx="'+ccx+'" cy="'+ccy+'" r="'+Rb+'" fill-opacity=".6"/><circle class="ln" cx="'+ccx+'" cy="'+ccy+'" r="4"/>'+
   '<circle class="fl" cx="'+ccx+'" cy="'+(ccy-Rb-Rr)+'" r="'+Rr+'"/>'+
   '<rect class="fl" x="'+(ccx-6)+'" y="'+(ccy-Rb-Rr-Rr-lift-30)+'" width="12" height="'+(lift+30)+'"/>'+
   G('compression','<line class="load glow" x1="'+ccx+'" y1="'+(ccy-Rb-Rr)+'" x2="'+(ccx+26)+'" y2="'+(ccy-Rb-Rr-26*Math.tan(rad(c.pmax)))+'"/><line class="dim" x1="'+ccx+'" y1="'+(ccy-Rb-Rr)+'" x2="'+ccx+'" y2="'+(ccy-Rb-Rr-40)+'" stroke-dasharray="3 3"/>'+T(ccx+34,ccy-Rb-Rr-6,'φ = '+f(c.pmax)+'°','tl'))+
   G('spring','<path class="ln glow" d="M'+(ccx+10)+' '+(ccy-Rb-Rr*2-lift-6)+' l8 6 l-16 6 l16 6 l-16 6 l8 6" fill="none"/>'+T(ccx+26,ccy-Rb-Rr*2-lift+10,'spring','td'))
  );}
});

// =====================================================================
// 25. BATANG TORSI
// =====================================================================
MODULES.push({
 id:'torsion-bar', cat:'Support & spring', title:'Torsion bar spring',
 summary:'Menghitung stiffness, angle of twist, stress, dan energy tersimpan pada torsion bar.',
 concept:'<p>Torsion bar adalah <b>bar straight yang dipuntir</b> sebagai spring — sering dipakai pada suspensi kendaraan. Satu end clamped, end lainnya diberi <b>arm</b> tempat force bekerja. Karena bar hanya mengalami torsion murni, perhitungannya direct: angle of twist sebanding dengan moment dan length, berbanding terbalik dengan torsional stiffness <b>G·J</b>.</p>',
 inputs:[
  {id:'d',label:'Outer diameter d',unit:'mm',value:22,min:1},
  {id:'di',label:'Inner diameter (0 = solid)',unit:'mm',value:0,min:0},
  {id:'L',label:'Effective length L',unit:'mm',value:900,min:1},
  {id:'G',label:'Shear modulus G',unit:'MPa',value:79300,min:1},
  {id:'r',label:'Arm length r',unit:'mm',value:300,min:1},
  {id:'F',label:'Working force F',unit:'N',value:2500,min:0},
  {id:'Ssy',label:'Allowable shear stress',unit:'MPa',value:700,min:1,hint:'Presetting ≈ 700–1000'},
  {id:'thl',label:'Limit angle of twist',unit:'°',value:40,min:1}
 ],
 steps:[
  {title:'Torque dan inertia polar',hl:['load','bar'],cap:'Force <b>F</b> pada arm <b>r</b> memuntir bar.',
   why:'Torque T = F·r. J adalah moment of inertia polar; untuk bar berongga dikurangi bagian dalam.',
   rows:[row('T','T','Torque','T = F · r',function(v){return f(v.F)+' × '+f(v.r);},function(v){return v.F*v.r;},'N·mm'),
    row('J','J','Inertia polar','J = π (d⁴ − d<sub>i</sub>⁴) / 32',function(v){return 'π × ('+f(v.d)+'⁴ − '+f(v.di)+'⁴) / 32';},function(v){return PI*(Math.pow(v.d,4)-Math.pow(v.di,4))/32;},'mm⁴')]},
  {title:'Stiffness & angle of twist',hl:['angle'],cap:'End bar berputar sebesar angle <b>θ</b>.',
   why:'Torsional stiffness k<sub>t</sub> = G·J/L. Angle of twist θ = T/k<sub>t</sub>. Deflection di end arm y = θ·r dan effective stiffness di point load k = F/y.',
   rows:[row('kt','k<sub>t</sub>','Torsional stiffness','k<sub>t</sub> = G·J / L',function(v,r){return f(v.G)+' × '+f(r.J)+' / '+f(v.L);},function(v,r){return v.G*r.J/v.L;},'N·mm/rad'),
    row('th','θ','Angle of twist','θ = T / k<sub>t</sub>',function(v,r){return f(r.T)+' / '+f(r.kt);},function(v,r){return r.T/r.kt;},'rad'),
    row('thd','θ','Angle of twist','θ° = θ · 180/π',function(v,r){return f(r.th)+' × 180/π';},function(v,r){return deg(r.th);},'°'),
    row('y','y','Deflection di end arm','y = θ · r',function(v,r){return f(r.th)+' × '+f(v.r);},function(v,r){return r.th*v.r;},'mm'),
    row('kw','k','Stiffness di point load','k = F / y',function(v,r){return f(v.F)+' / '+f(r.y);},function(v,r){return v.F/r.y;},'N/mm')]},
  {title:'Stress & energy',hl:['cross-section'],cap:'Shear stress terbesar di surface bar.',
   why:'Shear stress torsion τ = 16·T·d / (π (d⁴ − d<sub>i</sub>⁴)). Energy tersimpan sama dengan half moment kali angle.',
   rows:[row('tau','τ','Shear stress','τ = 16·T·d / (π (d⁴ − d<sub>i</sub>⁴))',function(v,r){return '16 × '+f(r.T)+' × '+f(v.d)+' / (π × ('+f(v.d)+'⁴ − '+f(v.di)+'⁴))';},function(v,r){return 16*r.T*v.d/(PI*(Math.pow(v.d,4)-Math.pow(v.di,4)));},'MPa'),
    row('SF','SF','Safety factor','τ<sub>allow</sub> / τ',function(v,r){return f(v.Ssy)+' / '+f(r.tau);},function(v,r){return v.Ssy/r.tau;},'–'),
    row('U','U','Energy tersimpan','U = ½·T·θ / 1000',function(v,r){return '½ × '+f(r.T)+' × '+f(r.th)+' / 1000';},function(v,r){return 0.5*r.T*r.th/1000;},'J')]}
 ],
 checks:[
  chk('Stress aman (SF ≥ 1)',function(v,r){return r.SF>=1;},function(v,r){return 'SF = '+f(r.SF)+'.';}),
  chk('Angle ≤ limit',function(v,r){return r.thd<=v.thl;},function(v,r){return 'θ = '+f(r.thd)+'° ≤ '+f(v.thl)+'°.';})
 ],
 conclude:function(v,r,ok){return 'Stiffness di point load <b>'+f(r.kw)+' N/mm</b>, angle of twist <b>'+f(r.thd)+'°</b>, stress <b>'+f(r.tau)+' MPa</b>, energy <b>'+f(r.U)+' J</b>. '+(ok?'Memenuhi.':'Perbesar diameter atau perpanjang bar.');},
 note:'Concentration stress di end (serrasi/heksagon) dan fatigue belum dicek; presetting menambah life.',
 svg:function(v,r){
  var x0=60,x1=300,y=140,hh=clamp(v.d*1.2,14,34), tw=clamp(r.thd,3,40), s='';
  for(var k=1;k<=7;k++){var x=x0+k*(x1-x0)/8, off=k/8*tw; s+='<line class="ln" x1="'+x+'" y1="'+(y-hh/2)+'" x2="'+(x+off*0.25)+'" y2="'+(y+hh/2)+'" opacity=".5"/>';}
  var a=rad(Math.min(r.thd,45)), lx=x1+56*Math.cos(a), ly=y-56*Math.sin(a)+56*0;
  return sv('<rect class="hatch" x="'+(x0-26)+'" y="'+(y-48)+'" width="26" height="96"/><rect class="fl glow" x="'+x0+'" y="'+(y-hh/2)+'" width="'+(x1-x0)+'" height="'+hh+'" fill-opacity=".6"/>'+s+
   '<line class="ln" x1="'+x1+'" y1="'+y+'" x2="'+x1+'" y2="'+(y-80)+'" stroke-width="3"/><line class="thin" x1="'+x1+'" y1="'+y+'" x2="'+x1+'" y2="'+(y+80)+'"/>'+
   '<line class="ln" x1="'+x1+'" y1="'+y+'" x2="'+(x1+Math.sin(a)*80)+'" y2="'+(y-Math.cos(a)*80)+'" stroke-width="3" opacity="0"/>'+
   G('load',AL(x1+70,y-80,x1+70,y-24)+T(x1+78,y-60,'F = '+f(v.F)+' N','tl')+'<line class="ln" x1="'+x1+'" y1="'+(y-80)+'" x2="'+(x1+70)+'" y2="'+(y-80)+'" stroke-width="3"/>'+AD(x1,y-96,x1+70,y-96)+T(x1+35,y-102,'r','td','middle'))+
   G('bar',AD(x0,y+hh/2+26,x1,y+hh/2+26)+T((x0+x1)/2,y+hh/2+42,'L = '+f(v.L)+' mm','td','middle'))+
   G('angle','<path class="load glow" d="M'+(x1+28)+' '+(y-8)+' A30 30 0 0 0 '+(x1+28*Math.cos(a))+' '+(y-28*Math.sin(a))+'" marker-end="url(#al)"/>'+T(x1+36,y+30,'θ = '+f(r.thd)+'°','tl'))+
   G('cross-section','<circle class="hatch glow" cx="360" cy="230" r="'+clamp(v.d*0.9,12,28)+'"/>'+T(360,276,'τ = '+f(r.tau)+' MPa','tl','middle'))
  );}
});

// =====================================================================
// 26. ULIR DAYA
// =====================================================================
var THR=[['Rectangular (square)',0],['ACME 29°',14.5],['Trapesium ISO 30°',15]];
MODULES.push({
 id:'power-screw', cat:'Joints', title:'Power screw',
 summary:'Menghitung torque, efficiency, stress, bearing nut, dan buckling pada thread drive.',
 concept:'<p>Power screw (dongkrak, ragum, drive linear) mengubah <b>speed menjadi motion straight</b> dengan large force. Thread bekerja seperti inclined plane yang membelit cylinder: <b>lead angle λ</b> menentukan efficiency dan apakah thread <b>self-locking</b> (tidak turun sendiri). Perhitungannya: torque, stress pada bar, pressure pada thread nut, dan <b>buckling</b> bila bar length.</p>',
 inputs:[
  {id:'th',label:'Type thread',unit:'',value:2,options:THR.map(function(x,i){return {label:x[0],value:i};})},
  {id:'d',label:'Nominal diameter d',unit:'mm',value:36,min:5},
  {id:'p',label:'Pitch p',unit:'mm',value:6,min:.5},
  {id:'ns',label:'Number of threads (start)',unit:'–',value:1,min:1},
  {id:'F',label:'Axial load F',unit:'N',value:20000,min:0},
  {id:'mu',label:'Friction thread',unit:'–',value:0.15,min:.02},
  {id:'muc',label:'Friction collar',unit:'–',value:0.12,min:0},
  {id:'rc',label:'Radius mean collar',unit:'mm',value:25,min:0},
  {id:'H',label:'Nut height H',unit:'mm',value:50,min:1},
  {id:'wr',label:'Thickness root thread (fraction pitch)',unit:'–',value:0.65,min:.3},
  {id:'Sy',label:'Yield shaft S<sub>y</sub>',unit:'MPa',value:350,min:1},
  {id:'pa',label:'Allowable bearing nut',unit:'MPa',value:12,min:1},
  {id:'Lc',label:'Free length compression',unit:'mm',value:500,min:1},
  {id:'Kc',label:'End factor K',unit:'–',value:2,min:.5,hint:'1 sendi-sendi · 0,5 clamp-clamp · 2 clamp-free'},
  {id:'E',label:'Modulus E',unit:'MPa',value:207000,min:1},
  {id:'n',label:'Speed thread',unit:'rpm',value:100,min:0}
 ],
 steps:[
  {title:'Geometry thread',hl:['geometry'],cap:'Mean diameter d<sub>m</sub> dan root d<sub>r</sub> dipakai dalam calculation.',
   why:'Lead l adalah motion axial per satu speed = number of start × pitch. Mean diameter dan root mendekati d − p/2 dan d − p.',
   rows:[row('al','α','Half angle thread','data type thread',function(v){return THR[v.th][0]+' → '+f(THR[v.th][1])+'°';},function(v){return THR[v.th][1];},'°'),
    row('l','l','Lead','l = n<sub>s</sub> · p',function(v){return f(v.ns)+' × '+f(v.p);},function(v){return v.ns*v.p;},'mm'),
    row('dm','d<sub>m</sub>','Mean diameter','d − p/2',function(v){return f(v.d)+' − '+f(v.p)+'/2';},function(v){return v.d-v.p/2;},'mm'),
    row('dr','d<sub>r</sub>','Root diameter','d − p',function(v){return f(v.d)+' − '+f(v.p);},function(v){return v.d-v.p;},'mm'),
    row('sec','sec α','Angle factor','1 / cos α',function(v,r){return '1 / cos '+f(r.al)+'°';},function(v,r){return 1/Math.cos(rad(r.al));},'–')]},
  {title:'Torque & efficiency',hl:['torque'],cap:'Torque menggerakkan thread dan melawan friction collar.',
   why:'Torque raising load T<sub>u</sub> = F·d<sub>m</sub>/2 · (l + π μ d<sub>m</sub> sec α) / (π d<sub>m</sub> − μ l sec α) + F μ<sub>c</sub> r<sub>c</sub>. Menurunkan: tanda l dibalik. Efficiency η = F·l / (2π·T<sub>u</sub>).',
   rows:[row('Tu','T<sub>rise</sub>','Torque raising','T = F·d<sub>m</sub>/2·(l+πμd<sub>m</sub>secα)/(πd<sub>m</sub>−μl secα) + F μ<sub>c</sub> r<sub>c</sub>',function(v,r){return f(v.F)+' × '+f(r.dm)+'/2 × ('+f(r.l)+' + π×'+f(v.mu)+'×'+f(r.dm)+'×'+f(r.sec)+') / (π×'+f(r.dm)+' − '+f(v.mu)+'×'+f(r.l)+'×'+f(r.sec)+') + '+f(v.F)+'×'+f(v.muc)+'×'+f(v.rc);},function(v,r){return v.F*r.dm/2*(r.l+PI*v.mu*r.dm*r.sec)/(PI*r.dm-v.mu*r.l*r.sec)+v.F*v.muc*v.rc;},'N·mm'),
    row('Tl','T<sub>turun</sub>','Torque menurunkan','tanda l dibalik',function(v,r){return 'formula yang sama dengan (πμd<sub>m</sub>secα − l)';},function(v,r){return v.F*r.dm/2*(PI*v.mu*r.dm*r.sec-r.l)/(PI*r.dm+v.mu*r.l*r.sec)+v.F*v.muc*v.rc;},'N·mm'),
    row('eta','η','Efficiency','η = F·l / (2π·T<sub>rise</sub>)',function(v,r){return f(v.F)+' × '+f(r.l)+' / (2π × '+f(r.Tu)+')';},function(v,r){return v.F*r.l/(2*PI*r.Tu);},'–'),
    row('Pw','P','Power drive','T·ω / 1000',function(v,r){return f(r.Tu/1000)+' × 2π × '+f(v.n)+'/60';},function(v,r){return r.Tu/1000*2*PI*v.n/60;},'W')]},
  {title:'Stress pada bar thread',hl:['bar'],cap:'Bar menahan compression dan torsion sekaligus.',
   why:'Axial stress dan shear torsion dihitung pada root diameter, lalu digabung menjadi von Mises stress.',
   rows:[row('sg','σ','Axial stress','4F / (π d<sub>r</sub>²)',function(v,r){return '4 × '+f(v.F)+' / (π × '+f(r.dr)+'²)';},function(v,r){return 4*v.F/(PI*r.dr*r.dr);},'MPa'),
    row('tg','τ','Shear torsion','16 T / (π d<sub>r</sub>³)',function(v,r){return '16 × '+f(r.Tu)+' / (π × '+f(r.dr)+'³)';},function(v,r){return 16*r.Tu/(PI*Math.pow(r.dr,3));},'MPa'),
    row('sv','σ<sub>vm</sub>','Von Mises stress','√(σ² + 3τ²)',function(v,r){return '√('+f(r.sg)+'² + 3 × '+f(r.tg)+'²)';},function(v,r){return Math.sqrt(r.sg*r.sg+3*r.tg*r.tg);},'MPa'),
    row('SF1','SF','Safety factor','S<sub>y</sub> / σ<sub>vm</sub>',function(v,r){return f(v.Sy)+' / '+f(r.sv);},function(v,r){return v.Sy/r.sv;},'–')]},
  {title:'Thread pada nut',hl:['nut'],cap:'Load dibagi pada beberapa thread sepanjang nut height.',
   why:'Number of threads yang memikul load n<sub>t</sub> = H/p. Pressure bearing thread dan shear root thread diperiksa.',
   rows:[row('nt','n<sub>t</sub>','Thread menahan load','H / p',function(v){return f(v.H)+' / '+f(v.p);},function(v){return v.H/v.p;},'–'),
    row('pb','p<sub>br</sub>','Pressure bearing thread','2F / (π d<sub>m</sub> n<sub>t</sub> p)',function(v,r){return '2 × '+f(v.F)+' / (π × '+f(r.dm)+' × '+f(r.nt)+' × '+f(v.p)+')';},function(v,r){return 2*v.F/(PI*r.dm*r.nt*v.p);},'MPa'),
    row('ts','τ<sub>root</sub>','Shear root thread','F / (π d<sub>r</sub> n<sub>t</sub> w<sub>r</sub> p)',function(v,r){return f(v.F)+' / (π × '+f(r.dr)+' × '+f(r.nt)+' × '+f(v.wr)+' × '+f(v.p)+')';},function(v,r){return v.F/(PI*r.dr*r.nt*v.wr*v.p);},'MPa')]},
  {title:'Buckling bar',hl:['buckling'],cap:'Bar langsing dapat buckling sebelum yield.',
   why:'Slenderness λ = K·L / (d<sub>r</sub>/4). Jika λ large → Euler; jika small → Johnson. Safety factor buckling disarankan ≥ 3.',
   rows:[row('lam','λ','Slenderness','K·L / (d<sub>r</sub>/4)',function(v,r){return f(v.Kc)+' × '+f(v.Lc)+' / ('+f(r.dr)+'/4)';},function(v,r){return v.Kc*v.Lc/(r.dr/4);},'–'),
    row('lc','λ<sub>c</sub>','Slenderness limit','√(2π²E / S<sub>y</sub>)',function(v){return '√(2π² × '+f(v.E)+' / '+f(v.Sy)+')';},function(v){return Math.sqrt(2*PI*PI*v.E/v.Sy);},'–'),
    row('Fcr','F<sub>cr</sub>','Critical load','Euler: π²E·I/(K L)² · Johnson: A·S<sub>y</sub>(1 − S<sub>y</sub>λ²/(4π²E))',function(v,r){return r.lam>=r.lc?'Euler':'Johnson';},function(v,r){return r.lam>=r.lc?PI*PI*v.E*PI*Math.pow(r.dr,4)/64/Math.pow(v.Kc*v.Lc,2):PI*r.dr*r.dr/4*v.Sy*(1-v.Sy*r.lam*r.lam/(4*PI*PI*v.E));},'N'),
    row('nb','SF<sub>buckling</sub>','Safety factor buckling','F<sub>cr</sub> / F',function(v,r){return f(r.Fcr)+' / '+f(v.F);},function(v,r){return r.Fcr/v.F;},'–')]}
 ],
 checks:[
  chk('Shaft aman (SF ≥ 2)',function(v,r){return r.SF1>=2;},function(v,r){return 'SF = '+f(r.SF1)+'.';}),
  chk('Bearing thread ≤ allowable',function(v,r){return r.pb<=v.pa;},function(v,r){return 'p = '+f(r.pb)+' ≤ '+f(v.pa)+' MPa.';}),
  chk('Buckling aman (SF ≥ 3)',function(v,r){return r.nb>=3;},function(v,r){return 'SF buckling = '+f(r.nb)+'.';}),
  chk('Self-locking',function(v,r){return Math.PI*v.mu*r.dm*r.sec>r.l;},function(v,r){return Math.PI*v.mu*r.dm*r.sec>r.l?'Thread self-locking (tidak turun sendiri) — jangan diandalkan bila ada vibration.':'Thread TIDAK self-locking; perlu brake/penahan load.';})
 ],
 conclude:function(v,r,ok){return 'Torque raising <b>'+f(r.Tu/1000)+' N·m</b>, efficiency <b>'+f(r.eta)+'</b>, SF buckling <b>'+f(r.nb)+'</b>. '+(ok?'Memenuhi.':'Periksa butir yang gagal.');},
 note:'Fatigue thread dan keausan nut belum dicek; thread single sebagai approximation.',
 svg:function(v,r){
  var cx=210, w=clamp(v.d*1.4,26,46), s='';
  for(var y=100;y<=260;y+=14) s+='<line class="ln" x1="'+(cx-w/2)+'" y1="'+y+'" x2="'+(cx+w/2)+'" y2="'+(y+6)+'"/>';
  var nutTop=180;
  return sv('<rect class="fl" x="'+(cx-w/2)+'" y="60" width="'+w+'" height="214" fill-opacity=".4"/>'+s+
   '<rect class="fl" x="130" y="48" width="160" height="12"/><rect class="hatch" x="'+(cx-w/2-22)+'" y="'+nutTop+'" width="'+(w+44)+'" height="'+clamp(v.H*0.9,24,60)+'" fill-opacity=".8"/>'+
   '<rect class="hatch" x="110" y="276" width="200" height="12"/>'+
   G('load',AL(cx,10,cx,46)+T(cx+8,24,'F = '+f(v.F)+' N','tl'))+
   G('torque','<path class="load glow" d="M'+(cx-w/2-30)+' 120 A'+(w/2+30)+' 12 0 0 0 '+(cx+w/2+30)+' 120" marker-end="url(#al)"/>'+T(cx,142,'T = '+f(r.Tu/1000)+' N·m','tl','middle'))+
   G('geometry',AD(cx-w/2,92,cx+w/2,92)+T(cx+w/2+8,90,'d','td')+AD(cx+w/2+30,100,cx+w/2+30,114)+T(cx+w/2+36,112,'p','td')+T(cx+w/2+30,128,'λ = '+f(deg(Math.atan(r.l/(PI*r.dm))))+'°','td'))+
   G('nut',AD(cx+w/2+34,nutTop,cx+w/2+34,nutTop+clamp(v.H*0.9,24,60))+T(cx+w/2+42,nutTop+24,'H','td'))+
   G('bar',T(cx-w/2-8,240,'σ<sub>vm</sub> = '+f(r.sv)+' MPa','tl','end'))+
   G('buckling','<path class="dim glow" d="M'+(cx-w/2-30)+' 62 q-14 110 0 214" stroke-dasharray="5 3"/>'+T(cx-w/2-38,170,'L<sub>c</sub>','td','end'))
  );}
});

// =====================================================================
// 27. POROS ENGKOL
// =====================================================================
MODULES.push({
 id:'crankshaft', cat:'Basic calculation', title:'Crankshaft (center crank)',
 summary:'Memeriksa crankpin, web, dan journal crankshaft satu throw pada dua case load.',
 concept:'<p>Crankshaft mengubah <b>motion alternating piston</b> menjadi speed. Ada dua case load penting: (1) <b>Crank di top dead center (TDC)</b> — maximum gas force, tidak ada torque, bagian ditahan <b>bending</b>; (2) <b>Maximum torque</b> — force lebih small tetapi inclined crank sehingga timbul torque dan bending bersama. Setiap bagian (<b>crankpin, web, journal</b>) diperiksa terpisah.</p>',
 inputs:[
  {id:'D',label:'Cylinder diameter',unit:'mm',value:100,min:10},
  {id:'pm',label:'Max gas pressure',unit:'MPa',value:4,min:0},
  {id:'p2',label:'Pressure pada max torque',unit:'MPa',value:1.5,min:0},
  {id:'th',label:'Crank angle (case 2)',unit:'°',value:30,min:1},
  {id:'r',label:'Radius crank r',unit:'mm',value:60,min:1},
  {id:'nl',label:'Ratio l/r',unit:'–',value:4,min:2},
  {id:'dp',label:'Crankpin diameter',unit:'mm',value:60,min:5},
  {id:'lp',label:'Length crankpin',unit:'mm',value:70,min:5},
  {id:'dj',label:'Journal diameter',unit:'mm',value:60,min:5},
  {id:'lc',label:'Bearing length utama',unit:'mm',value:80,min:5},
  {id:'w',label:'Web width',unit:'mm',value:90,min:5},
  {id:'tw',label:'Web thickness',unit:'mm',value:35,min:5},
  {id:'Sy',label:'Yield material',unit:'MPa',value:450,min:1},
  {id:'SF',label:'Safety factor',unit:'–',value:3,min:1},
  {id:'pba',label:'Allowable pressure bearing pin',unit:'MPa',value:8,min:1}
 ],
 steps:[
  {title:'Gas force & reaction bearing (case 1)',hl:['load'],cap:'Gas force menekan crank straight ke bawah di top dead center (TDC).',
   why:'Gas force = pressure × area piston. Untuk crank center, force terbagi dua pada kedua bearing.',
   rows:[row('Fp','F<sub>p</sub>','Gas force','π D² p<sub>m</sub> / 4',function(v){return 'π × '+f(v.D)+'² × '+f(v.pm)+' / 4';},function(v){return PI*v.D*v.D*v.pm/4;},'N'),
    row('R1','R₁','Reaction tiap bearing','F<sub>p</sub> / 2',function(v,r){return f(r.Fp)+' / 2';},function(v,r){return r.Fp/2;},'N'),
    row('b','b','Distance bearing ke pin','l<sub>c</sub>/2 + t<sub>w</sub> + l<sub>p</sub>/2',function(v){return f(v.lc)+'/2 + '+f(v.tw)+' + '+f(v.lp)+'/2';},function(v){return v.lc/2+v.tw+v.lp/2;},'mm'),
    row('sa','σ<sub>allow</sub>','Allowable bending','S<sub>y</sub> / SF',function(v){return f(v.Sy)+' / '+f(v.SF);},function(v){return v.Sy/v.SF;},'MPa'),
    row('ta','τ<sub>allow</sub>','Allowable shear','S<sub>y</sub> / (2 SF)',function(v){return f(v.Sy)+' / (2 × '+f(v.SF)+')';},function(v){return v.Sy/(2*v.SF);},'MPa')]},
  {title:'Crankpin',hl:['pin'],cap:'Crankpin berperilaku seperti beam dibebani di center dan ditumpu pada web.',
   why:'Bearing pressure p = F / (d<sub>p</sub>·l<sub>p</sub>); bending moment M = F·l<sub>p</sub>/4; minimum diameter dari allowable bending stress.',
   rows:[row('pb','p<sub>b</sub>','Bearing pressure pin','F<sub>p</sub> / (d<sub>p</sub> l<sub>p</sub>)',function(v,r){return f(r.Fp)+' / ('+f(v.dp)+' × '+f(v.lp)+')';},function(v,r){return r.Fp/(v.dp*v.lp);},'MPa'),
    row('Mp','M<sub>p</sub>','Crankpin moment','F<sub>p</sub> l<sub>p</sub> / 4',function(v,r){return f(r.Fp)+' × '+f(v.lp)+' / 4';},function(v,r){return r.Fp*v.lp/4;},'N·mm'),
    row('sp','σ<sub>p</sub>','Bending stress pin','32 M<sub>p</sub> / (π d<sub>p</sub>³)',function(v,r){return '32 × '+f(r.Mp)+' / (π × '+f(v.dp)+'³)';},function(v,r){return 32*r.Mp/(PI*Math.pow(v.dp,3));},'MPa'),
    row('dpm','d<sub>p,min</sub>','Minimum diameter pin','(32 M<sub>p</sub> / (π σ<sub>allow</sub>))<sup>1/3</sup>',function(v,r){return '(32 × '+f(r.Mp)+' / (π × '+f(r.sa)+'))<sup>1/3</sup>';},function(v,r){return Math.cbrt(32*r.Mp/(PI*r.sa));},'mm')]},
  {title:'Web',hl:['web'],cap:'Web mengalami compression direct dan bending.',
   why:'Reaction R₁ pada arm (b − l<sub>c</sub>/2 − t<sub>w</sub>/2) menimbulkan moment. Stress = compression direct R₁/(w·t<sub>w</sub>) + bending 6 M<sub>w</sub>/(w·t<sub>w</sub>²).',
   rows:[row('Mw','M<sub>w</sub>','Web moment','R₁ (b − l<sub>c</sub>/2 − t<sub>w</sub>/2)',function(v,r){return f(r.R1)+' × ('+f(r.b)+' − '+f(v.lc/2)+' − '+f(v.tw/2)+')';},function(v,r){return r.R1*(r.b-v.lc/2-v.tw/2);},'N·mm'),
    row('sw','σ<sub>web</sub>','Stress web','R₁/(w t<sub>w</sub>) + 6M<sub>w</sub>/(w t<sub>w</sub>²)',function(v,r){return f(r.R1)+'/('+f(v.w)+'×'+f(v.tw)+') + 6×'+f(r.Mw)+'/('+f(v.w)+'×'+f(v.tw)+'²)';},function(v,r){return r.R1/(v.w*v.tw)+6*r.Mw/(v.w*v.tw*v.tw);},'MPa')]},
  {title:'Journal utama',hl:['journal'],cap:'Journal menahan bending akibat reaction bearing.',
   why:'Bending moment pada root journal M<sub>j</sub> = R₁(b − l<sub>c</sub>/2).',
   rows:[row('Mj','M<sub>j</sub>','Journal moment','R₁ (b − l<sub>c</sub>/2)',function(v,r){return f(r.R1)+' × ('+f(r.b)+' − '+f(v.lc/2)+')';},function(v,r){return r.R1*(r.b-v.lc/2);},'N·mm'),
    row('sj','σ<sub>j</sub>','Bending stress journal','32 M<sub>j</sub> / (π d<sub>j</sub>³)',function(v,r){return '32 × '+f(r.Mj)+' / (π × '+f(v.dj)+'³)';},function(v,r){return 32*r.Mj/(PI*Math.pow(v.dj,3));},'MPa')]},
  {title:'Case 2: maximum torque',hl:['torque'],cap:'Inclined crank → ada torque dan bending sekaligus.',
   why:'Connecting rod angle φ dari sin φ = sin θ / (l/r). Gas force pada angle itu diuraikan menjadi tangential F<sub>t</sub> (menghasilkan torque) dan radial F<sub>r</sub>. Journal diameter dari equivalent moment.',
   rows:[row('phi','φ','Angle bar','asin( sin θ / (l/r) )',function(v){return 'asin( sin '+f(v.th)+'° / '+f(v.nl)+' )';},function(v){return deg(Math.asin(Math.sin(rad(v.th))/v.nl));},'°'),
    row('F2','F<sub>p2</sub>','Gas force pada angle θ','π D² p₂ / 4',function(v){return 'π × '+f(v.D)+'² × '+f(v.p2)+' / 4';},function(v){return PI*v.D*v.D*v.p2/4;},'N'),
    row('Ft','F<sub>t</sub>','Tangential force','F<sub>p2</sub> sin(θ+φ) / cos φ',function(v,r){return f(r.F2)+' × sin('+f(v.th)+'°+'+f(r.phi)+'°) / cos '+f(r.phi)+'°';},function(v,r){return r.F2*Math.sin(rad(v.th+r.phi))/Math.cos(rad(r.phi));},'N'),
    row('Fr','F<sub>r</sub>','Radial force','F<sub>p2</sub> cos(θ+φ) / cos φ',function(v,r){return f(r.F2)+' × cos('+f(v.th)+'°+'+f(r.phi)+'°) / cos '+f(r.phi)+'°';},function(v,r){return r.F2*Math.cos(rad(v.th+r.phi))/Math.cos(rad(r.phi));},'N'),
    row('T','T','Torque shaft','F<sub>t</sub>·r / 1000',function(v,r){return f(r.Ft)+' × '+f(v.r)+' / 1000';},function(v,r){return r.Ft*v.r/1000;},'N·m'),
    row('M2','M','Bending moment journal','(F<sub>r</sub>/2)(b − l<sub>c</sub>/2)',function(v,r){return '('+f(r.Fr)+'/2) × ('+f(r.b)+' − '+f(v.lc/2)+')';},function(v,r){return r.Fr/2*(r.b-v.lc/2);},'N·mm'),
    row('Me','M<sub>e</sub>','Equivalent moment','√(M² + T²)',function(v,r){return '√('+f(r.M2)+'² + ('+f(r.T*1000)+')²)';},function(v,r){return Math.sqrt(r.M2*r.M2+Math.pow(r.T*1000,2));},'N·mm'),
    row('dmin','d<sub>j,min</sub>','Journal minimum diameter','(16 M<sub>e</sub> / (π τ<sub>allow</sub>))<sup>1/3</sup>',function(v,r){return '(16 × '+f(r.Me)+' / (π × '+f(r.ta)+'))<sup>1/3</sup>';},function(v,r){return Math.cbrt(16*r.Me/(PI*r.ta));},'mm')]}
 ],
 checks:[
  chk('Bearing pressure pin',function(v,r){return r.pb<=v.pba;},function(v,r){return 'p = '+f(r.pb)+' ≤ '+f(v.pba)+' MPa.';}),
  chk('Crankpin',function(v,r){return r.sp<=r.sa;},function(v,r){return 'σ = '+f(r.sp)+' ≤ '+f(r.sa)+' MPa.';}),
  chk('Web',function(v,r){return r.sw<=r.sa;},function(v,r){return 'σ = '+f(r.sw)+' ≤ '+f(r.sa)+' MPa.';}),
  chk('Journal',function(v,r){return r.sj<=r.sa&&v.dj>=r.dmin;},function(v,r){return 'σ = '+f(r.sj)+' MPa; d = '+f(v.dj)+' ≥ d<sub>min</sub> = '+f(r.dmin)+' mm.';})
 ],
 conclude:function(v,r,ok){return 'Gas force <b>'+f(r.Fp)+' N</b>; stress pin <b>'+f(r.sp)+'</b>, web <b>'+f(r.sw)+'</b>, journal <b>'+f(r.sj)+' MPa</b>; max torque <b>'+f(r.T)+' N·m</b>. '+(ok?'Semua bagian memenuhi.':'Perbesar bagian yang berstatus gagal.');},
 note:'Crank center, static load peak. Inertia force, fatigue, dan fillet belum diperhitungkan.',
 svg:function(v,r){
  var x0=30, yS=190, sc=clamp(300/(v.lc*2+v.tw*2+v.lp),0.6,1.2), jl=v.lc*sc*0.5, tw=v.tw*sc*0.7, lp=v.lp*sc*0.7, rr=clamp(v.r*1.0,40,70);
  var xa=x0, xb=xa+jl, xc=xb+tw, xd=xc+lp, xe=xd+tw, xf=xe+jl;
  var dj=clamp(v.dj*0.8,22,40), dp=clamp(v.dp*0.8,22,40);
  return sv('<rect class="fl" x="'+xa+'" y="'+(yS-dj/2)+'" width="'+jl+'" height="'+dj+'"/><rect class="fl" x="'+xe+'" y="'+(yS-dj/2)+'" width="'+jl+'" height="'+dj+'"/>'+
   G('journal','<rect class="fl glow" x="'+xa+'" y="'+(yS-dj/2)+'" width="'+jl+'" height="'+dj+'" fill-opacity=".6"/><rect class="fl glow" x="'+xe+'" y="'+(yS-dj/2)+'" width="'+jl+'" height="'+dj+'" fill-opacity=".6"/>'+T(xa,yS+dj/2+18,'journal d = '+f(v.dj),'td')+
     AL(xa+jl/2,yS+dj/2+50,xa+jl/2,yS+dj/2+4)+AL(xe+jl/2,yS+dj/2+50,xe+jl/2,yS+dj/2+4)+T(xa+jl/2+6,yS+dj/2+48,'R₁','tl'))+
   G('web','<rect class="fl glow" x="'+xb+'" y="'+(yS-rr-10)+'" width="'+tw+'" height="'+(rr+10+dj/2)+'" fill-opacity=".6"/><rect class="fl glow" x="'+xd+'" y="'+(yS-rr-10)+'" width="'+tw+'" height="'+(rr+10+dj/2)+'" fill-opacity=".6"/>'+T(xb-4,yS+dj/2+36,'web t = '+f(v.tw),'td','end'))+
   G('pin','<rect class="fl glow" x="'+xc+'" y="'+(yS-rr-dp/2)+'" width="'+lp+'" height="'+dp+'"/>'+AD(xc,yS-rr-dp/2-12,xc+lp,yS-rr-dp/2-12)+T(xc+lp/2,yS-rr-dp/2-18,'l<sub>p</sub>','td','middle')+T(xc+lp+6,yS-rr+4,'pin d = '+f(v.dp),'td'))+
   G('load',AL((xc+xd)/2,yS-rr-dp/2-70,(xc+xd)/2,yS-rr-dp/2-18)+T((xc+xd)/2+8,yS-rr-dp/2-56,'F<sub>p</sub> = '+f(r.Fp)+' N','tl'))+
   G('torque','<path class="load glow" d="M'+(xf+16)+' '+(yS-26)+' A18 26 0 1 1 '+(xf+16)+' '+(yS+26)+'" marker-end="url(#al)"/>'+T(xf+34,yS-30,'T = '+f(r.T)+' N·m','tl'))
  );}
});

// =====================================================================
// 28. RODA GILA
// =====================================================================
MODULES.push({
 id:'flywheel', cat:'Basic calculation', title:'Flywheel',
 summary:'Menghitung inertia yang dibutuhkan, dimensions flywheel, dan stress akibat speed.',
 concept:'<p>Flywheel adalah <b>penampung energy</b>. Saat power machine berfluktuasi (misalnya piston satu cylinder), flywheel menyerap energy berlebih dan melepasnya kembali sehingga speed stabil. Ukurannya ditentukan oleh <b>fluctuation energy ΔE</b> dan <b>fluctuation coefficient C<sub>s</sub></b> yang diizinkan: I = ΔE / (C<sub>s</sub>·ω²). Material harus mampu menahan <b>centrifugal stress</b>.</p>',
 inputs:[
  {id:'P',label:'Mean power',unit:'kW',value:10,min:0},
  {id:'n',label:'Mean speed',unit:'rpm',value:1000,min:1},
  {id:'ncyc',label:'Revolutions per cycle',unit:'rev',value:2,min:1,hint:'4-langkah = 2'},
  {id:'q',label:'Fluctuation ΔE / E cycle',unit:'–',value:1,min:.05,hint:'Dari area diagram torque'},
  {id:'Cs',label:'Fluctuation coefficient C<sub>s</sub>',unit:'–',value:0.05,min:.001},
  {id:'ty',label:'Type',unit:'',value:0,options:[{label:'Ring thin (rim)',value:0},{label:'Disc solid',value:1}]},
  {id:'Dm',label:'Diameter rim / disc',unit:'mm',value:500,min:50},
  {id:'b',label:'Axial width rim',unit:'mm',value:80,min:5},
  {id:'rho',label:'Mass type',unit:'kg/m³',value:7200,min:100},
  {id:'sa',label:'Allowable stress',unit:'MPa',value:20,min:1,hint:'Cast iron ≈ 15–25'},
  {id:'nu',label:'Poisson ν',unit:'–',value:0.3,min:.1}
 ],
 steps:[
  {title:'Energy per cycle & fluctuation',hl:['energy'],cap:'Energy per cycle dikali fraction fluctuation = energy yang harus disimpan.',
   why:'Mean torque dari power; energy per cycle = T × 2π × revolutions per cycle. Fluctuation ΔE dibaca dari diagram torque (di sini sebagai fraction q).',
   rows:[row('w','ω','Angular velocity','2π n / 60',function(v){return '2π × '+f(v.n)+' / 60';},function(v){return 2*PI*v.n/60;},'rad/s'),
    row('Tm','T<sub>m</sub>','Mean torque','9549 P / n',function(v){return '9549 × '+f(v.P)+' / '+f(v.n);},function(v){return 9549*v.P/v.n;},'N·m'),
    row('Ec','E<sub>cycle</sub>','Energy per cycle','T<sub>m</sub>·2π·n<sub>cyc</sub>',function(v,r){return f(r.Tm)+' × 2π × '+f(v.ncyc);},function(v,r){return r.Tm*2*PI*v.ncyc;},'J'),
    row('dE','ΔE','Fluctuation energy','q · E<sub>cycle</sub>',function(v,r){return f(v.q)+' × '+f(r.Ec);},function(v,r){return v.q*r.Ec;},'J')]},
  {title:'Inertia yang dibutuhkan',hl:['energy'],cap:'Large inertia → speed lebih stabil.',
   why:'I = ΔE / (C<sub>s</sub>·ω²). Fluctuation coefficient C<sub>s</sub> adalah ratio variasi speed terhadap mean speed.',
   rows:[row('I','I','Inertia','I = ΔE / (C<sub>s</sub> ω²)',function(v,r){return f(r.dE)+' / ('+f(v.Cs)+' × '+f(r.w)+'²)';},function(v,r){return r.dE/(v.Cs*r.w*r.w);},'kg·m²')]},
  {title:'Dimensions flywheel',hl:['geometry'],cap:'Mass dan thickness dihitung dari inertia dan diameter.',
   why:'Rim thin: I ≈ m·(D/2)². Disc solid: I = ½·m·(D/2)². Volume dari mass/mass type, lalu thickness dari volume dan width.',
   rows:[row('m','m','Mass','rim: I/(D/2)² · disc: 2I/(D/2)²',function(v,r){return (v.ty==0?'':'2 × ')+f(r.I)+' / ('+f(v.Dm)+'/2000)²';},function(v,r){return (v.ty==0?1:2)*r.I/Math.pow(v.Dm/2000,2);},'kg'),
    row('vol','V','Volume material','m / ρ × 10⁹',function(v,r){return f(r.m)+' / '+f(v.rho)+' × 10⁹';},function(v,r){return r.m/v.rho*1e9;},'mm³'),
    row('tt','t','Radial thickness rim / axial thickness disc','rim: V/(π D b) · disc: V/(π (D/2)²)',function(v,r){return v.ty==0?f(r.vol)+' / (π × '+f(v.Dm)+' × '+f(v.b)+')':f(r.vol)+' / (π × ('+f(v.Dm)+'/2)²)';},function(v,r){return v.ty==0?r.vol/(PI*v.Dm*v.b):r.vol/(PI*Math.pow(v.Dm/2,2));},'mm')]},
  {title:'Centrifugal stress',hl:['stress'],cap:'Centrifugal force menarik rim ke direction outer.',
   why:'Rim thin: σ = ρ·v². Disc solid: σ = (3+ν)/8·ρ·v². Burst speed ≈ n·√SF.',
   rows:[row('v','v','Peripheral speed','ω·D/2000',function(v,r){return f(r.w)+' × '+f(v.Dm)+' / 2000';},function(v,r){return r.w*v.Dm/2000;},'m/s'),
    row('sg','σ','Maximum stress','rim: ρ v² · disc: (3+ν)/8·ρ v²',function(v,r){return (v.ty==0?'':'(3+'+f(v.nu)+')/8 × ')+f(v.rho)+' × '+f(r.v)+'² / 10⁶';},function(v,r){return (v.ty==0?1:(3+v.nu)/8)*v.rho*r.v*r.v/1e6;},'MPa'),
    row('SF','SF','Safety factor','σ<sub>allow</sub> / σ',function(v,r){return f(v.sa)+' / '+f(r.sg);},function(v,r){return v.sa/r.sg;},'–'),
    row('nb','n<sub>meledak</sub>','Burst speed (estimate)','n·√SF',function(v,r){return f(v.n)+' × √'+f(r.SF);},function(v,r){return v.n*Math.sqrt(r.SF);},'rpm')]}
 ],
 checks:[
  chk('Safety factor ≥ 3',function(v,r){return r.SF>=3;},function(v,r){return 'SF = '+f(r.SF)+'.';}),
  chk('Rim thin (t/D ≤ 0,25)',function(v,r){return v.ty==1||r.tt/v.Dm<=0.25;},function(v,r){return v.ty==1?'Disc solid.':'t/D = '+f(r.tt/v.Dm)+'.';})
 ],
 conclude:function(v,r,ok){return 'Inertia <b>'+f(r.I)+' kg·m²</b>, mass <b>'+f(r.m)+' kg</b>, thickness <b>'+f(r.tt)+' mm</b>, stress <b>'+f(r.sg)+' MPa</b> (SF '+f(r.SF)+'). '+(ok?'Memenuhi.':'Perkecil diameter atau pakai material lebih kuat.');},
 note:'Stress arm/hub, bolted joint, dan dynamic balance tidak dicek. ΔE sebaiknya dibaca dari diagram torque sebenarnya.',
 svg:function(v,r){
  var cx=210, cy=145, R=100, tw=clamp((v.ty==0?r.tt/v.Dm:0.5)*R*2.6,10,R-20);
  var hub=18, sp='';
  for(var k=0;k<6;k++){var a=k*PI/3; sp+='<line class="ln" x1="'+(cx+hub*Math.cos(a))+'" y1="'+(cy+hub*Math.sin(a))+'" x2="'+(cx+(R-tw)*Math.cos(a))+'" y2="'+(cy+(R-tw)*Math.sin(a))+'" stroke-width="5"/>';}
  var ar='';for(var k2=0;k2<8;k2++){var a2=k2*PI/4+0.4;ar+=AL(cx+(R+4)*Math.cos(a2),cy+(R+4)*Math.sin(a2),cx+(R+26)*Math.cos(a2),cy+(R+26)*Math.sin(a2));}
  return sv((v.ty==0?'<circle class="fl" cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill-opacity=".5"/><circle cx="'+cx+'" cy="'+cy+'" r="'+(R-tw)+'" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.6"/>'+sp:'<circle class="fl" cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill-opacity=".6"/>')+
   '<circle class="fl" cx="'+cx+'" cy="'+cy+'" r="'+hub+'"/><circle class="ln" cx="'+cx+'" cy="'+cy+'" r="4"/>'+
   G('energy','<path class="load glow" d="M'+(cx-34)+' '+(cy-10)+' A36 36 0 1 1 '+(cx+34)+' '+(cy-10)+'" marker-end="url(#al)"/>'+T(cx,cy+54,'ω = '+f(r.w)+' rad/s','tl','middle')+T(cx,cy+68,'ΔE = '+f(r.dE)+' J','tl','middle'))+
   G('geometry',AD(cx-R,cy+R+16,cx+R,cy+R+16)+T(cx,cy+R+32,'D = '+f(v.Dm)+' mm','td','middle')+(v.ty==0?T(cx+R-tw/2,cy-R-8+10,'t = '+f(r.tt)+' mm','td','middle'):''))+
   G('stress',ar.replace(/class="load glow"/g,'class="load glow" opacity=".9"')+T(414,cy-R+6,'σ = '+f(r.sg)+' MPa','tl','end'))
  );}
});

// =====================================================================
// 29. PAKU KELING
// =====================================================================
var RJ=[['Tumpang (lap) – shear single',1],['Butt cover double – shear double',1.875]];
MODULES.push({
 id:'rivet', cat:'Joints', title:'Riveted joint',
 summary:'Menghitung strength per pitch riveted joint terhadap tiga mode kegagalan dan efisiensinya.',
 concept:'<p>Riveted joint dapat gagal dengan <b>tiga cara</b>: <b>plate tearing</b> di antara hole, <b>rivet terpotong</b> (shear), atau <b>bearing</b> (rivet/plate remuk di hole). Joint strength ditentukan oleh yang <b>paling weak</b>. <b>Efficiency</b> joint adalah ratio kekuatannya terhadap plate solid tanpa hole.</p>',
 inputs:[
  {id:'jt',label:'Type joint',unit:'',value:0,options:RJ.map(function(x,i){return {label:x[0],value:i};})},
  {id:'t',label:'Plate thickness t',unit:'mm',value:10,min:1},
  {id:'d',label:'Hole diameter d',unit:'mm',value:20,min:1},
  {id:'p',label:'Pitch p',unit:'mm',value:70,min:1,hint:'Minimal 2d'},
  {id:'n',label:'Rivet per pitch n',unit:'–',value:2,min:1},
  {id:'m',label:'Edge distance m',unit:'mm',value:30,min:1,hint:'Minimal 1,5d'},
  {id:'F',label:'Load per pitch F',unit:'N',value:30000,min:0},
  {id:'st',label:'Allowable tension plate',unit:'MPa',value:90,min:1},
  {id:'ts',label:'Allowable shear rivet',unit:'MPa',value:70,min:1},
  {id:'sc',label:'Allowable bearing',unit:'MPa',value:140,min:1}
 ],
 steps:[
  {title:'Tearing plate di antara hole',hl:['tearing'],cap:'Cross-section plate yang tersisa di antara dua hole menahan tension.',
   why:'Width yang tersisa = pitch dikurangi hole diameter. Strength = (p − d)·t·σ<sub>allowable tension</sub>.',
   rows:[row('Pt','P<sub>t</sub>','Strength tearing plate','(p − d)·t·σ<sub>t</sub>',function(v){return '('+f(v.p)+' − '+f(v.d)+') × '+f(v.t)+' × '+f(v.st);},function(v){return (v.p-v.d)*v.t*v.st;},'N')]},
  {title:'Shear rivet',hl:['shear'],cap:'Rivet terpotong pada plane antara dua plate.',
   why:'Strength shear = number of rivets × factor shear plane × cross-sectional area rivet × τ allowable. Shear double (butt) ≈ 1,875 kali shear single.',
   rows:[row('fs','f<sub>s</sub>','Factor shear plane','data type joint',function(v){return RJ[v.jt][0]+' → '+f(RJ[v.jt][1]);},function(v){return RJ[v.jt][1];},'–'),
    row('Ps','P<sub>s</sub>','Strength shear','n·f<sub>s</sub>·(π/4)d²·τ',function(v,r){return f(v.n)+' × '+f(r.fs)+' × π/4 × '+f(v.d)+'² × '+f(v.ts);},function(v,r){return v.n*r.fs*PI/4*v.d*v.d*v.ts;},'N')]},
  {title:'Bearing (crushing)',hl:['bearing'],cap:'Rivet menekan wall hole.',
   why:'Area bearing = diameter × plate thickness per rivet. Strength = n·d·t·σ<sub>c</sub>.',
   rows:[row('Pc','P<sub>c</sub>','Strength bearing','n·d·t·σ<sub>c</sub>',function(v){return f(v.n)+' × '+f(v.d)+' × '+f(v.t)+' × '+f(v.sc);},function(v){return v.n*v.d*v.t*v.sc;},'N')]},
  {title:'Joint strength & efficiency',hl:['tearing','shear','bearing'],cap:'Mode terlemah menentukan joint strength.',
   why:'P<sub>m</sub> = smallest value dari tiga mode. Efficiency η = P<sub>m</sub> / (p·t·σ<sub>t</sub>) membandingkan dengan plate solid.',
   rows:[row('Pm','P<sub>m</sub>','Joint strength','min(P<sub>t</sub> ; P<sub>s</sub> ; P<sub>c</sub>)',function(v,r){return 'min('+f(r.Pt)+' ; '+f(r.Ps)+' ; '+f(r.Pc)+')';},function(v,r){return Math.min(r.Pt,r.Ps,r.Pc);},'N'),
    row('Pf','P<sub>solid</sub>','Strength plate solid','p·t·σ<sub>t</sub>',function(v){return f(v.p)+' × '+f(v.t)+' × '+f(v.st);},function(v){return v.p*v.t*v.st;},'N'),
    row('eta','η','Efficiency','P<sub>m</sub> / P<sub>solid</sub>',function(v,r){return f(r.Pm)+' / '+f(r.Pf);},function(v,r){return r.Pm/r.Pf;},'–'),
    row('SF','SF','Safety factor','P<sub>m</sub> / F',function(v,r){return f(r.Pm)+' / '+f(v.F);},function(v,r){return r.Pm/v.F;},'–')]}
 ],
 checks:[
  chk('Strength ≥ load (SF ≥ 1)',function(v,r){return r.SF>=1;},function(v,r){var m=r.Pm===r.Pt?'tearing plate':r.Pm===r.Ps?'shear rivet':'bearing';return 'SF = '+f(r.SF)+', mode terlemah: '+m+'.';}),
  chk('Pitch ≥ 2d',function(v){return v.p>=2*v.d;},function(v){return 'p = '+f(v.p)+' mm, 2d = '+f(2*v.d)+' mm.';}),
  chk('Edge distance ≥ 1,5d',function(v){return v.m>=1.5*v.d;},function(v){return 'm = '+f(v.m)+' mm, 1,5d = '+f(1.5*v.d)+' mm.';})
 ],
 conclude:function(v,r,ok){return 'Joint strength <b>'+f(r.Pm)+' N</b> per pitch, efficiency <b>'+f(r.eta*100)+'%</b>, SF <b>'+f(r.SF)+'</b>. '+(ok?'Memenuhi.':'Periksa butir yang gagal.');},
 note:'Method klasik. Kode pressure vessel (ASME/SNI) memakai aturan efficiency tersendiri. Eccentric load dan fatigue belum dicek.',
 svg:function(v,r){
  var px=clamp(v.p*1.4,70,130), dd=clamp(v.d*1.4,18,32), x0=60, y=80, hole='';
  for(var k=0;k<3;k++){hole+='<circle class="fl glow" cx="'+(x0+40+k*px)+'" cy="'+y+'" r="'+(dd/2)+'" fill="var(--bg)"/>';}
  return sv('<rect class="fl" x="'+x0+'" y="'+(y-36)+'" width="'+(px*2+110)+'" height="72" fill-opacity=".5"/>'+hole+
   G('tearing','<line class="load glow" x1="'+(x0+40+dd/2)+'" y1="'+y+'" x2="'+(x0+40+px-dd/2)+'" y2="'+y+'" stroke-width="5"/>'+AD(x0+40,y+48,x0+40+px,y+48)+T(x0+40+px/2,y+64,'p = '+f(v.p)+' mm','td','middle')+T(x0+40+px/2,y-10,'tearing','tl','middle'))+
   G('shear',AL(x0-30,196,x0+20,196)+AL(x0+px*2+140,214,x0+px*2+90,214)+'<rect class="fl" x="'+(x0+10)+'" y="180" width="'+(px*2+80)+'" height="16"/><rect class="fl" x="'+(x0+10)+'" y="196" width="'+(px*2+80)+'" height="16"/>'+
     '<line class="load glow" x1="'+(x0+10)+'" y1="196" x2="'+(x0+px*2+90)+'" y2="196" stroke-dasharray="4 3"/>'+T(x0+px+50,172,'rivet shear plane','tl','middle'))+
   '<rect class="fl" x="'+(x0+40+px-8)+'" y="176" width="16" height="40" fill-opacity=".9"/><polygon class="fl" points="'+(x0+40+px-14)+',176 '+(x0+40+px+14)+',176 '+(x0+40+px)+',166"/>'+
   G('bearing','<line class="load glow" x1="'+(x0+40+px-8)+'" y1="180" x2="'+(x0+40+px-8)+'" y2="196" stroke-width="6"/>'+T(x0+40+px-14,236,'bearing d × t','td','end')+T(x0+40,262,'η = '+f(r.eta*100)+' %','tl'))
  );}
});

// =====================================================================
// 30. SAMBUNGAN TEKAN
// =====================================================================
MODULES.push({
 id:'press-fit', cat:'Joints', title:'Press fit (press/shrink fit)',
 summary:'Menghitung contact pressure, torque capacity, stress hub, dan heating untuk joint interference.',
 concept:'<p>Pada press fit, shaft sedikit <b>lebih large</b> dari hole hub (interference). Setelah dipasang, hub meregang dan shaft menyusut sehingga timbul <b>contact pressure</b> pada plane pertemuan. Friction akibat pressure ini meneruskan <b>torque</b> dan menahan axial force — tanpa key. Calculation memakai theory <b>Lamé</b> untuk cylinder thickness.</p>',
 inputs:[
  {id:'d',label:'Joint diameter d',unit:'mm',value:50,min:5},
  {id:'di',label:'Inner diameter shaft (0 = solid)',unit:'mm',value:0,min:0},
  {id:'D',label:'Outer diameter hub D',unit:'mm',value:90,min:6},
  {id:'L',label:'Length joint L',unit:'mm',value:60,min:1},
  {id:'dl',label:'Nominal interference',unit:'mm',value:0.05,min:.001,hint:'0,05 mm = 50 µm'},
  {id:'Rz',label:'Roughness Rz (shaft + hub)',unit:'µm',value:10,min:0},
  {id:'Es',label:'E shaft',unit:'MPa',value:207000,min:1},
  {id:'Eh',label:'E hub',unit:'MPa',value:207000,min:1},
  {id:'ns',label:'ν shaft',unit:'–',value:0.3,min:.1},
  {id:'nh',label:'ν hub',unit:'–',value:0.3,min:.1},
  {id:'mu',label:'Friction coefficient',unit:'–',value:0.12,min:.02},
  {id:'Sy',label:'Yield hub',unit:'MPa',value:350,min:1},
  {id:'Sys',label:'Yield shaft',unit:'MPa',value:450,min:1},
  {id:'Tq',label:'Torque yang diteruskan',unit:'N·m',value:1000,min:0},
  {id:'al',label:'Expansion coefficient hub',unit:'1/K',value:0.000012,min:0},
  {id:'cl',label:'Clearance assembly',unit:'mm',value:0.03,min:0}
 ],
 steps:[
  {title:'Effective interference',hl:['pressure'],cap:'Roughness surface “memakan” sebagian interference.',
   why:'Roughness peaks ikut tergencet saat installation sehingga effective interference lebih small dari nominal: δ<sub>e</sub> = δ − 0,8·R<sub>z</sub>.',
   rows:[row('de','δ<sub>e</sub>','Effective interference','δ<sub>e</sub> = δ − 0,8·R<sub>z</sub> / 1000',function(v){return f(v.dl)+' − 0,8 × '+f(v.Rz)+' / 1000';},function(v){return v.dl-0.8*v.Rz/1000;},'mm')]},
  {title:'Contact pressure (theory Lamé)',hl:['pressure'],cap:'Contact pressure <b>p</b> bekerja merata di seluruh plane joint.',
   why:'Interference dibagi oleh compliance hub dan shaft: p = δ<sub>e</sub> / ( d·[ k<sub>h</sub>/E<sub>h</sub> + k<sub>s</sub>/E<sub>s</sub> ] ) dengan k<sub>h</sub> = (D²+d²)/(D²−d²)+ν<sub>h</sub> dan k<sub>s</sub> = (d²+d<sub>i</sub>²)/(d²−d<sub>i</sub>²)−ν<sub>s</sub>.',
   rows:[row('kh','k<sub>h</sub>','Compliance hub','(D²+d²)/(D²−d²) + ν<sub>h</sub>',function(v){return '('+f(v.D)+'²+'+f(v.d)+'²)/('+f(v.D)+'²−'+f(v.d)+'²) + '+f(v.nh);},function(v){return (v.D*v.D+v.d*v.d)/(v.D*v.D-v.d*v.d)+v.nh;},'–'),
    row('ksf','k<sub>s</sub>','Compliance shaft','(d²+d<sub>i</sub>²)/(d²−d<sub>i</sub>²) − ν<sub>s</sub>',function(v){return '('+f(v.d)+'²+'+f(v.di)+'²)/('+f(v.d)+'²−'+f(v.di)+'²) − '+f(v.ns);},function(v){return (v.d*v.d+v.di*v.di)/(v.d*v.d-v.di*v.di)-v.ns;},'–'),
    row('pc','p','Contact pressure','p = δ<sub>e</sub> / ( d (k<sub>h</sub>/E<sub>h</sub> + k<sub>s</sub>/E<sub>s</sub>) )',function(v,r){return f(r.de)+' / ( '+f(v.d)+' × ('+f(r.kh)+'/'+f(v.Eh)+' + '+f(r.ksf)+'/'+f(v.Es)+') )';},function(v,r){return r.de/(v.d*(r.kh/v.Eh+r.ksf/v.Es));},'MPa')]},
  {title:'Torque capacity & axial force',hl:['torque'],cap:'Friction pada plane contact meneruskan torque.',
   why:'Force friction = μ·p·contact area. Torque = force friction × radius-radius; axial force yang ditahan = force friction.',
   rows:[row('Tc','T<sub>c</sub>','Torque capacity','μ p π d² L / 2 / 1000',function(v,r){return f(v.mu)+' × '+f(r.pc)+' × π × '+f(v.d)+'² × '+f(v.L)+' / 2 / 1000';},function(v,r){return v.mu*r.pc*PI*v.d*v.d*v.L/2/1000;},'N·m'),
    row('Fa','F<sub>a</sub>','Axial force yang ditahan','μ p π d L',function(v,r){return f(v.mu)+' × '+f(r.pc)+' × π × '+f(v.d)+' × '+f(v.L);},function(v,r){return v.mu*r.pc*PI*v.d*v.L;},'N'),
    row('ss','SF<sub>slip</sub>','Safety factor slip','T<sub>c</sub> / T',function(v,r){return f(r.Tc)+' / '+f(v.Tq);},function(v,r){return r.Tc/v.Tq;},'–')]},
  {title:'Stress pada hub & shaft',hl:['stress'],cap:'Hub menerima hoop stress di lubangnya.',
   why:'Hoop stress di hole hub σ<sub>t</sub> = p (D²+d²)/(D²−d²); equivalent stress Tresca 2pD²/(D²−d²). Shaft menerima pressure (d²+d<sub>i</sub>²)/(d²−d<sub>i</sub>²)·p.',
   rows:[row('she','σ<sub>hub</sub>','Equivalent stress Tresca hub','2 p D² / (D² − d²)',function(v,r){return '2 × '+f(r.pc)+' × '+f(v.D)+'² / ('+f(v.D)+'² − '+f(v.d)+'²)';},function(v,r){return 2*r.pc*v.D*v.D/(v.D*v.D-v.d*v.d);},'MPa'),
    row('SFh','SF<sub>hub</sub>','Safety factor hub','S<sub>y</sub> / σ<sub>hub</sub>',function(v,r){return f(v.Sy)+' / '+f(r.she);},function(v,r){return v.Sy/r.she;},'–'),
    row('sse','σ<sub>shaft</sub>','Stress compression shaft','p (d²+d<sub>i</sub>²)/(d²−d<sub>i</sub>²)',function(v,r){return f(r.pc)+' × ('+f(v.d)+'²+'+f(v.di)+'²)/('+f(v.d)+'²−'+f(v.di)+'²)';},function(v,r){return r.pc*(v.d*v.d+v.di*v.di)/(v.d*v.d-v.di*v.di);},'MPa'),
    row('SFs','SF<sub>shaft</sub>','Safety factor shaft','S<sub>y,shaft</sub> / σ<sub>shaft</sub>',function(v,r){return f(v.Sys)+' / '+f(r.sse);},function(v,r){return v.Sys/r.sse;},'–')]},
  {title:'Installation: heating hub',hl:['heat'],cap:'Hub dipanaskan agar lubangnya melebar dan mudah dipasang.',
   why:'Hub dipanaskan sampai lubangnya membesar sebesar (interference + clearance assembly): ΔT = (δ + clearance) / (α·d).',
   rows:[row('dT','ΔT','Heating hub','(δ + c) / (α·d)',function(v){return '('+f(v.dl)+' + '+f(v.cl)+') / ('+f(v.al)+' × '+f(v.d)+')';},function(v){return (v.dl+v.cl)/(v.al*v.d);},'K')]}
 ],
 checks:[
  chk('Slip aman (SF ≥ 1,5)',function(v,r){return r.ss>=1.5;},function(v,r){return 'SF slip = '+f(r.ss)+'.';}),
  chk('Hub aman (SF ≥ 1,2)',function(v,r){return r.SFh>=1.2;},function(v,r){return 'SF hub = '+f(r.SFh)+'.';}),
  chk('Shaft aman (SF ≥ 1,2)',function(v,r){return r.SFs>=1.2;},function(v,r){return 'SF shaft = '+f(r.SFs)+'.';})
 ],
 conclude:function(v,r,ok){return 'Contact pressure <b>'+f(r.pc)+' MPa</b>, torque capacity <b>'+f(r.Tc)+' N·m</b> (SF slip '+f(r.ss)+'). Panaskan hub ±<b>'+f(r.dT)+' K</b> di atas temperature ruang. '+(ok?'Memenuhi.':'Ubah interference atau dimensions.');},
 note:'Theory elastis. Concentration stress di edge hub dan fretting tidak dicek. Pilih toleransi ISO (mis. H7/s6) sesuai interference.',
 svg:function(v,r){
  var cx=130, cy=140, Rh=clamp(v.D*1.2,70,100), Rs=clamp(v.d*1.2,35,Rh-22), ar='', ar2='';
  for(var k=0;k<8;k++){var a=k*PI/4; ar+=AL(cx+(Rs+22)*Math.cos(a),cy+(Rs+22)*Math.sin(a),cx+(Rs+3)*Math.cos(a),cy+(Rs+3)*Math.sin(a));}
  for(var k2=0;k2<8;k2++){var a2=k2*PI/4+PI/8; ar2+='<line class="load" x1="'+(cx+(Rh-8)*Math.cos(a2))+'" y1="'+(cy+(Rh-8)*Math.sin(a2))+'" x2="'+(cx+(Rh-8)*Math.cos(a2)+8*Math.sin(a2))+'" y2="'+(cy+(Rh-8)*Math.sin(a2)-8*Math.cos(a2))+'" marker-end="url(#al)"/>';}
  return sv('<circle class="fl" cx="'+cx+'" cy="'+cy+'" r="'+Rh+'" fill-opacity=".5"/><circle class="fl" cx="'+cx+'" cy="'+cy+'" r="'+Rs+'" fill-opacity=".9"/><circle class="ln" cx="'+cx+'" cy="'+cy+'" r="4"/>'+
   G('pressure',ar+T(cx,cy+Rs+40,'p = '+f(r.pc)+' MPa','tl','middle'))+
   G('torque','<path class="load glow" d="M'+(cx-24)+' '+(cy-8)+' A26 26 0 1 1 '+(cx+24)+' '+(cy-8)+'" marker-end="url(#al)"/>'+T(cx,cy+6,'T','tl','middle'))+
   G('stress',ar2+T(cx,cy-Rh-8,'σ peripheral hub','tl','middle'))+
   '<rect class="fl" x="290" y="'+(cy-30)+'" width="110" height="60" fill-opacity=".5"/><rect class="fl" x="260" y="'+(cy-14)+'" width="170" height="28"/>'+
   G('heat','<path class="load glow" d="M300 '+(cy-44)+' q8 -12 0 -24" marker-end="url(#al)"/><path class="load glow" d="M335 '+(cy-44)+' q8 -12 0 -24" marker-end="url(#al)"/><path class="load glow" d="M370 '+(cy-44)+' q8 -12 0 -24" marker-end="url(#al)"/>'+T(345,cy+56,'hub heated ΔT = '+f(r.dT)+' K','tl','middle')+AD(290,cy+78,400,cy+78)+T(345,cy+94,'L = '+f(v.L)+' mm','td','middle'))
  );}
});
})();
