import * as T from 'three';
import {U,TAU,sst,mix,M} from './kit.js';import {makeCarousel} from './carousel.js';import {makeWorld} from './world.js';import {music} from './music.js';
const C=s=>new T.Color(s);
const TH={
 day:{top:C('#2f7fcf'),mid:C('#8cc9ee'),hor:C('#fbe9cd'),sun:[.55,.62,.56],sc:C('#fff0d2'),si:3.1,hs:C('#cfe4ff'),hg:C('#b3a27c'),hi:1.25,fog:C('#d5e6ea'),fn:48,ff:190,ei:.55,lamp:0,la:0,snow:0,night:0,exp:.95,cloud:1,star:0},
 night:{top:C('#050a26'),mid:C('#18265f'),hor:C('#5a3f78'),sun:[-.50,.66,.56],sc:C('#9db4ff'),si:.85,hs:C('#4a5fb8'),hg:C('#2a2448'),hi:.85,fog:C('#252657'),fn:40,ff:180,ei:.42,lamp:1,la:1,snow:0,night:1,exp:1.05,cloud:.25,star:1},
 winter:{top:C('#5c7fbb'),mid:C('#b3c3e4'),hor:C('#fbd3c2'),sun:[.62,.40,.52],sc:C('#ffd3b0'),si:2.1,hs:C('#d3e0ff'),hg:C('#b9b6d6'),hi:1.0,fog:C('#d3d3e6'),fn:32,ff:160,ei:.55,lamp:.42,la:.55,snow:1,night:0,exp:.92,cloud:.8,star:0}};
const cv=document.getElementById('c');
const ren=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
ren.toneMapping=T.ACESFilmicToneMapping;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(46,1,.08,420);scene.fog=new T.Fog('#fff',40,180);
const sun=new T.DirectionalLight('#fff',3);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-18.5,right:18.5,top:18.5,bottom:-18.5,near:2,far:75});sun.shadow.normalBias=.022;sun.shadow.bias=-.00025;sun.shadow.radius=2.2;scene.add(sun,sun.target);sun.target.position.set(0,2,0);
const hemi=new T.HemisphereLight('#fff','#888',1);scene.add(hemi);
const skyU={top:{value:C('#fff')},mid:{value:C('#fff')},hor:{value:C('#fff')},sd:{value:new T.Vector3(0,1,0)},sc:{value:C('#fff')},cloud:{value:1},star:{value:0},uTime:U.uTime,uSnow:U.uSnow};
const skyFS=`uniform vec3 top,mid,hor,sd,sc;uniform float cloud,star,uTime,uSnow;varying vec3 d;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.5+n(p*2.1+3.)*.27+n(p*4.3+7.)*.15+n(p*8.7)*.08;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,mid,smoothstep(0.,.20,y));c=mix(c,top,smoothstep(.12,.75,y));float s=max(dot(v,sd),0.);
 if(star>.01){vec3 sd=normalize(vec3(-.125,.215,-1.));vec2 g=vec2(atan(v.z,v.x)*26.,asin(clamp(v.y,-1.,1.))*30.);for(int k=0;k<2;k++){vec2 q=g*(1.+float(k)*.9)+float(k)*17.;vec2 i=floor(q),f=fract(q)-.5;float r=h(i);vec2 o=(vec2(h(i+3.),h(i+9.))-.5)*.6;float a=step(.66,r)*smoothstep(.065*(.35+h(i+5.)),.0,length((f-o)*vec2(max(.25,cos(asin(clamp(v.y,-1.,1.)))),1.)))*(.6+.4*sin(uTime*(1.+r*3.)+r*90.));c+=vec3(.85,.9,1.)*a*star*smoothstep(.02,.25,y)*1.1;}
  float mw=exp(-pow(dot(v,normalize(vec3(.7,.35,-.5)))*3.2,2.));c+=vec3(.20,.18,.38)*mw*fb(v.xz*6.+v.y*5.)*star*.9*smoothstep(.05,.4,y);
  vec3 a=normalize(cross(sd,vec3(0,1,0))),b=cross(a,sd);vec2 m=vec2(dot(v,a),dot(v,b))/.043;float r=length(m);if(dot(v,sd)>0.){float disc=smoothstep(1.,.95,r);float cr=.74+.26*smoothstep(.25,.7,fb(m*1.5+4.));cr-=.10*(1.-smoothstep(.10,.16,length(m-vec2(.35,-.3))))+.08*(1.-smoothstep(.07,.12,length(m-vec2(-.3,.42))));c=mix(c,vec3(1.,.95,.82)*cr,disc*star);c+=vec3(.42,.45,.70)*star*(exp(-max(r-1.,0.)*.9)*.45+exp(-max(r-1.,0.)*.22)*.22)*(1.-disc);}}
 float dn=1.-star;c+=sc*dn*(pow(s,900.)*4.+pow(s,60.)*.30+pow(s,6.)*.16);
 if(v.y>.015){vec2 p=v.xz/(v.y+.18)*1.15+vec2(uTime*.006,0.);float f=fb(p+fb(p*1.6)*.5);float m=smoothstep(.50,.74,f)*cloud*smoothstep(.015,.16,v.y);float l=smoothstep(.45,.95,fb(p*1.02+sd.xz*.10));vec3 cc=mix(mix(vec3(1.),sc,.25),mix(mid,hor,.4)*.93,l*.8);cc=mix(cc,mix(mid,hor,.5)*1.35,star);c=mix(c,cc,m*.88);}
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`;
const skyM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:skyU,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position*100.,1.);gl_Position=p.xyww;}',fragmentShader:skyFS});
const sky=new T.Mesh(new T.IcosahedronGeometry(1,3),skyM);sky.frustumCulled=false;sky.renderOrder=-10;sky.name='天空';scene.add(sky);
// 每個景一張環境反射: 開頭做好,之後只換用哪一張
const envs={};let makeEnv;{makeEnv=k=>{if(envs[k])return;const pm=new T.PMREMGenerator(ren),t=TH[k],es=new T.Scene();const g=new T.SphereGeometry(20,16,12),p=g.attributes.position,c=new Float32Array(p.count*3),q=new T.Color();for(let i=0;i<p.count;i++){const y=p.getY(i)/20;y>0?q.copy(t.hor).lerp(t.mid,sst(0,.3,y)).lerp(t.top,sst(.2,.9,y)):q.copy(t.hg).multiplyScalar(.55+.45*(1+y));c.set([q.r,q.g,q.b],i*3);}g.setAttribute('color',new T.BufferAttribute(c,3));es.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide})));
 const card=(x,y,z,w,h,col,I)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:C(col).multiplyScalar(I),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m);};
 const s=t.sun;card(s[0]*15,s[1]*15,s[2]*15,6,6,k=='night'?'#b8c8ff':'#fff3dc',k=='night'?3:7);const w=k=='night'?5:k=='winter'?3:1.6;for(let i=0;i<6;i++){const a=i/6*TAU;card(Math.cos(a)*14,2+(i%2)*3,Math.sin(a)*14,1.6,5,k=='night'?'#ffb45e':'#fff1da',w);}
 envs[k]=pm.fromScene(es,.03).texture;es.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});pm.dispose();};}
const car=makeCarousel();scene.add(car.root);const world=makeWorld(scene);
// 換景: 數值慢慢過渡
let theme='day',from=null,k=1,cur={};const copy=t=>{const o={};for(const i in t)o[i]=t[i].isColor?t[i].clone():Array.isArray(t[i])?[...t[i]]:t[i];return o;};cur=copy(TH.day);
function apply(){const t=cur;skyU.top.value.copy(t.top);skyU.mid.value.copy(t.mid);skyU.hor.value.copy(t.hor);skyU.sc.value.copy(t.sc);skyU.cloud.value=t.cloud;skyU.star.value=t.star;const s=new T.Vector3(...t.sun).normalize();skyU.sd.value.copy(s);sun.position.copy(s).multiplyScalar(38);sun.color.copy(t.sc);sun.intensity=t.si;hemi.color.copy(t.hs);hemi.groundColor.copy(t.hg);hemi.intensity=t.hi;scene.fog.color.copy(t.fog);scene.fog.near=t.fn;scene.fog.far=t.ff;scene.environmentIntensity=t.ei;ren.toneMappingExposure=t.exp;U.uLamp.value=t.lamp;U.uLampA.value=t.la;U.uSnow.value=t.snow;U.uNightV.value=t.night;U.uDay.value=Math.max(0,1-t.night-t.snow);
 /* 雪層要到這個進度才會高過布面,雪堆、花草也一樣: 還埋在下面時不畫 */car.snowG.visible=t.snow>.56;world.winG.mounds.visible=t.snow>.56;world.winG.mounds.position.y=-(1-sst(.5,.95,t.snow))*.7;car.ice.visible=t.snow>.4;car.ice.scale.y=1;car.ice.material.opacity=.82*sst(.4,1,t.snow);world.dayG.visible=U.uDay.value>.02;world.nightG.visible=t.night>.02;world.winG.visible=t.snow>.02;world.flora.visible=t.snow<.88;for(const o of world.flora.children)if(/鬱|草叢|盆花/.test(o.name))o.visible=t.snow<.56;world.winG.scale.setScalar(1);world.winG.position.y=-(1-sst(0,.7,t.snow))*1.2;world.flora.position.y=-sst(.15,.70,t.snow)*.9;makeEnv(theme);scene.environment=envs[theme];}
const btns=[...document.querySelectorAll('[data-s]')];
function setTheme(n,now){if(!TH[n])return;theme=n;from=copy(cur);now=now||matchMedia('(prefers-reduced-motion: reduce)').matches;k=now?1:0;if(now)cur=copy(TH[n]);document.documentElement.dataset.theme=n;for(const b of btns)b.setAttribute('aria-pressed',b.dataset.s==n);if(now)apply();}
btns.forEach(b=>b.addEventListener('click',()=>setTheme(b.dataset.s)));
function stepTheme(dt){if(k>=1)return;k=Math.min(1,k+dt/1.8);const e=k*k*(3-2*k),b=TH[theme];for(const i in b){if(b[i].isColor)cur[i].lerpColors(from[i],b[i],e);else if(Array.isArray(b[i]))cur[i]=b[i].map((v,j)=>mix(from[i][j],v,e));else cur[i]=mix(from[i],b[i],e);}apply();}
// 鏡頭
const V={az:0,el:.13,d:24,taz:0,tel:.13,td:24,vaz:0,ride:0,tride:0,yaw:0,pit:-.06,ty:-.0,tp:-.06};let fit=24;const MIN=6.4;let BF=46,touched=false,idle=0;
function size(){const w=innerWidth,h=innerHeight,a=w/h;const f=(cam.fov=BF=a<.8?50:44,Math.tan(BF*Math.PI/360));fit=Math.min(26.5,Math.max(5.7/(f*a),5.9/f));cam.aspect=a;ren.setPixelRatio(pr);ren.setSize(w,h,false);if(!touched)V.td=V.d=fit;V.td=Math.min(V.td,fit);cam.updateProjectionMatrix();}
let pr=Math.min(devicePixelRatio||1,2);size();addEventListener('resize',size);
const ptr=new Map();let pd=0;const hint=document.getElementById('hint');const touch=()=>{idle=0;if(!touched){touched=true;hint.classList.add('off');}};
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);V.vaz=0;if(ptr.size==2)pd=pinch();touch();cv.classList.add('g');});
const pinch=()=>{const[a,b]=[...ptr.values()];return Math.hypot(a[0]-b[0],a[1]-b[1]);};
cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;idle=0;if(ptr.size==1){if(V.tride){V.ty+=dx*.005;V.tp=Math.max(-1.1,Math.min(1.2,V.tp+dy*.005));}else{V.taz+=dx*.0075;V.vaz=dx*.0075;V.tel=Math.max(-.5,Math.min(1.35,V.tel+dy*.006));}}else if(ptr.size==2){const n=pinch();zoom(pd/n);pd=n;}});
const zoom=f=>{V.td=Math.max(MIN,Math.min(fit,V.td*f));};
const up=e=>{ptr.delete(e.pointerId);if(!ptr.size)cv.classList.remove('g');};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();touch();zoom(Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.0022));},{passive:false});
addEventListener('keydown',e=>{const m={ArrowLeft:()=>V.taz-=.15,ArrowRight:()=>V.taz+=.15,ArrowUp:()=>V.tel=Math.min(1.35,V.tel+.1),ArrowDown:()=>V.tel=Math.max(-.5,V.tel-.1),'+':()=>zoom(.9),'=':()=>zoom(.9),'-':()=>zoom(1.1)}[e.key];if(m&&!e.target.closest?.('button')){m();touch();}});
const rb=document.getElementById('ride');rb.addEventListener('click',()=>{V.tride=V.tride?0:1;if(V.tride){V.ty=V.yaw=0;V.tp=V.pit=-.06;}rb.setAttribute('aria-pressed',!!V.tride);rb.querySelector('span').textContent=V.tride?'下馬':'騎上去';touch();});
const mb=document.getElementById('snd');mb.addEventListener('click',()=>{const on=music.toggle();mb.setAttribute('aria-pressed',on);mb.setAttribute('aria-label',on?'關掉音樂':'播放音樂');});
const o1=new T.Vector3(),q1=new T.Quaternion(),o2=new T.Vector3(),q2=new T.Quaternion(),mm=new T.Matrix4(),la=new T.Vector3(),upv=new T.Vector3(0,1,0),hm=new T.Matrix4(),eu=new T.Euler(0,0,0,'YXZ');
function camera(dt){const s=1-Math.exp(-dt*9);if(!ptr.size){V.taz+=V.vaz*dt*60;V.vaz*=Math.exp(-dt*3.2);}V.az+=(V.taz-V.az)*s;V.d+=(V.td-V.d)*s;
 // 高度的下限由幾何算: 不穿地、不穿過近處的長椅與花車
 const near=sst(11,6.4,V.d),ty=mix(3.95,2.75,near);const r0=V.d;const ymin=.75+1.75*sst(7.2,8.2,r0)*(1-sst(13.2,15,r0))+.75*sst(13.2,15,r0);const elmin=Math.asin(Math.max(-1,(ymin-ty)/V.d));if(V.tel<elmin&&!ptr.size)V.tel+=(elmin-V.tel)*s;V.tel=Math.max(V.tel,elmin-.15);V.el+=(Math.max(V.tel,elmin)-V.el)*s;const el=Math.max(V.el,elmin);
 o1.set(Math.sin(V.az)*Math.cos(el)*V.d,ty+Math.sin(el)*V.d,Math.cos(V.az)*Math.cos(el)*V.d);la.set(0,ty-(1-near)*(cam.aspect<.8?.55:.25),0);mm.lookAt(o1,la,upv);q1.setFromRotationMatrix(mm);
 V.ride+=(V.tride-V.ride)*(1-Math.exp(-dt*3));if(Math.abs(V.tride-V.ride)<.002)V.ride=V.tride;let fov=BF;
 if(V.ride>0){V.yaw+=(V.ty-V.yaw)*s;V.pit+=(V.tp-V.pit)*s;const h=car.slots[0];hm.makeRotationY(car.spin.rotation.y).multiply(h.m);o2.set(-.45,1.27,.23).applyMatrix4(hm);eu.set(V.pit,car.spin.rotation.y+h.a+Math.PI/2-Math.PI/2+V.yaw-.03,0);q2.setFromEuler(eu);const e=V.ride*V.ride*(3-2*V.ride);
  // 沿著圓柱座標靠近,不從屋頂穿過
  if(e<1){const a1=Math.atan2(o1.x,o1.z);let a2=Math.atan2(o2.x,o2.z);while(a2-a1>Math.PI)a2-=TAU;while(a2-a1<-Math.PI)a2+=TAU;const r1=Math.hypot(o1.x,o1.z),r2=Math.hypot(o2.x,o2.z),a=mix(a1,a2,sst(0,.6,e)),r=mix(r1,r2,e),y=mix(o1.y,o2.y,sst(0,.55,e));o1.set(Math.sin(a)*r,y,Math.cos(a)*r);}else o1.copy(o2);q1.slerp(q2,e);fov=mix(BF,64,e);}
 cam.position.copy(o1);cam.quaternion.copy(q1);if(DEV&&window.free){const f=window.free;cam.position.set(f[0],f[1],f[2]);cam.lookAt(f[3],f[4],f[5]);}if(Math.abs(cam.fov-fov)>.01){cam.fov=fov;cam.updateProjectionMatrix();}U.uPx.value=ren.domElement.height/2/Math.tan(cam.fov*Math.PI/360);}
let last=0,t=0,slow=0,fr=0;
function tick(now){requestAnimationFrame(tick);const raw=(now-last)/1000;last=now;const dt=Math.min(.05,Math.max(0,raw));if(DEV&&window.frz)t=window.frz-dt;t+=dt;U.uTime.value=t;car.update(dt,t);world.update(t);stepTheme(dt);
 // 跟不上時先降解析度,不拿掉東西;要在畫之前改,改完才不會空一格
 if(raw<.2&&++fr>40){slow=slow*.95+raw*.05;if(slow>.034&&pr>1.05&&fr>90){pr=Math.max(1,pr*.85);fr=0;slow=0;size();}}
 camera(dt);ren.render(scene,cam);
 if(!document.body.classList.contains('on')){for(const b of document.querySelectorAll('button'))b.disabled=false;document.body.classList.add('on');setTimeout(()=>makeEnv('night'),500);setTimeout(()=>makeEnv('winter'),900);setTimeout(()=>ren.compileAsync?.(scene,cam),1300);}}
setTheme('day',true);if(DEV)Object.assign(window,{__s:scene,__r:ren,__car:car,__cam:cam,setT:n=>setTheme(n,true),mixT:(a,b,e)=>{const A=TH[a],B=TH[b];theme=b;k=1;for(const i in B){if(B[i].isColor)cur[i].lerpColors(A[i],B[i],e);else if(Array.isArray(B[i]))cur[i]=B[i].map((v,j)=>mix(A[i][j],v,e));else cur[i]=mix(A[i],B[i],e);}apply();},free:null,frz:0,v:(az,el,d,ride)=>{window.free=null;touched=true;V.az=V.taz=az;V.el=V.tel=el;V.d=V.td=d;V.vaz=0;if(ride!=null)V.ride=V.tride=ride;}});
requestAnimationFrame(n=>{last=n;tick(n);});
