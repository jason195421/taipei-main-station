import{Ks as e,Us as t,Ws as n,Xs as r}from"./index-DW9uhtBW.js";var i=`
void main(){
limb=0.;vec4 a=vec4(0.),b=vec4(0.),c=vec4(0.);
for(int i=0;i<4;i++){float w=weight[i];if(w<=0.)continue;int k=int(bone[i]+.5)*3;if(bone[i]>5.5&&bone[i]<11.5)limb+=w;a+=w*_Bones[k];b+=w*_Bones[k+1];c+=w*_Bones[k+2];}
vec4 p=vec4(position,1.);vec3 n=facing.xyz/127.;
rest=position;open=matter.x/255.;kind=matter.y;
turnA=a.xyz;turnB=b.xyz;turnC=c.xyz;own=n;
vec4 world=modelMatrix*vec4(dot(a,p),dot(b,p),dot(c,p),1.);
at=world.xyz*flip;frame0=normalize(modelMatrix[0].xyz)*flip;frame1=normalize(modelMatrix[1].xyz)*flip;frame2=normalize(modelMatrix[2].xyz)*flip;
gl_Position=projectionMatrix*viewMatrix*world;
}
`,a=`
float cell(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float cloud(vec3 p){
vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);
return mix(mix(mix(cell(i),cell(i+vec3(1.,0.,0.)),f.x),mix(cell(i+vec3(0.,1.,0.)),cell(i+vec3(1.,1.,0.)),f.x),f.y),
mix(mix(cell(i+vec3(0.,0.,1.)),cell(i+vec3(1.,0.,1.)),f.x),mix(cell(i+vec3(0.,1.,1.)),cell(i+vec3(1.,1.,1.)),f.x),f.y),f.z);
}
vec3 lift(vec3 n,float h){
vec3 dx=dFdx(at),dy=dFdy(at),r=cross(dy,n),s=cross(n,dx);float d=dot(dx,r);
return normalize(abs(d)*n-sign(d)*(dFdx(h)*r+dFdy(h)*s));
}
float joint(float d,float wide){return 1.-smoothstep(.25,1.,abs(d)/max(wide,.9*fwidth(d)));}
void main(){
if(dot(_Clip,vec4(at,1.))<0.)discard;
int k=int(kind+.5);
if(_Own>.5&&k!=0&&k!=3&&k!=6&&k!=7)discard;
if(!gl_FrontFacing&&k!=0)discard;
vec3 n=vec3(dot(turnA,own),dot(turnB,own),dot(turnC,own));
n=normalize(frame0*n.x+frame1*n.y+frame2*n.z);
vec3 eye=_WorldSpaceCameraPos-at,v=normalize(eye),p=rest;
float px=max(length(dFdx(p)),length(dFdy(p))),near=1.-smoothstep(.0012,.0045,px),ao=open,shut=0.,gloss=.045,rough=.6,steel=0.,gullet=0.;
vec3 base=vec3(.62,.62,.60);
if(k==0){
float x=abs(p.x),trunk=step(limb,.4);
float round_=length(vec2(p.x/.108,(p.z+.022)/.092)),inside=smoothstep(1.06,.94,round_)*smoothstep(1.41,1.46,p.y);
float line=.8*joint(p.y-.967-.085*(1.-exp(-(.101-p.z)/.06)),.0012)*trunk;
line=max(line,joint((p.y-.797-.110*(1.-pow(1.-saturate(x/.17),1.7)))*.88,.0012)*step(x,.19)*(1.-limb));
shut=line;
float deep=(p.y-.797-.110*(1.-pow(1.-saturate(x/.17),1.7)))*.88;ao*=1.-.34*smoothstep(-.0068,-.0040,deep)*step(deep,.0016)*step(x,.19)*(1.-limb);
float old=cloud(p*vec3(9.,3.,9.));
base*=mix(vec3(1.),vec3(.965,.955,.925),.5*old+.25*smoothstep(.5,.0,p.y));
base*=mix(vec3(1.),vec3(1.,.90,.70),inside);
}else if(k==1||k==2){
base=toLinear(vec3(1.,.785,.02))*1.06;
vec3 d=p-_Mid;
vec3 out_=normalize(d);float high=atan(out_.y,out_.z)+.628,over_=high>0.?2.57:1.81,agape=1.+.17*_Gape;
gullet=k==1&&out_.z>0.?smoothstep(1.,.86,pow(abs(out_.x)/(.330*agape),over_)+pow(abs(high)/((high>0.?.505:.405)*agape),over_)):0.;float y=d.y/.375,turn=atan(d.x,d.z);
float run=cloud(vec3(turn*19.,y*1.3,3.)),under=0.;
for(int i=0;i<2;i++){float u=turn-atan(_EyeAxis[i].x,_EyeAxis[i].z);under=max(under,smoothstep(.42,.1,abs(u))*smoothstep(-.22,-.36,y));}
float lime=smoothstep(.45,.8,run)*(under*.7+smoothstep(-.70,-.90,y));
base=mix(base,vec3(.62,.60,.36),.08*min(1.,lime));
base*=.97+.05*cloud(p*vec3(5.,3.,5.));
if(near>0.&&k==1){
float s=0.;
for(int i=0;i<3;i++){float f=float(i);vec2 q=vec2(turn*.375+f*.7,d.y);float a=.6+f*1.9;q=vec2(cos(a)*q.x-sin(a)*q.y,sin(a)*q.x+cos(a)*q.y);
float strip=q.y*260.;vec3 id=vec3(floor(q.x*7.+cell(vec3(floor(strip),f,2.))*9.),floor(strip),f);
s+=step(.955,cell(id))*(1.-smoothstep(.02,.16+260.*px,abs(fract(strip)-.5)))*smoothstep(0.,.2,.5-abs(fract(q.x*7.+cell(vec3(floor(strip),f,2.))*9.)-.5));}
base=mix(base,vec3(.74,.72,.46),.05*near*min(1.,s));rough+=.06*s*near;
}
rough=1.7;
if(k==2){base*=.10;gloss=.02;}else ao=mix(1.,ao,.3+.5*smoothstep(-.55,-.85,y));
}else if(k==3||k==7){
vec3 d=p-_Mid;float far=length(d)/.375;
base=mix(toLinear(vec3(.96,.53,.02)),toLinear(vec3(.985,.61,.03)),saturate(.5*smoothstep(1.1,2.2,far)+.5*smoothstep(-.1,.9,own.y)));
base*=.98+.04*cloud(p*vec3(14.,5.,14.));
rough=1.7;
if(k==7){base=mix(toLinear(vec3(.34,.09,.03)),toLinear(vec3(.95,.48,.03)),smoothstep(1.15,1.75,far));gloss=.035;}
}else if(k==4)base=vec3(.78,.78,.77);
else if(k==5){
int i=p.x>0.?0:1;vec3 d=p-_EyeAt[i];float out_=dot(d,_EyeAxis[i]);d-=_EyeAxis[i]*out_;
float a=length(d-_Pupil[i].xyz),r=length(d)/.108,soft=max(.0007,fwidth(a));
base=mix(toLinear(vec3(.20,.56,.82)),toLinear(vec3(.13,.44,.70)),smoothstep(.70,1.02,r)*.7);
base=mix(base,vec3(.004),smoothstep(_Pupil[i].w+soft,_Pupil[i].w-soft,a)*step(.05,out_));gloss=.06;rough=.8;
}else{
float t=dot(p-_Pencil,_Along);vec3 q=p-_Pencil-_Along*t;
base=toLinear(vec3(.90,.62,.06));
if(t>.0835+.0014*sin(6.*atan(q.x,q.y)))base=toLinear(vec3(.83,.66,.42));
if(t>.1025)base=vec3(.012);
if(t<-.0960)base=toLinear(vec3(.83,.66,.42))*(length(q)<.0011?.05:1.);
gloss=.035;
}
for(int i=0;i<_Stain.length();i++){
vec4 s=_Stain[i];vec3 d=p-s.xyz;if(s.w<=0.||dot(d,d)>.10)continue;
vec3 a=_Across[i].xyz;float f=_Across[i].w,x=dot(d,a),y=-d.y,r=length(d),torn=.6*cloud(p*48.+f)+.4*cloud(p*130.+f);
if(abs(dot(d,cross(a,vec3(0.,1.,0.))))>.15)continue;
float k=smoothstep(1.,.84,r/(.026+.042*torn));x+=.004*(cloud(vec3(y*26.,f,2.))-.5);
for(int j=0;j<4;j++){
float q=cell(vec3(float(j)*3.1,f*7.,5.)),to=(float(j)-1.5)*.016+.010*(q-.5),far=s.w*(.30+.70*q),wide=.0046*(1.-.30*y/far);
k=max(k,step(0.,y)*smoothstep(wide,.6*wide,abs(x-to))*smoothstep(far+.001,far-.003,y));k=max(k,smoothstep(.0066,.0048,length(vec2(x-to,(y-far)*.7))));
}
vec3 g=p*115.+f;k=max(k,step(.86+1.0*r,cell(floor(g)))*smoothstep(.46,.32,length(fract(g)-.5)));
vec3 dye=toLinear(_Dye[i].rgb);base=mix(base,dye*mix(1.,.15+.6*dot(base,vec3(.21,.72,.07)),_Dye[i].w)*(.80+.35*torn),.95*k);gloss+=.02*k;
}
float wet=k==0?_Wet:0.;vec3 skin=n;
if(wet>0.&&px<.012){
vec3 q=p;
q.xz+=.012*(cloud(q*vec3(7.,8.,7.)+vec3(0.,.35*_Flow,0.))-.5);
float broad=cloud(vec3(q.x*30.,q.y*.8+.10*_Flow,q.z*30.)),thin=cloud(vec3(q.x*95.+7.,q.y*1.1+.16*_Flow,q.z*95.));
float stream=smoothstep(.40,.95,broad),thread=smoothstep(.66,.92,thin)*(1.-smoothstep(.0006,.0032,px));
float lump=cloud(vec3(q.x*30.,q.y*7.+_Flow*4.6,q.z*30.)),quick=cloud(vec3(q.x*95.,q.y*13.+_Flow*9.,q.z*95.));
float seen=1.-smoothstep(.0012,.009,px);
skin=lift(n,wet*seen*(.0011*stream*(.55+.9*lump)+.00042*thread*(.35+1.1*quick)));
base*=1.-.05*wet*thread*seen;
rough*=1.-.75*wet;gloss+=.030*wet;
}
if(steel>0.){base=mix(base,vec3(.16),steel);gloss=mix(gloss,.55,steel);rough=mix(rough,.9,steel);}
if(shut>0.){base*=mix(vec3(1.),vec3(.90,.86,.78),shut);ao*=1.-.05*shut;}
n=normalize(n+v*max(0.,.03-dot(n,v)));
skin=normalize(skin+v*max(0.,.03-dot(skin,v)));float nv=saturate(dot(skin,v)),fresnel=gloss+(k==0?.8:.5)*pow(1.-nv,5.);
vec3 way=_TorchOrigin.xyz-at,beam=torchAt(at);way=normalize(way);
float face=dot(n,way);
vec3 lit=bodyLight(at,gl_FrontFacing?n:vec3(0.,1.,0.));
if(!gl_FrontFacing){gl_FragColor=vec4(lit*.018*_Seen,sqrt(saturate(length(eye)/55.)));return;}
vec3 light=lit*mix(.22,1.,ao)*_Bright+beam*(saturate(face)*.66+.02)*mix(.35,1.,ao);
const vec3 GOLD=vec3(.95,.60,.17);vec3 up_=_Ball-at;float far2=dot(up_,up_),broad_=.375/sqrt(far2),over=0.;
if(k==0||k==6){float c=dot(n,up_)/sqrt(far2);over=broad_*broad_*(c>broad_?c:pow(max(0.,c+broad_),2.)/(4.*broad_));over=2.8*over+(k==0?.16*smoothstep(1.02,1.34,p.y):0.);light+=over*GOLD*lit*_Bright*mix(.5,1.,ao);}
vec3 from=vec3(0.);for(int i=0;i<3;i++)if(_Flames[i].w>0.){vec3 l=_Flames[i].xyz-at;l.z-=clamp(l.z,-1.1,1.1);float d2=dot(l,l);from+=l*(_Flames[i].w/(d2*sqrt(d2)+.3));}
float much=length(from);if(much>1e-5)light*=mix(1.,.24+1.36*saturate(.42+.58*dot(n,from/much)),saturate(much*14.));
vec3 ray=reflect(-v,skin);
vec3 mirrored=room(at,ray,rough<.3?.6:1.6*rough+.8);
if(k==0){float b=dot(ray,up_),h=b*b-far2+.1406;if(b>0.)mirrored=mix(mirrored,GOLD*lit*.55*_Bright,smoothstep(-.05,.05,h));}
for(int i=0;i<3;i++){
vec4 lamp=_Flames[i];if(lamp.w<=0.)continue;
vec3 to=lamp.xyz-at;float along=ray.z,t=clamp((to.z*0.+dot(ray,to)*along-to.z)/max(1e-3,1.-along*along),-1.2,1.2);
vec3 l=to+vec3(0.,0.,t);float d2=dot(l,l),c=saturate(dot(ray,l*inversesqrt(d2)));
mirrored+=flameTone*lamp.w*(26.*pow(c,900.)+1.1*pow(c,60.))/(1.+.16*d2);
}
vec4 odd=_Flames[3];if(odd.w>0.){vec3 l=odd.xyz-at;float d2=dot(l,l),c=saturate(dot(ray,l*inversesqrt(d2)));mirrored+=_Odd.rgb*odd.w*(20.*pow(c,900.)+pow(c,60.))*exp(-_Odd.a*d2);}
float hot=saturate(dot(ray,way));
float haze=k==5?.12:1.;vec3 sheen=beam*(face>0.?1.:0.)*(9.*pow(hot,1500.)+haze*(.55*pow(hot,90.)+.10*pow(hot,14.)));
vec3 col=base*light+mirrored*fresnel*mix(.12,1.,ao)+sheen*(fresnel/gloss)*(.6+.4*wet);
gl_FragColor=vec4(col*_Seen*(1.-.993*gullet),sqrt(saturate(length(eye)/55.)));
}
`,o=`
varying vec3 at,rest,own;
varying float open,limb;
varying vec3 turnA,turnB,turnC;
flat varying float kind;
flat varying vec3 frame0,frame1,frame2;
`,s=t+`
uniform vec4 _Bones[63];
attribute vec4 facing,bone,weight;
attribute vec2 matter;
`+o+i,c=n+e+`
uniform vec3 _Mid,_EyeAt[2],_EyeAxis[2],_Pencil,_Along;
uniform vec4 _Pupil[2];
uniform float _Wet,_Flow,_Own,_Seen,_Bright,_Gape;uniform vec3 _Ball;
uniform vec4 _Stain[6],_Across[6];uniform vec4 _Dye[6];
`+o+a,l=`
uniform vec4 _Feet[2],_Stand;uniform float _Dry,_Light;
float soleAt(int i,vec2 p,out vec2 q){
vec4 foot=_Feet[i];q=p-foot.xy;float s=sin(foot.z),c=cos(foot.z);q=vec2(q.x*c-q.y*s,q.x*s+q.y*c);if(i==1)q.x=-q.x;
return min(min(length((q-vec2(.002,-.153))/vec2(.030,.035)),length((q-vec2(.004,.002))/vec2(.046,.036))),length((q-vec2(.017,-.075))/vec2(.025,.088)));
}
float toesAt(vec2 q){
float d=length((q-vec2(-.028,.050))/vec2(.0135,.017));
d=min(d,length((q-vec2(-.007,.053))/vec2(.0085,.0115)));d=min(d,length((q-vec2(.010,.047))/vec2(.008,.0105)));d=min(d,length((q-vec2(.0255,.038))/vec2(.0075,.0095)));
return min(d,length((q-vec2(.0395,.026))/vec2(.0075,.0095)));
}
uniform vec2 _Bed;
float earth(vec2 p){float e=saturate((_Bed.x-max(abs(p.x),abs(p.y)))/.09);vec2 a=p/_Bed.x;return .009+.005*e*e*(3.-2.*e)+_Bed.y*(1.-a.x*a.x)*(1.-a.y*a.y)*(1.-.10*sin(a.x*4.1+1.)*sin(a.y*3.7));}
`,u=t+l+`
attribute vec3 face,make;varying vec3 at,facing;varying vec4 kind;varying float pressed;varying vec2 own;
void main(){
vec4 w=modelMatrix*vec4(position,1.);pressed=0.;own=position.xz;
at=w.xyz*flip;facing=mat3(modelMatrix)*face*flip;kind=vec4(make,0.);gl_Position=projectionMatrix*viewMatrix*w;
}`,d=t+l+`
uniform float _Pixel;uniform vec2 _Shake;
attribute vec4 place,form;varying float pressed;varying vec2 own;
void bladeAt(float u,out vec3 p,out vec3 along,out vec3 across){
vec4 root=modelMatrix*vec4(place.x,earth(place.xy),place.y,1.);vec2 here=vec2(root.x,-root.z);own=place.xy;
float way=place.z,lean=form.y,tall=form.x,flat_=0.;vec2 to=vec2(cos(way),sin(way)),q;to=(mat3(modelMatrix)*vec3(to.x,0.,to.y)).xz*vec2(1.,-1.);
for(int i=0;i<2;i++){
float d=soleAt(i,here,q),k=_Feet[i].w*(1.-smoothstep(.98,1.30,min(d,toesAt(q)))),near=_Feet[i].w*.62*(1.-smoothstep(1.,1.75,d));
vec2 out_=normalize(here-_Feet[i].xy-.0675*-vec2(sin(_Feet[i].z),cos(_Feet[i].z))+1e-4);
to=normalize(mix(to,out_,max(k*.3,near)));lean=mix(lean,1.18,near);flat_=max(flat_,k);
}
pressed=flat_;
float r=length(here-_Stand.xy);to+=.0*to;lean+=_Shake.y*.16*exp(-r*r*11.)*sin(_Shake.x*(19.+17.*place.w)+place.w*61.)*step(.35,fract(_Shake.x*.9+place.w*7.));
lean=mix(lean,1.52,flat_);tall*=1.-.38*flat_;
float s=sin(lean),c=cos(lean),o=u*(.48+.52*u),h=u*(1.-.22*u*s);
p=root.xyz+vec3(to.x*tall*s*o,tall*c*h+.0032*flat_*(.35*u+place.w),-to.y*tall*s*o);
along=normalize(vec3(to.x*s*(.48+1.04*u),c*(1.-.44*u*s)+1e-3,-to.y*s*(.48+1.04*u)));
float twist=(place.w-.5)*1.1;across=normalize(cross(along,vec3(0.,1.,0.))+vec3(1e-4,0.,0.));across=normalize(across*cos(twist)+cross(along,across)*sin(twist));
}
`,f=d+`
varying vec3 at,facing;varying vec4 kind;
void main(){
vec3 p,along,across;bladeAt(position.y,p,along,across);
float wide=max(form.z*(1.+.95*pressed),.42*_Pixel*distance(p,cameraPosition))*(distance(p,cameraPosition)>6.5?1.7:1.);
p+=across*position.x*wide;vec3 n=cross(across,along);if(n.y<0.)n=-n;n=normalize(n+across*position.x*.62);
at=p*flip;facing=n*flip;kind=vec4(2.,position.y,place.w,form.w);own=vec2(position.x,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`,p=n+e+l+r+`
varying vec3 at,facing;varying vec4 kind;varying float pressed;varying vec2 own;
float dots(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(hash21(i),hash21(i+vec2(1.,0.)),f.x),mix(hash21(i+vec2(0.,1.)),hash21(i+1.),f.x),f.y);}
void main(){
if(dot(_Clip,vec4(at,1.))<0.)discard;
vec3 n=normalize(facing),v=normalize(_WorldSpaceCameraPos-at);if(dot(n,v)<0.)n=-n;
vec3 base,through=vec3(0.);float ao=1.,gloss=.04,wet=1.,far=smoothstep(3.,9.,length(_WorldSpaceCameraPos-at)),print=0.;
vec2 q;
if(kind.x<.5){
float edge=max(abs(own.x),abs(own.y)),in_=step(edge,_Bed.x+.0025),splash=dots(own.xy*47.+at.y*61.)*dots(own.yx*13.);
base=mix(vec3(.60,.60,.575),vec3(.115,.088,.058),in_*saturate(1.6*splash-at.y*26.+.42)*.85);ao=mix(.55,1.,smoothstep(0.,.03,at.y));
}else if(kind.x<1.5){
if(_Dry>0.)for(int i=0;i<2;i++){float d=soleAt(i,at.xz,q);print=max(print,_Feet[i].w*(1.-smoothstep(.80,1.02,min(d,toesAt(q))+.34*(dots(own*170.)-.5))));}
float a=dots(own*88.),b=dots(own*231.+7.),c=dots(own*37.+3.);vec2 lie=mat2(.86,.51,-.51,.86)*own+.012*vec2(a,c);float straw=dots(lie*vec2(330.,74.))*.55+dots((mat2(.6,.8,-.8,.6)*lie)*vec2(300.,81.)+9.)*.55,edge=_Bed.x-max(abs(own.x),abs(own.y)),bare=1.-smoothstep(.0,.085,edge-.05*c);
vec3 soil=vec3(.060,.040,.025)*(.35+1.25*a*b+.35*c),old=mix(vec3(.012,.030,.008),vec3(.095,.150,.034),.85*straw*(.35+.9*a));
base=mix(old,soil,max(bare,.16));n=normalize(vec3(.9*(a-.5),1.,.9*(b-.5)));ao=mix(.46,.95,bare)*(.5+.8*a);
float dry=_Dry*print;base=mix(base,mix(vec3(.105,.105,.045),vec3(.40,.385,.185),straw*straw*1.5)*(.55+.8*b),dry);ao=mix(ao,.62+.4*a,dry);wet=.35*(1.-dry);
}else{
float u=kind.y,mine=kind.z,tone=kind.w;
vec3 young=mix(vec3(.072,.205,.026),vec3(.205,.360,.056),tone);
base=young*mix(.42,1.,u);base=mix(base,vec3(.34,.29,.115),step(.945,mine)*(.35+.65*u));
base*=.80+.40*dots(at.xz*4.3);through=base*vec3(1.05,1.,.45)*(.35+.65*u);
ao=mix(.24,1.,smoothstep(0.,.62,u));
if(_Dry>0.)for(int i=0;i<2;i++){float d=soleAt(i,at.xz,q);print=max(print,_Feet[i].w*(1.-smoothstep(.94,1.05,min(d,toesAt(q))))*step(at.y,.0185));}
float dry=_Dry*print;base=mix(base,mix(vec3(.200,.240,.085),vec3(.680,.640,.330),fract(mine*7.3)*fract(mine*7.3))*(.50+.72*u),dry);ao=mix(ao,.62+.38*u,max(dry,.6*pressed));wet*=1.-dry;through*=1.-dry;
n=normalize(n+vec3(0.,.35,0.));
}
if(kind.x>.5){
for(int i=0;i<2;i++){float d=soleAt(i,at.xz,q);ao*=1.-.55*_Dry*_Feet[i].w*(1.-print)*smoothstep(1.55,1.05,min(d,toesAt(q)));}
vec2 r=at.xz-_Stand.xy;float under=.38*exp(-dot(r,r)*5.);
for(int i=0;i<2;i++){float d=soleAt(i,at.xz,q);under=1.-(1.-under)*(1.-.62*_Feet[i].w*(1.-_Dry)*(1.-smoothstep(.7,2.3,d)));}
ao*=1.-under;
}
float nv=saturate(dot(n,v)),fresnel=gloss+(1.-gloss)*pow(1.-nv,5.);
vec3 way=_TorchOrigin.xyz-at,beam=torchAt(at);way=normalize(way);
vec3 lit[2];for(int i=0;i<max(2,int(_FlameBox.w));i++)lit[i]=bodyLight(at,i==0?n:-n);
vec3 light=lit[0]*ao*(kind.x<.5?1.17*_Light:_Light)+beam*(saturate(dot(n,way))*.72+(kind.x>.5?.16:.02))*ao;
vec3 ray=reflect(-v,n);
vec3 shine=(glints(at,ray,42.,1.5,.22)*(fresnel*1.4+.02)+beam*pow(saturate(dot(ray,way)),30.)*.34)*ao*wet*(kind.x<.5?.4:kind.x<1.5?.6:.35+1.3*kind.y);
vec3 col=base*light+through*lit[1]*ao*.55+shine;
gl_FragColor=vec4(col,sqrt(saturate(length(_WorldSpaceCameraPos-at)/55.)));
}`,m=d+`
attribute vec2 bead;varying vec3 at;varying vec2 st;varying float faint,small;
void main(){
vec3 p,along,across;bladeAt(bead.x,p,along,across);
vec3 eye=cameraPosition-p;float d=length(eye),own_=bead.y,r=max(own_,.72*_Pixel*d);eye/=d;
vec3 side=normalize(cross(vec3(0.,1.,0.),eye)+vec3(1e-4,0.,0.)),up=cross(eye,side);
p+=eye*own_*1.1+vec3(0.,own_*.2,0.)+(side*position.x+up*position.y)*r*(1.-step(.35,pressed));
faint=min(1.,own_*own_/(r*r)*1.9);small=saturate(r/own_-1.);st=position.xy;at=p*flip;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`,h=n+e+r+`
varying vec3 at;varying vec2 st;varying float faint,small,pressed;varying vec2 own;
void main(){
if(dot(_Clip,vec4(at,1.))<0.)discard;
float r=dot(st,st);if(r>1.)discard;
vec3 v=normalize(_WorldSpaceCameraPos-at),side=normalize(vec3(-v.z,0.,v.x)+vec3(1e-4,0.,0.)),up=cross(v,side);if(up.y<0.)up=-up;
float h=sqrt(1.-r);vec3 n=normalize(side*st.x+up*st.y+v*h),ray=reflect(-v,n),in_=normalize(-v-n*.75);
vec3 way=normalize(_TorchOrigin.xyz-at),beam=torchAt(at),light=irradiance(at);
vec3 col=vec3(.055,.105,.028)*(light+beam)*(.35+1.1*smoothstep(.2,-.9,st.y));
float tight=mix(90.,7.,small);vec3 off=refract(-v,n,.75);
col+=glints(at,ray,tight,mix(48.,24.,small),.9)+glints(at,normalize(vec3(-off.x,abs(off.y),-off.z)),5.,.9,.0);
col+=beam*(mix(46.,22.,small)*pow(saturate(dot(ray,way)),tight)+.8*pow(saturate(-dot(n,way)),2.));
col+=room(at,ray,2.)*(.03+.5*pow(1.-h,4.));
gl_FragColor=vec4(col,faint*(1.-smoothstep(.82,1.,r))*.92);
}`,g=t+`
varying vec3 at,facing;varying vec2 st;
void main(){vec4 w=modelMatrix*vec4(position,1.);at=w.xyz*flip;facing=normalize(mat3(modelMatrix)*vec3(0.,0.,1.))*flip;st=vec2(1.-uv.x,uv.y);gl_Position=projectionMatrix*viewMatrix*w;}`,_=n+`
varying vec3 at,facing;varying vec2 st;uniform sampler2D _Colour;uniform vec4 _Tint;uniform float _Cut;
void main(){
if(dot(_Clip,vec4(at,1.))<0.)discard;
vec4 c=texture2D(_Colour,st);
float a=1.;if(_Cut>.5){a=smoothstep(.04,.30,c.a);if(a<.01)discard;c.rgb=c.rgb/max(.35,a);}else c.rgb=toLinear(c.rgb);
vec3 light=_Tint.w>0.?vec3(_Tint.w):bodyLight(at,normalize(facing))*1.1+torchAt(at)*.8+.012;
gl_FragColor=vec4(c.rgb*_Tint.rgb*light,a);
}`,v=t+`
varying vec3 at,facing;varying vec2 st;varying float ground;
void main(){
vec4 w=modelMatrix*vec4(position,1.);at=w.xyz*flip;ground=step(position.y,.02)*step(.5,abs(normal.y));
vec3 n=ground>.5?vec3(0.,1.,0.):vec3(normalize(position.xz).x,0.,normalize(position.xz).y);facing=normalize(mat3(modelMatrix)*n)*flip;
st=vec2(atan(position.x,position.z)*.9,ground>.5?length(position.xz)-.904:position.y);gl_Position=projectionMatrix*viewMatrix*w;
}`,y=n+e+r+`
varying vec3 at,facing;varying vec2 st;varying float ground;uniform float _Wet,_Flow;
float hills(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(hash21(i),hash21(i+vec2(1.,0.)),f.x),mix(hash21(i+vec2(0.,1.)),hash21(i+1.),f.x),f.y);}
void main(){
if(dot(_Clip,vec4(at,1.))<0.||_Wet<.005)discard;
vec3 v=normalize(_WorldSpaceCameraPos-at),n=normalize(facing),along=normalize(cross(vec3(0.,1.,0.),n)+vec3(1e-4,0.,0.));float film,thick=0.;vec2 slope=vec2(0.);
if(ground>.5){
float edge=.10+.46*hills(st.xx*vec2(2.1,0.)+vec2(5.,1.))-abs(st.x)*.28;film=smoothstep(edge+.02,edge-.03,st.y+.05*hills(st*19.))*_Wet;
slope=.045*(vec2(hills(at.xz*31.+_Flow*1.1),hills(at.zx*33.-_Flow*1.3))-.5);n=normalize(vec3(slope.x,1.,slope.y));
}else{
float down=3.16-st.y,front=_Wet*4.2-.5*hills(vec2(st.x*7.,3.));if(down>front)discard;
float edge=.30+.16*hills(vec2(st.y*1.3,2.))+.10*hills(vec2(st.y*5.,8.));film=smoothstep(edge+.03,edge-.05,abs(st.x))*.55;
for(int k=0;k<2;k++){
float size=k==0?.062:.037,x=st.x/size+float(k)*17.,c=floor(x),r=hash21(vec2(c,3.+float(k))),bend=(hills(vec2(st.y*2.6+r*40.,c))-.5)*.55+(hills(vec2(st.y*11.,c+9.))-.5)*.16;
float w=.13+.13*r,q=(x-c-.5-bend)/w,here=step(abs(c+.5-float(k)*17.)*size,edge+.05)*step(.32,r),h=max(0.,1.-q*q)*here;
float run=st.y*(1.7+r)+_Flow*(1.5+1.4*r),bead=pow(hills(vec2(run*2.3,c+r*9.)),3.);h*=.45+1.5*bead;
slope.x+=-2.*q*h*.55;slope.y+=(bead-.2)*h*.35;thick=max(thick,h);
}
slope+=.10*(vec2(hills(vec2(st.x*60.,st.y*9.+_Flow*7.)),hills(vec2(st.x*50.,st.y*12.+_Flow*8.)))-.5)*film;
n=normalize(n+along*slope.x+vec3(0.,slope.y,0.));film=max(film,saturate(thick*1.4));
}
if(film<.01)discard;
vec3 ray=reflect(-v,n),way=normalize(_TorchOrigin.xyz-at),beam=torchAt(at);float fresnel=.03+.97*pow(1.-saturate(dot(n,v)),5.);
vec3 col=room(at,ray,1.5)*(fresnel*.9+.015*thick)+glints(at,ray,90.,2.6,.10)*(.2+fresnel)+beam*(5.*pow(saturate(dot(ray,way)),110.)+.35*pow(saturate(dot(ray,way)),14.))*(.25+thick);
float dark=ground>.5?.52*film:film*(.16+.10*thick);
float a=saturate(dark+max(max(col.r,col.g),col.b)*.8);gl_FragColor=vec4(col/max(a,.02),a);
}`,b=t+`
attribute vec4 fall;uniform float _Pixel,_Thick;varying vec3 at;varying vec2 st;varying float faint;
void main(){
vec3 p=vec3(fall.xy,-fall.z),eye=cameraPosition-p;float px=_Pixel*length(eye),own=.0017*_Thick,wide=max(own,.62*px),tall=(.0036+.016*fall.w)*_Thick;
vec3 side=normalize(vec3(eye.z,0.,-eye.x)+vec3(1e-5,0.,0.));
p+=side*position.x*2.*wide+vec3(0.,(position.y+.5)*tall,0.);
faint=min(1.,1.5*own/wide);st=position.xy*2.;at=p*flip;
gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`,x=n+e+`
varying vec3 at;varying vec2 st;varying float faint;
void main(){
if(dot(_Clip,vec4(at,1.))<0.)discard;
float r=st.x*st.x+pow(abs(st.y),3.);if(r>1.)discard;
vec3 v=normalize(_WorldSpaceCameraPos-at),side=normalize(vec3(-v.z,0.,v.x)),n=normalize(side*st.x*.9+v*sqrt(max(0.,1.-st.x*st.x))+vec3(0.,.4*st.y,0.));
vec3 col=room(at,reflect(-v,n),2.)*.5+irradiance(at)*.42+torchAt(at)*(.5+2.2*pow(1.-abs(st.x),6.));
float rim=smoothstep(.35,1.,abs(st.x));gl_FragColor=vec4(col*(.55+.9*rim),faint*(.20+.55*rim)*(1.-smoothstep(.75,1.,r)));
}`;export{x as a,u as c,y as d,v as f,s as i,_ as l,m as n,b as o,f as p,c as r,p as s,h as t,g as u};