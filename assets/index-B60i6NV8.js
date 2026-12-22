(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var e=e=>[1,3,5].map(t=>(parseInt(e.slice(t,t+2),16)/255)**2.2),t={rim:[.05,.4,.56],deep:[.06,.05,.055],tint:[1.12,1,1],band:[0,.29],chip:1},n={rim:[.52,.15,.95],deep:[.055,.028,.1],tint:[1.42,.92,1],band:[.185,.275],chip:0},r={paper:`#e6ecee`,ink:`#0d1518`,soft:`#48575c`,night:`#050b0e`,nightInk:`#edf3f4`,nightSoft:`#93a6ab`},i={paper:`#ece9f3`,ink:`#110a1b`,soft:`#554c66`,night:`#0a0512`,nightInk:`#f1ecf9`,nightSoft:`#a89cbd`},a={violet:{inner:`#210826`,collar:`#e2701a`,mid:`#8c50e4`,outer:`#43139a`,edge:`#08020f`,light:n,css:{...i,iris:`#5a26a8`,warm:`#a2430f`,lit:`#b48cff`,ember:`#ff8a3d`,cool:`#8c50e4`}},teal:{inner:`#851f03`,collar:`#f3a41c`,mid:`#5a9c8a`,outer:`#0f5f7c`,edge:`#04121a`,light:t,css:{...r,iris:`#1d5a63`,warm:`#a24a14`,lit:`#8fd0de`,ember:`#ff9d3d`,cool:`#2788ad`}},orchid:{inner:`#26061f`,collar:`#ff4f8f`,mid:`#a545dd`,outer:`#3d1192`,edge:`#0a020f`,light:n,css:{...i,iris:`#6d1fa0`,warm:`#ab1f5c`,lit:`#d59bff`,ember:`#ff6fa5`,cool:`#a545dd`}},ice:{inner:`#0f0a33`,collar:`#9fdcf5`,mid:`#6d62ee`,outer:`#2a1592`,edge:`#04020f`,light:n,css:{...i,iris:`#3d2bb0`,warm:`#17618a`,lit:`#a9a2ff`,ember:`#8fdcff`,cool:`#6d62ee`}}};for(let t of Object.values(a))t.lin=[`inner`,`collar`,`mid`,`outer`,`edge`].map(n=>e(t[n])),t.sky={night:e(t.css.night),cool:e(t.css.cool),warm:e(t.css.ember)};var o=Object.keys(a),s=`
#define TAU 6.28318530718
float h1(float x){ return fract(sin(x*127.1)*43758.5453); }
// integer hash: identical on every GPU, no seams between cells
float h2(vec2 p){ uvec2 q=uvec2(ivec2(floor(p+.5)))*uvec2(1597334673u,3812015801u); uint n=(q.x^q.y)*1597334673u; n^=n>>15; return float(n*2246822519u)*(1./4294967296.); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
`,c=`
vec3 agx(vec3 v){
  v=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104)*v;
  v=clamp((log2(max(v,1e-10))+12.47393)/16.5,0.,1.); vec3 a=v*v,b=a*a;
  v=15.5*b*a-40.14*b*v+31.96*b-6.868*a*v+.4298*a+.1191*v-.00232;
  v=pow(max(v,0.),vec3(1.42)); float l=dot(v,vec3(.2126,.7152,.0722)); v=l+1.46*(v-l);
  return clamp(mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116)*v,0.,1.); }
`,l=`#version 300 es
precision highp float; precision highp int;
${s}
uniform vec4 uProj; uniform float uD,uBack; uniform mat3 uRot,uView;
uniform float uRp, uTime, uAp; uniform vec4 uMask, uFocus;
uniform vec3 uC[5];
const vec3 PIV = vec3(0.,0.,-1.5);
const vec3 L1 = vec3(-.500,.700,.510);      // key: large warm-white softbox, high left
const vec3 L2 = vec3(.780,-.440,.445);      // rim: violet, low right
const vec3 KEY = vec3(1.,.955,.90);
uniform vec3 uRim,uDeep,uTint; uniform vec2 uBand; uniform float uChip;    // the look: second light, colour of depth, colour of light through tissue, width of the warm zone
#define RIM uRim
vec3 place(vec3 p){ return uRot*(p-PIV)+PIV; }
vec3 toCam(vec3 w){ return uView*(w-vec3(0.,0.,uD)); }
vec4 project(vec3 w){ vec3 v=toCam(w); float d=-v.z; const float n=.02,f=60.;
  return vec4(uProj.x*v.x+uProj.z*d, uProj.y*v.y+uProj.w*d, (f+n)/(f-n)*d-2.*f*n/(f-n), d); }
float dome(float r){ return .10*(1.-r*r); }
float coc(vec3 w){ float d=-toCam(w).z;
  return clamp(uAp*(dot(w.xy,uFocus.xy)-uFocus.z-w.z*uFocus.w)-smoothstep(.62,.10,d),-1.,1.); }
vec3 film(float k){ float h=h1(floor(k*7.)+3.); // the metals of a die shot
  if(uChip>.5) return h<.40?vec3(.66,.36,.08):h<.62?vec3(.40,.42,.40):h<.84?vec3(.05,.13,.34):vec3(.46,.12,.06);
  return h<.46?vec3(.24,.50,.62):h<.70?vec3(.09,.05,.26):h<.90?vec3(.44,.52,.60):vec3(.05,.17,.34); }
`,u=l+`
uniform highp sampler2D uA,uB,uDA,uDB; uniform sampler2D uX; uniform float uPx,uInner,uVessel; uniform vec2 uShear,uCam; uniform int uBase,uStep;
layout(location=0) in vec4 aMeta;
out vec3 vCol,vT,vW,vB; out float vS,vM,vLit,vFilm,vDeep,vLen,vSeed,vWide; flat out float vCls;
vec3 P(float t,float th,float z){ float r=uRp+(1.-uRp)*t; return vec3(r*cos(th),r*sin(th),z+dome(r)); }
vec3 dP(float t,float th,vec3 d){ float r=uRp+(1.-uRp)*t, dr=(1.-uRp)*d.x, c=cos(th), s=sin(th); return vec3(dr*c-r*s*d.y,dr*s+r*c*d.y,d.z-.2*r*dr); }

// The same strands from inside: nerve fibres on the retina, arching over the fovea and pouring
// down the well where the optic nerve leaves the eye.
vec3 Q(float f,float th0,float k){
  float a,z,rho; const float R=1.16;
  if(f<.38){ float D=2.45*pow(1.-f/.38,1.6)+.055; rho=.085+.012/D; z=-1.10-sqrt(R*R-rho*rho)-D; }
  else{ a=.264+2.66*pow((f-.38)/.62,1.15); rho=R*sin(a); z=-1.10-R*cos(a)-.012/max(rho-.085,.05); }
  float g=max(0.,(f-.30)/.70), th=mod(th0+3.14159,TAU)-3.14159;
  th-=.78*th*pow(g,1.35)*exp(-pow(abs(th)/1.45,4.));
  th+=.06*sin(g*9.+k*40.)*g+.16*g*g;
  rho*=1.-.05*k; return vec3(rho*cos(th),rho*sin(th),z+.05*k); }

void main(){
  int i=min((gl_VertexID>>1)*uStep,33), y=gl_InstanceID+uBase; float s=float(gl_VertexID&1)*2.-1.;
  vec4 mid=texelFetch(uA,ivec2(17,y),0);
  vCls=aMeta.x; vSeed=aMeta.y; vS=s; vLen=float(i)/33.; vDeep=0.;
  if(uInner>0.){
    if(uVessel>0.){ // arcades: six trunks leave the nerve and branch as they arch over the fovea
      int id=gl_InstanceID; float par=float(id/7), b=float(id-(id/7)*7), sg=mod(par,2.)<.5?1.:-1., j=h1(par*3.7+2.), jb=h1(float(id)*2.9+1.);
      float base=sg*(par<2.?.62+.10*j:par<4.?1.20+.20*j:2.35+.25*j), s0=b<.5?0.:.10+.10*b+.05*jb, sb=mod(b,2.)<.5?1.:-1.;
      float g=vLen, len=b<.5?1.:.45+.30*jb, uu=b<.5?g:s0+(1.-s0)*g*len, h=.004;
      #define VP(x) Q(.30+.62*(x),base+(b<.5?0.:sb*sg*(.55+.5*jb)*pow(max((x)-s0,0.),1.15))+.05*sin((x)*13.+jb*20.)*(x),.55)
      vec3 W=VP(uu), T=normalize(VP(uu+h)-VP(max(uu-h,0.))); W*=vec3(.965,.965,1.); W.z+=.035; W.xy+=uShear*(uD-W.z)+uCam;
      float d=-toCam(W).z, w=max((b<.5?.0165:.0085)*(1.-.72*(b<.5?g:mix(s0,1.,g)))*(.8+.4*j)*smoothstep(0.,.06,g),.8*max(d,.05)/uPx); vec3 V=normalize(vec3(0.,0.,uD)-W), sd=normalize(cross(T,V));
      gl_Position=project(W+sd*s*w); vCol=vec3(1.,j,jb); vT=T; vW=W; vB=sd; vM=-2.; vLit=b<.5?g:mix(s0,1.,g); vFilm=0.; return; }
    float k=aMeta.y,f=vLen,e=.5/33.; mid.y=(float(gl_InstanceID)*.61803399-floor(float(gl_InstanceID)*.61803399))*TAU+(aMeta.z-.5)*.02;
    vec3 W=Q(f,mid.y,k), T=normalize(Q(min(f+e,1.),mid.y,k)-Q(max(f-e,0.),mid.y,k));
    W.xy+=uShear*(uD-W.z)+uCam; float d=-toCam(W).z, w=max(.0008+.0050*pow(aMeta.z,9.),.95*max(d,.05)/uPx);
    vec3 V=normalize(vec3(0.,0.,uD)-W);
    gl_Position=project(W+normalize(cross(T,V))*s*w);
    float bundle=smoothstep(.22,.70,vn(vec2(mid.y*7.,3.)))*.85+.15;
    vCol=vec3(bundle,k,aMeta.z); vT=T; vW=W; vB=T; vM=-1.; vLit=f; vFilm=k*17.+aMeta.z; return;
  }
  // skip what cannot be on screen before paying for it
  vec4 pc=project(place(P(mid.x,mid.y,mid.z))); vec2 mg=.42*uProj.xy/max(pc.w,.05);
  if(pc.w<-.7||pc.w>.05&&(abs(pc.x)>pc.w*(1.+mg.x)||abs(pc.y)>pc.w*(1.+mg.y))){ gl_Position=vec4(2.,2.,2.,1.); return; }

  vec4 a=texelFetch(uA,ivec2(i,y),0), da=texelFetch(uDA,ivec2(i,y),0), x=texelFetch(uX,ivec2(i,y),0);
  float squeeze=1.+max(uRp-.36,0.)*1.6;
  a.y+=sin(a.x*7.-uTime*.9+aMeta.y*TAU)*.0022*smoothstep(-.05,.3,a.x); a.z*=squeeze; da.z*=squeeze;
  vec3 o=P(a.x,a.y,a.z), dT=dP(a.x,a.y,da.xyz);
  float dist=distance(o.xy,uMask.xy)+(aMeta.y-.5)*.10+(aMeta.z-.5)*.05;
  float m=(1.-smoothstep(uMask.z*.46,uMask.z*1.08,dist))*uMask.w, w=a.w;
  if(m>.001){
    vec4 b=texelFetch(uB,ivec2(i,y),0), db=texelFetch(uDB,ivec2(i,y),0);
    o=mix(o,P(b.x,b.y,b.z),m); dT=mix(dT,dP(b.x,b.y,db.xyz),m); w=mix(w,b.w,m);
  }
  vec3 W=place(o), T=normalize(uRot*dT+1e-7), V=normalize(vec3(0.,0.,uD)-W), side=normalize(cross(T,V));
  float d=max(project(W).w,.02), w2=w<=0.?0.:max(w,.52*d/uPx);
  vWide=clamp(w*uPx/d*.55-.35,0.,1.);                       // how many pixels wide: hair thinner than a pixel must not sparkle
  gl_Position=project(W+side*s*w2);
  vLit=mix(x.r,1.,m); vDeep=(1.-m)*x.g;

  float t=a.x, cls=aMeta.x, q=t+(x.b-.5)*2.;
  float qc=t+(x.b-.5)*.62; vec3 c=mix(uC[0],uC[1],smoothstep(uBand.x,uBand.y,qc)*smoothstep(0.,.16,t));
  c=mix(c,uC[2],smoothstep(.285,.375,qc)); c=mix(c,uC[3],smoothstep(.44,.84,q)); c=mix(c,uC[4],smoothstep(.82,1.02,t));
  c*=mix(.42,.30,uChip)+mix(1.1,1.35,uChip)*aMeta.z*aMeta.z; c=mix(c,c*.30+uC[0]*.09,x.a*.85);
  c*=smoothstep(.004,.050,t);   // tips go dark before they reach the collar
  if(cls<.5) c*=.55; else if(cls<1.5) c*=.92; else if(cls<2.5) c=c*1.30+uC[1]*.03;
  else if(cls<3.5) c*=.95; else if(cls<4.5) c=mix(c,uC[1],.60)*mix(1.10,1.85,uChip); else if(cls<5.5) c=vec3(.012,.005,.008)+uC[0]*.10;
  else if(cls>6.5) c=mix(c,vec3(dot(c,vec3(.33))),.25)*1.55+.004;
  vCol=c; vT=T; vW=W; vB=side; vM=m; vFilm=aMeta.w;
}`,d=l+`
in vec3 vCol,vT,vW,vB; in float vS,vM,vLit,vFilm,vDeep,vLen,vSeed,vWide; flat in float vCls;
uniform float uInner,uRush; out vec4 o;
void main(){
  if(vM<-1.5){
    float h=sqrt(max(0.,1.-vS*vS)); vec3 V=normalize(vec3(0.,0.,uD)-vW), N=normalize(normalize(vB)*vS+V*h), T=normalize(vT);
    float up=dot(N,normalize(vec3(-.5,.75,.35))), a=smoothstep(1.,.72,abs(vS))*min(uInner,1.)*smoothstep(1.,.55,vLit)*smoothstep(.04,.45,length(vec3(0.,0.,uD)-vW));
    vec3 H=normalize(normalize(vec3(-.5,.75,.35))+V); float th=dot(T,H), sp=pow(max(1.-th*th,0.),60.)*h;
    vec3 c=mix(uC[0]*.35+vec3(.045,.004,.010),uRim*.11,vCol.y)*(.25+1.5*max(up,0.))+uC[2]*pow(1.-h,2.5)*.32+vec3(1.,.70,.80)*sp*.16; c+=uC[1]*exp(-vLit*9.)*.30*max(dot(N,V),0.);
    o=vec4(c*a,a); return;
  }
  if(vM<-.5){
    float h=max(0.,1.-vS*vS), k=vCol.y, wide=pow(vCol.z,7.);  // MSAA can extrapolate past the edge
    float well=smoothstep(.40,.05,vLit), d=length(vec3(0.,0.,uD)-vW);
    float p=fract(vLit*(1.0+k*.8)+uTime*(.13+.17*k)+uRush+vFilm*3.7);      // a signal running to the brain
    float pulse=(pow(p,60.)*1.7*smoothstep(1.,.962,p)+.13*pow(p,8.))*h*step(.50,fract(vFilm*5.3));
    vec3 base=mix(uC[3],mix(uC[2],uRim*.95,.5),.25+.5*k)*mix(.55,1.3,vCol.x);
    vec3 hot=mix(uC[1]*1.25,vec3(1.,.93,.84),.35+.65*pow(p,40.));
    float g=max(uInner-1.,0.);
    vec3 c=base*(.016+.075*vCol.x*k*k+.12*wide)+mix(base,mix(vec3(.6),uRim,.6),.6)*well*(.10+.22*k)+hot*pulse*mix(1.,.9*min(g*2.,1.),well)+mix(vec3(1.),uRim,.35)*well*g*1.1;
    c*=mix(pow(clamp((vLit-.20)/.22,0.,1.),1.6),1.,min(g*1.3,1.));                  // the throat of the well is dark until the light comes
    c*=h*min(uInner,1.)*smoothstep(.02,.40,d)*smoothstep(1.,.84,vLit);
    o=vec4(c,0.); return;
  }
  vec3 V=normalize(vec3(0.,0.,uD)-vW), T=normalize(vT), B=normalize(vB);
  float h=sqrt(max(0.,1.-vS*vS));
  float grain=vn(vec2(vS*2.6+vSeed*57.,vLen*70.)), grain2=vn(vec2(vSeed*91.,vLen*34.));
  vec3 N=normalize(B*(vS+(grain-.5)*.55)+V*h);
  // two specular lobes, tilted against each other the way light leaves a fibre
  vec3 T1=normalize(T+N*(-.10+.16*(grain2-.5))), T2=normalize(T+N*.13), H1=normalize(L1+V), H2=normalize(L2+V);
  float a1=dot(T1,H1), a2=dot(T2,H1), a3=dot(T1,H2);
  float s1=pow(max(1.-a1*a1,0.),150.), s2=pow(max(1.-a2*a2,0.),14.), s3=pow(max(1.-a3*a3,0.),42.);
  float d1=clamp((dot(N,L1)+.40)/1.40,0.,1.), d2=clamp((dot(N,L2)+.25)/1.25,0.,1.);
  float r=length(vW.xy); vec2 rd=vW.xy/max(r,1e-3), lx=normalize(L1.xy);
  float side=dot(vW.xy,lx);
  float caustic=smoothstep(-.1,1.,dot(rd,-lx))*exp(-pow((r-.66)/.23,2.));   // the cornea focuses light on the far side
  float shade=.34+.66*smoothstep(-.95,.50,side);
  float rim=smoothstep(.25,-.85,side)*.9+.10;
  vec3 A=vCol, sat=A*A/(max(max(A.r,A.g),max(A.b,1e-3)));
  vec3 lit=A*KEY*d1*1.15*shade*vLit*vLit;
  lit+=mix(A,sat,.6)*caustic*(1.1+.7*d1)*mix(.5,1.,vLit);                    // light travelling through the tissue
  lit+=(A*.70+vec3(.006,.003,.016))*RIM*d2*rim*1.15;
  lit+=A*vec3(.022,.016,.036);
  lit+=(A*.9+.004)*s2*.24*shade*vLit;
  lit+=mix(KEY,A*2.4,.25)*s1*h*(.10+.55*dot(A,vec3(.4)))*(.25+1.5*grain2*grain2)*shade*vLit*1.5;
  lit+=RIM*s3*h*rim*(.05+.35*dot(A,vec3(.4)));
  lit*=mix(.22,1.,h);
  lit*=mix(vec3(1.),uDeep,vDeep);                              // deeper tissue swallows light, and goes violet
  if(vCls>4.5&&vCls<5.5){ vec3 M=normalize(B*vS+V*h+T*(vLen-.5)*1.4); float c1=clamp(dot(M,L1)*.6+.4,0.,1.); lit=A*c1*.55*shade+KEY*pow(max(dot(M,H1),0.),28.)*.028*shade+RIM*pow(1.-h,3.)*.030*rim; }

  if(uBack>0.){ // stained glass: only what the light outside pushes through each fibre
    float e=clamp(mix(.36,1.-h,clamp(vWide,0.,1.)),0.,1.), near=max(r-uRp,0.), sun=.52+.85*smoothstep(-.75,.85,dot(vW.xy,vec2(.62,.70))); vec3 tr=mix(A,sat,.20)*uTint;
    vec3 b=tr*(.12+2.5*pow(e,1.8))*(.45+.9*grain)*(.26+1.35*exp(-near*2.6))*1.9*sun+vec3(1.,.55,.62)*pow(e,5.)*.55*exp(-near*7.)+tr*.07;
    lit=mix(lit,b*mix(1.,.28,vDeep),uBack);
  }
  float dm=distance(vW.xy,uMask.xy); lit*=1.-.62*uMask.w*(1.-smoothstep(uMask.z*.9,uMask.z*2.1,dm));
  vec3 fc=film(vFilm); float edge=smoothstep(1.,.72,abs(vS));
  vec3 metal=fc*(.16+.34*edge)*(.7+.6*h1(floor(vFilm*91.)))*(.8+.5*pow(max(dot(normalize(uRot[2]),H1),0.),30.));
  metal+=(fc*.9+.05)*smoothstep(.36,.0,abs(vS+.45)); metal*=.55+.6*smoothstep(-.8,.6,side+.45*caustic);
  float run=fract(vLen*1.6-uTime*.55+h1(floor(vFilm*91.)+vSeed)*7.);         // current in the traces
  metal+=mix(vec3(.45,.75,1.),vec3(1.),pow(run,30.))*(pow(run,34.)*2.6+pow(run,9.)*.10)*edge*step(.72,h1(vSeed*33.));
  metal=mix(dot(metal,vec3(.4))*uC[2]*2.6,metal,smoothstep(.45,.96,vM));
  o=vec4(clamp(mix(lit,metal,smoothstep(0.,.8,vM)),0.,40.),coc(vW));
}`,f=l+`
uniform float uMode,uBall; uniform vec2 uShear,uCam; out vec2 vP; out vec3 vW,vN;
void main(){
  int ring=gl_InstanceID, k=gl_VertexID; float e=float(ring+(k&1))/14., th=float(k>>1)/180.*TAU;
  if(uMode>5.5){ float r=e*1.03, k=(.42-uD)/max(-uD,.04); vP=vec2(r*cos(th),r*sin(th)); vN=vec3(0.,0.,1.); vW=vec3(vP*uRp*k,.42); gl_Position=project(vW); return; }
  if(uMode>4.5){ float a=.085+e*2.98; vec3 W=vec3(1.20*sin(a)*cos(th),1.20*sin(a)*sin(th),-1.10-1.20*cos(a)); W.xy+=uShear*(uD-W.z)+uCam; vP=vec2(a,th); vN=vec3(0.); vW=W; gl_Position=project(W); return; }
  if(uMode>3.5){ float a=e*TAU, n=.5+(.24*sin(th*9.+1.)*sin(th*4.+2.)+.16*sin(th*21.+4.)+.10*sin(th*34.+.5))*(1.-.86*uBack), q=mix(.021,.026,uBack)*(.80+.42*n), rc=uRp+.006-.007*n;
    vec3 rad=vec3(cos(th),sin(th),0.), nn=normalize(-rad*cos(a)+vec3(0.,0.,sin(a)*.8)); vec3 p=rad*(rc-cos(a)*q)+vec3(0.,0.,.052+sin(a)*q*1.5); vP=vec2(n,a); vN=uRot*nn; vW=place(p); gl_Position=project(vW); return; }
  if(uMode>1.5){ float r=uMode>2.5?.965+e*e*4.:e*1.6; vP=vec2(r*cos(th),r*sin(th)); vN=vec3(0.,0.,1.); vW=vec3(vP,uMode>2.5?-.10-.35*e:.42); gl_Position=project(vW); return; }
  float r=uMode<.5?mix(uRp-.02,1.02,e):.86+pow(e,1.7)*1.10;
  float rb=sqrt(uBall*uBall-1.), ball=sqrt(max(uBall*uBall-r*r,.05))-rb;
  float z=uMode<.5?-.135-.02*e+dome(r):mix(.02,0.,smoothstep(.95,1.1,r))+ball*smoothstep(.93,1.06,r);
  vec3 p=vec3(r*cos(th),r*sin(th),z);
  vP=p.xy; vN=uRot*normalize(vec3(p.xy,ball+rb)); vW=place(p); gl_Position=project(vW);
}`,p=l+`
uniform float uMode,uScl,uInner; in vec2 vP; in vec3 vW,vN; out vec4 o;
void main(){
  float r=length(vP), th=atan(vP.y,vP.x);
  if(uMode>5.5){ // the last light round the hole, like the edge of an eclipse: strongest on one side, uneven everywhere
    float sun=.16+.84*pow(.5+.5*cos(th-.85),2.2), ray=.55+.9*vn(vec2(th*26.+3.,2.))*vn(vec2(th*71.,5.))*1.6;
    vec3 k=vec3(2.6,1.5,1.35)*pow(r,64.)*(.35+1.5*sun)+vec3(1.5,.55,.95)*pow(r,20.)*.34*sun*ray+uRim*pow(r,6.)*(.030+.085*sun*ray);
    o=vec4(k*uBack*smoothstep(1.03,.99,r),0.); return; }
  if(uMode>4.5){ float a=vP.x, t=vP.y; vec2 q=vec2(sin(a)*cos(t),sin(a)*sin(t))*3.+vec2(cos(a)*2.);
    float n=vn(q*2.3)*.5+vn(q*6.1+9.)*.3+vn(q*17.)*.2, gl=exp(-a*1.55), fov=exp(-pow(length(vec2(a-.72,t>3.14159?t-TAU:t)*vec2(1.,.62))/.26,2.));
    vec3 c=(mix(uC[3],uC[0],.18)*.095+uRim*.022)*(.35+1.1*n*n)*(.22+1.7*gl)+uC[2]*gl*gl*.05; c*=1.-.62*fov; c+=uC[1]*fov*fov*.012;
    o=vec4(c*min(uInner,1.)*smoothstep(3.05,2.2,a),0.); return; }
  if(uMode>3.5){ vec3 N=normalize(vN), V=normalize(vec3(0.,0.,uD)-vW), inw=-normalize(vec3(vW.xy,0.)); float d1=clamp(dot(N,L1)*.6+.4,0.,1.);
    float side=smoothstep(-.95,.5,dot(vW.xy,normalize(L1.xy))), tx=.55+.9*vn(vec2(th*210.,vP.y*3.))*vP.x;
    vec3 c=(uC[0]*.30+vec3(.006,.002,.005))*d1*side*tx+KEY*pow(max(dot(N,normalize(L1+V)),0.),34.)*.045*side+RIM*pow(max(dot(N,L2),0.),2.)*.030;
    float lx=max(dot(N,inw),0.); vec3 b=vec3(.016,.004,.018)*tx+vec3(.62,.12,.26)*pow(lx,1.5)*.55+vec3(1.5,.80,.62)*pow(lx,4.)*.75+vec3(2.2,2.05,2.2)*pow(lx,11.)*1.3; b*=.13+1.02*pow(.5+.5*cos(th-.85),1.6);   // the sun is on one side
    o=vec4(mix(c,b,uBack),coc(vW)); return; }
  if(uMode>2.5){ float n=vn(vec2(th*40.,r*5.))*.6+vn(vec2(th*95.,r*9.))*.4; o=vec4((uC[3]*.10*exp(-(r-.96)*7.)*n+uC[4]*.10)*uBack,0.); return; }
  if(uMode>1.5){ float k=(.42-uD)/max(-uD,.04), rim=uRp*k; float sun=.25+.85*pow(.5+.5*cos(th-.85),1.6), silk=vn(vec2(th*150.,r*5.))*.65+vn(vec2(th*330.,r*9.))*.35; if(r<rim*1.015) discard; vec3 mem=mix(uRim*.72,vec3(2.3,1.05,.95),smoothstep(rim*2.0,rim*1.05,r))*(.12+1.25*silk*silk);
    o=vec4(mix(mem,uRim*dot(mem,vec3(.33)),.55)*sun*.50*smoothstep(1.45,.7,r)*uBack,0.); return; }
  if(uMode<.5){
    float t=(r-uRp)/(1.-uRp);
    float n=vn(vec2(th*70.,t*3.))*.6+vn(vec2(th*160.,t*5.))*.4;
    vec3 c=mix(uC[0]*.05,uC[4]*.35+uC[3]*.022,smoothstep(.1,.6,t))*(.2+1.1*n*n);
    float d=distance(vP,uMask.xy), m=(1.-smoothstep(uMask.z*.78,uMask.z*.96,d))*uMask.w;
    if(m>0.){
      vec2 g=vec2(th/TAU*60.,t*9.); vec2 id=floor(g), f=fract(g);
      float k=h2(id); vec2 q=floor(f*vec2(k>.5?22.:9.,k>.5?6.:16.));
      float cell=h2(q+id*13.), gap=step(.05,f.x)*step(f.x,.95)*step(.06,f.y)*step(f.y,.94);
      c=mix(c,film(k*3.)*(.03+.16*cell*cell)*gap+.002,m);
    }
    o=vec4(c,coc(vW)); return;
  }
  vec3 N=normalize(vN), V=normalize(vec3(0.,0.,uD)-vW);
  float wob=(vn(vec2(th*34.,2.))-.5)*.022;
  float a=smoothstep(.90,.99,r);
  // sclera: scattered light, so the terminator is soft and turns warm before it turns violet
  float nl=dot(N,L1), wrap=clamp((nl+.55)/1.55,0.,1.);
  vec3 scl=mix(vec3(.20,.07,.10),vec3(.66,.63,.66),smoothstep(.10,.75,wrap))*wrap*1.05;
  scl+=RIM*clamp((dot(N,L2)+.2)/1.2,0.,1.)*.16;
  // vessels, branching in from the corners
  vec2 w=vP*vec2(1.,1.25)+vec2(vn(vP*3.1+5.),vn(vP*3.1+19.))*.42+vec2(vn(vP*9.),vn(vP*9.+7.))*.10;
  float v1=abs(vn(vec2(w.x*2.2,w.y*8.))-.5), v2=abs(vn(vec2(w.x*5.+3.,w.y*17.))-.5), v3=abs(vn(vec2(w.x*3.,w.y*30.)+11.)-.5);
  float reach=smoothstep(1.10,1.75,abs(vP.x));
  float vein=smoothstep(.030,.0,v1)*.75*reach+smoothstep(.040,.0,v2)*.45*smoothstep(1.05,1.5,abs(vP.x))+smoothstep(.05,.0,v3)*.20*reach;
  scl*=mix(vec3(1.),vec3(.74,.20,.22),clamp(vein,0.,1.)*.75);
  scl*=mix(vec3(1.),vec3(.78,.46,.48),smoothstep(1.35,1.90,abs(vP.x))*.7);
  float wet=vn(vP*26.)*.5+vn(vP*60.)*.5; vec3 H=normalize(L1+V), Nw=normalize(N+(wet-.5)*.05);
  scl+=KEY*pow(max(dot(Nw,H),0.),260.)*1.4+RIM*pow(max(dot(Nw,normalize(L2+V)),0.),90.)*.35;
  scl*=uScl;
  vec3 c=mix(uC[4]*.22,scl,smoothstep(.965+wob,1.13+wob,r));
  o=vec4(c,a);
}`,m=`#version 300 es
out vec2 uv; void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); uv=p*.5+.5; gl_Position=vec4(p,0.,1.); }`,h=`#version 300 es
void main(){ gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,.99999,1.); }`,g=`#version 300 es
precision highp float; out vec4 o; uniform sampler2D uT; void main(){ o=vec4(texelFetch(uT,ivec2(gl_FragCoord.xy),0).rgb,0.); }`,_=`#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D uT; uniform vec2 uTexel; uniform float uRS;
vec4 ok(vec4 v){ return any(isnan(v))||any(isinf(v))?vec4(0.):v; }
void main(){ vec2 u=uv*uRS, m=vec2(uRS)-uTexel*.75; vec4 a=ok(texture(uT,min(u+uTexel*vec2(-.5,-.5),m))),b=ok(texture(uT,min(u+uTexel*vec2(.5,-.5),m))),
  c=ok(texture(uT,min(u+uTexel*vec2(-.5,.5),m))),d=ok(texture(uT,min(u+uTexel*vec2(.5,.5),m)));
  vec4 wa=vec4(1./(1.+dot(a.rgb,vec3(.4))),1./(1.+dot(b.rgb,vec3(.4))),1./(1.+dot(c.rgb,vec3(.4))),1./(1.+dot(d.rgb,vec3(.4))));
  vec3 s=(a.rgb*wa.x+b.rgb*wa.y+c.rgb*wa.z+d.rgb*wa.w)/dot(wa,vec4(1.));
  float k=a.a; if(abs(b.a)>abs(k))k=b.a; if(abs(c.a)>abs(k))k=c.a; if(abs(d.a)>abs(k))k=d.a; o=vec4(s,k); }`,ee=`#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D uT; uniform vec2 uTexel,uCtr; uniform float uMax,uZoom,uPan;
void main(){ vec4 c0=texture(uT,uv); float R=abs(c0.a)*uMax; vec2 rad=(uv-uCtr)*uZoom+vec2(uPan,0.);
  float ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))), ph=ig*6.2831853;
  if(R<.6&&dot(rad,rad)<1e-7){ o=c0; return; }
  vec3 acc=vec3(0.); float ws=0.;
  for(int i=0;i<30;i++){ float k=(float(i)+.5)/30., a=float(i)*2.3999632+ph, q=sqrt(k)*R;
    vec4 s=texture(uT,uv+vec2(cos(a),sin(a))*q*uTexel-rad*(fract(float(i)*.618034+ig)));
    float w=clamp(abs(s.a)*uMax-q+1.,.02,1.)*(1.+dot(s.rgb,vec3(.55))); acc+=s.rgb*w; ws+=w; }
  o=vec4(acc/ws,c0.a); }`,te=`#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D uT; uniform vec2 uTexel;
void main(){ vec3 s=texture(uT,uv).rgb*4.; for(int i=0;i<4;i++) s+=texture(uT,uv+uTexel*vec2(i&1,i>>1)*2.-uTexel).rgb; o=vec4(min(s/8.,vec3(40.)),1.); }`,v=`#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D uT; uniform vec2 uTexel; uniform float uK;
void main(){ vec3 s=vec3(0.); s+=texture(uT,uv+uTexel*vec2(-1,0)).rgb+texture(uT,uv+uTexel*vec2(1,0)).rgb+texture(uT,uv+uTexel*vec2(0,1)).rgb+texture(uT,uv+uTexel*vec2(0,-1)).rgb;
  s+=2.*(texture(uT,uv+uTexel*vec2(-.5,.5)).rgb+texture(uT,uv+uTexel*vec2(.5,.5)).rgb+texture(uT,uv+uTexel*vec2(-.5,-.5)).rgb+texture(uT,uv+uTexel*vec2(.5,-.5)).rgb); o=vec4(s/12.*uK,1.); }`,y=`
uniform vec4 uLid; uniform float uOpen;
float shut(float x){ return -.30*max(0.,1.-x*x); }
float lidTop(float x){ float k=max(0.,1.-x*x); return mix(shut(x),1.12*pow(k,.74)*(1.-.12*x),uOpen)+.07*x; }
float lidBot(float x){ float k=max(0.,1.-x*x); return mix(shut(x),-.90*pow(k,1.02)*(1.+.16*x),uOpen)+.07*x; }
`,b=`#version 300 es
precision highp float;
${s}
in vec2 uv; out vec4 o;
uniform sampler2D uT,uLens,uBloom; uniform vec2 uRes,uCtr,uFar,uTexel,uLook; uniform vec3 uWell,uRim; uniform float uUnit,uRS,uTime,uCornea,uVig,uGain,uZoom,uPan,uSkin;
${y}
${c}

// very low-key skin: only what a rim light would find
vec3 skin(vec2 q,float T,float B){
  float x=q.x; vec2 m=vec2(q.x*uLid.z/uLid.w,q.y);
  float corner=1.-smoothstep(.93,1.16,abs(x));          // folds die out past the corners
  float up=q.y-T, dn=B-q.y, por=vn(m*58.)*.42+vn(m*97.+31.)*.26+vn(m*170.)*.14+vn(vec2(m.x*9.+m.y*4.,(q.y-T)*40.))*.18;
  float cr=.27+.15*max(0.,1.-x*x), ny,occ=1.;
  if(up>0.){ ny=up<cr?mix(-.50,.70,smoothstep(0.,cr*.9,up)):mix(-.30,.25,smoothstep(cr,cr+.8,up));
    occ=1.-.80*corner*exp(-pow((up-cr)/.050,2.)); occ*=mix(1.,.22+.78*smoothstep(-.01,.13,up),corner); }
  else{ ny=mix(.62,-.30,smoothstep(0.,.50,dn)); occ=mix(1.,.42+.58*smoothstep(0.,.08,dn),corner); occ*=1.-.22*corner*exp(-pow((dn-.52-.06*x)/.09,2.)); }
  ny*=mix(.35,1.,corner);
  float key=smoothstep(-.05,1.05,.30+ny*.66-.34*x)*(.55+.90*por), rim=smoothstep(-.10,1.15,.20-ny*.56+.62*x)*(.55+.90*por);
  vec2 w=vec2(m.x<0.?m.x/1.75:m.x/2.35,(m.y+.02)/1.22); float fall=exp(-pow(dot(w,w),1.35)*1.15);
  vec3 c=vec3(.120,.044,.038)*key*.80+uRim*.195*rim;
  c+=vec3(.45,.32,.55)*pow(por,11.)*.16*(key+rim);
  float edge=step(abs(x),.975);
  c=mix(c,vec3(.26,.075,.090)*(.30+.9*key),smoothstep(.075,.040,dn)*step(0.,dn)*edge*.9);  // wet edge of the lower lid
  c=mix(c,vec3(.10,.035,.045)*(.4+key),smoothstep(.030,.012,up)*step(0.,up)*edge);         // and of the upper one
  c+=vec3(1.,.93,.96)*exp(-pow((dn-.006)/.009,2.))*pow(vn(vec2(x*9.+3.,1.)),2.)*.75*smoothstep(.95,.80,abs(x));
  return c*occ*fall*uSkin+vec3(.0012,.0009,.0022);
}
void main(){
  vec2 fc=uv*uRes, p=(fc-uCtr)/uUnit; float r=length(p), al=1.; vec2 e=uv-.5;
  if(uSkin>0.){ vec2 q=(fc-uLid.xy)/uLid.zw, m=vec2(q.x*uLid.z/uLid.w,q.y), w=vec2(m.x<0.?m.x/1.75:m.x/2.35,(m.y+.02)/1.22); al=smoothstep(.015,.42,exp(-pow(dot(w,w),1.35)*1.15)); if(al<.003) discard; }   // past the skin there is only sky
  vec2 ca=e*dot(e,e)*.0042, lim=vec2(uRS)-uTexel; // the lens fringes colour toward the corners
  vec4 s0=texture(uT,min(uv*uRS,lim));
  vec3 c=vec3(texture(uT,min((uv+ca)*uRS,lim)).r,s0.g,texture(uT,min((uv-ca)*uRS,lim)).b);
  vec2 t2=uTexel*1.6; // small tent, removes the dither of the half-size lens pass
  vec3 lens=(texture(uLens,uv+t2*vec2(1,.4)).rgb+texture(uLens,uv+t2*vec2(-.4,1)).rgb+texture(uLens,uv+t2*vec2(-1,-.4)).rgb+texture(uLens,uv+t2*vec2(.4,-1)).rgb)*.25;
  float soft=smoothstep(.05,.24,max(abs(s0.a),abs(texture(uLens,uv).a)*.8));
  soft=max(soft,smoothstep(.0,.02,uZoom*length(uv-uFar/uRes)+abs(uPan)));
  c=mix(c,lens,soft);
  vec3 bl=texture(uBloom,uv).rgb; c=mix(c,bl,.085)+bl*(vec3(.008)+uRim*.044);

  if(uCornea>0.&&r<1.16){
    // the wet dome in front: one long curved softbox, one violet strip, a trace of room at the edge
    vec2 q=p+uLook*vec2(.62,.62); float n=vn(q*11.+uTime*.05)-.5, n2=vn(q*31.)-.5;
    float rr=length(q)+n*.007+n2*.002, an=atan(q.y,q.x);
    float relief=clamp(dot(s0.rgb,vec3(.5)),0.,1.2), d1=(an-.86)/.30;
    float inr=.446+.012*d1*d1, out1=.503-.014*d1*d1, a1=smoothstep(inr-.004,inr+.012,rr)*smoothstep(out1+.004,out1-.003,rr)*smoothstep(1.,.80,abs(d1));
    float g1=(.05+.95*pow(smoothstep(inr,out1,rr),3.2))*mix(.20,1.,smoothstep(1.0,-.4,d1))*smoothstep(-1.,-.55,d1)*(.66+.55*relief);
    float tw=length(q+vec2(.05,.03)), a3=smoothstep(.016,.0,abs(tw-.395))*smoothstep(.22,.05,abs(an-.80)); c+=mix(vec3(.8),uRim,.55)*a3*.10*uCornea;
    float d2=abs(an+2.42), a2=smoothstep(.02,-.01,abs(rr-.80)-.016)*smoothstep(.62,.20,d2);
    c+=(vec3(.93,.95,1.)*a1*g1*1.45+uRim*a2*.16)*uCornea;
    c+=uRim*.33*pow(smoothstep(.40,1.08,r),3.)*.10*uCornea*smoothstep(1.14,.98,r);
  }
  if(uWell.z>0.){ float d=length(fc-uFar)/uWell.x; c*=1.-.92*exp(-pow(d*.92,4.))*uWell.z; c+=uRim*.88*exp(-pow(max(d-1.,0.),.8)*.75)*smoothstep(.45,1.15,d)*uWell.y*.30*uWell.z; }
  c*=mix(1.,smoothstep(1.28,.22,length(e*vec2(1.05,1.15))),uVig);
  c*=mix(1.,.14+.86*smoothstep(1.03,.72,uv.y-.05*cos((uv.x-.4)*3.)),uVig*1.5);

  if(uOpen<1.||uSkin>0.){
    vec2 q=(fc-uLid.xy)/uLid.zw; float T=lidTop(q.x),B=lidBot(q.x), sf=mix(.05+.05*uOpen,.010,uSkin);
    float in1=smoothstep(sf,-sf,q.y-T)*smoothstep(-sf,sf,q.y-B)*smoothstep(1.,.955,abs(q.x));
    float streak=vn(vec2(q.x*30.+q.y*6.*q.x,.5))*.5+vn(vec2(q.x*62.+q.y*9.*q.x,3.))*.5; // lashes shade the ball
    float gap=T-q.y; c*=mix(1.,mix(.10,.035,uSkin)+mix(.90,.965,uSkin)*smoothstep(-.02,mix(.46,.66,uSkin),gap+(streak-.5)*.035*uSkin),mix(.5,1.,uSkin));
    c*=mix(1.,.35+.65*smoothstep(.0,.16,q.y-B),uSkin); c*=mix(vec3(1.),mix(vec3(.30,.24,.42),vec3(1.12),smoothstep(.95,-.35,p.y*.8+p.x*.25)),uSkin*smoothstep(1.02,.90,r));
    c*=mix(1.,smoothstep(1.04,.50,abs(q.x))*.86+.14,uSkin); c*=mix(1.,.62+.10*smoothstep(.9,1.1,r),uSkin);
    // the tear line: a thin bright bead lying on the lower lid
    float tear=q.y-B, bead=vn(vec2(q.x*7.+2.,1.))*.7+vn(vec2(q.x*23.,5.))*.3;
    c+=vec3(1.,.95,.98)*(exp(-pow((tear-.030)/.0085,2.))*smoothstep(.42,.72,bead)*.95+exp(-pow((tear-.026)/.020,2.))*.07)*smoothstep(.97,.80,abs(q.x))*uSkin;
    // the pink corner by the nose
    float car=smoothstep(.115,.0,length((q-vec2(-.972,-.075))*vec2(1.,.80)));
    c=mix(c,vec3(.105,.026,.036)*(.45+.75*vn(q*26.))+vec3(.9,.8,.85)*smoothstep(.70,.95,vn(q*vec2(17.,30.)+4.))*.12,car*.8*uSkin);
    c=mix(uSkin>0.?skin(q,T,B):vec3(.0012,.0009,.0022),c,in1);
  }
  vec3 s=agx(c*uGain);
  float gr=h2(floor(fc)+floor(uTime*24.)*vec2(37.,113.))-.5; s+=gr*mix(.030,.012,smoothstep(0.,.5,dot(s,vec3(.33))));
  o=vec4(max(s,0.)*al,al);
}`,x=`#version 300 es
precision highp float; ${s} ${y}
uniform vec2 uRes; out float vS,vF,vR,vU,vPx;
void main(){
  int i=gl_VertexID>>1; float s=float(gl_VertexID&1)*2.-1., f=float(i)/21., id=float(gl_InstanceID);
  bool up=id<230.; float j=up?id:id-230., n=up?230.:100., r1=h1(id+1.3), r2=h1(id*1.7+9.1), r3=h1(id*2.3+4.7), r4=h1(id*3.1+2.2);
  float x=mix(up?-.84:-.66,.965,(j+.5+(r1-.5)*1.3)/n);
  float tn=up?27.:17., tuft=(floor(x*tn+r3*.5)+.5)/tn;             // tips lean together in small tufts
  float ang=x*(up?1.02:.85)+(tuft-x)*(up?7.:3.)+(r3-.5)*(up?.16:.34);
  vec2 p0=vec2(x,up?lidTop(x)+.004+.016*r4:lidBot(x)-.056-.020*r4)*uLid.zw;
  float len=(up?mix(.15,.40,smoothstep(-.90,.50,x))*mix(1.,.70,smoothstep(.72,1.,x)):.135*mix(.45,1.,smoothstep(-.6,.5,x)))*(.58+.62*r2*r2+.12*r4)*uLid.z;
  float lift=up?mix(-.70,.86,uOpen):-.66;
  vec2 p1=p0+len*vec2(sin(ang)*(up?.62:.18),up?-.12*uOpen+.18*min(lift,0.):-.52), p2=p0+len*vec2(sin(ang)*(up?1.02:1.25),lift*cos(ang*.75));
  vec2 q=mix(mix(p0,p1,f),mix(p1,p2,f),f), t=normalize(mix(p1-p0,p2-p1,f)+1e-4);
  float w=uLid.z*(up?.0080:.0032)*pow(1.-f,.95)*(.62+.6*r1), wp=max(w,.70);
  vPx=min(w/.70,1.); vS=s; vF=f; vR=r2; vU=x;
  vec2 pos=uLid.xy+q+vec2(-t.y,t.x)*s*(wp+.8);
  gl_Position=vec4(pos/uRes*2.-1.,0.,1.);
}`,ne=`#version 300 es
precision highp float; in float vS,vF,vR,vU,vPx; out vec4 o; uniform float uFade; uniform vec3 uRim;
void main(){
  float a=smoothstep(1.,.30,abs(vS))*vPx*smoothstep(0.,.10,vF)*uFade*.96;
  float key=exp(-pow((vF-.46-.16*vR)/.15,2.))*smoothstep(.6,-.5,vS)*smoothstep(.9,-.6,vU);
  float rim=smoothstep(-.1,.9,vS)*smoothstep(.12,.7,vF)*smoothstep(-.35,.8,vU);
  vec3 c=vec3(.016,.008,.018)+vec3(.60,.46,.44)*key*.40+mix(uRim,vec3(.5),.12)*rim*.55;
  o=vec4(c*a,a);
}`,S=`#version 300 es
precision highp float; precision highp int; ${s}
uniform vec2 uRes,uVP; uniform float uMist,uSoft; uniform vec4 uText[20]; uniform int uTexts; uniform vec3 uCam,uVel; uniform float uFoc,uAmt,uDirect,uTime,uMin,uGain,uScale;
`,re=S+`
out vec2 vUV; out float vLen,vR; out vec3 vC;
void main(){
  float id=float(gl_InstanceID), L=${42 .toFixed(1)}; vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;
  vec3 h=vec3(h2(vec2(id,11.)),h2(vec2(id,23.)),h2(vec2(id,37.))); float k=h2(vec2(id,41.)), c=h2(vec2(id,53.));
  float z=mod(h.z*L-uCam.z,L)+.001; vec2 p=(h.xy*2.-1.)*vec2(37.,24.)-uCam.xy;
  vec2 a=p/z*uFoc, b=(p+uVel.xy)/(z+max(uVel.z,0.))*uFoc;                      // where it is, and where it was when the shutter opened
  float big=pow(k,11.), r=mix(.0150,.046,big)*uFoc/z, amp=mix(.55,3.6,big)*(.40+1.2*c*c);
  if(r<uMin){ amp*=r*r/(uMin*uMin); r=uMin; }                                   // thinner than a pixel: dimmer, never flickering
  amp*=min(1.,3.2/r)*smoothstep(.5,3.4,z)*smoothstep(L,L*.70,z)*(1.+.28*sin(uTime*(.6+1.7*c)+id));
  for(int i=0;i<uTexts;i++){ vec2 e=abs(uVP+a-uText[i].xy)-uText[i].zw; amp*=smoothstep(-.35*uSoft,uSoft,max(e.x,e.y)); }   // no stars behind small print: they would read as commas
  if(amp<.004){ gl_Position=vec4(2.,2.,2.,1.); return; }
  vec2 d=a-b; float len=length(d); vec2 t=len>.01?d/len:vec2(1.,0.), n=vec2(-t.y,t.x); float R=r*3.4;
  vec2 pos=uVP+mix(b,a,q.x*.5+.5)+(t*q.x+n*q.y)*R;
  vUV=vec2(q.x*(len*.5+R),q.y*R); vLen=len*.5; vR=r;
  vC=(c<.05?vec3(1.,.50,.20):c<.42?vec3(.66,.48,1.):c<.72?vec3(.46,.42,1.):vec3(.93,.90,1.))*amp*uAmt/(1.+.55*vLen/r);
  gl_Position=vec4(pos/uRes*2.-1.,.99999,1.);
}`,ie=S+c+`
in vec2 vUV; in float vLen,vR; in vec3 vC; out vec4 o;
void main(){
  float d=length(vec2(max(abs(vUV.x)-vLen,0.),vUV.y))/vR; if(d>3.4) discard;
  float along=vLen>.01?clamp(vUV.x/vLen*.5+.5,0.,1.):1.; vec3 c=vC*(exp(-d*d*1.5)+.085*exp(-d*1.5)*smoothstep(3.4,2.,d))*mix(1.,mix(.12,1.,along),smoothstep(.4,3.,vLen/vR));
  o=vec4(uDirect>.5?agx(c*uGain):c,0.);
}`,C=`#version 300 es
void main(){ gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,.99999,1.); }`,ae=`#version 300 es
precision highp float; precision highp int; ${s} out vec4 o;
float pn(vec2 p,float n){ vec2 i=floor(p),f=p-i; f=f*f*f*(f*(f*6.-15.)+10.); vec2 a=mod(i,n),b=mod(i+1.,n);
  return mix(mix(h2(a),h2(vec2(b.x,a.y)),f.x),mix(h2(vec2(a.x,b.y)),h2(b),f.x),f.y); }
float fb(vec2 p,float n,int oct){ float s=0.,w=.5,t=0.; for(int i=0;i<oct;i++){ s+=w*pn(p+float(i)*vec2(3.,7.),n); t+=w; p*=2.; n*=2.; w*=.54; } return s/t; }
void main(){ vec2 p=gl_FragCoord.xy/1024.*4.; vec2 w=vec2(fb(p,4.,4),fb(p+vec2(2.,1.),4.,4))-.5, v=vec2(fb(p+w*2.4+1.,4.,5),fb(p+w*2.4+vec2(3.,2.),4.,5))-.5;
  float a=fb(p+v*2.6,4.,7), rid=1.-abs(2.*fb(p*2.+v*3.4,8.,6)-1.), low=fb(p*.5+w*.8+vec2(1.,0.),2.,3);
  o=vec4(smoothstep(.34,.80,a),smoothstep(.55,1.,rid),smoothstep(.36,.68,low),1.); }`,oe=S+c+`
uniform sampler2D uNeb; uniform vec3 uNight,uCool,uWarm; uniform vec2 uHome; out vec4 o;
vec3 mist(vec3 n){ float m=n.r*(.20+.95*n.b); return uCool*(.010*m+.050*m*m*m)+vec3(.26,.05,.42)*m*m*n.g*.050+uWarm*pow(m*n.g,3.)*.060; }
void main(){
  vec2 p=(gl_FragCoord.xy*uScale-uVP)/uRes.y; vec3 acc=vec3(0.);   // here uScale is full pixels per small pixel
  for(int i=0;i<3;i++){ float f=float(i)/3., ph=fract(uCam.z*.043+f), sc=exp2(.9-ph*2.1), w=pow(sin(ph*3.14159),1.4);   // each layer comes closer, fades, and starts again far away
    float turn=floor(uCam.z*.043+f); vec3 n=texture(uNeb,p*sc*.27+vec2(f*1.7+.13+turn*.37,f*2.3+.31+turn*.61)+uCam.xy*.006*(.4+ph)).rgb; acc+=w*mist(n); }
  if(uHome.x>.001) acc=mix(acc,acc*.35+mist(texture(uNeb,p*mix(.37,.25,uHome.y)+vec2(.13,.31)+uCam.xy*.005).rgb)*1.25,uHome.x);   // the cloud that waits outside the pupil
  vec3 c=acc*uAmt*uMist; if(uDirect<.5){ o=vec4(c+uNight*.62*uAmt,0.); return; }
  o=vec4(agx((c+uNight*.62)*uGain),1.);
}`,se=S+`uniform sampler2D uNeb; out vec4 o;
void main(){ vec3 c=texture(uNeb,gl_FragCoord.xy/(uRes*uScale)).rgb; if(uDirect>.5) c+=(h2(floor(gl_FragCoord.xy)+floor(uTime*24.)*vec2(37.,113.))-.5)*.0125; o=vec4(c,uDirect); }`;function ce(e,t,n){let r=t(re,ie),i=t(C,oe),a=t(C,se),o=t(C,ae),s=e.createVertexArray(),c=e.createTexture(),l=e.createFramebuffer();e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,c),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,1024,1024,0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindFramebuffer(e.FRAMEBUFFER,l),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,c,0),e.viewport(0,0,1024,1024),e.disable(e.DEPTH_TEST),e.disable(e.BLEND),e.useProgram(o.p),e.bindVertexArray(s),e.drawArrays(e.TRIANGLES,0,3),e.bindTexture(e.TEXTURE_2D,c),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.REPEAT);let u=e.createTexture(),d=e.createFramebuffer(),f=0,p=0,m=(t,n)=>{if(t!==f||n!==p){f=t,p=n,e.activeTexture(e.TEXTURE9),e.bindTexture(e.TEXTURE_2D,u),e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,t,n,0,e.RGBA,e.HALF_FLOAT,null);for(let[t,n]of[[e.TEXTURE_MIN_FILTER,e.LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,t,n);e.bindFramebuffer(e.FRAMEBUFFER,d),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,u,0)}};return t=>{let o=n=>{e.useProgram(n.p),e.uniform2f(n.u.uRes,t.W,t.H),e.uniform2f(n.u.uVP,t.vx,t.H-t.vy),e.uniform3fv(n.u.uCam,t.cam),e.uniform3fv(n.u.uVel,t.vel),e.uniform1f(n.u.uFoc,t.H*.95),e.uniform1f(n.u.uAmt,t.amt),e.uniform1f(n.u.uDirect,+!!t.direct),e.uniform1f(n.u.uTime,t.time%3600),e.uniform1f(n.u.uMin,.72/t.scale),e.uniform1f(n.u.uGain,1.55),e.uniform1f(n.u.uScale,t.scale),e.uniform1f(n.u.uMist,t.mist??1);let r=t.texts||[],i=Math.min(20,r.length);e.uniform1i(n.u.uTexts,i),e.uniform1f(n.u.uSoft,t.H*.042),i&&e.uniform4fv(n.u.uText,r.slice(0,i).flatMap(e=>[e[0],t.H-e[1],e[2],e[3]]))};e.bindVertexArray(s),e.depthMask(!1),m(Math.ceil(t.W/4),Math.ceil(t.H/4));let l=e.isEnabled(e.DEPTH_TEST);e.bindFramebuffer(e.FRAMEBUFFER,d),e.viewport(0,0,f,p),e.disable(e.BLEND),e.disable(e.DEPTH_TEST),o(i),e.uniform1f(i.u.uScale,4);let h=n();e.activeTexture(e.TEXTURE9),e.bindTexture(e.TEXTURE_2D,c),e.uniform1i(i.u.uNeb,9),e.uniform3fv(i.u.uNight,h.night),e.uniform3fv(i.u.uCool,h.cool),e.uniform3fv(i.u.uWarm,h.warm),e.uniform2fv(i.u.uHome,t.home||[0,0]),e.drawArrays(e.TRIANGLES,0,3),e.bindFramebuffer(e.FRAMEBUFFER,t.to),e.viewport(0,0,Math.round(t.W*t.scale),Math.round(t.H*t.scale)),l&&e.enable(e.DEPTH_TEST),t.direct||(e.enable(e.BLEND),e.blendFuncSeparate(e.ONE,e.ONE,e.ZERO,e.ONE)),o(a),e.bindTexture(e.TEXTURE_2D,u),e.uniform1i(a.u.uNeb,9),e.drawArrays(e.TRIANGLES,0,3),e.enable(e.BLEND),e.blendFuncSeparate(e.ONE,e.ONE,e.ZERO,e.ONE),o(r),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,t.count),e.disable(e.BLEND),e.depthMask(!0)}}var le=1500,ue=330;function de(e){let t=e.getContext(`webgl2`,{antialias:!1,alpha:!1,powerPreference:`high-performance`});if(!t||!t.getExtension(`EXT_color_buffer_float`))return null;t.getExtension(`OES_texture_float_linear`);let n=(e,n)=>{let r=t.createProgram();for(let[i,a]of[[t.VERTEX_SHADER,e],[t.FRAGMENT_SHADER,n]]){let e=t.createShader(i);if(t.shaderSource(e,a),t.compileShader(e),!t.getShaderParameter(e,t.COMPILE_STATUS))throw Error(t.getShaderInfoLog(e));t.attachShader(r,e)}if(t.linkProgram(r),!t.getProgramParameter(r,t.LINK_STATUS))throw Error(t.getProgramInfoLog(r));let i={};for(let e=0;e<t.getProgramParameter(r,t.ACTIVE_UNIFORMS);e++){let n=t.getActiveUniform(r,e).name.replace(`[0]`,``);i[n]=t.getUniformLocation(r,n)}return{p:r,u:i}},r=n(u,d),i=n(f,p),o=n(x,ne),[s,c,l,y,S]=[_,ee,te,v,b].map(e=>n(m,e)),re=n(h,g),ie=(e,n,r=t.CLAMP_TO_EDGE)=>{let i=t.createTexture();return t.bindTexture(t.TEXTURE_2D,i),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,e),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,n),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,r),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),i},C=(e,n)=>{t.activeTexture(t.TEXTURE0+e),t.bindTexture(t.TEXTURE_2D,n)},ae=ie(t.NEAREST,t.NEAREST),oe=ie(t.NEAREST,t.NEAREST),se=ie(t.NEAREST,t.NEAREST),de=ie(t.NEAREST,t.NEAREST),w=ie(t.NEAREST,t.NEAREST),T=()=>({t:ie(t.LINEAR,t.LINEAR),f:t.createFramebuffer(),w:0,h:0}),E=T(),et=T(),D=T(),O=T(),tt=Array.from({length:5},T),k=(e,n,r,i)=>{e.w=Math.max(1,n),e.h=Math.max(1,r),C(3,e.t),i?t.texImage2D(t.TEXTURE_2D,0,t.R11F_G11F_B10F,e.w,e.h,0,t.RGB,t.HALF_FLOAT,null):t.texImage2D(t.TEXTURE_2D,0,t.RGBA16F,e.w,e.h,0,t.RGBA,t.HALF_FLOAT,null),t.bindFramebuffer(t.FRAMEBUFFER,e.f),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,e.t,0)},nt=t.createVertexArray(),A=t.createVertexArray(),rt=t.createBuffer();t.bindVertexArray(nt),t.bindBuffer(t.ARRAY_BUFFER,rt),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,4,t.FLOAT,!1,0,0),t.vertexAttribDivisor(0,1);let j=null,it=new Float32Array(15),M=null,at=null,ot=e=>{M=a[e].light,at=a[e].sky,a[e].lin.forEach((e,t)=>it.set(e,t*3))},st=e=>{j={N:e.N,strands:e.strands,groups:e.groups},t.pixelStorei(t.UNPACK_ALIGNMENT,1),C(0,ae),t.texImage2D(t.TEXTURE_2D,0,t.RGBA32F,34,e.N,0,t.RGBA,t.FLOAT,e.A),C(1,oe),t.texImage2D(t.TEXTURE_2D,0,t.RGBA32F,34,e.N,0,t.RGBA,t.FLOAT,e.B),C(2,w),t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,34,e.N,0,t.RGBA,t.UNSIGNED_BYTE,e.X),C(7,se),t.texImage2D(t.TEXTURE_2D,0,t.RGBA16F,34,e.N,0,t.RGBA,t.FLOAT,e.DA),C(8,de),t.texImage2D(t.TEXTURE_2D,0,t.RGBA16F,34,e.N,0,t.RGBA,t.FLOAT,e.DB),t.bindBuffer(t.ARRAY_BUFFER,rt),t.bufferData(t.ARRAY_BUFFER,e.meta,t.STATIC_DRAW)},ct=t.createFramebuffer(),lt=t.createRenderbuffer(),ut=t.createRenderbuffer(),dt=Math.min(4,Math.max(0,...t.getInternalformatParameter(t.RENDERBUFFER,t.RGBA16F,t.SAMPLES))),N=0,P=0,F=!1,I=(n,r,i=F)=>{if(n===N&&r===P&&i===F)return;F=i;let a=i?Math.min(2,dt):dt;N=e.width=n,P=e.height=r,k(E,n,r),k(et,n,r,!0),k(D,n>>1,r>>1),k(O,n>>1,r>>1),tt.forEach((e,t)=>k(e,n>>t+2,r>>t+2)),t.bindRenderbuffer(t.RENDERBUFFER,lt),t.renderbufferStorageMultisample(t.RENDERBUFFER,a,t.RGBA16F,n,r),t.bindRenderbuffer(t.RENDERBUFFER,ut),t.renderbufferStorageMultisample(t.RENDERBUFFER,a,t.DEPTH_COMPONENT24,n,r),t.bindFramebuffer(t.FRAMEBUFFER,ct),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.RENDERBUFFER,lt),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.RENDERBUFFER,ut)},en=(e,n,r)=>{t.bindFramebuffer(t.FRAMEBUFFER,n?n.f:null),t.viewport(0,0,n?n.w:N,n?n.h:P),t.useProgram(e.p),r&&(C(4,r.t),t.uniform1i(e.u.uT,4),t.uniform2f(e.u.uTexel,1/r.w,1/r.h))},L=()=>t.drawArrays(t.TRIANGLES,0,3),tn=t.getExtension(`EXT_disjoint_timer_query_webgl2`),R=[],z=[],B=0,V=e=>{if(!tn)return e();for(;z.length&&t.getQueryParameter(z[0],t.QUERY_RESULT_AVAILABLE);){let e=z.shift(),n=t.getQueryParameter(e,t.QUERY_RESULT)/1e6;R.push(e),!t.getParameter(tn.GPU_DISJOINT_EXT)&&n<120&&(B=B?B+(n-B)*.12:n)}if(z.length>5)return e();let n=R.pop()||t.createQuery();t.beginQuery(tn.TIME_ELAPSED_EXT,n),e(),t.endQuery(tn.TIME_ELAPSED_EXT),z.push(n)},nn=ce(t,n,()=>at),rn=e=>{t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,N,P),t.disable(t.DEPTH_TEST),nn({...e,to:null,W:N,H:P,scale:1,direct:!0,count:F?3200:6500})},an=e=>{if(!j)return;let n=Math.cos(e.yaw),a=Math.sin(e.yaw),u=Math.cos(e.pitch),d=Math.sin(e.pitch),f=[n,d*a,-u*a,0,u,d,a,-d*n,u*n],p=[2*e.focal/N,2*e.focal/P,e.cx/N*2-1,1-e.cy/P*2],m=e.rs,h=Math.round(N*m),g=Math.round(P*m),_=n=>{t.useProgram(n.p),t.uniform4fv(n.u.uProj,p),t.uniform1f(n.u.uD,e.dist),t.uniformMatrix3fv(n.u.uRot,!1,f),t.uniform1f(n.u.uRp,e.rp),t.uniform1f(n.u.uTime,e.time),t.uniform4fv(n.u.uMask,e.mask),t.uniform3fv(n.u.uC,it),t.uniform1f(n.u.uAp,e.ap),t.uniform4fv(n.u.uFocus,e.focus),t.uniform1f(n.u.uBack,e.back),t.uniform3fv(n.u.uRim,M.rim),t.uniform3fv(n.u.uDeep,M.deep),t.uniform3fv(n.u.uTint,M.tint),t.uniform2fv(n.u.uBand,M.band),t.uniform1f(n.u.uChip,M.chip);let r=Math.cos(e.turn),i=Math.sin(e.turn);t.uniformMatrix3fv(n.u.uView,!1,[r,0,i,0,1,0,-i,0,r])},ee=e.open<=0,te=e.dist>-.3&&e.back<=0,v=te||e.back>0;if(t.disable(t.BLEND),t.enable(t.DEPTH_TEST),t.depthMask(!0),!ee){if(t.bindFramebuffer(t.FRAMEBUFFER,ct),t.viewport(0,0,h,g),t.clearColor(7e-4,5e-4,.0012,0),t.clearDepth(1),t.clear(t.COLOR_BUFFER_BIT|t.DEPTH_BUFFER_BIT),_(r),C(0,ae),C(1,oe),C(2,w),C(7,se),C(8,de),t.uniform1i(r.u.uA,0),t.uniform1i(r.u.uB,1),t.uniform1i(r.u.uX,2),t.uniform1i(r.u.uDA,7),t.uniform1i(r.u.uDB,8),t.uniform1f(r.u.uPx,e.focal*m),t.uniform1f(r.u.uInner,0),t.uniform1f(r.u.uRush,e.rush),t.uniform2fv(r.u.uShear,e.shear),t.uniform2fv(r.u.uCam,e.cam),t.bindVertexArray(nt),v){t.bindBuffer(t.ARRAY_BUFFER,rt);for(let n of j.groups){if(n.cls===5||n.cls===6&&e.mask[3]<.01)continue;let i=n.step*e.lod,a=n.cls===7&&(e.lod>1||F)?n.count>>(F?2:1):n.count;t.uniform1i(r.u.uBase,n.first),t.uniform1i(r.u.uStep,i),t.vertexAttribPointer(0,4,t.FLOAT,!1,0,n.first*16),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,(Math.ceil(33/i)+1)*2,a)}if(t.uniform1i(r.u.uBase,0),t.uniform1i(r.u.uStep,1),t.vertexAttribPointer(0,4,t.FLOAT,!1,0,0),_(i),t.bindVertexArray(A),t.uniform1f(i.u.uMode,4),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,362,14),e.back>0)for(let e of[3,2])t.uniform1f(i.u.uMode,e),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,362,14);e.back>0&&(t.enable(t.BLEND),t.blendFuncSeparate(t.ONE,t.ONE,t.ZERO,t.ONE),t.depthMask(!1),t.uniform1f(i.u.uMode,6),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,362,14),t.disable(t.BLEND),t.depthMask(!0))}te&&(t.uniform1f(i.u.uBall,e.ball),t.uniform1f(i.u.uScl,e.scl),t.uniform1f(i.u.uMode,0),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,362,14),t.enable(t.BLEND),t.blendFuncSeparate(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA,t.ZERO,t.ONE),t.depthMask(!1),t.uniform1f(i.u.uMode,1),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,362,14)),e.sky&&e.sky.amt>.004&&(t.enable(t.DEPTH_TEST),nn({...e.sky,to:ct,W:N,H:P,scale:m,direct:!1,count:F?3200:6500})),e.inner>0&&(t.bindFramebuffer(t.FRAMEBUFFER,et.f),t.viewport(0,0,h,g),t.disable(t.DEPTH_TEST),t.enable(t.SCISSOR_TEST),t.scissor(0,0,h,g),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),t.disable(t.SCISSOR_TEST),_(i),t.bindVertexArray(A),t.enable(t.BLEND),t.blendFuncSeparate(t.ONE,t.ONE,t.ZERO,t.ONE),t.depthMask(!1),t.uniform2fv(i.u.uShear,e.shear),t.uniform2fv(i.u.uCam,e.cam),t.uniform1f(i.u.uInner,e.inner),t.uniform1f(i.u.uMode,5),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,362,14),t.useProgram(r.p),t.bindVertexArray(nt),t.enable(t.BLEND),t.blendFuncSeparate(t.ONE,t.ONE,t.ZERO,t.ONE),t.depthMask(!1),t.uniform1i(r.u.uBase,0),t.uniform1i(r.u.uStep,1),t.uniform1f(r.u.uInner,e.inner),t.uniform1f(r.u.uVessel,0),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,68,le),t.blendFuncSeparate(t.ONE,t.ONE_MINUS_SRC_ALPHA,t.ZERO,t.ONE),t.uniform1f(r.u.uVessel,1),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,68,42),t.uniform1f(r.u.uVessel,0),t.bindFramebuffer(t.FRAMEBUFFER,ct),t.viewport(0,0,h,g),t.bindVertexArray(A),t.useProgram(re.p),C(4,et.t),t.uniform1i(re.u.uT,4),e.back>0?t.disable(t.DEPTH_TEST):t.enable(t.DEPTH_TEST),t.blendFuncSeparate(t.ONE,t.ONE,t.ZERO,t.ONE),L()),t.depthMask(!0),t.disable(t.BLEND),t.bindFramebuffer(t.READ_FRAMEBUFFER,ct),t.bindFramebuffer(t.DRAW_FRAMEBUFFER,E.f),t.blitFramebuffer(0,0,h,g,0,0,h,g,t.COLOR_BUFFER_BIT,t.NEAREST),t.invalidateFramebuffer(t.READ_FRAMEBUFFER,[t.COLOR_ATTACHMENT0,t.DEPTH_ATTACHMENT]),t.disable(t.DEPTH_TEST),t.bindVertexArray(A),en(s,D,E),t.uniform1f(s.u.uRS,m),L(),en(c,O,D),t.uniform2f(c.u.uCtr,e.fx/N,1-e.fy/P),t.uniform1f(c.u.uMax,e.blur*P*.5),t.uniform1f(c.u.uZoom,e.zoom),t.uniform1f(c.u.uPan,e.pan),L();let n=O;for(let e of tt)en(l,e,n),L(),n=e;t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE);for(let e=tt.length-1;e>0;e--)en(y,tt[e-1],tt[e]),t.uniform1f(y.u.uK,.92),L();t.disable(t.BLEND)}t.disable(t.DEPTH_TEST),t.bindVertexArray(A),e.skin>0&&e.sky&&rn(e.sky),t.bindVertexArray(A),e.skin>0&&(t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA)),en(S,null,E);let b=S.u;C(5,O.t),C(6,tt[0].t),t.uniform1i(b.uLens,5),t.uniform1i(b.uBloom,6),t.uniform1f(b.uRS,m),t.uniform2f(b.uRes,N,P),t.uniform2f(b.uCtr,e.px,P-e.py),t.uniform2f(b.uFar,e.fx,P-e.fy),t.uniform1f(b.uUnit,e.unit),t.uniform1f(b.uTime,e.time%1e3),t.uniform1f(b.uOpen,e.open),t.uniform1f(b.uCornea,e.cornea),t.uniform1f(b.uVig,e.vig),t.uniform1f(b.uGain,e.gain),t.uniform3fv(b.uWell,e.well),t.uniform3fv(b.uRim,M.rim),t.uniform1f(b.uZoom,e.zoom),t.uniform1f(b.uPan,e.pan),t.uniform1f(b.uSkin,e.skin),t.uniform2f(b.uLook,Math.sin(e.yaw-e.yaw0),-Math.sin(e.pitch-e.pitch0));let x=[e.lid[0],P-e.lid[1],e.lid[2],e.lid[3]];t.uniform4fv(b.uLid,x),L(),t.disable(t.BLEND),e.skin>0&&(t.useProgram(o.p),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),t.uniform2f(o.u.uRes,N,P),t.uniform4fv(o.u.uLid,x),t.uniform1f(o.u.uOpen,e.open),t.uniform1f(o.u.uFade,e.skin),t.uniform3fv(o.u.uRim,M.rim),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,44,ue),t.disable(t.BLEND))},on=document.createElement(`canvas`);return{gl:t,load:st,setEye:ot,size:I,render:e=>V(()=>an(e)),sky:e=>V(()=>rn(e)),snapshot:(t=1400)=>{let n=N,r=P,i=t/2/1.06,a=t/2;return I(t,t),an({cx:a,cy:a,px:a,py:a,fx:a,fy:a,focal:i*9,dist:9,unit:i,rp:.36,yaw:0,pitch:0,yaw0:0,pitch0:0,turn:0,back:0,mask:[0,0,.2,0],focus:[0,0,0,0],ap:0,blur:0,zoom:0,pan:0,rush:0,shear:[0,0],cam:[0,0],inner:0,open:1,skin:0,lid:[a,a,t,t],ball:5,scl:0,well:[1,0,0],cornea:0,vig:0,gain:1.55,rs:1,lod:1,time:1}),on.width=on.height=t,on.getContext(`2d`).drawImage(e,0,0),I(n,r),on},get gpu(){return B},get strands(){return j?j.strands:0},get ready(){return!!j}}}var w=(e,t)=>e.getContext(`webgl2`,{alpha:!0,premultipliedAlpha:!0,...t}),T=(e,t,n)=>{let r=e.createProgram();for(let[i,a]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]]){let t=e.createShader(i);if(e.shaderSource(t,a),e.compileShader(t),!e.getShaderParameter(t,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(t));e.attachShader(r,t)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getProgramInfoLog(r));return new Proxy({p:r},{get:(t,n)=>n in t?t[n]:t[n]=e.getUniformLocation(r,n)})},E=`vec3 tone(vec3 x){ x*=1.25; x=x*(2.51*x+.03)/(x*(2.43*x+.59)+.14); return pow(clamp(x,0.,1.),vec3(1./2.2)); }`,et=`
uniform vec2 uRes; uniform vec3 uEye; uniform float uFoc;
mat3 look(){ vec3 f=normalize(vec3(.10,-.02,0.)-uEye), r=normalize(cross(f,vec3(0.,1.,0.))), u=cross(r,f); return mat3(r,u,-f); }
vec4 cam(vec3 p){ vec3 v=transpose(look())*(p-uEye); float a=uRes.x/uRes.y; return vec4(v.x*uFoc/a,v.y*uFoc,(-v.z-.1)*1.02-.1,-v.z); }
`,D=`#version 300 es
precision highp float; ${s} ${et}
uniform float uT,uTime,uWin,uHalo,uSeed; out float vS,vF,vWin,vK,vD,vB; out vec3 vN,vT,vP;
// a scan runs along x to the slit at the origin; one goes through, the rest are turned away
vec3 path(float f,float j,float win){
  float y0=(j/49.-.5), k=h1(j+uSeed), k2=h1(j*3.1+uSeed+4.), a=k*TAU;
  float e=min(f/.70,1.), c=pow(e,2.6);
  vec3 p=vec3(mix(-3.5,-.015,pow(e,.92)), y0*3.1*(1.-c)+.10*sin(e*5.+k*9.)*(1.-e)*e, (k2-.5)*2.3*(1.-pow(e,1.7))+.22*sin(e*4.+k2*7.)*(1.-e));
  p.y=mix(p.y,(k-.5)*.035,c);
  if(f>.70){ float w=(f-.70)/.30;
    if(win>.5) p=vec3(w*7.6,.16*sin(w*3.4)*w,-.30*w*w);
    else{ float r=(.30+.55*k2)*w; p+=vec3(-.95*w*(1.-.55*w)*(.45+.75*k),sin(a)*r*(.35+w),cos(a)*r*(.35+w)); } }
  p.yz+=vec2(sin(uTime*.7+j+f*5.),cos(uTime*.6+j*1.7+f*4.))*.012*sin(3.14159*min(f/.7,1.));
  return p; }
void main(){
  float j=float(gl_InstanceID), f=float(gl_VertexID>>1)/79., s=float(gl_VertexID&1)*2.-1.; vWin=abs(j-uWin)<.5?1.:0.; vK=h1(j*1.7+uSeed);
  vec3 p=path(f,j,vWin), q=path(min(f+.004,1.),j,vWin), T=normalize(q-path(max(f-.004,0.),j,vWin)), V=normalize(uEye-p), side=normalize(cross(T,V));
  float d=length(uEye-p), w=mix(.0040+.0085*vK*vK,.0115,vWin)*(1.-.75*smoothstep(.72,1.,f)*(1.-vWin));
  float far=abs(d-3.55); float blur=.0070*smoothstep(.30,2.0,far)*d*(1.-.92*vWin);                    // out-of-focus fibres widen and thin out
  vD=w/(w+blur*2.4); vB=clamp(blur*60./d,0.,1.); w=max(w+blur,.62*d/(uFoc*uRes.y*.5)); if(uHalo>.5) w=w*2.2+.045;
  vS=s; vF=f; vN=side; vT=T; vP=p; gl_Position=cam(p+side*s*w);
}`,O=`#version 300 es
precision highp float; ${s} ${E}
in float vS,vF,vWin,vK,vD,vB; in vec3 vN,vT,vP; out vec4 o; uniform float uT,uTime,uHalo; uniform vec3 uEye,uCool,uWarm; uniform vec2 uRes;
void main(){
  float ground=smoothstep(0.,.20,gl_FragCoord.y/uRes.y)*smoothstep(1.,.84,gl_FragCoord.y/uRes.y);
  float reach=uT*(1.+.0*vK)-(1.-vWin)*vK*.10; float on=smoothstep(reach,reach-.004,vF); if(on<=0.) discard;
  float head=exp(-max(reach-vF,0.)*52.)*step(uT,1.02), h=sqrt(max(0.,1.-vS*vS));
  vec3 V=normalize(uEye-vP), N=normalize(vN*vS+V*h), L1=normalize(vec3(-.45,.80,.45)), T=normalize(vT), H=normalize(L1+V);
  float th=dot(T,H), sp=pow(max(1.-th*th,0.),120.), slit=exp(-length(vP*vec3(1.,1.2,1.))*2.1);
  float turned=(1.-vWin)*smoothstep(.70,.80,vF);
  vec3 A=mix(uCool*(.30+.55*vK),uWarm*1.15,vWin);
  float dl=max(dot(N,L1),0.), grain=vn(vec2(vS*2.5+vK*40.,vF*130.));
  vec3 c=A*mix(A,vec3(1.),.35)*1.7*(.03+1.25*dl*dl*(.6+.8*grain))+A*mix(vec3(1.),uCool*1.8,.6)*pow(max(dot(N,normalize(vec3(.7,-.75,.2))),0.),2.)*.30+mix(vec3(1.,.95,.9),A*2.,.35)*sp*h*(.5+grain)*mix(.30,.8,vWin)*(1.-.8*vB);
  c*=mix(.10,1.,h); if(vWin>.5) c=uWarm*(.55+1.9*h*h)+vec3(1.,.82,.6)*pow(h,6.)*1.6;
  c+=uWarm*slit*1.6*max(dot(N,normalize(-vP+vec3(.02))),0.);
  c*=mix(1.,.38+.4*(1.-vF),turned);
  float run=fract(vF*1.3-uTime*.16-vK*5.); c+=mix(uCool*1.6,vec3(1.,.85,.7),vWin)*(pow(run,60.)*smoothstep(1.,.985,run)*2.2+.10*pow(run,8.))*h*(1.-turned);
  c+=mix(mix(uCool,vec3(1.),.62),vec3(1.,.86,.66),vWin)*head*2.6;
  if(uHalo>.5){ float g=pow(max(0.,1.-vS*vS),3.)*(vWin*.26*smoothstep(.05,.45,vF)+head*.45)*smoothstep(reach,reach-.035,vF); o=vec4(mix(uCool,uWarm,vWin)*g*ground,0.); return; }
  float a=on*smoothstep(1.,mix(.62,-.35,vB),abs(vS))*mix(1.,vD,.95)*smoothstep(0.,.20,vF)*smoothstep(1.,.90,vF*(1.-vWin))*ground;
  o=vec4(tone(c)*a,a);
}`,tt=`#version 300 es
precision highp float; ${et} out vec3 vP,vN;
void main(){ int f=gl_VertexID/6, k=gl_VertexID%6; vec2 c=vec2(k==1||k==2||k==4?1.:-1.,k==2||k==4||k==5?1.:-1.); float s=(f&1)==0?1.:-1.;
  vec3 p=f<2?vec3(s,c.x,c.y):f<4?vec3(c.x,s,c.y):vec3(c.x,c.y,s); vN=f<2?vec3(s,0.,0.):f<4?vec3(0.,s,0.):vec3(0.,0.,s);
  float up=gl_InstanceID==0?1.:-1.; vec3 hs=vec3(.13,1.05,1.05); vP=p*hs+vec3(.13,up*(1.05+.034),-.83); gl_Position=cam(vP); }`,k=`#version 300 es
precision highp float; ${s} ${E} in vec3 vP,vN; out vec4 o; uniform vec3 uEye,uCool,uWarm; uniform float uT; uniform vec2 uRes;
void main(){ vec3 V=normalize(uEye-vP), N=normalize(vN); float open=smoothstep(.62,.74,uT);
  float d=length(vec2(vP.y,vP.z*.55)), g=exp(-d*4.2)*open;
  vec2 sp=abs(N.z)>.5?vP.xy*1.7+7.:vP.zy; float grain=.70+.34*vn(sp*vec2(9.,11.))+.22*vn(sp*vec2(41.,37.))+.16*vn(sp*vec2(140.,130.));   // cast, not brushed
  vec3 H=normalize(normalize(vec3(-.45,.80,.45))+V); float edge=smoothstep(.17,.22,vP.z);
  vec3 c=(uCool*.012+.0028)*grain+uCool*(.030*max(dot(N,normalize(vec3(-.6,.5,.6))),0.)+.10*pow(max(dot(N,H),0.),30.))*grain;
  c+=uWarm*g*(N.x<0.?.55:.95)*grain+uWarm*(abs(N.y)>.5&&d<.4?1.7*open:0.)*exp(-abs(vP.z)*1.3);
  c+=uCool*edge*.10*(1.-smoothstep(.0,.26,vP.x)*.55)+uWarm*edge*exp(-abs(vP.y)*7.)*open*1.5+uWarm*(abs(N.y)>.5?1.:0.)*open*2.2*exp(-abs(vP.z)*2.); float fade=smoothstep(2.05,.75,abs(vP.y))*smoothstep(-1.88,-1.0,vP.z)*smoothstep(0.,.20,gl_FragCoord.y/uRes.y)*smoothstep(1.,.80,gl_FragCoord.y/uRes.y);
  o=vec4(tone(c)*fade,fade); }`,nt=`#version 300 es
void main(){ gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.); }`,A=`#version 300 es
precision highp float; precision highp int; ${s}
uniform ivec2 uSize; uniform int uN; uniform float uLit,uTime,uPupil,uAspect;
uniform sampler2D uIris;
vec3 tissue(float th,float t){ float a=(th-.5)*TAU, q=.36+.64*clamp(t,0.,1.); vec3 c=texture(uIris,.5+.5*vec2(cos(a),-sin(a))*q/1.06).rgb; return pow(c,vec3(2.2)); }
float ring(float x,float y,float k){ vec2 i=floor(vec2(x,y)), f=vec2(x,y)-i; f=f*f*(3.-2.*f); float a=mod(i.x,k), b=mod(i.x+1.,k);
  return mix(mix(h2(vec2(a,i.y)),h2(vec2(b,i.y)),f.x),mix(h2(vec2(a,i.y+1.)),h2(vec2(b,i.y+1.)),f.x),f.y); } uniform vec3 uCool,uWarm,uNight; out vec4 o;
void main(){
  ivec2 px=ivec2(gl_FragCoord.xy); px.y=uSize.y-1-px.y; int n=px.y*uSize.x+px.x; if(n>=uN){ o=vec4(0.); return; }
  float g=h2(vec2(px)), g2=h2(vec2(px.yx)+7.), W=float(uSize.x);
  vec2 p=(vec2(px)+.5)/W-vec2(.5,float(uSize.y)/W*.5); p.x*=uAspect;
  float r=length(p), th=atan(p.y,p.x)/TAU+.5, rp=uPupil*(1.+.018*sin(uTime*.9)), t=(r-rp)/(.60-uPupil+.02);
  th=fract(th+.0016*sin(t*7.-uTime*.5)*smoothstep(0.,.3,t));
  vec3 night=uNight*1.5, c=tissue(th,t)*1.12; float v=vec2(px).y/float(uSize.y);
  c=mix(c,night*.45,smoothstep(.010,-.010,t)); c*=smoothstep(1.0,.80,t);
  c*=.30+1.45*g*g+.25*g2;                                                                    // each company keeps its own light
  // towards the edges the eye comes apart into single companies, like stars
  float dense=smoothstep(-.02,.40,v)*smoothstep(1.02,.60,v)*1.12, melt=mix(.05+.10*g*g,1.,smoothstep(dense,dense-.10,h2(vec2(px)+91.))); c=max(c,night*(.4+g));
  if(g2>.9982) c+=vec3(.75,.62,.95)*smoothstep(-.02,.3,abs(t));
  float order=float(n)+(g2-.5)*float(uSize.x)*70.; float lit=step(order,uLit*(float(uN)+float(uSize.x)*70.)-float(uSize.x)*35.);
  float fresh=smoothstep(float(uSize.x)*60.,0.,uLit*(float(uN)+float(uSize.x)*70.)-float(uSize.x)*35.-order)*lit*step(uLit,.9999);
  c+=uCool*fresh*.55*g*g*g; float al=melt*lit*mix(.50,1.,smoothstep(-.03,.03,t))*smoothstep(.0,.13,v)*smoothstep(1.,.87,v);
  o=vec4(pow(c,vec3(1./2.2))*al,al);
}`,rt=`#version 300 es
precision highp float; ${s}
uniform vec2 uRes; uniform vec4 uRow; uniform float uTime,uGrow,uDpr; uniform vec3 uHand; out float vS,vF,vOn,vK;
void main(){ float j=float(gl_InstanceID), k=h1(j+.7), k2=h1(j*1.9+3.), f=float(gl_VertexID>>1)/23., s=float(gl_VertexID&1)*2.-1., x=mix(uRow.x,uRow.y,(j+.5+(k2-.5)*.45)/144.);
  float on=j>53.5&&j<71.5?1.:0., up=smoothstep(0.,1.,clamp((uGrow*2.1-j*.0055-on*.62)/.62,0.,1.)); up=up*up*(3.-2.*up);
  float swell=.5+.5*sin(j*.085+1.2), H=uRow.w*mix(.10,mix(.26+.20*swell+.12*k,.80+.20*k,on),up);
  float dx=x-uHand.x, dy=(uRow.z-uRow.w*.4-uHand.y)/uRow.w, hand=exp(-dx*dx/4200.)*exp(-dy*dy*2.2)*uHand.z;
  float lean=(k-.5)*.24+.055*sin(uTime*.9+j*.11)+.022*sin(uTime*2.1+j*.43)+sign(dx+.01)*hand*(1.05-.35*abs(dx)/80.);
  float g=pow(f,1.75); vec2 p=vec2(x+lean*H*g,uRow.z-H*f*(1.-.20*min(lean*lean,1.)*f)), t=normalize(vec2(lean*H*1.75*pow(max(f,.02),.75),-H));
  float w=mix(1.0+.6*k2,1.9+.9*k2,on)*(1.-.82*pow(f,2.2)); p+=vec2(-t.y,t.x)*s*(w+.5/uDpr);
  vS=s; vF=f; vOn=on; vK=k; gl_Position=vec4(p.x/uRes.x*2.-1.,1.-p.y/uRes.y*2.,0.,1.); }`,j=`#version 300 es
precision highp float; in float vS,vF,vOn,vK; uniform vec3 uCool,uWarm; out vec4 o;
void main(){ float h=sqrt(max(0.,1.-vS*vS)), l=clamp(-vS*.62+h*.55,0.,1.); vec3 A=mix(uCool*(.30+.40*vK),uWarm,vOn);
  vec3 c=A*(.34+1.15*l)+vec3(1.,.9,.95)*pow(clamp(-vS*.5+h*.75,0.,1.),14.)*mix(.10,.32,vOn); c*=mix(.16,1.15,smoothstep(0.,.62,vF)*.75+.25*vK);
  float a=smoothstep(1.,.40,abs(vS)); o=vec4(pow(c,vec3(1./2.2))*a,a); }`,it=`#version 300 es
precision highp float; ${s} ${E}
uniform vec2 uRes; uniform float uOpen,uMsg,uTime,uScale; uniform vec3 uCool,uWarm; out vec4 o;
uniform sampler2D uIris;
vec3 tissue(float th,float t){ float a=(th-.5)*TAU, q=.36+.64*clamp(t,0.,1.); vec3 c=texture(uIris,.5+.5*vec2(cos(a),-sin(a))*q/1.06).rgb; return pow(c,vec3(2.2)); }
float ring(float x,float y,float k){ vec2 i=floor(vec2(x,y)), f=vec2(x,y)-i; f=f*f*(3.-2.*f); float a=mod(i.x,k), b=mod(i.x+1.,k);
  return mix(mix(h2(vec2(a,i.y)),h2(vec2(b,i.y)),f.x),mix(h2(vec2(a,i.y+1.)),h2(vec2(b,i.y+1.)),f.x),f.y); }
void main(){
  vec2 p=(gl_FragCoord.xy-.5*uRes)/(.5*uRes.y)/uScale; float half_=uRes.x/uRes.y/uScale, px=2./uRes.y/uScale;
  float R=.86, rp=mix(.085,.46,uOpen), r=length(p), t=(r-rp)/(R-rp); vec3 c=vec3(0.);
  // the line: a loose bundle drawn together where it meets the iris
  float gather=smoothstep(.0,1.5,abs(p.x)), sent=smoothstep(.02,-.02,p.x-uMsg*1.0), side=smoothstep(-.10,.10,p.x);
  for(int i=0;i<9;i++){ float k=h1(float(i)+2.3), k2=h1(float(i)*3.1+1.);
    float y=(k-.5)*.085*gather+.012*sin(p.x*1.9+uTime*(.3+.3*k)+k*9.)*gather; float d=abs(p.y-y), w=.0045+.004*k2;
    float live=mix(1.,.16+.84*sent*step(.001,uMsg+half_),side); vec3 A=mix(uCool,uWarm,i==4?1.:.0);
    float run=fract(p.x*.22-uTime*.12-k*3.), core=smoothstep(w+px,w-px,d);
    c+=A*(core*(.30+.5*k2)+.0035/(d*d*60.+.014)*.10)*live*(1.+1.4*pow(run,30.)*(1.-side)); }
  float dm=length((p-vec2(uMsg,0.))*vec2(1.,2.4)); if(uMsg>-half_-.2&&uMsg<half_+.2) c+=(vec3(1.,.80,.58)*exp(-dm*dm*260.)*5.+uWarm*exp(-dm*7.)*1.2)+vec3(1.,.62,.30)*exp(-abs(p.y)*46.)*exp(min(p.x-uMsg,0.)*2.6)*smoothstep(.10,-.10,p.x-uMsg)*2.2;
  float fadeX=smoothstep(half_,half_*.72,abs(p.x)); c*=fadeX;
  // the iris over it
  float a=smoothstep(R+.010,R-.006,r)*smoothstep(rp-.004,rp+.006,r);
  float th=fract(atan(p.y,p.x)/TAU+.5+(1.-uOpen)*.045*(1.-t)*(1.-t));
  vec3 I=tissue(th,t)*(.34+.72*smoothstep(-.95,.80,dot(p,vec2(-.55,.75))))*smoothstep(1.03,.80,t)*mix(.45,1.,smoothstep(.0,.08,t));
  I+=vec3(.9,.92,1.)*smoothstep(.020,.0,abs(r-.60))*smoothstep(.42,.10,abs(atan(p.y,p.x)-.95))*.35;
  c=mix(c,I,a); float halo=smoothstep(.45,.0,r-R)*step(R,r); c+=uCool*halo*halo*.030*(1.-a);
  float al=clamp(max(max(c.r,c.g),c.b)*3.,0.,1.); al=max(al,smoothstep(R+.01,R-.006,r)); o=vec4(tone(c),al); o.rgb*=1.; o.a=al; o.rgb=min(o.rgb,vec3(al));
}`,M=`#version 300 es
precision highp float; ${s}
uniform vec2 uRes,uPts[26]; uniform int uN; uniform float uA,uB,uTime,uSpread,uDpr,uHalo,uFrom,uEnd; out float vS,vT,vK,vZ,vWin,vFade;
vec2 at(float t){ float s=clamp(t,0.,float(uN)-1.001); int i=int(s); float f=s-float(i); vec2 a=uPts[max(i-1,0)],b=uPts[i],c=uPts[min(i+1,uN-1)],d=uPts[min(i+2,uN-1)];
  return .5*((2.*b)+(c-a)*f+(2.*a-5.*b+4.*c-d)*f*f+(3.*b-a-3.*c+d)*f*f*f); }
void main(){ float id=float(gl_InstanceID), f=float(gl_VertexID>>1)/179., s=float(gl_VertexID&1)*2.-1., t=mix(uA,uB,f), k=h1(id*1.3+.4), k2=h1(id*2.7+5.); vWin=id<.5?1.:0.;
  vec2 P=at(t), T=normalize(at(t+.004)-at(t-.004)+1e-5), n=vec2(-T.y,T.x);
  float pt=(t+uFrom)*.17, ph=k2*TAU+pt*(3.2+2.4*k)+uTime*(.10+.12*k), R=uSpread*mix(.18+.95*k*k,.10,vWin)*(1.+.55*sin(pt*2.1+k*7.)); vZ=sin(ph);
  float w=mix(.55+.75*k2*(.5+.5*vZ),1.55,vWin)+.5/uDpr; if(uHalo>.5) w=w*1.5+16.;
  vec2 p=P+n*(cos(ph)*R+s*w); vS=s; vT=pt; vK=k; vFade=smoothstep(uEnd,uEnd-uRes.y*.30,p.y); gl_Position=vec4(p.x/uRes.x*2.-1.,1.-p.y/uRes.y*2.,0.,1.); }`,at=`#version 300 es
precision highp float; ${E} in float vS,vT,vK,vZ,vWin,vFade; uniform float uHead,uTime,uHalo; uniform vec3 uCool,uWarm; out vec4 o;
void main(){ vec3 W=uWarm*vec3(1.05,.78,.58); float past=smoothstep(uHead+.02,uHead-.02,vT), head=exp(-abs(uHead-vT)*26.), h=max(0.,1.-vS*vS), run=fract(vT*.9-uTime*.07-vK*4.);
  if(uHalo>.5){ float g=pow(h,3.); o=vec4(W*g*(.085*past+.42*head)*vFade,0.); return; }
  vec3 c=mix(uCool*(.10+.55*(vZ*.5+.5)*vK)*(.55+.75*past)+uCool*1.3*pow(run,50.),W*mix(.16,1.15,past)+vec3(1.,.85,.65)*head*2.2,vWin);
  c*=mix(.35,1.15,clamp(h*.8-vS*.3,0.,1.)); float a=smoothstep(1.,.45,abs(vS))*mix(.75,1.,vWin)*vFade; o=vec4(tone(c)*a,a); }`,ot=`uniform vec2 uRes,uCam; uniform vec4 uAt[14]; uniform float uWake[14],uTime,uFit;
vec2 spot(int i){ vec4 A=uAt[i]; float asp=uRes.x/uRes.y, fi=float(i), near=clamp(A.z/.25,0.,1.);
  return vec2(A.x*asp/1.6,A.y)-uCam*(.03+.13*near)+vec2(sin(uTime*.23+fi*2.1),cos(uTime*.19+fi*1.3))*.012*(1.2-near); }`,st=`#version 300 es
precision highp float; ${ot} uniform vec2 uLink[13]; uniform float uLine[14]; out float vS,vF; flat out float vL,vN;
void main(){ int a=int(uLink[gl_InstanceID].x+.5), b=int(uLink[gl_InstanceID].y+.5); float f=float(gl_VertexID>>1)/31., s=float(gl_VertexID&1)*2.-1.;
  vec2 A=spot(a), B=spot(b), d=normalize(B-A), n=vec2(-d.y,d.x); A+=d*uAt[a].z*uFit*.98; B-=d*uAt[b].z*uFit*.98; float len=length(B-A);
  vec2 p=mix(A,B,f)+n*(len*.10*sin(f*3.14159)+.006*sin(f*7.+uTime*.5+float(a)));
  vS=s; vF=f; vL=uLine[b]; vN=float(gl_InstanceID); gl_Position=vec4((p+n*s*.020)/vec2(uRes.x/uRes.y,1.),0.,1.); }`,ct=`#version 300 es
precision highp float; ${E} in float vS,vF; flat in float vL,vN; out vec4 o; uniform vec3 uCool,uWarm; uniform float uTime;
void main(){ float d=abs(vS)*.020, core=exp(-d*d*620000.), glow=exp(-d*230.)*smoothstep(1.,.6,abs(vS)), g=vL*1.06, on=smoothstep(g,g-.05,vF), head=exp(-abs(g-.03-vF)*30.)*step(vL,.995);
  float run=fract(vF-uTime*.16-vN*.37); vec3 c=(mix(uCool,vec3(1.),.22)*(core*.62+glow*.10)+uWarm*(core*1.5+glow*.30)*pow(run,26.)+mix(uWarm,vec3(1.),.35)*(core*2.4+glow*.6)*head)*on;
  o=vec4(tone(c),0.); }`,lt=`#version 300 es
precision highp float; ${ot} flat out float vW,vD,vId; out vec2 vP;
void main(){ int i=gl_InstanceID; vec4 A=uAt[i]; vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; float asp=uRes.x/uRes.y, fi=float(i);
  float R=A.z*uFit, near=clamp(A.z/.25,0.,1.); vec2 c=spot(i);
  vP=q*2.3; vW=uWake[i]; vD=near; vId=fi; gl_Position=vec4((c+q*2.3*R)/vec2(asp,1.),0.,1.); }`,ut=`#version 300 es
precision highp float; ${s} ${E}
flat in float vW,vD,vId; in vec2 vP; out vec4 o; uniform vec3 uCool,uWarm; uniform vec2 uLook; uniform float uTime; uniform sampler2D uIris;
void main(){
  float r=length(vP), k=h1(vId+3.1), k2=h1(vId*2.3+1.7), aa=fwidth(r)*1.2, soft=mix(.16,.0,smoothstep(.18,.5,vD))+smoothstep(.90,1.,vD)*.0;
  float a=smoothstep(1.+soft*.5+aa,1.-soft-aa,r), z=sqrt(max(0.,1.-r*r)); vec3 N=vec3(vP,z), c=vec3(0.);
  // where it looks: away from you, until it turns round
  float th=(1.-vW)*(1.95+.85*k), ph=k2*TAU+.25*sin(uTime*.21+vId); vec3 g=normalize(vec3(sin(th)*cos(ph),sin(th)*sin(ph),cos(th))+vec3(uLook,0.)*vW);
  vec3 ex=normalize(cross(vec3(0.,1.,.001),g)), ey=cross(g,ex); vec2 uv=vec2(dot(N,ex),dot(N,ey)); float front=dot(N,g), IR=.80, rr=length(uv)/IR;
  vec3 L=normalize(vec3(-.55,.62,.56)); float d=max(dot(N,L),0.), rim=pow(1.-z,2.4);
  // asleep it is a moon: dark, banded, lit from one side. The iris only shows when it turns round.
  float lat=dot(N,normalize(vec3(.35+.3*k,1.,-.2))), band=vn(vec2(lat*7.+vId*5.,1.5+.4*N.x))*.55+vn(vec2(lat*19.+vId*3.,N.x*1.2+3.))*.30+vn(uv*9.+vId)*.15;
  vec3 body=mix(vec3(.020,.011,.046),mix(vec3(.105,.060,.215),vec3(.150,.075,.150),k2),band)*(.03+1.15*pow(d,1.25));
  c=body+uCool*rim*(.10+.95*smoothstep(-.3,1.,dot(N.xy,vec2(.7,-.6))));
  if(front>0.&&rr<1.12){ vec3 I=pow(texture(uIris,.5+.5*vec2(uv.x,-uv.y)/IR/1.06).rgb,vec3(2.2)); float lit=.10+.50*d+1.05*vW*vW;
    vec3 eye=I*lit*smoothstep(1.04,.80,rr); c=mix(c,eye,smoothstep(1.10,.94,rr)*smoothstep(.0,.55,vW)); }
  float sp=smoothstep(.115,.055,length(N.xy-vec2(-.33,.40))); c+=vec3(.92,.92,1.)*sp*.75*smoothstep(.5,1.,vW)*step(.35,vD);
  float out_=max(r-1.,0.), halo=exp(-out_*4.2)*smoothstep(2.3,1.3,r)*vW*(1.-a);
  vec3 h=(uCool*.20+uWarm*.07)*halo; float dim=mix(.50,1.,smoothstep(.1,.45,vD));
  o=vec4(tone(c*dim)*a+h,a);
}`,dt=(e,t,n)=>Math.min(n,Math.max(t,e));function N(e,t,n,r,i){let a=t+`$`,o=e[a]||0,s=e[t]-n,c=(o+r*s)*i,l=Math.exp(-r*i);return e[t]=n+(s+c)*l,e[a]=(o-r*c)*l,e[t]}var P=e=>document.querySelector(e),F=matchMedia(`(prefers-reduced-motion: reduce)`).matches||location.search.includes(`calm`),I={x:0,y:0};addEventListener(`pointermove`,e=>{I.x=e.clientX/innerWidth-.5,I.y=e.clientY/innerHeight-.5},{passive:!0});var en=e=>getComputedStyle(document.documentElement).getPropertyValue(e).trim(),L=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),tn=(e,t,n=.35)=>{let r=new IntersectionObserver(e=>{e.some(e=>e.isIntersecting)&&(r.disconnect(),t())},{threshold:n});r.observe(e)},R=e=>(en(e).match(/[0-9a-f]{2}/gi)||[`80`,`50`,`e0`]).map(e=>(parseInt(e,16)/255)**2.2),z=(e,t)=>{let n=!1,r=0,i=e=>{n&&(requestAnimationFrame(i),t(e,Math.min(.05,(e-r)/1e3)),r=e)};new IntersectionObserver(e=>{let t=n;(n=e[e.length-1].isIntersecting)&&!t&&(r=performance.now(),requestAnimationFrame(i))},{rootMargin:`12% 0px`}).observe(e)},B=(e,t)=>{let n=Math.min(devicePixelRatio||1,window.__lite?1:t),r=Math.round(e.clientWidth*n),i=Math.round(e.clientHeight*n);(e.width!==r||e.height!==i)&&(e.width=r,e.height=i)},V=e=>(t,...n)=>{let r=null;try{r=e(t,...n)}catch(e){console.warn(`No scene:`,t.id,e.message)}return r||t.closest(`section,article`)?.classList.add(`flat`),r},nn=V(function(e){let t=w(e,{antialias:!0});if(!t)return null;let n=T(t,D,O),r=T(t,tt,k),i=t.createVertexArray();return a=>{t.viewport(0,0,e.width,e.height),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT|t.DEPTH_BUFFER_BIT),t.bindVertexArray(i),t.enable(t.DEPTH_TEST),t.enable(t.BLEND);let o=n=>{t.useProgram(n.p),t.uniform2f(n.uRes,e.width,e.height),t.uniform3fv(n.uEye,a.eye),t.uniform1f(n.uFoc,a.foc),t.uniform1f(n.uT,a.t),t.uniform1f(n.uTime,a.time),t.uniform3fv(n.uCool,a.cool),t.uniform3fv(n.uWarm,a.warm)};t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),o(r),t.drawArraysInstanced(t.TRIANGLES,0,36,2),o(n),t.uniform1f(n.uWin,a.win),t.uniform1f(n.uSeed,a.seed),t.uniform1f(n.uHalo,0),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,160,50),t.depthMask(!1),t.blendFunc(t.ONE,t.ONE),t.uniform1f(n.uHalo,1),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,160,50),t.depthMask(!0)}}),rn=V(function(e,t,n){let r=w(e,{antialias:!1});if(!r)return null;let i=T(r,lt,ut),a=T(r,st,ct),o=r.createVertexArray(),s=r.createTexture(),c=!1,l=e=>{r.bindTexture(r.TEXTURE_2D,s),r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!1),r.texImage2D(r.TEXTURE_2D,0,r.RGBA8,r.RGBA,r.UNSIGNED_BYTE,e),r.generateMipmap(r.TEXTURE_2D),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR_MIPMAP_LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE),c=!0};return addEventListener(`iris`,e=>l(e.detail)),window.__photo&&l(window.__photo),s=>{if(!c)return;r.viewport(0,0,e.width,e.height),r.clearColor(0,0,0,0),r.clear(r.COLOR_BUFFER_BIT),r.bindVertexArray(o),r.enable(r.BLEND);let l=n=>{r.useProgram(n.p),r.uniform2f(n.uRes,e.width,e.height),r.uniform4fv(n.uAt,t.flat()),r.uniform1f(n.uTime,s.time),r.uniform1f(n.uFit,s.fit),r.uniform2fv(n.uCam,s.cam),r.uniform3fv(n.uCool,s.cool),r.uniform3fv(n.uWarm,s.warm)};l(a),r.uniform2fv(a.uLink,n.flat()),r.uniform1fv(a.uLine,s.line),r.blendFunc(r.ONE,r.ONE),r.drawArraysInstanced(r.TRIANGLE_STRIP,0,64,n.length),l(i),r.uniform1fv(i.uWake,s.wake),r.uniform2fv(i.uLook,s.look),r.blendFunc(r.ONE,r.ONE_MINUS_SRC_ALPHA),r.drawArraysInstanced(r.TRIANGLE_STRIP,0,4,t.length)}}),an=V(function(e){let t=w(e,{antialias:!1,preserveDrawingBuffer:!0});if(!t)return null;let n=T(t,nt,A),r=t.createVertexArray(),i=t.createTexture(),a=!1,o=e=>{t.bindTexture(t.TEXTURE_2D,i),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!1),t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,t.RGBA,t.UNSIGNED_BYTE,e),t.generateMipmap(t.TEXTURE_2D),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),a=!0};return addEventListener(`iris`,e=>o(e.detail)),window.__photo&&o(window.__photo),i=>{a&&(t.viewport(0,0,e.width,e.height),t.bindVertexArray(r),t.useProgram(n.p),t.uniform2i(n.uSize,e.width,e.height),t.uniform1i(n.uN,i.n),t.uniform1f(n.uLit,i.lit),t.uniform1f(n.uTime,i.time),t.uniform1f(n.uPupil,i.pupil),t.uniform1f(n.uAspect,1),t.uniform3fv(n.uNight,i.night),t.uniform3fv(n.uCool,i.cool),t.uniform3fv(n.uWarm,i.warm),t.drawArrays(t.TRIANGLES,0,3))}}),on=V(function(e){let t=w(e,{antialias:!1});if(!t)return null;let n=T(t,nt,it),r=t.createVertexArray(),i=t.createTexture(),a=!1,o=e=>{t.bindTexture(t.TEXTURE_2D,i),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!1),t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,t.RGBA,t.UNSIGNED_BYTE,e),t.generateMipmap(t.TEXTURE_2D),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),a=!0};return addEventListener(`iris`,e=>o(e.detail)),window.__photo&&o(window.__photo),i=>{a&&(t.viewport(0,0,e.width,e.height),t.bindVertexArray(r),t.useProgram(n.p),t.uniform2f(n.uRes,e.width,e.height),t.uniform1f(n.uOpen,i.open),t.uniform1f(n.uMsg,i.msg),t.uniform1f(n.uTime,i.time),t.uniform1f(n.uScale,i.scale),t.uniform3fv(n.uCool,i.cool),t.uniform3fv(n.uWarm,i.warm),t.drawArrays(t.TRIANGLES,0,3))}}),sn=V(function(e){let t=w(e,{antialias:!0});if(!t)return null;let n=T(t,rt,j),r=t.createVertexArray();return i=>{t.viewport(0,0,e.width,e.height),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),t.bindVertexArray(r),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),t.useProgram(n.p),t.uniform2f(n.uRes,i.w,i.h),t.uniform4fv(n.uRow,i.row),t.uniform1f(n.uTime,i.time),t.uniform1f(n.uGrow,i.grow),t.uniform1f(n.uDpr,i.dpr),t.uniform3fv(n.uHand,i.hand),t.uniform3fv(n.uCool,i.cool),t.uniform3fv(n.uWarm,i.warm),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,48,144)}}),cn=V(function(e){let t=w(e,{antialias:!0});if(!t)return null;let n=T(t,M,at),r=t.createVertexArray();return i=>{t.viewport(0,0,e.width,e.height),i.keep||(t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT)),t.bindVertexArray(r),t.enable(t.BLEND),t.useProgram(n.p),t.uniform2f(n.uRes,i.w,i.h),t.uniform2fv(n.uPts,i.pts),t.uniform1i(n.uN,i.pts.length/2),t.uniform1f(n.uA,i.a),t.uniform1f(n.uB,i.b),t.uniform1f(n.uFrom,i.from),t.uniform1f(n.uEnd,i.end),t.uniform1f(n.uTime,i.time),t.uniform1f(n.uSpread,i.spread),t.uniform1f(n.uDpr,i.dpr),t.uniform1f(n.uHead,i.head),t.uniform3fv(n.uCool,i.cool),t.uniform3fv(n.uWarm,i.warm),t.blendFunc(t.ONE,t.ONE),t.uniform1f(n.uHalo,1),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,360,1),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),t.uniform1f(n.uHalo,0),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,360,i.count),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,360,1)}});function ln(){let e=P(`#door`),t=nn(e),n=P(`#tally`);if(!t)return;let r=e=>1-(1-e)**2.4,i=0,a=23,o=3.7,s={x:0,y:0},c=()=>{a=Math.floor(Math.random()*50),o=Math.random()*90,i=performance.now(),n.classList.remove(`on`)};P(`#door-again`).addEventListener(`click`,c),tn(e,c,.45),z(e,(c,l)=>{B(e,1.5);let u=i?F?9:(c-i)/1e3:0,d=L(u/2.5);u>1.75&&n.classList.add(`on`),N(s,`x`,I.x,3.2,l),N(s,`y`,I.y,3.2,l);let f=e.width/e.height<1.25,p=F?0:c/1e3;t({t:d>=1?1.05:r(d),time:F?0:p,win:a,seed:o,cool:R(`--cool`),warm:R(`--ember`),foc:f?1.35:1.95,eye:[-1.55+s.x*.7+.05*Math.sin(p*.21),1.02-s.y*.45,3.35+.05*Math.cos(p*.17)]})})}var un=1751328;function dn(){let e=P(`#field`),t=P(`#field-wrap`),n=P(`#loupe`),r=P(`#field-read`),i=P(`#count`),a=an(e);if(!a)return;let o=r.textContent,s=n.getContext(`2d`),c=1,l=+!!F,u=-1,d=-1,f=``,p=0,m=()=>{c=Math.min(devicePixelRatio||1,3);let n=Math.round(t.clientWidth*c),r=Math.ceil(un/n);(e.width!==n||e.height!==r)&&(e.width=n,e.height=r,e.style.height=r/c+`px`)};m(),addEventListener(`resize`,m),e.addEventListener(`pointermove`,e=>{u=e.clientX,d=e.clientY}),e.addEventListener(`pointerleave`,()=>{u=-1,n.style.opacity=0,r.textContent=o}),z(t,(o,m)=>{if(l>=1&&(p^=1)&&u<0)return;let h=e.getBoundingClientRect(),g=L((innerHeight*.92-h.top)/Math.min(h.height,innerHeight*.92));(l=Math.max(l,l+(g-l)*(1-Math.exp(-m*3))))>.997&&(l=1),a({n:un,lit:l,pupil:t.clientWidth<760?.34:.205,time:F?0:o/1e3,cool:R(`--cool`),warm:R(`--ember`),night:R(`--night`)});let _=Math.round(un*l).toLocaleString(`en-US`);if(_!==f&&(i.textContent=f=_),u>=0){let t=Math.floor((u-h.left)*c),i=Math.floor((d-h.top)*c),a=i*e.width+t+1;if(t<0||i<0||a>un)return;s.imageSmoothingEnabled=!1,s.fillStyle=en(`--night`),s.fillRect(0,0,240,240),s.drawImage(e,t-12+.5,i-12+.5,24,24,0,0,240,240),s.strokeStyle=`#fff`,s.lineWidth=2,s.strokeRect(115,115,10,10),n.style.transform=`translate(${u-h.left-120}px,${d-h.top-120}px)`,n.style.opacity=1,r.textContent=`Company ${a.toLocaleString(`en-US`)} of 1,751,328`}})}var er=[[.72,-.87,.055],[.16,.82,.06],[1.4,.8,.065],[.08,-.34,.075],[-1.24,.5,.078],[1.3,-.76,.09],[-.74,.7,.095],[.66,.74,.1],[.28,-.7,.105],[1.33,-.14,.112],[-.22,.48,.14],[.86,-.43,.178],[1.1,.4,.19],[.44,.12,.24]],tr=[[13,10],[13,12],[13,3],[13,11],[10,6],[12,7],[12,2],[3,8],[11,9],[6,4],[7,1],[8,0],[11,5]];function nr(){let e=P(`#tasks`),t=rn(e,er.map(e=>[...e,0]),tr);if(!t)return;let n=er.map(()=>({v:+!!F})),r=er.map(()=>.2),i={x:0,y:0},a=0;tr.forEach(([e,t],n)=>{r[t]=Math.max(r[e]+.62,.75+n*.22)}),tn(e,()=>{a=performance.now()},.5),z(e,(o,s)=>{B(e,1.5),N(i,`x`,I.x,3,s),N(i,`y`,I.y,3,s);let c=F?99:a?(o-a)/1e3:-1;F||n.forEach((e,t)=>N(e,`v`,+(c>r[t]),3.6,s));let l=r.map(e=>{let t=L((c-e+.55)/.6);return t*t*(3-2*t)});t({wake:n.map(e=>e.v),line:l,time:F?0:o/1e3,fit:e.width/e.height<1.2?.8:1,cam:[i.x,-i.y],look:[i.x*.62,-i.y*.42],cool:R(`--cool`),warm:R(`--ember`)})})}function rr(){let e=P(`#approve`),t=P(`#held-note`);P(`#held-state`);let n=P(`#desk`),r=P(`#aperture`),i=on(r),a=0,o=0,s=0,c=-99;e.addEventListener(`pointerenter`,()=>{s||(a=.16)}),e.addEventListener(`pointerleave`,()=>{s||(a=0)}),e.addEventListener(`click`,()=>{n.classList.contains(`sent`)?(n.classList.remove(`sent`),t.textContent=`The answer is ready. It waits for you.`,e.textContent=`Yes, send it`,s=0,c=-99):(n.classList.add(`sent`),t.textContent=`You said yes.`,e.textContent=`Do it again`,s=performance.now())}),i&&z(r,(e,t)=>{B(r,1.5);let n=r.width/r.height,l=n<1.3;if(s){let t=(e-s)/1e3;a=t<1.7?.82:0,c=F?99:-n*.55+L((t-.28)/1.5)**1.35*n*1.8}o+=(a-o)*(1-Math.exp(-t*(a>o?7:4))),i({open:o,msg:c,time:F?0:e/1e3,scale:l?.62:.86,cool:R(`--cool`),warm:R(`--ember`)})})}function ir(){let e=P(`#score`),t=P(`#grass`),n=sn(t),r=e.querySelector(`.fibres`);if(!n)return;let i={x:-999,y:0,f:0},a=0,o=0,s=0;e.addEventListener(`pointermove`,t=>{let n=e.getBoundingClientRect();a=Math.min(1,a+Math.abs(t.clientX-o)*.02+.12),o=t.clientX,i.x=t.clientX-n.left+16,i.y=t.clientY-n.top}),e.addEventListener(`pointerleave`,()=>{a=0}),tn(e,()=>{s=performance.now()},.35),z(e,(o,c)=>{B(t,2),N(i,`f`,a,a>i.f?16:4,c);let l=e.getBoundingClientRect(),u=r.getBoundingClientRect();n({w:t.clientWidth,h:t.clientHeight,dpr:t.width/t.clientWidth,row:[u.left-l.left+16,u.right-l.left+16,u.bottom-l.top,u.height],time:F?0:o/1e3,grow:F?1:s?L((o-s)/2600):0,hand:[i.x,i.y,i.f],cool:R(`--cool`),warm:R(`--ember`)})})}function ar(){let e=P(`#strands`),t=cn(e);if(!t)return;let n=e=>{let t=L(e);return t*t*(3-2*t)},r={v:-.2};z(e,(i,a)=>{B(e,1.5);let o=e.clientWidth,s=e.clientHeight,c=e.getBoundingClientRect(),l=o<760,u=F?0:i/1e3,d=F?5.2483:L((innerHeight*.92-c.top)/(innerHeight*.85))*4.7483-.2;N(r,`v`,d,4.5,a);let f=e=>{let t=[];for(let r=0;r<26;r++){let i=r/25*1.16-.08,a=n((i-(l?.04:.17))/(l?.46:.36));t.push(i*o,s*(e+(.5-e)*a+.018*Math.sin(i*7+u*.35)*a))}return t},p=R(`--lit`),m=[1.05,.78,.58],h=R(`--ember`),g={w:o,h:s,dpr:e.width/o,a:0,b:24.99,from:0,end:s*4,head:r.v,time:u,spread:l?10:24,count:l?16:26};t({...g,pts:f(l?.14:.1),cool:R(`--cool`),warm:p.map((e,t)=>e/m[t])}),t({...g,keep:!0,time:u+40,pts:f(l?.86:.9),cool:h.map(e=>e*.75),warm:h})})}function or(){let e=P(`#thread`),t=P(`#rest`),n=cn(e);if(!n)return;let r=[],i=0,a=e=>t.querySelector(e),o=()=>{let e=t.clientWidth,n=t.offsetHeight,i=t.getBoundingClientRect(),o=(e,t)=>{let n=a(e).getBoundingClientRect();return(t?n.bottom:n.top)-i.top},s=e<760?[[1.1,o(`.show-door`)-400],[1.04,o(`.show-door`)+60],[.988,o(`.show-door`)+460],[.988,o(`#career`)-60],[.988,o(`#career`,1)-260],[.7,n-20],[.5,n+900]]:[[1.16,o(`.show-door`)-500],[1.05,o(`.show-door`)+330],[.982,o(`.show-door`,1)+40],[.982,o(`#career h2`,1)-190],[.205,o(`#career ol`)+40],[.205,o(`#career .links`,1)-30],[.6,n-10],[.66,n+900]],c=[];for(let t=-6;t<n/78+16;t++){let n=t*78,r=0;for(;r<s.length-2&&n>s[r+1][1];)r++;let i=L((n-s[r][1])/Math.max(1,s[r+1][1]-s[r][1]));c.push((s[r][0]+(s[r+1][0]-s[r][0])*i*i*(3-2*i))*e)}r=c;for(let e=0;e<2;e++)r=r.map((e,t)=>(r[Math.max(0,t-1)]+2*e+r[Math.min(r.length-1,t+1)])/4)};o(),new ResizeObserver(o).observe(t),z(e,(a,o)=>{B(e,1.5);let s=e.clientWidth,c=e.clientHeight,l=e.getBoundingClientRect().top-t.getBoundingClientRect().top,u=Math.max(-6,Math.floor((l-160)/78)),d=Math.min(26,Math.ceil((c+400)/78)+2),f=[];for(let e=0;e<d;e++)f.push(r[L(u+e+6,0,r.length-1)],(u+e)*78-l);let p=(l+c*.58)/78*.17;i+=(p-i)*(1-Math.exp(-o*5)),n({w:s,h:c,dpr:e.width/s,pts:f,a:0,b:d-1.01,from:u,end:t.offsetHeight-l+(s<760?-c*.12:c*.22),head:i,time:F?0:a/1e3,spread:s<760?4:21,count:s<760?9:26,cool:R(`--cool`),warm:R(`--ember`)})})}var H=e=>document.querySelector(e),sr=e=>[...document.querySelectorAll(e)],cr=document.documentElement,U=new URLSearchParams(location.search),W=matchMedia(`(prefers-reduced-motion: reduce)`).matches||U.has(`calm`);cr.classList.toggle(`calm`,W);var G=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),K=(e,t,n)=>{let r=G((n-e)/(t-e));return r*r*(3-2*r)},q=(e,t,n)=>{let r=G((n-e)/(t-e));return r*r*r*(r*(r*6-15)+10)},J=(e,t,n)=>e+(t-e)*n,lr=(e,t)=>1-Math.exp(-t*e),ur=H(`#eye`),dr=H(`#hero`),ei=H(`#pupil`),ti=H(`#beat1`),ni=H(`#beat2`),ri=H(`#ctl`),ii=H(`#open`),ai=H(`.bar`),oi=H(`#slot`),si=H(`#contact`),ci=H(`h1`),Y=U.has(`nogl`)?null:(()=>{try{return de(ur)}catch(e){return console.warn(`No 3D eye:`,e.message),null}})(),li=function(e){let t=document.documentElement,n={y:scrollY,y$:0,to:scrollY,busy:!1},r=scrollY,i=8,a=()=>t.scrollHeight-innerHeight,o=(e,t)=>{n.to=dt(e,0,a()),i=t,n.busy=!0};return e||(addEventListener(`wheel`,e=>{if(e.ctrlKey||e.shiftKey||e.defaultPrevented||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;e.preventDefault();let t=e.deltaY*(e.deltaMode===1?34:e.deltaMode===2?innerHeight*.9:1);o((n.busy?n.to:n.y)+t,Math.abs(t)>=50?7.5:17)},{passive:!1}),document.addEventListener(`click`,e=>{let t=e.target.closest?.(`a[href^="#"]`);if(!t||e.metaKey||e.ctrlKey||e.button)return;let n=document.getElementById(t.hash.slice(1));n&&(e.preventDefault(),history.pushState(null,``,t.hash),o(t.hash===`#top`?0:n.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(n).scrollMarginTop)||0),4.4),t.hash!==`#top`&&(n.tabIndex=-1,n.focus({preventScroll:!0})))})),n.tick=e=>{let t=scrollY;return Math.abs(t-r)>1.5&&(n.y=n.to=r=t,n.y$=0,n.busy=!1),n.busy?(N(n,`y`,n.to,i,e),Math.abs(n.y-n.to)<.15&&Math.abs(n.y$)<4&&(n.y=n.to,n.y$=0,n.busy=!1),scrollTo({top:n.y,behavior:`instant`}),r=scrollY,n.y):(n.y=t,t)},n}(W||!Y),ui=()=>crypto.getRandomValues(new Uint32Array(1))[0],di=U.get(`look`)in a?U.get(`look`):o[0],ea=a[di].css;for(let[e,t]of Object.entries({ink:ea.nightInk,soft:ea.nightSoft,night:ea.night,lit:ea.lit,ember:ea.ember,cool:ea.cool}))cr.style.setProperty(`--`+e,t);cr.style.setProperty(`--still`,`url(/eye-still${di===`teal`?``:`-violet`}.webp)`);var ta=!1,X={vw:1,vh:1,portrait:!1,px:330,cx:0,cy:0,rs:.86,ema:16.7,heroLen:1,contactTop:1e9},Z={x:-1,y:-1,on:0,mx:0,my:0},Q={turn:0,pan:0,ly:0,down:!1,u:0,du:0,rush:0,yaw:0,pitch:0,open:0,dil:0,tdil:0,mask:0,fx:.5,fy:-.12,blink:!1,swapped:!1,at:0,up:0,eyaw:0,epitch:0,sx:0,sy:0,trip:0},na={yaw:.2,pitch:.09},ra=.36,ia=1.5,aa=[.55,-.45],oa=1.2,sa=sr(`[data-float]`).map(e=>({el:e,k:+e.dataset.float,at:0,h:0,last:1e9})),ca=sr(`[data-light]`).map(e=>{let t=e.textContent.trim().split(/\s+/);return e.textContent=``,t.forEach((n,r)=>{let i=document.createElement(`span`);i.textContent=n,i.style.setProperty(`--i`,(r/t.length).toFixed(3)),e.append(i,r<t.length-1?` `:``)}),{el:e,at:0,h:0,last:-1}}),la=sr(`h3,h4,.tell,.join p,.index li,.ih,.intro,.status,.cap,.was p,.now p,summary,.more>div,.say,.g-in,#held-note,.links,.also div,.career li,.sub,.where,.note,footer p`).map(e=>({el:e})),$={el:H(`.who`),dy:0,w:0,h:0};function ua(){X.heroLen=dr.offsetHeight,X.contactTop=si.offsetTop,$.dy=$.el.offsetTop+$.el.offsetHeight/2-X.px,$.w=$.el.offsetWidth/2,$.h=$.el.offsetHeight/2;for(let e of sa)e.el.style.transform=`none`;let e=scrollY;for(let t of[...sa,...ca]){let n=t.el.getBoundingClientRect();t.at=n.top+e,t.h=n.height,t.last=1e9}for(let t of la){let n=t.el.getBoundingClientRect();t.x=n.left+n.width/2,t.y=n.top+e+n.height/2,t.w=n.width/2,t.h=n.height/2}}var da=(e,t)=>{let n=[];for(let r of la)r.h&&r.y+r.h>e-40&&r.y-r.h<e+X.vh+40&&n.push([r.x*t,(r.y-e)*t,r.w*t,r.h*t]);return n};function eo(){if(X.vw=cr.clientWidth,X.vh=innerHeight,X.portrait=X.vw<760,X.px=X.portrait?Math.min(X.vw*.58,X.vh*.3):Math.min(X.vh*.385,X.vw*.25),X.cx=X.portrait?X.vw*.5:X.vw*.41,X.cy=X.vh*(X.portrait?.5:.52),ei.style.setProperty(`--d`,X.px*2+`px`),ua(),Y&&!ta){let e=Math.min(devicePixelRatio||1,1.5);Y.size(Math.round(X.vw*e),Math.round(X.vh*e))}}function to(e){if(!W){for(let t of sa){let n=t.at+t.h/2-e;if(n<-X.vh*.6||n>X.vh*1.6)continue;let r=(n-X.vh*.5)*t.k;Math.abs(r-t.last)>.05&&(t.el.style.transform=`translate3d(0,${r.toFixed(2)}px,0)`,t.last=r)}for(let t of ca){let n=G((X.vh*.9-(t.at-e))/(X.vh*.42+t.h*.6));Math.abs(n-t.last)>.002&&(t.el.style.setProperty(`--p`,n.toFixed(4)),t.last=n)}}}function no(e,t,n,r){let i=1.585,a=i*Math.sin(e),o=-1.585*Math.sin(t)*Math.cos(e),s=i*Math.cos(t)*Math.cos(e)-ia,c=n/Math.max(.05,r-s);return{dx:a*c,dy:-o*c,unit:c}}function ro(e,t,n,r,i,a,o,s){let c=Math.cos(i),l=Math.sin(i),u=Math.cos(a),d=Math.sin(a),f=[l,-d*c,u*c],p=[(e-n)/o,-(t-r)/o,-1],m=[0,0,s+ia],h=(1.55-(m[0]*f[0]+m[1]*f[1]+m[2]*f[2]))/(p[0]*f[0]+p[1]*f[1]+p[2]*f[2]),g=[p[0]*h,p[1]*h,m[2]+p[2]*h];return{x:g[0]*c+g[1]*d*l-g[2]*u*l,y:g[1]*u+g[2]*d,w:[g[0],g[1],g[2]-ia]}}var io=(e,t,n,r)=>{let i=Math.cos(n),a=Math.sin(n),o=Math.cos(r),s=Math.sin(r),c=1.55;return[i*e+a*c,s*a*e+o*t-s*i*c,-o*a*e+s*t+o*i*c-ia]},ao=10;function oo(e,t){if(U.has(`fix`)){X.rs=+U.get(`fix`)||1;return}if(e>160)return;let n=X.lite?.45:.55;X.ema+=(e-X.ema)*.05;let r=X.ema>18.4,i=G(Math.min(Y.gpu?X.rs*Math.sqrt(ao/Y.gpu):1,r?X.rs*.9:1),n,1);Math.abs(i-X.rs)>.02&&(X.rs+=(i-X.rs)*lr(i<X.rs?4:r?0:.6,t)),X.slow=Math.max(0,(X.slow||0)+(X.rs<=n+.03&&(r||Y.gpu>14)?1:-1)),!X.lite&&X.slow>40&&(X.lite=window.__lite=!0,Y.size(ur.width,ur.height,!0))}function so(){if(ta)return;let e=e=>e.getBoundingClientRect().top,t=scrollY<X.heroLen-X.vh*.5?[]:sr(`main :is(h2,h3,h4,p,li,summary)`).map(t=>[t,e(t)]).filter(([,e])=>e>=0);ta=!0,cr.classList.add(`still`),ai.classList.remove(`away`,`solid`);for(let e of[ei,ii,ci])e.removeAttribute(`style`);eo();let n=t.find(([e])=>e.offsetHeight);scrollTo({top:n?scrollY+e(n[0])-n[1]:0,behavior:`instant`})}var co=performance.now(),lo=co;function uo(e){requestAnimationFrame(uo);let t=e-lo,n=G(t/1e3,.001,.05);lo=e;let r=(e-co)/1e3,i=li.tick(n),a=i+X.vh>X.contactTop-X.vh*.5;if(ta)return to(i);let o=ur.width/X.vw,s=Q.u;N(Q,`u`,W?0:G(i/Math.max(1,X.heroLen-X.vh)),11,n),Q.du+=((Q.u-s)/n-Q.du)*lr(10,n),Q.rush=(Q.rush+Q.du*n*1.6)%1e3;let c=Q.u;Math.abs(i-Q.ly)>6&&(Q.down=i>Q.ly,Q.ly=i);let l=i>X.contactTop+X.vh*.2,u=i>X.heroLen-X.vh*.1&&!l;if(ai.classList.toggle(`away`,u&&(Q.down||i>X.contactTop-60)||c>.53&&c<.96&&!u||l&&X.portrait),ai.classList.toggle(`solid`,u),to(i),!Y.ready)return;oo(t,n),!Q.blink&&Q.open<1&&(Q.from??=e+200,Q.open=G((e-Q.from)/1700)),N(Q,`dil`,Q.tdil,5,n),N(Z,`mx`,Z.x,15,n),N(Z,`my`,Z.y,15,n);let d=Z.on&&!W?Z.x/X.vw-.5:0,f=Z.on&&!W?Z.y/X.vh-.5:0,p=[Q.sx,Q.sy,Q.trip];N(Q,`sx`,d*3.1+(W?0:.7*Math.sin(r*.09)),2.6,n),N(Q,`sy`,-f*2.1+(W?0:.5*Math.cos(r*.07)),2.6,n),Q.trip=W?6:i/X.vh*4+15*q(.72,1,c)+r*.22;let m=.034/n,h={vx:X.vw/2*o,vy:X.vh*.46*o,cam:[Q.sx,Q.sy,Q.trip],vel:[(Q.sx-p[0])*m,(Q.sy-p[1])*m,(Q.trip-p[2])*m],amt:1,home:[q(.5,.72,c)*(1-K(X.heroLen-X.vh*.3,X.heroLen+X.vh*1.5,i)),G((c-.55)/.45*.6+Math.max(0,i-X.heroLen+X.vh)/X.vh*.18)],mist:1-.42*K(X.heroLen-X.vh*.6,X.heroLen+X.vh*.6,i),time:r};if(i>X.heroLen-X.vh*1.1&&(h.texts=da(i,o)),a)return es(n,r,h);if(W){let e=G(i/(X.vh*.8));if(ur.style.opacity=Math.abs(1-2*e).toFixed(3),e>.5)return Y.sky(h)}if(c>.988)return Y.sky(h);let g=Math.hypot(Z.x-X.cx,Z.y-X.cy)<X.px*1.02,_=Z.on&&!g&&!W;N(Q,`yaw`,_?G((Z.x-X.cx)/X.vw*.1,-.05,.05):0,4.2,n),N(Q,`pitch`,_?G((Z.y-X.cy)/X.vh*.07,-.03,.03):0,4.2,n);let ee=1.35*X.vh/(X.px/ra),te=q(0,.45,c),v=1-q(.01,.38,c),y=Math.PI*q(.42,.71,c),b=G((y-Q.turn)/n*.014,-.05,.05);Q.turn=y,N(Q,`pan`,b,18,n);let x=q(.735,1,c),ne=q(.52,.74,c),S=J(J(1.35,.62,q(.03,.42,c)),1.02,ne)*X.vh,re=J(ee,.1,te**.85)-.42*q(.26,.54,c)-.95*q(.45,.76,c)+1.02*x,ie=ra+(W?0:.0035*Math.sin(r*1.3)+.0025*Math.sin(r*2.9+1))+Q.dil*.03+.36*q(0,.4,c)-.25*q(.42,.53,c)+.16*x+(1-K(.2,1,Q.open))*.07,C=+!W,ae=na.yaw*v,oe=na.pitch*v,se=(na.yaw+Q.yaw+C*(.007*Math.sin(r*.41)+.004*Math.sin(r*.93+1)))*v,ce=(na.pitch+Q.pitch+C*.006*Math.sin(r*.33+2))*v,le=q(0,.3,c),ue=J(X.cx,X.vw/2,le),de=J(X.cy,X.vh/2,le),w=no(ae,oe,S,re),T=no(se,ce,S,re),E=ue-w.dx,et=de-w.dy,D=E+T.dx,O=et+T.dy,tt=T.unit;Q.mask+=((Z.on&&!g&&c<.2?1:0)-Q.mask)*lr(6,n),Q.mask>.9&&!Q.told&&(Q.seen=(Q.seen||0)+n)>2.5&&(Q.told=!0,H(`#ctl-note`).classList.add(`told`));let k=ro(Z.mx,Z.my,E,et,se,ce,S,Math.max(re,.3)),nt=[k.x,k.y,X.portrait?.2:.235,Q.mask],A=.5,rt=-.12;if(Z.on&&!g&&c<.2&&(A=G(k.x,-.95,.95),rt=G(k.y,-.95,.95)),!Z.on&&!W){let e=r%11/11,t=X.portrait?-Math.PI/2+(e-.45)*.8:(e-.45)*1.1;nt=[Math.cos(t)*.62,Math.sin(t)*.62,.235,K(.16,.3,e)*(1-K(.6,.74,e))*(1-K(.05,.15,c))],X.portrait&&(A=.05,rt=-.55)}N(Q,`fx`,A,5,n),N(Q,`fy`,rt,5,n);let j=io(Q.fx,Q.fy,se,ce),it=[...aa,j[0]*aa[0]+j[1]*aa[1]-j[2]*oa+(1-K(.35,1,Q.open))*.9,oa],M=q(.27,.46,c)*(1-q(.46,.66,c)),at=(X.portrait?0:.2*X.vw)*M,ot=(X.portrait?-.17:-.1)*X.vh*M,st=Math.max(.05,re+2.35),ct=[.5*at/S*st,-.5*ot/S*st],lt=Math.min(1,Math.abs(Q.du)*1.6),ut=q(.56,.72,c),dt=[J(D,X.vw/2,ut),J(O,X.vh*J(.5,.46,x),ut)];Object.assign(h,{vx:dt[0]*o,vy:dt[1]*o,amt:(1-.92*q(.05,.28,c))*(1-ut)*K(.3,1,Q.open)+ut,texts:c<.08?[[D*o,(O+$.dy)*o,$.w*o,$.h*o]]:null}),Y.render({cx:E*o,cy:et*o,px:D*o,py:O*o,focal:S*o,dist:re,rp:ie,yaw:se,pitch:ce,yaw0:ae,pitch0:oe,unit:tt*o,mask:nt,focus:it,sky:h,ap:.66*(1-q(.03,.32,c))+.74*ne*(1-x),blur:.0105,zoom:.09*lt*K(.02,.2,c)*(1-K(.44,.53,c)*(1-x)),pan:Q.pan,turn:y,back:K(.475,.53,c),rush:Q.rush,shear:[(T.dx+at*.5)/S,-(T.dy+ot*.5)/S],cam:ct,fx:(D+at)*o,fy:(O+ot)*o,inner:c>.004&&c<.88?.95*q(0,.26,c)-.62*q(.56,.74,c)-.33*q(.74,.87,c):0,open:q(0,1,Q.open),skin:0,lid:[D*o,O*o,X.vw*1.02*o,X.vh*.66*o],ball:5,scl:.055,well:[S*.135/st*o,.55,K(.04,.18,c)*(1-K(.47,.53,c))],cornea:1-K(0,.14,c),vig:.6*(1-K(.2,.5,c)),gain:1.55,rs:X.rs,lod:X.lite||c>.32?2:1,time:r});let P=1-K(.008,.085,c),F=K(.5,1,Q.open);ei.style.transform=`translate3d(${(D-X.px).toFixed(2)}px,${(O-X.px).toFixed(2)}px,0) scale(${(1+q(0,.18,c)*.8).toFixed(4)})`;let I=78+32*q(.15,1,Q.open);Math.abs(I-(Q.wide||0))>.02&&(ci.style.fontStretch=I.toFixed(2)+`%`,Q.wide=I),ei.style.opacity=P*F,ei.style.visibility=P<.02?`hidden`:``,ri.style.opacity=ii.style.opacity=P*K(.8,1,Q.open),ri.style.visibility=ii.style.visibility=P<.02?`hidden`:``,ti.style.opacity=K(.29,.38,c)*(1-K(.465,.525,c)),ti.style.transform=`translate3d(0,${((1-q(.27,.42,c))*34-q(.45,.55,c)*44).toFixed(2)}px,0)`,ni.style.opacity=K(.665,.75,c)*(1-K(.88,.955,c)),ni.style.setProperty(`--d`,X.vh*.74*(X.portrait?.62:1)+`px`),ni.style.transform=`translate3d(0,-50%,0) scale(${(.9+.1*q(.64,.8,c)+.9*q(.76,1,c)**1.3).toFixed(4)})`}function es(e,t,n){let r=oi.getBoundingClientRect(),i=ur.width/X.vw;if(r.top>X.vh*1.05)return Y.sky(n);let a=Math.min(r.width/3.35,r.height/2.1),o=r.left+r.width/2,s=r.top+r.height/2,c=Z.on?Z.x-o:-.18*X.vw*Math.sin(t*.23),l=Z.on?Z.y-s:0,u=Z.on&&Math.hypot(c,l)<a*1.02,d=u?.25:1;N(Q,`eyaw`,W?0:G(c/X.vw*.55,-.29,.22)*d,5.5,e),N(Q,`epitch`,W?0:G(l/X.vh*.36,-.13,.15)*d,5.5,e);let f=Q.eyaw,p=Q.epitch,m=X.vh*2,h=m/a,g=no(f,p,m,h),_=o+g.dx,ee=s+g.dy,te=g.unit;Q.mask+=(+!!u-Q.mask)*lr(6,e);let v=ro(Z.mx,Z.my,o,s,f,p,m,h),y=io(.3,0,f,p),b=t%6.7,x=W?0:Math.max(0,1-Math.abs(b-.13)/.13),ne=K(X.vh*.95,X.vh*.42,r.top),S=G((.93-p*.55+Q.dil*.05)*ne*K(0,1,Q.open)*(1-x*x*(3-2*x)));Y.render({cx:o*i,cy:s*i,px:_*i,py:ee*i,focal:m*i,dist:h,unit:te*i,yaw:f,pitch:p,yaw0:0,pitch0:0,sky:n,rp:.33+.004*Math.sin(t*1.3)+Q.dil*.13,mask:[v.x,v.y,.3,Q.mask],focus:[0,0,-y[2]*oa,oa],ap:.5,blur:.006,zoom:0,pan:0,turn:0,back:0,rush:0,shear:[0,0],cam:[0,0],fx:0,fy:0,open:S,skin:1,lid:[o*i+g.dx*i*.05,s*i+g.dy*i*.1,a*1.7*i,a*.86*i],ball:2,scl:.62,well:[1,0,0],inner:0,cornea:1,vig:0,gain:1.45,lod:X.lite?3:2,rs:X.rs,time:t})}var ts=()=>dispatchEvent(new CustomEvent(`iris`,{detail:window.__photo=Y.snapshot()})),ns=[],rs=!1,is=0,as=Y&&new Worker(new URL(`/assets/iris-worker-Di4TNt7s.js`,``+import.meta.url),{type:`module`}),os=e=>as.postMessage({id:++is,seed:e});function ss(){if(Q.blink||ta)return;Q.blink=!0,Q.swapped=!1,Q.at=performance.now();let e=()=>{let t=performance.now()-Q.at;Q.swapped?Q.open=Q.up?G((performance.now()-Q.up)/760):0:(Q.open=G(1-t/190),Q.open===0&&(Q.swapped=!0,(rs=!ns.length)||(Y.load(ns.shift()),ts(),os(ui())),Q.up=performance.now())),Q.swapped&&Q.open===1?(Q.blink=!1,Q.up=0):requestAnimationFrame(e)};e()}if(cr.classList.toggle(`still`,!Y),function(e){if(document.documentElement.classList.contains(`still`)){rr();return}let t=P(`#field`),n=Math.min(devicePixelRatio||1,3),r=Math.round(t.parentElement.clientWidth*n);t.style.height=Math.ceil(un/r)/n+`px`;let i=[ar,ln,or,dn,nr,rr,ir],a=window.requestIdleCallback||(e=>setTimeout(e,60)),o=()=>{let t=i.shift();t&&!document.documentElement.classList.contains(`still`)&&a(()=>{t(),setTimeout(o,e?260:0)},{timeout:500})};if(e)setTimeout(o,2300);else for(;i.length;)i.shift()()}(Y&&scrollY<innerHeight*.5&&!U.has(`open`)),eo(),addEventListener(`resize`,eo),Y){Y.setEye(di),ur.addEventListener(`webglcontextlost`,so),as.onerror=()=>{Y.ready||so()},as.onmessage=({data:e})=>{ta||(Y.ready?(ns.push(e.d),rs&&ss()):(Y.load(e.d),ts(),H(`#n-strands`).textContent=Y.strands.toLocaleString(`en-US`),setTimeout(()=>os(ui()),4200)))},os(U.has(`seed`)?parseInt(U.get(`seed`),36):ui()),(U.has(`open`)||scrollY>X.vh*.2||W)&&(Q.open=1),Q.u=W?0:G(scrollY/Math.max(1,X.heroLen-X.vh)),new ResizeObserver(ua).observe(document.body),document.fonts.ready.then(ua),addEventListener(`pointermove`,e=>{Z.on||(Z.mx=e.clientX,Z.my=e.clientY,Z.mx$=Z.my$=0),Z.x=e.clientX,Z.y=e.clientY,Z.on=1},{passive:!0}),cr.addEventListener(`pointerleave`,()=>{Z.on=0}),H(`#another`).addEventListener(`click`,ss);for(let e of sr(`[data-dilate]`))e.addEventListener(`pointerenter`,()=>{Q.tdil=1}),e.addEventListener(`pointerleave`,()=>{Q.tdil=0});requestAnimationFrame(uo),window.__eye={eye:Y,V:Q,S:X,P:Z,scroll:li}}