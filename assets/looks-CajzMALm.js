import{t as e}from"./rolldown-runtime-P3Pd_6ND.js";import{Ks as t,Mu as n,Nd as r,Pd as i,Qu as a,Us as o,Ws as s,ac as c,ad as l,es as u,id as d,is as f,ju as p,ns as m,pd as h,qu as g,sc as _,xd as v}from"./index-DW9uhtBW.js";var y={nuts:[{kind:2,at:[-.00246,-.00137,.04186],turn:[-.5019,-.4874,-.2648,.6636]},{kind:3,at:[.02725,-.00133,.01854],turn:[.8222,.1832,-.1892,.5046]},{kind:1,at:[-.0367,-.00137,.01828],turn:[.7175,-.117,.6441,.2378]},{kind:0,at:[-.00354,-71e-5,.01006],turn:[.1084,.9805,-.1374,-.0895]},{kind:3,at:[.01471,-.00111,-.01028],turn:[.9147,.032,.1584,.3704]},{kind:2,at:[-.02622,-7e-4,-.01095],turn:[.0228,.7339,.6614,.1529]},{kind:1,at:[.0268,-.00132,-.03262],turn:[.0756,.9879,-.1349,.0147]},{kind:0,at:[-.01893,-.00137,-.03297],turn:[.9948,.0707,.0665,-.0313]}],zip:.081,top:.094,foot:-.046},b=e({BAG:()=>8,CAP:()=>4,CHEWED:()=>5,FOOT:()=>w,INSIDE:()=>O,Looks:()=>R,Stock:()=>z,TOP:()=>C,ZIP:()=>S,held:()=>N,places:()=>T}),x=8,{zip:S,top:C,foot:w}=y,T=y.nuts.map(e=>({shape:e.kind,at:new r().fromArray(e.at),turn:new h().fromArray(e.turn).normalize()})),E=4,D=5,O=`袋裡的檳榔`,k=Array.from({length:16},()=>new i),A=[`betel0`,`betel1`,`betel2`,`betel3`,`betelcap`,`betelchewed`],j=`
uniform vec4 _Rows[16];
float among(vec3 at,vec3 face,vec3 me){
float left=1.;
for(int i=0;i<8;i++){
vec4 a=_Rows[2*i],b=_Rows[2*i+1];if(a.w<=0.)continue;
vec3 ab=b.xyz-a.xyz,mid=a.xyz+ab*.5-me;if(dot(mid,mid)<.000004)continue;
vec3 d=at-a.xyz;d-=ab*clamp(dot(d,ab)/dot(ab,ab),0.,1.);
float l=max(length(d),1e-4),q=a.w/max(l,a.w),toward=dot(face,-d)/l;
left*=1.-.74*clamp(toward*1.2+.22,0.,1.)*q*q*q;
}
return left;
}
`,M=o+j+`
attribute vec4 bake;attribute vec2 at;
varying vec3 vSite,vFace,vX,vY,vZ;varying vec2 vMap;varying float vShut,vDeep;
#ifndef STOCK
#define STOCK 0
#endif
#if STOCK==1
attribute vec4 roll;attribute float deep;
vec3 rolled(vec3 v){return v+2.*cross(roll.xyz,cross(roll.xyz,v)+roll.w*v);}
#endif
void main(){
mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m=m*instanceMatrix;vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
#if STOCK==2
vDeep=mix(.34,1.,smoothstep(-.0125,.003,(mat3(m)*position).y/length(m[0].xyz)));
#elif STOCK==1
vDeep=deep*mix(1.,mix(.5,1.,smoothstep(-.0135,.004,(mat3(m)*position).y/length(m[0].xyz))),abs(m[1].y)/length(m[1].xyz));
#else
vDeep=mix(.50,1.,smoothstep(-.0135,.004,p.y))*among(p,normalize(mat3(instanceMatrix)*normal),instanceMatrix[3].xyz);
#endif
#else
vDeep=1.;
#endif
vec4 w=m*vec4(position,1.);vSite=w.xyz*flip;mat3 t=mat3(m);float s=1./length(t[0]);
vX=t[0]*s*flip;vY=t[1]*s*flip;vZ=t[2]*s*flip;vFace=t*normal*s*flip;vMap=at;vShut=bake.z;
#if STOCK==1
vX=t*rolled(vec3(1.,0.,0.))*s*flip;vY=t*rolled(vec3(0.,1.,0.))*s*flip;vZ=t*rolled(vec3(0.,0.,1.))*s*flip;
#endif
gl_Position=projectionMatrix*viewMatrix*w;
}`,N=`
uniform vec4 _Near,_Finger[20];
float held(vec3 at,vec3 face){
at*=flip;face*=flip;float left=1.;
if(distance(at,_Near.xyz)<_Near.w)for(int i=0;i<10;i++){
vec4 a=_Finger[2*i],b=_Finger[2*i+1];vec3 ab=b.xyz-a.xyz,d=at-a.xyz;float t=clamp(dot(d,ab)/dot(ab,ab),0.,1.);d-=ab*t;
float l=max(length(d),1e-4),r=mix(a.w,b.w,t),q=r/max(l,r),toward=dot(face,-d)/l;
left*=1.-.84*clamp(toward*1.3+.25,0.,1.)*q*q*q;
}
return left;
}
vec3 lit(vec3 at,vec3 n,vec3 m){
vec3 l=mix(bodyLight(at,m),bodyLight(at,vec3(0.,1.,0.)),.22)*mix(1.5,1.,circuits(at));
l+=torchAt(at)*(.12+.88*saturate(dot(m,normalize(_TorchOrigin.xyz-at))));
vec3 to=_TorchOrigin.xyz-at;l+=.24*_Night.z*_Lamp.x*(1.-smoothstep(.25,.9,length(to)))*(.1+.9*saturate(dot(m,normalize(to))));
return l;
}
float mirrored(float c,float f0){float k=1.-c,k2=k*k;return f0+(1.-f0)*k2*k2*k;}
`,P=s+N+`
uniform sampler2D _Skin,_Bump;uniform float _Fresh;
varying vec3 vSite,vFace,vX,vY,vZ;varying vec2 vMap;varying float vShut,vDeep;
void main(){
if(dot(_Clip,vec4(vSite,1.))<0.)discard;
vec3 eye=_WorldSpaceCameraPos-vSite,v=normalize(eye),n=normalize(vFace);
vec4 a=texture2D(_Skin,vMap),b=texture2D(_Bump,vMap);vec3 own=toLinear(a.rgb),t=b.xzy*2.-1.,m=normalize(vX*t.x+vY*t.y+vZ*t.z);
if(dot(m,v)<.04)m=normalize(m+(.04-dot(m,v))*v);
float open=max(0.,a.a*vDeep*held(vSite,n));
vec3 l=lit(vSite,n,normalize(mix(n,m,.8))),c=own*l*pow(vec3(open),vec3(1.05,.86,1.08));
float d=dot(m,v),F=mirrored(max(d,.05),.04)*mix(.30,1.,b.a)*smoothstep(0.,.6,open);vec3 ray=reflect(-v,m);
c=c*(1.-F)+toLinear(environment(ray,sign(vSite.x),mix(5.,2.2,b.a),inCar(vSite)?1.:0.))*F;
gl_FragColor=vec4(c,sqrt(saturate(length(eye)/55.)));
}`,F=o+j+`
attribute vec2 at;uniform float _Back;
varying vec3 vSite,vFace,vX,vZ;varying vec2 vMap;varying float vShade;
void main(){
mat4 whole=modelMatrix;
#ifdef USE_INSTANCING
whole=modelMatrix*instanceMatrix;
#endif
vec4 w=whole*vec4(position,1.);vSite=w.xyz*flip;mat3 t=mat3(whole);float s=1./length(t[0]);
vX=t[0]*s*flip;vZ=t[2]*s*flip;vFace=t*normal*s*flip;vMap=at;
vShade=_Back>.5?1.-among(position,vec3(0.,1.,0.),vec3(9.)):0.;
#ifdef USE_INSTANCING
vec3 out_=vec3(0.,_Back>.5?-1.:1.,0.);vShade=(1.-among(position,-out_,vec3(9.)))*clamp(-1.6*(t*out_).y*s,0.,1.);
#endif
vec4 e=viewMatrix*w;gl_Position=projectionMatrix*e;vec4 near=projectionMatrix*vec4(e.xyz*(1.-.0014/max(.05,length(e.xyz))),1.);gl_Position.z=near.z/near.w*gl_Position.w;
}`,I=s+t+N+`
uniform sampler2D _Film;uniform float _Back;
varying vec3 vSite,vFace,vX,vZ;varying vec2 vMap;varying float vShade;
float line(float x,float at,float wide,float soft){return 1.-smoothstep(wide,wide+soft,abs(x-at));}
void main(){
if(dot(_Clip,vec4(vSite,1.))<0.)discard;
vec3 eye=_WorldSpaceCameraPos-vSite,v=normalize(eye),n=normalize(vFace);
vec2 at=vec2(_Back>.5?1.-vMap.x:vMap.x,1.-vMap.y);vec4 g=texture2D(_Film,at);vec2 lean=(g.rg*2.-1.)*(_Back>.5?vec2(-1.,-1.):vec2(1.));
float y=vMap.y*140.,soft=max(.06,fwidth(y)),ribs=line(y,125.6,.35,soft)+line(y,128.4,.35,soft),red=line(y,127.,.42,soft);
lean.y+=1.1*(smoothstep(125.1,125.6,y)*(1.-smoothstep(125.6,126.1,y))*sign(y-125.6)+smoothstep(127.9,128.4,y)*(1.-smoothstep(128.4,128.9,y))*sign(y-128.4))*step(soft,.8);
vec3 m=normalize(n-(vX*lean.x+vZ*lean.y)*mix(1.,.6,_Back));
if(dot(n,v)<0.){n=-n;m=-m;}
if(dot(m,v)<.05)m=normalize(m+(.05-dot(m,v))*v);
float c=dot(m,v),open=held(vSite,n);
vec3 l=lit(vSite,n,m)*open;
float milk=g.b+.10*ribs,al=1.-pow(1.-clamp(milk,0.,.8),1./max(.30,dot(n,v)));vec3 mine=l*vec3(.80,.85,.90)*al;
mine=mix(mine,l*vec3(.62,.030,.045),.80*red);al=mix(al,1.,.80*red);
float r=mirrored(max(c,.05),.045),F=2.*r/(1.+r)*mix(1.,.30,_Back);vec3 ray=reflect(-v,m);float blur=max(3.9,log2(1.+190.*length(fwidth(ray))));
vec3 sky=room(vSite,ray,blur);sky=sky/(1.+sky/4.)*mix(.35,1.,open);
vec3 to=normalize(_TorchOrigin.xyz-vSite);sky+=torchAt(vSite)*18.*pow(max(dot(ray,to),0.),240.);
vec3 color=mine*(1.-F)+sky*F;float alpha=al*(1.-F)+F;
if(vShade>0.){float s=.80*smoothstep(.02,.62,vShade)*(1.-alpha);alpha+=s;}
if(!(color.r+color.g+color.b<1e4))color=vec3(0.);
gl_FragColor=vec4(max(color,vec3(0.)),clamp(alpha,0.,1.));
}`,L=class e{front;back;states=[];nu;nv;last=``;constructor(t,r){t instanceof e?(this.nu=t.nu,this.nv=t.nv,this.states=t.states):this.states=this.read(t);let{nu:i,nv:a}=this,o=i*a,s=new Float32Array(o*2),c=[];for(let e=0;e<a;e++)for(let t=0;t<i;t++)if(s[2*(e*i+t)]=t/(i-1),s[2*(e*i+t)+1]=e/(a-1),t&&e){let n=e*i+t,r=n-i;c.push(r-1,r,n-1,n-1,r,n)}let u=e=>{let t=new n;t.setAttribute(`position`,new p(new Float32Array(o*3),3)),t.setAttribute(`normal`,new p(new Float32Array(o*3),3)),t.setAttribute(`at`,new p(s,2)),t.setIndex(c);let i=new l(t,r(e));return i.name=e?`袋子背面`:`袋子正面`,i};this.front=u(0),this.back=u(1),this.lie(0)}read(e){if(e.u32()!==0x4d4c4946)throw Error(`Wrong bag`);let t=this.nu=e.u16(),n=this.nv=e.u16(),r=e.u16(),i=t*n,a=[],o=e.blob(r*i*12),s=new DataView(o.buffer,o.byteOffset),c=new Int32Array(i*6);for(let e=0,t=0;e<r;e++){let e=[new Float32Array(i*3),new Float32Array(i*3)];for(let n=0;n<2;n++)for(let r=0;r<3;r++)for(let a=0;a<i;a++,t+=2)e[n][3*a+r]=(c[(n*3+r)*i+a]+=s.getInt16(t,!0))*2e-5;a.push(e)}return a}spot(e,t,n=!1){let i=Math.round(e*(this.nu-1))+Math.round(t*(this.nv-1))*this.nu;return new r().fromArray((n?this.back:this.front).geometry.attributes.position.array,3*i)}lie(e,t,n=0,r=0,i=[]){let a=[e.toFixed(3),t?.toArray().map(e=>e.toFixed(4)),n>1e-5?r:0,i.map(e=>e.toArray().map(e=>e.toFixed(4)))].join();if(a===this.last)return;this.last=a;let{nu:o,nv:s}=this,c=Math.min(this.states.length-1,Math.floor(e)),l=Math.min(this.states.length-1,c+1),u=e-c;[this.front,this.back].forEach((e,a)=>{let d=e.geometry.attributes.position.array,f=e.geometry.attributes.normal.array,p=this.states[c][a],m=this.states[l][a],h=a?-1:1;for(let e=0;e<s;e++)for(let s=0;s<o;s++){let l=3*(e*o+s),f=u;!c&&u>0&&u<1&&(f=Math.min(1,Math.max(0,u*1.7-.7*(1-s/(o-1)))),f=f*f*(3-2*f));for(let e=0;e<3;e++)d[l+e]=p[l+e]+(m[l+e]-p[l+e])*f;if(t){let e=(d[l]-t.x)/.0165,n=(d[l+2]-t.z)/.0205,r=1-e*e-n*n;if(r>0){let e=t.y+h*.0125*Math.sqrt(r);(d[l+1]-e)*h<0&&(d[l+1]=e)}}for(let e=0;e<i.length;e+=2){let t=i[e],n=i[e+1],r=n.x-t.x,a=n.z-t.z,o=Math.max(0,Math.min(1,((d[l]-t.x)*r+(d[l+2]-t.z)*a)/(r*r+a*a+1e-9))),s=t.w+(n.w-t.w)*o+.0012,c=Math.hypot(d[l]-t.x-r*o,d[l+2]-t.z-a*o);if(c>s+.03)continue;let u=t.y+(n.y-t.y)*o+h*(c<s?Math.sqrt(s*s-c*c):(s-c)*1.15);(d[l+1]-u)*h<0&&(d[l+1]=u)}n>1e-5&&s&&s<o-1&&e&&(d[l+1]+=n*Math.sin(.9*s+r*61+a)*Math.sin(.7*e-r*47))}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=3*(e*o+t),r=3*(e*o+Math.max(0,t-2)),i=3*(e*o+Math.min(o-1,t+2)),a=3*(Math.max(0,e-2)*o+t),c=3*(Math.min(s-1,e+2)*o+t),l=d[i]-d[r],u=d[i+1]-d[r+1],p=d[i+2]-d[r+2],m=d[c]-d[a],g=d[c+1]-d[a+1],_=d[c+2]-d[a+2],v=g*p-_*u,y=_*l-m*p,b=m*u-g*l,x=h/(Math.hypot(v,y,b)||1);f[n]=v*x,f[n+1]=y*x,f[n+2]=b*x}e.geometry.attributes.position.needsUpdate=!0,e.geometry.attributes.normal.needsUpdate=!0})}},R=class e{u;maps={};parts=new Map;keep;bag;pattern;grain;get box(){return this.bag.box}get film(){return this.bag.film}nut;constructor(e){this.u=e}async load(){let[e,t,n,r,i]=await Promise.all([m(`betel`),f(`betelbag`),u(`Betel`,!1),u(`BetelBump`,!1),u(`BetelFilm`,!1)]);this.parts=e.parts,this.maps={_Skin:{value:n},_Bump:{value:r}},this.pattern=new L(t,()=>new v),this.grain=i,this.bag=this.sew(),this.nut=this.make(0),this.nut.visible=!1,this.keep=this.make(5),this.keep.visible=!1,this.nut.layers.set(27)}sew(){let e=new g,t=Array.from({length:16},()=>new i),n=new L(this.pattern,e=>this.clear(e,t)),r=[0,1,2,3].map(e=>{let n=new a(this.part(A[e]),this.skinned(t),8);return n.count=0,n.name=O,n}),{front:o,back:s}=n;s.renderOrder=-3,o.renderOrder=-2,e.add(...r,s,o),e.name=`一包檳榔`,e.visible=!1,e.traverse(e=>{e.frustumCulled=!1,e.layers.set(27)});let c={box:e,film:n,rows:r,sticks:t};return this.fill(8,-1,void 0,void 0,0,0,c),c}part(e){return this.parts.get(e)}clear(e,t=k){let n=new v({name:`夾鏈袋`,side:2,transparent:!0,depthWrite:!1,vertexShader:F,fragmentShader:I,uniforms:{...this.u,...this.near(),_Film:{value:this.grain},_Back:{value:e},_Rows:{value:t}}});return n.blending=5,n.blendSrc=201,n.blendDst=205,n.blendSrcAlpha=200,n.blendDstAlpha=201,n.forceSinglePass=!0,n}static ahead(t){let n=new e(t),r=Float32Array;return c(new a(_({position:[r,3],normal:[Int16Array,4,!0],then:[Int8Array,4,!0],bake:[Uint8Array,4,!0],at:[Uint16Array,2,!0],taken:[r,3]}),n.skinned(),2),new l(_({position:[r,3],normal:[r,3],at:[r,2]}),n.clear(0)))}near(){return{_Near:{value:new i},_Finger:{value:Array.from({length:20},()=>new i)}}}skinned(e=k){return new v({name:`檳榔`,vertexShader:M,fragmentShader:P,uniforms:{...this.u,...this.maps,...this.near(),_Rows:{value:e}}})}make(e){let t=new l(this.part(A[e]),this.skinned());return t.frustumCulled=!1,t.name=e===5?`檳榔渣`:e===4?`檳榔蒂`:`檳榔`,t}get all(){return[this.film.back,this.film.front,...this.bag.rows,this.nut,this.keep]}get textures(){return[`_Skin`,`_Bump`].map(e=>this.maps[e].value).concat(this.film.front.material.uniforms._Film.value)}m=new d;one=new r(1,1,1);fill(e,t=-1,n,i,a=0,o=0,{rows:s,sticks:c}=this.bag){let l=[0,0,0,0];T.forEach((u,d)=>{let f=d>=8-e,p=d===t,m=(p?n:u.at).clone(),h=p?i:u.turn;a>1e-5&&m.add(new r(Math.sin(d*2.1+o*38),Math.abs(Math.sin(d*4.7+o*31)),Math.sin(d*3.3-o*35)).multiplyScalar(a)),[-.0134,.0115].forEach((e,t)=>{let n=new r(e,0,0).applyQuaternion(h).add(m);c[2*d+t].set(n.x,n.y,n.z,f?.0105:0)}),f&&s[u.shape].setMatrixAt(l[u.shape]++,this.m.compose(m,h,this.one))}),s.forEach((e,t)=>{e.count=l[t],e.visible=l[t]>0,e.instanceMatrix.needsUpdate=!0})}pins(e){let t=this.m.copy(this.box.matrixWorld).invert(),n=1/this.box.scale.x;return e.slice(0,12).map(e=>{let a=new r(e.x,e.y,e.z).applyMatrix4(t);return new i(a.x,a.y,a.z,e.w*n)})}shades(e){return[e.material.uniforms._Finger.value,e.material.uniforms._Near.value]}},z=class{full;single;constructor(e,t,r){e.fill(8);let i=(e,t,n,r)=>{let i=new a(e,t,n);return i.count=0,i.name=r,i.frustumCulled=!1,i},o=t=>{let n=e.make(0).material;return n.defines={STOCK:t},n},{front:s,back:c}=e.film,l={value:s.material.uniforms._Rows.value.map(e=>e.clone())},u=e=>{let t=new v({name:e.name,side:e.side,transparent:!0,depthWrite:!1,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader,uniforms:{...e.uniforms,_Rows:l}});return t.blending=e.blending,t.blendSrc=e.blendSrc,t.blendDst=e.blendDst,t.blendSrcAlpha=e.blendSrcAlpha,t.blendDstAlpha=e.blendDstAlpha,t.forceSinglePass=!0,t},d=e=>{let t=new n;for(let n of[`position`,`normal`,`at`])t.setAttribute(n,e.geometry.getAttribute(n).clone());return t.setIndex(e.geometry.index),t};e.film.lie(0),this.full=[i(B(e),o(1),t,`包好的檳榔`),i(d(c),u(c.material),t,`包好的袋子背面`),i(d(s),u(s.material),t,`包好的袋子正面`)],this.full[1].renderOrder=-3,this.full[2].renderOrder=-2;let f=o(2);this.single=[0,1,2,3].map(t=>i(e.make(t).geometry,f,r,`做好的檳榔`))}};function B(e){let t=T.map(t=>({p:t,g:e.make(t.shape).geometry})),i=t.reduce((e,{g:t})=>e+t.attributes.position.count,0),a=new n,o=new Float32Array(3*i),s=new Float32Array(3*i),c=new Float32Array(4*i),l=new Float32Array(i),u=new Float32Array(2*i),d=new Float32Array(4*i),f=[],m=T.map(e=>[-.0134,.0115].map(t=>new r(t,0,0).applyQuaternion(e.turn).add(e.at))),h=new r,g=new r,_=new r,v=new r,y=0;t.forEach(({p:e,g:t},n)=>{let{position:r,normal:i,at:a,bake:p}=t.attributes;for(let e of t.index.array)f.push(e+y);for(let t=0;t<r.count;t++,y++){h.fromBufferAttribute(r,t).applyQuaternion(e.turn).add(e.at).toArray(o,3*y),g.fromBufferAttribute(i,t).applyQuaternion(e.turn).normalize().toArray(s,3*y),e.turn.toArray(c,4*y);for(let e=0;e<4;e++)d[4*y+e]=p.getComponent(t,e);u[2*y]=a.getX(t),u[2*y+1]=a.getY(t);let f=1;m.forEach(([e,t],r)=>{if(r===n)return;v.subVectors(t,e),_.subVectors(h,e),_.addScaledVector(v,-Math.max(0,Math.min(1,_.dot(v)/v.lengthSq())));let i=Math.max(_.length(),1e-4),a=.0105/Math.max(i,.0105);f*=1-.74*Math.max(0,Math.min(1,-g.dot(_)/i*1.2+.22))*a*a*a}),l[y]=f}});for(let[e,t,n]of[[`position`,o,3],[`normal`,s,3],[`roll`,c,4],[`deep`,l,1],[`at`,u,2],[`bake`,d,4]])a.setAttribute(e,new p(t,n));return a.setIndex(f),a}export{R as a,N as c,O as i,b as l,E as n,z as o,D as r,C as s,x as t,T as u};