import{$t as e,Mu as t,Pd as n,Qt as r,Us as i,Ws as a,ad as o,ju as s,qu as c,xd as l}from"./index-DW9uhtBW.js";var{PI:u,cos:d,sin:f,min:p,max:m,exp:h}=Math,g={r:.036,high:.075,floor:.0034,foot:.0222,wider:.15,full:.064,grip:.04},_=e=>g.foot+g.wider*m(0,e-.0072),v=[[.01,3.4],[13,3.2],[18.4,2.5],[20.2,.5],[21.4,0],[22.4,.7],[22.8,2.8],[22.95,5.6],[22.5,6.4],[22.8,7.2],[25.2,23],[27.6,39],[30,55],[32.2,69.2],[32.5,70.4],[33.1,72.2],[34.1,73.7],[35.1,74.9],[35.9,74.6],[36,73.6],[35.4,72.8],[34.6,72.9]],y=48;function b(){let e=[],n=[],r=[];v.forEach(([t,i],a)=>{let o=v[m(0,a-1)],s=v[p(v.length-1,a+1)],c=s[0]-o[0],l=s[1]-o[1],h=Math.hypot(c,l)||1;for(let r=0;r<49;r++){let a=2*u*r/y;e.push(t*f(a)*.001,i*.001,t*d(a)*.001),n.push(l/h*f(a),-c/h,l/h*d(a))}if(a)for(let e=0;e<y;e++){let t=(a-1)*49+e;r.push(t,t+1,t+49,t+1,t+49+1,t+49)}});let i=new t;return i.setAttribute(`position`,new s(new Float32Array(e),3)),i.setAttribute(`normal`,new s(new Float32Array(n),3)),i.setIndex(r),i}function x(){let e=[],n=[];for(let t of[0,1]){let r=e.length/3,i=t?7:5;for(let n=0;n<i;n++)for(let r=0;r<49;r++)e.push(n/(i-1),2*u*r/y,t);for(let e=0;e<i-1;e++)for(let i=0;i<y;i++){let a=r+e*49+i;t?n.push(a,a+49,a+1,a+1,a+49,a+49+1):n.push(a,a+1,a+49,a+1,a+49+1,a+49)}}let r=new t;return r.setAttribute(`position`,new s(new Float32Array(e),3)),r.setIndex(n),r}var S=`varying vec3 vSite,vFace,vOwn,vUp;varying float vTop,vEdge;
uniform vec4 _Juice;uniform vec4 _Lean;
`,C=i+S+`void main(){
vec4 w=modelMatrix*vec4(position,1.);mat3 t=mat3(modelMatrix);
vSite=w.xyz*flip;vFace=normalize(t*normal)*flip;vUp=normalize(t*vec3(0.,1.,0.))*flip;vOwn=position;vTop=vEdge=0.;
gl_Position=projectionMatrix*viewMatrix*w;
}`,w=i+S+`
float reach(float y){return ${g.foot}+${g.wider.toFixed(2)}*max(0.,y-.0072)-.0006;}
float level(vec2 q){return _Juice.x+dot(_Lean.xy,q)+_Lean.z*(1.-2.2*dot(q,q)/(reach(_Juice.x)*reach(_Juice.x)));}
void main(){
vec2 o=vec2(sin(position.y),cos(position.y));float y=clamp(level(o*reach(_Juice.x)),${g.floor}+.0002,.0738);
y=clamp(level(o*reach(y)),${g.floor}+.0002,.0738);
vec3 p,n;
if(position.z<.5){float h=mix(${g.floor}+.0002,y,position.x);p=vec3(o.x*reach(h),h,o.y*reach(h)).xyz;n=normalize(vec3(o.x,-${g.wider.toFixed(2)},o.y));vEdge=(y-h);}
else{vec2 q=o*reach(y)*position.x;p=vec3(q.x,clamp(level(q),${g.floor}+.0003,.0739),q.y);n=normalize(vec3(-_Lean.x,1.,-_Lean.y));vEdge=position.x;}
vTop=position.z;vec4 w=modelMatrix*vec4(p,1.);mat3 t=mat3(modelMatrix);
vSite=w.xyz*flip;vFace=normalize(t*n)*flip;vUp=normalize(t*vec3(0.,1.,0.))*flip;vOwn=p;gl_Position=projectionMatrix*viewMatrix*w;
}`,T=`
vec3 lit(vec3 at,vec3 n){
vec3 l=mix(bodyLight(at,n),bodyLight(at,vec3(0.,1.,0.)),.22)*mix(1.5,1.,circuits(at));
l+=torchAt(at)*(.12+.88*saturate(dot(n,normalize(_TorchOrigin.xyz-at))));return l;
}
float mirrored(float c,float f0){float k=1.-c,k2=k*k;return f0+(1.-f0)*k2*k2*k;}
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}
float softer(vec2 p){return clamp(.5+.72*(soft(p)+soft(mat2(.62,-.78,.78,.62)*p*1.13+5.)-1.),0.,1.);}
`,E=a+S+T+`
uniform float _Fog;
vec4 stains(vec3 p){
float a=atan(p.x,p.z),y=p.y,up=max(0.,y-_Juice.x-dot(_Lean.xy,p.xz)),room=max(.002,_Juice.y-_Juice.x);
if(_Juice.z<=0.)return vec4(0.);
float streak=soft(vec2(a*7.,y*38.+_Juice.w)),fine=soft(vec2(a*23.,y*70.+3.)),high=up/room,low=1.-smoothstep(.0062,.0080,y);
if(low>0.){streak=mix(streak,.35+.65*softer(p.xz*150.+_Juice.w),low);fine=mix(fine,softer(p.xz*330.+3.),low);}
float film=smoothstep(.10,.34,streak*.75+fine*.30-high*.62)*(1.-smoothstep(.7,1.05,high))*_Juice.z;
vec3 c=mix(vec3(.80,.25,.045),vec3(.52,.090,.020),smoothstep(.55,.9,fine+.25*(1.-high)));float k=.62*film;
for(int i=0;i<2;i++){
vec2 g=vec2(a*(i<1?3.6:8.5)+float(i)*1.7,y*(i<1?95.:225.)),cell=floor(g),f=fract(g)-.5;
float r=h1(cell+_Juice.w+9.*float(i)),patch_=smoothstep(.42,.70,soft(vec2(a*1.7+_Juice.w,y*42.+float(i)*4.)));if(r>(.10+.55*patch_)*(.35+.65*_Juice.z)||y<.007||y>.0695)continue;
float big=.35+.9*h1(cell+17.);vec2 off=(vec2(h1(cell+3.7),h1(cell+8.1))-.5)*.62,d=f-off;d.x*=i<1?1.:.92;
float run=i<1?step(.55,h1(cell+2.2))*.5:0.;d.y=d.y>0.?max(0.,d.y-run*big*.5):d.y;d*=vec2(i<1?4.4:3.0,i<1?4.1:2.9)/big;d+=.22*vec2(soft(g*7.),soft(g.yx*7.+3.))-.11;
float l=length(d),in_=1.-smoothstep(.72,.92,l);
c=mix(c,mix(vec3(.36,.048,.013),vec3(.80,.25,.05),smoothstep(.30,.86,l)),in_);k=max(k,.90*in_);
}
return vec4(c,k);
}
void main(){
if(dot(_Clip,vec4(vSite,1.))<0.)discard;
vec3 v=normalize(_WorldSpaceCameraPos-vSite),g=normalize(vFace);g=dot(g,v)<0.?-g:g;
float y=vOwn.y,c=max(dot(g,v),.0),rim=smoothstep(.0694,.0714,y),foot=1.-smoothstep(.0060,.0085,y);
float ph=y/.00268,near=1.-smoothstep(.22,.62,fwidth(ph)),wall=smoothstep(.0085,.0105,y)*(1.-smoothstep(.0660,.0690,y));
vec3 n=normalize(g+vUp*(.40*cos(6.28318*ph)*near*wall));if(dot(n,v)<.04)n=normalize(n+(.04-dot(n,v))*v);
vec3 l=mix(lit(vSite,n),lit(vSite,-n),.42);
float soaked=1.-smoothstep(-.0012,.0006,y-_Juice.x-dot(_Lean.xy,vOwn.xz));if(_Juice.x<.0052)soaked=0.;
float dens=1.-exp(-(_Fog*(1.-.90*soaked)+.62*rim+.10*foot*(1.-.6*soaked)+.035*wall*(1.-.75*soaked)*(.5+.5*sin(6.28318*ph))*near)/max(.16,c));
vec3 body=vec3(.84,.885,.89)*l*(1.02+.12*rim);
float F=mirrored(max(dot(n,v),.05),.045)*(.75+.25*near);
vec3 shine=toLinear(environment(reflect(-v,n),sign(vSite.x),2.1,inCar(vSite)?1.:0.));
vec3 col=body*dens*(1.-F)+shine*F;float a=dens+(1.-dens)*F;
vec4 s=stains(vOwn);s.a*=1.-soaked;vec3 ink=s.rgb*l*1.05;
#ifdef FAR
col=mix(col,ink+shine*F*.5,s.a);a=mix(a,1.,s.a);
#else
float up=dot(v,vUp),over_=(y-_Juice.x)/max(up,.02)*sqrt(max(0.,1.-up*up));s.a*=1.-.86*step(.0052,_Juice.x)*step(.02,up)*(1.-smoothstep(.050,.060,over_));ink=s.rgb*l*1.05;
col=col+(1.-a)*ink*s.a;a=a+(1.-a)*s.a;
#endif
gl_FragColor=vec4(col,a);
}`,D=a+S+T+`
void main(){
if(dot(_Clip,vec4(vSite,1.))<0.)discard;
vec3 v=normalize(_WorldSpaceCameraPos-vSite),n=normalize(vFace);float c=max(dot(n,v),.0);
vec3 deep=vec3(.205,.027,.008),thin=vec3(.70,.155,.026),col;float a=1.;
if(vTop<.5){
if(dot(n,v)<0.)discard;
float way=c*(.5+.5*smoothstep(0.,.007,vEdge));col=mix(thin,deep*.80,smoothstep(.10,.80,way))*lit(vSite,n)*1.05;
col=mix(col,thin*lit(vSite,n)*1.15,.55*(1.-smoothstep(.0004,.0016,vEdge)));
}else{
vec2 q=vOwn.xz*1000.;float r=vEdge;
vec3 w=normalize(n+.05*(vec3(soft(q*.35),.5,soft(q.yx*.35+7.))-.5));
float foam=0.,ring=0.;
for(int i=0;i<2;i++){float s=i<1?.62:1.15;vec2 g=q*s+float(i)*13.,cell=floor(g),f=fract(g)-.5;float k=h1(cell+5.);if(k<(i<1?.10:.03)+(i<1?.62:.34)*smoothstep(.70,.97,r)){vec2 d=f-(vec2(h1(cell+1.3),h1(cell+4.9))-.5)*.4;float m=length(d)/(.22+.26*k);float b=1.-smoothstep(.85,1.,m);foam=max(foam,b);ring=max(ring,b*smoothstep(.55,.9,m));w=normalize(w+vec3(d.x,0.,d.y)*b*.55);}}
float d=max(dot(w,v),.04),F=mirrored(d,.028);vec3 l=lit(vSite,w);
col=mix(deep*1.15,thin,.55*smoothstep(.90,1.,r)+.22*foam+.45*ring)*l*(1.-F);
vec3 seen=toLinear(environment(reflect(-v,w),sign(vSite.x),2.4,inCar(vSite)?1.:0.));col+=mix(vec3(dot(seen,vec3(.3,.59,.11))),seen,.25)*F*.8;
}
gl_FragColor=vec4(col,a);
}`,O=b(),k=x(),A={transparent:!0,depthWrite:!1,blending:5,blendSrc:201,blendDst:205,blendSrcAlpha:200,blendDstAlpha:201,forceSinglePass:!0},j=class{root=new c;juice;u;v=0;shown=0;reached=0;wet=0;ride=new r;slosh=new e(.075,.62);constructor(e,t=0,r=10,i=.17){let a=this.u={_Juice:{value:new n(0,0,0,Math.random()*9)},_Lean:{value:new n}},s={value:i},c=(t,n)=>{let i=new o(O,new l({name:`檳榔杯`,...A,side:t,defines:t===1?{FAR:1}:{},vertexShader:C,fragmentShader:E,uniforms:{...e,...a,_Fog:s}}));return i.renderOrder=r+n,i.name=`cup`,i},u=this.juice=new o(k,new l({name:`檳榔汁`,...A,depthWrite:!0,side:0,vertexShader:w,fragmentShader:D,uniforms:{...e,...a}}));u.renderOrder=r+1,u.name=`juice`,this.root.add(c(1,0),u,c(0,2)),this.root.name=`檳榔杯`,this.root.visible=!1,this.root.traverse(e=>{e.frustumCulled=!1,t&&e.layers.set(t)})}lining;line(e){return this.lining=e,e.mesh.layers.mask=this.root.children[0].layers.mask,this.root.add(e.mesh),this}get level(){return this.v}set level(e){this.v=p(1,m(0,e))}reset(e=0,t=0){this.v=this.shown=e,this.wet=t,this.reached=e,this.lining?.reset()}spill(){this.v=this.shown=0,this.wet=1,this.reached=.92}hit(e){this.slosh.knock(.1+.3*e),this.wet=p(1,this.wet+.22+.3*e),this.reached=m(this.reached,p(1.06,this.shown+.1+.3*e))}get tips(){return Math.atan(m(.02,(g.high-.003-this.height)/_(g.full)))*180/u}get height(){return g.floor+6e-4+(g.full-g.floor)*this.shown}get visible(){return this.root.visible}show(e){this.root.visible=e,this.juice.visible=e&&this.shown>.004}put(e,t,n,r=1){let{root:i,ride:a,slosh:o,u:s}=this;i.position.copy(e),i.quaternion.copy(t),i.scale.setScalar(r);let c=a.move(e,t,n);this.shown+=(this.v-this.shown)*(c?1-h(-c*9):1),this.reached=m(this.shown,this.reached-c*.012);let l=this.height,u=_(l)-6e-4;o.update(c,a,u,m(.004,l-g.floor),.0745-l),s._Juice.value.set(l,g.floor+(g.full-g.floor)*this.reached,p(1,this.wet),s._Juice.value.w),s._Lean.value.set(o.ex+o.dx,o.ez+o.dz,o.ring,0),this.juice.visible=i.visible&&this.shown>.004,this.lining?.update(c,this.shown>.004?l:0)}get stands(){return this.height}get all(){return this.root.children}};export{_ as i,j as n,T as r,g as t};