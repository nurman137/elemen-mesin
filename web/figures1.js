/* Ilustrasi (bagian 1): materi 1–22. Menimpa fungsi svg lama dengan gambar yang lebih rapi. */
(function(){
var H=window.MH, sv=H.sv,T=H.T,AL=H.AL,AD=H.AD,G=H.G,clamp=H.clamp,f=H.f,PI=H.PI,GEARP=H.GEARP,COIL=H.COIL,_head=H._head,B=window.MH2;
function rad(x){return x*PI/180;} function deg(x){return x*180/PI;}
var FIG=window.FIG={};
// ---- primitif gambar ----
function rect(x,y,w,h,c){return '<rect class="'+(c||'fl')+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>';}
function circ(x,y,r,c){return '<circle class="'+(c||'fl')+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>';}
function wall(x,y,w,h){return '<rect class="hatch" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>';}
function pinS(x,y){return '<path class="fl" d="M'+x+' '+y+' l-9 15 h18z"/><line class="ln" x1="'+(x-14)+'" y1="'+(y+15)+'" x2="'+(x+14)+'" y2="'+(y+15)+'"/>';}
function line(x1,y1,x2,y2,c,extra){return '<line class="'+(c||'ln')+'" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" '+(extra||'')+'/>';}
function earc(cx,cy,rx,ry,a0,a1,cls){
  var p0=[cx+rx*Math.cos(rad(a0)),cy+ry*Math.sin(rad(a0))], p1=[cx+rx*Math.cos(rad(a1)),cy+ry*Math.sin(rad(a1))], sw=a1>a0?1:0, lg=Math.abs(a1-a0)>180?1:0, sg=sw?1:-1;
  var tx=-rx*Math.sin(rad(a1))*sg, ty=ry*Math.cos(rad(a1))*sg, L=Math.hypot(tx,ty)||1, ux=tx/L, uy=ty/L;
  var bx=p1[0]-ux*3,by=p1[1]-uy*3;
  return '<path class="'+cls+' glow" d="M'+p0[0]+' '+p0[1]+' A'+rx+' '+ry+' 0 '+lg+' '+sw+' '+bx+' '+by+'"/>'+_head(p1[0],p1[1],ux,uy,10,3.6,cls);
}
function arc(cx,cy,r,a0,a1,cls){return earc(cx,cy,r,r,a0,a1,cls);}
function sec(cx,cy,r){return '<circle class="hatch glow" cx="'+cx+'" cy="'+cy+'" r="'+r+'"/>';}
function dashC(x1,y1,x2,y2){return '<line class="thin" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"/>';}
function lab(x,y,s,c,a){return T(x,y,String(s).replace(/_([A-Za-z0-9]+)/g,'<sub>$1</sub>'),c||'td',a||'middle');}
function def(id,fn){FIG[id]=fn;}

// 1 POROS
def('shaft',function(v,r){var y=140;
 return sv(rect(40,y-12,330,24)+pinS(100,y+12)+pinS(320,y+12)+rect(197,y-42,22,84)+
  G('moment',AL(208,52,208,y-46)+lab(222,70,'F','tl','start')+'<polygon class="load glow" points="100,250 208,205 320,250" fill="var(--fill)" fill-opacity=".7"/>'+lab(208,266,'moment diagram  M = '+f(v.M)+' N·m','tl'))+
  G('torque',earc(372,y,12,30,-80,80,'load')+lab(404,y-40,'T = '+f(r.T)+' N·m','tl','end'))+
  G('cross-section',sec(62,66,28)+lab(62,112,'cross-section','td'))+
  G('diameter',AD(34,66,90,66)+lab(62,26,'d = '+(r.ds?f(r.ds):'?')+' mm','td')+AD(338,y-12,338,y+12)+lab(352,y+4,'d','td','start')));});

// 2 BAUT
def('bolt',function(v,r){var cx=190,wb=clamp(v.d*1.1,11,18),hw=wb*1.7;
 var th='';for(var y=206;y<=232;y+=6)th+=line(cx-wb/2,y,cx+wb/2,y+4);
 return sv(rect(96,120,188,28)+rect(96,148,188,28)+rect(cx-wb/2,120,wb,112)+
  '<polygon class="fl" points="'+(cx-hw)+',100 '+(cx+hw)+',100 '+(cx+hw)+',120 '+(cx-hw)+',120"/>'+rect(cx-hw,176,2*hw,24)+th+
  G('load',AL(cx,56,cx,96)+AL(cx,290,cx,262)+lab(cx+10,74,'F','tl','start')+lab(cx+10,282,'F','tl','start'))+
  G('torque',earc(cx,188,hw+16,12,160,20,'load')+lab(cx-hw-22,186,'T = '+(r.Tq?f(r.Tq):'?')+' N·m','tl','end'))+
  G('area',sec(352,76,22)+lab(352,114,'A_s = '+f(r.As)+' mm²','td')+line(cx-wb/2,232,cx-wb/2,252,'dim')+line(cx+wb/2,232,cx+wb/2,252,'dim')+AD(cx-wb/2,250,cx+wb/2,250)+lab(cx+wb/2+14,254,'d = '+f(v.d)+' mm','td','start'))); });

// 3 PASAK
def('key',function(v,r){var cx=108,cy=150,Rs=44,Rh=84,bw=clamp(v.b*3,16,34),kh=clamp(v.h*3,14,30),Lp=clamp(v.L*1.5,40,110);
 return sv(circ(cx,cy,Rh)+circ(cx,cy,Rs,'fl')+rect(cx-bw/2,cy-Rs-kh/2,bw,kh,'hatch')+
  G('torque',arc(cx,cy,Rh+10,200,300,'load')+lab(cx-Rh-14,cy-60,'T','tl','end'))+
  G('force',AL(cx+bw/2+36,cy-Rs,cx+bw/2+2,cy-Rs)+lab(cx+bw/2+40,cy-Rs+4,'F = '+f(r.F)+' N','tl','start'))+
  G('shear',line(cx-bw/2,cy-Rs,cx+bw/2,cy-Rs,'load','stroke-width="3" stroke-dasharray="4 3"')+lab(cx,cy+Rh+22,'shear plane  b × L','tl'))+
  G('bearing',line(cx+bw/2,cy-Rs-kh/2,cx+bw/2,cy-Rs,'load','stroke-width="5"')+lab(cx,cy+Rh+38,'bearing  (h/2) × L','td'))+
  rect(250,150,150,40)+rect(286,150-kh,Lp,kh,'hatch')+
  G('length',AD(286,150-kh-14,286+Lp,150-kh-14)+lab(286+Lp/2,150-kh-20,'L = '+f(v.L)+' mm','td'))+
  G('shear',line(286,150,286+Lp,150,'load','stroke-width="3" stroke-dasharray="4 3"')) ); });

// 4 RODA GIGI LURUS
def('spur-gear',function(v,r){var i=v.z2/v.z1,r1=clamp(34,20,40),r2=clamp(r1*i,24,80),tot=2*(r1+r2),cx1=(420-tot)/2+r1,cx2=cx1+r1+r2,cy=100,P=[cx1+r1,cy],y0=cy+r2+16;
 return sv(GEARP(cx1,cy,r1,v.z1)+GEARP(cx2,cy,r2,v.z2)+circ(cx1,cy,5,'ln')+circ(cx2,cy,5,'ln')+
  G('geometry','<circle class="dim glow" cx="'+cx1+'" cy="'+cy+'" r="'+r1+'" fill="none" stroke-dasharray="3 3"/><circle class="dim glow" cx="'+cx2+'" cy="'+cy+'" r="'+r2+'" fill="none" stroke-dasharray="3 3"/>'+
    AD(cx1-r1,y0,cx1+r1,y0)+lab(cx1,y0+14,'d₁ = '+f(r.d1)+' mm','td')+AD(cx1,y0+26,cx2,y0+26)+lab((cx1+cx2)/2,y0+40,'a = '+f(r.a)+' mm','td')+AD(cx2-r2,y0+52,cx2+r2,y0+52)+lab(cx2,y0+66,'d₂ = '+f(r.d2)+' mm','td'))+
  G('speed',AL(cx1-22,cy-r1-14,cx1+22,cy-r1-14)+lab(cx1+28,cy-r1-10,'v','tl','start'))+
  G('force',AL(P[0],P[1]-6,P[0],P[1]+30)+lab(P[0]+10,P[1]+34,'F_t = '+f(r.Ft)+' N','tl','start'))+
  G('teeth','<polygon class="fl glow" points="334,262 342,214 360,214 368,262"/>'+AL(312,214,342,214)+lab(312,206,'F_t','tl','start')+line(334,262,368,262,'load','stroke-width="4"')+lab(351,278,'critical section','td')));});

// 5 BANTALAN
def('bearing',function(v,r){var cx=118,cy=132,balls='';for(var k=0;k<8;k++){var a=k*PI/4;balls+=circ(cx+56*Math.cos(a),cy+56*Math.sin(a),9,'fl');}
 return sv(circ(cx,cy,86)+'<circle cx="'+cx+'" cy="'+cy+'" r="66" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.6"/>'+circ(cx,cy,46)+'<circle cx="'+cx+'" cy="'+cy+'" r="27" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.6"/>'+
  G('life',balls+arc(cx,cy,98,-130,-50,'load')+lab(cx,cy-106,'n = '+f(v.n)+' rpm','tl'))+
  G('capacity','<circle class="dim glow" cx="'+cx+'" cy="'+cy+'" r="94" fill="none" stroke-dasharray="3 3"/>'+lab(cx,cy+118,'C = '+f(v.C)+' N','td'))+
  G('load',AL(cx,cy-4,cx,cy+46)+lab(cx+8,cy+36,'F_r','tl','start')+rect(250,120,150,24)+rect(300,100,34,64,'hatch')+AL(222,132,296,132)+lab(222,118,'F_a','tl','start')+lab(325,190,'P = '+f(r.P)+' N','tl')));});

// 6 PEGAS TEKAN
def('compression-spring',function(v,r){var cx=150,top=74,bot=244,R=clamp(v.D*1.6,28,58),n=Math.round(clamp(v.N,4,10)),dy=clamp(r.y*2.4,14,40);
 return sv(rect(cx-R-16,bot,2*R+32,12)+COIL(cx,top,bot,R,n,clamp(v.d*1.6,3,6))+rect(cx-R-16,top-12,2*R+32,12)+
  G('load',AL(cx,16,cx,top-16)+lab(cx+10,20,'F = '+f(v.F)+' N','tl','start'))+
  G('index',AD(cx-R,(top+bot)/2,cx+R,(top+bot)/2)+lab(cx,(top+bot)/2-8,'D','td'))+
  G('deflection','<line class="thin" x1="'+(cx-R-16)+'" y1="'+(top-12-dy)+'" x2="'+(cx+R+30)+'" y2="'+(top-12-dy)+'"/>'+AD(cx+R+24,top-12-dy,cx+R+24,top-12)+lab(cx+R+30,top-12-dy/2+4,'y = '+f(r.y)+' mm','td','start'))+
  G('stress',sec(348,170,clamp(v.d*5,9,22))+AL(318,128,378,128)+lab(348,116,'τ = '+f(r.t)+' MPa','tl')+lab(348,206,'d = '+f(v.d)+' mm','td')));});

// belt helper
function belt(g,opts){opts=opts||{};var mx=(g.p1t[0]+g.p2t[0])/2,my=(g.p1t[1]+g.p2t[1])/2,bx=(g.p1b[0]+g.p2b[0])/2,by=(g.p1b[1]+g.p2b[1])/2,ang=Math.atan2(g.p2t[1]-g.p1t[1],g.p2t[0]-g.p1t[0]),ux=Math.cos(ang),uy=Math.sin(ang),rr=g.R1-12,yD=g.cy+g.R2+14;
 var s=B.pulleys(g)+B.beltPath(g);
 if(opts.forces) s+=G('force',AL(mx-18*ux,my-18*uy-10,mx+18*ux,my+18*uy-10)+lab(mx,my-24,'T₁','tl')+AL(bx+16*ux,by+16*uy+10,bx-16*ux,by-16*uy+10)+lab(bx,by+30,'T₂','tl'));
 s+=G('angle','<path class="load glow" d="M'+(g.cx1-rr*g.s)+' '+(g.cy-rr*g.c)+' A'+rr+' '+rr+' 0 0 0 '+(g.cx1-rr*g.s)+' '+(g.cy+rr*g.c)+'" fill="none"/>'+lab(g.cx1-rr-8,g.cy+4,'θ','tl'));
 s+=G('speed',arc(g.cx1,g.cy,g.R1+8,-150,-60,'load')+lab(g.cx1,g.cy-g.R1-14,'n₁','tl'));
 if(!opts.noDims) s+=G('diam',AD(g.cx1-g.R1,yD,g.cx1+g.R1,yD)+lab(g.cx1,yD+14,'D₁','td')+AD(g.cx2-g.R2,yD,g.cx2+g.R2,yD)+lab(g.cx2,yD+14,'D₂','td'));
 s+=G('distance',AD(g.cx1,yD+26,g.cx2,yD+26)+lab((g.cx1+g.cx2)/2,yD+40,'C','td')+dashC(g.cx1,g.cy,g.cx1,yD+26)+dashC(g.cx2,g.cy,g.cx2,yD+26));
 return s;}
def('flat-belt',function(v,r){return sv(belt(B.beltGeom(v.D1,v.D2,v.C),{forces:true}));});
def('v-belt',function(v,r){var g=B.beltGeom(v.D1,v.D2,v.C),b=rad(v.beta/2),cx=350,cy=248;
 return sv(belt(g,{noDims:true,forces:true})+G('groove','<path class="fl" d="M'+(cx-34)+' '+(cy-24)+' L'+(cx-8)+' '+(cy+16)+' L'+(cx+8)+' '+(cy+16)+' L'+(cx+34)+' '+(cy-24)+'"/><polygon class="hatch glow" points="'+(cx-22)+','+(cy-22)+' '+(cx-6)+','+(cy+8)+' '+(cx+6)+','+(cy+8)+' '+(cx+22)+','+(cy-22)+'"/>'+lab(cx,cy+34,'groove β = '+f(v.beta)+'°','td')));});

// 9 RANTAI
def('chain',function(v,r){var g=B.beltGeom(r.d1,r.d2,Math.max(r.Cr,(r.d1+r.d2)/2*1.2)),dots='';
 [[g.p1t,g.p2t],[g.p1b,g.p2b]].forEach(function(pr){for(var k=0;k<=9;k++){var t=k/9;dots+=circ(pr[0][0]+(pr[1][0]-pr[0][0])*t,pr[0][1]+(pr[1][1]-pr[0][1])*t,3.4,'fl');}});
 var mx=(g.p1t[0]+g.p2t[0])/2,my=(g.p1t[1]+g.p2t[1])/2,yD=g.cy+g.R2+16;
 return sv(GEARP(g.cx1,g.cy,g.R1-3,v.z1)+GEARP(g.cx2,g.cy,g.R2-3,v.z2)+circ(g.cx1,g.cy,5,'ln')+circ(g.cx2,g.cy,5,'ln')+'<path class="ln" d="M'+g.p1t+' L'+g.p2t+' M'+g.p1b+' L'+g.p2b+'" stroke-width="1"/>'+
  G('sprocket',dots+AD(g.p1t[0]+22,g.p1t[1]-16,g.p1t[0]+22+Math.min(36,(g.p2t[0]-g.p1t[0])/9),g.p1t[1]-16)+lab(g.p1t[0]+36,g.p1t[1]-22,'p','td'))+
  G('force',AL(mx-20,my-18,mx+22,my-18+(g.p2t[1]-g.p1t[1])*0.12)+lab(mx,my-28,'F = '+f(r.F)+' N','tl'))+
  G('distance',AD(g.cx1,yD,g.cx2,yD)+lab((g.cx1+g.cx2)/2,yD+14,'C = '+f(r.Cr)+' mm','td')+dashC(g.cx1,g.cy,g.cx1,yD)+dashC(g.cx2,g.cy,g.cx2,yD)));});

// 10 PEGAS TARIK
def('extension-spring',function(v,r){var cx=210,top=96,n=Math.round(clamp(v.Nb,6,14)),h=n*8,bot=top+h,R=clamp(v.D*1.6,22,40),w=clamp(v.d*1.8,2.5,5);
 var hook=function(y,dir){var e=y+dir*34;return '<path class="ln glow" d="M'+(cx-R)+' '+y+' C'+(cx-R-6)+' '+(y+dir*14)+' '+(cx)+' '+(y+dir*10)+' '+cx+' '+(y+dir*26)+'" fill="none" stroke-width="3.2"/><circle class="ln glow" cx="'+cx+'" cy="'+(y+dir*38)+'" r="11" stroke-width="3.2"/>';};
 var hook2=function(y,dir){return '<path class="ln glow" d="M'+(cx+R)+' '+y+' C'+(cx+R+6)+' '+(y+dir*14)+' '+cx+' '+(y+dir*10)+' '+cx+' '+(y+dir*26)+'" fill="none" stroke-width="3.2"/><circle class="ln glow" cx="'+cx+'" cy="'+(y+dir*38)+'" r="11" stroke-width="3.2"/>';};
 return sv(G('body',COIL(cx,top,bot,R,n,w)+AD(cx-R,(top+bot)/2,cx+R,(top+bot)/2)+lab(cx+R+10,(top+bot)/2+4,'D','td','start'))+
  G('hook',hook(top,-1)+hook2(bot,1)+lab(cx+20,top-44,'hook A','td','start')+lab(cx+20,bot+50,'hook B','td','start'))+
  G('load',AL(cx,10,cx,top-62+4)+AL(cx,bot+66,cx,bot+96)+lab(cx+10,24,'F = '+f(v.F)+' N','tl','start'))+
  G('deflection',AD(cx+R+36,top,cx+R+36,top+clamp(r.y*2.2,22,60))+lab(cx+R+44,top+22,'y = '+f(r.y)+' mm','td','start')));});

// 11 PEGAS TORSI
def('torsion-spring',function(v,r){var cx=170,cy=152,R=clamp(v.D*3.2,50,80),n=Math.round(clamp(v.Nb,3,6)),s='';
 for(var k=0;k<n;k++)s+='<circle cx="'+(cx)+'" cy="'+cy+'" r="'+(R-k*6)+'" fill="none" stroke="var(--ink)" stroke-width="2.2"/>';
 var th=Math.min(r.thd,70), L=clamp((v.l1+v.l2)*1.4,70,130);
 return sv(wall(cx-R-1,cy-R-40,2*R+2,10)+s+circ(cx,cy,4,'ln')+
  '<line class="ln" x1="'+cx+'" y1="'+(cy-R)+'" x2="'+cx+'" y2="'+(cy-R-30)+'" stroke-width="3"/>'+
  '<line class="thin" x1="'+(cx+R)+'" y1="'+cy+'" x2="'+(cx+R+L)+'" y2="'+cy+'"/>'+
  G('body',AD(cx-R,cy+R+16,cx+R,cy+R+16)+lab(cx,cy+R+30,'D = '+f(v.D)+' mm','td'))+
  '<line class="ln" x1="'+(cx+R*Math.cos(rad(th)))+'" y1="'+(cy+R*Math.sin(rad(th)))+'" x2="'+(cx+(R+L)*Math.cos(rad(th)))+'" y2="'+(cy+(R+L)*Math.sin(rad(th)))+'" stroke-width="3"/>'+
  G('load',AL(cx+(R+L)*Math.cos(rad(th)),cy+(R+L)*Math.sin(rad(th))-44,cx+(R+L)*Math.cos(rad(th)),cy+(R+L)*Math.sin(rad(th))-2)+lab(cx+(R+L)*Math.cos(rad(th))+8,cy+(R+L)*Math.sin(rad(th))-34,'F = '+f(v.F)+' N','tl','start'))+
  G('angle',arc(cx,cy,R+L*0.6,0,th,'load')+lab(cx+R+L*0.6+8,cy+16,'θ = '+f(r.thd)+'°','tl','start'))); });

// 12 LAS
def('fillet-weld',function(v,r){var x0=100,cy=134,dpx=clamp(v.d*1.0,70,130),ex=clamp(v.e*1.3,50,200);
 return sv(wall(x0-30,34,30,230)+rect(x0,cy-7,ex+80,14)+
  G('length',AD(x0-44,cy-dpx/2,x0-44,cy+dpx/2)+lab(x0-52,cy+4,'d','td','end'))+
  G('throat',line(x0+3,cy-dpx/2,x0+3,cy+dpx/2,'load','stroke-width="5"')+line(x0+10,cy-dpx/2,x0+10,cy+dpx/2,'load','stroke-width="5"')+lab(x0+18,cy-dpx/2-6,'two vertical welds','tl','start')+
   '<g transform="translate(300,48)"><polygon class="fl" points="0,0 40,0 0,40"/><polygon class="load glow" points="0,0 28,0 0,28" fill="var(--load)" fill-opacity=".45"/><line class="dim" x1="0" y1="46" x2="28" y2="46"/>'+T(14,60,'h','td','middle')+line(30,10,16,24,'dim')+T(48,22,'t = 0,707 h','td','start')+'</g>')+
  G('moment',AL(x0+ex,cy+54,x0+ex,cy+10)+lab(x0+ex+8,cy+44,'F','tl','start')+AD(x0,cy+66,x0+ex,cy+66)+lab(x0+ex/2,cy+82,'e = '+f(v.e)+' mm','td'))+
  G('shear',AL(x0+22,cy-dpx/2-8-30,x0+22,cy-dpx/2-12)+lab(x0+30,cy-dpx/2-30,'direct shear','tl','start')) ); });

// 13 BALOK
def('beam',function(v,r){var x0=70,x1=340,y=120,cant=v.ld>=2,udl=(v.ld%2===1),s='',load='';
 if(cant){s=wall(x0-24,y-44,24,96)+rect(x0,y-7,x1-x0,14);}else{s=rect(x0,y-7,x1-x0,14)+pinS(x0,y+7)+pinS(x1,y+7);}
 if(udl){for(var xx=x0+16;xx<=x1-6;xx+=28)load+=AL(xx,y-52,xx,y-10);load+=line(x0+16,y-52,x1-6,y-52,'load')+lab((x0+x1)/2,y-60,'w','tl');}
 else{var xp=cant?x1:(x0+x1)/2;load=AL(xp,y-58,xp,y-9)+lab(xp+8,y-42,'P','tl','start');}
 var dx=x1-x0,curve=cant?'M'+x0+' '+y+' Q'+(x0+dx*0.6)+' '+y+' '+x1+' '+(y+40):'M'+x0+' '+y+' Q'+(x0+dx/2)+' '+(y+54)+' '+x1+' '+y;
 var mom=cant?'<polygon class="load glow" points="'+x0+',250 '+x0+',200 '+x1+',250" fill="var(--fill)" fill-opacity=".7"/>':udl?'<path class="load glow" d="M'+x0+' 250 Q'+((x0+x1)/2)+' 176 '+x1+' 250 Z" fill="var(--fill)" fill-opacity=".7"/>':'<polygon class="load glow" points="'+x0+',250 '+((x0+x1)/2)+',200 '+x1+',250" fill="var(--fill)" fill-opacity=".7"/>';
 var sh=clamp(v.sc==0?v.h*0.9:v.sc==1?v.dd*0.9:v.Do*0.9,36,56), sx=372, yS=y-sh/2-34+0;
 return sv(s+G('load',load)+G('deflection','<path class="dim glow" d="'+curve+'" fill="none" stroke-dasharray="5 3"/>'+lab((x0+x1)/2,cant?y+66:y+48,'δ = '+f(r.dl)+' mm','td'))+
  G('moment',mom+lab((x0+x1)/2,266,'moment diagram  M = '+f(r.Mx/1000)+' N·m','tl'))+
  G('cross-section stress','<rect class="hatch glow" x="'+(sx-12)+'" y="22" width="24" height="'+sh+'"/>'+lab(sx,16,'cross-section','td'))+
  G('stress','<polygon class="load glow" points="'+(sx-14)+',22 '+(sx-44)+',22 '+(sx-14)+','+(22+sh/2)+'" fill="var(--load)" fill-opacity=".3"/><polygon class="load glow" points="'+(sx-14)+','+(22+sh)+' '+(sx-44)+','+(22+sh)+' '+(sx-14)+','+(22+sh/2)+'" fill="var(--dim)" fill-opacity=".3"/>'+lab(412,22+sh+16,'σ = '+f(r.s)+' MPa','tl','end')));});

// 14 RODA GIGI MIRING
def('helical-gear',function(v,r){var be=rad(v.be),x0=60,y0=68,w=210,h=110,off=h*Math.tan(be),s='';
 for(var k=0;k<=12;k++){var x=x0+k*w/12;s+=line(x,y0+h,x+off,y0,'ln');}
 var cx=x0+w/2+off/2,cy=y0+h/2;
 return sv('<rect class="fl" x="'+x0+'" y="'+y0+'" width="'+(w+off)+'" height="'+h+'" fill-opacity=".45"/>'+s+
  G('helix',line(x0+w,y0+h,x0+w,y0,'thin')+'<line class="dim glow" x1="'+(x0+w)+'" y1="'+(y0+h)+'" x2="'+(x0+w+off)+'" y2="'+y0+'" stroke-width="2.6"/>'+lab(x0+w+off+10,y0+h/2+4,'β = '+f(v.be)+'°','td','start'))+
  G('geometry',AD(x0,y0+h+22,x0+w,y0+h+22)+lab(x0+w/2,y0+h+38,'b = '+f(v.b)+' mm','td'))+
  G('force',AL(cx,cy,cx,cy+44)+lab(cx+8,cy+40,'F_t','tl','start')+AL(cx,cy,cx+48,cy)+lab(cx+52,cy+4,'F_a','tl','start')+lab(cx,cy+66,'F_r  perpendicular to plane','td'))+
  G('teeth','<polygon class="fl glow" points="320,258 328,216 346,216 354,258"/>'+AL(298,216,328,216)+lab(298,208,'F_t','tl','start')+line(320,258,354,258,'load','stroke-width="4"')+lab(337,274,'critical section','td')) ); });

// 15 RODA GIGI KERUCUT
def('bevel-gear',function(v,r){var ox=262,oy=80,A=134,d1=rad(r.dl1),d2=rad(r.dl2),c1=Math.cos(d1),s1=Math.sin(d1),c2=Math.cos(d2),s2=Math.sin(d2),fb=clamp(v.b/r.A0,0.18,0.5);
 var bx=ox-A*c1,by=A*s1,gy=oy+A*c2,gx=A*s2,qx=bx+(ox-bx)*fb,qy=by*(1-fb),ux=-c1,uy=s1,nx=s1,ny=c1;
 function P(t,o){return [ox+ux*A*t+nx*o,oy+uy*A*t+ny*o];}
 var e0=P(0,14),e1=P(1,14),m=P(0.5,34);
 return sv('<polygon class="fl" points="'+ox+','+oy+' '+bx+','+(oy-by)+' '+bx+','+(oy+by)+'" fill-opacity=".55"/><polygon class="fl" points="'+ox+','+oy+' '+(ox-gx)+','+gy+' '+(ox+gx)+','+gy+'" fill-opacity=".55"/>'+
  '<polygon class="hatch" points="'+bx+','+(oy-by)+' '+qx+','+(oy-qy)+' '+qx+','+(oy+qy)+' '+bx+','+(oy+by)+'"/>'+
  dashC(bx-12,oy,ox+14,oy)+dashC(ox,oy-14,ox,gy+12)+
  G('geometry',AD(e0[0],e0[1],e1[0],e1[1])+lab(m[0],m[1],'A₀ = '+f(r.A0)+' mm','td')+arc(ox,oy,46,180,180-r.dl1,'load')+lab(ox-14,oy-30,'δ₁ = '+f(r.dl1)+'°','tl','end')+lab(ox+18,gy-8,'δ₂ = '+f(r.dl2)+'°','td','start'))+
  G('mean',AD(bx,oy+by+24,qx,oy+by+24)+lab((bx+qx)/2+30,oy+by+40,'b = '+f(v.b)+' mm','td')+AD((bx+qx)/2,oy-(by+qy)/2,(bx+qx)/2,oy+(by+qy)/2)+lab((bx+qx)/2-6,oy-(by+qy)/2-6,'d_m1','td'))+
  G('force',AL((bx+qx)/2,oy+(by+qy)/2+2,(bx+qx)/2,oy+(by+qy)/2+44)+lab((bx+qx)/2+10,oy+(by+qy)/2+40,'F_t','tl','start')+AL(qx+40,oy,qx+4,oy)+lab(qx+44,oy-8,'F_a','tl','start'))+
  G('teeth','<polygon class="fl glow" points="334,246 342,212 358,212 366,246"/>'+AL(312,212,342,212)+lab(312,204,'F_t','tl','start')+line(334,246,366,246,'load','stroke-width="4"')+lab(350,262,'critical section','td')) ); });

// 16 RODA GIGI CACING
def('worm-gear',function(v,r){var cy=82,R=74,cx=205,th='';for(var x=120;x<=292;x+=14)th+=line(x,cy-20,x+8,cy+20,'ln');
 return sv(rect(104,cy-20,200,40,'fl')+th+GEARP(cx,cy+20+R,R,Math.min(v.z2,48))+circ(cx,cy+20+R,5,'ln')+
  G('geometry',AD(104,cy-34,304,cy-34)+lab(204,cy-40,'worm  d₁ = '+f(v.d1)+' mm','td')+AD(cx-R,cy+20+R*2+18,cx+R,cy+20+R*2+18)+lab(cx,cy+20+R*2+32,'wheel  d₂ = '+f(r.d2)+' mm','td')+
    '<g transform="translate(330,128)"><polygon class="fl" points="0,0 70,0 70,-24" fill-opacity=".5"/>'+T(0,16,'π·d₁','td','start')+T(74,-12,'l','td','start')+T(30,-6,'λ='+f(r.lam)+'°','td','start')+'</g>')+
  G('speed',arc(cx-44,cy+20,18,200,320,'load')+lab(cx-70,cy+56,'V_s = '+f(r.Vs)+' m/s','tl','end'))+
  G('force',AL(cx+2,cy+22,cx+52,cy+22)+lab(cx+56,cy+26,'W_t1','tl','start')+AL(cx+R+6,cy+20+R-10,cx+R+6,cy+20+R+34)+lab(cx+R+14,cy+20+R+30,'W_t2','tl','start'))+
  G('strength','<polygon class="fl glow" points="352,262 358,232 372,232 378,262"/>'+AL(332,230,358,230)+lab(332,222,'W_t2','tl','start')+lab(365,278,'wheel teeth','td'))+
  G('heat','<path class="load glow" d="M44 160 q8 -12 0 -24 q-8 -12 0 -24" fill="none"/><path class="load glow" d="M68 160 q8 -12 0 -24 q-8 -12 0 -24" fill="none"/>'+lab(56,176,'P_l = '+f(r.Pl)+' kW','tl'))); });

// 17 BANTALAN LUNCUR
def('journal-bearing',function(v,r){var cx=130,cy=130,Rb=84,Rs=80,ex=8;
 return sv(circ(cx,cy,Rb+18,'hatch')+circ(cx,cy,Rb,'fl')+'<circle cx="'+cx+'" cy="'+cy+'" r="'+Rb+'" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.8"/>'+
  G('film','<path class="dim glow" d="M'+(cx+Rb)+' '+cy+' A'+Rb+' '+Rb+' 0 1 1 '+(cx-Rb)+' '+cy+' A'+Rb+' '+Rb+' 0 1 1 '+(cx+Rb)+' '+cy+'" fill="var(--dim)" fill-opacity=".12"/>'+lab(cx+Rb+30,cy+40,'oil film','td','start')+''+lab(cx-Rb-2,cy+Rb+36,'clearance c','td','start'))+
  circ(cx-ex,cy+ex*0.6,Rs-2,'fl')+circ(cx-ex,cy+ex*0.6,4,'ln')+
  G('geseran',arc(cx-ex,cy+ex*0.6-4,30,-30,200,'load')+lab(cx-ex,cy+ex*0.6+30,'n = '+f(v.n)+' rpm','tl'))+
  G('load',AL(cx-ex,cy+ex*0.6+4,cx-ex,cy+Rb+36)+lab(cx-ex+8,cy+Rb+30,'W','tl','start'))+
  '<rect class="fl" x="290" y="92" width="100" height="80" fill-opacity=".4"/>'+'<rect class="hatch" x="290" y="124" width="100" height="16"/>'+
  G('load',AD(290,82,390,82)+lab(340,76,'L = '+f(v.L)+' mm','td')+AL(310,206,310,244)+AL(340,206,340,244)+AL(370,206,370,244)+lab(340,262,'p = '+f(r.p)+' MPa','tl'))); });

// 18 KOPLING
def('coupling',function(v,r){var cx=96,cy=118,R=64,bc=R*0.74,nb=Math.round(clamp(v.nb,3,12)),dots='',cx2=318,ro=clamp(v.ro*0.5,38,52),ri=clamp(v.ri*0.5,18,ro-10);
 for(var k=0;k<nb;k++){var a=k*2*PI/nb-PI/2;dots+=circ(cx+bc*Math.cos(a),cy+bc*Math.sin(a),5.5,'fl');}
 return sv(circ(cx,cy,R)+circ(cx,cy,clamp(v.dh*0.45,18,30))+G('bolt',dots+lab(cx,cy+R+22,'flange · '+nb+' bolt','td'))+
  G('torque',arc(cx,cy,R+12,150,230,'load')+lab(cx,cy-R-22,'T_d = '+f(r.Td)+' N·m','tl'))+
  circ(cx2,cy-18,ro,'hatch')+'<circle cx="'+cx2+'" cy="'+(cy-18)+'" r="'+ri+'" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.6"/>'+
  G('clutch',AD(cx2,cy-18,cx2+ro,cy-18)+lab(cx2+ro+6,cy-14,'r_o','td','start')+AD(cx2,cy-2,cx2-ri,cy-2)+lab(cx2-ri-6,cy+2,'r_i','td','end')+
   rect(262,216,18,50)+rect(284,216,10,50,'hatch')+rect(298,216,10,50,'hatch')+rect(312,216,18,50)+AL(246,240,262,240)+AL(346,240,330,240)+lab(246,232,'F_a','tl','end')+lab(300,282,'T_c = '+f(r.Tc)+' N·m','tl','middle')) ); });

// 19 PEGAS CAKRAM
def('disc-spring',function(v,r){var cx=210,sc=2.4,xo=clamp(v.Do/2*sc,60,130),xi=clamp(v.Di/2*sc,22,xo-18),hp=clamp(v.h*38,24,56),t=clamp(v.t*7,9,16),y0=112;
 function half(sg){var a=cx+sg*xi,b=cx+sg*xo;return '<polygon class="fl" points="'+a+','+y0+' '+b+','+(y0+hp)+' '+b+','+(y0+hp+t)+' '+a+','+(y0+t)+'"/>';}
 return sv(half(1)+half(-1)+line(cx,52,cx,246,'thin')+
  G('dimensions',AD(cx-xo,y0+hp+t+30,cx+xo,y0+hp+t+30)+lab(cx,y0+hp+t+46,'D_o = '+f(v.Do)+' mm','td')+AD(cx+xi,y0-16,cx-xi,y0-16)+lab(cx,y0-22,'D_i','td')+AD(cx+xo+16,y0,cx+xo+16,y0+hp)+lab(cx+xo+22,y0+hp/2+4,'h₀','td','start'))+
  G('load',AL(cx+xi,y0-54,cx+xi,y0-2)+AL(cx-xi,y0-54,cx-xi,y0-2)+lab(cx+xi+8,y0-38,'F','tl','start')+AL(cx+xo,y0+hp+t+64,cx+xo,y0+hp+t+4)+AL(cx-xo,y0+hp+t+64,cx-xo,y0+hp+t+4))+
  G('deflection',AD(cx+xo+50,y0,cx+xo+50,y0+clamp(v.dl*38,30,hp+12))+lab(cx+xo+56,y0+16,'δ = '+f(v.dl)+' mm','td','start'))+
  G('stress',circ(cx+xi,y0+t/2,9,'load')+circ(cx-xi,y0+t/2,9,'load')+lab(cx,252,'σ max (inner edge) = '+f(r.sg)+' MPa','tl'))); });

// 20 REM
def('brake',function(v,r){var cx=100,cy=140,R=62,cx2=320;
 return sv(circ(cx,cy,R)+circ(cx,cy,5,'ln')+
  G('kebutuhan',arc(cx,cy,28,-150,-10,'load')+lab(cx,cy+24,'I, ω','tl')+lab(cx,cy+R+26,'T_req = '+f(r.Tr)+' N·m','tl'))+
  G('block','<path class="hatch glow" d="M'+(cx+R)+' '+(cy-26)+' q12 26 0 52 l16 0 l0 -52 z"/>'+'<path class="ln glow" d="M'+(cx+R+16)+' '+cy+' h26 v-64 h50" fill="none" stroke-width="3"/>'+circ(cx+R+42,cy-64,3.4,'ln')+AL(cx+R+92,cy-110,cx+R+92,cy-66)+lab(cx+R+98,cy-96,'F','tl','start')+AL(cx+R+40,cy+12,cx+R+18,cy+12)+lab(cx+R+34,cy+28,'N','tl'))+
  circ(cx2,cy,R,'fl')+circ(cx2,cy,5,'ln')+
  G('disc',rect(cx2+R-20,cy-36,12,72,'hatch')+rect(cx2+R+14,cy-36,12,72,'hatch')+AL(cx2+R+44,cy,cx2+R+28,cy)+AL(cx2+R-44,cy,cx2+R-10,cy)+lab(cx2+R+40,cy-8,'F_d','tl','start')+lab(cx2,cy+R+26,'T = '+f(r.Td)+' N·m','tl'))+
  G('heat','<path class="load glow" d="M'+(cx2-26)+' '+(cy+12)+' q8 -12 0 -24 q-8 -12 0 -24" fill="none"/><path class="load glow" d="M'+(cx2+4)+' '+(cy+12)+' q8 -12 0 -24 q-8 -12 0 -24" fill="none"/>'+lab(cx2-10,cy-52,'ΔT = '+f(r.dT)+' K','tl'))); });

// 21 PLANETARI
def('planetary-gear',function(v,r){var cx=210,cy=140,Rr=100,zr=r.zr,rs=Rr*v.zs/zr,rp=Rr*v.zp/zr,orb=rs+rp,np=Math.round(clamp(v.np,2,6)),pl='';
 for(var k=0;k<np;k++){var a=-PI/2+k*2*PI/np,px=cx+orb*Math.cos(a),py=cy+orb*Math.sin(a);pl+=GEARP(px,py,rp,v.zp)+circ(px,py,3.4,'ln');}
 return sv(circ(cx,cy,Rr+16,'hatch')+'<circle cx="'+cx+'" cy="'+cy+'" r="'+(Rr+3)+'" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.8"/>'+pl+GEARP(cx,cy,rs,v.zs)+circ(cx,cy,4,'ln')+
  G('geometry',AD(cx-Rr,cy+Rr+26,cx+Rr,cy+Rr+26)+lab(cx,cy+Rr+42,'ring  d_r = '+f(r.dr)+' mm','td')+'')+
  G('kinematics',arc(cx,cy,rs*0.5,-140,-10,'load')+lab(cx,cy+rs*0.5+14,'n','tl')+arc(cx,cy,Rr+26,-160,-80,'dim')+lab(cx+10,cy-Rr-34,'carrier → '+f(r.nout)+' rpm','td','start'))+
  G('force',AL(cx+rs,cy-8,cx+rs,cy+34)+lab(cx+rs+8,cy+30,'F_t = '+f(r.Ft)+' N','tl','start'))+
  G('teeth','<circle class="dim glow" cx="'+cx+'" cy="'+(cy-orb)+'" r="'+(rp+7)+'" fill="none" stroke-dasharray="4 3"/>'+lab(cx+rp+12,cy-orb-rp,'planet (idler)','td','start')) ); });

// 22 SABUK TIMING
def('timing-belt',function(v,r){var g=B.beltGeom(r.d1,r.d2,Math.max(r.Ca,(r.d1+r.d2)/2*1.2)),ticks='';
 [[g.p1t,g.p2t,-1],[g.p1b,g.p2b,1]].forEach(function(pr){for(var k=1;k<26;k++){var t=k/26,x=pr[0][0]+(pr[1][0]-pr[0][0])*t,y=pr[0][1]+(pr[1][1]-pr[0][1])*t;ticks+=line(x,y,x,y-pr[2]*5,'ln','stroke-width="1.6"');}});
 var rr=g.R1-12,mx=(g.p1t[0]+g.p2t[0])/2,my=(g.p1t[1]+g.p2t[1])/2,yD=g.cy+g.R2+16;
 return sv(GEARP(g.cx1,g.cy,g.R1-4,v.z1)+GEARP(g.cx2,g.cy,g.R2-4,v.z2)+circ(g.cx1,g.cy,5,'ln')+circ(g.cx2,g.cy,5,'ln')+B.beltPath(g)+ticks+
  G('geometry',AD(g.p1t[0]+24,g.p1t[1]-18,g.p1t[0]+24+Math.min(34,(g.p2t[0]-g.p1t[0])/8),g.p1t[1]-18)+lab(g.p1t[0]+38,g.p1t[1]-24,'pitch','td'))+
  G('angle','<path class="load glow" d="M'+(g.cx1-rr*g.s)+' '+(g.cy-rr*g.c)+' A'+rr+' '+rr+' 0 0 0 '+(g.cx1-rr*g.s)+' '+(g.cy+rr*g.c)+'" fill="none"/>'+lab(g.cx1-rr-8,g.cy+4,'z_m = '+f(r.zm),'tl','end'))+
  G('distance',AD(g.cx1,yD,g.cx2,yD)+lab((g.cx1+g.cx2)/2,yD+14,'C = '+f(r.Ca)+' mm · '+f(r.nb)+' teeth','td')+dashC(g.cx1,g.cy,g.cx1,yD)+dashC(g.cx2,g.cy,g.cx2,yD))+
  G('force',AL(mx-20,my-20,mx+22,my-20+(g.p2t[1]-g.p1t[1])*0.12)+lab(mx,my-30,'F_e = '+f(r.Fe)+' N','tl'))+
  G('width',rect(318,262,clamp(r.bs*0.9,18,64),12,'hatch')+lab(318,258,'width b = '+f(r.bs)+' mm','td','start')) ); });
window.FIGH={rect:rect,circ:circ,wall:wall,pinS:pinS,line:line,earc:earc,arc:arc,sec:sec,dashC:dashC,lab:lab};
})();
