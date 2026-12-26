// The camera's side of things: the skies, the light, and everything done to the picture after it is drawn.
import * as T from 'three';
export const LOOKS = { serra: [
  { id: 'vale', con: .26, K: 2.31506, sunU: .63721, sun: [30, 122], light: ['#ffe0b8', 4.4], gain: 1.5, env: 2.3, exp: 1.5, lamps: 0, fog: .00020, sea: ['#000', '#000'], wet: .12, rain: 0, disc: 34, tint: [1.03, 1, .96], sat: 1.16, mist: [-46, .0035] },
  { id: 'neblina', con: 0.3, K: 4.62822, sunU: .61914, sun: [34, 122], light: ['#cfdbe2', .7], gain: .42, env: .42, exp: .92, lamps: .5, fog: .0030, sea: ['#000', '#000'], wet: .82, rain: .3, disc: 0, tint: [.95, 1.0, 1.02], sat: 1.12, mist: [-14, .008] },
  { id: 'cume', con: .26, K: 2.99696, sunU: .59961, sun: [10, 38], light: ['#ffa15e', 5.6], gain: 1.25, env: 1.5, exp: 1.12, lamps: 0, fog: .00017, sea: ['#000', '#000'], wet: .2, rain: 0, disc: 34, tint: [1.05, .985, .95], sat: 1.2, mist: [-34, .03] },
], cidade: [
  { id: 'centro', con: .28, K: 4.70685, sunU: .59961, sun: [24, 140], light: ['#ffb877', 3.8], gain: .95, env: 1.15, exp: 1.12, lamps: .12, fog: .00055, sea: ['#000', '#000'], wet: .4, rain: 0, disc: 30, tint: [1.05, .99, .94], sat: 1.14 },
  { id: 'noite', K: 4.99777, sunU: .60132, sun: [38, 15], light: ['#9fbfff', .3], gain: .05, env: .085, exp: 1.3, lamps: 1.1, fog: .0011, sea: ['#000', '#000'], wet: 1, rain: .85, disc: 0, tint: [1, .98, 1.06], sat: 1.22 },
  { id: 'aurora', con: 0.3, K: 4.79754, sunU: .60962, sun: [8, 46], light: ['#ff9d9d', 1.9], gain: .5, env: .45, exp: .82, lamps: .65, fog: .0007, sea: ['#000', '#000'], wet: .72, rain: 0, disc: 12, tint: [1.02, .97, 1.03], sat: 1.2 },
], ponte: [
  { id: 'ouro', con: .32, K: 4.902, sunU: .6045, sun: [8, 46], light: ['#ffb070', 5.2], gain: 1, env: 1.55, exp: .92, lamps: .0, fog: .00030, sea: ['#0c2a33', '#2c7f7a'], wet: .5, rain: 0, disc: 34, tint: [1.05, .985, .93], sat: 1.12 },
  { id: 'azul', con: 0.25, K: 4.3757, sunU: .60376, sun: [11, 15], light: ['#d9a3b8', 1.1], gain: .36, env: .34, exp: .80, lamps: 1, fog: .00042, sea: ['#0a1a30', '#24507a'], wet: .72, rain: 0, disc: 0, tint: [.94, .97, 1.08], sat: 1.25 },
  { id: 'noite', K: 4.99777, sunU: .60132, sun: [38, 15], light: ['#9fbfff', .55], gain: .062, env: .075, exp: 1.35, lamps: 1.25, fog: .0011, sea: ['#030a14', '#123650'], wet: 1, rain: 1, disc: 0, tint: [.96, 1.0, 1.06], sat: 1.08 },
] };
const AZ = 15 * Math.PI / 180, wantU = Math.atan2(-Math.cos(AZ), Math.sin(AZ)) / (2 * Math.PI) + .5;
export const U = {   // shared by every shader
  time: { value: 0 }, skyA: { value: null }, skyB: { value: null }, skyMix: { value: 0 }, skyInfo: { value: new T.Vector4(4.9, 1, 4.9, 1) }, skyTurn: { value: new T.Vector2() },
  sunDir: { value: new T.Vector3(0, .1, -1) }, sunCol: { value: new T.Color() }, disc: { value: 0 }, lampK: { value: 0 }, lampPos: { value: Array.from({ length: 8 }, () => new T.Vector4()) },
  headPos: { value: new T.Vector3() }, headDir: { value: new T.Vector3(0, 0, -1) }, headK: { value: 0 }, flash: { value: new T.Vector4() }, wet: { value: .5 }, rain: { value: 0 }, waves: { value: null },
  seaDeep: { value: new T.Color() }, seaLit: { value: new T.Color() }, bolt: { value: 0 },
};
export const SKY = `
uniform sampler2D skyA,skyB;uniform float skyMix,bolt;uniform vec4 skyInfo;uniform vec2 skyTurn;
vec3 skyTex(sampler2D s,vec3 d,float K,float turn,float lod){float u=atan(d.z,d.x)*.15915494+.5-turn,v=(.5-asin(clamp(d.y,-.09,1.))*.31830989)/.53;vec3 e=pow(textureLod(s,vec2(u,1.-v),lod).rgb,vec3(2.2));return K*e/(1.004-min(e,vec3(1.)));}
vec3 sky(vec3 d,float lod){vec3 a=skyTex(skyA,d,skyInfo.x,skyTurn.x,lod)*skyInfo.y;if(skyMix>.001)a=mix(a,skyTex(skyB,d,skyInfo.z,skyTurn.y,lod)*skyInfo.w,skyMix);return a+vec3(.5,.62,.9)*bolt*(.25+max(d.y,0.));}`;
export const skyUniforms = () => ({ skyA: U.skyA, skyB: U.skyB, skyMix: U.skyMix, skyInfo: U.skyInfo, skyTurn: U.skyTurn, bolt: U.bolt });

// Street lamps, the bike's headlight and the lens' flash, for any standard material. Alpha holds how fast a thing goes by, for the blur.
export function lit(mat, { vel = { value: .5 }, extra, key = '' } = {}) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, { lampPos: U.lampPos, lampK: U.lampK, headPos: U.headPos, headDir: U.headDir, headK: U.headK, flashAt: U.flash, uVel: vel });
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform vec4 lampPos[8],flashAt;uniform float lampK,headK,uVel;uniform vec3 headPos,headDir;`)
      .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
void addLight(vec3 at,vec3 col,vec3 P,vec3 N,vec3 V,PhysicalMaterial m,inout ReflectedLight r){vec3 L=(viewMatrix*vec4(at,1.)).xyz-P;float d2=dot(L,L);L*=inversesqrt(d2);float n=max(dot(N,L),0.);vec3 c=col*n/(d2+1.);r.directDiffuse+=c*m.diffuseColor*.3183;m.roughness=max(m.roughness,.12);r.directSpecular+=min(c*BRDF_GGX(L,V,N,m),vec3(12.));}`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
#ifndef NO_LAMPS
if(lampK>.01)for(int i=0;i<8;i++)addLight(lampPos[i].xyz,vec3(1.,.77,.5)*lampK*lampPos[i].w,geometryPosition,geometryNormal,geometryViewDir,material,reflectedLight);
#endif
if(headK>.01){vec3 to=(viewMatrix*vec4(headPos,1.)).xyz-geometryPosition,hd=(viewMatrix*vec4(headDir,0.)).xyz;float k=smoothstep(.80,.995,dot(normalize(-to),hd));if(k>0.)addLight(headPos,vec3(1.,.9,.74)*headK*k*k*(dot(to,to)+1.)/(dot(to,to)*.35+130.),geometryPosition,geometryNormal,geometryViewDir,material,reflectedLight);}
if(flashAt.w>.01)addLight(flashAt.xyz,vec3(1.,.93,.72)*flashAt.w*620.,geometryPosition,geometryNormal,geometryViewDir,material,reflectedLight);`)
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a=uVel;');
    if (extra) extra(s);
  };
  mat.customProgramCacheKey = () => 'lit' + key; return mat;
}

const FS = `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), qs = new T.Scene(), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; qs.add(quad);
const pass = (u, f, d = {}) => new T.ShaderMaterial({ uniforms: u, vertexShader: FS, fragmentShader: 'varying vec2 v;\n' + f, defines: d, depthTest: false, depthWrite: false });

export class Gfx {
  constructor(canvas) {
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.info.autoReset = false; r.shadowMap.autoUpdate = false;
    this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(62, 1, .12, 9000); this.scale = 1; this.quality = 2; this.exposure = 1; this.soak = 0; this.hit = 0; this.focus = 0; this.fade = 1; this.cut = true; this.prev = new T.Matrix4(); this.inv = new T.Matrix4(); this.tint = new T.Vector3(1, 1, 1); this.sat = 1; this.fog = .0003;
    const sun = this.sun = new T.DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 260 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; this.scene.add(sun, sun.target);
    const dome = this.dome = new T.Mesh(new T.SphereGeometry(8000, 32, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { ...skyUniforms(), sunDir: U.sunDir, sunCol: U.sunCol, disc: U.disc }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position.z=gl_Position.w*.99999;}', fragmentShader: `varying vec3 d;uniform vec3 sunDir,sunCol;uniform float disc;${SKY}void main(){vec3 n=normalize(d);vec3 c=sky(n,0.);float k=dot(n,sunDir);c+=disc*sunCol*(smoothstep(.99988,.99996,k)*1.6+pow(max(k,0.),900.)*.05);gl_FragColor=vec4(c,.5);}` })); dome.frustumCulled = false; dome.renderOrder = -10; this.scene.add(dome);
    const h = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false };
    this.main = new T.WebGLRenderTarget(4, 4, { ...h, depthBuffer: true, samples: 4 }); this.main.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType); this.a = new T.WebGLRenderTarget(4, 4, h); this.b = new T.WebGLRenderTarget(4, 4, h); this.down = Array.from({ length: 7 }, () => new T.WebGLRenderTarget(4, 4, h));
    const t = () => ({ value: null });
    // haze first, from the depth; then the blur of speed
    this.mFog = pass({ ...skyUniforms(), t: t(), d: t(), inv: { value: new T.Matrix4() }, eye: { value: new T.Vector3() }, k: { value: .0003 }, sunDir: U.sunDir, sunCol: U.sunCol, waves: U.waves, time: U.time, mist: { value: new T.Vector2() } }, `${SKY}uniform sampler2D t,d,waves;uniform mat4 inv;uniform vec3 eye,sunDir,sunCol;uniform float k,time;uniform vec2 mist;
float bil(vec2 p){return texture2D(waves,p*.00125+time*.00035).b*.62+texture2D(waves,p*.0051-time*.0006).b*.28+texture2D(waves,p*.021+time*.001).b*.1;}
void main(){vec4 c=texture2D(t,v);float z=texture2D(d,v).r;
 // the clouds that lie in the valleys: how long the line of sight runs under their top
 if(mist.y>0.){vec4 p=inv*vec4(v*2.-1.,min(z,.999994)*2.-1.,1.);vec3 w=p.xyz/p.w-eye;float L=z<.999994?length(w):3e4;vec3 n=normalize(w);float up=eye.y-mist.x,a=0.,len=0.,h=.5;vec2 q=eye.xz;
  if(up>0.){if(n.y<-.0005){a=up/-n.y;for(int i=0;i<3;i++){q=eye.xz+n.xz*a;h=bil(q);a=max(0.,(up+(.5-h)*46.)/-n.y);}len=max(0.,L-a);}}else{float o=n.y>.0005?-up/n.y:3e4;len=min(L,o);}
  float f=1.-exp(-len*mist.y*(.25+1.5*h));if(f>.002){float d1=h-bil(q+sunDir.xz*34.),d2=h-bil(q+sunDir.xz*9.);vec3 m=sky(vec3(n.x*.5,.7,n.z*.5),6.)*(.62+.5*h)+sunCol*clamp(.2+d1*2.6+d2*2.2,0.,1.3)*.62;float far=1.-exp(-pow(a*.00034,1.4));m=mix(m,sky(normalize(vec3(n.x,.03,n.z)),4.)+sunCol*pow(max(dot(n,sunDir),0.),14.)*.06,far);c.rgb=mix(c.rgb,m,f);if(z>=.999994)c.a=.2;}}
 if(z<.999994){vec4 p=inv*vec4(v*2.-1.,z*2.-1.,1.);vec3 w=p.xyz/p.w-eye;float L=length(w);vec3 n=w/L;float low=exp(-max(eye.y+w.y*.5,0.)*.012);float f=1.-exp(-L*k*(.35+.65*low)-pow(L*k*.42,2.));vec3 h=sky(normalize(vec3(n.x,.012+max(n.y,0.)*.6,n.z)),4.5);h+=sunCol*pow(max(dot(n,sunDir),0.),14.)*.06;c.rgb=mix(c.rgb,h,clamp(f,0.,1.));}gl_FragColor=vec4(min(c.rgb,vec3(90.)),c.a);}`);
    this.mBlur = pass({ t: t(), d: t(), inv: { value: new T.Matrix4() }, prev: { value: new T.Matrix4() }, k: { value: 0 }, time: U.time, asp: { value: 1 } }, `uniform sampler2D t,d;uniform mat4 inv,prev;uniform float k,time,asp;float h(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))+fract(time*7.)*.7));}void main(){vec4 c=texture2D(t,v);float z=texture2D(d,v).r;vec4 p=inv*vec4(v*2.-1.,z*2.-1.,1.);p/=p.w;vec4 q=prev*p;vec2 m=(v-(q.xy/q.w*.5+.5))*k*c.a*2.;float L=length(m*vec2(asp,1.));m*=min(1.,.055/max(L,1e-5));if(L<.0006||c.a<.03){gl_FragColor=c;return;}vec3 s=c.rgb;float w=1.;float j=h(gl_FragCoord.xy)-.5;for(int i=0;i<TAPS;i++){float f=(float(i)+.5+j)/float(TAPS)-.5;vec4 x=texture2D(t,v+m*f);float g=step(.03,x.a);s+=min(x.rgb,vec3(24.))*g;w+=g;}gl_FragColor=vec4(s/w,c.a);}`, { TAPS: 12 });
    this.mDown = pass({ t: t(), px: { value: new T.Vector2() }, first: { value: 0 }, d: t() }, `uniform sampler2D t,d;uniform vec2 px;uniform float first;vec4 s(float x,float y){vec4 c=texture2D(t,v+vec2(x,y)*px);if(first>.5){float l=max(c.r,max(c.g,c.b));c.rgb*=1./(1.+l*.06);}return c;}void main(){vec4 a=s(0.,0.)*4.+s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.);vec4 b=s(-2.,0.)+s(2.,0.)+s(0.,2.)+s(0.,-2.);gl_FragColor=(a+b*.5)/10.;if(first>.5)gl_FragColor.a=step(.999994,texture2D(d,v).r);}`);
    this.mUp = pass({ t: t(), px: { value: new T.Vector2() }, k: { value: 1 } }, `uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)c+=texture2D(t,v+vec2(i,j)*px).rgb*(2.-abs(float(i)))*(2.-abs(float(j)));gl_FragColor=vec4(c/16.*k,1.);}`); this.mUp.blending = T.CustomBlending; this.mUp.blendSrc = T.OneFactor; this.mUp.blendDst = T.OneFactor; this.mUp.blendSrcAlpha = T.ZeroFactor; this.mUp.blendDstAlpha = T.OneFactor; this.mUp.transparent = true;
    this.mEnd = pass({ t: t(), b: t(), r: t(), time: U.time, exp: { value: 1 }, sunAt: { value: new T.Vector3() }, sunCol: U.sunCol, asp: { value: 1 }, soak: { value: 0 }, hit: { value: 0 }, tint: { value: this.tint }, sat: { value: 1 }, fade: { value: 0 }, bloom: { value: .07 }, rain: U.rain, speed: { value: 0 }, flash: { value: 0 }, bars: { value: 0 }, slow: { value: 0 }, con: { value: 0 } }, `
uniform sampler2D t,b,r;uniform float time,exp,asp,soak,hit,sat,fade,bloom,rain,speed,flash,bars,slow,con;uniform vec3 sunAt,sunCol,tint;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 agx(vec3 c){const mat3 A=mat3(.856627153315983,.137318972929847,.11189821299995,.0951212405381588,.761241990602591,.0767994186031903,.0482516061458583,.101439036467562,.811302368396859);const mat3 B=mat3(1.1271005818144368,-.1413297634984383,-.14132976349843826,-.11060664309660323,1.157823702216272,-.11060664309660294,-.016493938717834573,-.016493938717834257,1.2519364065950405);const mat3 S=mat3(.6274,.0691,.0164,.3293,.9195,.0880,.0433,.0113,.8956);const mat3 R=mat3(1.6605,-.1246,-.0182,-.5876,1.1329,-.1006,-.0728,-.0083,1.1187);c=A*(S*c);c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.);vec3 x2=c*c,x4=x2*x2;c=15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232;
 float l=dot(c,vec3(.2126,.7152,.0722));c=pow(max(c,0.),vec3(1.34));c=l*0.+mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.24*sat);c=B*c;c=pow(max(c,0.),vec3(2.2));return clamp(R*c,0.,1.);}
// drops running over the lens
vec3 drops(vec2 u,float sc,float sp){u.x*=asp;vec2 q=u*sc;q.y+=time*sp;vec2 i=floor(q),f=fract(q)-.5;float n=h1(i);vec2 o=(vec2(h1(i+7.),h1(i+13.))-.5)*.6;f-=o;f.y*=.72+.3*n;float d=length(f),R=.05+.2*n*n;float life=fract(n*9.+time*(.12+.2*n));float k=smoothstep(R,R*.55,d)*step(1.-soak*.62,h1(i+3.))*(1.-life);return vec3(f*k*-1.4,k);}
void main(){vec2 u=v;vec3 a=vec3(0.);if(soak>.01){a=drops(u,9.,.12)+drops(u+3.1,17.,.05)+drops(u+7.7,5.,.3);u+=a.xy*.16;}
 vec2 c=u-.5;float r2=dot(c*vec2(asp,1.),c*vec2(asp,1.));vec2 ca=c*r2*(.0035+hit*.03+flash*.01+slow*.006);
 vec3 col=vec3(texture2D(t,u+ca).r,texture2D(t,u).g,texture2D(t,u-ca).b);vec3 bl=texture2D(b,u).rgb*.19;col=mix(col,bl,bloom+a.z*.12+soak*.05);
 if(sunAt.z>0.){vec2 dl=(sunAt.xy-u)*.034;vec2 p=u+dl*h1(gl_FragCoord.xy+fract(time));float g=0.;float w=1.;for(int i=0;i<26;i++){vec4 s=texture2D(r,p);g+=s.a*w*min(1.,max(s.r,s.g)*.12)*smoothstep(.75,0.,length((p-sunAt.xy)*vec2(asp,1.)));w*=.955;p+=dl;}col+=sunCol*g*.0036*sunAt.z;
  vec2 ax=sunAt.xy-.5;float vis=texture2D(r,clamp(sunAt.xy,.002,.998)).a*sunAt.z*step(abs(ax.x),.5)*step(abs(ax.y),.5);for(int i=0;i<4;i++){float fi=float(i);vec2 gp=.5-ax*(.35+fi*.42);float gd=length((u-gp)*vec2(asp,1.));float R=.02+.022*fi*fi*.5;col+=vis*sunCol*(vec3(.9,.5+.12*fi,.25+.2*fi))*smoothstep(R,R*.8,gd)*.012;}}
 col+=vec3(1.,.94,.76)*flash*flash*.42;col*=exp*tint;col*=1.-smoothstep(.12,1.25,r2)*.62;col=agx(col);
 float l=dot(col,vec3(.2126,.7152,.0722));col=mix(col,col*vec3(1.1,.4,.3)+vec3(.05,0.,0.),hit*smoothstep(.05,.6,r2)*.8);
 col=mix(12.92*col,1.055*pow(max(col,1e-5),vec3(.41666))-.055,step(.0031308,col));
 // contrast: dark things darker, light things lighter, colours kept apart
 {float y=dot(col,vec3(.2126,.7152,.0722)),q=clamp(y,0.,1.),w=q<.44?.44*pow(q/.44,1.+con):1.-.56*pow((1.-q)/.56,1.+con*.8);col=mix(vec3(w),col*(w/max(y,.004)),1.+con*.12);col=clamp(col,0.,1.);}
 col+=(h1(gl_FragCoord.xy+fract(time*13.7)*91.)-.5)*(.034-.018*l);
 col=mix(col,mix(vec3(dot(col,vec3(.2126,.7152,.0722))),col,.74)*vec3(.94,1.,1.08)*(1.-.28*smoothstep(.12,.7,r2)),slow);col*=1.-fade;if(abs(v.y-.5)>.5-bars)col*=0.;gl_FragColor=vec4(col,1.);}`);
  }
  use(id) { this.skies = this.sets[id]; this.cut = true; }
  // the three skies of a route; each sky is fetched once
  async fetch(id) {
    const tl = new T.TextureLoader(), pm = this.pm ||= new T.PMREMGenerator(this.r), kept = this.kept ||= {}; this.sets ||= {};
    this.sets[id] = await Promise.all(LOOKS[id].map(async L => ({ ...await (kept[L.id] ||= (async () => {
      const [tex, buf] = await Promise.all([tl.loadAsync(`assets/sky/${L.id}.webp`), fetch(`assets/sky/${L.id}.hdr`).then(r => r.arrayBuffer())]); tex.wrapS = T.RepeatWrapping; tex.wrapT = T.ClampToEdgeWrapping; tex.minFilter = T.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.colorSpace = T.NoColorSpace; tex.anisotropy = 4;
      const W = 512, H = 256, b = new Uint8Array(buf, buf.byteLength - W * H * 4), f = new Float32Array(W * H * 4), turn = wantU - L.sunU, sh = Math.round(turn * W);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + ((x - sh) % W + W) % W) * 4, o = ((H - 1 - y) * W + x) * 4, e = 2 ** (b[i + 3] - 136); for (let c = 0; c < 3; c++) f[o + c] = Math.min(b[i + c] * e, 40); f[o + 3] = 1; }
      const d = new T.DataTexture(f, W, H, T.RGBAFormat, T.FloatType); d.mapping = T.EquirectangularReflectionMapping; d.minFilter = d.magFilter = T.LinearFilter; d.needsUpdate = true; const env = pm.fromEquirectangular(d).texture; d.dispose(); return { tex, env, turn };
    })().catch(e => { delete kept[L.id]; throw e; })), L })));
  }
  async load(id) {
    await this.fetch(id); this.use(id); const tl = new T.TextureLoader();
    const w = U.waves.value = await tl.loadAsync('assets/tex/waves.png'); w.wrapS = w.wrapT = T.RepeatWrapping; w.anisotropy = 8; w.colorSpace = T.NoColorSpace;
  }
  // a..b: which two skies, k: how far from one to the other
  mood(a, b, k) {
    const A = this.skies[a], B = this.skies[b], X = A.L, Y = B.L, m = (p, q) => p + (q - p) * k, c = (o, p, q) => o.set(p).lerp(tmpC.set(q), k); U.skyA.value = A.tex; U.skyB.value = B.tex; U.skyMix.value = k; U.skyInfo.value.set(X.K, X.gain, Y.K, Y.gain); const az = m(X.sun[1], Y.sun[1]), sw = (az - 15) / 360; U.skyTurn.value.set(A.turn + sw, B.turn + sw); this.scene.environmentRotation.y = -sw * Math.PI * 2; const AZ = az * Math.PI / 180;
    this.scene.environment = k < .5 ? A.env : B.env; this.envK = this.scene.environmentIntensity = m(X.env, Y.env) + U.bolt.value * .4; const el = m(X.sun[0], Y.sun[0]) * Math.PI / 180, vis = Math.max(.05, el); U.sunDir.value.set(Math.sin(AZ) * Math.cos(vis), Math.sin(vis), -Math.cos(AZ) * Math.cos(vis));
    c(this.sun.color, X.light[0], Y.light[0]); this.sun.intensity = m(X.light[1], Y.light[1]); U.sunCol.value.copy(this.sun.color).multiplyScalar(this.sun.intensity * .32); U.disc.value = m(X.disc, Y.disc); this.exposure = m(X.exp, Y.exp); U.lampK.value = m(X.lamps, Y.lamps) * 110; this.fog = m(X.fog, Y.fog); c(U.seaDeep.value, X.sea[0], Y.sea[0]).multiplyScalar(m(X.gain, Y.gain)); c(U.seaLit.value, X.sea[1], Y.sea[1]).multiplyScalar(m(X.gain, Y.gain)); U.wet.value = m(X.wet, Y.wet); U.rain.value = m(X.rain, Y.rain); this.tint.fromArray(X.tint).lerp(tmpV.fromArray(Y.tint), k); this.sat = m(X.sat, Y.sat); this.con = m(X.con || 0, Y.con || 0); const a1 = X.mist || [-40, 0], b1 = Y.mist || [-40, 0]; this.mist = [m(a1[0], b1[0]), m(a1[1], b1[1])];
  }
  shine(at) { const d = tmpV.copy(U.sunDir.value); d.y = Math.max(d.y, .2); d.normalize(); const c = this.sun.target.position.copy(at); c.x = Math.round(c.x * 8) / 8; c.z = Math.round(c.z * 8) / 8; this.sun.position.copy(c).addScaledVector(d, 120); this.sun.target.updateMatrixWorld(); }
  size(w, h) {
    this.w = w; this.h = h; const k = this.scale; this.r.setPixelRatio(1); this.r.setSize(w, h, false); const W = Math.max(8, Math.round(w * k)), H = Math.max(8, Math.round(h * k)); this.W = W; this.H = H; for (const t of [this.main, this.a, this.b]) t.setSize(W, H); let a = W, b = H; for (const t of this.down) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); t.setSize(a, b); } this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.cut = true;
  }
  run(m, to) { quad.material = m; this.r.setRenderTarget(to); this.r.render(qs, qc); }
  draw(dt) {
    const r = this.r, cam = this.cam; r.info.reset(); cam.updateMatrixWorld(); r.shadowMap.needsUpdate = true; this.before?.(r, cam); r.autoClear = true; r.setRenderTarget(this.main); r.render(this.scene, cam); r.autoClear = false;
    const vp = tmpM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); this.inv.copy(vp).invert(); if (this.cut) { this.prev.copy(vp); this.cut = false; }
    let u = this.mFog.uniforms; u.t.value = this.main.texture; u.d.value = this.main.depthTexture; u.inv.value.copy(this.inv); u.eye.value.copy(cam.position); u.k.value = this.fog; u.mist.value.set((this.mistY || 0) + this.mist[0], this.mist[1]); this.run(this.mFog, this.a);
    u = this.mBlur.uniforms; u.t.value = this.a.texture; u.d.value = this.main.depthTexture; u.inv.value.copy(this.inv); u.prev.value.copy(this.prev); u.k.value = Math.min(1.2, .0092 / Math.max(dt, .004)) * (1 - .55 * (this.slow || 0)); u.asp.value = cam.aspect; this.run(this.mBlur, this.b); this.prev.copy(vp);
    u = this.mDown.uniforms; let src = this.b; u.d.value = this.main.depthTexture; this.down.forEach((t, i) => { u.t.value = src.texture; u.px.value.set(1 / src.width, 1 / src.height); u.first.value = i ? 0 : 1; this.run(this.mDown, t); src = t; });
    u = this.mUp.uniforms; for (let i = this.down.length - 1; i > 1; i--) { u.t.value = this.down[i].texture; u.px.value.set(1 / this.down[i].width, 1 / this.down[i].height); u.k.value = 1.05; this.run(this.mUp, this.down[i - 1]); }
    // the first small picture keeps the mask of the sky for the sun's rays; the glow goes on the second
    u = this.mEnd.uniforms; u.t.value = this.b.texture; u.b.value = this.down[1].texture; u.r.value = this.down[0].texture; u.exp.value = this.exposure; u.asp.value = cam.aspect; u.soak.value = this.soak; u.hit.value = this.hit; u.sat.value = this.sat; u.con.value = this.con; u.fade.value = this.fade; u.flash.value = this.flash || 0; u.bars.value = this.bars || 0; u.slow.value = this.slow || 0; const s = tmpV.copy(U.sunDir.value).multiplyScalar(5000).add(cam.position).project(cam), front = U.sunDir.value.dot(cam.getWorldDirection(tmpW)); u.sunAt.value.set(s.x * .5 + .5, s.y * .5 + .5, front > 0 ? Math.min(1, front * 1.5) * Math.min(1, U.disc.value / 20 + .12) : 0); u.bloom.value = .13 + U.lampK.value * .0009; this.run(this.mEnd, null); 
  }
}
const tmpC = new T.Color(), tmpV = new T.Vector3(), tmpW = new T.Vector3(), tmpM = new T.Matrix4();
