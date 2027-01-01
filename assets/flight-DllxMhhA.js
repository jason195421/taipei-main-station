import{Bu as e,Dd as t,Gt as n,Ju as r,Ko as i,Mu as a,Nd as o,Pd as s,Us as c,Ws as l,Xu as u,Yu as d,_d as f,ad as p,as as m,fd as h,gu as g,hu as _,id as v,ju as y,pd as b,rd as x,us as S,xd as C}from"./index-DW9uhtBW.js";var w=`
uniform sampler2D _Snow;
`,ee={_Snow:{value:null}},T,te=()=>T??=new t().loadAsync(`/snowball/grain.webp`).then(e=>(e.wrapS=e.wrapT=f,e.anisotropy=4,e.flipY=!1,e.needsUpdate=!0,ee._Snow.value=e)).catch(e=>{throw T=void 0,e}),{sin:E,cos:ne,tan:re,sqrt:ie,floor:D,max:O,min:k,abs:ae,hypot:A,exp:oe,PI:j}=Math,M=new Float32Array(32768);{let e=20261224;for(let t=0;t<M.length;t++){e=Math.imul(e^e>>>15,1|e)+0x6d2b79f5|0;let n=Math.imul(e^e>>>13,e|61);n^=n>>>16,M[t]=(n>>>0)/0x80000000-1}}function N(e,t,n){let r=D(e),i=D(t),a=D(n),o=e-r,s=t-i,c=n-a;o*=o*(3-2*o),s*=s*(3-2*s),c*=c*(3-2*c);let l=r&31,u=r+1&31,d=(i&31)<<5,f=(i+1&31)<<5,p=(a&31)<<10,m=(a+1&31)<<10,h=M[l|d|p],g=M[l|f|p],_=M[l|d|m],v=M[l|f|m],y=h+(M[u|d|p]-h)*o,b=g+(M[u|f|p]-g)*o,x=_+(M[u|d|m]-_)*o,S=v+(M[u|f|m]-v)*o,C=y+(b-y)*s;return C+(x+(S-x)*s-C)*c}var P=(e,t,n)=>2.2*ae(N(e,t,n))-.62,F=(e=>{let t=A(...e);return e.map(e=>e/t)})([.74,.31,.6]),se=[[.03,-.791,.612,.885],[.427,-.875,-.229,.9],[-.238,.042,.97,.9],[-.823,-.408,.397,.895],[.778,-.269,-.568,.905],[-.395,-.852,-.344,.89],[.869,.098,.484,.945],[-.44,.866,-.239,.92],[-.193,.048,-.98,.92]],ce=[[.344,-.153,.926,.075,.02],[.691,-.65,.316,.05,.03],[.253,.449,.857,.075,.03],[.985,.144,.09,.06,.018],[-.29,-.432,.854,.045,.012]],I=(e,t,n)=>{let r=k(1,O(0,(e*F[0]+t*F[1]+n*F[2]+.34*N(e*2.3+5,t*2.3,n*2.3)-.12)/.62));return r*r*(3-2*r)},L=(e,t,n)=>{let r=1.03+.06*N(e*1.35+7,t*1.35,n*1.35)+.034*N(e*2.9,t*2.9+3,n*2.9),i=0,a=N(e*2.2+9,t*2.2+4,n*2.2);for(let[o,s,c,l]of se){let u=e*o+t*s+n*c;if(u<.5)continue;let d=(l+.035+.04*a)/u,f=O(0,k(1,.5+(r-d)/.13));r=r+(d-r)*f-.065*f*(1-f),i=O(i,4*f*(1-f))}let o=I(e,t,n);for(let[i,a,s,c,l]of ce){let u=oe(-((e-i)**2+(t-a)**2+(n-s)**2)/l);r+=c*u,o=O(o,k(1,1.3*u))}o=k(1,o+.22*i*O(0,N(e*3+2,t*3,n*3)+.2));let s=O(0,N(e*6.1+4,t*6.1,n*6.1+11)-.3),c=o*(.02*P(e*7.4,t*7.4+5,n*7.4)+.017*P(e*16,t*16,n*16+3)+.011*N(e*34,t*34,n*34)-.075*s)+(1-o)*(.01*N(e*5.5,t*5.5,n*5.5)+.0055*N(e*12,t*12,n*12)+.004*N(e*30,t*30,n*30));return[r+c,-c/.034]},R=(e,t,n)=>{let r=1.19*(1+.2*N(e*1.5+2,t*1.5,n*1.5)+.1*P(e*2.7,t*2.7+9,n*2.7)),i=.085*P(e*5.6,t*5.6,n*5.6+1)+.046*P(e*11.5+3,t*11.5,n*11.5)+.026*P(e*24,t*24,n*24+7);return[r+i,-i/.11]},z=48,B=820;async function le(e){let t=e=>{let t=new r(1,e);return t.deleteAttribute(`uv`),t.deleteAttribute(`normal`),t=i(t,1e-4),{p:t.getAttribute(`position`).array,i:t.index.array}},n=t(0),o=t(1),s=e=>e%19==0,c=13826,l=576*z,u=c,d=l;for(let e=0;e<B;e++){let t=s(e)?o:n;c+=t.p.length/3,l+=t.i.length/3}let f=[new Float32Array(3*c),new Float32Array(3*c)],p=[new Float32Array(3*c),new Float32Array(3*c)],m=new Float32Array(2*c),h=new Uint16Array(3*l),g=performance.now(),_=async()=>{performance.now()-g>4&&(await e(),g=performance.now())},v=0,b=0,x=new Map,S=e=>{let t=(e[0]*49+e[1])*49+e[2],n=x.get(t);if(n!==void 0)return n;x.set(t,n=b++);let[r,i,a]=e.map(e=>re((e/z-.5)*j/2)),o=1/A(r,i,a),s=r*o,c=i*o,l=a*o;for(let[e,t]of[L,R].entries()){let[r,i]=t(s,c,l);f[e][3*n]=s*r,f[e][3*n+1]=c*r,f[e][3*n+2]=l*r,m[2*n+e]=i}return n};for(let e=0;e<6;e++){let t=e>>1,n=e&1,r=(e,r)=>{let i=[0,0,0];return i[t]=n*z,i[(t+1)%3]=e,i[(t+2)%3]=r,S(i)};for(let e=0;e<z;e++){for(let t=0;t<z;t++){let i=r(t,e),a=r(t+1,e),o=r(t+1,e+1),s=r(t,e+1),c=t+e&1?[i,a,o,i,o,s]:[i,a,s,a,o,s];for(let e=0;e<6;e++)h[v++]=c[n?e:5-e]}await _()}}for(let e of[0,1]){let t=new a;t.setAttribute(`position`,new y(f[e].subarray(0,3*u),3)),t.setIndex(new y(h.subarray(0,3*d),1)),t.computeVertexNormals(),p[e].set(t.getAttribute(`normal`).array),await _()}let C=u;for(let e=0;e<B;e++){let t=s(e)?o:n,r=t=>{let n=E(e*12.9898+t*78.233)*43758.5453;return n-D(n)},i=0,a=0,c=0,l=0;for(let e=0;e<24;e++){let t=2*j*r(10+e);a=1-2*r(40+e);let n=ie(1-a*a);if(i=n*ne(t),c=n*E(t),l=I(i,a,c),r(70+e)<.05+l*l*(.5+.5*N(i*4,a*4+7,c*4)))break}let u=s(e)?.03+.026*r(2):.01+.02*r(2)**1.8,d=(s(e)?.016+.03*r(6)**1.5:.0055+.017*r(6)**2.6)*(.45+.55*l),g=[.55+.75*r(3),.5+.7*r(4),.55+.75*r(5)];for(let[n,r]of[L,R].entries()){let o=r(i,a,c)[0]+(n?u*.35:d*.15),s=n?u*1.9:d;for(let r=0;r<t.p.length;r+=3){let[l,u,d]=[t.p[r],t.p[r+1],t.p[r+2]],h=s*(1+.85*N(l*1.7+e,u*1.7,d*1.7)),_=C*3+r;f[n][_]=i*o+l*h*g[0],f[n][_+1]=a*o+u*h*g[1],f[n][_+2]=c*o+d*h*g[2];let v=n?.35:1.5,y=[l/g[0]+v*i,u/g[1]+v*a,d/g[2]+v*c],b=1/A(...y);p[n][_]=y[0]*b,p[n][_+1]=y[1]*b,p[n][_+2]=y[2]*b,m[2*(C+r/3)+n]=n?.25-.55*(l*i+u*a+d*c):-.12-.4*(l*i+u*a+d*c)}}for(let e=0;e<t.i.length;e++)h[v++]=C+t.i[e];C+=t.p.length/3,e%16==0&&await _()}let w=new a;w.setIndex(new y(h,1));for(let[e,t,n]of[[`position`,f[0],3],[`normal`,p[0],3],[`loose`,f[1],3],[`looseNormal`,p[1],3],[`pit`,m,2]])w.setAttribute(e,new y(t,n));return w}var V=.038;function ue(e){let t=new r(1,e);return t.deleteAttribute(`uv`),t.deleteAttribute(`normal`),t=i(t,1e-4),t.computeVertexNormals(),t}var H=`
vec3 snowLight(vec3 at,vec3 n,vec3 m,vec3 v,float high){
vec3 l=bodyLight(at,m),round=bodyLight(at,vec3(0.,1.,0.));
l=mix(l,round*vec3(.96,.985,1.015),.45)*mix(.72,1.08,high)*mix(1.26,.95,circuits(at))+torchAt(at)*(.06+.50*pow(saturate(dot(m,v)),1.6))*mix(.62,1.12,high);
float rim=1.-saturate(dot(n,v));return vec3(.90,.905,.915)*l*(1.+.10*rim*rim);
}`,de=c+`
attribute vec3 loose,looseNormal;attribute vec2 pit;uniform float _Firm;
varying vec3 at,facing,own;varying float deep;
void main(){
own=position;deep=mix(pit.y,pit.x,_Firm);
vec4 w=modelMatrix*vec4(mix(loose,position,_Firm),1.);at=w.xyz*flip;facing=mat3(modelMatrix)*mix(looseNormal,normal,_Firm)*flip;
gl_Position=projectionMatrix*viewMatrix*w;
}`,fe=l+w+`
varying vec3 at,facing,own;varying float deep;uniform float _Firm;uniform vec3 _Flesh;uniform vec4 _Near,_Finger[20],_Palm;uniform mat3 _Lie;
float held(vec3 face){
vec3 at=at*flip;face*=flip;
float left=1.-_Palm.w*.66*smoothstep(-.35,.9,dot(face,_Palm.xyz));
if(distance(at,_Near.xyz)<_Near.w)for(int i=0;i<10;i++){
vec4 a=_Finger[2*i],b=_Finger[2*i+1];vec3 ab=b.xyz-a.xyz,d=at-a.xyz;float t=clamp(dot(d,ab)/dot(ab,ab),0.,1.);d-=ab*t;
float l=max(length(d),1e-4),r=mix(a.w,b.w,t),q=r/max(l,r),toward=dot(face,-d)/l;
left*=1.-.86*clamp(toward*1.2+.45,0.,1.)*q*q;
}
return left;
}
void main(){
vec3 eye=_WorldSpaceCameraPos-at,v=normalize(eye);
vec3 n=normalize(facing),o=normalize(own),w=pow(abs(o),vec3(4.));w/=w.x+w.y+w.z;
vec3 a=texture2D(_Snow,own.zy*.36).rgb*w.x+texture2D(_Snow,own.xz*.36+.3).rgb*w.y+texture2D(_Snow,own.xy*.36+.6).rgb*w.z;
vec3 b=texture2D(_Snow,own.yz*1.05).rgb*w.x+texture2D(_Snow,own.zx*1.05+.3).rgb*w.y+texture2D(_Snow,own.yx*1.05+.6).rgb*w.z;
vec3 e=texture2D(_Snow,own.zy*2.7+.1).rgb*w.x+texture2D(_Snow,own.xz*2.7+.5).rgb*w.y+texture2D(_Snow,own.xy*2.7+.8).rgb*w.z;
float rough=mix(1.,smoothstep(.0,.62,dot(o,vec3(${F.map(e=>e.toFixed(3))}))+.9*(a.b-.5)),_Firm);
vec2 g=((a.rg*2.-1.)*.6+(b.rg*2.-1.)*.8)*mix(.34,1.,rough)+(e.rg*2.-1.)*mix(.62,.85,rough);
vec3 s=normalize(cross(abs(o.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),o)),t=cross(o,s);
vec3 m=normalize(n+_Lie*(s*g.x+t*g.y)*.62);
float high=.25*a.b+.4*b.b+.35*e.b,shade=held(n);
float open=smoothstep(1.15,-.55,deep)*mix(.55,1.12,smoothstep(.22,.72,high));open=mix(.70+.24*open,.12+.90*open,rough);
vec3 top=bodyLight(at,vec3(0.,1.,0.)),l=mix(bodyLight(at,m),top*vec3(.97,.99,1.01),.34);
l*=mix(vec3(.52,.56,.62),vec3(1.),smoothstep(-.75,.45,mix(n.y,m.y,.45)));
l*=mix(vec3(.80,.85,.92),vec3(1.),smoothstep(.45,.85,l.g/max(top.g,1e-3)));
l*=mix(1.95,1.15,circuits(at));
l+=torchAt(at)*(.12+.88*saturate(dot(m,normalize(_TorchOrigin.xyz-at))));
vec3 to=_TorchOrigin.xyz-at;l+=.24*_Night.z*_Lamp.x*(1.-smoothstep(.25,.9,length(to)))*(.1+.9*saturate(dot(m,normalize(to))));
vec3 c=vec3(.925,.915,.905)*l*mix(vec3(.60,.65,.72),vec3(1.04),open);
c*=mix(vec3(shade),vec3(1.),(_Flesh.x>4.?vec3(.34):vec3(.20,.09,.05))*(1.-shade));
float rim=1.-saturate(dot(n,v));c*=1.+(.08+.20*rough)*rim*rim;
float spark=smoothstep(.90,1.,texture2D(_Snow,own.xy*2.9+own.z).b)*pow(saturate(dot(reflect(-v,m),normalize(vec3(.2,1.,.1)))),14.);
gl_FragColor=vec4(c+spark*.6*c,sqrt(saturate(length(eye)/55.)));
}`,U=new a;function pe(e){let t=new p(U,new C({name:`Snowball`,side:2,uniforms:{...e,_Flesh:m,_Firm:{value:1},_Near:{value:new s},_Palm:{value:new s},_Finger:{value:Array.from({length:20},()=>new s)},_Lie:{value:new x}},vertexShader:de,fragmentShader:fe}));return t.name=`雪球`,t.frustumCulled=!1,t}async function me(){let e=await le(()=>new Promise(e=>setTimeout(e,12)));U.setIndex(e.index);for(let t in e.attributes)U.setAttribute(t,e.getAttribute(t))}var he=c+`
attribute vec4 spot,turn,how;
varying vec3 at,facing,own;varying float wet;
vec3 spun(vec3 p){return p+2.*cross(turn.xyz,cross(turn.xyz,p)+turn.w*p);}
void main(){
float s=how.x;
vec3 k=fract(sin(vec3(dot(position,vec3(127.1,311.7,74.7)),dot(position,vec3(269.5,183.3,246.1)),dot(position,vec3(113.5,271.9,124.6)))+s*57.)*43.17)-.5;
vec3 wide=vec3(mix(.72,1.25,fract(s*3.7)),how.y,mix(.72,1.25,fract(s*7.3))),p=position*(1.+.42*k.x+.25*sin(position.x*3.+s*30.)*cos(position.z*2.6+s*17.))*wide;
own=position+s*9.;wet=how.z;
vec4 w=modelMatrix*vec4(spot.xyz+spun(p)*spot.w,1.);at=w.xyz*flip;facing=mat3(modelMatrix)*spun(normalize(normal/wide))*flip;
gl_Position=spot.w>0.?projectionMatrix*viewMatrix*w:vec4(2.,2.,2.,1.);
}`,ge=l+w+H+`
varying vec3 at,facing,own;varying float wet;
void main(){
if(dot(_Clip,vec4(at,1.))<0.)discard;
vec3 v=normalize(_WorldSpaceCameraPos-at),n=normalize(facing),g=texture2D(_Snow,own.xy*.21+own.z*.13).rgb;
vec3 m=normalize(n+vec3(g.r*2.-1.,.0,g.g*2.-1.)*.55),c=snowLight(at+(v+vec3(0.,.4,0.))*.3,n,m,v,g.b);
gl_FragColor=vec4(c*1.12*mix(1.,.62,wet)*mix(vec3(1.),vec3(.95,.985,1.02),wet),1.);
}`,W=1200,G=(t,n,r)=>{let i=new u;i.index=t.index;for(let e of[`position`,`normal`,`uv`])t.getAttribute(e)&&i.setAttribute(e,t.getAttribute(e));for(let t of r)i.setAttribute(t,new d(new Float32Array(4*n),4).setUsage(e));return i.instanceCount=0,i},K={transparent:!0,blending:5,blendSrc:204,blendDst:205,blendSrcAlpha:200,blendDstAlpha:201};function _e(e){let t=new p(G(ue(2),W,[`spot`,`turn`,`how`]),new C({name:`Snow, pieces`,side:2,uniforms:e,vertexShader:he,fragmentShader:ge}));return t.frustumCulled=!1,t.name=`雪屑`,t}var ve=c+`
attribute vec4 spot,how;
varying vec2 st;varying float thick,seed;varying vec3 at;
void main(){
vec3 mid=(modelMatrix*vec4(spot.xyz,1.)).xyz;at=mid*flip;st=position.xy*2.;thick=how.y;seed=how.x;
float c=cos(how.z),s=sin(how.z);vec2 p=mat2(c,s,-s,c)*position.xy*spot.w*2.;
vec4 e=viewMatrix*vec4(mid,1.);e.xy+=p;gl_Position=how.y>0.?projectionMatrix*e:vec4(2.,2.,2.,1.);
}`,ye=l+`
uniform sampler2D _Snow;varying vec2 st;varying float thick,seed;varying vec3 at;
void main(){
if(dot(_Clip,vec4(at,1.))<0.)discard;
float d=length(st),n=texture2D(_Snow,st*.12+seed*3.1).b,k=texture2D(_Snow,st*.31+seed*7.7).b;
float a=(1.-smoothstep(.25,1.,d+.55*(n-.5)))*thick*(.45+.9*k);if(a<.004)discard;
gl_FragColor=vec4(vec3(.86,.885,.915)*(bodyLight(at,vec3(0.,1.,0.))*mix(1.45,1.,circuits(at))+torchAt(at)*.9),min(.88,a));
}`;function be(e){let t=new p(G(new h(1,1),120,[`spot`,`how`]),new C({name:`Snow, powder`,side:2,uniforms:e,vertexShader:ve,fragmentShader:ye,...K,depthWrite:!1}));return t.frustumCulled=!1,t.renderOrder=12,t.name=`雪煙`,t}var xe=c+`
attribute vec4 spot,face,how,reach;
varying vec2 st,lies;varying vec4 ends;varying vec3 at,facing;varying vec3 life;
void main(){
vec3 n=normalize(face.xyz),s=normalize(abs(n.y)<.9?cross(vec3(0.,1.,0.),n):vec3(1.,0.,0.)),t=cross(n,s);
float c=cos(how.w),q=sin(how.w);st=position.xy*2.;vec2 p=position.xy*spot.w*2.;
vec2 r=abs(n.y)>.9?vec2(c*p.x-q*p.y,q*p.x+c*p.y):p;
lies=r;ends=reach;
vec4 w=modelMatrix*vec4(spot.xyz+s*r.x+t*r.y-n*r.x*r.x*face.w*.5,1.);at=w.xyz*flip;facing=mat3(modelMatrix)*n*flip;life=how.xyz;
gl_Position=spot.w>0.?projectionMatrix*viewMatrix*w:vec4(2.,2.,2.,1.);
}`,Se=l+w+H+`
varying vec2 st,lies;varying vec4 ends;varying vec3 at,facing;varying vec3 life;
void main(){
if(dot(_Clip,vec4(at,1.))<0.||lies.x<-ends.x||lies.x>ends.y||lies.y<-ends.z||lies.y>ends.w)discard;
float seed=life.x,d=length(st),a=atan(st.y,st.x);vec2 q=st*.17+seed*vec2(3.1,7.3);
vec3 g=texture2D(_Snow,q).rgb,k=texture2D(_Snow,q.yx*3.3+.4).rgb;
float ray=texture2D(_Snow,vec2(a*.36+seed*5.,seed*9.)).b,high=1.42-d*mix(2.6,1.35,smoothstep(.35,.75,ray))+1.1*(g.b-.5)+.6*(k.b-.5);
high=max(high,mix(-1.,1.15-d*1.1,smoothstep(.70,.78,k.b)));
float edge=1.-smoothstep(.86,1.,d),white=smoothstep(0.,.22,high-life.y*1.75)*edge;
float wet=smoothstep(-.35,.1,high+.25*life.y)*edge*life.z*.42;
vec3 v=normalize(_WorldSpaceCameraPos-at),n=normalize(facing),s=normalize(abs(n.y)<.9?cross(vec3(0.,1.,0.),n):vec3(1.,0.,0.)),t=cross(n,s);
vec2 lean=(g.rg*2.-1.)*.7+(k.rg*2.-1.)*.5;vec3 m=normalize(n+(s*lean.x+t*lean.y)*.6);
float rim=1.-saturate(dot(n,v));rim*=rim;
vec3 c=mix(vec3(.012)+toLinear(environment(reflect(-v,n),sign(at.x),2.,1.))*rim*.7,snowLight(at+(n+vec3(0.,.4,0.))*.4,n,m,v,.4*g.b+.6*k.b)*mix(1.28,1.,abs(n.y)),white);
float alpha=mix(wet,.97,white);if(alpha<.01)discard;gl_FragColor=vec4(c,alpha);
}`;function Ce(e){let t=new p(G(new h(1,1,12,1),48,[`spot`,`face`,`how`,`reach`]),new C({name:`Snow, splashes`,side:2,uniforms:e,vertexShader:xe,fragmentShader:Se,...K,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));return t.frustumCulled=!1,t.renderOrder=3,t.name=`雪印`,t}var q=new Set,we={},{abs:J,max:Te,min:Ee,ceil:De,hypot:Y,random:X}=Math,Oe=new o(0,1,0),Z=new o,Q=new o,$=new o,ke=new o,Ae=new b,je=new v,Me={p:{x:0,y:0,z:0}},Ne=e=>{e.material.uniforms._Lie.value.setFromMatrix4(je.makeRotationFromQuaternion(e.quaternion))},Pe=class{meshes;pieces;balls=[];onHit;onYou;constructor(e,t){this.meshes=e,this.pieces=t;for(let t of e)t.visible=!1}throw(e,t,r,i,a,o=e.aboard){this.balls.length>=this.meshes.length&&this.balls.shift();let s={p:t.clone(),v:i.clone(),q:r.clone(),spin:$.set(X()-.5,X()-.5,X()-.5).multiplyScalar(5).add(Z.set(-i.z,0,i.x).multiplyScalar(-1.1)).clone(),train:o,age:0,by:a,shed:0,past:new Set};return o>=0&&(s.p.z-=e.trainZ[o]),this.balls.push(s),a===`you`&&n(()=>{let e=this.balls.indexOf(s);return e<0?[]:[this.meshes[e]]},t),s}seen(e){return this.balls.filter(e=>e.age>.01).map(t=>({ref:t,p:this.station(e,t),v:t.v.clone(),id:-1,heavy:!1,catchable:!1}))}station(e,t,n=new o){return n.copy(t.p),t.train>=0&&(n.z+=e.trainZ[t.train]),n}update(e){if(this.balls.length){let{litter:t}=e.player;t.now(e);for(let t of[...this.balls])this.move(e,t)&&this.balls.splice(this.balls.indexOf(t),1)}this.meshes.forEach((t,n)=>{let r=this.balls[n];t.visible=!!r,r&&(this.station(e,r,t.position),t.quaternion.copy(r.q),t.scale.setScalar(V),Ne(t))})}move(e,t){let n=e.dt+e.owed;t.age+=n;let{world:r}=e.player.litter,i=Te(1,De(t.v.length()*n/.034)),a=n/i,{people:s}=r,c={},l=0,u=S.Tile,d=0,f=new o,p=()=>{c.depth>l&&(l=c.depth,f.set(c.x,c.y,c.z),u=c.what,d=c.vz)};r.people=[];try{for(let n=0;n<i;n++){t.v.y-=9.81*a,t.v.multiplyScalar(1-.018*t.v.length()*a),t.p.addScaledVector(t.v,a);let n=t.p.x<0?0:1,i=r.sides[n];if(i.here&&i.leaf>.5&&t.p.y>-.15){let r=t.train<0&&J(t.p.x)>8.42?n:t.train===n&&J(t.p.x)<8.18?-1:t.train;r!==t.train&&(t.p.z+=(t.train<0?0:e.trainZ[t.train])-(r<0?0:e.trainZ[r]),t.train=r)}if(this.meets(e,t))return!0;if(t.train<0&&_(t.p.x,t.p.z,.25))return this.pieces.powder(e,t.p,$.set(0,-.2,0),.03,.06,.3,.35,-1),!0;if(l=0,(t.train<0?r.platform:r.car)(t.p.x,t.p.y,t.p.z,V*.9,c,p,Me),l>0){let n=f.y>.7;return t.train<0&&t.p.y<-.4?(this.pieces.powder(e,t.p,$.set(0,.3,0),.03,.07,.35,.5,-1),!0):(t.p.addScaledVector(f,l-V*.9),this.onHit?.(e,{p:t.p.clone(),n:f.clone(),v:t.v.clone().add($.set(0,0,n?0:-d)),train:t.train,what:u,by:t.by}),!0)}}}finally{r.people=s}let m=t.spin.length()*n;for(m>1e-5&&t.q.premultiply(Ae.setFromAxisAngle($.copy(t.spin).normalize(),m)),t.shed+=Ee(n,.1)*34;t.shed>1;)t.shed--,this.pieces.crumbs(e,t.p,1,.05,$.copy(t.v).multiplyScalar(.72),t.train,.8),X()<.3&&this.pieces.powder(e,t.p,$.copy(t.v).multiplyScalar(.35),.018,.05,.22,.3,t.train);return t.age>6||t.p.y<-2}reach(e,t,n,r,i){let{world:a}=e.player.litter,s=r<0?a.platform:a.car,{people:c}=a,l={},u=!1,d=()=>{u=!0},f=new o().crossVectors(J(n.y)<.9?Oe:$.set(1,0,0),n).normalize(),p=new o().crossVectors(n,f),m=(e,r,i)=>{let a=.008;for(let o of[.016,.03,.05,.075,.105,.14,.18,.23,.28]){if(u=!1,Z.copy(t).addScaledVector(e,r*o).addScaledVector(n,-.012-o*o*i*.5),s(Z.x,Z.y,Z.z,.012,l,d,Me),!u)return a+.006;a=o}return 1};a.people=[];let h=[m(f,-1,i),m(f,1,i),m(p,-1,0),m(p,1,0)];return a.people=c,h}meets(e,t){if(this.station(e,t,Z),t.by!==`you`&&this.onYou&&e.aboard<0==t.train<0){let{eye:n}=e,r=Z.y-n.y,i=Y(Z.x-n.x,Z.z-n.z);if(r<.16&&r>-1.35&&i<(r>-.24?.135:.2)+.038)return this.onYou(e,t,Z.clone()),!0}for(let n of q){if(t.by===n||!n.stands($,Z))continue;let r=Z.x-$.x,i=Z.z-$.z,a=Z.y-$.y;if(!(Y(r,i)>n.wide+.038||a<0||a>n.high+.038))return Q.set(r,0,i).normalize(),Q.dot(t.v)>0&&Q.copy(t.v).normalize().negate(),this.onHit?.(e,{p:t.p.clone(),n:Q.clone(),v:t.v.clone(),train:t.train,what:`coat`,target:n,by:t.by}),!0}for(let n of e.crowd?.near(e)??[]){if(!n.visible||t.by===n||t.past.has(n))continue;let r=e.crowd.dodge.shape(n),i=n.rig.height*n.scale,a=(n.cushion?.42+i*.52:i)-(r?.down??0),o=n.cushion?.21:.175,s=Z.x-n.p.x-(r?.x??0),c=Z.z-n.p.z-(r?.z??0),l=Z.y-n.p.y;if(Y(s,c)>o+.038||l<.03||l>a+.0304)continue;if(t.age<.05&&t.by!==`you`||g(n.p.x,n.p.z,e.aboard)){t.past.add(n);continue}let{stains:u}=e.crowd;ke.copy(t.v).normalize();let d=u.meet(n,Z,ke,!0);if(!d||!u.where(n,d.pick,$,Q)||$.distanceTo(Z)>.42){t.past.add(n);continue}let f=d.kinds[d.pick*4+2],p=f===201||f===203,m=$.clone();return t.train>=0&&(m.z-=e.trainZ[t.train]),this.onHit?.(e,{p:m,n:Q.clone(),v:t.v.clone(),train:t.train,what:p?`hair`:`coat`,a:n,vertex:d.pick,by:t.by}),!0}return!1}};export{W as a,_e as c,me as d,te as f,q as i,be as l,Ne as n,V as o,ee as p,we as r,pe as s,Pe as t,Ce as u};