import{$u as e,Md as t,Mu as n,Nd as r,Pd as i,Us as a,Ws as o,Xu as s,Zu as c,ad as l,ju as u,qu as d,xd as f}from"./index-DW9uhtBW.js";import{r as p}from"./cup-DPMSZhQ5.js";var{min:m,max:h,random:g,sin:_,cos:v}=Math,y=new r,b=new r,x={transparent:!0,depthWrite:!1,blending:5,blendSrc:201,blendDst:205,blendSrcAlpha:200,blendDstAlpha:201,forceSinglePass:!0},S=.46,C=.225,w=44,T=26,E=3200,D=150;function O(){let e=[],t=[];for(let t=0;t<=w;t++)for(let n=0;n<=T;n++)e.push(t/w,n/T,0);for(let e=0;e<w;e++)for(let n=0;n<T;n++){let r=e*27+n;t.push(r,r+1,r+27,r+1,r+27+1,r+27)}let r=new n;return r.setAttribute(`position`,new u(new Float32Array(e),3)),r.setIndex(t),r}function k(t,n){let r=new s,i=new Float32Array(t*8);for(let e=0;e<t;e++)i.set(n(e),e*8);r.setAttribute(`position`,new u(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3)),r.setIndex([0,1,2,0,2,3]);let a=new c(i,8);return r.setAttribute(`a0`,new e(a,4,0)),r.setAttribute(`a1`,new e(a,4,4)),r.instanceCount=t,r}var A=`
uniform vec3 _From,_Ahead,_Side;uniform vec4 _T;uniform vec2 _Seed;
uniform vec4 _Man[4];
uniform float _Ground,_Rise,_Much,_Thick,_Far[10];
bool stopped(float u,vec3 p){vec2 d=p.xz-_From.xz;float f=_Far[int(clamp(u,0.,1.)*9.+.5)];return dot(d,d)>f*f||p.y<_Ground;}
float lobe(float u){float e=_Seed.x;return .11*sin(u*15.+e)+.08*sin(u*27.+e*2.7)+.06*sin(u*43.+e*5.1);}
vec3 there(float u,float s,float t){
float x=(u-.5)*2.,edge=1.-pow(abs(x),2.6),f=lobe(u)*(1.-s);
float a=x*_T.z*(1.-.62*s)+.05*sin(s*9.+_Seed.y),v=_T.y*(1.-.46*s)*(.80+.20*edge+f);
vec3 d=normalize(_Ahead*cos(a)+_Side*sin(a)+vec3(0.,_Rise-.10*s+.075*sin(u*7.+_Seed.y)*(1.-s)-.07*x*x,0.));
vec3 o=_From+_Side*x*.036*(1.-.4*s)+vec3(0.,.008*(1.-s),0.);
vec3 p=o+d*v*t;p.y-=4.9*t*t*.82;return p;
}
float free_(vec3 p){for(int i=0;i<4;i++){vec4 m=_Man[i];if(m.z<=0.)continue;vec3 d=p-vec3(m.x,p.y,m.y);if(dot(d,_Ahead)>-.13&&abs(dot(d,_Side))<.20&&p.y-_Ground<m.z)return 0.;}return 1.;}`,j=a+A+`varying vec3 vSite,vFace,vAcross;varying vec4 vAt;
void main(){
float u=position.x,s=position.y,t=max(0.,_T.x-s*_T.w);vec3 p=there(u,s,t),a=there(min(1.,u+.01),s,t)-there(max(0.,u-.01),s,t),b=there(u,min(1.,s+.02),max(0.,t-.02*_T.w))-there(u,max(0.,s-.02),t+.02*_T.w);
p+=.02*min(t*4.,1.)*vec3(sin(u*21.+s*8.),sin(u*17.+s*13.+2.),sin(u*25.-s*6.));
vSite=p;vAcross=normalize(a+vec3(1e-7,0.,0.));vFace=normalize(cross(a,b)+vec3(0.,0.,1e-7));vAt=vec4(u,s,_T.x-s*_T.w,1.);
gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);
}`,M=`vec4 thin(vec3 l,float much){return vec4(mix(vec3(.77,.235,.056),vec3(.23,.040,.013),much)*l,mix(.17,.92,much));}`,N=o+p+M+`varying vec3 vSite,vFace,vAcross;varying vec4 vAt;uniform vec4 _T;uniform vec2 _Seed;uniform vec3 _From;uniform float _Ground,_Much,_Far[10];
#define _Start _From
bool stopped(float u,vec3 p){vec2 d=p.xz-_From.xz;float f=_Far[int(clamp(u,0.,1.)*9.+.5)];return dot(d,d)>f*f||p.y<_Ground;}
float cords(vec2 q){return max(1.-smoothstep(.0,.17,abs(soft(q*vec2(2.,1.))-.5)),.62-.62*smoothstep(.0,.15,abs(soft(q*vec2(5.3,2.1)+5.)-.5)));}
void main(){
if(vAt.z<=0.||vAt.w<.99||dot(_Clip,vec4(vSite,1.))<0.||stopped(vAt.x,vSite))discard;
float u=vAt.x,s=vAt.y,t=vAt.z,e=_Seed.x;
vec2 q=vec2(u*7.+e,s*2.1+e);q+=.8*(vec2(soft(q*1.9+3.),soft(q.yx*2.3+8.))-.5);
float cord=cords(q),lean=(cords(q+vec2(.045,0.))-cord)*1.5;
float streak=soft(vec2(u*34.+e,s*2.2+e))*.6+soft(vec2(u*83.+e,s*4.+3.))*.4,round_=soft(vec2(u*11.+e*3.,s*6.+e));
float edge=min(min(u,1.-u)*7.,1.),eaten=(t-.03)*3.8-s*1.05;
float hold=.30+.42*cord+streak*.40+round_*.35+edge*.22-.45-1.1*(1.-_Much)-max(0.,eaten)-1.1*smoothstep(.17,.47,t);
hold-=1.2*smoothstep(.35,1.9,length(vSite-_Start))+.9*(1.-smoothstep(0.,1.,edge+.6*(streak-.5)));
float w=max(.02,fwidth(hold)),stands=smoothstep(0.,w*2.,hold);if(stands<.02)discard;
vec3 v=normalize(_WorldSpaceCameraPos-vSite),n=normalize(vFace);if(dot(n,v)<0.)n=-n;
n=normalize(n-normalize(vAcross)*lean);
float lip=1.-smoothstep(w,.09+2.*w,hold),much=clamp(.02+.50*cord*cord+.26*streak*streak+.40*lip+.30*(1.-smoothstep(0.,.10,t))+.26*s,0.,.95);
vec4 c=thin(mix(lit(vSite,n),lit(vSite,-n),.45),much);float a=c.a*stands*mix(.30,1.,smoothstep(.04,.55,much));
float gleam=smoothstep(.86,.97,dot(n,normalize(vec3(.1,.86,0.)+v*.55)))*.22*cord;gl_FragColor=vec4((c.rgb+gleam*lit(vSite,vec3(0.,1.,0.)))*a,a);
}`,P=a+A+`attribute vec4 a0,a1;uniform float _Burst;varying vec3 vSite,vSide,vAlong;varying vec3 vAt;varying float vMuch;
vec3 jit(float k){return fract(sin(vec3(k*12.9,k*78.2,k*37.7))*43758.5)-.5;}
void main(){
vec3 A,B;float r=a0.w*_Thick,on=1.,t;
if(_Burst<.5){
float s=a0.y;t=_T.x-s*_T.w;float tb=mix(.035,.21,s)+.09*a1.y*a1.y,k=1.-smoothstep(tb,tb+.12+.16*a1.x,t);
vec3 j=jit(a0.z),drift=j*vec3(.95,.80,1.25)*max(0.,t-.04)*(.40+.75*(1.-s));
A=there(a0.x,s,max(0.,t))+drift;B=there(clamp(a0.x+a1.z*.02,0.,1.),s+a1.w*.10,max(0.,t-a1.w*.10*_T.w))+drift*.92;
r*=mix(1.18,.62,k);B=mix(A,B,max(.10,k)*smoothstep(0.,.06,t));
on=step(0.,t)*smoothstep(.0,.05,t-.01)*free_(A)*(stopped(a0.x,A)?0.:1.)*step(a0.z,99.*_Much)*mix(.55,1.,smoothstep(.04,.10,t-s*.16));
}else{
int i=int(floor(a0.x*4.));vec4 m=_Man[i];t=m.w-.05*a1.y;vec3 j=jit(a0.z),k=jit(a0.z+3.1);float x=(a0.y-.5)*2.;
vec3 o=vec3(m.x,_Ground+m.z*(.42+.42*fract(a0.z*7.3)),m.y)-_Ahead*.15+_Side*x*.19;
vec3 v=_Side*(x*1.7+j.x*1.1)-_Ahead*(.35+1.1*abs(j.y))+vec3(0.,.5+1.9*(j.z+.35),0.);v*=.6+.8*a1.x;
float tt=max(0.,t);A=o+v*tt;A.y-=4.9*tt*tt;float d=.030*a1.w*(1.-smoothstep(.07,.20+.1*a1.x,tt)),t2=max(0.,tt-d);B=o+v*t2;B.y-=4.9*t2*t2;
on=step(0.,t)*step(.001,m.z)*step(_Ground,A.y)*step(a0.z,99.*(.35+.65*_Much))*step(m.w,1.2);
}
vec3 a=(modelMatrix*vec4(A,1.)).xyz,b=(modelMatrix*vec4(B,1.)).xyz,toward=normalize(cameraPosition-a),d=b-a;d-=toward*dot(d,toward);float L=length(d);
vec3 along=L>1e-5?d/L:normalize(cross(toward,vec3(.3,.9,.2))),side=cross(toward,along);r*=on;
float px=length(a-cameraPosition)*.00085;vMuch=min(1.,r/max(px,1e-6));r=max(r,px*step(1e-6,r));
float y=mix(-r,L+r,position.y);vec3 p=a+along*y+side*(position.x*r);
vAt=vec3(position.x,y/max(r,1e-6),L/max(r,1e-6));vSite=p*vec3(1.,1.,-1.);vSide=side*vec3(1.,1.,-1.);vAlong=along*vec3(1.,1.,-1.);
gl_Position=r>0.?projectionMatrix*viewMatrix*vec4(p,1.):vec4(2.,2.,2.,1.);
}`,F=o+p+M+`varying vec3 vSite,vSide,vAlong;varying vec3 vAt;varying float vMuch;
void main(){
if(dot(_Clip,vec4(vSite,1.))<0.)discard;
float y=vAt.y-clamp(vAt.y,0.,vAt.z),u=vAt.z>.01?clamp(vAt.y/vAt.z,0.,1.):0.,neck=mix(1.,mix(1.,.20+.80*pow(abs(2.*u-1.),2.4),smoothstep(1.,5.,vAt.z))*mix(1.,.62,u),smoothstep(.5,3.,vAt.z)),q=length(vec2(vAt.x,y)/neck),w=fwidth(q);if(q>1.)discard;
float z=sqrt(max(0.,1.-q*q));vec3 v=normalize(_WorldSpaceCameraPos-vSite),n=normalize(vSide*vAt.x/neck+vAlong*y/neck+v*z);
float through=.5-.5*n.y;vec4 c=thin(mix(lit(vSite,n),lit(vSite,-n),.55),clamp(.34+.46*z-.30*through,0.,1.));
float a=mix(.44,.80,z)*(1.-smoothstep(1.-1.5*w,1.,q))*mix(.35,1.,vMuch);
float gleam=smoothstep(.90,.97,dot(n,normalize(vec3(.1,.86,0.)+v*.55)))*.30;gl_FragColor=vec4((c.rgb*(.85+.45*through)+gleam*lit(vSite,vec3(0.,1.,0.)))*a,a);
}`,I=class{mesh=new d;u;t=-1;parts;constructor(e){this.u={_From:{value:new r},_Ahead:{value:new r(0,0,1)},_Side:{value:new r(1,0,0)},_T:{value:new i},_Seed:{value:new t},_Man:{value:Array.from({length:4},()=>new i)},_Ground:{value:0},_Rise:{value:C},_Much:{value:1},_Thick:{value:1},_Far:{value:Array(10).fill(99)}};let n=(t,n,r,i,a,o)=>{let s=new l(t,new f({name:n,...x,side:2,vertexShader:r,fragmentShader:i,uniforms:{...e,...this.u,_Burst:{value:a}}}));return s.frustumCulled=!1,s.visible=!1,s.renderOrder=o,this.mesh.add(s),s},a=g;this.parts=[n(O(),`整杯`,j,N,0,14),n(k(E,e=>{let t=Math.floor(e/5),n=e=>{let n=_(t*e+1.7)*43758.5;return n-Math.floor(n)};return[h(0,m(1,.5+.5*(n(12.9)+n(78.2)-1)*1.02+.012*(a()-.5))),m(1,n(37.7)**2.1*.9+e%5*.045+.02*a()),a()*99,9e-4+.006*a()**3.1,a(),a(),a()*2-1,.35+.65*a()]}),`整杯的絲`,P,F,0,15),n(k(600,e=>[(Math.floor(e/D)+.5)/4,a(),a()*99,.001+.0054*a()**2.6,a(),a(),0,.3+.7*a()]),`濺起來的`,P,F,1,15)]}go(e,t,n,r,i,a=S,o=0,s=C,c=1,l=1){let{u}=this;this.t=0,u._From.value.copy(e),u._Ahead.value.copy(t).setY(0).normalize(),u._Side.value.set(u._Ahead.value.z,0,-u._Ahead.value.x),u._T.value.set(0,r/a,n,.17),u._Seed.value.set(g()*30,g()*30),u._Ground.value=o,u._Rise.value=s,u._Much.value=c,u._Thick.value=l,u._Far.value.fill(99),u._Man.value.forEach((e,t)=>{let n=i[t];e.set(n?.x??0,n?.z??0,n?.tall??0,-9)});for(let e of this.parts)e.visible=!0}leaves(e){this.u._From.value.copy(e)}there(e,t,n,r){let{_From:{value:i},_Ahead:{value:a},_Side:{value:o},_T:{value:s},_Seed:{value:c},_Rise:{value:l}}=this.u,u=(e-.5)*2,d=1-Math.abs(u)**2.6,f=(.11*_(e*15+c.x)+.08*_(e*27+c.x*2.7)+.06*_(e*43+c.x*5.1))*(1-t),p=u*s.z*(1-.62*t)+.05*_(t*9+c.y),m=s.y*(1-.46*t)*(.8+.2*d+f);return b.copy(a).multiplyScalar(v(p)).addScaledVector(o,_(p)),b.y+=l-.1*t+.075*_(e*7+c.y)*(1-t)-.07*u*u,b.normalize(),r.copy(i).addScaledVector(o,u*.036*(1-.4*t)).addScaledVector(b,m*n),r.y+=.008*(1-t)-4.018*n*n,r}static rise(e,t,n=S){return(t+4.018*n*n)/h(.3,e)}ends(e,t){let n=this.u._Far.value;n[e]=m(n[e],t)}shift(e){this.u._From.value.z+=e;for(let t of this.u._Man.value)t.y+=e}meets(e){let t=this.u._Man.value[e];t&&(t.w=0)}spill(e,t,n,i,a,o,s=S){let c=n.clone().setY(0).normalize(),l=new r(c.z,0,-c.x),u=a/s*.98;for(let n=0;n<9;n++){let n=(g()+g()-1)*i*1.05,r=u*(.42+.5*g());b.copy(c).multiplyScalar(v(n)*r).addScaledVector(l,_(n)*r),b.y=r*(.16+.2*g()),e.string(y.copy(t).addScaledVector(b,.01*g()),b,3+Math.floor(4*g()),1.3,`betel`,-1,o)}for(let n=0;n<110;n++){let n=(g()+g()-1)*i*1.2,r=u*(.35+.75*g());b.copy(c).multiplyScalar(v(n)*r).addScaledVector(l,_(n)*r),b.y=r*(.08+.36*g()),e.add(y.copy(t).addScaledVector(b,.02*g()),b,g()<.06?1+3*g():g()<.1?.3:0,`betel`,-1,0,o,9e-4+.0032*g()**2.4)}}step(e){if(this.t<0)return;this.t+=e,this.u._T.value.x=this.t;let t=!1;for(let n of this.u._Man.value)n.w>=0&&(n.w+=e,t||=n.w<1.2);this.parts[0].visible=this.t<.45,this.t>1.3&&!t&&this.stop()}stop(){this.t=-1;for(let e of this.parts)e.visible=!1}},L={onset:.042,clips:{lens2:[.04,.43,0],ptui1:[.52,.21,0],ptui2:[.78,.54,0],ptui3:[1.37,.51,0],cup1:[1.93,.42,0],cup2:[2.4,.5,0],cup3:[2.95,.34,0],coat2:[3.34,.359,0],coat3:[3.7487,.4,0],wave1:[4.1987,.85,0],wave2:[5.0987,.8,0],wave3:[5.9487,1,0],soak1:[6.9987,.58,0],soak2:[7.6287,.95,0],swing1:[8.6287,.45,0],slosh1:[9.1287,.42,0],slosh2:[9.5987,.42,0],slosh3:[10.0687,.42,0],drip1:[10.5387,.36,0],drip2:[10.9487,.2,0],chew1:[11.1987,.3,0],chew2:[11.5487,.23,0],chew3:[11.8287,.33,0],chew4:[12.2087,.42,0],gulp1:[12.6787,.46,0]}};export{M as a,x as i,I as n,F as o,S as r,k as s,L as t};