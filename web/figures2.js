/* Ilustrasi (bagian 2): materi 23–44, lalu pasang seluruh ilustrasi ke modul. */
(function(){
var H=window.MH, sv=H.sv,T=H.T,AL=H.AL,AD=H.AD,G=H.G,clamp=H.clamp,f=H.f,PI=H.PI,GEARP=H.GEARP,COIL=H.COIL,F=window.FIGH,FIG=window.FIG;
var rect=F.rect,circ=F.circ,wall=F.wall,pinS=F.pinS,line=F.line,earc=F.earc,arc=F.arc,sec=F.sec,dashC=F.dashC,lab=F.lab;
function rad(x){return x*PI/180;} function deg(x){return x*180/PI;}
function def(id,fn){FIG[id]=fn;}
function poly(pts,cls,extra){return '<polygon class="'+(cls||'fl')+'" points="'+pts.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1);}).join(' ')+'" '+(extra||'')+'/>';}

// 23 POROS LUWES
def('flexible-shaft',function(v,r){var tw=clamp(deg(r.th)*10,3,16),s='';
 for(var k=0;k<=8;k++){var x=50+k*30,off=k/8*tw;s+=line(x,38+off*0.2,x+7,62-off*0.2,'ln','opacity=".55"');}
 var sag=clamp(14/(1-Math.min(r.rt,0.9)*0.6),14,34);
 return sv(rect(50,36,290,28)+s+
  G('torsion',earc(354,50,12,30,-80,80,'load')+lab(396,26,'T','tl','end')+lab(50,26,'θ = '+f(deg(r.th))+'°','td','start')+AD(50,82,340,82)+lab(195,98,'L = '+f(v.L)+' mm','td'))+
  pinS(60,150)+pinS(330,150)+'<path class="dim" d="M60 148 Q195 '+(148+sag*2)+' 330 148" fill="none" stroke-dasharray="5 3"/>'+
  G('critical',circ(195,148+sag,15,'fl')+arc(195,148+sag-4,26,-150,-30,'load')+lab(195,148+sag+38,'n_cr = '+f(r.nc)+' rpm','tl')+lab(335,134,'ratio '+f(r.rt),'td','start'))+
  G('cable','<path class="load glow" d="M50 262 C120 262 130 236 200 236 S280 262 350 262" fill="none" stroke-width="4"/>'+lab(200,226,'R = '+f(v.R)+' mm','td')+lab(200,284,'cable · allowable T = '+f(r.Tc)+' N·m','tl'))); });

// 24 CAM
def('cam',function(v,r){var px=40,py=30,pw=190,ph=80,path='',pa='',maxa=1,k;
 for(k=0;k<=20;k++){var x=k/20,sv_=x; var fn=v.law==0?(1-Math.cos(PI*x))/2:x-Math.sin(2*PI*x)/(2*PI); var an=v.law==0?Math.cos(PI*x):Math.sin(2*PI*x);
  path+=(k?'L':'M')+(px+x*pw)+' '+(py+ph-fn*ph)+' ';pa+=(k?'L':'M')+(px+x*pw)+' '+(py+ph+54-an*20)+' ';}
 var cx=330,cy=200,Rb=clamp(v.Rb*1.0,34,48),lift=clamp(v.h*1.3,10,26),Rr=clamp(v.Rr*1.1,6,12),pts=[],beta=v.be;
 for(k=0;k<=120;k++){var th=k*3,sx;if(th<=beta){var x2=th/beta;sx=lift*(v.law==0?(1-Math.cos(PI*x2))/2:x2-Math.sin(2*PI*x2)/(2*PI));}else if(th<=2*beta){var x3=(th-beta)/beta;sx=lift*(1-(v.law==0?(1-Math.cos(PI*x3))/2:x3-Math.sin(2*PI*x3)/(2*PI)));}else sx=0;
  var ang=rad(-90+(th-beta));pts.push([cx+(Rb+sx)*Math.cos(ang),cy+(Rb+sx)*Math.sin(ang)]);}
 var topy=cy-Rb-lift;
 return sv(line(px,py+ph,px+pw,py+ph,'thin')+line(px,py,px,py+ph,'thin')+
  G('motion','<path class="dim glow" d="'+path+'" fill="none" stroke-width="2.4"/>'+lab(px+pw/2,py+ph+14,'θ → β = '+f(v.be)+'°','td')+lab(px,py-8,'s  (h = '+f(v.h)+' mm)','td','start'))+
  G('speed','<path class="load glow" d="'+pa+'" fill="none" stroke-width="2"/>'+lab(px,py+ph+82,'a_max = '+f(r.amax/1000)+' m/s²','tl','start')+lab(px+pw+6,py+ph+58,'a','tl','start'))+
  poly(pts,'fl')+circ(cx,cy,4,'ln')+circ(cx,topy-Rr,Rr,'fl')+rect(cx-6,topy-Rr*2-40,12,40+0)+
  G('spring','<path class="ln glow" d="M'+(cx+14)+' '+(topy-Rr*2-38)+' l9 5 l-18 7 l18 7 l-18 7 l9 5" fill="none"/>'+lab(cx-12,topy-Rr*2-18,'spring','td','end'))+
  G('compression',line(cx,topy-Rr,cx+22*Math.tan(rad(r.pmax)),topy-Rr-22,'load')+dashC(cx,topy-Rr,cx,topy-Rr-30)+lab(cx+28,topy-Rr-30,'φ = '+f(r.pmax)+'°','tl','start')) ); });

// 25 BATANG TORSI
def('torsion-bar',function(v,r){var x0=70,x1=290,y=140,hh=clamp(v.d*1.2,16,34),a=rad(Math.min(r.thd,50)),L=88,s='';
 for(var k=1;k<=8;k++){var x=x0+k*(x1-x0)/9;s+=line(x,y-hh/2,x+4+k*0.6,y+hh/2,'ln','opacity=".5"');}
 var tx=x1+L*Math.sin(a),ty=y-L*Math.cos(a);
 return sv(wall(x0-26,y-56,26,112)+rect(x0,y-hh/2,x1-x0,hh)+s+
  G('bar',AD(x0,y+hh/2+24,x1,y+hh/2+24)+lab((x0+x1)/2,y+hh/2+40,'L = '+f(v.L)+' mm','td'))+
  line(x1,y,x1,y-L,'thin')+'<line class="ln" x1="'+x1+'" y1="'+y+'" x2="'+tx+'" y2="'+ty+'" stroke-width="4"/>'+
  G('load',AL(tx+2,ty-40,tx+2,ty-2)+lab(tx+10,ty-30,'F = '+f(v.F)+' N','tl','start')+'')+
  G('angle',arc(x1,y,L*0.7,-90,-90+Math.min(r.thd,50),'load')+lab(x1+12,y-L*0.7-4,'θ = '+f(r.thd)+'°','tl','start'))+
  G('cross-section',sec(360,244,clamp(v.d*0.8,12,26))+lab(360,284,'τ = '+f(r.tau)+' MPa','tl'))); });

// 26 ULIR DAYA
def('power-screw',function(v,r){var cx=200,w=clamp(v.d*1.2,24,40),s='',nutH=clamp(v.H*0.8,26,50),nutTop=150;
 for(var y=86;y<=250;y+=12)s+=line(cx-w/2,y,cx+w/2,y+5,'ln');
 return sv(rect(cx-w/2,70,w,190,'fl')+s+rect(cx-w/2-30,nutTop,w+60,nutH,'hatch')+rect(110,262,180,14,'hatch')+rect(cx-60,58,120,12)+
  G('load',AL(cx,10,cx,54)+lab(cx+10,28,'F = '+f(v.F)+' N','tl','start'))+
  G('torque',earc(cx,250,w+20,10,200,340,'load')+lab(cx+w+30,252,'T = '+f(r.Tu/1000)+' N·m','tl','start'))+
  G('geometry',AD(cx-w/2,100,cx+w/2,100)+lab(cx,94,'d','td')+AD(cx+w/2+16,88,cx+w/2+16,100)+lab(cx+w/2+22,98,'p','td','start')+lab(cx-w/2-8,128,'λ = '+f(deg(Math.atan(r.l/(PI*r.dm))))+'°','td','end'))+
  G('nut',AD(cx+w/2+44,nutTop,cx+w/2+44,nutTop+nutH)+lab(cx+w/2+50,nutTop+nutH/2+4,'H','td','start'))+
  G('bar',lab(cx-w/2-8,208,'σ_vm = '+f(r.sv)+' MPa','tl','end'))+
  G('buckling','<path class="dim glow" d="M'+(cx-w/2-44)+' 72 q-12 92 0 188" fill="none" stroke-dasharray="5 3"/>'+lab(cx-w/2-50,170,'L_c','td','end'))); });

// 27 POROS ENGKOL
def('crankshaft',function(v,r){var yS=190,x=34,jl=70,tw=22,lp=64,rr=clamp(v.r*1.2,56,76),dj=clamp(v.dj*0.55,26,34),dp=clamp(v.dp*0.55,26,34);
 var xa=x,xb=xa+jl,xc=xb+tw,xd=xc+lp,xe=xd+tw,xf=xe+jl,yp=yS-rr;
 return sv(rect(xa,yS-dj/2,jl,dj)+rect(xe,yS-dj/2,jl,dj)+pinS(xa+jl/2,yS+dj/2)+pinS(xe+jl/2,yS+dj/2)+
  G('journal','<rect class="fl glow" x="'+xa+'" y="'+(yS-dj/2)+'" width="'+jl+'" height="'+dj+'"/><rect class="fl glow" x="'+xe+'" y="'+(yS-dj/2)+'" width="'+jl+'" height="'+dj+'"/>'+AL(xa+jl/2,yS+78,xa+jl/2,yS+dj/2+18)+AL(xe+jl/2,yS+78,xe+jl/2,yS+dj/2+18)+lab(xa+jl/2+8,yS+72,'R₁','tl','start')+lab(xa+jl/2,yS+98,'journal d = '+f(v.dj),'td'))+
  G('web','<rect class="fl glow" x="'+xb+'" y="'+(yp-dp/2-8)+'" width="'+tw+'" height="'+(rr+dp/2+8+dj/2)+'"/><rect class="fl glow" x="'+xd+'" y="'+(yp-dp/2-8)+'" width="'+tw+'" height="'+(rr+dp/2+8+dj/2)+'"/>'+lab(xb+tw/2,yS+dj/2+20,'web','td'))+
  G('pin','<rect class="fl glow" x="'+xc+'" y="'+(yp-dp/2)+'" width="'+lp+'" height="'+dp+'"/>'+AD(xc,yp-dp/2-12,xc+lp,yp-dp/2-12)+lab(xc+lp/2,yp-dp/2-24,'l_p','td'))+
  G('load',AL((xc+xd)/2,yp-dp/2-64,(xc+xd)/2,yp-dp/2-16)+lab((xc+xd)/2+8,yp-dp/2-50,'F_p = '+f(r.Fp)+' N','tl','start'))+
  G('torque',earc(xf+14,yS,12,30,-80,80,'load')+lab(xf+30,yS-34,'T = '+f(r.T)+' N·m','tl','end'))+dashC(xa+jl/2,yS,xa+jl/2,yp)+AD(xa+jl/2+12,yS,xa+jl/2+12,yp)+lab(xa+jl/2+18,yS-rr/2,'r','td','start')); });

// 28 RODA GILA
def('flywheel',function(v,r){var cx=210,cy=142,R=96,tw=clamp((v.ty==0?r.tt/v.Dm:0.4)*R*2.4,10,R-30),hub=20,sp='';
 for(var k=0;k<6;k++){var a=k*PI/3+PI/6;sp+=line(cx+hub*Math.cos(a),cy+hub*Math.sin(a),cx+(R-tw)*Math.cos(a),cy+(R-tw)*Math.sin(a),'ln','stroke-width="5"');}
 var ar='';for(var k2=0;k2<8;k2++){var a2=k2*PI/4+0.2;var px=cx+(R+6)*Math.cos(a2),py=cy+(R+6)*Math.sin(a2);ar+=AL(px-14*Math.sin(a2),py+14*Math.cos(a2),px+14*Math.sin(a2),py-14*Math.cos(a2));}
 return sv((v.ty==0?circ(cx,cy,R)+'<circle cx="'+cx+'" cy="'+cy+'" r="'+(R-tw)+'" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.6"/>'+sp:circ(cx,cy,R))+circ(cx,cy,hub)+circ(cx,cy,5,'ln')+
  G('energy',arc(cx,cy,hub+14,-150,-30,'load')+lab(cx,cy+hub+26,'ω = '+f(r.w)+' rad/s','tl')+lab(cx,cy+hub+42,'ΔE = '+f(r.dE)+' J','tl'))+
  G('geometry',AD(cx-R,cy+R+22,cx+R,cy+R+22)+lab(cx,cy+R+38,'D = '+f(v.Dm)+' mm','td')+(v.ty==0?lab(cx+R-tw/2,cy-R-8,'t = '+f(r.tt)+' mm','td'):''))+
  G('stress',ar+lab(414,cy-R-4,'σ = '+f(r.sg)+' MPa','tl','end')) ); });

// 29 PAKU KELING
def('rivet',function(v,r){var px=clamp(v.p*1.4,70,130),dd=clamp(v.d*1.2,16,28),x0=64,y=70,t=clamp(v.t*1.6,12,22),L2=x0+60+px;
 return sv(rect(x0,y-34,px*2+110,68)+circ(x0+55,y,dd/2,'fl')+circ(x0+55+px,y,dd/2,'fl')+
  G('tearing',line(x0+55+dd/2,y,x0+55+px-dd/2,y,'load','stroke-width="5"')+AD(x0+55,y+48,x0+55+px,y+48)+lab(x0+55+px/2,y+64,'p = '+f(v.p)+' mm','td')+lab(x0+55+px/2,y-12,'tearing','tl'))+
  rect(80,170,230,t)+rect(110,170+t,230,t)+
  G('shear',AL(48,170+t+t/2-0,76,170+t+t/2)+AL(372,170+t+t/2,344,170+t+t/2)+line(110,170+t,310,170+t,'load','stroke-width="2.4" stroke-dasharray="4 3"')+lab(210,162,'rivet shear plane','tl'))+
  '<rect class="fl" x="'+(205)+'" y="'+(170-2)+'" width="'+(dd*0.6)+'" height="'+(2*t+4)+'"/><polygon class="fl" points="'+(205-3)+','+(168)+' '+(205+dd*0.6+3)+','+168+' '+(205+dd*0.3)+','+(158)+'"/>'+
  G('bearing',line(205,170,205,170+2*t,'load','stroke-width="5"')+lab(196,170+2*t+22,'bearing  d × t','td','end')+lab(300,262,'η = '+f(r.eta*100)+' %','tl'))); });

// 30 SAMBUNGAN TEKAN
def('press-fit',function(v,r){var cx=120,cy=140,Rh=clamp(v.D*1.1,76,96),Rs=clamp(v.d*1.1,38,Rh-24),ar='',ar2='';
 for(var k=0;k<8;k++){var a=k*PI/4;ar+=AL(cx+(Rs+24)*Math.cos(a),cy+(Rs+24)*Math.sin(a),cx+(Rs+3)*Math.cos(a),cy+(Rs+3)*Math.sin(a));}
 for(var k2=0;k2<8;k2++){var a2=k2*PI/4+PI/8,px=cx+(Rh-9)*Math.cos(a2),py=cy+(Rh-9)*Math.sin(a2);ar2+=AL(px-10*Math.sin(a2),py+10*Math.cos(a2),px+10*Math.sin(a2),py-10*Math.cos(a2));}
 return sv(circ(cx,cy,Rh)+circ(cx,cy,Rs)+circ(cx,cy,4,'ln')+
  G('pressure',ar+lab(cx,cy+Rh+22,'p = '+f(r.pc)+' MPa','tl'))+
  G('torque',arc(cx,cy,20,-150,-30,'load')+lab(cx,cy+18,'T','tl'))+
  G('stress',ar2+lab(cx,cy-Rh-8,'σ peripheral hub','tl'))+
  rect(280,118,110,48)+rect(260,132,150,20,'fl')+
  G('heat','<path class="load glow" d="M296 104 q8 -12 0 -22" fill="none"/><path class="load glow" d="M334 104 q8 -12 0 -22" fill="none"/><path class="load glow" d="M372 104 q8 -12 0 -22" fill="none"/>'+lab(335,70,'hub heated  ΔT = '+f(r.dT)+' K','tl')+AD(280,184,390,184)+lab(335,200,'L = '+f(v.L)+' mm','td'))); });

// 31 SPLINE
def('spline',function(v,r){var cx=170,cy=140,Ro=clamp(v.D*1.8,70,88),Ri=Ro*v.d/v.D,z=Math.round(clamp(v.z,4,24)),teeth='';
 for(var k=0;k<z;k++){var a=k*2*PI/z,w=0.5*PI/z*0.55,cA=Math.cos(a),sA=Math.sin(a);
  var P=[[Ri,-w*1.2],[Ro,-w],[Ro,w],[Ri,w*1.2]].map(function(q){return [cx+q[0]*Math.cos(a+q[1]),cy+q[0]*Math.sin(a+q[1])];});teeth+=poly(P,'fl');}
 return sv('<circle cx="'+cx+'" cy="'+cy+'" r="'+(Ro+22)+'" fill="url(#hatchp)" stroke="var(--ink)" stroke-width="1.6"/><circle cx="'+cx+'" cy="'+cy+'" r="'+(Ro+3)+'" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.4"/>'+circ(cx,cy,Ri,'fl')+teeth+circ(cx,cy,4,'ln')+
  G('geometry',AD(cx-Ro,cy+Ro+36,cx+Ro,cy+Ro+36)+lab(cx,cy+Ro+52,'D = '+f(v.D)+'   d = '+f(v.d)+' mm','td'))+
  G('force',AL(cx+Ro+30,cy-44,cx+Ro+30,cy-4)+lab(cx+Ro+36,cy-26,'F_t = '+f(r.Ft)+' N','tl','start'))+
  G('pressure',line(cx+Ri+(Ro-Ri)/2,cy-8,cx+Ro,cy-8,'load','stroke-width="5"')+lab(cx,cy-Ro-30,'p = '+f(r.pc)+' MPa','tl'))+
  G('shear',circ(cx+Ri,cy,8,'load')+lab(cx-Ri-4,cy+4,'τ = '+f(r.ts)+' MPa','tl','end')) ); });

// 32 PENA
def('pin',function(v,r){var x0=50,x1=370,cy=140,sh=clamp(v.d*1.3,40,60),hh=clamp(v.D*1.3,76,104),dp=clamp(v.dp*1.3,12,22);
 return sv(rect(x0,cy-sh/2,x1-x0,sh)+rect(150,cy-hh/2,120,hh)+rect(150,cy-sh/2,120,sh)+rect(210-dp/2,cy-hh/2-10,dp,hh+20)+
  G('force',earc(x1+10,cy,12,24,-80,80,'load')+lab(x1+2,cy-34,'T','tl','end')+AL(210,cy-hh/2-46,210,cy-hh/2-12)+lab(220,cy-hh/2-30,'F = '+f(r.F)+' N','tl','start'))+
  G('shear',line(150,cy-sh/2,270,cy-sh/2,'load','stroke-width="3" stroke-dasharray="4 3"')+lab(210,cy-sh/2-6,'2 shear plane','tl'))+
  G('bearing',line(210-dp/2,cy-sh/2,210-dp/2,cy+sh/2,'load','stroke-width="6"')+lab(210,cy+hh/2+30,'bearing  d_p × d','td'))+
  G('net','<circle class="dim glow" cx="210" cy="'+cy+'" r="'+(sh/2+5)+'" fill="none" stroke-dasharray="3 3"/>'+lab(210,cy+hh/2+48,'τ shaft (net) = '+f(r.tn)+' MPa','tl'))); });

// 33 LAS TUMPUL
def('butt-weld',function(v,r){var y=130,th=clamp(v.t*3.2,22,40),mid=210;
 return sv(rect(50,y-th/2,mid-50-10,th)+rect(mid+10,y-th/2,160,th)+
  G('throat','<polygon class="hatch glow" points="'+(mid-10)+','+(y-th/2)+' '+(mid+10)+','+(y-th/2)+' '+(mid+10)+','+(y+th/2)+' '+(mid-10)+','+(y+th/2)+'"/>'+AD(mid+24,y-th/2,mid+24,y+th/2)+lab(mid+30,y+4,'t = '+f(v.t),'td','start'))+
  G('normal',AL(10,y,48,y)+AL(410,y,372,y)+lab(12,y-10,'F','tl','start')+lab(408,y-10,'F','tl','end'))+
  G('shear',AL(mid-70,y-60,mid-70,y-th/2-4)+lab(mid-62,y-50,'V','tl','start'))+
  G('moment',earc(350,y+54,26,26,-190,-10,'load')+lab(350,y+98,'M','tl'))+
  lab(mid,246,'σ_vm = '+f(r.sv)+' MPa','tl')); });

// 34 LAS TORSI
def('torsional-weld',function(v,r){var bw=clamp(v.b*1.3,60,130),dh=clamp(v.d*1.2,80,150),cx=170,cy=140,x0=cx-bw/2,y0=cy-dh/2,ex=clamp(v.e*0.7,40,120);
 var rect4=v.pt==1?'<rect class="load" x="'+x0+'" y="'+y0+'" width="'+bw+'" height="'+dh+'" fill="none" stroke-width="3"/>':line(x0,y0,x0,y0+dh,'load','stroke-width="4"')+line(x0+bw,y0,x0+bw,y0+dh,'load','stroke-width="4"');
 return sv(rect(x0-6,y0-6,bw+12,dh+12,'fl')+rect4+circ(cx,cy,4,'ln')+
  G('geometry',AD(x0,y0-18,x0+bw,y0-18)+lab(cx,y0-24,'b = '+f(v.b),'td')+AD(x0-18,y0,x0-18,y0+dh)+lab(x0-24,cy,'d = '+f(v.d),'td','end'))+
  G('shear',AL(cx+ex,cy-60,cx+ex,cy-8)+lab(cx+ex+8,cy-44,'F = '+f(v.F)+' N','tl','start')+AD(cx,cy+10,cx+ex,cy+10)+lab(cx+ex/2,cy+26,'e','td'))+
  G('torque',arc(cx,cy,28,160,330,'load')+lab(cx,cy+60,'M = '+f(r.M/1000)+' N·m','tl'))+
  G('critical',circ(x0+bw,y0+dh,10,'load')+lab(x0+bw+14,y0+dh+14,'τ_R = '+f(r.tr)+' MPa','tl','start')) ); });

// 35 BANTALAN LANJUT
def('advanced-bearing',function(v,r){var cx=100,cy=140,bw=Math.min(r.ka,4)/4*130,ref=130/4,mx=Math.max(r.L10h,r.Lnmh,v.Lreq),bx=232;
 return sv(circ(cx,cy,72)+'<circle cx="'+cx+'" cy="'+cy+'" r="52" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.6"/>'+circ(cx,cy,38)+'<circle cx="'+cx+'" cy="'+cy+'" r="22" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.6"/>'+
  G('viscosity','<circle class="dim glow" cx="'+cx+'" cy="'+cy+'" r="45" fill="none" stroke-dasharray="3 3"/>'+lab(cx,cy+96,'oil ν = '+f(r.nu)+' mm²/s','td')+
    lab(bx,44,'κ = ν / ν₁ = '+f(r.ka),'td','start')+rect(bx,52,bw,14,'hatch')+line(bx+ref,46,bx+ref,72,'load')+lab(bx+ref,84,'κ = 1','tl'))+
  G('life',lab(bx,122,'L₁₀h = '+f(r.L10h)+' hours','td','start')+rect(bx,128,r.L10h/mx*160,14)+'<rect class="hatch glow" x="'+bx+'" y="150" width="'+(r.Lnmh/mx*160)+'" height="14"/>'+lab(bx,182,'L_nmh = '+f(r.Lnmh)+' hours','tl','start')+line(bx+v.Lreq/mx*160,118,bx+v.Lreq/mx*160,168,'load','stroke-dasharray="3 3"')+lab(bx+v.Lreq/mx*160,112,'required','tl'))+
  G('static',lab(bx,222,'s₀ = '+f(r.s0)+'   (P₀ = '+f(r.P0)+' N)','tl','start')+AL(cx,cy-4,cx,cy+34))); });

// 36 PELUMASAN
def('lubrication',function(v,r){var cx=120,cy=140;
 return sv(rect(cx-92,cy-92,184,184,'hatch')+circ(cx,cy,76)+'<circle cx="'+cx+'" cy="'+cy+'" r="56" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.6"/>'+circ(cx,cy,40)+'<circle cx="'+cx+'" cy="'+cy+'" r="24" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.6"/>'+
  G('grease',rect(cx-8,cy-110,16,20)+circ(cx,cy-116,5,'dim')+lab(cx+16,cy-112,'grease nipple','td','start')+lab(cx,cy+114,'regrease every '+f(r.tf)+' hours · '+f(r.G)+' g','td'))+
  G('oil','<path class="dim glow" d="M240 50 L300 50 L300 100" fill="none"/>'+AL(300,100,300,112).replace(/^$/,'')+rect(262,112,76,34)+lab(300,134,'ISO VG '+f(r.vgr),'td')+lab(240,40,'oil in','td','start'))+
  G('cooling','<path class="load glow" d="M240 200 L396 200" fill="none"/>'+AL(380,200,396,200)+lab(318,192,'Q = '+f(r.Q)+' L/min','tl')+lab(318,224,'friction loss P = '+f(r.Pl)+' W','tl'))); });

// 37 GETARAN
def('vibration',function(v,r){var px=240,py=50,pw=160,ph=110,pts='',maxT=4;
 for(var i=0;i<=60;i++){var x=i/60*3,Dd=1/Math.sqrt(Math.pow(1-x*x,2)+Math.pow(2*v.ze*x,2)),Tt=Math.sqrt(1+Math.pow(2*v.ze*x,2))*Dd;pts+=(i?'L':'M')+(px+x/3*pw)+' '+(py+ph-Math.min(Tt,maxT)/maxT*ph)+' ';}
 var rx=px+Math.min(r.r,3)/3*pw,ry=py+ph-Math.min(r.Tr,maxT)/maxT*ph;
 return sv(rect(50,40,110,56)+
  G('system',lab(105,72,'m = '+f(v.m)+' kg','tl')+'<path class="ln glow" d="M80 96 v14 l-10 7 l20 12 l-20 12 l20 12 l-10 7 v14" fill="none"/><path class="ln glow" d="M130 96 v34 M118 130 h24 M118 150 h24 M130 150 v34" fill="none"/>'+lab(66,214,'k','td','end')+lab(146,214,'c','td','start')+lab(105,258,'f_n = '+f(r.fn)+' Hz','td'))+wall(50,184,110,12)+
  line(px,py+ph,px+pw,py+ph,'thin')+line(px,py,px,py+ph,'thin')+
  G('response','<path class="dim glow" d="'+pts+'" fill="none" stroke-width="2"/>'+lab(px,py-8,'T','td','start')+lab(px+pw,py+ph+16,'r = ω/ω_n','td','end'))+
  G('isolation',circ(rx,ry,5,'load')+lab(rx,ry-12,'T = '+f(r.Tr),'tl')+line(px+1.414/3*pw,py,px+1.414/3*pw,py+ph,'load','stroke-dasharray="3 3"')+lab(px+1.414/3*pw+4,py+12,'√2','tl','start')+lab(px+pw/2,py+ph+60,'isolation '+f(r.iso*100)+' %','tl'))); });

// 38 BEJANA TEKAN
def('pressure-vessel',function(v,r){var x0=60,x1=290,y0=70,y1=170,hh=34,cy=(y0+y1)/2;
 return sv('<path class="fl" d="M'+x0+' '+y0+' L'+x1+' '+y0+' Q'+(x1+hh)+' '+cy+' '+x1+' '+y1+' L'+x0+' '+y1+' Q'+(x0-hh)+' '+cy+' '+x0+' '+y0+' Z" fill-opacity=".5"/>'+
  '<path class="ln" d="M'+(x0+6)+' '+(y0+7)+' L'+(x1-6)+' '+(y0+7)+' Q'+(x1+hh-10)+' '+cy+' '+(x1-6)+' '+(y1-7)+' L'+(x0+6)+' '+(y1-7)+' Q'+(x0-hh+10)+' '+cy+' '+(x0+6)+' '+(y0+7)+' Z" fill="none" stroke-dasharray="3 3"/>'+
  '<path class="fl" d="M'+(x0+30)+' '+(y1+0)+' l-14 22 h28z"/><path class="fl" d="M'+(x1-30)+' '+(y1+0)+' l-14 22 h28z"/>'+
  G('shell',AD(x0,y0-20,x1,y0-20)+lab((x0+x1)/2,y0-26,'t_shell = '+f(r.ts)+' mm','td')+AD(x1+hh+14,y0,x1+hh+14,y1)+lab(x1+hh+20,cy+4,'D = '+f(v.D),'td','start'))+
  G('head',lab(x1+hh-8,y1+34,'t_head = '+f(r.th)+' mm','td','end')+'<path class="dim glow" d="M'+x1+' '+y0+' Q'+(x1+hh)+' '+cy+' '+x1+' '+y1+'" fill="none" stroke-width="3"/>')+
  G('mawp',AL((x0+x1)/2-40,cy,(x0+x1)/2-40,y0+10)+AL((x0+x1)/2-40,cy,(x0+x1)/2-40,y1-10)+AL((x0+x1)/2-40,cy,x0+14,cy)+AL((x0+x1)/2-40,cy,x1-14,cy)+lab((x0+x1)/2-40,cy+34,'MAWP = '+f(r.Pm)+' MPa','tl','middle'))+
  G('tank','<rect class="fl glow" x="280" y="226" width="100" height="54"/><rect class="hatch glow" x="280" y="250" width="100" height="30"/>'+lab(60,248,'atmospheric tank','td','start')+lab(60,266,'t bottom = '+f(r.tg)+' mm','tl','start'))); });

// 39 POROS TRANSMISI
def('transmission-shaft',function(v,r){var gx=70,gy=170,gw=150,gh=90,sx=gw/Math.max(v.Sut,1),sy=gh/Math.max(r.Se*1.4,1);
 var sm=Math.sqrt(3)*v.Kfs*r.T*1000*16/(PI*Math.pow(v.dt,3)),sa=2*v.Kf*r.M*1000*16/(PI*Math.pow(v.dt,3))/2;
 var px=gx+clamp(sm*sx,0,gw),py=gy+gh-clamp(sa*sy,0,gh),y1=gy+gh-r.Se*sy,x1=gx+v.Sut*sx;
 return sv(rect(50,60,320,24)+pinS(100,84)+pinS(320,84)+rect(196,40,20,66)+
  G('force',AL(206,10,206,38)+lab(214,26,'R = '+f(r.R)+' N','tl','start')+earc(378,72,12,26,-80,80,'load')+lab(404,40,'T','tl','end'))+
  line(gx,gy+gh,gx+gw+30,gy+gh,'thin')+line(gx,gy,gx,gy+gh,'thin')+
  G('marin',circ(gx,y1,5,'dim')+lab(gx-8,y1+4,'S_e = '+f(r.Se),'td','end')+lab(gx+gw/2,gy+gh+32,'σ_m  →','td'))+
  G('goodman','<line class="dim glow" x1="'+gx+'" y1="'+y1+'" x2="'+x1+'" y2="'+(gy+gh)+'" stroke-width="2.4"/>'+circ(px,py,6,'load')+lab(px+10,py-6,'working point','tl','start')+lab(x1,gy+gh+14,'S_ut','td')+lab(gx+4,gy-6,'σ_a','td','start')+lab(300,gy+30,'n_f = '+f(r.nf),'tl','start'))); });

// 40 GEAR TRAIN
def('gear-train',function(v,r){var x=10,s='',N=Math.round(clamp(v.N,1,4));
 for(var k=1;k<=N;k++){var z1=v['z1_'+k],z2=v['z2_'+k],r1=16,r2=clamp(16*z2/z1,16,40),c1=x+r1,c2=c1+r1+r2,cy=110;
  s+=GEARP(c1,cy,r1,z1)+GEARP(c2,cy,r2,z2)+circ(c1,cy,3,'ln')+circ(c2,cy,3,'ln')+
   G('stage',lab((c1+c2)/2,cy-r2-10,'i='+f(r['i_'+k]),'td')+lab((c1+c2)/2,cy+r2+20,f(r['n_'+k])+' rpm','tl')+lab((c1+c2)/2,cy+r2+34,f(r['T_'+k])+' N·m','td'));
  x=c2+r2+(k<N?10:0);}
 var sc=Math.min(1,400/(x+10));
 return sv('<g transform="scale('+sc+')">'+s+G('total',AL(6,200,x,200)+lab(x/2,222,'i total = '+f(r.itot)+'  ·  η = '+f(r.etat),'tl')+lab(x/2,240,'output: '+f(r.nout)+' rpm · '+f(r.Tout)+' N·m','td'))+'</g>'); });

// 41 PEGAS MAJEMUK
def('compound-spring',function(v,r){var cx=170,top=64,bot=240,R1=clamp(v.D1*1.2,38,64),R2=clamp(v.D2*1.2,24,R1-14),n1=Math.round(clamp(v.N1,3,9)),n2=Math.round(clamp(v.N2,3,11));
 return sv(rect(cx-R1-14,bot,2*R1+28,12)+rect(cx-R1-14,top-12,2*R1+28,12)+
  G('outer',COIL(cx,top,bot,R1,n1,clamp(v.d1*1.3,3,6))+lab(cx+R1+14,top+22,'outer  F = '+f(r.F1)+' N','tl','start'))+
  G('dalam',COIL(cx,top+10,bot-10,R2,n2,clamp(v.d2*1.3,2.5,5),'var(--dim)')+lab(cx+R1+14,top+42,'inner  F = '+f(r.F2)+' N','td','start'))+
  G('clearance',AD(cx+R2,150,cx+R1,150)+lab(cx+R1+14,166,'clearance '+f(r.cl)+' mm','td','start'))+
  G('deflection',AL(cx,6,cx,top-18)+lab(cx+10,22,'F = '+f(v.F)+' N','tl','start')+AD(cx-R1-34,top-12,cx-R1-34,top-12+clamp(r.y*1.6,24,60))+lab(cx-R1-40,top+20,'y = '+f(r.y)+' mm','td','end'))); });

// 42 BAUT DINAMIS
def('dynamic-bolt',function(v,r){var cx=110,wb=clamp(v.d*1.2,14,22);
 return sv(rect(54,120,112,28)+rect(54,148,112,28)+rect(cx-wb/2,120,wb,96)+poly([[cx-wb*1.6,100],[cx+wb*1.6,100],[cx+wb*1.6,120],[cx-wb*1.6,120]],'fl')+rect(cx-wb*1.6,176,wb*3.2,22)+
  G('preload',AL(cx,52,cx,96)+AL(cx,270,cx,222)+lab(cx+10,70,'F_i = '+f(r.Fi)+' N','tl','start')+lab(cx+10,262,'P','tl','start'))+
  G('stiffness','<path class="ln glow" d="M240 100 v10 l-10 7 l20 10 l-20 10 l20 10 l-10 7 v12" fill="none"/>'+lab(240,196,'k_b','td')+'<path class="ln glow" d="M300 100 v10 l-10 7 l20 10 l-20 10 l20 10 l-10 7 v12" fill="none"/>'+lab(300,196,'k_m','td')+lab(270,222,'C = '+f(r.Cj),'td'))+
  G('fatigue',line(214,262,402,262,'thin')+'<polyline class="load glow" points="216,256 236,236 256,256 276,236 296,256 316,236 336,256" fill="none" stroke-width="2"/>'+lab(330,232,'σ_a = '+f(r.sa)+' MPa','tl','start')+lab(320,284,'n_f = '+f(r.nf),'tl','start'))); });

// 43 NAF KERUCUT
def('conical-hub',function(v,r){var cx=200,cy=130,L=170,d1=clamp(v.d1*1.4,40,70),d2=d1+clamp(v.C*L,6,26),x0=cx-L/2,x1=cx+L/2;
 return sv(poly([[x0,cy-d1/2],[x1,cy-d2/2],[x1,cy+d2/2],[x0,cy+d1/2]],'fl','fill-opacity=".6"')+
  poly([[x0,cy-d1/2],[x1,cy-d2/2],[x1,cy-d2/2-26],[x0,cy-d1/2-26]],'hatch')+poly([[x0,cy+d1/2],[x1,cy+d2/2],[x1,cy+d2/2+26],[x0,cy+d1/2+26]],'hatch')+
  G('geometry',AD(x0,cy+d2/2+50,x1,cy+d2/2+50)+lab(cx,cy+d2/2+66,'L = '+f(v.L)+' mm · C = '+f(v.C),'td')+lab(x0+8,cy-d1/2-34,'α = '+f(r.al)+'°','tl','start'))+
  G('force',AL(x0-54,cy,x0-4,cy)+lab(x0-54,cy-8,'F_a = '+f(v.Fa)+' N','tl','start')+AL(cx,cy-d1/2-68,cx,cy-d1/2-30)+lab(cx+8,cy-d1/2-52,'N = '+f(r.N)+' N','tl','start'))+
  G('torque',earc(x1+16,cy,12,26,-80,80,'load')+lab(x1+30,cy-40,'T_c = '+f(r.Tc)+' N·m','tl','end'))+
  G('stress',circ(cx,cy-d1/2-14,10,'dim')+lab(cx,cy+d2/2+84,'σ hub = '+f(r.she)+' MPa','td'))); });

// 44 PEGAS KERUCUT
def('conical-spring',function(v,r){var cx=170,top=56,bot=240,n=Math.round(clamp(v.Na,3,10)),Rb=clamp(v.D2*1.5,44,74),Rt=clamp(v.D1*1.5,20,Rb-12),s='',p=(bot-top)/n,w=clamp(v.d*1.5,3,6);
 for(var k=0;k<n;k++){var y=top+k*p,R0=Rt+(Rb-Rt)*(k+0.5)/n,R1=R0;
  s+='<path d="M'+(cx-R0)+' '+(y+p*0.85)+' C'+(cx-R0*0.45)+' '+(y+p*1.15)+' '+(cx+R1*0.45)+' '+(y-p*0.15)+' '+(cx+R1)+' '+(y+p*0.15)+'" fill="none" stroke="var(--ink)" stroke-width="'+w+'" stroke-linecap="round"/>';}
 return sv(rect(cx-Rt-12,top-14,2*Rt+24,10)+rect(cx-Rb-12,bot+4,2*Rb+24,10)+s+
  G('stiffness',AL(cx,6,cx,top-18)+lab(cx+10,22,'F = '+f(v.F)+' N','tl','start')+AD(cx+Rb+30,top-4,cx+Rb+30,top-4+clamp(r.y*2,24,70))+lab(cx+Rb+36,top+16,'y = '+f(r.y)+' mm','td','start'))+
  G('block',AD(cx-Rb-34,top-4,cx-Rb-34,bot+4)+lab(cx-Rb-40,150,'L₀','td','end')+lab(cx-Rb-40,168,'H_s = '+f(r.Hs),'td','end'))+
  G('stress',circ(cx+Rb,bot-4,12,'load')+lab(cx+Rb+18,bot,'τ = '+f(r.t)+' MPa','tl','start')+lab(cx+Rb+18,bot+16,'D₂','td','start'))); });

window.MODULES.forEach(function(m){ if(FIG[m.id]) m.svg=FIG[m.id]; });
})();
