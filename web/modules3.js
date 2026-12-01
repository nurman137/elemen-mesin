/* Materi lanjutan bagian 3 (urutan sesuai sheet Excel). */
(function(){
var H=window.MH, sv=H.sv,T=H.T,AL=H.AL,AD=H.AD,G=H.G,clamp=H.clamp,row=H.row,chk=H.chk,f=H.f,PI=H.PI;
var MODULES=window.MODULES, B=window.MH2;
function rad(x){return x*PI/180;}
function deg(x){return x*180/PI;}
var APPS=[{label:'Smooth load (fc 1,0)',value:1.0},{label:'Moderate load (fc 1,2)',value:1.2},{label:'Shock moderate (fc 1,4)',value:1.4},{label:'Shock heavy (fc 1,7)',value:1.7}];
function toothSvgOpts(cx,cy,R,z,maxz){var c=2*PI*(R+3), d=c/(2*Math.max(Math.min(z,maxz),6));return '<circle cx="'+cx+'" cy="'+cy+'" r="'+(R+3)+'" fill="none" stroke="var(--ink)" stroke-width="6" stroke-dasharray="'+d+' '+d+'"/>';}

// =====================================================================
// 15. RODA GIGI KERUCUT
// =====================================================================
MODULES.push({
 id:'bevel-gear', cat:'Power transmission', title:'Bevel gear',
 summary:'Menghitung geometry conical, force on mean diameter, dan bending stress teeth conical straight.',
 concept:'<p>Bevel gear meneruskan power antara dua shaft yang <b>berpotongan</b> (biasanya 90°). Teeth menyempit ke direction peak conical, jadi force dihitung pada <b>mean diameter</b> (bukan large end). Normal force terurai menjadi tiga component: tangential, <b>radial</b>, dan <b>axial</b> — yang radial pada pinion menjadi axial pada large gear, dan sebaliknya.</p>',
 inputs:[
  {id:'P',label:'Power P',unit:'kW',value:5.5,min:0},
  {id:'n1',label:'Speed pinion n₁',unit:'rpm',value:1000,min:1},
  {id:'z1',label:'Pinion teeth z₁',unit:'–',value:20,min:8},
  {id:'z2',label:'Large gear teeth z₂',unit:'–',value:40,min:8},
  {id:'m',label:'Large module end m',unit:'mm',value:6,min:.5},
  {id:'Sg',label:'Shaft angle Σ',unit:'°',value:90,min:10},
  {id:'an',label:'Pressure angle α',unit:'°',value:20,min:10},
  {id:'b',label:'Face width b',unit:'mm',value:36,min:1},
  {id:'sa',label:'Allowable bending stress',unit:'MPa',value:200,min:1},
  {id:'Ka',label:'Application factor K<sub>a</sub>',unit:'–',value:1.25,min:1}
 ],
 steps:[
  {title:'Geometry conical',hl:['geometry'],cap:'Dua conical pitch bersinggungan sepanjang line contact.',
   why:'Cone angle pinion δ₁ bergantung pada ratio teeth dan shaft angle. Cone distance A₀ adalah length line dari peak ke large end; face width dibatasi agar tidak terlalu dekat peak.',
   rows:[row('i','i','Ratio','i = z₂ / z₁',function(v){return f(v.z2)+' / '+f(v.z1);},function(v){return v.z2/v.z1;},'–'),
    row('d1','d₁','Diameter pinion (large end)','d₁ = m · z₁',function(v){return f(v.m)+' × '+f(v.z1);},function(v){return v.m*v.z1;},'mm'),
    row('dl1','δ₁','Cone angle pinion','δ₁ = atan( sin Σ / (z₂/z₁ + cos Σ) )',function(v){return 'atan( sin '+f(v.Sg)+'° / ('+f(v.z2)+'/'+f(v.z1)+' + cos '+f(v.Sg)+'°) )';},function(v){return deg(Math.atan(Math.sin(rad(v.Sg))/(v.z2/v.z1+Math.cos(rad(v.Sg)))));},'°'),
    row('dl2','δ₂','Cone angle large gear','δ₂ = Σ − δ₁',function(v,r){return f(v.Sg)+' − '+f(r.dl1);},function(v,r){return v.Sg-r.dl1;},'°'),
    row('A0','A₀','Cone distance','A₀ = d₁ / (2 sin δ₁)',function(v,r){return f(r.d1)+' / (2 × sin '+f(r.dl1)+'°)';},function(v,r){return r.d1/(2*Math.sin(rad(r.dl1)));},'mm'),
    row('bmax','b<sub>max</sub>','Maximum width','min( A₀/3 ; 10·m )',function(v,r){return 'min( '+f(r.A0/3)+' ; '+f(10*v.m)+' )';},function(v,r){return Math.min(r.A0/3,10*v.m);},'mm')]},
  {title:'Diameter dan mean module',hl:['mean'],cap:'Force bekerja di <b>center face width</b>, bukan di large end.',
   why:'Karena teeth menyempit, stress dihitung pada cross-section center: mean diameter d<sub>m</sub> dan mean module m<sub>m</sub> lebih small dari large end.',
   rows:[row('dm1','d<sub>m1</sub>','Mean diameter pinion','d<sub>m1</sub> = d₁ − b·sin δ₁',function(v,r){return f(r.d1)+' − '+f(v.b)+' × sin '+f(r.dl1)+'°';},function(v,r){return r.d1-v.b*Math.sin(rad(r.dl1));},'mm'),
    row('mm','m<sub>m</sub>','Mean module','m<sub>m</sub> = m (A₀ − b/2) / A₀',function(v,r){return f(v.m)+' × ('+f(r.A0)+' − '+f(v.b)+'/2) / '+f(r.A0);},function(v,r){return v.m*(r.A0-v.b/2)/r.A0;},'mm')]},
  {title:'Force on bevel gear',hl:['force'],cap:'Tiga component force: tangential F<sub>t</sub>, radial F<sub>r</sub>, axial F<sub>a</sub>.',
   why:'Peripheral speed dihitung pada mean diameter. Karena inclined surface sebesar δ, normal force menghasilkan component radial dan axial.',
   rows:[row('v','v','Peripheral speed','v = π · d<sub>m1</sub> · n₁ / 60000',function(v,r){return 'π × '+f(r.dm1)+' × '+f(v.n1)+' / 60000';},function(v,r){return PI*r.dm1*v.n1/60000;},'m/s'),
    row('Ft','F<sub>t</sub>','Tangential force','F<sub>t</sub> = 1000·P / v',function(v,r){return '1000 × '+f(v.P)+' / '+f(r.v);},function(v,r){return 1000*v.P/r.v;},'N'),
    row('Fr','F<sub>r</sub>','Radial force pinion','F<sub>r</sub> = F<sub>t</sub>·tan α·cos δ₁',function(v,r){return f(r.Ft)+' × tan '+f(v.an)+'° × cos '+f(r.dl1)+'°';},function(v,r){return r.Ft*Math.tan(rad(v.an))*Math.cos(rad(r.dl1));},'N'),
    row('Fa','F<sub>a</sub>','Axial force pinion','F<sub>a</sub> = F<sub>t</sub>·tan α·sin δ₁',function(v,r){return f(r.Ft)+' × tan '+f(v.an)+'° × sin '+f(r.dl1)+'°';},function(v,r){return r.Ft*Math.tan(rad(v.an))*Math.sin(rad(r.dl1));},'N')]},
  {title:'Equivalent teeth & form factor',hl:['teeth'],cap:'Cross-section teeth diubah menjadi teeth straight equivalent.',
   why:'Teeth conical dihitung sebagai teeth straight pada conical belakang (Tredgold): z<sub>v</sub> = z / cos δ. Form factor Y dari z<sub>v</sub>.',
   rows:[row('Kv','K<sub>v</sub>','Velocity factor','K<sub>v</sub> = 3,05 / (3,05 + v)',function(v,r){return '3,05 / (3,05 + '+f(r.v)+')';},function(v,r){return 3.05/(3.05+r.v);},'–'),
    row('zv1','z<sub>v1</sub>','Equivalent teeth pinion','z₁ / cos δ₁',function(v,r){return f(v.z1)+' / cos '+f(r.dl1)+'°';},function(v,r){return v.z1/Math.cos(rad(r.dl1));},'–'),
    row('zv2','z<sub>v2</sub>','Equivalent teeth large gear','z₂ / cos δ₂',function(v,r){return f(v.z2)+' / cos '+f(r.dl2)+'°';},function(v,r){return v.z2/Math.cos(rad(r.dl2));},'–'),
    row('Y1','Y₁','Form factor pinion','0,154 − 0,912 / z<sub>v1</sub>',function(v,r){return '0,154 − 0,912 / '+f(r.zv1);},function(v,r){return 0.154-0.912/r.zv1;},'–'),
    row('Y2','Y₂','Form factor large gear','0,154 − 0,912 / z<sub>v2</sub>',function(v,r){return '0,154 − 0,912 / '+f(r.zv2);},function(v,r){return 0.154-0.912/r.zv2;},'–')]},
  {title:'Bending stress & safety factor',hl:['teeth'],cap:'Method Lewis dengan mean module.',
   why:'σ = K<sub>a</sub>·F<sub>t</sub> / (K<sub>v</sub>·b·m<sub>m</sub>·Y), dibandingkan dengan allowable stress material.',
   rows:[row('s1','σ₁','Stress pinion','σ₁ = K<sub>a</sub>F<sub>t</sub> / (K<sub>v</sub>·b·m<sub>m</sub>·Y₁)',function(v,r){return f(v.Ka)+' × '+f(r.Ft)+' / ('+f(r.Kv)+' × '+f(v.b)+' × '+f(r.mm)+' × '+f(r.Y1)+')';},function(v,r){return v.Ka*r.Ft/(r.Kv*v.b*r.mm*r.Y1);},'MPa'),
    row('s2','σ₂','Stress large gear','σ₂ = K<sub>a</sub>F<sub>t</sub> / (K<sub>v</sub>·b·m<sub>m</sub>·Y₂)',function(v,r){return f(v.Ka)+' × '+f(r.Ft)+' / ('+f(r.Kv)+' × '+f(v.b)+' × '+f(r.mm)+' × '+f(r.Y2)+')';},function(v,r){return v.Ka*r.Ft/(r.Kv*v.b*r.mm*r.Y2);},'MPa'),
    row('SF1','SF₁','Safety factor pinion','σ<sub>allow</sub> / σ₁',function(v,r){return f(v.sa)+' / '+f(r.s1);},function(v,r){return v.sa/r.s1;},'–'),
    row('SF2','SF₂','Safety factor large gear','σ<sub>allow</sub> / σ₂',function(v,r){return f(v.sa)+' / '+f(r.s2);},function(v,r){return v.sa/r.s2;},'–')]}
 ],
 checks:[
  chk('Pinion aman (SF ≥ 1)',function(v,r){return r.SF1>=1;},function(v,r){return 'SF = '+f(r.SF1)+'.';}),
  chk('Large gear aman (SF ≥ 1)',function(v,r){return r.SF2>=1;},function(v,r){return 'SF = '+f(r.SF2)+'.';}),
  chk('Face width ≤ limit',function(v,r){return v.b<=r.bmax;},function(v,r){return 'b = '+f(v.b)+' mm, limit '+f(r.bmax)+' mm.';})
 ],
 conclude:function(v,r,ok){return 'δ₁ = <b>'+f(r.dl1)+'°</b>, tangential force <b>'+f(r.Ft)+' N</b>, axial pinion <b>'+f(r.Fa)+' N</b>. SF terkecil <b>'+f(Math.min(r.SF1,r.SF2))+'</b>. '+(ok?'Memenuhi.':'Perbesar module atau periksa face width.');},
 note:'Hanya teeth conical straight; teeth spiral/zerol dan pitting tidak dicek.',
 svg:function(v,r){
  var ox=215, oy=62, A=128, d1=rad(r.dl1), d2=rad(r.dl2), s='';
  // kerucut pinion (sumbu ke kiri)
  var e1=[ox-A*Math.cos(d1), oy+A*Math.sin(d1)], e1u=[ox-A*Math.cos(d1), oy-A*Math.sin(d1)];
  // kerucut roda besar (sumbu ke bawah)
  var e2=[ox-A*Math.sin(d2), oy+A*Math.cos(d2)], e2r=[ox+A*Math.sin(d2), oy+A*Math.cos(d2)];
  var fb=clamp(v.b/r.A0,0.1,0.6);
  return sv('<polygon class="fl" points="'+ox+','+oy+' '+e1[0]+','+e1[1]+' '+e1u[0]+','+e1u[1]+'" fill-opacity=".6"/>'+
   '<polygon class="fl" points="'+ox+','+oy+' '+e2[0]+','+e2[1]+' '+e2r[0]+','+e2r[1]+'" fill-opacity=".6"/>'+
   '<line class="thin" x1="'+(ox-A-10)+'" y1="'+oy+'" x2="'+(ox+14)+'" y2="'+oy+'"/><line class="thin" x1="'+ox+'" y1="'+(oy-8)+'" x2="'+ox+'" y2="'+(oy+A+10)+'"/>'+
   G('geometry','<line class="dim glow" x1="'+ox+'" y1="'+oy+'" x2="'+e1[0]+'" y2="'+e1[1]+'" stroke-width="2.6"/>'+T((ox+e1[0])/2-4,(oy+e1[1])/2+20,'A₀ = '+f(r.A0)+' mm','td','middle')+
     '<path class="load glow" d="M'+(ox-44)+' '+oy+' A44 44 0 0 0 '+(ox-44*Math.cos(d1))+' '+(oy+44*Math.sin(d1))+'"/>'+T(ox-60,oy+20,'δ₁='+f(r.dl1)+'°','tl','end'))+
   G('mean','<line class="load glow" x1="'+(ox-A*Math.cos(d1)*(1-fb))+'" y1="'+(oy-A*Math.sin(d1)*(1-fb))+'" x2="'+(ox-A*Math.cos(d1)*(1-fb))+'" y2="'+(oy+A*Math.sin(d1)*(1-fb))+'" stroke-width="3"/>'+T(ox-A*Math.cos(d1)*(1-fb)-6,oy-A*Math.sin(d1)*(1-fb)-8,'d<sub>m1</sub>','td','end')+
     AD(ox-A*Math.cos(d1)*(1-fb),oy+A*Math.sin(d1)+22,ox-A*Math.cos(d1),oy+A*Math.sin(d1)+22)+T(ox-A*Math.cos(d1)*(1-fb/2),oy+A*Math.sin(d1)+38,'b','td','middle'))+
   G('force',AL(ox-A*Math.cos(d1)*0.8,oy+A*Math.sin(d1)*0.8+4,ox-A*Math.cos(d1)*0.8,oy+A*Math.sin(d1)*0.8+54)+T(ox-A*Math.cos(d1)*0.8+8,oy+A*Math.sin(d1)*0.8+56,'F<sub>t</sub>','tl')+
     AL(ox-A*Math.cos(d1)*0.55-34,oy,ox-A*Math.cos(d1)*0.55,oy)+T(ox-A*Math.cos(d1)*0.55-34,oy-8,'F<sub>a</sub>','tl'))+
   G('teeth','<polygon class="fl glow" points="330,230 340,190 356,190 366,230"/>'+AL(312,188,350,188)+T(312,180,'F<sub>t</sub>','tl')+'<line class="load glow" x1="330" y1="230" x2="366" y2="230" stroke-width="5"/>'+T(348,250,'critical section','td','middle'))
  );}
});

// =====================================================================
// 16. RODA GIGI CACING
// =====================================================================
MODULES.push({
 id:'worm-gear', cat:'Power transmission', title:'Worm gear',
 summary:'Menghitung geometry, efficiency, force, strength wheel bronze, dan balance heat sepasang worm.',
 concept:'<p>Worm (thread) menggerakkan worm wheel dengan motion <b>menggelincir</b> sehingga large ratio bisa dicapai dalam satu stage, tetapi <b>efficiency lebih rendah</b> dan sebagian power berubah jadi heat. Karena itu design worm selalu mencakup: force &amp; strength teeth, <b>efficiency</b>, dan <b>balance heat</b> housing gear.</p>',
 inputs:[
  {id:'P',label:'Power input P',unit:'kW',value:2.2,min:0},
  {id:'n1',label:'Speed worm',unit:'rpm',value:1450,min:1},
  {id:'z1',label:'Number of threads worm z₁',unit:'–',value:2,min:1},
  {id:'z2',label:'Worm wheel teeth z₂',unit:'–',value:40,min:20},
  {id:'m',label:'Module axial m',unit:'mm',value:5,min:.5},
  {id:'d1',label:'Pitch diameter worm d₁',unit:'mm',value:50,min:5,hint:'q = d₁/m disarankan 7–17'},
  {id:'an',label:'Pressure angle normal',unit:'°',value:20,min:10},
  {id:'mu',label:'Friction coefficient',unit:'–',value:0.04,min:.005},
  {id:'b',label:'Width worm wheel b',unit:'mm',value:40,min:1},
  {id:'y',label:'Form factor Lewis y',unit:'–',value:0.125,min:.05,hint:'20° → 0,125'},
  {id:'sa',label:'Allowable bending stress bronze',unit:'MPa',value:70,min:1},
  {id:'Kw',label:'Load factor wear K<sub>w</sub>',unit:'MPa',value:0.8,min:.1},
  {id:'Ka',label:'Application factor K<sub>a</sub>',unit:'–',value:1.25,min:1},
  {id:'hc',label:'Koef. perpindahan heat',unit:'W/m²K',value:20,min:5},
  {id:'Tmax',label:'Max temperature oil',unit:'°C',value:80,min:40},
  {id:'Tamb',label:'Temperature lingkungan',unit:'°C',value:30,min:0}
 ],
 steps:[
  {title:'Geometry & sliding speed',hl:['geometry'],cap:'Lead angle <b>λ</b> menentukan seberapa curam thread worm.',
   why:'Lead angle λ = atan(z₁/q) dengan q = d₁/m. Sliding speed (relatif thread terhadap teeth) lebih large dari peripheral speed dan menentukan friction.',
   rows:[row('q','q','Diameter factor','q = d₁ / m',function(v){return f(v.d1)+' / '+f(v.m);},function(v){return v.d1/v.m;},'–'),
    row('i','i','Ratio','i = z₂ / z₁',function(v){return f(v.z2)+' / '+f(v.z1);},function(v){return v.z2/v.z1;},'–'),
    row('n2','n₂','Speed worm wheel','n₁ / i',function(v,r){return f(v.n1)+' / '+f(r.i);},function(v,r){return v.n1/r.i;},'rpm'),
    row('d2','d₂','Diameter worm wheel','d₂ = m · z₂',function(v){return f(v.m)+' × '+f(v.z2);},function(v){return v.m*v.z2;},'mm'),
    row('a','a','Center distance','(d₁ + d₂)/2',function(v,r){return '('+f(v.d1)+' + '+f(r.d2)+')/2';},function(v,r){return (v.d1+r.d2)/2;},'mm'),
    row('lam','λ','Lead angle','λ = atan( z₁ / q )',function(v,r){return 'atan( '+f(v.z1)+' / '+f(r.q)+' )';},function(v,r){return deg(Math.atan(v.z1/r.q));},'°'),
    row('Vs','V<sub>s</sub>','Sliding speed','V<sub>s</sub> = π d₁ n₁ / (60000·cos λ)',function(v,r){return 'π × '+f(v.d1)+' × '+f(v.n1)+' / (60000 × cos '+f(r.lam)+'°)';},function(v,r){return PI*v.d1*v.n1/(60000*Math.cos(rad(r.lam)));},'m/s')]},
  {title:'Efficiency & torque output',hl:['speed','force'],cap:'Efficiency turun karena friction menggelincir.',
   why:'Efficiency η = (cos α − μ tan λ) / (cos α + μ / tan λ). Torque output worm wheel = 9549·P·η / n₂.',
   rows:[row('eta','η','Efficiency','η = (cos α − μ·tan λ) / (cos α + μ / tan λ)',function(v,r){return '(cos '+f(v.an)+'° − '+f(v.mu)+' × tan '+f(r.lam)+'°) / (cos '+f(v.an)+'° + '+f(v.mu)+' / tan '+f(r.lam)+'°)';},function(v,r){return (Math.cos(rad(v.an))-v.mu*Math.tan(rad(r.lam)))/(Math.cos(rad(v.an))+v.mu/Math.tan(rad(r.lam)));},'–'),
    row('T2','T₂','Torque output','T₂ = 9549·P·η / n₂',function(v,r){return '9549 × '+f(v.P)+' × '+f(r.eta)+' / '+f(r.n2);},function(v,r){return 9549*v.P*r.eta/r.n2;},'N·m')]},
  {title:'Force on worm & wheel',hl:['force'],cap:'Tangential force pada wheel = axial force pada worm, dan sebaliknya.',
   why:'Normal force W dihitung dari tangential force wheel, lalu diuraikan menjadi tangential worm (= axial wheel), dan radial.',
   rows:[row('Wt2','W<sub>t2</sub>','Tangential wheel (= axial worm)','W<sub>t2</sub> = 2000·T₂ / d₂',function(v,r){return '2000 × '+f(r.T2)+' / '+f(r.d2);},function(v,r){return 2000*r.T2/r.d2;},'N'),
    row('W','W','Total normal force','W = W<sub>t2</sub> / (cos α·cos λ − μ·sin λ)',function(v,r){return f(r.Wt2)+' / (cos '+f(v.an)+'° × cos '+f(r.lam)+'° − '+f(v.mu)+' × sin '+f(r.lam)+'°)';},function(v,r){return r.Wt2/(Math.cos(rad(v.an))*Math.cos(rad(r.lam))-v.mu*Math.sin(rad(r.lam)));},'N'),
    row('Wt1','W<sub>t1</sub>','Tangential worm (= axial wheel)','W<sub>t1</sub> = W (cos α·sin λ + μ·cos λ)',function(v,r){return f(r.W)+' × (cos '+f(v.an)+'° × sin '+f(r.lam)+'° + '+f(v.mu)+' × cos '+f(r.lam)+'°)';},function(v,r){return r.W*(Math.cos(rad(v.an))*Math.sin(rad(r.lam))+v.mu*Math.cos(rad(r.lam)));},'N'),
    row('Wr','W<sub>r</sub>','Radial force','W<sub>r</sub> = W·sin α',function(v,r){return f(r.W)+' × sin '+f(v.an)+'°';},function(v,r){return r.W*Math.sin(rad(v.an));},'N')]},
  {title:'Strength bending & wear wheel bronze',hl:['strength'],cap:'Worm wheel (bronze) bagian yang lebih weak.',
   why:'Teeth wheel diperiksa dengan method Lewis (pitch normal p<sub>n</sub> = π m cos λ). Selain bending, diperiksa juga allowable wear load = K<sub>w</sub>·d₂·F<sub>e</sub>.',
   rows:[row('pn','p<sub>n</sub>','Pitch normal','π·m·cos λ',function(v,r){return 'π × '+f(v.m)+' × cos '+f(r.lam)+'°';},function(v,r){return PI*v.m*Math.cos(rad(r.lam));},'mm'),
    row('v2','v₂','Peripheral speed wheel','π d₂ n₂ / 60000',function(v,r){return 'π × '+f(r.d2)+' × '+f(r.n2)+' / 60000';},function(v,r){return PI*r.d2*r.n2/60000;},'m/s'),
    row('Kv','K<sub>v</sub>','Velocity factor','6,1 / (6,1 + v₂)',function(v,r){return '6,1 / (6,1 + '+f(r.v2)+')';},function(v,r){return 6.1/(6.1+r.v2);},'–'),
    row('sg','σ','Bending stress','σ = K<sub>a</sub>W<sub>t2</sub> / (K<sub>v</sub>·p<sub>n</sub>·b·y)',function(v,r){return f(v.Ka)+' × '+f(r.Wt2)+' / ('+f(r.Kv)+' × '+f(r.pn)+' × '+f(v.b)+' × '+f(v.y)+')';},function(v,r){return v.Ka*r.Wt2/(r.Kv*r.pn*v.b*v.y);},'MPa'),
    row('SF1','SF<sub>b</sub>','Safety factor bending','σ<sub>allow</sub> / σ',function(v,r){return f(v.sa)+' / '+f(r.sg);},function(v,r){return v.sa/r.sg;},'–'),
    row('Fe','F<sub>e</sub>','Effective width','min( b ; 0,67·d₁ )',function(v){return 'min( '+f(v.b)+' ; '+f(0.67*v.d1)+' )';},function(v){return Math.min(v.b,0.67*v.d1);},'mm'),
    row('Wal','W<sub>wear</sub>','Allowable wear load','K<sub>w</sub>·d₂·F<sub>e</sub>',function(v,r){return f(v.Kw)+' × '+f(r.d2)+' × '+f(r.Fe);},function(v,r){return v.Kw*r.d2*r.Fe;},'N'),
    row('SF2','SF<sub>wear</sub>','Safety factor wear','W<sub>wear</sub> / (K<sub>a</sub>·W<sub>t2</sub>)',function(v,r){return f(r.Wal)+' / ('+f(v.Ka)+' × '+f(r.Wt2)+')';},function(v,r){return r.Wal/(v.Ka*r.Wt2);},'–')]},
  {title:'Balance heat',hl:['heat'],cap:'Heat yang hilang harus dapat dibuang oleh housing gear.',
   why:'Power yang hilang P(1−η) menjadi heat. Housing gear membuang heat lewat permukaannya: capacity = h·A·ΔT. Housing area diperkirakan dari center distance.',
   rows:[row('Pl','P<sub>l</sub>','Power hilang','P(1 − η)',function(v,r){return f(v.P)+' × (1 − '+f(r.eta)+')';},function(v,r){return v.P*(1-r.eta);},'kW'),
    row('Ae','A','Housing area (estimate)','A = 0,02787·(a / 25,4)<sup>1,7</sup>',function(v,r){return '0,02787 × ('+f(r.a)+' / 25,4)<sup>1,7</sup>';},function(v,r){return 0.02787*Math.pow(r.a/25.4,1.7);},'m²'),
    row('Pc','P<sub>c</sub>','Cooling capacity','h · A · (T<sub>max</sub> − T<sub>lingk</sub>) / 1000',function(v,r){return f(v.hc)+' × '+f(r.Ae)+' × ('+f(v.Tmax)+' − '+f(v.Tamb)+') / 1000';},function(v,r){return v.hc*r.Ae*(v.Tmax-v.Tamb)/1000;},'kW'),
    row('SF3','SF<sub>heat</sub>','Ratio cooling / heat','P<sub>c</sub> / P<sub>l</sub>',function(v,r){return f(r.Pc)+' / '+f(r.Pl);},function(v,r){return r.Pc/r.Pl;},'–')]}
 ],
 checks:[
  chk('Bending aman',function(v,r){return r.SF1>=1;},function(v,r){return 'SF = '+f(r.SF1)+'.';}),
  chk('Wear aman',function(v,r){return r.SF2>=1;},function(v,r){return 'SF = '+f(r.SF2)+'.';}),
  chk('Heat terbuang cukup',function(v,r){return r.SF3>=1;},function(v,r){return 'Ratio cooling/heat = '+f(r.SF3)+'.';}),
  chk('z₂ ≥ 27',function(v){return v.z2>=27;},function(v){return 'z₂ = '+f(v.z2)+'.';})
 ],
 conclude:function(v,r,ok){return 'λ = <b>'+f(r.lam)+'°</b>, efficiency <b>'+f(r.eta)+'</b>, torque output <b>'+f(r.T2)+' N·m</b>. '+(ok?'Calculation memenuhi.':'Periksa butir yang gagal (sering heat!).');},
 note:'Worm silindris. Untuk design final ikuti AGMA 6034 / ISO 14521 / DIN 3996. Kw dan σ allowable hanya estimate.',
 svg:function(v,r){
  var cy=88, R=78, cx=210;
  var th='';for(var x=110;x<=310;x+=14) th+='<line class="ln" x1="'+x+'" y1="'+(cy-22)+'" x2="'+(x+8)+'" y2="'+(cy+22)+'"/>';
  return sv('<rect class="fl" x="100" y="'+(cy-22)+'" width="220" height="44" rx="6" fill-opacity=".6"/>'+th+
   '<circle class="fl" cx="'+cx+'" cy="'+(cy+22+R)+'" r="'+R+'" fill-opacity=".6"/>'+toothSvgOpts(cx,cy+22+R,R,Math.min(v.z2,50),50)+'<circle class="ln" cx="'+cx+'" cy="'+(cy+22+R)+'" r="5"/>'+
   G('geometry',AD(100,cy-34,320,cy-34)+T(210,cy-40,'worm  d₁ = '+f(v.d1)+' mm','td','middle')+AD(cx-R,cy+22+R*2+14,cx+R,cy+22+R*2+14)+T(cx,cy+22+R*2+28,'wheel  d₂ = '+f(r.d2)+' mm','td','middle')+T(330,cy+8,'λ = '+f(r.lam)+'°','td'))+
   G('speed','<path class="load glow" d="M120 '+(cy+36)+' A16 7 0 1 0 150 '+(cy+36)+'" marker-end="url(#al)"/>'+T(135,cy+54,'V<sub>s</sub> = '+f(r.Vs)+' m/s','tl','middle'))+
   G('force',AL(cx+2,cy+22+R-90,cx+54,cy+22+R-90)+T(cx+58,cy+22+R-86,'W<sub>t1</sub>','tl')+AL(cx,cy+34,cx,cy+34+0.01)+AL(cx+R+6,cy+22+R,cx+R+6,cy+22+R+40)+T(cx+R+12,cy+22+R+44,'W<sub>t2</sub>','tl'))+
   G('strength','<polygon class="fl glow" points="340,248 348,214 360,214 368,248"/>'+T(354,266,'wheel teeth','td','middle')+AL(326,212,358,212)+T(326,204,'W<sub>t2</sub>','tl'))+
   G('heat','<path class="load glow" d="M40 150 q8 -14 0 -26 q-8 -14 0 -26" marker-end="url(#al)"/><path class="load glow" d="M62 150 q8 -14 0 -26 q-8 -14 0 -26" marker-end="url(#al)"/>'+T(51,172,'P<sub>l</sub>','tl','middle')+T(51,186,f(r.Pl)+' kW','tl','middle'))
  );}
});

// =====================================================================
// 17. BANTALAN LUNCUR
// =====================================================================
var BM=[['Babbitt',6,20,12],['Bronze',15,10,15],['Cast iron',3.5,2.5,3],['Nilon/polimer',3,3,3]];
MODULES.push({
 id:'journal-bearing', cat:'Support & spring', title:'Journal bearing',
 summary:'Menghitung pressure, PV, number Sommerfeld, dan friction Petroff pada journal bearing.',
 concept:'<p>Pada journal bearing rotating shaft <b>di dalam oil film</b>. Dua hal diperiksa: <b>pressure</b> p = load / (diameter × length) yang tidak boleh melebihi limit material, dan <b>PV</b> (pressure × speed) yang mewakili heat friction. Number <b>Sommerfeld</b> menggabungkan viscosity, speed, pressure, dan clearance untuk menilai pembentukan oil film.</p>',
 inputs:[
  {id:'W',label:'Radial load W',unit:'N',value:5000,min:0},
  {id:'d',label:'Shaft diameter d',unit:'mm',value:50,min:1},
  {id:'L',label:'Bearing length L',unit:'mm',value:50,min:1,hint:'L/d disarankan 0,5–1,5'},
  {id:'n',label:'Speed n',unit:'rpm',value:1500,min:1},
  {id:'eta',label:'Viscosity dinamik η',unit:'mPa·s',value:25,min:1,hint:'SAE 20 ≈ 30 pada 60 °C'},
  {id:'c',label:'Clearance radial c',unit:'mm',value:0.05,min:.001,hint:'c/r ≈ 0,001–0,002'},
  {id:'mat',label:'Material bearing',unit:'',value:1,options:BM.map(function(x,i){return {label:x[0],value:i};})}
 ],
 steps:[
  {title:'Pressure, speed, dan PV',hl:['load','geseran'],cap:'Load <b>W</b> ditahan area proyeksi <b>d × L</b>.',
   why:'Mean pressure p = W/(L·d). Surface speed V = π d n / 60000. Hasil kali PV mewakili heat friction per unit area.',
   rows:[row('p','p','Projected pressure','p = W / (L · d)',function(v){return f(v.W)+' / ('+f(v.L)+' × '+f(v.d)+')';},function(v){return v.W/(v.L*v.d);},'MPa'),
    row('V','V','Surface speed','V = π · d · n / 60000',function(v){return 'π × '+f(v.d)+' × '+f(v.n)+' / 60000';},function(v){return PI*v.d*v.n/60000;},'m/s'),
    row('PV','PV','Hasil PV','PV = p · V',function(v,r){return f(r.p)+' × '+f(r.V);},function(v,r){return r.p*r.V;},'MPa·m/s')]},
  {title:'Bandingkan dengan limit material',hl:['load'],cap:'Tiap material punya limit pressure, speed, dan PV.',
   why:'Limit allowable pressure, allowable speed, dan Allowable pV diambil dari material bearing.',
   rows:[row('pa','p<sub>allow</sub>','Allowable pressure','data material',function(v){return BM[v.mat][0]+' → '+f(BM[v.mat][1]);},function(v){return BM[v.mat][1];},'MPa'),
    row('Va','V<sub>allow</sub>','Allowable speed','data material',function(v){return f(BM[v.mat][2]);},function(v){return BM[v.mat][2];},'m/s'),
    row('PVa','PV<sub>allow</sub>','Allowable pV','data material',function(v){return f(BM[v.mat][3]);},function(v){return BM[v.mat][3];},'MPa·m/s')]},
  {title:'Number Sommerfeld',hl:['film'],cap:'Film oil terbentuk di clearance antara shaft dan bearing.',
   why:'S = (r/c)² · η·N / P (η dalam Pa·s, N speed/detik, P pressure dalam Pa). S small berarti film thin dan rawan contact metal; S large berarti film lebih thickness.',
   rows:[row('rc','r/c','Ratio radius-radius / clearance','(d/2) / c',function(v){return '('+f(v.d)+'/2) / '+f(v.c);},function(v){return (v.d/2)/v.c;},'–'),
    row('N','N','Revolutions per second','n / 60',function(v){return f(v.n)+' / 60';},function(v){return v.n/60;},'rev/s'),
    row('S','S','Number Sommerfeld','S = (r/c)² · η N / P',function(v,r){return f(r.rc)+'² × '+f(v.eta/1000)+' × '+f(r.N)+' / '+f(r.p*1e6);},function(v,r){return r.rc*r.rc*(v.eta/1000)*r.N/(r.p*1e6);},'–')]},
  {title:'Friction Petroff & power friction',hl:['geseran'],cap:'Friction viskos dalam oil film menimbulkan heat.',
   why:'Untuk bearing tanpa inclined load, friction coefficient Petroff f = 2π² (η N / P)(r/c). Torque friction = f·W·r dan power friction = torque × angular velocity.',
   rows:[row('f','f','Friction coefficient Petroff','f = 2π² · (η N / P) · (r/c)',function(v,r){return '2π² × ('+f(v.eta/1000)+' × '+f(r.N)+' / '+f(r.p*1e6)+') × '+f(r.rc);},function(v,r){return 2*PI*PI*((v.eta/1000)*r.N/(r.p*1e6))*r.rc;},'–'),
    row('Tf','T<sub>f</sub>','Torque friction','f · W · d/2 / 1000',function(v,r){return f(r.f)+' × '+f(v.W)+' × '+f(v.d/2)+' / 1000';},function(v,r){return r.f*v.W*(v.d/2)/1000;},'N·m'),
    row('Pl','P<sub>fric</sub>','Power friction','T<sub>f</sub> · 2π · N',function(v,r){return f(r.Tf)+' × 2π × '+f(r.N);},function(v,r){return r.Tf*2*PI*r.N;},'W')]}
 ],
 checks:[
  chk('Pressure ≤ allowable',function(v,r){return r.p<=r.pa;},function(v,r){return 'p = '+f(r.p)+' ≤ '+f(r.pa)+' MPa.';}),
  chk('Speed ≤ allowable',function(v,r){return r.V<=r.Va;},function(v,r){return 'V = '+f(r.V)+' ≤ '+f(r.Va)+' m/s.';}),
  chk('PV ≤ allowable',function(v,r){return r.PV<=r.PVa;},function(v,r){return 'PV = '+f(r.PV)+' ≤ '+f(r.PVa)+'.';})
 ],
 conclude:function(v,r,ok){return 'p = <b>'+f(r.p)+' MPa</b>, PV = <b>'+f(r.PV)+'</b>, S = <b>'+f(r.S)+'</b>, power friction <b>'+f(r.Pl)+' W</b>. '+(ok?'Bearing memenuhi.':'Perbesar d/L atau ganti material.');},
 note:'Minimum thickness film (Raimondi–Boyd) belum dihitung. Limit material adalah estimate.',
 svg:function(v,r){
  var cx=140, cy=140, R=88, ex=14;
  return sv('<circle class="fl" cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill-opacity=".3"/><circle cx="'+cx+'" cy="'+cy+'" r="'+(R-3)+'" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.5"/>'+
   G('film','<circle cx="'+(cx-ex*0.6)+'" cy="'+(cy+ex)+'" r="'+(R-14)+'" class="fl glow" fill="var(--card)"/><path d="M'+(cx+30)+' '+(cy+R-6)+' q20 -18 44 -34" class="dim glow" fill="none"/>'+T(cx+84,cy+R-30,'oil film','td')+AD(cx+R-4,cy+4,cx+R-4+0.01,cy+4)+T(cx-R+4,cy-R-4+10,'c','td'))+
   G('geseran','<path class="load glow" d="M'+(cx-30)+' '+(cy-8)+' A32 32 0 1 1 '+(cx+30)+' '+(cy-8)+'" marker-end="url(#al)"/>'+T(cx,cy+8,'n = '+f(v.n)+' rpm','tl','middle'))+
   G('load',AL(cx-ex*0.6,cy+ex+20,cx-ex*0.6,cy+R+28)+T(cx-ex*0.6+8,cy+R+10,'W','tl')+
     '<rect class="fl" x="290" y="86" width="100" height="'+clamp(v.d*1.4,40,80)+'" fill-opacity=".6"/><rect class="hatch" x="290" y="'+(86+clamp(v.d*1.4,40,80)/2-8)+'" width="100" height="16"/>'+
     AD(290,78,390,78)+T(340,72,'L = '+f(v.L)+' mm','td','middle')+AL(310,200,310,240)+AL(340,200,340,240)+AL(370,200,370,240)+T(340,258,'p = '+f(r.p)+' MPa','tl','middle'))
  );}
});

// =====================================================================
// 18. KOPLING
// =====================================================================
MODULES.push({
 id:'coupling', cat:'Power transmission', title:'Coupling (flange & friction)',
 summary:'Memeriksa bolt flange coupling dan menghitung torque capacity serta time engagement friction clutch.',
 concept:'<p><b>Flange coupling</b> menyambung dua shaft dengan bolt: torque diteruskan sebagai <b>shear pada bolt</b> yang tersusun melingkar. <b>Friction clutch</b> (clutch) meneruskan torque lewat friction plate yang ditekan: kapasitasnya bergantung friction, clamping force, dan radius-mean radius. Keduanya dirancang dengan <b>design torque</b> (torque × service factor).</p>',
 inputs:[
  {id:'P',label:'Power P',unit:'kW',value:11,min:0},
  {id:'n',label:'Speed n',unit:'rpm',value:1450,min:1},
  {id:'fc',label:'Service factor',unit:'–',value:1.5,min:1},
  {id:'nb',label:'Number of bolts (flange)',unit:'–',value:6,min:1},
  {id:'Db',label:'Bolt circle diameter',unit:'mm',value:120,min:1},
  {id:'db',label:'Bolt diameter',unit:'mm',value:10,min:1},
  {id:'tf',label:'Flange thickness',unit:'mm',value:12,min:1},
  {id:'dh',label:'Hub diameter',unit:'mm',value:60,min:1},
  {id:'Sy',label:'Yield bolt/flange S<sub>y</sub>',unit:'MPa',value:350,min:1},
  {id:'SF',label:'Safety factor',unit:'–',value:3,min:1},
  {id:'ro',label:'Radius outer clutch',unit:'mm',value:100,min:1},
  {id:'ri',label:'Inner radius clutch',unit:'mm',value:60,min:1},
  {id:'ns',label:'Number of friction surfaces',unit:'–',value:2,min:1},
  {id:'mu',label:'Friction coefficient',unit:'–',value:0.3,min:.05},
  {id:'Fa',label:'Clamping force axial',unit:'N',value:2500,min:0},
  {id:'pa',label:'Allowable pressure lining',unit:'MPa',value:0.5,min:.05},
  {id:'I',label:'Inertia load',unit:'kg·m²',value:0.5,min:0},
  {id:'TL',label:'Torque load',unit:'N·m',value:50,min:0}
 ],
 steps:[
  {title:'Design torque',hl:['torque'],cap:'Coupling dirancang untuk torque <b>T<sub>d</sub></b> yang lebih large dari nominal torque.',
   why:'Torque dari power dan speed, dikalikan service factor untuk menutup load shock.',
   rows:[row('T','T','Torque','T = 9549·P / n',function(v){return '9549 × '+f(v.P)+' / '+f(v.n);},function(v){return 9549*v.P/v.n;},'N·m'),
    row('Td','T<sub>d</sub>','Design torque','T<sub>d</sub> = f<sub>c</sub>·T',function(v,r){return f(v.fc)+' × '+f(r.T);},function(v,r){return v.fc*r.T;},'N·m')]},
  {title:'Flange coupling: force & stress bolt',hl:['bolt'],cap:'Bolt memikul peripheral force pada bolt circle.',
   why:'Total force pada bolt circle dibagi number of bolts. Bolt mengalami shear dan bearing; flange mengalami shear di hub.',
   rows:[row('Fb','F<sub>b</sub>','Force per bolt','F<sub>b</sub> = 2·T<sub>d</sub>·1000 / (D<sub>b</sub>·n<sub>b</sub>)',function(v,r){return '2 × '+f(r.Td)+' × 1000 / ('+f(v.Db)+' × '+f(v.nb)+')';},function(v,r){return 2*r.Td*1000/(v.Db*v.nb);},'N'),
    row('tb','τ<sub>b</sub>','Shear bolt','4F<sub>b</sub> / (π·d<sub>b</sub>²)',function(v,r){return '4 × '+f(r.Fb)+' / (π × '+f(v.db)+'²)';},function(v,r){return 4*r.Fb/(PI*v.db*v.db);},'MPa'),
    row('sb','σ<sub>br</sub>','Bearing bolt','F<sub>b</sub> / (d<sub>b</sub>·t<sub>f</sub>)',function(v,r){return f(r.Fb)+' / ('+f(v.db)+' × '+f(v.tf)+')';},function(v,r){return r.Fb/(v.db*v.tf);},'MPa'),
    row('tfl','τ<sub>flange</sub>','Shear flange pada hub','2·T<sub>d</sub>·1000 / (π·d<sub>h</sub>²·t<sub>f</sub>)',function(v,r){return '2 × '+f(r.Td)+' × 1000 / (π × '+f(v.dh)+'² × '+f(v.tf)+')';},function(v,r){return 2*r.Td*1000/(PI*v.dh*v.dh*v.tf);},'MPa'),
    row('ta','τ<sub>allow</sub>','Allowable shear','0,577·S<sub>y</sub> / SF',function(v){return '0,577 × '+f(v.Sy)+' / '+f(v.SF);},function(v){return 0.577*v.Sy/v.SF;},'MPa'),
    row('sa','σ<sub>allow</sub>','Allowable bearing','S<sub>y</sub> / SF',function(v){return f(v.Sy)+' / '+f(v.SF);},function(v){return v.Sy/v.SF;},'MPa')]},
  {title:'Friction clutch: torque capacity',hl:['clutch'],cap:'Friction surface berbentuk ring dengan radius-radius <b>r<sub>i</sub></b> dan <b>r<sub>o</sub></b>.',
   why:'Dengan asumsi wear uniform (design), torque T = n<sub>s</sub>·μ·F<sub>a</sub>·r<sub>m</sub>. Pressure terbesar terjadi di radius-inner radius.',
   rows:[row('rm','r<sub>m</sub>','Mean radius','(r<sub>o</sub> + r<sub>i</sub>)/2',function(v){return '('+f(v.ro)+' + '+f(v.ri)+')/2';},function(v){return (v.ro+v.ri)/2;},'mm'),
    row('Tc','T<sub>c</sub>','Torque coupling (wear uniform)','T<sub>c</sub> = n<sub>s</sub>·μ·F<sub>a</sub>·r<sub>m</sub> / 1000',function(v,r){return f(v.ns)+' × '+f(v.mu)+' × '+f(v.Fa)+' × '+f(r.rm)+' / 1000';},function(v,r){return v.ns*v.mu*v.Fa*r.rm/1000;},'N·m'),
    row('pm','p<sub>max</sub>','Maximum pressure','F<sub>a</sub> / (2π·r<sub>i</sub>·(r<sub>o</sub>−r<sub>i</sub>))',function(v){return f(v.Fa)+' / (2π × '+f(v.ri)+' × ('+f(v.ro)+' − '+f(v.ri)+'))';},function(v){return v.Fa/(2*PI*v.ri*(v.ro-v.ri));},'MPa')]},
  {title:'Time engagement & energy heat',hl:['torque','clutch'],cap:'Selama slip, energy berubah menjadi heat pada lining friction.',
   why:'Load dipercepat oleh selisih torque (T<sub>c</sub> − T<sub>L</sub>). Time engagement t = I·ω / (T<sub>c</sub> − T<sub>L</sub>); energy heat ≈ ½·T<sub>c</sub>·ω·t.',
   rows:[row('w','ω','Initial angular velocity','2π·n / 60',function(v){return '2π × '+f(v.n)+' / 60';},function(v){return 2*PI*v.n/60;},'rad/s'),
    row('te','t','Time engagement','I·ω / (T<sub>c</sub> − T<sub>L</sub>)',function(v,r){return f(v.I)+' × '+f(r.w)+' / ('+f(r.Tc)+' − '+f(v.TL)+')';},function(v,r){return r.Tc>v.TL?v.I*r.w/(r.Tc-v.TL):NaN;},'s'),
    row('Eh','E','Energy heat per engagement','½·T<sub>c</sub>·ω·t',function(v,r){return '½ × '+f(r.Tc)+' × '+f(r.w)+' × '+f(r.te);},function(v,r){return 0.5*r.Tc*r.w*r.te;},'J')]}
 ],
 checks:[
  chk('Flange aman',function(v,r){return r.tb<=r.ta&&r.tfl<=r.ta&&r.sb<=r.sa;},function(v,r){return 'τ bolt '+f(r.tb)+', bearing '+f(r.sb)+', τ flange '+f(r.tfl)+' MPa.';}),
  chk('Torque clutch ≥ design torque',function(v,r){return r.Tc>=r.Td;},function(v,r){return 'T<sub>c</sub> = '+f(r.Tc)+' N·m, T<sub>d</sub> = '+f(r.Td)+' N·m.';}),
  chk('Pressure lining ≤ allowable',function(v,r){return r.pm<=v.pa;},function(v,r){return 'p = '+f(r.pm)+' ≤ '+f(v.pa)+' MPa.';})
 ],
 conclude:function(v,r,ok){return 'T<sub>d</sub> = <b>'+f(r.Td)+' N·m</b>; force per bolt <b>'+f(r.Fb)+' N</b>; torque clutch <b>'+f(r.Tc)+' N·m</b>, time ikat <b>'+f(r.te)+' s</b>. '+(ok?'Memenuhi.':'Periksa butir yang gagal.');},
 note:'Flange coupling rigid tidak meredam ketidaklurusan. Heat per engagement dan frequency ikat menentukan life lining friction.',
 svg:function(v,r){
  var cx=110, cy=130, R=76, bc=R*0.72*clamp(v.Db/120,0.6,1.1), nb=Math.round(clamp(v.nb,3,12)), dots='';
  for(var k=0;k<nb;k++){var a=k*2*PI/nb; dots+='<circle class="fl glow" cx="'+(cx+bc*Math.cos(a))+'" cy="'+(cy+bc*Math.sin(a))+'" r="6"/>';}
  var cx2=320, ro=clamp(v.ro*0.7,40,72), ri=clamp(v.ri*0.7,20,ro-12);
  return sv('<circle class="fl" cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill-opacity=".5"/><circle class="fl" cx="'+cx+'" cy="'+cy+'" r="'+clamp(v.dh*0.5,18,38)+'"/>'+
   G('bolt',dots+T(cx,cy+R+26,'flange · '+nb+' bolt','td','middle'))+
   G('torque','<path class="load glow" d="M'+(cx-R-14)+' '+(cy+30)+' A'+(R+14)+' '+(R+14)+' 0 0 1 '+(cx-R-14)+' '+(cy-30)+'" marker-end="url(#al)"/>'+T(cx-R-4,cy-36,'T','tl','end')+T(cx,cy+4,'T<sub>d</sub> = '+f(r.Td)+' N·m','tl','middle'))+
   '<circle cx="'+cx2+'" cy="'+cy+'" r="'+ro+'" class="fl" fill-opacity=".4"/>'+
   G('clutch','<circle cx="'+cx2+'" cy="'+cy+'" r="'+ro+'" class="hatch glow"/><circle cx="'+cx2+'" cy="'+cy+'" r="'+ri+'" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.6"/>'+
     AL(cx2+ro+20,cy,cx2+ro+2,cy)+T(cx2+ro+8,cy-10,'F<sub>a</sub>','tl')+AD(cx2-ro,cy+ro+16,cx2+ro,cy+ro+16)+T(cx2,cy+ro+32,'r<sub>o</sub>, r<sub>i</sub> · T<sub>c</sub> = '+f(r.Tc)+' N·m','td','middle'))
  );}
});

// =====================================================================
// 19. PEGAS CAKRAM
// =====================================================================
MODULES.push({
 id:'disc-spring', cat:'Support & spring', title:'Disc (Belleville) spring',
 summary:'Menghitung force, stress, dan arrangement series/parallel disc (Belleville) spring dengan method Almen–Laszlo.',
 concept:'<p>Disc (Belleville) spring berbentuk <b>piringan conical</b>. Saat ditekan, ia menjadi pipih. Keistimewaannya: large force pada deflection sangat small, dan hubungan force–deflection <b>tidak linear</b>. Beberapa disc dapat disusun <b>parallel</b> (force bertambah) atau <b>series</b> (deflection bertambah).</p>',
 inputs:[
  {id:'Do',label:'Outer diameter D<sub>o</sub>',unit:'mm',value:50,min:1},
  {id:'Di',label:'Inner diameter D<sub>i</sub>',unit:'mm',value:25.4,min:1},
  {id:'t',label:'Thickness t',unit:'mm',value:2,min:.1},
  {id:'h',label:'Free cone height h₀',unit:'mm',value:1.1,min:.1},
  {id:'dl',label:'Working deflection δ',unit:'mm',value:0.6,min:0},
  {id:'E',label:'Modulus E',unit:'MPa',value:206000,min:1},
  {id:'nu',label:'Poisson ν',unit:'–',value:0.3,min:.1},
  {id:'Sy',label:'Allowable stress',unit:'MPa',value:1400,min:1},
  {id:'np',label:'Disc parallel',unit:'–',value:1,min:1},
  {id:'ns',label:'Tumpukan series',unit:'–',value:1,min:1}
 ],
 steps:[
  {title:'Constant shape',hl:['dimensions'],cap:'Diameter ratio menentukan constant spring.',
   why:'Constant K₁, C₁, C₂ hanya bergantung pada diameter ratio α = D<sub>o</sub>/D<sub>i</sub>.',
   rows:[row('al','α','Diameter ratio','D<sub>o</sub> / D<sub>i</sub>',function(v){return f(v.Do)+' / '+f(v.Di);},function(v){return v.Do/v.Di;},'–'),
    row('K1','K₁','Constant K₁','(1/π)·((α−1)/α)² / ((α+1)/(α−1) − 2/ln α)',function(v,r){return '(1/π) × (('+f(r.al)+'−1)/'+f(r.al)+')² / (('+f(r.al)+'+1)/('+f(r.al)+'−1) − 2/ln '+f(r.al)+')';},function(v,r){var a=r.al;return (1/PI)*Math.pow((a-1)/a,2)/((a+1)/(a-1)-2/Math.log(a));},'–'),
    row('C1','C₁','Constant C₁','6/(π ln α) · ((α−1)/ln α − 1)',function(v,r){return '6/(π × ln '+f(r.al)+') × (('+f(r.al)+'−1)/ln '+f(r.al)+' − 1)';},function(v,r){var a=r.al;return 6/(PI*Math.log(a))*((a-1)/Math.log(a)-1);},'–'),
    row('C2','C₂','Constant C₂','6/(π ln α) · (α−1)/2',function(v,r){return '6/(π × ln '+f(r.al)+') × ('+f(r.al)+'−1)/2';},function(v,r){var a=r.al;return 6/(PI*Math.log(a))*(a-1)/2;},'–')]},
  {title:'Force satu disc',hl:['load','deflection'],cap:'Force rise tidak linear terhadap deflection.',
   why:'Equation Almen–Laszlo: F = 4Eδ / ((1−ν²)K₁D<sub>o</sub>²) · [ (h₀ − δ/2)(h₀ − δ)t + t³ ]. Factor di depan kurung kita sebut <i>fak</i>.',
   rows:[row('fac','fak','Factor di depan kurung','4Eδ / ((1−ν²)·K₁·D<sub>o</sub>²)',function(v,r){return '4 × '+f(v.E)+' × '+f(v.dl)+' / ((1−'+f(v.nu)+'²) × '+f(r.K1)+' × '+f(v.Do)+'²)';},function(v,r){return 4*v.E*v.dl/((1-v.nu*v.nu)*r.K1*v.Do*v.Do);},'–'),
    row('F1','F','Force satu disc','F = fak · [ (h₀−δ/2)(h₀−δ)t + t³ ]',function(v,r){return f(r.fac)+' × [ ('+f(v.h)+'−'+f(v.dl/2)+')('+f(v.h)+'−'+f(v.dl)+') × '+f(v.t)+' + '+f(v.t)+'³ ]';},function(v,r){return r.fac*((v.h-v.dl/2)*(v.h-v.dl)*v.t+Math.pow(v.t,3));},'N')]},
  {title:'Maximum stress',hl:['stress'],cap:'Stress terbesar di <b>inner edge</b> disc.',
   why:'Stress terbesar di inner edge (compression): σ = fak · [ C₁(h₀−δ/2) + C₂·t ].',
   rows:[row('sg','σ','Maximum stress','σ = fak·[ C₁(h₀−δ/2) + C₂ t ]',function(v,r){return f(r.fac)+' × [ '+f(r.C1)+' × ('+f(v.h)+'−'+f(v.dl/2)+') + '+f(r.C2)+' × '+f(v.t)+' ]';},function(v,r){return r.fac*(r.C1*(v.h-v.dl/2)+r.C2*v.t);},'MPa'),
    row('SF','SF','Safety factor','S<sub>allow</sub> / σ',function(v,r){return f(v.Sy)+' / '+f(r.sg);},function(v,r){return v.Sy/r.sg;},'–'),
    row('ht','h₀/t','Ratio height/thickness','h₀ / t',function(v){return f(v.h)+' / '+f(v.t);},function(v){return v.h/v.t;},'–')]},
  {title:'Arrangement series & parallel',hl:['load','deflection'],cap:'Parallel menambah force, series menambah deflection.',
   why:'Disc yang ditumpuk searah (parallel) berbagi deflection tetapi gayanya dijumlahkan; yang berselang-seling (series) menjumlahkan deflection.',
   rows:[row('Ft','F<sub>total</sub>','Force arrangement','n<sub>p</sub> · F',function(v,r){return f(v.np)+' × '+f(r.F1);},function(v,r){return v.np*r.F1;},'N'),
    row('dT','δ<sub>total</sub>','Deflection arrangement','n<sub>s</sub> · δ',function(v){return f(v.ns)+' × '+f(v.dl);},function(v){return v.ns*v.dl;},'mm')]}
 ],
 checks:[
  chk('Stress ≤ allowable (SF ≥ 1)',function(v,r){return r.SF>=1;},function(v,r){return 'SF = '+f(r.SF)+'.';}),
  chk('Deflection ≤ h₀',function(v){return v.dl<=v.h;},function(v){return 'δ = '+f(v.dl)+' ≤ h₀ = '+f(v.h)+' mm.';})
 ],
 conclude:function(v,r,ok){return 'Force satu disc <b>'+f(r.F1)+' N</b> pada deflection '+f(v.dl)+' mm, stress <b>'+f(r.sg)+' MPa</b> (SF '+f(r.SF)+'). '+(ok?'Memenuhi.':'Kurangi deflection atau perbesar thickness.');},
 note:'Curve force–deflection tidak linear; fatigue dan setting (presetting) perlu data DIN 2092/2093.',
 svg:function(v,r){
  var cx=210, sc=2.6, xo=clamp(v.Do/2*sc,50,140), xi=clamp(v.Di/2*sc,18,xo-14), hp=clamp(v.h*34,22,60), t=clamp(v.t*7,8,18), y0=120;
  function half(sg){var xi_=cx+sg*xi, xo_=cx+sg*xo;return '<polygon class="fl" points="'+xi_+','+y0+' '+xo_+','+(y0+hp)+' '+xo_+','+(y0+hp+t)+' '+xi_+','+(y0+t)+'"/>';}
  return sv(half(1)+half(-1)+'<line class="thin" x1="'+cx+'" y1="60" x2="'+cx+'" y2="250"/>'+
   G('dimensions',AD(cx-xo,y0+hp+t+22,cx+xo,y0+hp+t+22)+T(cx,y0+hp+t+38,'D<sub>o</sub> = '+f(v.Do)+' mm','td','middle')+AD(cx+xo+16,y0,cx+xo+16,y0+hp)+T(cx+xo+22,y0+hp/2+4,'h₀','td')+AD(cx+xi,y0-14,cx-xi,y0-14)+T(cx,y0-20,'D<sub>i</sub>','td','middle'))+
   G('load',AL(cx+xi,y0-52,cx+xi,y0-4)+AL(cx-xi,y0-52,cx-xi,y0-4)+T(cx+xi+8,y0-40,'F','tl')+AL(cx+xo,y0+hp+t+60,cx+xo,y0+hp+t+6)+AL(cx-xo,y0+hp+t+60,cx-xo,y0+hp+t+6))+
   G('deflection',AD(cx+xo+50,y0,cx+xo+50,y0+clamp(v.dl*34,32,hp+20))+T(cx+xo+58,y0+14,'δ = '+f(v.dl)+' mm','td'))+
   G('stress','<circle class="load glow" cx="'+(cx+xi)+'" cy="'+(y0+t/2)+'" r="9"/><circle class="load glow" cx="'+(cx-xi)+'" cy="'+(y0+t/2)+'" r="9"/>'+T(cx,y0+hp+t+84,'σ max (inner edge) = '+f(r.sg)+' MPa','tl','middle'))
  );}
});

// =====================================================================
// 20. REM
// =====================================================================
MODULES.push({
 id:'brake', cat:'Power transmission', title:'Brake (block & disc)',
 summary:'Menentukan torque brake yang dibutuhkan lalu memeriksa brake block, brake disc, dan rise temperature.',
 concept:'<p>Brake mengubah <b>energy motion menjadi heat</b>. Langkah initial selalu sama: hitung <b>torque brake yang diperlukan</b> dari inertia dan time berhenti. Setelah itu brake dipilih dan diperiksa: torque harus cukup, <b>pressure lining</b> tidak melebihi allowable, dan <b>temperature</b> component tidak terlalu height.</p>',
 inputs:[
  {id:'I',label:'Total inertia I',unit:'kg·m²',value:2,min:0},
  {id:'n',label:'Initial speed',unit:'rpm',value:1450,min:1},
  {id:'ts',label:'Time berhenti diminta',unit:'s',value:3,min:.1},
  {id:'TL',label:'Torque load membantu',unit:'N·m',value:0,min:0},
  {id:'r',label:'Radius drum (block)',unit:'mm',value:150,min:1},
  {id:'mub',label:'Friction block',unit:'–',value:0.35,min:.05},
  {id:'Fa',label:'Lever force',unit:'N',value:500,min:0},
  {id:'ll',label:'Lever length',unit:'mm',value:400,min:1},
  {id:'lb',label:'Engsel ke block',unit:'mm',value:100,min:1},
  {id:'Ab',label:'Block area',unit:'mm²',value:4000,min:1},
  {id:'pb',label:'Allowable pressure block',unit:'MPa',value:0.8,min:.05},
  {id:'ro',label:'Radius outer bearing (disc)',unit:'mm',value:140,min:1},
  {id:'ri',label:'Inner radius bearing',unit:'mm',value:90,min:1},
  {id:'nd',label:'Surface friction disc',unit:'–',value:2,min:1},
  {id:'mud',label:'Friction bearing disc',unit:'–',value:0.4,min:.05},
  {id:'Fd',label:'Clamping force',unit:'N',value:1500,min:0},
  {id:'Ad',label:'Pad area',unit:'mm²',value:3000,min:1},
  {id:'pd',label:'Allowable pressure bearing',unit:'MPa',value:1.5,min:.05},
  {id:'m',label:'Mass rotor',unit:'kg',value:5,min:.1},
  {id:'cp',label:'Heat type',unit:'J/kg·K',value:460,min:100}
 ],
 steps:[
  {title:'Kebutuhan torque brake',hl:['kebutuhan'],cap:'Rotating shaft harus kehilangan semua energy geraknya.',
   why:'Energy kinetic rotor = ½·I·ω². Agar berhenti dalam time t<sub>s</sub>, mean torque brake = I·ω / t<sub>s</sub> (dikurangi torque load yang membantu).',
   rows:[row('w','ω','Initial angular velocity','2π·n / 60',function(v){return '2π × '+f(v.n)+' / 60';},function(v){return 2*PI*v.n/60;},'rad/s'),
    row('E','E','Energy kinetic','E = ½·I·ω²',function(v,r){return '½ × '+f(v.I)+' × '+f(r.w)+'²';},function(v,r){return 0.5*v.I*r.w*r.w;},'J'),
    row('Tr','T<sub>perlu</sub>','Torque brake diperlukan','I·ω / t<sub>s</sub> − T<sub>L</sub>',function(v,r){return f(v.I)+' × '+f(r.w)+' / '+f(v.ts)+' − '+f(v.TL);},function(v,r){return v.I*r.w/v.ts-v.TL;},'N·m')]},
  {title:'Brake block',hl:['block'],cap:'Lever memperbesar clamping force block ke drum.',
   why:'Normal force block N = F·(l/l<sub>b</sub>) (ratio lever). Torque brake = μ·N·r. Pressure block = N / area.',
   rows:[row('N','N','Normal force block','N = F<sub>a</sub>·l / l<sub>b</sub>',function(v){return f(v.Fa)+' × '+f(v.ll)+' / '+f(v.lb);},function(v){return v.Fa*v.ll/v.lb;},'N'),
    row('Tb','T<sub>b</sub>','Torque brake block','μ·N·r / 1000',function(v,r){return f(v.mub)+' × '+f(r.N)+' × '+f(v.r)+' / 1000';},function(v,r){return v.mub*r.N*v.r/1000;},'N·m'),
    row('pbs','p<sub>solid</sub>','Pressure block','N / A<sub>b</sub>',function(v,r){return f(r.N)+' / '+f(v.Ab);},function(v,r){return r.N/v.Ab;},'MPa')]},
  {title:'Brake disc',hl:['disc'],cap:'Bearing menjepit disc pada effective radius.',
   why:'Torque = number of surface × μ × clamping force × effective radius.',
   rows:[row('re','r<sub>e</sub>','Effective radius','(r<sub>o</sub> + r<sub>i</sub>)/2',function(v){return '('+f(v.ro)+' + '+f(v.ri)+')/2';},function(v){return (v.ro+v.ri)/2;},'mm'),
    row('Td','T<sub>d</sub>','Torque brake disc','n<sub>d</sub>·μ·F<sub>d</sub>·r<sub>e</sub> / 1000',function(v,r){return f(v.nd)+' × '+f(v.mud)+' × '+f(v.Fd)+' × '+f(r.re)+' / 1000';},function(v,r){return v.nd*v.mud*v.Fd*r.re/1000;},'N·m'),
    row('pds','p<sub>bearing</sub>','Bearing pressure','F<sub>d</sub> / A<sub>d</sub>',function(v){return f(v.Fd)+' / '+f(v.Ad);},function(v){return v.Fd/v.Ad;},'MPa')]},
  {title:'Heat & rise temperature',hl:['heat'],cap:'Seluruh energy kinetic menjadi heat pada rotor.',
   why:'Jika semua energy diserap rotor tanpa cooling: ΔT = E / (m·c). Pengereman berulang membuat temperature lebih height.',
   rows:[row('dT','ΔT','Rise temperature per pengereman','E / (m·c)',function(v,r){return f(r.E)+' / ('+f(v.m)+' × '+f(v.cp)+')';},function(v,r){return r.E/(v.m*v.cp);},'K'),
    row('Pav','P<sub>mean</sub>','Mean power heat','E / t<sub>s</sub>',function(v,r){return f(r.E)+' / '+f(v.ts);},function(v,r){return r.E/v.ts;},'W')]}
 ],
 checks:[
  chk('Brake block: torque cukup',function(v,r){return r.Tb>=r.Tr;},function(v,r){return 'T<sub>b</sub> = '+f(r.Tb)+' vs perlu '+f(r.Tr)+' N·m.';}),
  chk('Brake block: pressure ≤ allowable',function(v,r){return r.pbs<=v.pb;},function(v,r){return 'p = '+f(r.pbs)+' ≤ '+f(v.pb)+' MPa.';}),
  chk('Brake disc: torque cukup',function(v,r){return r.Td>=r.Tr;},function(v,r){return 'T = '+f(r.Td)+' vs perlu '+f(r.Tr)+' N·m.';}),
  chk('Brake disc: pressure ≤ allowable',function(v,r){return r.pds<=v.pd;},function(v,r){return 'p = '+f(r.pds)+' ≤ '+f(v.pd)+' MPa.';}),
  chk('Rise temperature ≤ 200 K',function(v,r){return r.dT<=200;},function(v,r){return 'ΔT = '+f(r.dT)+' K.';})
 ],
 conclude:function(v,r,ok){return 'Torque brake yang diperlukan <b>'+f(r.Tr)+' N·m</b>. Brake block memberi <b>'+f(r.Tb)+' N·m</b>, brake disc <b>'+f(r.Td)+' N·m</b>. '+(ok?'Kedua brake memenuhi.':'Ada criteria yang belum terpenuhi.');},
 note:'Model simple: block pendek tanpa offset; fade dan keausan lining tidak dimodelkan.',
 svg:function(v,r){
  var cx=100, cy=135, R=64, cx2=320;
  return sv('<circle class="fl" cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill-opacity=".5"/><circle class="ln" cx="'+cx+'" cy="'+cy+'" r="5"/>'+
   '<circle class="fl" cx="'+cx2+'" cy="'+cy+'" r="'+R+'" fill-opacity=".5"/><circle class="ln" cx="'+cx2+'" cy="'+cy+'" r="5"/>'+
   G('kebutuhan','<path class="load glow" d="M'+(cx-26)+' '+(cy-8)+' A28 28 0 1 1 '+(cx+26)+' '+(cy-8)+'" marker-end="url(#al)"/>'+T(cx,cy+16,'I, ω','tl','middle')+T(cx,cy+R+36,'T<sub>perlu</sub> = '+f(r.Tr)+' N·m','tl','middle'))+
   G('block','<rect class="hatch glow" x="'+(cx+R)+'" y="'+(cy-24)+'" width="16" height="48"/><line class="ln glow" x1="'+(cx+R+16)+'" y1="'+cy+'" x2="'+(cx+R+16)+'" y2="'+(cy-70)+'"/><line class="ln glow" x1="'+(cx+R+16)+'" y1="'+(cy-70)+'" x2="'+(cx+R+60)+'" y2="'+(cy-70)+'"/>'+
     AL(cx+R+60,cy-110,cx+R+60,cy-74)+T(cx+R+66,cy-96,'F','tl')+AL(cx+R+34,cy,cx+R+18,cy)+T(cx+R+30,cy+16,'N','tl'))+
   G('disc','<rect class="hatch glow" x="'+(cx2+R-24)+'" y="'+(cy-34)+'" width="12" height="68"/><rect class="hatch glow" x="'+(cx2+R+16)+'" y="'+(cy-34)+'" width="12" height="68"/>'+AL(cx2+R+52,cy,cx2+R+30,cy)+AL(cx2+R-52,cy,cx2+R-14,cy)+T(cx2+R+36,cy+22,'F<sub>d</sub>','tl')+T(cx2,cy+R+36,'T = '+f(r.Td)+' N·m','tl','middle'))+
   G('heat','<path class="load glow" d="M'+(cx2-30)+' '+(cy+10)+' q8 -12 0 -24 q-8 -12 0 -24" marker-end="url(#al)"/><path class="load glow" d="M'+(cx2)+' '+(cy+10)+' q8 -12 0 -24 q-8 -12 0 -24" marker-end="url(#al)"/>'+T(cx2-12,cy-62,'ΔT = '+f(r.dT)+' K','tl','middle'))
  );}
});

// =====================================================================
// 21. PLANETARI
// =====================================================================
var CFG=['Ring fixed: input sun, output carrier','Carrier fixed: input sun, output ring','Sun fixed: input ring, output carrier'];
MODULES.push({
 id:'planetary-gear', cat:'Power transmission', title:'Planetary gear',
 summary:'Menghitung ratio, speed, torque, dan stress teeth pada satu stage planetary gear simple.',
 concept:'<p>Planetary gear terdiri dari <b>sun</b> (di center), beberapa <b>planet</b> yang mengelilinginya, <b>ring</b> (teeth dalam), dan <b>carrier</b> yang membawa planet. Dengan menahan salah satu component, dua lainnya menjadi masukan dan keluaran dengan ratio berbeda. Load terbagi ke beberapa planet sehingga <b>ringkas dan kuat</b>.</p>',
 inputs:[
  {id:'cfg',label:'Configuration',unit:'',value:0,options:CFG.map(function(x,i){return {label:x,value:i};})},
  {id:'P',label:'Power input',unit:'kW',value:7.5,min:0},
  {id:'nin',label:'Input speed',unit:'rpm',value:1450,min:1},
  {id:'zs',label:'Sun teeth',unit:'–',value:24,min:12},
  {id:'zp',label:'Planet teeth',unit:'–',value:18,min:10},
  {id:'np',label:'Number of planets',unit:'–',value:3,min:2},
  {id:'m',label:'Module',unit:'mm',value:3,min:.5},
  {id:'b',label:'Face width',unit:'mm',value:40,min:1},
  {id:'sa',label:'Allowable bending stress',unit:'MPa',value:200,min:1},
  {id:'Ka',label:'Application factor K<sub>a</sub>',unit:'–',value:1.25,min:1},
  {id:'Kg',label:'Load distribution factor',unit:'–',value:1.15,min:1},
  {id:'eta',label:'Efficiency',unit:'–',value:0.97,min:.5}
 ],
 steps:[
  {title:'Geometry',hl:['geometry'],cap:'Ring harus mengelilingi planet: z<sub>r</sub> = z<sub>s</sub> + 2z<sub>p</sub>.',
   why:'Agar sun, planet, dan ring koaksial dengan module sama, number of teeth ring ditentukan oleh sun dan planet.',
   rows:[row('zr','z<sub>r</sub>','Ring teeth','z<sub>r</sub> = z<sub>s</sub> + 2·z<sub>p</sub>',function(v){return f(v.zs)+' + 2 × '+f(v.zp);},function(v){return v.zs+2*v.zp;},'–'),
    row('ds','d<sub>s</sub>','Diameter sun','m·z<sub>s</sub>',function(v){return f(v.m)+' × '+f(v.zs);},function(v){return v.m*v.zs;},'mm'),
    row('dp','d<sub>p</sub>','Diameter planet','m·z<sub>p</sub>',function(v){return f(v.m)+' × '+f(v.zp);},function(v){return v.m*v.zp;},'mm'),
    row('dr','d<sub>r</sub>','Diameter ring','m·z<sub>r</sub>',function(v,r){return f(v.m)+' × '+f(r.zr);},function(v,r){return v.m*r.zr;},'mm')]},
  {title:'Kinematika & ratio',hl:['kinematics'],cap:'Component yang ditahan menentukan ratio.',
   why:'Tiga component berputar bersama dengan hubungan n<sub>s</sub>·z<sub>s</sub> + n<sub>r</sub>·z<sub>r</sub> = n<sub>c</sub>·(z<sub>s</sub>+z<sub>r</sub>). Menahan satu component menghasilkan tiga configuration.',
   rows:[row('ns','n<sub>sun</sub>','Speed sun','tergantung configuration',function(v){return ['n input','n input','0 (fixed)'][v.cfg];},function(v){return [v.nin,v.nin,0][v.cfg];},'rpm'),
    row('nc','n<sub>carrier</sub>','Speed carrier','1: n/(1+z<sub>r</sub>/z<sub>s</sub>) · 2: 0 · 3: n/(1+z<sub>s</sub>/z<sub>r</sub>)',function(v,r){return [f(v.nin)+'/(1+'+f(r.zr)+'/'+f(v.zs)+')','0 (fixed)',f(v.nin)+'/(1+'+f(v.zs)+'/'+f(r.zr)+')'][v.cfg];},function(v,r){return [v.nin/(1+r.zr/v.zs),0,v.nin/(1+v.zs/r.zr)][v.cfg];},'rpm'),
    row('nr','n<sub>ring</sub>','Speed ring','1: 0 · 2: −n·z<sub>s</sub>/z<sub>r</sub> · 3: n input',function(v,r){return ['0 (fixed)','−'+f(v.nin)+' × '+f(v.zs)+'/'+f(r.zr),'n input'][v.cfg];},function(v,r){return [0,-v.nin*v.zs/r.zr,v.nin][v.cfg];},'rpm'),
    row('nout','n<sub>out</sub>','Output speed','carrier atau ring',function(v){return ['carrier','ring','carrier'][v.cfg];},function(v,r){return [r.nc,r.nr,r.nc][v.cfg];},'rpm'),
    row('i','i','Ratio','n<sub>in</sub> / n<sub>out</sub>',function(v,r){return f(v.nin)+' / '+f(r.nout);},function(v,r){return v.nin/r.nout;},'–'),
    row('nrel','n<sub>rel</sub>','Sun relatif terhadap carrier','n<sub>sun</sub> − n<sub>carrier</sub>',function(v,r){return f(r.ns)+' − '+f(r.nc);},function(v,r){return r.ns-r.nc;},'rpm')]},
  {title:'Torque & force per mesh',hl:['force'],cap:'Force di tiap contact sun–planet berbagi ke beberapa planet.',
   why:'Torque output = |i|·η·torque input. Peripheral force per mesh = 2000·T<sub>s</sub> / (d<sub>s</sub>·n<sub>p</sub>), dikali load distribution factor K<sub>g</sub>.',
   rows:[row('Tin','T<sub>in</sub>','Torque input','9549·P / n',function(v){return '9549 × '+f(v.P)+' / '+f(v.nin);},function(v){return 9549*v.P/v.nin;},'N·m'),
    row('Tout','T<sub>out</sub>','Torque output','|i|·η·T<sub>in</sub>',function(v,r){return '|'+f(r.i)+'| × '+f(v.eta)+' × '+f(r.Tin);},function(v,r){return Math.abs(r.i)*v.eta*r.Tin;},'N·m'),
    row('Ts','T<sub>s</sub>','Torque pada sun (mesh)','1,2: T<sub>in</sub> · 3: T<sub>in</sub>·z<sub>s</sub>/z<sub>r</sub>',function(v,r){return v.cfg==2?f(r.Tin)+' × '+f(v.zs)+'/'+f(r.zr):f(r.Tin);},function(v,r){return v.cfg==2?r.Tin*v.zs/r.zr:r.Tin;},'N·m'),
    row('Ft','F<sub>t</sub>','Tangential force per mesh','K<sub>g</sub>·2000·T<sub>s</sub> / (d<sub>s</sub>·n<sub>p</sub>)',function(v,r){return f(v.Kg)+' × 2000 × '+f(r.Ts)+' / ('+f(r.ds)+' × '+f(v.np)+')';},function(v,r){return v.Kg*2000*r.Ts/(r.ds*v.np);},'N'),
    row('Fpin','F<sub>pin</sub>','Load pin planet','2·F<sub>t</sub>',function(v,r){return '2 × '+f(r.Ft);},function(v,r){return 2*r.Ft;},'N')]},
  {title:'Bending stress teeth',hl:['teeth'],cap:'Planet bertindak sebagai <b>idler</b>: teeth dibebani dua side.',
   why:'Method Lewis seperti spur gear. Planet adalah idler (alternating) sehingga stress izinnya dikurangi 30%.',
   rows:[row('v','v','Peripheral speed mesh','π·d<sub>s</sub>·|n<sub>rel</sub>| / 60000',function(v,r){return 'π × '+f(r.ds)+' × '+f(Math.abs(r.nrel))+' / 60000';},function(v,r){return PI*r.ds*Math.abs(r.nrel)/60000;},'m/s'),
    row('Kv','K<sub>v</sub>','Velocity factor','3,05 / (3,05 + v)',function(v,r){return '3,05 / (3,05 + '+f(r.v)+')';},function(v,r){return 3.05/(3.05+r.v);},'–'),
    row('Ys','Y<sub>s</sub>','Form factor sun','0,154 − 0,912/z<sub>s</sub>',function(v){return '0,154 − 0,912/'+f(v.zs);},function(v){return 0.154-0.912/v.zs;},'–'),
    row('Yp','Y<sub>p</sub>','Form factor planet','0,154 − 0,912/z<sub>p</sub>',function(v){return '0,154 − 0,912/'+f(v.zp);},function(v){return 0.154-0.912/v.zp;},'–'),
    row('ss','σ<sub>s</sub>','Stress sun','K<sub>a</sub>F<sub>t</sub> / (K<sub>v</sub>·b·m·Y<sub>s</sub>)',function(v,r){return f(v.Ka)+' × '+f(r.Ft)+' / ('+f(r.Kv)+' × '+f(v.b)+' × '+f(v.m)+' × '+f(r.Ys)+')';},function(v,r){return v.Ka*r.Ft/(r.Kv*v.b*v.m*r.Ys);},'MPa'),
    row('sp','σ<sub>p</sub>','Stress planet','K<sub>a</sub>F<sub>t</sub> / (K<sub>v</sub>·b·m·Y<sub>p</sub>)',function(v,r){return f(v.Ka)+' × '+f(r.Ft)+' / ('+f(r.Kv)+' × '+f(v.b)+' × '+f(v.m)+' × '+f(r.Yp)+')';},function(v,r){return v.Ka*r.Ft/(r.Kv*v.b*v.m*r.Yp);},'MPa'),
    row('SF1','SF<sub>sun</sub>','Safety factor sun','σ<sub>allow</sub> / σ<sub>s</sub>',function(v,r){return f(v.sa)+' / '+f(r.ss);},function(v,r){return v.sa/r.ss;},'–'),
    row('SF2','SF<sub>planet</sub>','Safety factor planet','0,7·σ<sub>allow</sub> / σ<sub>p</sub>',function(v,r){return '0,7 × '+f(v.sa)+' / '+f(r.sp);},function(v,r){return 0.7*v.sa/r.sp;},'–')]}
 ],
 checks:[
  chk('Dapat dirakit ((z<sub>s</sub>+z<sub>r</sub>)/n<sub>p</sub> bulat)',function(v,r){return (v.zs+r.zr)%v.np===0;},function(v,r){return '('+f(v.zs)+'+'+f(r.zr)+')/'+f(v.np)+' = '+f((v.zs+r.zr)/v.np)+'.';}),
  chk('Planet tidak bertabrakan',function(v){return Math.sin(PI/v.np)>(v.zp+2)/(v.zs+v.zp);},function(v){return 'sin(180°/'+f(v.np)+') = '+f(Math.sin(PI/v.np))+' > '+f((v.zp+2)/(v.zs+v.zp))+'.';}),
  chk('Sun & planet aman (SF ≥ 1)',function(v,r){return Math.min(r.SF1,r.SF2)>=1;},function(v,r){return 'SF sun '+f(r.SF1)+', SF planet '+f(r.SF2)+'.';})
 ],
 conclude:function(v,r,ok){return 'Ratio <b>'+f(r.i)+'</b>, output speed <b>'+f(r.nout)+' rpm</b>, torque output <b>'+f(r.Tout)+' N·m</b>. '+(ok?'Memenuhi.':'Periksa assembly atau strength teeth.');},
 note:'Satu stage, module sama. Pitting, bearing planet, dan ring teeth tidak dihitung.',
 svg:function(v,r){
  var cx=210, cy=145, Rr=110, zr=r.zr, rs=Rr*v.zs/zr, rp=Rr*v.zp/zr, orb=rs+rp, np=Math.round(clamp(v.np,2,6)), pl='';
  for(var k=0;k<np;k++){var a=-PI/2+k*2*PI/np, px=cx+orb*Math.cos(a), py=cy+orb*Math.sin(a);
   pl+='<circle class="fl" cx="'+px+'" cy="'+py+'" r="'+rp+'" fill-opacity=".7"/>'+toothSvgOpts(px,py,rp,v.zp,24)+'<circle class="ln" cx="'+px+'" cy="'+py+'" r="3"/>';}
  return sv('<circle cx="'+cx+'" cy="'+cy+'" r="'+(Rr+14)+'" fill="url(#hatchp)" stroke="var(--ink)" stroke-width="1.4"/><circle cx="'+cx+'" cy="'+cy+'" r="'+(Rr+2)+'" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.6"/>'+toothSvgOpts(cx,cy,Rr-3,zr,100).replace('stroke-width="6"','stroke-width="5"')+
   pl+'<circle class="fl" cx="'+cx+'" cy="'+cy+'" r="'+rs+'"/>'+toothSvgOpts(cx,cy,rs,v.zs,24)+'<circle class="ln" cx="'+cx+'" cy="'+cy+'" r="4"/>'+
   G('geometry',AD(cx-Rr,cy+Rr+22,cx+Rr,cy+Rr+22)+T(cx,cy+Rr+38,'ring  d<sub>r</sub> = '+f(r.dr)+' mm','td','middle')+T(cx-rs-6,cy-rs-6,'sun','td','end')+T(cx+orb+rp-4,cy-orb*0.1,'planet','td'))+
   G('kinematics','<path class="load glow" d="M'+(cx-24)+' '+(cy-10)+' A26 26 0 1 1 '+(cx+24)+' '+(cy-10)+'" marker-end="url(#al)"/>'+T(cx,cy+4,'n','tl','middle')+'<path class="dim glow" d="M'+(cx+orb+rp+12)+' '+(cy-30)+' A'+(orb+rp+12)+' '+(orb+rp+12)+' 0 0 1 '+(cx)+' '+(cy-orb-rp-12)+'" marker-end="url(#ad)"/>'+T(cx+orb*0.55,cy-orb-rp-8,'carrier → '+f(r.nout)+' rpm','td'))+
   G('force',AL(cx+rs,cy-10,cx+rs,cy+40)+T(cx+rs+6,cy+36,'F<sub>t</sub> = '+f(r.Ft)+' N','tl'))+
   G('teeth','<circle class="dim glow" cx="'+(cx)+'" cy="'+(cy-orb)+'" r="'+(rp+8)+'" stroke-dasharray="4 3"/>'+T(cx+rp+14,cy-orb-rp-4,'planet = idler','td'))
  );}
});

// =====================================================================
// 22. SABUK TIMING
// =====================================================================
var PROF=[['HTD 3M',3,15],['HTD 5M',5,25],['HTD 8M',8,40],['HTD 14M',14,80],['XL',5.08,10],['L',9.525,22],['H',12.7,30],['T5',5,12],['T10',10,28]];
var WID=[6,9,10,12,15,20,25,30,40,50,55,70,85,100];
MODULES.push({
 id:'timing-belt', cat:'Power transmission', title:'Timing belt (synchronous)',
 summary:'Menghitung number of teeth belt, belt width, dan safety factor transmission belt bergigi.',
 concept:'<p>Timing belt meneruskan power dengan <b>teeth yang mengait pulley bergigi</b> sehingga <b>tidak slip</b> dan ratio speed fixed — dipakai untuk timing machine, robot, dan machine presisi. Dimensions belt dinyatakan dalam <b>pitch</b> (distance antar teeth), dan panjangnya berupa <b>number of teeth bulat</b>. Belt width dipilih dari force yang harus ditransmisikan.</p>',
 inputs:[
  {id:'P',label:'Power P',unit:'kW',value:3,min:0},
  {id:'n1',label:'Small pulley speed',unit:'rpm',value:1450,min:1},
  {id:'prof',label:'Profile belt',unit:'',value:2,options:PROF.map(function(x,i){return {label:x[0]+' (pitch '+x[1]+' mm)',value:i};})},
  {id:'fc',label:'Type load',unit:'',value:1.2,options:APPS},
  {id:'z1',label:'Small pulley teeth z₁',unit:'–',value:22,min:10},
  {id:'z2',label:'Large pulley teeth z₂',unit:'–',value:44,min:10},
  {id:'C',label:'Center distance estimate C',unit:'mm',value:300,min:1}
 ],
 steps:[
  {title:'Pitch diameter & speed',hl:['geometry'],cap:'Pitch diameter ditentukan pitch belt dan number of teeth pulley.',
   why:'Peripheral pitch pulley = z × p, sehingga d = p·z/π. Belt speed dari diameter dan small pulley speed.',
   rows:[row('p','p','Pitch belt','data profile',function(v){return PROF[v.prof][0]+' → '+f(PROF[v.prof][1])+' mm';},function(v){return PROF[v.prof][1];},'mm'),
    row('i','i','Ratio','z₂ / z₁',function(v){return f(v.z2)+' / '+f(v.z1);},function(v){return v.z2/v.z1;},'–'),
    row('d1','d₁','Small pitch diameter pulley','p·z₁ / π',function(v,r){return f(r.p)+' × '+f(v.z1)+' / π';},function(v,r){return r.p*v.z1/PI;},'mm'),
    row('d2','d₂','Large pitch diameter pulley','p·z₂ / π',function(v,r){return f(r.p)+' × '+f(v.z2)+' / π';},function(v,r){return r.p*v.z2/PI;},'mm'),
    row('v','v','Belt speed','π·d₁·n₁ / 60000',function(v,r){return 'π × '+f(r.d1)+' × '+f(v.n1)+' / 60000';},function(v,r){return PI*r.d1*v.n1/60000;},'m/s')]},
  {title:'Teeth in contact',hl:['angle'],cap:'Minimal 6 belt teeth harus berkait pada small pulley.',
   why:'Power diteruskan oleh teeth yang moderate berkait. Number of teeth dalam contact = z₁ × θ/(2π). Jika kurang dari 6, capacity diturunkan (factor K<sub>z</sub>).',
   rows:[row('th','θ','Contact angle','π − 2·asin((d₂−d₁)/(2C))',function(v,r){return 'π − 2·asin(('+f(r.d2)+'−'+f(r.d1)+')/(2×'+f(v.C)+'))';},function(v,r){return PI-2*Math.asin((r.d2-r.d1)/(2*v.C));},'rad'),
    row('zm','z<sub>m</sub>','Teeth in contact','z₁·θ / (2π)',function(v,r){return f(v.z1)+' × '+f(r.th)+' / (2π)';},function(v,r){return v.z1*r.th/(2*PI);},'–'),
    row('Kz','K<sub>z</sub>','Tooth contact factor','min(1 ; z<sub>m</sub>/6)',function(v,r){return 'min(1 ; '+f(r.zm)+'/6)';},function(v,r){return Math.min(1,r.zm/6);},'–')]},
  {title:'Number of teeth & belt length',hl:['distance'],cap:'Belt length kelipatan pitch.',
   why:'Pitch length theoretical dibulatkan ke atas ke number of teeth number bulat, lalu center distance dihitung ulang.',
   rows:[row('Lp','L<sub>p</sub>','Pitch length hitung','2C + π/2·(d₁+d₂) + (d₂−d₁)²/(4C)',function(v,r){return '2×'+f(v.C)+' + π/2×('+f(r.d1)+'+'+f(r.d2)+') + ('+f(r.d2)+'−'+f(r.d1)+')²/(4×'+f(v.C)+')';},function(v,r){return 2*v.C+PI/2*(r.d1+r.d2)+Math.pow(r.d2-r.d1,2)/(4*v.C);},'mm'),
    row('nb','N<sub>b</sub>','Number of teeth belt','⌈ L<sub>p</sub> / p ⌉',function(v,r){return '⌈ '+f(r.Lp)+' / '+f(r.p)+' ⌉';},function(v,r){return Math.ceil(r.Lp/r.p);},'teeth'),
    row('Ls','L<sub>s</sub>','Pitch length belt','N<sub>b</sub>·p',function(v,r){return f(r.nb)+' × '+f(r.p);},function(v,r){return r.nb*r.p;},'mm'),
    row('Ca','C<sub>akt</sub>','Center distance sebenarnya','[ b + √(b² − 8(d₂−d₁)²) ]/8, b = 2L<sub>s</sub> − π(d₁+d₂)',function(v,r){var b=2*r.Ls-PI*(r.d1+r.d2);return 'b = '+f(b)+' → ['+f(b)+' + √('+f(b)+'² − 8×'+f(Math.pow(r.d2-r.d1,2))+')]/8';},function(v,r){var b=2*r.Ls-PI*(r.d1+r.d2);return (b+Math.sqrt(b*b-8*Math.pow(r.d2-r.d1,2)))/8;},'mm')]},
  {title:'Force & belt width',hl:['force','width'],cap:'Belt width dipilih dari design force.',
   why:'Effective force = 1000·P / v, dikalikan service factor. Width diperlukan = F<sub>d</sub> / (allowable tension per width × K<sub>z</sub>), lalu dibulatkan ke standard width.',
   tip:'Allowable tension per width pada table profile di web ini adalah estimate; gunakan catalog manufacturer (Gates, Optibelt, Contitech) untuk data resmi.',
   rows:[row('Fe','F<sub>e</sub>','Effective force','1000·P / v',function(v,r){return '1000 × '+f(v.P)+' / '+f(r.v);},function(v,r){return 1000*v.P/r.v;},'N'),
    row('Fd','F<sub>d</sub>','Design force','f<sub>c</sub>·F<sub>e</sub>',function(v,r){return f(v.fc)+' × '+f(r.Fe);},function(v,r){return v.fc*r.Fe;},'N'),
    row('Fp','F<sub>p</sub>','Allowable tension per width','data profile',function(v){return PROF[v.prof][0]+' → '+f(PROF[v.prof][2]);},function(v){return PROF[v.prof][2];},'N/mm'),
    row('br','b<sub>perlu</sub>','Belt width diperlukan','F<sub>d</sub> / (F<sub>p</sub>·K<sub>z</sub>)',function(v,r){return f(r.Fd)+' / ('+f(r.Fp)+' × '+f(r.Kz)+')';},function(v,r){return r.Fd/(r.Fp*r.Kz);},'mm'),
    row('bs','b<sub>std</sub>','Standard width','terdekat ≥ b<sub>perlu</sub>',function(v,r){return 'terdekat ≥ '+f(r.br);},function(v,r){for(var i=0;i<WID.length;i++) if(WID[i]>=r.br) return WID[i]; return WID[WID.length-1];},'mm'),
    row('SF','SF','Capacity / F<sub>d</sub>','F<sub>p</sub>·b<sub>std</sub>·K<sub>z</sub> / F<sub>d</sub>',function(v,r){return f(r.Fp)+' × '+f(r.bs)+' × '+f(r.Kz)+' / '+f(r.Fd);},function(v,r){return r.Fp*r.bs*r.Kz/r.Fd;},'–'),
    row('Fsh','F<sub>shaft</sub>','Load shaft estimate','1,2·F<sub>e</sub>',function(v,r){return '1,2 × '+f(r.Fe);},function(v,r){return 1.2*r.Fe;},'N')]}
 ],
 checks:[
  chk('Teeth in contact ≥ 6',function(v,r){return r.zm>=6;},function(v,r){return 'z<sub>m</sub> = '+f(r.zm)+'.';}),
  chk('Speed ≤ 40 m/s',function(v,r){return r.v<=40;},function(v,r){return 'v = '+f(r.v)+' m/s.';}),
  chk('Capacity ≥ design force',function(v,r){return r.SF>=1;},function(v,r){return 'SF = '+f(r.SF)+'.';})
 ],
 conclude:function(v,r,ok){return 'Belt '+PROF[v.prof][0]+': <b>'+f(r.nb)+' teeth</b>, width <b>'+f(r.bs)+' mm</b>, center distance <b>'+f(r.Ca)+' mm</b>, SF '+f(r.SF)+'. '+(ok?'Memenuhi.':'Periksa butir yang gagal.');},
 note:'Table profile dan width adalah estimate; wajib cek catalog manufacturer. Untuk timing chain machine lihat materi Roller chain.',
 svg:function(v,r){
  var g=B.beltGeom(r.d1,r.d2,Math.max(r.Ca,(r.d1+r.d2)/2*1.2));
  function tp(cx,R,z){var c=2*PI*(R+2), d=c/(2*Math.max(Math.min(z,60),6));return '<circle cx="'+cx+'" cy="'+g.cy+'" r="'+(R+2)+'" fill="none" stroke="var(--ink)" stroke-width="5" stroke-dasharray="'+d+' '+d+'"/>';}
  var ticks='';
  [[g.p1t,g.p2t,-1],[g.p1b,g.p2b,1]].forEach(function(pr){for(var k=1;k<24;k++){var t=k/24,x=pr[0][0]+(pr[1][0]-pr[0][0])*t,y=pr[0][1]+(pr[1][1]-pr[0][1])*t;ticks+='<line x1="'+x+'" y1="'+y+'" x2="'+x+'" y2="'+(y-pr[2]*5)+'" stroke="var(--ink)" stroke-width="1.6"/>';}});
  var rr=g.R1-10, mx=(g.p1t[0]+g.p2t[0])/2, my=(g.p1t[1]+g.p2t[1])/2;
  return sv(B.pulleys(g)+tp(g.cx1,g.R1-3,v.z1)+tp(g.cx2,g.R2-3,v.z2)+B.beltPath(g)+ticks+
   G('geometry',AD(g.p1t[0]+10,g.p1t[1]-16,g.p1t[0]+10+Math.min(34,(g.p2t[0]-g.p1t[0])/8),g.p1t[1]-16)+T(g.p1t[0]+16,g.p1t[1]-22,'pitch','td'))+
   G('angle','<path class="load glow" d="M'+(g.cx1-rr*g.s)+' '+(g.cy-rr*g.c)+' A'+rr+' '+rr+' 0 0 0 '+(g.cx1-rr*g.s)+' '+(g.cy+rr*g.c)+'"/>'+T(g.cx1-g.R1-6,g.cy+4,'z<sub>m</sub> = '+f(r.zm),'tl','end'))+
   G('distance',AD(g.cx1,g.cy+g.R2+16,g.cx2,g.cy+g.R2+16)+T((g.cx1+g.cx2)/2,g.cy+g.R2+32,'C = '+f(r.Ca)+' mm  ·  '+f(r.nb)+' teeth','td','middle'))+
   G('force',AL(mx-20,my-14,mx+24,my-14+(g.p2t[1]-g.p1t[1])*0.15)+T(mx,my-24,'F<sub>e</sub> = '+f(r.Fe)+' N','tl','middle'))+
   G('width','<rect class="hatch glow" x="330" y="240" width="'+clamp(r.bs*0.9,20,70)+'" height="12"/>'+T(330,236,'width b = '+f(r.bs)+' mm','td'))
  );}
});
})();
