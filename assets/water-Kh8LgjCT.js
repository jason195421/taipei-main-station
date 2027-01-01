import{t as e}from"./rolldown-runtime-P3Pd_6ND.js";import{Bo as t,Bu as n,Cd as r,Nd as i,Oc as a,Pd as o,Xu as s,Yu as c,ad as l,fd as u,v as d,xd as f,zu as p}from"./index-DW9uhtBW.js";import{a as m,o as h}from"./shaders-DLNVGdW3.js";import{i as g,n as _}from"./model-D6oVMm_X.js";var v=e({Water:()=>k,sqrt:()=>b}),{random:y,sqrt:b,min:x,max:S,sin:C,cos:w,PI:T,hypot:E}=Math,D=300,O=9.81,k=class{s;landed;pool;drops;reach=0;wet=0;pour=0;eye=0;full=0;thick={value:1};lips=[];n=0;fall=new Float32Array(D*4);life=new Float32Array(D*4).fill(-1);places=new c(this.fall,4).setUsage(n);hits=Array.from({length:6},()=>new o(0,0,9,0));hit=0;feet=[new o,new o];spot=new o;p=new i;constructor(e,n){this.s=n;let{u:o}=e;for(let[e,t]of[[62,9],[80,5],[108,3],[140,6],[172,3],[205,5],[236,6],[262,9],[288,18],[300,25],[312,30],[324,30],[336,21],[348,8],[28,3]]){let n=e*T/180;this.lips.push({bone:g.HEAD,p:new i(C(n)*_.opening[0],_.opening[1]-.006,_.mid.z+w(n)*_.opening[0]),rate:t,next:y()})}this.lips.push({bone:g.HEAD,p:_.beak[0].clone().add(new i(0,-.02,0)),rate:2.6,next:y()},{bone:g.JAW,p:_.beak[1].clone().add(new i(0,-.02,0)),rate:4.2,next:y()}),_.fingers.forEach((e,t)=>e.forEach((e,n)=>this.lips.push({bone:g.HAND+t,p:e.clone().add(new i(0,-.006,0)),rate:[8,5,3,9][n],next:y()}))),this.lips.push({bone:g.HAND,p:_.pencil.clone().addScaledVector(_.along,-.098).add(new i(0,-.004,0)),rate:11,next:y()});for(let[e,t]of[[g.HEAD,0],[g.JAW,1]])for(let n of[0,.14,.3,.48])for(let r of n?[1,-1]:[1]){let a=_.beak[t],o=_.hinge;this.lips.push({bone:e,p:new i(r*(.035+.26*n),a.y+(o.y-a.y)*n-.015,a.z+(o.z-a.z)*n),rate:n?30:44,next:y(),only:`pour`})}for(let[e,t,n]of[[.18,.7,24],[.27,.78,30],[.36,.74,17],[.45,.8,34],[.52,.72,22],[.63,.76,28]])this.lips.push({bone:g.HEAD,p:new i(e-.055,2.33,t-.07),rate:n,next:y(),only:`eye`});let c=new s,v=new u(1,1);c.index=v.index,c.setAttribute(`position`,v.getAttribute(`position`)),c.setAttribute(`fall`,this.places),c.instanceCount=0,c.boundingSphere=new r(new i,1e5),this.drops=new l(c,new f({name:`Drops`,uniforms:{...o,_Thick:this.thick},vertexShader:h,fragmentShader:m,...d,side:2})),this.drops.name=`drops`,this.drops.frustumCulled=!1,this.drops.renderOrder=3,this.drops.visible=!1;let b=new p(new Uint8Array(4),1,1),x={value:b};b.needsUpdate=!0,this.pool=new l(new u(2.6,2.6,1,1).rotateX(-T/2),new f({name:`Pool`,uniforms:{...o,_FloorReflection:x,_Feet:{value:this.feet},_Hits:{value:this.hits},_Pool:{value:this.spot}},vertexShader:`
void main(){
vec4 w=modelMatrix*vec4(position,1.);
site=w.xyz*vec3(1.,1.,-1.);face=vec3(0.,1.,0.);info=vec4(0.);paint=vec4(1.);atlas=vec2(0.);
gl_Position=projectionMatrix*viewMatrix*w;
}`.replace(/^/,`varying vec3 site,face;varying vec4 info,paint;varying vec2 atlas;`),fragmentShader:a+t+`
uniform sampler2D _FloorReflection;uniform mat4 _FloorMatrix;
uniform vec4 _Feet[2],_Hits[6],_Pool;
float hills(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(hash21(i),hash21(i+vec2(1.,0.)),f.x),mix(hash21(i+vec2(0.,1.)),hash21(i+1.),f.x),f.y);}
void main(){
if(dot(_Clip,vec4(site,1.))<0.)discard;
vec2 p=site.xz-_Pool.xy;float r=length(p);
float clear=1.-.34*exp(-r*r*5.);
for(int i=0;i<2;i++){
vec2 q=site.xz-_Feet[i].xy;float s=sin(_Feet[i].z),k=cos(_Feet[i].z);q=vec2(q.x*k-q.y*s,q.x*s+q.y*k);
q.y+=.045;clear*=1.-_Feet[i].w*(.62*(1.-smoothstep(.35,1.25,length(q/vec2(.052,.135))))+.24*exp(-dot(q,q)*44.));
}
float shade=(1.-clear)*(1.-smoothstep(.9,1.28,r));
float film=0.;vec3 col=vec3(0.);
if(_Pool.w>0.&&_Pool.z>0.){
float d=r-_Pool.z*(.50+.62*hills(site.xz*3.1)+.20*hills(site.xz*9.7)+.05*hills(site.xz*31.));
film=smoothstep(.012,-.02,d)*_Pool.w;
if(film>.003){
vec3 view=normalize(eyePos-site);vec2 slope=.05*(vec2(hills(site.xz*21.),hills(site.zx*23.+4.))-.5);
for(int i=0;i<6;i++){vec2 q=site.xz-_Hits[i].xy;float a=_Hits[i].z,l=length(q)+1e-4,w=l-a*.34;slope+=q/l*sin(w*190.)*exp(-w*w*1900.)*_Hits[i].w*exp(-a*3.4);}
vec3 n=normalize(vec3(slope.x,1.,slope.y)),ray=reflect(-view,n);
vec3 shine=linearize(environment(ray,1.,.5,0.))*(1.-circuits(site));
if(_Reflectivity>.5){
vec4 proj=_FloorMatrix*vec4(site,1.);vec2 uv=proj.xy/max(.001,proj.w)*.5+.5;float edge=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
shine=mix(shine,textureLod(_FloorReflection,saturate(uv+slope*.09),1.3).rgb,saturate(edge*26.)*step(.001,proj.w));
}
vec3 led=torch(site,n,view,.96);float fresnel=.03+.97*pow(1.-saturate(dot(n,view)),4.);
col=shine*(.30+.70*fresnel)+led.y*vec3(.5,.56,.62)*.6;film*=.66;
}
}
float all=1.-(1.-shade)*(1.-film);if(all<.004)discard;
gl_FragColor=vec4(fog(col*film/all),all);
}`,...d,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2})),this.pool.name=`pool`,this.pool.renderOrder=-2,this.pool.visible=!1,this.pool.onBeforeRender=()=>{x.value=o._Reflectivity.value>.5?o._FloorReflection.value:b},e.actors.add(this.pool,this.drops)}shed(){let e=this.lips.filter(e=>!e.only&&e.rate<5),t=e[Math.floor(y()*e.length)];t.next=0,this.late=t}late;step(e,t=e=>this.s.y){let{s:n,p:r,fall:i,life:a}=this,o=n.root.visible;if(this.thick.value=1+this.full+1.5*this.pour-.35*this.eye,this.pool.visible=o||this.wet>0,this.drops.visible=o||this.n>0,o)for(let o of this.lips)for(o.next-=e*o.rate*(o.only?this[o.only]:n.run*(o.bone===g.HAND||o.bone===g.HAND+1?x(1,.4+n.run):1)),o===this.late&&(this.late=void 0,o.next=-.001);o.next<0;){if(o.next+=.72+.56*y(),this.n>=D)continue;let e=this.n++*4;n.point(o.bone,o.p,r),i[e]=r.x,i[e+1]=r.y,i[e+2]=r.z,i[e+3]=.25,a[e]=(y()-.5)*.05,a[e+1]=(y()-.5)*.05,a[e+2]=t(r)}for(let t=0;t<this.n;t++){let s=t*4;i[s+3]+=O*e,i[s]+=a[s]*e,i[s+1]-=i[s+3]*e,i[s+2]+=a[s+1]*e;let c=i[s+1]<=a[s+2];if(!c&&o){let e=i[s]-n.x,t=i[s+2]-n.z,r=w(n.heading),a=C(n.heading),o=e*r-t*a,l=e*a+t*r;i[s+1]<n.y+1.49&&i[s+1]>n.y+1.25&&E(o/.215,(l+.01)/.09)<1&&(c=!0)}if(!c)continue;i[s+1]<=a[s+2]+.02&&(this.hits[this.hit++%6].set(i[s],i[s+2],0,.1+.1*y()),this.landed?.(r.set(i[s],a[s+2],i[s+2]),i[s+3]));let l=--this.n*4;for(let e=0;e<4;e++)i[s+e]=i[l+e],a[s+e]=a[l+e];t--}for(let t of this.hits)t.z+=e;let s=this.drops.geometry;s.instanceCount=this.n,this.n&&(this.places.clearUpdateRanges(),this.places.addUpdateRange(0,this.n*4),this.places.needsUpdate=!0),n.feet.forEach((e,t)=>this.feet[t].set(e.x,e.z,e.yaw,o?S(0,1-e.lift/.07):0)),this.pool.position.set(n.x,n.y+.004,n.z),this.spot.set(n.x,n.z,this.reach,this.wet)}carry(e){for(let t=0;t<this.n;t++)this.fall[t*4+2]+=e;for(let t of this.hits)t.y+=e}clear(){this.n=0,this.wet=this.reach=this.pour=this.eye=0,this.pool.visible=this.drops.visible=!1}};export{v as n,k as t};