import{Gi as e,Mu as t,Nd as n,Ni as r,_i as i,ad as a,di as o,hi as s,ju as c,ku as l,lc as u,pa as d,xd as f,xi as p}from"./index-DW9uhtBW.js";import{_ as m}from"./steam-C68jQ4jJ.js";var{PI:h,cos:g,sin:_}=Math,v=.875,y={x:.8175,low:.158,high:1.884,across:18,up:18},b={y0:1.987,y1:2.365,z:-.085},x={z:-.03,y:2.38,plates:[.19,.28,.37],arms:8,first:13},S={x:.905,y:.99,wide:.335,high:.764,z:.04},C=[d(2,p.end),d(2,i.u0)],w=[1,.01,.012],T=[.01,1,.09],E=[.004,.05,1],D=[.1,1,.012],O=()=>new f({name:`Neon`,transparent:!0,depthWrite:!1,side:2,blending:5,blendSrc:201,blendDst:205,uniforms:{_T:{value:0},_Lit:{value:1}},vertexShader:`
attribute vec4 axis,kind;attribute vec3 tone;varying vec3 vEye,vTone,vAt,vFrom;varying vec2 vQ;varying vec4 vKind,vAxis;uniform float _T,_Lit;
const float FLOOR=${s.toFixed(4)};
float lit(float i){
if(i<.5)return 1.;
if(i<99.5)return step(mod(i-floor(_T/.30),4.),.5);
if(i<199.5){float t=mod(_T/.24,8.),k=i-100.;return step(k,t)*step(t,6.)*(t>4.&&t<4.6?0.:1.);}
float t=mod(_T,9.),k=i-200.;return t>6.4&&t<8.?step(.4,fract(t/.8)):step(k*.9,t)*step(t,8.6);
}
void main(){
vec3 E=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz,C=position,e=E;
float k=kind.x;bool below=k==1.||k==2.;if(below)e.y=2.*FLOOR-E.y;
float on=lit(kind.y)*_Lit;
vKind=vec4(k,on,kind.zw);vAxis=axis;vTone=tone;vQ=uv;vFrom=E;float near=.004;vec4 at;
if(k==1.){
vec3 P=C;P.y=2.*FLOOR-P.y;at=modelViewMatrix*vec4(P,1.);at.xy+=uv*axis.x;vEye=e-C;vAt=(inverse(modelViewMatrix)*at).xyz;
}else if(k==2.){
vec3 P=C;P.y=2.*FLOOR-P.y;at=modelViewMatrix*vec4(P,1.);vAt=P;vEye=vec3(1.,e.y-C.y,abs(e.x-C.x));
}else if(k>=5.){
at=modelViewMatrix*vec4(C,1.);vEye=E-C;vAt=C;
if(k==6.)vTone=lit(100.)*vec3(.004,.05,1.)+lit(101.)*vec3(1.,.012,.012)+lit(102.)*vec3(.01,.8,.08);
}else{at=modelViewMatrix*vec4(C,1.);vEye=E-C;vAt=C;near=k==0.?.012:k==3.?.05:.004;}
gl_Position=projectionMatrix*at;
vec4 z=at;if(below){if(E.y<FLOOR+.1)gl_Position=vec4(2.,2.,2.,1.);vec3 r=vAt-E;z=modelViewMatrix*vec4(E+r*((FLOOR+.004-E.y)/min(r.y,-.01)),1.);}else z.xyz*=1.-near/max(length(z.xyz),.3);
z=projectionMatrix*z;gl_Position.z=gl_Position.w*z.z/z.w;
if(k==4.?on>.99:on<.004)gl_Position=vec4(2.,2.,2.,1.);
}`,fragmentShader:`
varying vec3 vEye,vTone,vAt,vFrom;varying vec2 vQ;varying vec4 vKind,vAxis;uniform float _Lit;
const float FLOOR=${s.toFixed(4)};
float grain(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 a=fract(sin(vec4(0.,1.,57.,58.)+dot(i,vec2(1.,57.)))*43758.5453);return mix(mix(a.x,a.y,f.x),mix(a.z,a.w,f.x),f.y);}
vec2 odd(vec2 i){return fract(sin(vec2(dot(i,vec2(12.99,78.23)),dot(i,vec2(39.35,11.14))))*43758.5453);}
float hides(float l){l=1.-min(l,1.);return 1.-l*l;}
float stone(vec2 p,out vec2 tilt){
vec2 u=p/.30,i=floor(u),e=(.5-abs(fract(u)-.5))*.30,w=fwidth(p)*.7+.0004;vec2 cut=1.-smoothstep(vec2(.0028),.0028+2.*w,e);tilt=odd(i)-.5;
return (.86+.28*mix(grain(p*230.),grain(p*95.+7.),.5))*(1.-.85*max(cut.x,cut.y)*min(1.,.010/max(w.x,w.y)))*(.80+.40*odd(i+3.7).x);
}
void main(){
vec3 c=vec3(0.);float a=0.,on=vKind.y;int k=int(vKind.x+.5);vec3 v=normalize(vEye);
vec2 tilt=vec2(0.);vec3 to=vAt-vFrom;vec2 vOn=vFrom.xz+to.xz*((FLOOR-vFrom.y)/min(to.y,-.01));
float flat_=pow(1.-abs(v.y),3.);
if(k==1||k==2){
if(abs(vOn.x+sign(vOn.y)*${((i.w0+i.w1)/2).toFixed(3)})<${((i.w1-i.w0)/2).toFixed(3)}&&abs(vOn.y)>${C[0].toFixed(3)}&&abs(vOn.y)<${C[1].toFixed(3)})discard;
vec2 q=to.xz+vec2(1e-5),m=(-vFrom.xz)/q,h=vec2(${e.x1.toFixed(3)},${e.z1.toFixed(3)})/abs(q);if(max(m.x-h.x,m.y-h.y)<min(1.,min(m.x+h.x,m.y+h.y))&&min(m.x+h.x,m.y+h.y)>0.)discard;
float qq=dot(q,q);${r.filter(e=>Math.abs(e.z)===8&&Math.abs(e.x)<4).map(e=>`m=vec2(${e.x.toFixed(2)},${e.z.toFixed(2)})-vFrom.xz;if(length(m-q*clamp(dot(m,q)/qq,0.,1.))<${(e.r-.02).toFixed(2)})discard;`).join(``)}
}
if(k==0){
vec2 n=vKind.zw,P=vAxis.xy,i=clamp(floor(vQ/P+n*.5),vec2(0.),n-1.),at=(i+.5-.5*n)*P,w=max(abs(vQ)-(n*.5-.5)*P,0.);
float R=vAxis.z,d=length(vQ-at),px=max(fwidth(vQ.x),fwidth(vQ.y)),r=max(R,.62*px),body=smoothstep(r+.6*px,r-.6*px,d)*min(1.,1.3*R/r),far=length(w),W=vAxis.w;
float air=(.62*exp(-far/(W*.12))+.20*exp(-far/(W*.34)))*smoothstep(W,W*.35,far)+.30*exp(-d/(R*1.1))*step(far,W*.3);
c=vTone*air*1.15;a=hides(air*.75);c=mix(c,vTone*2.0+vec3(.10),body);a=mix(a,1.,body);c+=(vec3(1.9)+vTone)*smoothstep(R*.80,R*.10,d)*min(1.,R/(.8*px))*body;
c*=on;a*=on;
}else if(k==1){float r=length(vQ);if(r>1.)discard;float f=exp(-r*r*3.4)*smoothstep(1.,.5,r)*stone(vOn,tilt)*(.14+.42*flat_)*on*vAxis.y;c=vTone*f;a=.15*f;}
else if(k==2){
vec2 w=abs(vQ)-vKind.zw;float f=smoothstep(.22,-.14,max(w.x,w.y))*(.06+.40*flat_)*stone(vOn,tilt)*on;c=vTone*f;a=.4*f;
}else if(k==3){
vec2 w=max(abs(vQ)-vKind.zw,0.);float far=length(w),W=vAxis.w,f=far<=0.?.035:(.16*exp(-far/(W*.16))+.075*exp(-far/(W*.5)))*smoothstep(W,W*.3,far);f*=on*vAxis.x;c=vTone*f;a=hides(f*.6);
}else if(k==4){vec2 e=smoothstep(vec2(0.),vec2(.004),vKind.zw-abs(vQ));a=.93*e.x*e.y*(1.-on);c=vec3(.0022,.0040,.0026)*a;}
else{float r=length(vQ);if(r>1.)discard;float f=pow(1.-r*r,2.)*_Lit;if(k==5){c=vTone*f*stone(vAt.xz,tilt);a=.05*f;}else{c=vTone*f*.26;a=.30*f*max(vTone.r,max(vTone.g,vTone.b));}}
if(max(a,max(c.r,max(c.g,c.b)))<.003)discard;
gl_FragColor=vec4(c,a);
}`}),k=class{world;piece;mat=O();constructor(e){this.world=e,this.make()}async make(){let e=[],r=[],i=[],d=[],f=[],p=[],C=new l,O=m(1,0,0).sub(m(0,0,0)),k=m(0,0,1).sub(m(0,0,0)),A=new n(0,1,0),j=(t,n,a,o,s=[0,0,0,0],c=[1,1,1],l=!0,u=O,m=A,h=!1)=>{let g=e.length/3;for(let[p,g]of[[-1,-1],[1,-1],[1,1],[-1,1]]){let _=t.clone();h||_.addScaledVector(u,p*n).addScaledVector(m,g*a),C.expandByPoint(_),e.push(_.x,_.y,_.z),r.push(l?p*n:p,l?g*a:g),i.push(...s),d.push(...o),f.push(...c)}p.push(g,g+1,g+2,g,g+2,g+3)},M=(e,t,n,r,i)=>j(e,1,1,[1,r,0,0],[t,n,0,0],i,!1,O,A,!0),{x:N,low:P,high:F,across:I,up:L}=y,R=[];for(let e=0;e<L;e++)R.push([-N,P+(F-P)*e/L]);for(let e=0;e<I;e++)R.push([-N+2*N*e/I,F]);for(let e=0;e<L;e++)R.push([N,F-(F-P)*e/L]);for(let e=0;e<I;e++)R.push([N-2*N*e/I,P]);let z=[];for(let e=0;e<x.arms;e++){let t=(x.first+(180-2*x.first)*e/(x.arms-1))*h/180,n=O.clone().multiplyScalar(g(t)).addScaledVector(A,_(t)),r=O.clone().multiplyScalar(-_(t)).addScaledVector(A,g(t));x.plates.forEach((e,t)=>z.push([m(0,x.y,x.z-.0095).addScaledVector(n,e),n,r,t]))}let B=[[0,0],[0,1],[1,0],[1,1]].map(([e,t])=>({at:m(S.x+S.wide*(.26+.48*e),S.y+S.high*(t?.252:.752),S.z-.003),w:S.wide*.225,h:S.high*.236}));j(m(0,0,-.5).setY(s+.003),1.25,1.35,[5,0,0,0],[0,0,0,0],[.02,.012,.013],!1,O,k),j(m(0,(b.y0+b.y1)/2,b.z),1.115,.43,[2,0,v,.19],[0,0,0,0],[.02,.4,.32]),j(m(S.x+S.wide/2,S.y+S.high/2,S.z),S.wide/2+.24,S.high/2+.24,[2,0,S.wide/2,S.high/2],[0,0,0,0],[.05,.6,.01]),R.forEach(([e,t],n)=>{t<.9&&M(m(e,t,-.012),.055+.05*t,1.1,n+1,w)}),z.forEach(([e,,,t])=>M(e,.17,.8,100+t,[E,w,T][t])),B.forEach(({at:e,w:t,h:n},r)=>j(e,t,n,[4,200+r,t,n])),B.forEach(({at:e,w:t,h:n},r)=>j(e,t+.12,n+.12,[3,200+r,t*.8,n*.85],[.3,0,0,.15],D)),[[58,D],[170,w],[282,w]].forEach(([e,t])=>j(m(S.x+e/340*S.wide,S.y+S.high+.071,S.z),.13,.13,[3,0,.03,.03],[.7,0,0,.1],t)),R.forEach(([e,t],n)=>j(m(e,t,-.0125),.075,.075,[0,n+1,2,2],[.0112,.0112,.0036,.07],w));for(let[e,t,n,r]of z)j(e,.125,.115,[0,100+r,3,2],[.0175,.0132,.0046,.1],[E,w,T][r],!0,t,n);j(m(0,0,-.02).setY(o-.006),.85,.75,[6,0,0,0],[0,0,0,0],[1,1,1],!1,O,k);let V=new t;for(let[t,n,a]of[[`position`,e,3],[`uv`,r,2],[`axis`,i,4],[`kind`,d,4],[`tone`,f,3]])V.setAttribute(t,new c(new Float32Array(n),a));V.setIndex(p);let H=new a(V,this.mat);H.name=`B2 neon`,H.matrixAutoUpdate=!1,H.frustumCulled=!1,H.renderOrder=22,await u([H]),this.piece={mesh:H,layer:22,line:-1,bounds:C.expandByScalar(.6)},this.world.pieces.push(this.piece),this.world.station.add(H)}show(e,t){let n=this.mat.uniforms;n._T.value=t%3600,n._Lit.value=e}};export{O as n,k as t};