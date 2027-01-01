(function(){function e(){let e=(/* @__PURE__ */ new Int16Array(256)).fill(-1),t=/* @__PURE__ */ new Uint8Array(2048);for(let t=0;t<192;t++){let n=t&63,r=(n>>1)*16|n>>5,i=n&1?511:0,a=(t>>6)*5+r^i;e[i&128|a>>2]=t}for(let n=0;n<256;n++){let r=n,i=n,a=n;for(let t=0;t<4;t++){if(e[n-t]>=0){r=n-t;break}if(e[n+t]>=0){r=n+t;break}}for(;e[i]<0;)i--;for(;e[a]<0;)a++;t.set([e[r],r,e[i],e[a]],4*n),t.set([i,a],4*(256+n))}return t}let t=65536,n=e=>new Promise(t=>setTimeout(t,e));function r(r){let i=new OffscreenCanvas(4,4).getContext(`webgl2`,{alpha:!1,antialias:!1,depth:!1});if(!i)throw Error(`No WebGL here`);let a=e=>{let t=i.createProgram();for(let[n,r]of[[i.VERTEX_SHADER,`#version 300 es
void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.);}`],[i.FRAGMENT_SHADER,e]]){let e=i.createShader(n);i.shaderSource(e,r),i.compileShader(e),i.attachShader(t,e)}if(i.linkProgram(t),!i.getProgramParameter(t,i.LINK_STATUS))throw Error(`Blocks: `+i.getProgramInfoLog(t));return t},o=a(`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp usampler2D;
uniform sampler2D _From;uniform usampler2D _Steps;
uniform ivec4 _At;      // where this size lies among the blocks; which size; upside down
uniform ivec2 _Size;uniform bool _Desk;
layout(location=0) out uvec4 made;
uvec4 bits;
void put(uint v,int at){int k=at>>5,s=at&31;bits[k]|=v<<s;if(s>0&&k<3)bits[k+1]|=v>>(32-s);}
// Five trits in a byte (spec C.2.12).
uint trits(uint a,uint b,uint c,uint d,uint e){
  uint C=c==2u?(b==2u?12u|a:3u|b<<4|a<<2):c<<4|b<<2|a;
  return e==2u&&d==2u?28u|(C>>2)<<5|C&3u:C|(e==2u?96u|d<<7:e<<7|d<<5);
}
// An end of the line as it can be written: its numbers and what they stand for.
void ends(vec4 at,int which,out uvec4 code,out vec4 is){
  uvec4 x=uvec4(clamp(floor(at+.5),0.,255.));
  if(_Desk){
    vec4 even=min(floor(at*.5+.5),127.),odd=clamp(floor((at-1.)*.5+.5),0.,127.),e=even*2.-at,o=odd*2.+1.-at;
    bool p=dot(o,o)<dot(e,e);code=uvec4(p?odd:even)<<1|(p?1u:0u);is=vec4(code);return;
  }
  for(int c=0;c<4;c++){
    uvec4 s=texelFetch(_Steps,ivec2(int(x[c]),0),0);
    if(which==0){code[c]=s.x;is[c]=float(s.y);}
    else{uvec4 r=texelFetch(_Steps,ivec2(int(x[c]),1),0);code[c]=which==1?s.z:s.w;is[c]=float(which==1?r.x:r.y);}
  }
}
void main(){
  ivec2 block=ivec2(gl_FragCoord.xy)-_At.xy,last=_Size-1;
  vec4 texel[16],mean=vec4(0.);float clear=255.;
  for(int i=0;i<16;i++){
    ivec2 p=min(block*4+ivec2(i&3,i>>2),last);if(_At.w==1)p.y=last.y-p.y;
    vec4 t=floor(textureLod(_From,(vec2(p)+.5)/vec2(_Size),float(_At.z))*255.+.5);texel[i]=t;mean+=t;clear=min(clear,t.a);
  }
  mean/=16.;
  mat4 C=mat4(0.);
  for(int i=0;i<16;i++){vec4 d=texel[i]-mean;C+=outerProduct(d,d);}
  // The way they spread most.
  vec4 way=C[0];float most=C[0][0];
  for(int k=1;k<4;k++)if(C[k][k]>most){most=C[k][k];way=C[k];}
  for(int k=0;k<6;k++){vec4 v=C*way;way=v/(max(max(abs(v.x),abs(v.y)),max(abs(v.z),abs(v.w)))+1e-9);}
  float low=0.,high=0.,size=dot(way,way)+1e-9;
  for(int i=0;i<16;i++){float t=dot(texel[i]-mean,way)/size;low=min(low,t);high=max(high,t);}
  vec4 a=mean+way*low,b=mean+way*high;
  // (Without holes in it all sixteen steps go to the colours; with them there is room for eight.)
  bool solid=clear>254.5,wide=solid||_Desk;int top=wide?15:7;
  float best=1e20;uvec4 A=uvec4(0u),B=A;uvec2 along=uvec2(0u);bool turn=false;
  for(int pass=0;pass<4;pass++){
    // First as if it were all one colour: that one exactly, from the steps on either side of it.
    bool flat_=pass==0;uvec4 ca,cb;vec4 ia,ib;
    ends(flat_?mean:a,flat_&&!_Desk?1:0,ca,ia);ends(flat_?mean:b,flat_&&!_Desk?2:0,cb,ib);
    vec4 d=ib-ia;float l=dot(d,d),err=0.,aa=0.,bb=0.,ab=0.;vec4 xa=vec4(0.),xb=vec4(0.);uvec2 w=uvec2(0u);
    for(int i=0;i<16;i++){
      float t=l>0.?clamp(dot(texel[i]-ia,d)/l,0.,1.):0.;int n=int(t*float(top)+.5);
      int v=_Desk?(n*64+7)/15:wide?n<<2|n>>2:n<<3|n;if(!_Desk&&v>32)v++;
      float u=float(v)/64.,o=1.-u;vec4 r=ia+d*u-texel[i];if(!_Desk)r=floor(ia+d*u+.5)-texel[i];err+=dot(r,r);
      if(i<8)w.x|=uint(n)<<(4*i);else w.y|=uint(n)<<(4*i-32);
      aa+=o*o;bb+=u*u;ab+=o*u;xa+=o*texel[i];xb+=u*texel[i];
    }
    if(err<best){best=err;A=ca;B=cb;along=w;turn=!_Desk&&dot(ib.rgb-ia.rgb,vec3(1.))<0.;}
    if(flat_)continue;
    float det=aa*bb-ab*ab;if(abs(det)<1e-3)break;
    a=clamp((xa*bb-xb*ab)/det,0.,255.);b=clamp((xb*aa-xa*ab)/det,0.,255.);
  }
  bits=uvec4(0u);
  if(_Desk)turn=(along.x&15u)>7u;
  if(turn){uvec4 s=A;A=B;B=s;along=(wide?uvec2(0xffffffffu):uvec2(0x77777777u))-along;}
  if(_Desk){
    put(64u,0);for(int c=0;c<4;c++){put(A[c]>>1,7+14*c);put(B[c]>>1,14+14*c);}
    put(A.x&1u,63);put(B.x&1u,64);
    for(int i=0;i<16;i++)put((i<8?along.x>>(4*i):along.y>>(4*i-32))&15u,i==0?65:64+4*i);
  }else{
    put(solid?0x242u:0x53u,0);put(solid?8u:12u,13);
    uint T=trits(A.r>>6,B.r>>6,A.g>>6,B.g>>6,A.b>>6);
    put(A.r&63u|(T&3u)<<6,17);put(B.r&63u|(T>>2&3u)<<6,25);put(A.g&63u|(T>>4&1u)<<6,33);put(B.g&63u|(T>>5&3u)<<6,40);put(A.b&63u|(T>>7)<<6,48);
    if(solid)put(B.b,55);
    else{T=trits(B.b>>6,A.a>>6,B.a>>6,0u,0u);put(B.b&63u|(T&3u)<<6,55);put(A.a&63u|(T>>2&3u)<<6,63);put(B.a&63u|(T>>4&1u)<<6,71);}
    int n=solid?4:3;
    for(int i=0;i<16;i++){
      uint w=(i<8?along.x>>(4*i):along.y>>(4*i-32))&15u;
      w=solid?w>>3|w>>1&2u|w<<1&4u|(w&1u)<<3:w>>2|w&2u|(w&1u)<<2;put(w,128-n*(i+1));
    }
  }
  made=bits;
}`),s=e=>i.getUniformLocation(o,e),c={size:s(`_Size`),at:s(`_At`)},l=(e,t)=>{i.activeTexture(i.TEXTURE0+e);let n=i.createTexture();return i.bindTexture(i.TEXTURE_2D,n),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,t),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,t===i.NEAREST?t:i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),n};i.useProgram(o),i.uniform1i(s(`_From`),0),i.uniform1i(s(`_Steps`),1),i.uniform1i(s(`_Desk`),+r),l(1,i.NEAREST),i.texImage2D(i.TEXTURE_2D,0,i.RGBA8UI,256,2,0,i.RGBA_INTEGER,i.UNSIGNED_BYTE,e()),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.NONE);let u=i.createFramebuffer();i.bindFramebuffer(i.FRAMEBUFFER,u);async function d(e,r,a,o){let s=Array.from({length:a},(t,n)=>({w:Math.max(1,e>>n),h:Math.max(1,r>>n),x:0,y:0,bw:0,bh:0})),u=0,d=Math.ceil(r/4);for(let[e,t]of s.entries())t.bw=Math.ceil(t.w/4),t.bh=Math.ceil(t.h/4),e&&(t.x=u,t.y=d,u+=t.bw);let f=l(2,i.NEAREST);i.texStorage2D(i.TEXTURE_2D,1,i.RGBA32UI,Math.max(s[0].bw,u),d+(s[1]?.bh??0)),i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,f,0);try{let e=0;for(let[r,a]of s.entries()){let s=Math.max(1,Math.floor(t/a.bw));for(let l=0;l<a.bh;l+=s){let u=Math.min(s,a.bh-l);e&&e+a.bw*u>t&&(i.flush(),await n(16),e=0),i.uniform4i(c.at,a.x,a.y,r,+o),i.uniform2i(c.size,a.w,a.h),i.viewport(a.x,a.y+l,a.bw,u),i.drawArrays(i.TRIANGLES,0,3),e+=a.bw*u}}let r=i.fenceSync(i.SYNC_GPU_COMMANDS_COMPLETE,0);i.flush();for(let e=0;e<500&&i.clientWaitSync(r,0,0)===i.TIMEOUT_EXPIRED;e++)await n(4);return i.deleteSync(r),s.map(e=>{let t=new Uint32Array(4*e.bw*e.bh);return i.readPixels(e.x,e.y,e.bw,e.bh,i.RGBA_INTEGER,i.UNSIGNED_INT,t),{data:new Uint8Array(t.buffer),width:e.w,height:e.h}})}finally{i.deleteTexture(f)}}async function f(){let e=/* @__PURE__ */ new Uint8Array(1024),t=/* @__PURE__ */ new Uint8Array(1024),n=l(0,i.LINEAR);for(let t=0;t<256;t++){let n=t%16,r=t/16|0,i=9*(r>>2);e.set([12*n+i,255-9*n-i,40+5*n+2*i,r<8?255:255-14*n],4*t)}i.texImage2D(i.TEXTURE_2D,0,i.RGBA8,16,16,0,i.RGBA,i.UNSIGNED_BYTE,e);let[{data:s}]=await d(16,16,1,!1),c=r?i.getExtension(`EXT_texture_compression_bptc`)?.COMPRESSED_RGBA_BPTC_UNORM_EXT:i.getExtension(`WEBGL_compressed_texture_astc`)?.COMPRESSED_RGBA_ASTC_4x4_KHR;if(!c)return!1;i.deleteTexture(n);let u=l(0,i.NEAREST);i.compressedTexImage2D(i.TEXTURE_2D,0,c,16,16,0,s);let f=l(2,i.NEAREST);i.texStorage2D(i.TEXTURE_2D,1,i.RGBA8,16,16),i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,f,0);let p=a(`#version 300 es
precision highp float;uniform sampler2D _Map;out vec4 c;void main(){c=texelFetch(_Map,ivec2(gl_FragCoord.xy),0);}`);i.useProgram(p),i.viewport(0,0,16,16),i.drawArrays(i.TRIANGLES,0,3),i.readPixels(0,0,16,16,i.RGBA,i.UNSIGNED_BYTE,t),i.useProgram(o),i.deleteProgram(p),i.deleteTexture(u),i.deleteTexture(f);let m=0;for(let n=0;n<e.length;n++)m+=Math.abs(e[n]-t[n]);return m<=1.5*e.length}let p=f();return async(e,t,n,r)=>{if(!await p)throw Error(`Pictures come out wrong here`);let a=e instanceof Blob?await createImageBitmap(e,{premultiplyAlpha:`none`,colorSpaceConversion:`none`}):e,o=Math.min(1,r/a.width),s=Math.round(a.width*o),c=Math.round(a.height*o),u=l(0,t?i.LINEAR_MIPMAP_LINEAR:i.LINEAR);try{i.texImage2D(i.TEXTURE_2D,0,i.RGBA8,i.RGBA,i.UNSIGNED_BYTE,a),a.close(),t&&i.generateMipmap(i.TEXTURE_2D);let e=await d(s,c,t?Math.floor(Math.log2(Math.max(s,c)))+1:1,n);if(i.isContextLost()||i.getError())throw Error(`The graphics chip gave up`);return e}finally{i.deleteTexture(u)}}}let i,a=Promise.resolve();onmessage=({data:{id:e,file:t,desk:n,sizes:o,flip:s,most:c}})=>{a=a.then(async()=>{let a,l=``;try{a=await(i??=r(n))(t,o,s,c)}catch(e){l=String(e)}postMessage({id:e,levels:a,why:l},{transfer:a?.map(e=>e.data.buffer)??[]})})}})();