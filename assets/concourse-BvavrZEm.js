import{Bo as e,Oc as t,Pd as n,Ro as r,xd as i}from"./index-DW9uhtBW.js";var a=`
uniform sampler2D _Signs,_Granite,terrazzo;
const float DECK=4.438;
float cover(float d,float h,float w){return clamp((min(d+w,h)-max(d-w,-h))/(2.*w),0.,1.);}
vec2 cover(vec2 d,vec2 h,vec2 w){return clamp((min(d+w,h)-max(d-w,-h))/(2.*w),0.,1.);}
#ifndef FLOOR
vec3 roundAt(vec3 p,vec3 n){return p+n*vec3(.16,.10,.16)+vec3(0.,.04,0.);}
float roundness(vec3 p,vec3 n){return (.70+.30*n.y+.05*abs(n.x))*mix(.78,1.,smoothstep(.0,.5,p.y-DECK));}
#endif
#ifdef THING
uniform float _On;
#endif
#ifdef WARES
uniform vec4 _Lies[4];
uniform vec3 _Bulb;
float shaded(vec3 p){
vec3 l=normalize(_Bulb-p);float a=1.;for(int i=0;i<4;i++){vec3 d=_Lies[i].xyz-p;float t=dot(d,l);a*=1.-.82*step(.004,t)*(1.-smoothstep(.0055,.0100+.05*t,length(d-l*t)));}
return a;
}
float beside(vec3 p,vec3 n){
float a=1.;for(int i=0;i<4;i++){vec3 d=_Lies[i].xyz-p;float l=dot(d,d)+1e-6;a*=1.-min(.86,_Lies[i].w/l*max(0.,dot(n,d)/sqrt(l)));}
return a;
}
#endif
#ifdef PANE
#define _On 1.
#endif
#if defined(WARES)||defined(PANE)
uniform vec4 _Case[4];
bool inCase(vec3 p){return all(greaterThan(p,_Case[0].xyz))&&all(lessThan(p,_Case[1].xyz));}
float tube(vec3 p,vec3 r,vec4 t,float blur){
vec2 a=t.xy-p.xz;float l=length(r.xz)+1e-4,along=dot(a,r.xz)/l,off=abs(a.x*r.z-a.y*r.x)/l,y=p.y+r.y/l*along,w=.007+.05*blur;
return smoothstep(-w,w,along)*exp(-off*off/(w*w))*(.007+.004)/(w+.004)*smoothstep(t.z-.04,t.z+.02,y)*smoothstep(t.w+.04,t.w-.02,y);
}
vec3 inBox(vec3 p,vec3 r,float blur,vec3 hall_,vec3 there_){
vec3 t=(mix(_Case[0].xyz,_Case[1].xyz,step(0.,r))-p)/r,h;float d=min(t.x,t.z);h=p+r*d;
float out_=smoothstep(.05,-.35,r.x)*step(r.x,0.)*step(t.x,t.z+.10),on=_On*_Case[0].w;
float side=abs(r.z),soft_=.10+.5*blur;
vec3 wall=vec3(.90,.98,1.02)*mix(.60,1.10,smoothstep(-.1,.45,r.x))*on+.10*there_;
wall*=mix(1.,.36,smoothstep(.56-soft_,.56+soft_,side)*(1.-.75*smoothstep(.84,.97,side)*(1.-saturate(blur))))*mix(1.,.44,smoothstep(.34-soft_,.34+soft_,abs(r.y)));
vec3 seen=mix(wall,mix(vec3(dot(hall_,vec3(.3,.6,.1))),hall_,.45)*.8,out_);
return seen+vec3(7.6,8.2,8.6)*on*(tube(p,r,_Case[2],blur)+tube(p,r,_Case[3],blur));
}
vec3 caseLight(vec3 p,vec3 n,vec3 all_){
float on=_On*_Case[0].w,deep=saturate((p.x-_Case[0].x)/(_Case[1].x-_Case[0].x)),e=0.;
for(int i=2;i<4;i++){
vec4 t=_Case[i];vec2 a=t.xy-p.xz;float d=length(a)+.012,lo=t.z-p.y,hi=t.w-p.y;
e+=saturate(.25+.75*dot(n.xz,a/d))*(hi/length(vec2(hi,d))-lo/length(vec2(lo,d)))/(d+.06);
}
return vec3(.93,1.,1.03)*on*(.062*e+(.30+.10*n.y)*mix(1.,.62,deep))+all_*(.10+.42*saturate(-n.x)*(1.-.7*deep));
}
#endif
#ifdef FLOOR
uniform sampler2D _FloorReflection;
uniform mat4 _FloorMatrix;
uniform float _Matt;
void main(){
if(dot(_Clip,vec4(site,1.))<0.)discard;
vec3 p=site;vec2 at=p.xz;float m=floor(info.z+.5);
vec3 view=normalize(eyePos-p);float dist=length(eyePos-p);
vec2 px=max(vec2(.0004),.5*fwidth(at));float foot=length(px);
vec3 film=texture(_Patina,at*.238+vec2(.61,.27)).rgb;
vec2 scuff=texture(wear,at*.46).rg-.5;
float speck=texture(terrazzo,at*.741).b-.426,worn=texture(wear,at*.331).b-.475;
vec2 cell=at/.30,id=floor(cell),e=(.5-abs(fract(cell)-.5))*.30;
vec3 tone=vec3(hash21(id),hash21(id+17.3),hash21(id+5.1))-.5;
float near=saturate(1.4-foot*190.);
vec2 toEye=normalize(view.xz+1e-4),skinAt=at*.43+vec2(.31,.17);
vec3 skin=texture(terrazzo,skinAt,-.35).rgb;
float pits=(skin.b-texture(terrazzo,skinAt+toEye*.0024,-.35).b)*(1.-.75*smoothstep(3.,10.,dist));
pits*=1.-.90*_Matt;
vec2 seg=vec2(hash21(vec2(floor(cell.x+.5),id.y)+.7),hash21(vec2(id.x,floor(cell.y+.5))+3.1));
vec2 cut=cover(e,vec2(.0032,.0027)*(.8+.5*seg),px)*(.72+.28*seg);
float joint=max(cut.x,cut.y);
vec3 base=vec3(.386,.354,.333)*(1.+.045*tone.x+vec3(.018,0.,-.022)*tone.y);
base*=1.+.25*pits+.05*speck+.05*worn;
vec2 slope=(.55*(skin.rg-.5)*near*.045+.020*scuff*near+.0032*tone.xy)*(1.-.96*_Matt);
float rough=.80,shine=1.;
vec2 post=abs(vec2(p.x-3.5,abs(p.z)-8.));float octagon=max(max(post.x,post.y),(post.x+post.y)*.7071),sill=max(px.x,px.y);
float ring=m>31.5&&m<33.5||m==35.?0.:cover(octagon,1.28,sill),slate=ring*cover(octagon,.98,sill);
if(m==31.||m==34.||ring>0.){
vec2 g=vec2(at.x,at.y+(abs(abs(at.y)-24.)<.5?.30:0.))/.60;vec2 gi=floor(g),ge=(.5-abs(fract(g)-.5))*.60;float gt=hash21(gi+3.3)-.5;
if(ring>0.){vec2 r_=p.xz-vec2(3.5,p.z<0.?-8.:8.);ge=vec2(min(abs(octagon-1.28),abs(octagon-.98)),slate>.5?9.:abs(fract(atan(r_.y,r_.x)/.7854)-.5)*.7854*length(r_));}
vec2 cut_=cover(ge,vec2(.0022),px)*.8;float into=m==31.||m==34.?1.:ring;
cut=mix(cut,cut_,into);joint=max(cut.x,cut.y);
vec3 chip=mix(texture(terrazzo,at*1.31+gt).rgb,vec3(.43),.62*_Matt);
vec3 stone_=vec3(.428,.360,.310)+vec3(.62,.58,.52)*(chip.b-.43)*mix(.45,1.,near)+.12*speck;
stone_=mix(stone_*(1.+.06*gt),vec3(.245,.230,.215)+.16*(chip.b-.43)*near,slate);
base=mix(base,stone_*(1.+.12*pits),into);
rough=.70;shine=1.;slope=mix(slope,(.012*scuff*near+.0025*vec2(gt,tone.y))*(1.-.96*_Matt),into);
}
if(m==32.||m==33.){
vec2 u=info.xy,w=max(vec2(.0004),.5*fwidth(u));
base=vec3(.386,.354,.333)*(1.+.045*tone.x)*(1.+.25*pits+.05*speck);
if(m==32.){
float bar=abs(fract(u.y/.06)-.5)*.06,groove=cover(bar-.030,.0085,w.y),lit=cover(bar-.0195,.0030,w.y);
float end=1.-cover(.5*.30-abs(fract(u.x/.30)-.5)*.30,.006,w.x);
base*=1.-.50*groove*end+.16*lit*end;joint=max(joint*.5,.8*cover(.5*.30-abs(fract(u.x/.30)-.5)*.30,.0026,w.x));
}else{
vec2 d=(fract(u/.06)-.5)*.06;float r=length(d),q=max(w.x,w.y);
base*=1.+.16*(1.-smoothstep(.010-q,.012+q,r))-.42*cover(r-.0145,.0032,q);
}
slope*=.5;rough=1.05;
}
if(m==35.){
vec2 u=info.xy;float w=max(.0004,.5*fwidth(u.y)),slot=cover(abs(fract(u.y/.026)-.5)*.026,.0055,w)*(1.-cover(abs(fract(u.x/.25)-.5)*.25-.125,.010,max(.0004,.5*fwidth(u.x))));
base=vec3(.42,.41,.395)*(1.+.5*worn)*(1.-.85*slot);joint=0.;rough=.5;
}
float lane=exp(-(p.x+6.1)*(p.x+6.1)/5.29)*step(p.x,-2.),edge=max(exp(-9.*max(0.,p.x+9.6)),exp(-9.*max(0.,4.4-p.x)));
base*=1.+.03*lane-.05*film.r-.03*film.g*near-.16*edge*(.6+.8*film.r);
base*=1.-.54*joint;
float gum=smoothstep(.988,1.,hash21(floor(at/.11)+2.7))*(1.-smoothstep(.008,.014,length(fract(at/.11)-.5)*.11))*step(m,31.5);
base*=1.-.30*gum*near;
vec3 n=normalize(vec3(slope.x,1.,slope.y)),ray=reflect(-view,n);
vec3 light=max(vec3(0.),laidLight(p,atlas.x>=.000001,atlas.x>=.000001));
vec3 lit=illuminated(base,p,n,view,light,.30)*gather(p,vec3(0.,1.,0.));
float g=1.-saturate(view.y),mip=1.8+1.5*rough+.5*film.r+(1.-near)*.3;
vec3 seen=roomProbe(p,ray,2.2+rough+2.*_Matt);
if(_Reflectivity>.5&&_Matt<1.){
vec4 proj=_FloorMatrix*vec4(p,1.);
vec2 uv=proj.xy/max(.001,proj.w)*.5+.5;
float inside=saturate(26.*min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)))*step(.001,proj.w);
if(inside>0.){
vec2 st=uv+slope*vec2(.9,1.2);
vec2 size=vec2(textureSize(_FloorReflection,0)),far=vec2(0.,exp2(mip)*2.1/size.y),wide=vec2(exp2(mip)*.6/size.x,0.);
vec3 live=.22*textureLod(_FloorReflection,saturate(st),mip).rgb
+.20*(textureLod(_FloorReflection,saturate(st+far-wide),mip+.5).rgb+textureLod(_FloorReflection,saturate(st-far+wide),mip+.5).rgb)
+.19*(textureLod(_FloorReflection,saturate(st+2.7*far+1.6*wide),mip+1.8).rgb+textureLod(_FloorReflection,saturate(st-2.7*far-1.6*wide),mip+1.8).rgb);
seen=mix(seen,live,inside*(1.-_Matt));
}
}
float sheen=(.040+.74*pow(g,3.6))*shine*(1.+2.2*pits)*(1.-.75*joint)*saturate(1.02-.16*film.r-.10*lane*(1.-g)+.18*worn);
if(m==32.||m==33.)sheen*=.6;
sheen=mix(sheen,.030+.15*pow(g,6.),_Matt);
lit=mix(lit,seen,sheen);
gl_FragColor=vec4(fog(lit),sqrt(saturate(dist/55.)));
}
#elif defined(PANE)
float crushed(vec2 q,float way){
float c=cos(way),s=sin(way);q=vec2(c*q.x+s*q.y,c*q.y-s*q.x);q+=.0011*sin(q.yx*vec2(170.,230.)+vec2(0.,1.7));q*=vec2(85.,820.);
float px=max(length(dFdx(q)),length(dFdy(q)));vec2 i=floor(q),near=vec2(9.);float a=0.,b=0.;
for(int k=0;k<9;k++){
vec2 e=i+vec2(k%3-1,k/3-1);float r=hash21(e);vec2 o=e+.15+.7*vec2(r,fract(r*17.31))-q;float d=dot(o,o),t=fract(r*41.7);t*=t*t;t*=t;
if(d<near.x){near.y=near.x;b=a;near.x=d;a=t;}else if(d<near.y){near.y=d;b=t;}
}
return mix(mix(.5*(a+b),a,smoothstep(0.,.12+px,sqrt(near.y)-sqrt(near.x))),.2,smoothstep(.5,1.6,px));
}
void main(){
if(dot(_Clip,vec4(site,1.))<0.)discard;
vec3 p=site,n=normalize(face),v=normalize(eyePos-p);if(dot(n,v)<0.)n=-n;
vec2 q=abs(n.x)>abs(n.z)?p.zy:p.xy;
vec3 film=texture(_Patina,q*vec2(.44,.53)+.17).rgb;
float f=pow(1.-saturate(dot(v,n)),5.),high=p.y-DECK,hand=exp(-3.*abs(high-1.1))*step(high,2.2);
float smear=film.b*(.05+.40*hand)+.05*film.r;
float m=floor(info.z+.5),frost=0.,blur=.7,ink=0.,a,e=0.,haze=0.,wet=0.,deep=0.;vec3 own=vec3(0.),col;
bool letters=m==40.||m==42.,cup=info.z>65.5&&info.z<66.5,cold=cup&&inCase(p);
if(letters){
vec3 t=texture(_Signs,info.xy,-.5).rgb;ink=saturate((1.-min(t.r,min(t.g,t.b)))*1.13);
if(m<41.&&dot(face,v)<0.)ink*=.34;
if(ink<.03)discard;
own=linearize(max(t-1.+ink,0.)/ink);blur=1.6;
}
if(m==41.){
float y=(info.y+.0034*sin(info.x*157.))/.0125,w=fwidth(y),s=abs(fract(y)-.5);
frost=mix(smoothstep(.25+w,.25-w,s),.5,saturate(w*1.6-.4))*.30+.30;
}
if(cup){
float z=info.y*1000.,w=fwidth(z)+1e-3,on=smoothstep(6.6,7.4,z)*smoothstep(69.6,68.8,z)*saturate(1.4-w/1.3),t=6.2832*(z-7.)/2.6,many=max(0.,paint.a-.5);
n=normalize(n+vec3(0.,.42*cos(t)*on,0.));f=1.-saturate(abs(dot(v,n)));e=f*f*f;float rim=smoothstep(70.4,72.,z);haze=.050+.035*on*(.5+.5*sin(t))+.40*many+1.6*max(0.,paint.a-.94)+(.26+.50*many)*rim+.12*smoothstep(5.8,2.,z)*step(.1,z);
wet=step(paint.a,.35)*step(.01,paint.a)*step(z,.1);deep=wet*max(0.,paint.a-.10)*2.;haze+=wet*(.42*smoothstep(.42,.62,f)*smoothstep(.86,.70,f)-.02);
blur=.35;
}
vec3 ray=reflect(-v,n);if(cold){ray+=1e-4;blur=1.;}
vec3 seen=roomProbe(p,ray,blur),all_=irradiance(p);
if(letters){col=own*all_*(.62+.10*film.r)+(m>41.?own*paint.a*1.6:.025*seen);a=.95*ink;}
else if(cup){
vec3 there=1.45*all_;if(cold){there=caseLight(p,n,all_);seen=inBox(p,ray,.12,seen,all_);}
a=saturate(haze+.52*e+.10*f);
col=seen*(.045+.55*e)*(1.-.6*wet*smoothstep(.75,.95,f))+there*mix(vec3(1.),paint.rgb,1.-wet*step(.001,deep))*(haze+.28*e*(1.-wet)+.02);
float full=1.-(1.-a)*(1.-deep);col=(col+there*paint.rgb*paint.rgb*deep*(1.-a)*(1.-.35*smoothstep(.6,1.,f)))/full;a=full;
}else{
float milk=saturate(info.z*.01-(info.z>250.?3.:1.));
if(info.z>250.&&milk>.004)milk=min(1.,milk*mix(.42,.16+2.1*max(crushed(q,2.30),.8*crushed(q+.31,.98)),smoothstep(.10,.50,milk)));
a=.055+.85*f+.16*smear+.75*milk;a+=(1.-a)*frost;
col=(seen*(.045+.85*f)+all_*(paint.rgb*paint.rgb*.05+.10*smear+.80*milk+.66*frost))/a;
if(info.z>64.5&&info.z<65.5){a=.05+.85*f+.05*smear;col=(seen*(.022+.70*f)+all_*(.0015+.018*smear))/a;}
}
gl_FragColor=vec4(fog(col),a);
}
#elif defined(PLANT)
void main(){
if(dot(_Clip,vec4(site,1.))<0.)discard;
vec4 t=texture(_Signs,info.xy,-.6);
if(t.a<.5)discard;
vec3 p=site,n=normalize(face),v=normalize(eyePos-p);if(dot(n,v)<0.)n=-n;
vec3 l=irradiance(p+vec3(0.,.12,0.));
vec3 light=l*(.86+.44*n.y+.10*abs(n.x))*paint.a*gather(p,vec3(0.,1.,0.));
vec3 col=t.rgb*paint.rgb;
vec3 lit=illuminated(col,p,n,v,light,.25)+linearize(col)*l*vec3(.34,.42,.16)*paint.a;
float f=1.-saturate(dot(v,n));
lit+=(.034+.22*f*f*f*f*f)*paint.a*min(roomProbe(p,reflect(-v,n),2.2),l*1.1);
gl_FragColor=vec4(fog(lit),sqrt(saturate(length(eyePos-p)/55.)));
}
#else
vec3 picture(sampler2D sheet,vec2 uv){return texture(sheet,uv,-.5).rgb;}
#ifdef THING
precision highp sampler2DArray;
uniform sampler2DArray _RealC;
uniform sampler2DArray _RealN;
uniform sampler2D _Shade;
uniform sampler2D _Glow;
const float LEAN[12]=float[12](0.,0.,.075,.044,.055,.071,.142,.056,.247,.234,.243,.7);
uniform sampler2D _Stood;
vec3 tiled(vec3 p,vec3 r,float blur){
float up=r.y/(length(r.xz)+.02),h=p.y+1.3*up-DECK,s=.05+.10*blur;
vec3 wall=mix(vec3(.36,.31,.26),vec3(.70,.65,.58),smoothstep(1.2-s,1.2+s,h));
vec2 at=p.xz+r.xz*(DECK+2.5-p.y)/max(r.y,.05),lamp=vec2(at.x+12.05,mod(at.y+.55,1.2)-.6);
vec3 above=vec3(.66,.61,.53)+vec3(3.4,3.1,2.7)*exp(-max(0.,length(lamp)-.05)/(.03+.07*blur))/(1.+2.*blur);
return _Rooms.rgb*mix(mix(vec3(.22,.20,.18),wall,smoothstep(-s,s,h)),above,smoothstep(2.5-s,2.5+s,h));
}
#ifdef WARES
vec3 there(vec3 p,vec3 r,float blur,int how,vec3 all_){
if(how==0&&inRooms(p))return tiled(p,r,blur);
bool in_=(how==1||how==2)&&inCase(p);vec3 q=p,seen=vec3(0.),shelf=q;vec2 d=vec2(0.),w=d;float on=_On*_Case[0].w,up=0.,under=0.;
if(how==2&&!in_){
if(_Case[0].w>.5&&p.x>2.92&&p.x<4.36&&p.y>DECK+.97){
vec3 e=.55+all_;float t=r.y<-.001?(DECK+.984-p.y)/r.y:1e3,u=r.x>.001?(4.34-p.x)/r.x:1e3;q=p+r*t;
if(t<u&&q.x>2.958&&q.x<3.52&&q.z>5.59&&q.z<6.68){vec2 g=texture(_Patina,q.xz*vec2(3.1,1.3)).rb;return vec3(.50,.50,.485)*e*(.35+.45*smoothstep(.02,.12,length(q.xz-p.xz))+1.1*smoothstep(.30,.62,g.x)-.35*smoothstep(.35,.7,g.y));}
q=p+r*u;if(u<20.&&q.z>5.53&&q.y<DECK+1.94)return mix(vec3(.035,.004,.005),vec3(.40,.012,.018),smoothstep(DECK+.55,DECK+1.1,q.y))*e;
}
}
if(in_)r+=1e-4;
if(how==2&&in_){
float l=length(r.xz)+1e-4;up=r.y/l;d=r.xz/l;w=(mix(_Case[0].xz,_Case[1].xz,step(0.,d))-p.xz)/d;float far=min(w.x,w.y);
int row=0,rows=textureSize(_Stood,0).y;for(int i=1;i<rows;i++)if(texelFetch(_Stood,ivec2(0,i),0).x<p.y+.004)row=i;
shelf=texelFetch(_Stood,ivec2(0,row),0).xyz;int best=-1;float near=far,b_=0.;
for(int i=0;i<int(shelf.y);i++){
vec4 c=texelFetch(_Stood,ivec2(1+3*i,row),0);vec2 o=c.xy-p.xz;float b=dot(o,d),e=dot(o,o)-b*b;
if(b>0.&&e<c.z*c.z&&dot(o,o)>1.1*c.z*c.z){float h=b-sqrt(c.z*c.z-e),y=p.y+up*h;if(h<near&&y<c.w&&y>shelf.x){near=h;best=i;b_=sqrt(e)/c.z;}}
}
under=up<0.?(shelf.x-.004-p.y)/up:1e3;
if(best>=0){
q=p+vec3(d.x,up,d.y)*near;vec4 a=texelFetch(_Stood,ivec2(2+3*best,row),0),c=texelFetch(_Stood,ivec2(3+3*best,row),0);
vec3 tone=q.y>a.w&&q.y<c.w?a.rgb:c.rgb;
return linearize(tone)*caseLight(q,normalize(vec3(-d.x,0.,-d.y)),all_)*(1.05-.65*b_*b_*b_);
}
q=p+vec3(d.x,up,d.y)*far;
}
vec3 hall_=roomProbe(p,r,how==2?(in_?1.:.7):how==1?max(in_?1.:.7,blur):blur);
if(!in_)return hall_;
if(how==1)return inBox(p,r,blur,hall_,all_);
if(w.x<=w.y)seen=d.x>0.?vec3(.97,1.,1.01)*1.10*on+.12*all_:mix(vec3(dot(hall_,vec3(.3,.6,.1))),hall_,.45)*.7;
else seen=vec3(.93,.99,1.)*.70*mix(.75,1.,smoothstep(_Case[0].x,_Case[1].x,q.x))*on+.10*all_;
float low=smoothstep(.010,-.006,q.y-shelf.x);
if(low>0.){
q=p+vec3(d.x,up,d.y)*under;float rod=1.-smoothstep(.0012,.0034,abs(fract(q.z/.026)-.5)*.026);
seen=mix(seen,vec3(.93,1.,1.02)*on*mix(.60+.22*smoothstep(_Case[0].x,_Case[1].x,q.x),.22,rod),low);
}
return seen;
}
vec3 drops(vec2 u,float much){
vec3 best=vec3(0.);
for(int i=0;i<2;i++){
float s=i==0?.0052:.0021;vec2 c=u/s+float(i)*7.3,id=floor(c),q=fract(c)-.5;float a=hash21(id),b=hash21(id+31.7);
float r=(.16+.30*b*b)*step(a,much*(i==0?.42:.60));q-=(vec2(hash21(id+3.1),hash21(id+9.7))-.5)*(1.-2.*r);q.y*=.86;
float l=length(q);if(l<r)best=vec3(q/r,1.);
}
return best*saturate(1.6-900.*max(fwidth(u.x),fwidth(u.y)));
}
#endif
void main(){
if(dot(_Clip,vec4(site,1.))<0.)discard;
vec3 p=site,n=normalize(face),v=normalize(eyePos-p),r=reflect(-v,n);
float m=floor(info.z+.5),f=1.-saturate(dot(v,n)),f5=f*f*f*f*f,polish=.36;
vec2 uv=info.xy,q=m>49.?uv*.5:abs(n.y)>.65?p.xz:abs(n.x)>abs(n.z)?p.zy:p.xy;
vec3 base=paint.rgb,col=base,film=texture(_Patina,q*.41).rgb,got=texture(_Shade,atlas).rgb,glow=texture(_Glow,atlas).rgb,light;
float worn=texture(wear,q*.47).b;got=max(got*got*1.6,vec3(.05));glow*=glow*4.;
float open=dot(got,vec3(.3,.6,.1));
vec3 open_=irradiance(atlas.x>.000001?p+vec3(0.,.10,0.):roundAt(p,n));
if(atlas.x>.000001)light=got*open_*gather(p,n)+glow*_On;
else{
open=1.;light=open_*roundness(p,n)*gather(p,n);
if(atlas.y>0.){
float l=2.5*atlas.y;open=min(1.,l);vec3 there_=light*l*(.80+.28*n.y);
#ifdef WARES
if(inCase(p))there_=caseLight(p,n,open_)*mix(.55,1.,min(1.,l*1.6));
#endif
light=there_;
}
}
#ifdef WARES
if(_Lies[0].w>0.){float near=beside(p,n);if(atlas.x>.000001)light-=glow*_On*(1.-shaded(p));light*=near;open*=near;}
#endif
float seenBy=saturate(.14+1.05*open+.5*_On*dot(glow,vec3(.33)));
vec3 across=vec3(0.),shine=vec3(0.);float soft=3.;
#ifdef WARES
int looks=0,how0=0,how1=0;vec3 at1=p,way0=r,way1=r,way2=r,much0=vec3(0.),much1=much0,much2=much0;float wide0=0.,wide1=0.,dimmed=1.;
vec3 metal=vec3(0.),rest=metal;vec2 aged=vec2(0.);
#endif
if(m<4.5||m==22.){
vec3 on=m==4.?base:picture(_Signs,uv)*base+.004,room=light;
light=m==4.?vec3(mix(2.9,5.4,step(_Reflectivity,.5))):vec3(1.62*paint.a);
light=mix(m==4.?.45*room:m==22.?.75*room:.42*room,light,_On);col=m==22.?mix(.02*on+.004,on,_On):on;
if(m!=4.){shine=vec3((.03+.55*f5)*(1.-.5*film.r));soft=1.2+1.6*film.b;}
#ifdef WARES
}else if(m>61.5){
soft=-1.;polish=.7;bool pet=m==63.||m==65.;vec2 at=pet?vec2(mod(uv.x,4.),uv.y):uv*vec2(textureSize(_Signs,0))/3000.;
float wet=m==66.?0.:pet?step(3.5,mod(uv.x+.2,8.)):paint.a,ice=m==63.?step(7.5,uv.x):0.,cold=inCase(p)?1.:0.;
vec3 T=normalize(vec3(-n.z,1e-4,n.x)),B=cross(T,n),drop=wet>.03?drops(at,wet):vec3(0.);
if(dot(n,v)<0.)n=-n;
vec3 N=normalize(n+.85*(T*drop.x+B*drop.y));r=reflect(-v,N);f=1.-saturate(dot(v,N));f5=f*f*f*f*f;
looks=1;how0=how1=1;way0=r;wide0=.12+.5*wet*(1.-drop.z);
if(m==63.){
vec3 tint=linearize(base),d=refract(-v,N,1./1.34);vec2 h=normalize(n.xz+1e-5);
float q=clamp(-dot(h,d.xz)/max(dot(d.xz,d.xz),1e-3),0.,1.35);
vec2 e=h+2.*q*d.xz;vec3 back=normalize(vec3(e.x,.7*n.y,e.y)),o=refract(d,-back,1.34);
float lost=.94;if(dot(o,o)<.5){o=reflect(d,-back);lost=.62;}
float thick=paint.a<.004?.62*q+.10+3.4*f*f*f:.80*q+.05+1.6*f*f*f;
float haze=paint.a;
if(ice>.5){vec3 frost=texture(_Patina,at*vec2(9.,5.)).rgb;float vein=texture(_Patina,at*vec2(21.,2.6)+.4).b;haze=saturate(.40+1.5*(frost.r-.28)+.6*frost.g+.8*(vein-.45));light*=.80+.5*vein;}
col=base;light*=haze;
looks=2;how1=2;at1=p+d*2.*q*.031;way1=o;much1=pow(tint,vec3(thick))*lost*mix(1.,.45,smoothstep(.70,1.,f))*(1.-haze)*(1.-f5);
much0=vec3(.030+.80*f5);
}else if(m==66.){
vec2 px=1./vec2(textureSize(_Signs,0)),d1=dFdx(uv),d2=dFdy(uv),e=max(px,.7*(abs(d1)+abs(d2)));vec3 a=dFdx(p),b=dFdy(p);float side=sign(d1.x*d2.y-d1.y*d2.x);
vec3 X=normalize((a*d2.y-b*d1.y)*side+1e-9),Y=normalize((b*d1.x-a*d2.x)*side+1e-9);
float h=texture(_Signs,uv,-.7).r,w=texture(_Signs,uv-vec2(e.x,0.),-.7).r,o=texture(_Signs,uv+vec2(e.x,0.),-.7).r,s=texture(_Signs,uv-vec2(0.,e.y),-.7).r,t=texture(_Signs,uv+vec2(0.,e.y),-.7).r;
vec2 g=4.5*e;float w2=texture(_Signs,uv-vec2(g.x,0.),1.).r,o2=texture(_Signs,uv+vec2(g.x,0.),1.).r,s2=texture(_Signs,uv-vec2(0.,g.y),1.).r,t2=texture(_Signs,uv+vec2(0.,g.y),1.).r;
vec3 rub=texture(_Patina,p.xz*7.3+p.y).rgb,fine=texture(_Patina,p.xz*19.+p.y).rgb;
N=normalize(n-3.6*((o-w)*X*px.x/e.x+(t-s)*Y*px.y/e.y)-5.*((o2-w2)*X*px.x/g.x+(t2-s2)*Y*px.y/g.y)+.17*paint.a*((fine.r-.5)*X+(fine.g-.5)*Y)+.05*((rub.r-.4)*X+(rub.b-.4)*Y));
float hollow=saturate((texture(_Signs,uv,3.).r-h)*3.2+(texture(_Signs,uv,4.6).r-h)*1.6),deep=max(smoothstep(.60,.30,h)*.6,hollow)*paint.a,old=saturate(.35+.9*(rub.b-.4)+.8*rub.r)*paint.a;
base=mix(base,base*vec3(.80,.74,.66),saturate(.30*deep+.45*old));metal=linearize(base)*(1.-.62*hollow);
looks=2;way0=reflect(-v,N);wide0=.25;much0=vec3(.55);way1=reflect(-v,normalize(N+.16*X-.10*Y));wide1=1.9;much1=vec3(.45);aged=vec2(hollow,old);
rest=metal*(atlas.y<.000001?.45:0.)*light;
col=base;light*=.10*(1.-.5*hollow);
}else if(m==65.){
vec3 tint=pow(linearize(base),vec3(.35/max(.16,dot(v,N))));
col=vec3(.86);light*=.05;looks=2;how1=2;at1=p-v*.012;way1=-v;much1=tint*(1.-.55*f*f*f)*.96;much0=vec3(.05+.80*f5);
}else{
vec3 ink=picture(_Signs,uv)*base;if(m==67.){ink=mix(base,vec3(.900,.888,.840),smoothstep(.34,.97,picture(_Signs,uv).r));light*=.90;wet=0.;drop=vec3(0.);looks=0;}
if(m==62.){
metal=linearize(ink);col=ink;light*=.30;
looks=2;way1=reflect(-v,n);wide1=1.5;much1=metal*.92;much0=vec3(.020+.75*f5);gleam=metal*.16*light;
}else{col=ink;light*=1.12;much0=vec3(.022+.70*f5);}
light*=1.+.28*drop.z*(.5-drop.y);
}
dimmed=mix(1.,seenBy,.35*(1.-cold));
}else if(m==7.){
looks=1;how0=3;wide0=1.3;much0=vec3(1.);col=vec3(0.);polish=.6;soft=-1.;
}else if(m==8.){
float bent=1.-paint.a,lines=0.,flat_=smoothstep(.80,.30,abs(r.y)),down=0.;vec3 below=vec3(0.);
if(bent>.6){
float u=abs(n.x)>abs(n.z)?p.z:p.x;vec3 along=vec3(n.z,0.,-n.x);
r=normalize(r+along*(.006*sin(u*6.1+p.y*3.7)+.002*sin(p.y*17.+u*4.))+vec3(0.,.005*sin(p.y*6.7+u*5.3)+.0015*sin(u*19.),0.));
float far=(p.y-4.438)/max(.01,-r.y);vec2 at=p.xz+r.xz*min(far,60.),px=.5*fwidth(at)+.0012+.0035*far,cell=at/.30;
vec2 cut=cover((.5-abs(fract(cell)-.5))*.30,vec2(.0032,.0026),px);float foot=length(px);
float t=hash21(floor(cell))-.5,worn_=texture(wear,at*.331,2.).b-.475;
below=linearize(vec3(.436,.426,.420)*(1.+.10*t*saturate(1.4-foot*9.)+.35*worn_)*(1.-.46*max(cut.x,cut.y)*min(1.,.012/foot+.35)))*mix(vec3(dot(open_,vec3(.3,.6,.1))),open_,.45)*mix(1.05,1.75,smoothstep(0.,.55,far));
below*=1.+.16*sin(u*9.7+1.2*sin(u*4.1+.6));down=smoothstep(-.012,-.045,r.y);flat_=0.;
}else{
float turn=atan(r.z,r.x)*.1591549+bent*(.035*sin(q.x*23.+q.y*5.)+.028*sin(q.x*9.-q.y*31.));
for(int i=0;i<2;i++){
float many=i==0?17.:46.,s=turn*many,l=floor(s),wide=fwidth(s);
float a=hash21(vec2(mod(l,many),many)),b=hash21(vec2(mod(l+1.,many),many)),k=mix(a,b,smoothstep(.36-.3*bent,.64+.3*bent,s-l));
lines+=(i==0?1.:.45)*mix(k*k*(3.-2.*k)-.5,0.,smoothstep(.6,1.8,wide));
}
}
float dark=max(.13,.95+1.9*lines),lamp=smoothstep(.28,.62,lines);
much0=linearize(base)*seenBy*(1.-.20*film.r)*(.96+.4*f5);gleam=much0*mix(vec3(.62,.63,.64)*lamp*flat_*(1.-.6*bent),below,down);
looks=1;how0=3;way0=r;wide0=.35+.9*bent;much0*=mix(1.,dark,flat_)*(1.-down);
col=base*.16;polish=1.;soft=-1.;
#endif
}else if(m<49.5||m>61.5){
vec3 ink=picture(_Signs,uv)*base;
#ifndef WARES
if(m==7.||m==8.)ink=vec3(.32);if(m==63.||m==65.)ink=.7*base;if(m==67.)ink=mix(base,vec3(.90,.89,.84),smoothstep(.34,.97,ink.g/max(base.g,.02)));
#endif
col=ink*(1.-.10*film.r);light*=m<6.||m>61.5?.92:m==9.?1.45:atlas.x>.000001?2.:2.8;
shine=vec3((m==9.?.075+.55*f5:.030+.50*f5)*(1.-.5*film.r)*paint.a*seenBy);soft=m==9.?.25:1.8;
}else{
int k=int(m-49.5);
vec4 c=texture(_RealC,vec3(uv,float(k))),lie=texture(_RealN,vec3(uv,float(k)));
bool wiped=k==1&&paint.a>.99;if(wiped){c=vec4(mix(c.rgb,vec3(.80),.72),c.a*.62);film.r*=.35;}
vec2 s=(lie.ra*2.-1.)*LEAN[k],d1=dFdx(uv),d2=dFdy(uv);vec3 a=dFdx(p),b=dFdy(p);float side=sign(d1.x*d2.y-d1.y*d2.x);
vec3 X=normalize((a*d2.y-b*d1.y)*side+1e-9),Y=normalize((b*d1.x-a*d2.x)*side+1e-9),N=normalize(n+s.x*X+s.y*Y);
light*=1.+.7*(N.y-n.y)+.35*dot(N-n,v);
float rough=c.a,rub=paint.a*smoothstep(.36,.60,worn+.35*(film.b-.3));
base*=c.rgb*1.25;
float dirt=saturate((.55+1.1*film.r)*(1.-smoothstep(.08,.62,open))+.9*smoothstep(.46,.72,film.b+.4*(worn-.5)))*(wiped?.10:k==1||k==6?.45:k==7||k==8?.3:1.);
base=mix(base,base*vec3(.46,.42,.36)+vec3(.010,.009,.007),.70*dirt);rough=mix(rough,.85,.5*dirt);
if(k<6&&k!=1||k==11){vec3 marks=texture(_Patina,q*(k==11?1.3:2.1)+.3).rgb;float scuff=(k==11?.62:.34)*smoothstep(.06,.34,marks.g+.6*marks.r)+.30*smoothstep(.05,.30,marks.r);base=mix(base,vec3(.30,.27,.22),scuff);rough=mix(rough,.8,.6*scuff);}
r=reflect(-v,normalize(mix(n,N,smoothstep(.05,.5,rough))));
if(k==1||k==6||k==0&&rub>.5){
if(k==0)base=vec3(.72,.71,.69);
shine=linearize(base)*seenBy*(1.-.25*film.r)*(.92+.4*f5);soft=.5+4.4*rough;polish=1.;
col=base*sqrt(k==1?.10:.24)*(1.+.75*smoothstep(.02,.81,_Night.y));if(k==1)across=Y*.13;
}else{
col=mix(base,k==4||k==5?base*.62+.30:k==9?base*.7+.12:base*.55+.42,.75*rub)*(1.-.10*film.r);rough=mix(rough,.8,.7*rub);
if(k==7||k==8){soft=-1.;gleam=(k==8?.30*pow(f,1.9)+.05:.06*f*f*f)*(linearize(base)*.8+.03)*light;}
else{float even=(1.-rough)*(1.-rough);shine=vec3((.040*(1.+1.3*even)+even*.62*f5)*(1.-.5*rough)*(1.-.35*film.r)*seenBy);soft=.3+4.*rough;}
polish=.5*(1.-rough);
}
#ifdef WARES
if(k==1&&atlas.y>0.&&atlas.x<.000001){looks=1;how0=1;way0=reflect(-v,normalize(mix(n,N,.4)));wide0=.8;much0=linearize(base)*(1.-.25*film.r);soft=-1.;}
#endif
n=N;
}
#ifndef WARES
if(soft>=0.){
bool steely=across!=vec3(0.),tiles=inRooms(p);
gleam+=(steely?.5:1.)*shine*(tiles?tiled(p,r,soft):roomProbe(p,r,soft));
if(steely)for(int i=0;i<2;i++){vec3 w=normalize(r+(i==0?across:-across));gleam+=.25*shine*(tiles?tiled(p,w,soft+1.):roomProbe(p,w,soft+1.));}
}
#else
if(soft>=0.){
bool steely=across!=vec3(0.);
looks=steely?3:1;how0=how1=0;way0=r;way1=normalize(r+across);way2=normalize(r-across);wide0=soft;wide1=soft+1.;much0=shine*(steely?.5:1.);much1=much2=.25*shine;
}
for(int i=0;i<looks;i++)gleam+=(i==0?much0:i==1?much1:much2)*there(i==1?at1:p,i==0?way0:i==1?way1:way2,i==0?wide0:wide1,i==0?how0:how1,open_);
if(m==66.){
float hollow=aged.x,old=aged.y,lum=dot(gleam,vec3(.3,.6,.1));vec3 seen=mix(vec3(lum),gleam,.6)*(.66+.85*smoothstep(.25,1.5,lum)),R=way0;vec3 sun=normalize(vec3(-.35,.86,-.30)),sun2=normalize(vec3(-.55,.70,.45));float hot=pow(saturate(dot(R,sun)),70.)*2.6+pow(saturate(dot(R,sun2)),46.)*1.5;
seen*=mix(.26,1.16,smoothstep(-.05,.95,R.y+.35*dot(R,normalize(vec3(-.6,.2,.5)))));seen+=vec3(1.,.985,.95)*hot*(1.-.8*hollow)*(1.-.5*old);
gleam=metal*seen*(1.06-.24*old)+rest;
}
if(m==7.){
float t=(p.x+9.6)/max(.04,-r.x);vec2 at=uv+vec2(r.z,r.y)*t*.24414+.0016*(film.rb-.4)*t/.3,e=(at-paint.rg)/vec2(.24414,.13428);
float line=texture(_Patina,p.zx*vec2(.9,26.)).r-.35,in_=r.x<0.?smoothstep(0.,.06,e.x)*smoothstep(1.,.94,e.x)*step(-.02,e.y)*smoothstep(1.,.80,e.y):0.;line+=.7*(texture(_Patina,p.zx*vec2(.31,71.)+.4).g-.4);
vec3 room=gleam,hung=textureLod(_Signs,clamp(at,paint.rg+.002,paint.rg+vec2(.242,.132)),1.5+5.*t).rgb;
vec3 wall=linearize(hung)*open_*1.05;
col=vec3(.80,.81,.81)*(.42+.05*line-.05*film.b);light*=.9;
gleam=mix(room,wall,in_);gleam=mix(vec3(dot(gleam,vec3(.3,.6,.1))),gleam,.72)*(.40+.50*f5)*(1.+.24*line)*(1.-.22*film.b)*seenBy;
}
gleam*=dimmed;
if(m==9.&&_Lies[0].w>0.){
vec3 l=normalize(_Bulb-p);float s=dot(r,l)-1.;
gleam+=vec3(1.,.94,.84)*_On*paint.a*step(0.,dot(n,l))*(1.9*exp(s*2600.)+.16*exp(s*170.))*(atlas.x>.000001?saturate(1.6*dot(glow,vec3(.33))):.8)*(1.-.6*film.r);
}
#endif
vec3 lit=illuminated(col,p,n,v,light,polish);
gl_FragColor=vec4(fog(lit),sqrt(saturate(length(eyePos-p)/55.)));
}
#else
const vec4 NORTHERN[11]=vec4[11](vec4(-49.8,.05,.14,.24),vec4(-40.4,.17,.06,.04),vec4(-32.8,.04,.04,.04),vec4(-24.6,.31,.69,.44),vec4(-18.76,.11,.19,.19),vec4(-13.,.37,.33,.23),vec4(18.2,.52,.62,.58),vec4(27.,.20,.13,.08),vec4(33.4,.12,.09,.08),vec4(43.,.39,.27,.19),vec4(48.4,.68,.25,.10));
const vec4 SOUTHERN[5]=vec4[5](vec4(-4.3,.29,.16,.12),vec4(-36.,.29,.36,.41),vec4(-28.,.17,.17,.15),vec4(-15.7,.66,.41,.08),vec4(36.,.33,.35,.41));
vec3 boxesIn(vec3 p,vec3 r){
if(r.y>-.01||abs(r.x)<.02)return vec3(0.);
float t=(r.x<0.?-9.49-p.x:4.29-p.x)/r.x;
if(t<=0.||t>30.)return vec3(0.);
vec2 h=(p+r*t).yz,s=vec2(.05+.055*t,.10+.10*t);vec3 sum=vec3(0.);
float up=smoothstep(.75+s.x,.75-s.x,abs(h.x-(r.x<0.?5.773:6.058)));
if(up<=0.)return sum;
if(r.x<0.)for(int i=0;i<11;i++)sum+=NORTHERN[i].yzw*smoothstep(1.5+s.y,1.5-s.y,abs(h.y-NORTHERN[i].x));
else for(int i=0;i<5;i++)sum+=SOUTHERN[i].yzw*smoothstep(1.5+s.y,1.5-s.y,abs(h.y-SOUTHERN[i].x));
return 6.*up*sum*(1.-smoothstep(0.,.24,_Night.y));
}
void main(){
if(dot(_Clip,vec4(site,1.))<0.)discard;
vec3 p=site,n=normalize(face),v=normalize(eyePos-p),r=reflect(-v,n),pr=abs(n);
float m=floor(info.z+.5),high=p.y-DECK,dist=length(eyePos-p);
vec2 uv=info.xy,q=pr.y>.65?p.xz:pr.x>pr.z?p.zy:p.xy;
vec3 base=paint.rgb,col=base;
float f=1.-saturate(dot(v,n)),f5=f*f*f*f*f;
vec2 px=max(vec2(.0004),.5*fwidth(q));
float worn=texture(wear,q*.47).b,polish=.36;
vec3 film=texture(_Patina,q*.41).rgb;
bool leaf=m==15.||m==16.,small=leaf||atlas.x<.000001;
vec3 light=laidLight(leaf?p+vec3(0.,.10,0.):small?roundAt(p,n):p,!small,true);
if(!leaf)light*=(small?roundness(p,n):1.)*gather(p,n);
vec3 ray=r,across=vec3(0.),shine=vec3(0.);float soft=-1.;
if(m==4.||m==3.||m==20.||m==22.||m==23.){
float mirrored=step(_Reflectivity,.5);
float dark=circuits(p);
bool lamp=m==4.||m==23.,burns=m==20.||m==23.;
vec3 on=lamp?base:picture(_Signs,uv),room=light;
if(lamp)light=vec3(mix(2.9,5.4,mirrored));
else{
light=vec3(1.62*paint.a);
float glaze=.03+.55*f5;
if(m==3.)on=on*(1.+(1.-saturate(dark))*(.16*smoothstep(.10,.55,max(on.r,max(on.g,on.b)))+.62*smoothstep(.15,.7,min(on.r,min(on.g,on.b)))))+.055*texture(_Signs,uv,3.2).rgb*(1.-saturate(dark));
on=on*base+.004;
if(mirrored<.5){shine=vec3(glaze*(1.-.5*film.r));soft=1.2+1.6*film.b;}
}
if(dark>0.)light=mix(light,burns?light*emergency(p)*(lamp?1.:.80):lamp?.45*room:m==22.?.75*room:.42*room,dark);
col=m==22.?mix(on,.02*on+.004,dark):on;
if(m==23.&&base.g<.3*base.r){float e=1.-abs(dot(n,v));col=mix(vec3(1.9,.62,.30),vec3(.85,.02,.012),smoothstep(0.,.26,e*e));light=vec3(1.);}
}else if(m==5.){
col=picture(_Signs,uv)*base*(1.-.10*film.r);
shine=vec3((.030+.50*f5)*(1.-.5*film.r)*paint.a);soft=1.8;
}else if(m==17.){
col=picture(_Signs,uv)*base*(.965-.07*film.r)+.006;
ray=normalize(r+.006*(vec3(film.b,film.r,film.b)-.5));
shine=vec3((.042+.70*f5)*(1.-.45*film.r));soft=.35+1.5*film.r*film.r;
}else if(m==7.){
float lower=step(p.y,7.235),c=(p.x+8.60)/.60,id=floor(c),e=(.5-abs(fract(c)-.5))*.60;
float tone=hash21(vec2(id,floor(p.z/7.9)))-.5,cut=cover(e,.0042,px.x)*(1.-lower)*pr.y;
col=base*(1.+.030*tone*(1.-lower)-.07*film.r+.05*(worn-.45))*(1.-.80*cut);
ray=normalize(r+(1.-lower)*vec3(.030*tone+.012*sin(c*6.2832),0.,0.)+.010*vec3(sin(p.z*1.7+3.*id),0.,sin(p.x*.9+p.z*.6)));
shine=vec3((.035+.62*f5)*(1.-cut)*(1.-.4*film.r));soft=2.0;
gleam=(.050+.80*f5)*(1.-cut)*(1.-.4*film.r)*boxesIn(p,ray)*(1.-saturate(circuits(p)));
light=mix(light,vec3(dot(light,vec3(.3,.6,.1))),.80-.55*lower)*1.48+.006;
float rim=1.-smoothstep(.35,.95,pr.y);shine*=1.-rim;gleam*=1.-rim;light*=1.-.62*rim;
}else if(m==8.){
vec2 size=vec2(1.12,.63),c=vec2(q.x,high-.495)/size,id=floor(c),e=(.5-abs(fract(c)-.5))*size;
float tone=hash21(id+floor(n.x*3.))-.5;
vec2 cut=cover(e,vec2(.0018,.0028),px)*vec2(.55,1.),lip=cover(e-.0070,vec2(.0030),px)*vec2(.2,.8);
float joint=max(cut.x,cut.y);
float soot=film.r*(.004+.07*smoothstep(.35,0.,high)),rub=film.b*.02*exp(-7.*abs(high-1.05));
col=base*(1.+.022*tone+.010*(worn-.45)-soot-rub);
col*=1.-.66*joint*min(1.,.0055/max(px.x,.0004)+.35);col+=.030*max(lip.x,lip.y)*(1.-joint);
ray=normalize(r+vec3(.010*tone,.012*(hash21(id+3.1)-.5),.010*tone)+.006*(texture(wear,q*.33).x-.5)*vec3(0.,1.,0.));
shine=vec3((.030+.62*f5)*(1.-joint)*(1.-.25*film.r));soft=1.7+.5*film.r;
if(p.x>4.45)shine*=abs(n.z)>.5?.15:smoothstep(6.95,6.35,p.y+r.y*(p.x-4.4)/max(-r.x,.02));
light=light*vec3(1.10,1.05,1.03);light/=1.+.42*max(0.,dot(light,vec3(.3,.6,.1))-.55);
}else if(m==9.){
vec3 chip=texture(terrazzo,q*1.31).rgb;
float join=cover((.5-abs(fract((pr.x>pr.z&&pr.y<.65?p.z:p.x)/1.2)-.5))*1.2,.0022,px.x);
col=base*(1.+1.9*(chip.b-.43)*saturate(1.3-(px.x+px.y)*70.))*(1.-.5*join)*(.94+.12*worn);
shine=vec3(.028+.45*f5);soft=2.6;
if(paint.a<.5){
vec2 cut=q/.90+vec2(.37,.61)*floor(pr.x+.5)+vec2(.71,.23)*floor(pr.y+.5);
col=base*2.*texture(_Granite,cut).rgb*(.97+.06*worn)*(1.-.75*join*step(.27,paint.a));
if(pr.y<.65)light*=1.22;
float edge=smoothstep(.45,.60,pr.y)*smoothstep(.95,.85,pr.y);
shine=vec3((.045+.38*f5)*(1.-.35*film.r)+.10*edge);soft=1.9+.8*film.b;
}
}else if(m==10.||m==11.){
vec2 cut;
if(m==10.){
float round_=uv.x*4.,w=max(.0008,.5*fwidth(uv.x)*3.9);
cut=vec2(cover((.5-abs(fract(round_+.5)-.5))*.974,.0060,w),cover((.5-abs(fract((uv.y-.55)/1.02)-.5))*1.02,.0050,max(.0004,.5*fwidth(uv.y))));
}else cut=vec2(cover((.5-abs(fract(q.x/1.45)-.5))*1.45,.0035,px.x)*paint.a,0.);
light*=mix(1.82,1.,paint.a);
float joint=max(cut.x,cut.y),rub=film.b*.05*exp(-4.*abs(high-.9))+.10*film.r*exp(-5.*max(0.,high));
col=base*(1.-.80*joint)*(1.-rub-.035*film.r+.03*(worn-.45));
ray=normalize(r+.010*vec3(0.,sin(p.y*2.3)+.6*sin(p.y*5.1+p.z),0.));
shine=vec3((.042+.72*f5)*(1.-joint)*(1.-.4*film.r));soft=.55+1.2*film.b;
light=mix(light,vec3(1.5*dot(light,vec3(.3,.6,.1))),smoothstep(-.3,-.9,n.y));
}else if(m==1.||m==2.||m==6.||m==21.){
vec3 metal=linearize(base);
float level=step(.65,pr.y),along=pr.x>pr.z?p.z:p.x;
if(m==2.)r=reflect(-v,tubeNormal(n,v,min(1.4,dist*_Pixel/.02)));
float line=hash21(vec2(floor((level>.5||m==6.?along:p.y)*700.),3.))-.5,fine=saturate(1.5-(m==6.?px.x:px.y)*900.);
float bend=.16*sin(along*1.9+p.y*1.7)+.07*sin(along*5.3+p.y*3.);
across=m==6.?.13*vec3(pr.z,0.,pr.x):vec3(0.,m==2.?.05:.13,0.)+level*vec3(.10,0.,.10);
soft=m==2.?1.0:2.1;
ray=normalize(r+vec3(0.,.02*bend,0.));
float seen=1.+1.5*bend;
if(m==1.&&level<.5)seen*=mix(.66,1.10,smoothstep(.10,1.10,high))*(1.+.16*sin(along*2.9+.9*sin(along*1.3))*smoothstep(1.3,.6,high));
float touched=film.r*(.22+.35*exp(-5.*abs(high-1.)))+.30*film.b*exp(-6.*abs(high-.95));
float room=saturate(.35+1.2*dot(light,vec3(.3,.6,.1)));
shine=metal*(m==2.?1.10:1.06)*seen*room*(1.+.14*line*fine)*(1.-.35*touched)*(.92+.4*f5);
float satin=1.-paint.a;shine*=1.-.45*satin;
float there=along+.45*(pr.x>pr.z?r.z:r.x),bands=(1.-level)*(.66*sin(there*8.3+1.9*sin(there*2.7+1.))+.34*sin(there*17.+2.2*sin(there*5.1)))*(.75+.25*sin(there*1.27+2.))*smoothstep(-.7,.8,high);
bands*=bands<0.?.62:1.;
if(satin>0.)shine*=max(.35,1.+bands);
col=base*sqrt(mix(m==2.?.05:.13+.10*touched,.86,satin))*(1.+satin*(1.10*bands-.10*line*fine))*mix(1.,.90+.12*smoothstep(0.,.9,high),satin);polish=1.;
float late=smoothstep(.02,.81,_Night.y);col*=1.+.90*late*(1.-satin);polish=1.-.62*late;
if(m==21.){
vec2 h=q/.0135;h.x+=.5*mod(floor(h.y),2.);
float hole=(1.-smoothstep(.26,.36,length(fract(h)-.5))),fade=saturate(1.6-(px.x+px.y)*160.);
shine*=1.-.85*mix(.30,hole,fade);col*=1.-.85*mix(.30,hole,fade);
}
}else if(m==12.){
float cutz=cover((.5-abs(fract((pr.x>pr.z?p.z:p.x)/1.45)-.5))*1.45,.0030,px.x);
col=base*(1.-.6*cutz)*(1.-.12*film.r);
shine=vec3((.012+.40*f5)*(1.-cutz));soft=1.+film.b;
}else if(m==13.||m==14.){
col=base*(1.-.10*film.r+.05*(worn-.45));
shine=vec3((m==13.?.040:.030)*(1.+14.*f5)*(1.-.5*film.r));soft=m==13.?.8+film.b:2.6;
}else if(leaf){
float mid=abs(uv.x-.5)*2.,vein=m==15.?cover(uv.x-.5,.020,.5*fwidth(uv.x)+.004):0.;
float side=abs(fract(uv.y*7.-mid*1.6)-.5)*2.,near=saturate(1.6-dist*.35);
col=base*(1.+.10*(1.-mid)-(m==15.?.10*smoothstep(.80,1.,side)*near:.0))*(1.+.25*vein);
col*=.93+.16*texture(wear,p.xz*1.7+p.y).b;
vec3 l=light;
float up=abs(n.y),through=saturate(-dot(n,v)*0.+.5-.5*n.y);
light=l*(.54+.54*up)*paint.a+l*vec3(.20,.28,.07)*(m==15.?through:0.)*paint.a;
shine=vec3((m==15.?.030:.012)*(1.+9.*f5)*paint.a);soft=2.4;
}else if(m==18.){
float grain=hash21(floor(p.xz*170.)+floor(p.y*170.));
col=base*(.55+.9*texture(terrazzo,p.xz*2.3).b+.20*(grain-.5)*saturate(1.5-px.x*340.));
light*=paint.a;
}else if(m==27.){
float lie=texture(wear,uv*7.3).b-.475,nap=texture(wear,uv*21.).r-.5;
col=base*(1.+(.34*lie+.30*nap)*saturate(1.35-dist*.42));
gleam=(.30*pow(f,1.9)+.05)*(linearize(base)*.8+.03)*light*(1.+.8*nap);
}else if(m==28.){
vec2 a=vec2(atan(n.z,-n.x)*.62+dot(p.xz-vec2(3.5,8.*sign(p.z)),vec2(-n.z,n.x)),p.y);
vec3 cloud=texture(_Patina,a*.31+.13).rgb;
col=base*(1.+.09*(texture(wear,a*.23).b-.45)-.07*cloud.r-.05*cloud.b*exp(-3.*abs(high-1.)));polish=0.;
}else if(m==29.){
float on=1.-saturate(circuits(p));vec2 d=uv-.5,e=vec2(abs(d.x),d.y);float r=length(d);
float sign=base.g>base.r?min(max(e.x-.135,abs(e.y+.17)-.25),max(e.y*.66+e.x*.75-.285,-e.y)):min(abs(r-.36)-.055,max(e.x-.235,abs(e.y)-.062));
light=mix(light,vec3(1.),on);shine=vec3(.030+.50*f5);soft=.8;float aa=max(fwidth(d.y),.004);
col=vec3(.050)+on*base*(1.15*(1.-smoothstep(-aa,aa,sign))+.10*exp(-14.*max(0.,sign)));
}else if(m==19.){
float weave=sin(q.x*2600.)*sin(q.y*2600.);
col=base*(1.+.05*weave*saturate(1.2-px.x*2400.)-.10*film.r);
gleam=.05*pow(f,3.)*linearize(base)*light;
}else{
col=base*(1.-.08*film.r+.05*(worn-.45));
shine=vec3(.022+.30*f5);soft=3.;
}
if(soft>=0.){
bool steely=across.y>0.;vec3 seen=vec3(0.);int looks=steely?3:1;
for(int i=0;i<looks;i++)seen+=(steely?i==0?.44:.28:1.)*roomProbe(p,i==0?ray:normalize(ray+(i==1?across:-across)),i==0?soft:soft+.5);
if(steely)seen=mix(vec3(dot(seen,vec3(.3,.6,.1))),seen,.55);
gleam+=shine*seen;
}
float dirt=(1.-smoothstep(.006,.20,high))*step(m,14.5)*(m==4.||m==3.?0.:1.)*step(-.02,high);
col*=1.-dirt*(.08+.22*saturate((.55-worn)*3.));
vec3 lit=illuminated(col,p,n,v,light,polish);
gl_FragColor=vec4(fog(lit),sqrt(saturate(dist/55.)));
}
#endif
#endif
`,o={value:new n(0,0,0,0)},s={value:[[9,9,9,0],[-9,-9,-9,0],[0,0,0,0],[0,0,0,0]].map(e=>new n(...e))},c={_RealC:{value:null},_RealN:{value:null}};function l(n,l){let{uniforms:u,vertexShader:d}=n.materials.Station,f=e=>e.replace(`varying vec3 site,face;`,`varying vec3 site;centroid varying vec3 face;`).replace(`varying vec2 atlas;`,`centroid varying vec2 atlas;`);for(let[p,m,h]of[[`Body`,``,`_Signs`],[`Floor`,`FLOOR`,`_Signs`],[`Pane`,`PANE`,`_Signs`],[`Greens`,`PLANT`,`_Greens`],[`Thing`,`THING`,`_Signs`],[`Ware`,`THING`,`_Signs`],[`Wide`,``,`_Wide`],[`Desk`,``,`_Desk`]]){let g=p===`Pane`,_=n.materials[`Hall`+p]=new i({name:`Hall`+p,defines:{PLATFORM:1,UPPER:1,...m&&{[m]:1},...m===`THING`&&{PLACES:48},...p===`Ware`&&{WARES:1},...p===`Body`&&{ABOARD:1}},uniforms:{...u,...l,_Stir:o,_Signs:l[h]??l._Signs,...m===`THING`?c:g?{_Case:s}:{}},vertexShader:f(d),fragmentShader:t+f(e)+a,side:g||m===`PLANT`?2:0,transparent:g,depthWrite:!g,forceSinglePass:!0});g&&r(_)}}function u(e){return e.materials.HallBody??(f??=p(e))}var d=(e,t)=>t===f?u(e):t,f;function p({materials:e}){let t={materials:{...e}};return l(t,{_Signs:{value:null},_Granite:{value:null}}),t.materials.HallBody}export{d as a,c as i,u as n,o,l as r,s as t};