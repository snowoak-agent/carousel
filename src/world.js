import * as T from 'three';
import {U,M,Bag,Bulbs,TAU,G,patch,tint,norm,cyl,box,ball,ring,lathe,tube,polar,face,rr,rnd,sst,mix,tex,scatter} from './kit.js';
import * as P from './paint.js';
const std=o=>new T.MeshStandardMaterial({shadowSide:T.DoubleSide,...o});
const hash=(x,y,z)=>{const s=Math.sin(x*12.99+y*78.23+z*37.7)*43758.5;return s-Math.floor(s);};
function lump(r,det,amp,sq=1){const g=new T.IcosahedronGeometry(r,det);const p=g.attributes.position,v=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=v.clone().normalize(),k=1+amp*(Math.sin(n.x*5+r*9)*Math.sin(n.y*6+1)*Math.sin(n.z*5+2)+.5*Math.sin(n.x*11+n.z*9));p.setXYZ(i,n.x*r*k,n.y*r*k*sq,n.z*r*k);}
 // 平滑法線: 用位置方向近似
 const nn=g.attributes.normal;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();nn.setXYZ(i,v.x,v.y,v.z);}return g;}
function ao(g,c0,c1,y0,y1){norm(g);const p=g.attributes.position,a=new T.Color(c0),b=new T.Color(c1),c=new T.Color(),o=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){c.lerpColors(a,b,sst(y0,y1,p.getY(i))).multiplyScalar(.9+.2*hash(Math.round(p.getX(i)*9),Math.round(p.getY(i)*9),Math.round(p.getZ(i)*9)));o.set([c.r,c.g,c.b],i*3);}g.setAttribute('color',new T.BufferAttribute(o,3));return g;}
// 去掉永遠看不見的面: 三個角都埋在別的團塊裡,或在土裡
const carve=(g,hid)=>{norm(g);const p=g.attributes.position,I=g.index.array,o=[],h=new Uint8Array(p.count);for(let i=0;i<p.count;i++)h[i]=hid(p.getX(i),p.getY(i),p.getZ(i))?1:0;for(let i=0;i<I.length;i+=3)if(!(h[I[i]]&&h[I[i+1]]&&h[I[i+2]]))o.push(I[i],I[i+1],I[i+2]);
 const mp=new Map(),A={};for(const v of o)if(!mp.has(v))mp.set(v,mp.size);const q=new T.BufferGeometry();for(const k in g.attributes){const s=g.attributes[k].array,a=new Float32Array(mp.size*3);for(const[v,n]of mp)for(let j=0;j<3;j++)a[n*3+j]=s[v*3+j];q.setAttribute(k,new T.BufferAttribute(a,3));}q.setIndex(o.map(v=>mp.get(v)));return q;};
const inBall=(L,me,sq)=>(x,y,z)=>L.some((b,i)=>i!=me&&((x-b[0])**2+((y-b[1])/sq)**2+(z-b[2])**2)<(b[3]*.80)**2);
export const LR=15.6,PLAZA=13;
export const groundY=(x,z)=>{const r=Math.hypot(x,z);return r<20?0:sst(20,75,r)*(3.2+2.6*Math.sin(Math.atan2(z,x)*3+1)+1.6*Math.sin(Math.atan2(z,x)*7));};
const POND={a:2.35,r:24,rx:7,rz:4.6};
const pondXY=()=>{const p=polar(POND.r,POND.a);return p;};
const inPond=(x,z,m=1)=>{const p=pondXY(),dx=x-p[0],dz=z-p[2],c=Math.cos(POND.a),s=Math.sin(POND.a),u=dx*c+dz*s,w=-dx*s+dz*c;return (u/POND.rz)**2+(w/POND.rx)**2<m*m;};
export function makeWorld(scene){
 const W=new Bag(),B=new Bulbs(),upd=[],dayG=new T.Group(),nightG=new T.Group(),winG=new T.Group(),flora=new T.Group();
 for(const g of[dayG,nightG,winG,flora])scene.add(g);
 // 地面
 {const g=new T.RingGeometry(0.01,130,72,36);g.rotateX(-Math.PI/2);const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z)/130,R=130*Math.pow(r,1.7),a=Math.atan2(z,x);x=Math.cos(a)*R;z=Math.sin(a)*R;p.setXYZ(i,x,groundY(x,z)-.03,z);uv.setXY(i,x,z);}g.computeVertexNormals();{const I=g.index.array,o=[];for(let i=0;i<I.length;i+=3)if([0,1,2].some(j=>Math.hypot(p.getX(I[i+j]),p.getZ(I[i+j]))>12.9))o.push(I[i],I[i+1],I[i+2]);g.setIndex(o);}
  const m=patch(std({color:'#79a657',roughness:.95}),{extra:`{float n=n2(vWP.xz*.22)*.6+n2(vWP.xz*1.3)*.4;float f=n2(vWP.xz*9.)*n2(vWP.xz*21.+3.);diffuseColor.rgb*=mix(vec3(.72,.80,.62),vec3(1.16,1.12,.95),n)*(.86+.36*f);float a=atan(vWP.z,vWP.x),r=length(vWP.xz);
   float k=abs(fract(a/1.5707963+.5)-.5)*1.5707963*r+(n2(vWP.xz*1.4)-.5)*.5;float road=(1.-smoothstep(1.35,1.6,k))*smoothstep(12.,12.4,r)*(1.-smoothstep(40.,48.,r));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.50,.36)*(.85+.3*n2(vWP.xz*8.)),road);}`});
  const o=new T.Mesh(g,m);o.name='草地';o.receiveShadow=true;scene.add(o);
  const c=new T.CircleGeometry(PLAZA,72);c.rotateX(-Math.PI/2);const pm=patch(std({map:P.plazaTex(),roughness:.8}),{bias:.33});const q=new T.Mesh(c,pm);q.position.y=.0;q.name='廣場';q.receiveShadow=true;scene.add(q);
  W.add('paint',lathe([[12.95,-.02],[12.95,.12],[13.02,.16],[13.22,.16],[13.28,.12],[13.28,-.05]],96),'#cbbfa9');}
 // 遠山
 for(const[R,h,c,k]of[[92,9,'#6f9c78',1],[112,16,'#7fa49a',2],[126,25,'#9db6c0',3]]){const n=120,g=new T.CylinderGeometry(R,R*.80,1,n,3,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),t=p.getY(i)+.5,y=h*(.55+.25*Math.sin(a*3+k*2)+.2*Math.sin(a*7+k)+.10*Math.sin(a*17+k*3));const r=R*(.80+.2*t);p.setXYZ(i,Math.cos(a)*r,-1+t*y+Math.sin(t*Math.PI)*h*.15,Math.sin(a)*r);}g.computeVertexNormals();const nn=g.attributes.normal;for(let i=0;i<p.count;i++){nn.setXYZ(i,-nn.getX(i),Math.abs(nn.getY(i)),-nn.getZ(i));}
  const o=new T.Mesh(g,patch(std({color:c,roughness:1,side:T.BackSide}),{lamp:0,bias:-.35}));o.material.shadowSide=T.BackSide;o.name='遠山';for(let i=0;i<p.count;i++)nn.setXYZ(i,-nn.getX(i),-nn.getY(i),-nn.getZ(i));scene.add(o);}
 // 路燈: 石座、燈柱、橫臂、六角燈籠。窗條立在六個角上,上下都有框收住
 const lampB=new Bag(),D='#2c4a50';
 lampB.add('paint',lathe([[.37,0],[.37,.05],[.34,.08],[.34,.13],[.30,.18],[0,.18]],18),'#b8ab95');
 lampB.add('paint',lathe([[.27,.17],[.27,.22],[.22,.28],[.17,.34],[.17,.42],[.115,.54],[.078,.70],[.078,.75],[.10,.78],[.078,.81],[.070,.90],[.060,1.4],[.050,2.6],[.052,2.68],[.082,2.72],[.082,2.78],[.052,2.82],[.046,3.20],[.052,3.24],[.095,3.31],[.115,3.36],[.0,3.36]],13),D);
 for(const[y,r,w]of[[.78,.096,.015],[2.75,.080,.015],[3.335,.104,.014]])lampB.add('gold',ring(r,w,20,4),G,[0,y,0]);
 for(const s of[1,-1]){lampB.add('paint',tube([[s*.03,2.93,0],[s*.20,3.05,0],[s*.38,2.99,0],[s*.46,2.85,0],[s*.40,2.73,0],[s*.30,2.77,0],[s*.32,2.86,0]],.017,20,4),D);lampB.add('gold',ball(.028,6,4),G,[s*.32,2.86,0]);}
 const hx=(r,i)=>[Math.sin(i/6*TAU)*r,Math.cos(i/6*TAU)*r];
 lampB.add('glass',new T.CylinderGeometry(.192,.128,.42,6,1,true),'#ffe0a4',[0,3.62,0]);
 lampB.add('paint',cyl(.165,.150,.035,6),D,[0,3.3925,0]);lampB.add('paint',cyl(.228,.222,.03,6),D,[0,3.838,0]);
 for(let i=0;i<6;i++){const a=hx(.136,i),b=hx(.202,i);lampB.add('paint',tube([[a[0],3.40,a[1]],[b[0],3.84,b[1]]],.0125,1,5),D);const c=hx(.225,i);lampB.add('gold',new T.OctahedronGeometry(.02),G,[c[0],3.862,c[1]]);}
 lampB.add('paint',cyl(.075,.262,.15,6),D,[0,3.928,0]);lampB.add('paint',cyl(.07,.075,.06,20),D,[0,4.032,0]);lampB.add('paint',cyl(.05,.092,.035,20),D,[0,4.078,0]);lampB.add('gold',ball(.044,8,5),G,[0,4.128,0]);lampB.add('gold',cyl(.002,.016,.13,10),G,[0,4.226,0]);
 const wreath=new Bag();wreath.add('leaf',ring(.24,.060,20,5),'#2f6b45',[0,0,0],[Math.PI/2,0,0]);for(let i=0;i<9;i++)wreath.add('leaf',ball(.03,5,3),'#c4303c',[Math.cos(i/9*TAU)*.24,Math.sin(i/9*TAU)*.24,.06]);wreath.add('leaf',ball(.06,6,4),'#c4303c',[0,-.23,.09]);for(const s of[1,-1]){wreath.add('leaf',ball(.09,7,4),'#c4303c',[s*.1,-.2,.08],[0,0,s*.5],[1.2,.6,.4]);wreath.add('leaf',box(.06,.22,.02),'#c4303c',[s*.05,-.36,.08],[0,0,s*.25]);}
 const wrB=new Bag();
 const lampA=i=>(i+.5)/8*TAU;
 for(let i=0;i<8;i++){const a=lampA(i),p=polar(LR,a);W.put(lampB,p,face(a));const w=polar(LR-.112,a,2.40);wrB.put(wreath,w,face(a));B.add(polar(LR,a,3.62),'#ffb45e',.10,4,0,9);}
 // 長椅、花箱
 
 const F=new Bag();const planter=new Bag();planter.add('paint',lathe([[.34,0],[.36,.05],[.42,.4],[.47,.44],[.47,.5],[.36,.5]],14),'#c9775a');
 const bush=(g=>carve(g,(x,y,z)=>y<-.21))(ao(lump(.42,2,.10,.85),'#3f6b3a','#86b45a',-.3,.35));
 for(let i=0;i<8;i++)for(const s of[-1,1]){const a=lampA(i)+s*.11,p=polar(11.75,a);W.put(planter,p,0);W.add('leaf',bush.clone(),null,[p[0],.68,p[2]],[0,i+s,0]);for(let k=0;k<10;k++){const b=k*2.4,e=.35+.5*rnd();F.add('leaf',ball(.055,5,3),['#f06d86','#fff1ec','#f4c04e','#b05aa8'][(i+k)%4],[p[0]+Math.cos(b)*.42*Math.cos(e),.70+Math.sin(e)*.38,p[2]+Math.sin(b)*.42*Math.cos(e)]);}}
 // 花圃的矮籬
 const hedge=(()=>{const b=new Bag(),L=[[0,0,0,.68]];for(let i=0;i<4;i++){const a=i*1.75,e=.35+.2*i;L.push([Math.cos(a)*.60*Math.cos(e),.46*Math.sin(e),Math.sin(a)*.60*Math.cos(e),.31]);}const cut=(g,i)=>{const f=inBall(L,i,i?.70:.80);return carve(g,(x,y,z)=>y<-.33||f(x,y,z));};
  b.add('leaf',cut(ao(lump(.68,1,.10,.70),'#345c36','#6f9c50',-.4,.5),0));for(let i=0;i<4;i++){const g=new Bag().add('leaf',ao(lump(.31,1,.1,.8),'#46743f','#8bb45e',-.2,.25),null,L[i+1].slice(0,3),[i,i,0]);b.add('leaf',cut(g,i+1));}return b.geo('leaf');})();
 for(let q=0;q<4;q++)for(let i=0;i<13;i++){const a=(q+.5)/4*TAU*1+(i-6)*.088,p=polar(17.4,a);W.add('leaf',hedge.clone(),null,[p[0],.30,p[2]],[0,i*1.7,0]);}
 // 鬱金香
 {const t=new Bag();t.add('leaf',cyl(.012,.016,.42,3,true),'#4d8a45',[0,.21,0]);t.add('leaf',lathe([[0,.36],[.075,.40],[.095,.48],[.075,.60]],5),'#ffffff');for(const s of[1,-1])t.add('leaf',new T.PlaneGeometry(.07,.32,1,1),'#5b9a50',[s*.05,.16,0],[0,s*.8,-s*.3]);const g=t.geo('leaf'),n=340;
  const m=patch(std({vertexColors:true,roughness:.7,side:T.DoubleSide}),{snow:0});const L=[];const c=new T.Color(),d=new T.Object3D();const pal=['#e0475a','#f6a5b2','#f7c945','#fff3ea','#a864b8','#f08a4a'];for(let i=0;i<n;i++){const q=i%4,row=(i>>2)%6,a=(q+.5)/4*TAU+rr(-.55,.55),r=14.3+row*.42+rr(-.1,.1);const p=polar(r,a);const la=(Math.floor(a/TAU*8)+.5)/8*TAU;if(Math.hypot(p[0]-Math.cos(la)*LR,p[2]-Math.sin(la)*LR)<.62)continue;d.position.set(p[0],-.02,p[2]);d.rotation.set(rr(-.12,.12),rnd()*6,rr(-.12,.12));d.scale.setScalar(rr(.85,1.3));d.updateMatrix();L.push({m:d.matrix.clone(),c:new T.Color(pal[row])});}
  // 顏色只套在花瓣: 莖葉是綠的
  m.onBeforeCompile=(f=>s=>{f(s);s.vertexShader=s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n if(position.y<.355||abs(normal.y)<.001&&color.r<.9)vColor.rgb=color;');})(m.onBeforeCompile);m.customProgramCacheKey=()=>'tulip';flora.add(scatter(g,m,L,'鬱金香'));}
 // 草叢
 {const g=new T.BufferGeometry(),p=[],c=[],nn=[];for(const i of[0,1,3,4,6]){const a=i*2.4,x=Math.cos(a)*.07,z=Math.sin(a)*.07,h=.2+.12*((i*5)%7)/7,dx=Math.cos(a)*.10,dz=Math.sin(a)*.10,sx=-Math.sin(a)*.018,sz=Math.cos(a)*.018;p.push(x-sx,0,z-sz,x+sx,0,z+sz,x+dx,h,z+dz);nn.push(0,1,0,0,1,0,0,1,0);c.push(.15,.29,.08,.15,.29,.08,.36,.52,.17);}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  const n=2000,L=[],d=new T.Object3D();for(let i=0;i<n;i++){let x,z,r,a;do{a=rnd()*TAU;r=13.5+Math.pow(rnd(),1.3)*22;x=Math.cos(a)*r;z=Math.sin(a)*r;}while(Math.abs(((a/(TAU/4)+.5)%1)-.5)*TAU/4*r<1.8);d.position.set(x,groundY(x,z)-.03,z);d.rotation.y=rnd()*6;d.scale.setScalar(rr(.6,1.15));d.updateMatrix();L.push({m:d.matrix.clone()});}flora.add(scatter(g,patch(std({vertexColors:true,roughness:.9,side:T.DoubleSide}),{snow:0}),L,'草叢'));}
 // 樹: 圓冠、花樹、針葉
 const blobs=[],trees=[];
 const mkTree=(leafs,tr)=>{const b=new Bag();b.add('leaf',tr);for(const l of leafs)b.add('leaf',l);return b.geo('leaf');};
 const trunk=()=>ao(tube([[0,-.4,0],[.05,1.0,.02],[-.04,2.3,0]],.17,3,5),'#4c3424','#7a5538',0,2);
 const crown=(a,b,k)=>[[0,3.5,0,1.55,2],[1.0,2.85,.3,1.0,1],[-.95,3.0,-.2,1.05,1],[.1,2.8,-.95,.95,1],[-.1,2.75,.95,.95,1],[.35,4.55,.2,.95,1]].map(([x,y,z,r,d],i,L)=>carve(ao(lump(r*k,d,.13,.86).translate(x,y,z),a,b,1.9,4.9),inBall(L.map(q=>[q[0],q[1],q[2],q[3]*k]),i,.86)));
 const round=mkTree(crown('#3d6a35','#9cc263',1),trunk()),bloss=mkTree(crown('#c9718c','#ffdfe2',1),trunk());
 const cone=()=>{const l=[];for(let k=0;k<5;k++){const n=14,g=new T.ConeGeometry(1.65-k*.29,1.5,n,1,true),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)<0){const s=i%2?.86:1.06;p.setXYZ(i,p.getX(i)*s,p.getY(i)-(i%2?-.12:.10),p.getZ(i)*s);}g.computeVertexNormals();l.push(ao(g.translate(0,1.35+k*.80,0).rotateY(k*.5),'#21493a','#4f8a5c',.6,5.4));}return l;};
 const coni=mkTree(cone(),ao(cyl(.14,.2,1,6).translate(0,.3,0),'#4c3424','#6a4a30',0,1));
 const spots={r:[],b:[],c:[]};
 const FER=-1.37,VIL=.35,FAIR=-2.45; // 摩天輪、村莊、市集的方位
 const da=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
 let guard=0;const all=[];while(all.length<64&&guard++<4000){const a=rnd()*TAU,r=33+Math.pow(rnd(),1.15)*46,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(((a/(TAU/4)+.5)%1+1)%1-.5)*TAU/4*r<4.6&&r<52)continue;const sz=rr(1.0,1.5);if(all.some(q=>Math.hypot(q[0]-x,q[1]-z)<2.45*(sz+q[2])))continue;const k=rnd()<.34?'c':rnd()<.42?'b':'r';all.push([x,z,sz]);spots[k].push([x,z,sz]);}
 const d=new T.Object3D();const c=new T.Color();const lit=[];
 for(const[k,g]of[['r',round],['b',bloss],['c',coni]]){const l=spots[k],L=[];l.forEach(([x,z,sz],i)=>{const s=sz*(k=='c'?1.12:1);d.position.set(x,groundY(x,z)-.05,z);d.rotation.set(0,rnd()*6,0);d.scale.set(s*rr(.92,1),s,s*rr(.92,1));d.updateMatrix();L.push({m:d.matrix.clone(),c:new T.Color().setHSL(rr(.0,.16),k=='b'?.05:.25,rr(.82,1))});blobs.push([x,z,2.3*s]);if(k=='c'&&i%2==0)lit.push([x,z,s]);});scene.add(scatter(g,patch(std({vertexColors:true,roughness:.9}),{bias:k=='c'?-.12:k=='b'?-.36:-.16}),L,{r:'圓冠樹',b:'花樹',c:'針葉樹'}[k]));}
 // 樹影
 {const o=new T.InstancedMesh(new T.CircleGeometry(1,12).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float a=1.-length(u);gl_FragColor=vec4(.05,.07,.12,smoothstep(0.,.8,a)*.42);}'}),blobs.length);o.name='樹影';o.frustumCulled=false;o.renderOrder=1;blobs.forEach(([x,z,r],i)=>{d.position.set(x+.3,groundY(x,z)+.10,z+.2);d.rotation.set(0,0,0);d.scale.set(r,1,r);d.updateMatrix();o.setMatrixAt(i,d.matrix);});scene.add(o);}
 // 冬天: 雪人、雪橇、聖誕樹、禮物、雪堆、冰柱
 {const b=new Bag(),a=lampA(1)-.02,sn='#f4f8ff';const s=new Bag();s.add('leaf',lump(.50,3,.02,.92),sn,[0,.42,0]);s.add('leaf',lump(.36,3,.02,.95),sn,[0,1.06,0]);s.add('leaf',lump(.25,3,.015),sn,[0,1.55,0]);s.add('leaf',cyl(0,.035,.24,7),'#f08a3a',[0,1.54,.34],[Math.PI/2,0,0]);for(const x of[-.09,.09])s.add('leaf',ball(.028,7,5),'#1b1614',[x,1.63,.225]);for(let k=0;k<5;k++)s.add('leaf',ball(.017,5,4),'#1b1614',[-.09+k*.045,1.455-.02*Math.sin(k/4*Math.PI),.225]);for(let k=0;k<3;k++)s.add('leaf',ball(.03,6,5),'#1b1614',[0,.88+k*.15,.345-.02*Math.abs(k-1)]);
  s.add('leaf',ring(.235,.065,28,8),'#c4303c',[0,1.35,0]);s.add('leaf',box(.12,.42,.05),'#c4303c',[.14,1.14,.32],[.1,0,.12]);for(let k=0;k<3;k++)s.add('leaf',box(.125,.03,.055),'#f7ecd6',[.142+k*.012,1.06+k*.1,.325],[.1,0,.12]);s.add('leaf',cyl(.34,.34,.03,18),'#26303c',[0,1.75,0],[-.08,0,.06]);s.add('leaf',cyl(.21,.22,.30,16),'#26303c',[.01,1.91,-.01],[-.08,0,.06]);s.add('leaf',cyl(.225,.228,.06,16,true),'#c4303c',[0,1.80,0],[-.08,0,.06]);
  for(const z of[-1,1]){s.add('leaf',tube([[z*.30,1.12,0],[z*.62,1.34,.05],[z*.86,1.46,.08]],.018,5,4),'#5a3c26');s.add('leaf',tube([[z*.66,1.36,.05],[z*.76,1.52,.02]],.012,2,4),'#5a3c26');}{const m=new Bag();m.put(s,polar(11.5,-.62),face(-.62)+.35,1.0);winG.add(m.build('雪人',true));}
  for(let i=0;i<36;i++){const qd=i%4,an=(qd+.5)/4*TAU+rr(-.56,.56),r=rr(14.2,16.6),s=rr(.4,1.0);b.add('leaf',carve(tint(lump(s,1,.08,.42),sn),(x,y,z)=>y<-.055),null,[Math.cos(an)*r,.02,Math.sin(an)*r],[0,i,0]);if(i%3==0)for(let k=0;k<5;k++)b.add('leaf',ball(.055,5,4),'#c4303c',[Math.cos(an)*r+Math.cos(k*2.4)*s*.4,s*.40+.02*k,Math.sin(an)*r+Math.sin(k*2.4)*s*.4]);}
  for(let i=0;i<10;i++){const an=rnd()*TAU,r=rr(12.2,12.8);b.add('leaf',lump(rr(.3,.6),1,.1,.4),sn,[Math.cos(an)*r,.05,Math.sin(an)*r]);}
  const mo=b.build('冬天擺設',[],true,4);winG.mounds=mo;winG.add(mo);}
 winG.add(wrB.build('花圈',[],true,2));flora.add(F.build('盆花',[],true,4));
 scene.add(W.build('場景',[],true,8));
 {const X=new Bag(),L=new Bag(),K='#000';L.add('x',lathe([[.36,0],[.33,.13],[.26,.19],[.16,.35],[.075,.72],[.07,.9],[.05,2.6],[.075,2.75],[.045,3.2],[.11,3.36],[.15,3.39]],8),K);for(const s of[1,-1])L.add('x',tube([[s*.03,2.93,0],[s*.20,3.05,0],[s*.38,2.99,0],[s*.46,2.85,0],[s*.40,2.73,0],[s*.30,2.77,0],[s*.32,2.86,0]],.016,14,3),K);
  L.add('x',cyl(.195,.13,.44,6,true),K,[0,3.62,0]);L.add('x',cyl(.072,.255,.15,6),K,[0,3.925,0]);L.add('x',cyl(.05,.085,.09,6),K,[0,4.045,0]);L.add('x',cyl(.002,.035,.19,4),K,[0,4.19,0]);
  for(let i=0;i<8;i++){const a=lampA(i);X.put(L,polar(LR,a),face(a));for(const s of[-1,1])X.add('x',cyl(.455,.335,.49,12),K,polar(11.75,a+s*.11,.245));}
  const o=new T.InstancedMesh(X.geo('x'),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,shadowSide:T.DoubleSide}),1);o.setMatrixAt(0,new T.Matrix4());o.name='場景替身';o.frustumCulled=false;o.castShadow=true;o.onBeforeShadow=()=>{o.count=1;};o.onBeforeRender=()=>{o.count=0;};o.userData.n=1;scene.add(o);}
 scene.add(B.build('場景燈'));
 // 螢火蟲、飄落物、星星
 const pts=(n,at,vs,fs,uni,name,add=true)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:n},(_, i)=>at(i)).flat(),3));g.setAttribute('aR',new T.Float32BufferAttribute(Array.from({length:n*2},rnd),2));const o=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,uniforms:{...U,...uni},vertexShader:'attribute vec2 aR;uniform float uTime,uPx;varying float vA;varying vec2 vR;'+vs,fragmentShader:'varying float vA;varying vec2 vR;uniform float uTime;'+fs}));o.name=name;o.frustumCulled=false;o.renderOrder=6;return o;};
 nightG.add(pts(230,i=>{const near=i<70,a=rnd()*TAU,r=near?rr(6.4,12.5):rr(13,27);return polar(r,a,near?rr(.35,2.0):rr(.25,3.0));},`uniform float uNightK;void main(){vec3 p=position;float t=uTime*(.35+aR.x*.3),h=aR.y*40.;p.x+=sin(t+h)*.9+sin(t*2.3+h*2.)*.25;p.z+=cos(t*.8+h*1.7)*.9;p.y+=sin(t*1.4+h*3.)*.35;p.y=max(p.y,.15);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;float b=smoothstep(-.35,.8,sin(uTime*(1.1+aR.x)+h));vA=b*uNightK;vR=aR;gl_PointSize=min(.19*uPx*2./-mv.z,uPx*.030)*(.75+.5*aR.x);}`,`void main(){float r=length(gl_PointCoord*2.-1.);if(r>1.)discard;float g=pow(1.-r,2.6);gl_FragColor=vec4((vec3(.62,1.,.22)*g*1.1+vec3(1.,1.,.7)*smoothstep(.22,.08,r))*vA,1.);\n#include <colorspace_fragment>\n}`,{uNightK:U.uNightV},'螢火蟲'));
 const fall=(n,name,c,size,sp,sw,uni,shape)=>pts(n,()=>[rr(-22,22),rr(0,20),rr(-22,22)],`uniform float uK;uniform vec3 uCam;void main(){vec3 p=position;float t=uTime;p.y-=t*(${sp.toFixed(2)}*(.7+.6*aR.x));p.x+=sin(t*.6+aR.y*30.)*${sw.toFixed(2)}+t*.15;p.z+=cos(t*.5+aR.x*30.)*${sw.toFixed(2)};p.x=mod(p.x+22.,44.)-22.;p.z=mod(p.z+22.,44.)-22.;p.y=mod(p.y,20.);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;vR=aR;vA=uK*smoothstep(0.,1.2,p.y)*smoothstep(20.,17.,p.y)*smoothstep(.8,2.5,-mv.z);if(length(p.xz)<5.5&&p.y<9.)vA=0.;gl_PointSize=clamp(${size.toFixed(3)}*(.6+.8*aR.y)*uPx*2./-mv.z,1.6,15.);}`,`void main(){vec2 p=gl_PointCoord*2.-1.;${shape}gl_FragColor=vec4(${c},a*vA);\n#include <colorspace_fragment>\n}`,uni,name,false);
 winG.add(fall(1700,'飄雪','vec3(1.,1.,1.)',.045,1.05,.5,{uK:U.uSnow},'float a=smoothstep(1.,.25,length(p))*.95;'));
 dayG.add(fall(170,'花瓣','mix(vec3(1.,.72,.78),vec3(1.,.90,.90),vR.x)',.065,.55,1.1,{uK:U.uDay},'float q=uTime*(1.+vR.y*2.)+vR.x*20.;p=mat2(cos(q),-sin(q),sin(q),cos(q))*p;p.y*=1.6+.8*sin(q*1.7);float a=smoothstep(1.,.8,length(p));'));
 return{dayG,nightG,winG,flora,update(t){for(const f of upd)f(t);}};}
