import{Au as e,Md as t,Nd as n,Oc as r,Pd as i,Ru as a,Uu as o,ed as s,kd as c,pd as l,xd as u}from"./index-DW9uhtBW.js";var{PI:d}=Math,f=new n(0,1,0),p=0xe7a83d,m=0xbd1f1a,h=6367513,g=0xf8d584,_=353367;function v(e,t,n=0){let r=e.getAttribute(`position`).count,i=new Float32Array(4*r);for(let e=0;e<r;e++)i.set([(t>>16)/255,(t>>8&255)/255,(t&255)/255,n],e*4);return e.setAttribute(`ink`,new o(i,4)),e}function y(t,n,r,i,a,o,s){return v(new e(i,a,o).translate(t,n,r),s)}function b(e,t,n,r){return v(new c(t,n,6,56).rotateX(-d/2).translate(0,e,0),r,1)}function x(e,t,n,r){let i=e.clone().lerp(t,.5),o=new l().setFromUnitVectors(f,t.clone().sub(e).normalize());return v(new a(n,n,e.distanceTo(t),12).applyQuaternion(o).translate(i.x,i.y,i.z),r)}function S(e,n,r=0,i=48){return v(new s(e.map(([e,n])=>new t(e,n)),i),n,r)}function C(e,t,n={value:new i}){return new u({side:2,uniforms:{...e,...t,lit:n},vertexShader:`
attribute vec4 ink;
varying vec3 pt,n,own;
varying vec2 st;
varying vec4 tint;
void main(){
own=position;
vec4 p=modelMatrix*vec4(position,1.);
pt=p.xyz*vec3(1.,1.,-1.);
n=normalize(mat3(modelMatrix)*normal)*vec3(1.,1.,-1.);
st=uv;tint=ink;
gl_Position=projectionMatrix*viewMatrix*p;
}`,fragmentShader:r+`
varying vec3 pt,n,own;
varying vec4 tint;
varying vec2 st;
uniform sampler2D paper,leather;
uniform vec4 lit,fists[2],stands[2];
float grain(vec2 p){vec2 i=floor(p),f=p-i;f*=f*(3.-2.*f);vec4 h=fract((i.x+vec4(0.,1.,0.,1.))*vec4(.1031,.1031,.1031,.1031)+(i.y+vec4(0.,0.,1.,1.))*.1307);h=fract(h*(h+33.33)*(h*7.13+1.7));return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
float hall(vec3 r){
float c=r.y>0.?mix(.55,.22,smoothstep(0.,.5,r.y)):mix(.50,.34,smoothstep(0.,-.7,r.y));
if(r.y>.06){vec2 p=abs(fract(r.xz/r.y*vec2(.62,.80)+vec2(.31,.17))-.5);c+=5.5*(1.-smoothstep(.16,.22,p.x))*(1.-smoothstep(.09,.15,p.y))*smoothstep(.06,.35,r.y);}
else if(r.y<-.10){vec2 p=abs(fract(r.xz/r.y*vec2(.42,.55)+vec2(.31,.17))-.5);c+=1.7*(1.-smoothstep(.08,.30,p.x))*(1.-smoothstep(.05,.24,p.y))*smoothstep(-.10,-.4,r.y);}
return c;
}
void main(){
vec3 N=normalize(n),V=normalize(cameraPosition*vec3(1.,1.,-1.)-pt);
if(dot(N,V)<0.)N=-N;
vec3 base=tint.rgb;
float far=sqrt(clamp(distance(cameraPosition*vec3(1.,1.,-1.),pt)/55.,0.,1.));
if(tint.w>3.5&&tint.w<4.5){gl_FragColor=vec4(lit.rgb*(.2+1.4*lit.a)+.1*lit.a,far);return;}
float shaded=1.;
if(tint.w>4.5){for(int i=0;i<2;i++){float d=length(pt.xz-stands[i].xy)/max(stands[i].z,.01);shaded*=1.-.62*stands[i].w*(1.-smoothstep(.35,1.75,d));}}
else if(tint.w>2.5)base*=texture2D(leather,st).rgb;
else if(tint.w>1.5)base=texture2D(paper,st).rgb;
float metal=step(.5,tint.w)*(1.-step(1.5,tint.w));
vec3 light=max(irradiance(pt+.08*N),vec3(mix(.16,.03,_Night.x)));
float shine=pow(max(dot(N,normalize(V+vec3(.35,1.,.14))),0.),33.);
vec3 refl=reflect(-V,N);
float stripe=smoothstep(.93,.99,cos(refl.x*13.))*smoothstep(.2,.6,refl.y);
float diffuse=.77+.29*N.y+.09*N.x;
vec3 paint=pow(max(base,vec3(0.)),vec3(2.2))*diffuse*(1.+metal*(.24*sin(27.*refl.x)+.28*sin(15.*refl.y)));
float under=1.;
if(tint.w>2.5&&tint.w<3.5)for(int i=0;i<2;i++){vec3 f=fists[i].xyz*vec3(1.,1.,-1.);float d=length(pt.xz-f.xz)/(.05+.36*max(0.,f.y-pt.y));under*=1.-.62*exp(-d*d);}
if(tint.w>.1&&tint.w<.45){
float a=atan(own.x,own.z),up=own.y;vec2 q=vec2(abs(a)*6.+own.x*3.,up*4.6);
float lum=dot(base,vec3(1.)),cloud=1.;if(tint.w>.3)cloud=grain(q+.6*sin(q.yx*2.3))*.62+grain(q*vec2(4.1,2.3)+7.)*.38;
vec3 c=pow(max(base,vec3(0.)),vec3(2.2))*mix(.46,1.14,smoothstep(.20,.62,cloud))*(.74+.30*N.y);
float f=.055+.75*pow(1.-clamp(dot(N,V),0.,1.),5.);
c+=f*hall(refl)*(lum>.02?1.:.55)+.55*pow(max(dot(N,normalize(V+vec3(.25,1.3,.2))),0.),lum<.2?46.:120.);
gl_FragColor=vec4(light*c,far);return;
}
paint*=shaded;
gl_FragColor=vec4(under*light*(paint+(stripe*step(tint.w,2.5)+shine*step(tint.w,4.5))*mix(.15,.94,metal)*mix(vec3(1.),base,metal))+under*lit.rgb*lit.a*step(2.5,tint.w)*step(tint.w,3.5)*(.3+.5*smoothstep(.16,.5,length(st-.5))),far);
}`})}export{m as a,b as c,h as d,_ as i,x as l,g as n,C as o,p as r,S as s,y as t,v as u};