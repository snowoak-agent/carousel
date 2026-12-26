import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const U={uSnow:{value:0},uLamp:{value:0},uTime:{value:0},uPx:{value:1000},uLampA:{value:0},uDay:{value:1}};
export const TAU=Math.PI*2;
let seed=20261;export const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
export const rr=(a,b)=>a+(b-a)*rnd();
export const mix=(a,b,t)=>a+(b-a)*t;
export const sst=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
const NOISE=`
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
// 燈光以算式表示: 木馬頂棚一圈、中柱一圈、八盞路燈。每盞燈照到的地方都算得到,不增加燈的數量。
const LAMPS=`
uniform float uLamp,uSnow;
vec3 lampLight(vec3 p,vec3 n){
 float r=length(p.xz);vec2 u=p.xz/max(r,.001);vec3 o=vec3(0.);
 float inside=(1.-smoothstep(4.85,5.25,r))*(1.-smoothstep(4.25,4.6,p.y))*smoothstep(.2,.6,p.y);
 vec3 a=vec3(u.x*4.35,4.0,u.y*4.35)-p;float d=length(a);
 o+=vec3(1.,.66,.30)*inside*(max(dot(n,a/d)*.75+.25,0.)*2.3/(.55+d*d*.42));
 a=vec3(u.x*1.3,2.7,u.y*1.3)-p;d=length(a);
 o+=vec3(1.,.60,.27)*inside*(max(dot(n,a/d)*.8+.2,0.)*1.5/(.5+d*d*.5));
 o+=vec3(1.,.62,.34)*inside*.22;
 // 頂棚往外照: 地面、花、近處的東西
 a=vec3(u.x*4.9,3.7,u.y*4.9)-p;d=length(a);
 o+=vec3(1.,.60,.28)*(1.-inside)*smoothstep(4.75,5.2,r)*max(dot(n,a/d)*.75+.25,0.)*1.75/(.8+d*d*.14);
 // 屋頂表面被一圈燈泡擦亮
 a=vec3(u.x*5.25,4.95,u.y*5.25)-p;d=length(a);
 o+=vec3(1.,.62,.30)*smoothstep(4.3,4.7,p.y)*(1.-smoothstep(5.3,5.6,r))*(.25+.75*max(dot(n,a/d),0.))*.85/(.6+d*d*.35);
 a=vec3(u.x*.95,7.0,u.y*.95)-p;d=length(a);
 o+=vec3(1.,.62,.30)*smoothstep(4.5,5.,p.y)*(1.-smoothstep(5.,5.5,r))*(.3+.7*max(dot(n,a/d),0.))*.6/(.4+d*d*.8);
 float k=(floor(atan(p.z,p.x)/.7853982)+.5)*.7853982;
 a=vec3(cos(k)*15.6,3.75,sin(k)*15.6)-p;d=length(a);
 o+=vec3(1.,.70,.38)*max(dot(n,a/d)*.8+.2,0.)*2.6/(.8+d*d*.20)*smoothstep(5.,6.5,r);
 return o;}`;
export function patch(m,{snow=1,bias=0,horse=false,lamp=1,extra=''}={}){
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader='varying vec3 vWP,vWN,vLP;'+(horse?'attribute vec3 aC;attribute vec3 iMark;varying vec3 vC,vMark;':'')+'\n'+s.vertexShader.replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
   vec4 wq=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   wq=instanceMatrix*wq;
   #endif
   vLP=wq.xyz;vWP=(modelMatrix*wq).xyz;vWN=inverseTransformDirection(transformedNormal,viewMatrix);${horse?'vC=aC;vMark=iMark;':''}`);
  s.fragmentShader='varying vec3 vWP,vWN,vLP;float gSnow=0.;'+(horse?'varying vec3 vC,vMark;':'')+NOISE+LAMPS+'\n'+s.fragmentShader
  .replace('#include <color_fragment>',`#include <color_fragment>
   ${horse?`diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.94,.91,.86),vC.g*vMark.x);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.96,.95,.93),vC.b*vMark.y);float ao=mix(1.,vC.r,.8);diffuseColor.rgb*=mix(vec3(ao*ao*.7,ao*ao*.6,ao*ao*.58)+vec3(.1,.08,.08),vec3(1.),ao);`:''}
   ${extra}
   vec3 wn=normalize(vWN)*(gl_FrontFacing?1.:-1.);
   ${snow?`gSnow=smoothstep(${(.42+bias).toFixed(2)},${(.74+bias).toFixed(2)},wn.y+(n2(vLP.xz*1.7)-.5)*.42+(n2(vLP.xz*7.)-.5)*.14)*smoothstep(0.,1.,uSnow*1.6-.6*n2(vLP.xz*.9))*${snow.toFixed(2)};
   if(length(vWP.xz)<4.95&&vWP.y<4.4)gSnow=0.;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.90,.94,1.),gSnow);`:''}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.9,gSnow);')
  .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=1.-gSnow;')
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   ${lamp?`totalEmissiveRadiance+=diffuseColor.rgb*lampLight(vWP,wn)*uLamp*${lamp.toFixed(2)};`:''}`);
 };m.customProgramCacheKey=()=>JSON.stringify([snow,bias,horse,lamp,extra]);return m;}
const std=o=>new T.MeshStandardMaterial({shadowSide:T.DoubleSide,...o});
export const M={
 paint:patch(std({vertexColors:true,roughness:.55,metalness:0})),
 car:patch(std({vertexColors:true,roughness:.32,metalness:0,side:T.DoubleSide})),
 gold:patch(std({vertexColors:true,roughness:.27,metalness:.92}),{lamp:.9}),
 leaf:patch(std({vertexColors:true,roughness:.85})),
 glass:std({vertexColors:true,roughness:.3,emissive:'#ffffff',emissiveIntensity:1}),
};
M.glass.onBeforeCompile=s=>{s.uniforms.uLamp=U.uLamp;s.fragmentShader='uniform float uLamp;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=diffuseColor.rgb*(uLamp*1.5+.03);');};
export const G='#e3a43a';
const m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),sc=new T.Vector3(),cc=new T.Color();
export function tint(g,c){cc.set(c);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=cc.r;a[i*3+1]=cc.g;a[i*3+2]=cc.b;}g.setAttribute('color',new T.BufferAttribute(a,3));return g;}
export function norm(g){for(const k of Object.keys(g.attributes))if(!['position','normal','color'].includes(k))g.deleteAttribute(k);if(!g.attributes.normal)g.computeVertexNormals();if(!g.index){const n=g.attributes.position.count,a=new Uint32Array(n);for(let i=0;i<n;i++)a[i]=i;g.setIndex(new T.BufferAttribute(a,1));}
 // 車削體在軸心、管子的端點會產生面積為零的三角形: 畫不出東西,卻算數,去掉
 if(!g.userData.ok){g.userData.ok=1;const p=g.attributes.position.array,I=g.index.array,o=[];for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],u=p[c]-p[a],v=p[c+1]-p[a+1],w=p[c+2]-p[a+2];if(Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)>1e-9)o.push(I[i],I[i+1],I[i+2]);}if(o.length<I.length)g.setIndex(o);}
 return g;}
export class Bag{constructor(){this.l={};}
 add(mat,g,c,p=[0,0,0],r=[0,0,0],s=1,parent){if(c)tint(g,c);norm(g);v.set(...p);q.setFromEuler(e.set(...r));Array.isArray(s)?sc.set(...s):sc.setScalar(s);m4.compose(v,q,sc);if(parent)m4.premultiply(parent);g.applyMatrix4(m4);(this.l[mat]??=[]).push(g);return g;}
 put(bag,p,ry=0,s=1){v.set(...p);q.setFromEuler(e.set(0,ry,0));sc.setScalar(s);m4.compose(v,q,sc);for(const k in bag.l)for(const g of bag.l[k])(this.l[k]??=[]).push(g.clone().applyMatrix4(m4));}
 geo(k){return mergeGeometries(this.l[k]);}
 build(name,shadow=[],recv=true,parts=1){if(DEV)for(const k in this.l){const c={};for(const g of this.l[k]){const n=(g.index?g.index.count:0)/3,q=(g.type||"").replace("Geometry","")+n;(c[q]??=[0,0])[0]++;c[q][1]+=n;}(window.__bag??={})[name+"-"+k]=Object.entries(c).sort((a,b)=>b[1][1]-a[1][1]).map(([q,v])=>q+"x"+v[0]+"="+v[1]);}const o=new T.Group();o.name=name;for(const k in this.l){const sec=new Map();for(const g of this.l[k]){let s='';if(parts>1&&k!='glass'){g.computeBoundingBox();g.boundingBox.getCenter(v);if(Math.hypot(v.x,v.z)>3)s=sector(v.x,v.z,k=='gold'?parts/2:parts)+(Math.hypot(v.x,v.z)>21?'遠':'');}sec.has(s)?sec.get(s).push(g):sec.set(s,[g]);}
  for(const[s,l]of sec){const m=new T.Mesh(mergeGeometries(l),M[k]);m.name=name+'-'+k+s;m.castShadow=(shadow===true||shadow.includes?.(k))&&!s.includes?.('遠');m.receiveShadow=recv;o.add(m);}}this.l={};return o;}}
export const cyl=(a,b,h,n=12,open=false)=>new T.CylinderGeometry(a,b,h,n,1,open);
export const box=(x,y,z)=>new T.BoxGeometry(x,y,z);
export const ball=(r,w=10,h=7)=>new T.SphereGeometry(r,w,h);
export const ring=(R,r,n=48,k=6)=>new T.TorusGeometry(R,r,k,n).rotateX(Math.PI/2);
export const lathe=(pts,n=32)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),n);
export const tube=(pts,r,n=16,k=5)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n,r,k);
export const polar=(r,a,y=0)=>[Math.cos(a)*r,y,Math.sin(a)*r];
export const face=a=>Math.atan2(-Math.cos(a),-Math.sin(a)); // 正面(+z)朝向中心
export function tex(w,h,draw,o={}){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(o.repeat){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...o.repeat);}return t;}
// 燈泡: 一個點同時畫玻璃球與光暈
const bulbMat=new T.ShaderMaterial({uniforms:{...U},transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
 vertexShader:`attribute vec3 aCol;attribute vec4 aB;uniform float uTime,uPx,uLamp,uLampA;varying vec3 vC;varying float vOn,vCore,vHalo,vF,vN,vK;
 void main(){vec4 w=modelMatrix*vec4(position,1.);vec4 mv=viewMatrix*w;float dist=-mv.z;mv.xyz*=1.-min(max(.10,aB.x*2.6),dist*.2)/max(dist,.01);gl_Position=projectionMatrix*mv;
 float ch=1.;vK=step(aB.y,3.5);if(aB.y>3.5)ch=1.;else if(aB.y>2.5)ch=.45+.55*sin(uTime*1.7+aB.z*6.283);else if(aB.y>1.5)ch=.55+.45*sin(uTime*2.3+aB.z*6.283);else if(aB.y>.5)ch=.42+.58*smoothstep(-.2,.7,sin(aB.z*6.283-uTime*3.2));
 vOn=uLampA*ch;vC=aCol;float R=aB.x*uPx/max(dist,.05);vHalo=aB.w;float grow=mix(1.25,1.+aB.w,smoothstep(.02,.4,uLampA));gl_PointSize=min(R*2.*grow,420.);vCore=1./grow;vF=smoothstep(.25,1.2,dist);vN=mix(.5,1.,smoothstep(2.,14.,dist));}`,
 fragmentShader:`varying vec3 vC;varying float vOn,vCore,vHalo,vF,vN,vK;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);if(r>1.)discard;float c=1.-smoothstep(vCore*.86,vCore*1.02,r);vec2 q=p/vCore;float z=sqrt(max(0.,1.-dot(q,q)));
 vec3 off=mix(vC*.55,vec3(.98,.95,.86),.35+.5*z)*(.55+.45*z)+pow(max(0.,1.-length(q-vec2(-.35,-.4))*1.6),2.)*.6;vec3 on=mix(vC*1.25,vec3(1.,.97,.88),smoothstep(.1,1.,z)*.85);
 float k=smoothstep(0.,.55,vOn);vec3 core=mix(off*(1.-.55*smoothstep(0.,.3,vOn)),on,k);float g=1.-r;float halo=(pow(g,3.2)*.42+pow(g,9.)*.35)*vOn*vN*step(.01,vHalo);
 gl_FragColor=vec4(core*c*vK+vC*halo,c*vK)*vF;
 #include <colorspace_fragment>
 }`});
export const sector=(x,z,n)=>Math.floor((Math.atan2(z,x)/TAU+1)%1*n);
// 依方位拆開,畫面外的那幾塊由外框球算出來後不畫
export function scatter(g,mat,list,name,parts=8){const o=new T.Group();o.name=name;const sec=Array.from({length:parts},()=>[]);for(const i of list)sec[sector(i.m.elements[12],i.m.elements[14],parts)].push(i);sec.forEach((l,k)=>{if(!l.length)return;const q=new T.InstancedMesh(g,mat,l.length);q.name=name+k;l.forEach((i,j)=>{q.setMatrixAt(j,i.m);if(i.c)q.setColorAt(j,i.c);});q.computeBoundingSphere();o.add(q);});return o;}
export class Bulbs{constructor(){this.p=[];this.c=[];this.b=[];}
 // kind 0 恆亮 1 跑馬 2 閃爍 3 慢閃
 add(p,col='#ffc36b',size=.05,kind=0,phase=0,halo=5){cc.set(col);this.p.push(...p);this.c.push(cc.r,cc.g,cc.b);this.b.push(size,kind,phase,halo);}
 build(name){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('aCol',new T.Float32BufferAttribute(this.c,3));g.setAttribute('aB',new T.Float32BufferAttribute(this.b,4));const o=new T.Points(g,bulbMat);o.name=name;o.frustumCulled=false;o.renderOrder=5;return o;}}
U.uNightV={value:0};
