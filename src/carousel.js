import * as T from 'three';import H from './horse.json';
import {U,M,Bag,Bulbs,TAU,G,patch,tint,cyl,box,ball,ring,lathe,tube,polar,rr,rnd,sst} from './kit.js';
import * as P from './paint.js';
const hsh=n=>{const q=Math.sin(n*91.7+3.1)*4375.5;return q-Math.floor(q);};
const mix2=(a,b,t)=>a+(b-a)*t;
const dec=(s,A)=>new A(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
function hgeo(m){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(Float32Array.from(dec(m.p,Int16Array),v=>v/20000),3));if(m.n)g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(dec(m.n,Int16Array),v=>v/32000),3));if(m.c)g.setAttribute('aC',new T.BufferAttribute(dec(m.c,Uint8Array),3,true));g.setIndex(new T.BufferAttribute(dec(m.i,Uint16Array),1));return g;}
const std=o=>new T.MeshStandardMaterial({shadowSide:T.DoubleSide,...o});
export const HORSES=[
 // 毛色 鬃毛 鞍毯 皮帶 白襪 花斑
 ['#f4ece0','#e6c27c','#a92c3e','#1f6470',0,0],['#8a4a26','#2a1610','#1f6470','#c9973a',1,0],['#a9adb5','#f2efe8','#6c2745','#24406b',0,1],['#d9a45a','#fbf0d8','#24406b','#a92c3e',1,0],
 ['#2c2624','#17110f','#b8323f','#e0b04a',.9,0],['#f6f0e8','#b9b3ae','#2d7a6c','#a92c3e',0,0],['#b06a3a','#f3dcae','#e2c27a','#6c2745',1,.25],['#7d8894','#262a33','#c4566a','#e8d9b8',.3,1],
 ['#f4ece0','#c98f58','#24406b','#c9973a',0,0],['#6b3820','#241410','#d9a03c','#1f6470',1,0],['#dcb27a','#fff4dc','#a92c3e','#24406b',.6,0],['#c5c6ca','#5a5f6a','#2d7a6c','#a92c3e',0,1]];
export function makeCarousel(){
 const root=new T.Group(),spin=new T.Group();root.add(spin);
 const SL=[];for(let i=0;i<8;i++)SL.push([(i+.5)/8*TAU,3.72,1]);for(const k of[1,2,4,5])SL.push([k/6*TAU,2.36,.8]);
 const S=new Bag(),R=new Bag(),bS=new Bulbs(),bR=new Bulbs();
 // 固定的台階
 S.add('paint',lathe([[0,.0],[5.95,0],[5.95,.16],[5.9,.2],[5.45,.2],[5.45,.36],[5.4,.4],[4.9,.4],[4.9,.1]],96),'#d9c7a8');
 S.add('gold',ring(5.92,.03,96,5),G,[0,.19,0]);S.add('gold',ring(5.42,.03,96,5),G,[0,.39,0]);
 // 轉盤側面
 R.add('car',cyl(4.78,4.78,.32,72,true),'#8d2c3c',[0,.56,0]);
 R.add('gold',ring(4.82,.05,96,5),G,[0,.72,0]);R.add('gold',ring(4.80,.035,96,5),G,[0,.44,0]);
 for(let i=0;i<48;i++){const a=i/48*TAU,p=polar(4.79,a,.58);R.add('car',new T.CircleGeometry(.10,4),i%2?P.CREAM:'#e6b653',[p[0]*1.003,p[1],p[2]*1.003],[0,Math.PI/2-a,0]);bR.add(polar(4.84,(i+.5)/48*TAU,.58),'#ffc56e',.034,1,i/8,4);}
 // 地板與天花板
 const disc=(r0,r1,y0,y1,n,down)=>{const g=new T.RingGeometry(r0,r1,n,3);const p=g.attributes.position,uv=g.attributes.uv,nn=g.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getY(i),r=Math.hypot(x,z);uv.setXY(i,.5+x/r1/2,.5+z/r1/2);p.setXYZ(i,x,y0+(y1-y0)*(r-r0)/(r1-r0),z);nn.setXYZ(i,0,down?-1:1,0);}if(!down){const ix=g.index;for(let i=0;i<ix.count;i+=3){const a=ix.getX(i);ix.setX(i,ix.getX(i+1));ix.setX(i+1,a);}}return g;};
 const floor=new T.Mesh(disc(1.0,4.82,.70,.70,96,false),patch(std({map:P.floorTex(),roughness:.42}),{snow:0,extra:`{float oc=0.;${SL.map(([a,r,s])=>{const g=n=>n.toFixed(4);return `{vec2 q=vLP.xz-vec2(${g(Math.cos(a)*r)},${g(-Math.sin(a)*r)});q=vec2(dot(q,vec2(${g(-Math.sin(a))},${g(-Math.cos(a))}))/1.05,dot(q,vec2(${g(Math.cos(a))},${g(-Math.sin(a))}))/.38)/${g(s)};oc=max(oc,exp(-dot(q,q)*1.3));}`;}).join('')}diffuseColor.rgb*=1.-oc*(.16+.40*uLamp);}`}));floor.name='地板';floor.receiveShadow=true;spin.add(floor);
 const ceil=new T.Mesh(disc(.9,5.02,4.42,4.20,96,true),patch(std({map:P.ceilTex(),roughness:.7,side:T.DoubleSide}),{snow:0}));ceil.name='天花板';ceil.receiveShadow=true;spin.add(ceil);
 // 天花板的樑與燈
 for(let i=0;i<16;i++){const a=i/16*TAU;const b0=polar(1.3,a,4.32),b1=polar(4.9,a,4.14);R.add('gold',tube([b0,[(b0[0]+b1[0])/2,4.2,(b0[2]+b1[2])/2],b1],.035,5,5),G);
  for(let k=0;k<7;k++){const r=1.75+k*.47;bR.add(polar(r,a,4.335-(r-1.3)/3.6*.18-.10-.02*Math.sin(k/6*Math.PI)),'#ffc97a',.042,1,k/7+i*.0,4.5);}}
 for(const rI of[2.28,3.55])R.add('gold',ring(rI,.03,72,5),G,[0,4.36-(rI-.9)*.055-.05,0]);
 // 中柱: 12 面,鏡子與畫板相間
 const N=12,r0=1.18,ap=r0*Math.cos(Math.PI/N),wF=2*r0*Math.sin(Math.PI/N);
 R.add('car',lathe([[1.62,.70],[1.62,.80],[1.52,.86],[1.46,1.04],[1.32,1.14],[1.26,1.2],[1.0,1.2]],40),P.CREAM);
 R.add('gold',ring(1.6,.035,40,4),G,[0,.84,0]);R.add('gold',ring(1.29,.03,40,4),G,[0,1.18,0]);
 R.add('car',cyl(r0-.02,r0-.02,3.3,N,true),'#7c2f3b',[0,2.8,0],[0,Math.PI/N,0]);
 R.add('car',lathe([[1.16,3.52],[1.24,3.56],[1.26,3.66],[1.40,3.78],[1.62,3.95],[1.74,4.05],[1.74,4.16],[1.70,4.36]],48),'#23506a');
 R.add('gold',ring(1.27,.035,40,4),G,[0,3.60,0]);R.add('gold',ring(1.75,.04,40,4),G,[0,4.08,0]);
 const dT=P.drumTex(),pg=[],mg=[];
 const panel=(w,h,a,y,u)=>{const g=new T.PlaneGeometry(w,h);if(u!=null){const uv=g.attributes.uv;for(let i=0;i<4;i++)uv.setX(i,(uv.getX(i)+u)/4);}const p=polar(ap+.012,a,y);return g.rotateY(Math.PI/2-a).translate(...p);};
 const shape=new T.Shape();{const w=.20,h=.86;shape.moveTo(-w,-h);shape.lineTo(w,-h);shape.lineTo(w,h-.2);shape.absarc(0,h-.2,w,0,Math.PI);shape.lineTo(-w,-h);}
 for(let i=0;i<N;i++){const a=i/N*TAU,ry=Math.PI/2-a;
  if(i%2){const g=new T.ShapeGeometry(shape,10);const p=polar(ap+.02,a,2.36);mg.push(g.rotateY(ry).translate(...p));
   const pts=shape.getPoints(10),fr=[];for(const q of pts)fr.push([q.x,q.y,0]);const fm=new T.Matrix4().makeRotationY(ry).setPosition(...polar(ap+.025,a,2.36));
   const tg=new T.TubeGeometry(new T.CatmullRomCurve3(fr.map(p=>new T.Vector3(...p)),true,'catmullrom',.05),36,.024,4,true);R.add('gold',tg.applyMatrix4(fm),G);
   const v=new T.Vector3();for(let k=0;k<20;k++){const s=k/20,q=shape.getPointAt(s);v.set(q.x*1.24,q.y*1.04+.01,.04).applyMatrix4(fm);bR.add([v.x,v.y,v.z],'#ffd08a',.026,1,k/10,4);}
   // 壁燈
   const c=polar(ap+.16,a,3.38);R.add('gold',tube([polar(ap,a,3.32),polar(ap+.1,a,3.26),polar(ap+.16,a,3.34)],.018,6,5),G);R.add('glass',ball(.07,10,8),'#ffe2ac',c);bR.add(c,'#ffbf6a',.072,0,0,4.5);
  }else{pg.push(panel(wF*.93,2.16,a,2.36,(i/2)%4));bR.add(polar(ap+.06,a,3.40),'#ffb86a',.05,2,i/12,5);}
  const e=(i+.5)/N*TAU;R.add('gold',cyl(.034,.034,2.4,10),G,polar(r0+.012,e,2.38));
  for(let k=0;k<9;k++)bR.add(polar(r0+.075,e,1.36+k*.255),'#ffc873',.036,1,k/9+i/N*2,5);}
 const merge=l=>{const b=new Bag();const uv=[];for(const g of l)uv.push(...g.attributes.uv.array);for(const g of l)b.add('x',g);const g=b.geo('x');g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return g;};
 const pan=new T.Mesh(merge(pg),patch(std({map:dT,roughness:.4}),{snow:0}));pan.name='中柱畫板';spin.add(pan);
 const mir=new T.Mesh(merge(mg),patch(std({color:'#cfdbe2',metalness:1,roughness:.06}),{snow:0,lamp:.22}));mir.name='中柱鏡子';spin.add(mir);
 for(let k=0;k<36;k++)bR.add(polar(1.80,k/36*TAU,4.08),'#ffc873',.036,1,k/6,4);
 for(let k=0;k<24;k++)bR.add(polar(1.33,k/24*TAU,3.66),'#ffd596',.03,0,0,4);
 for(let k=0;k<24;k++)bR.add(polar(1.66,k/24*TAU,.84),'#ffc873',.028,1,k/6,4);
 // 頂棚外圍的畫板
 const bT=P.boardTex();const bp=[[5.16,4.02],[5.10,4.14],[5.10,4.62],[5.20,4.80]];const bg=lathe(bp,96);{const uv=bg.attributes.uv,p=bg.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*2,(p.getY(i)-4.02)/.78);}bT.wrapS=T.RepeatWrapping;
 const brd=new T.Mesh(bg,patch(std({map:bT,roughness:.42,side:T.DoubleSide}),{snow:0,extra:''}));brd.name='頂棚畫板';brd.receiveShadow=true;spin.add(brd);
 R.add('car',lathe([[4.98,4.21],[5.02,4.04],[5.16,4.02]],96),'#7c2f3b');R.add('car',lathe([[5.02,4.20],[5.04,4.78],[5.2,4.80]],96),P.CREAM);
 R.add('gold',ring(5.18,.045,96,5),G,[0,4.02,0]);R.add('gold',ring(5.22,.055,96,5),G,[0,4.80,0]);
 for(let k=0;k<16;k++){const at=(da,y,r)=>polar(r,Math.PI/2-((k+.5)/16*TAU+da),y);if(k%2==0){for(const[rx,ry,w,ns]of[[.565,.300,.020,4],[.61,.335,.009,3]]){const q=[];for(let i=0;i<48;i++){const t=i/48*TAU;q.push(new T.Vector3(...at(Math.cos(t)*rx/5.1,4.41+Math.sin(t)*ry,5.115)));}R.add('gold',new T.TubeGeometry(new T.CatmullRomCurve3(q,true),40,w,ns,true),G);}}
  const b=k/16*TAU,a=Math.PI/2-b;R.add('gold',lathe([[0,-.36],[.055,-.36],[.055,-.31],[.034,-.28],[.034,.24],[.055,.27],[.055,.34],[0,.34]],8),G,polar(5.12,a,4.41));for(const y of[-.17,0,.17])R.add('car',ball(.026,6,4),'#a92c3e',polar(5.155,a,4.41+y));}
 // 中柱冠頂的齒飾與渦卷托架
 for(let k=0;k<60;k++){const a=k/60*TAU;R.add('gold',box(.05,.05,.07),G,polar(1.345,a,3.73),[0,Math.PI/2-a,0]);}
 for(let k=0;k<12;k++){const a=(k+.5)/12*TAU,q=[];for(let i=0;i<=26;i++){const u=i/26,th=-1.2+u*7.2,r=.115*(1-u*.72);q.push(polar(1.365+Math.cos(th)*r,a,3.605+u*.02+Math.sin(th)*r));}R.add('gold',tube(q,.017,22,4),G);}
 let crest;
 // 垂邊與冠飾
 const scal=new T.Shape();scal.moveTo(-.165,0);scal.lineTo(.165,0);scal.bezierCurveTo(.165,-.16,.08,-.22,0,-.24);scal.bezierCurveTo(-.08,-.22,-.165,-.16,-.165,0);
 for(let i=0;i<96;i++){const a=(i+.5)/96*TAU,p=polar(5.15,a,3.99);R.add('car',new T.ShapeGeometry(scal,5).translate(0,0,.008),['#a92c3e',P.CREAM,'#1f6470',P.CREAM][i%4],p,[0,Math.PI/2-a,0]);{const q=scal.getPoints(10).slice(1),mt=new T.Matrix4().makeRotationY(Math.PI/2-a).setPosition(...p);R.add('gold',new T.TubeGeometry(new T.CatmullRomCurve3(q.map(v=>new T.Vector3(v.x,v.y,.008))),8,.0085,3).applyMatrix4(mt),G);}if(i%2==0)R.add('gold',ball(.026,6,4),G,polar(5.16,a,3.745));}
 for(let i=0;i<16;i++){const a=(i+.5)/16*TAU,ry=Math.PI/2-a,p=polar(5.24,a,4.84);const sh=crest=new T.Shape();sh.moveTo(-.36,0);sh.bezierCurveTo(-.36,.13,-.2,.06,-.19,.17);sh.bezierCurveTo(-.17,.34,.17,.34,.19,.17);sh.bezierCurveTo(.2,.06,.36,.13,.36,0);
  R.add('gold',new T.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:1,curveSegments:7}),G,p,[0,ry,0]);bR.add(polar(5.33,a,4.98),'#ffd08a',.055,2,i/16*3,5);R.add('car',ball(.06,8,5),'#a92c3e',polar(5.24,i/16*TAU,4.92));R.add('gold',cyl(.012,.05,.16,6),G,polar(5.24,i/16*TAU,5.02));}
 for(let k=0;k<112;k++){bR.add(polar(5.25,k/112*TAU,4.02),'#ffbe66',.038,1,k/8,4.5);bR.add(polar(5.29,k/112*TAU,4.80),'#ffbe66',.038,1,-k/8,4.5);}
 // 屋頂: 鐘形,16 瓣
 const prof=[[5.24,4.80],[4.86,4.98],[4.35,5.18],[3.7,5.45],[3.0,5.80],[2.3,6.22],[1.7,6.62],[1.25,6.90],[.98,7.06]];
 const curve=new T.CatmullRomCurve3(prof.map(([r,y])=>new T.Vector3(r,y,0)),false,'centripetal'),rib=t=>curve.getPointAt(t);
 const roofM=patch(std({vertexColors:true,roughness:.5,side:T.DoubleSide}),{snow:0});
 // 棚布表面: a 方位,t 由簷到頂
 const cloth=(a,t)=>{const q=rib(Math.max(0,Math.min(1,t))),u=((a/TAU*16)%1+1)%1,bow=Math.sin(Math.PI*u)*.10*Math.min(1,q.x/3);return new T.Vector3(Math.cos(a)*(q.x+bow*.25),q.y+bow,Math.sin(a)*(q.x+bow*.25));};
 {const g=new T.BufferGeometry(),p=[],c=[],ix=[],seg=8,rows=20;const cA=new T.Color('#a92c3e'),cB=new T.Color('#f7ecd6');for(let s=0;s<16;s++)for(let i=0;i<=rows;i++)for(let k=0;k<=seg;k++){const u=k/seg,v=cloth((s+Math.min(.99999,u))/16*TAU,i/rows);p.push(v.x,v.y,v.z);const q=s%2?cB:cA,d=1-.18*Math.pow(Math.abs(u*2-1),4);c.push(q.r*d,q.g*d,q.b*d);const b=(s*(rows+1)+i)*(seg+1)+k;if(i<rows&&k<seg)ix.push(b,b+seg+1,b+1,b+1,b+seg+1,b+seg+2);}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();const o=new T.Mesh(g,roofM);o.name='棚布';o.receiveShadow=true;spin.add(o);
  for(let s=0;s<16;s++){const a=s/16*TAU;{const q=[];for(let k=0;k<=24;k++){const v=rib(k/24);q.push(polar(v.x+.01,a,v.y+.015));}R.add('gold',tube(q,.026,20,5),G);}for(let k=1;k<8;k++){const[r,y]=prof[k];bR.add(polar(r+.03,a,y+.07),'#ffc26c',.036,1,-k/8+.0,4.5);}}}
 // 小塔
 R.add('car',cyl(.92,1.0,.12,24),P.CREAM,[0,7.08,0]);R.add('gold',ring(.97,.04,32,4),G,[0,7.14,0]);R.add('car',cyl(.62,.62,.62,16),'#23506a',[0,7.42,0]);
 for(let i=0;i<8;i++){const a=i/8*TAU;R.add('gold',cyl(.035,.045,.58,6),G,polar(.8,a,7.42));R.add('glass',new T.PlaneGeometry(.24,.38),'#ffdf9e',polar(.625,a+TAU/16,7.42),[0,Math.PI/2-a-TAU/16,0]);bR.add(polar(.92,a+TAU/16,7.78),'#ffc873',.04,1,i/8,5);bR.add(polar(.90,a+TAU/16,7.20),'#ffc873',.04,1,-i/8,5);}
 R.add('gold',ring(.88,.045,32,4),G,[0,7.74,0]);{const d=lathe([[.90,7.74],[.86,7.86],[.62,8.02],[.36,8.18],[.16,8.40],[.06,8.62],[.0,8.64]],48);const p=d.attributes.position;tint(d,'#fff');const c=d.attributes.color,A=new T.Color('#1f6470'),B=new T.Color('#f7ecd6');for(let i=0;i<p.count;i++){const k=Math.floor((Math.atan2(p.getZ(i),p.getX(i))/TAU+1.0001)*16)%2?A:B;c.setXYZ(i,k.r,k.g,k.b);}const o=new T.Mesh(d,roofM);o.name='塔頂';o.receiveShadow=true;spin.add(o);}
 R.add('gold',ball(.13,14,10),G,[0,8.68,0]);R.add('gold',cyl(.018,.03,1.0,8),G,[0,9.2,0]);R.add('gold',ball(.045,8,6),G,[0,9.72,0]);bR.add([0,8.68,.0],'#ffd08a',.02,0,0,30);
 const fg=new T.PlaneGeometry(.78,.36,14,3);fg.translate(.41,0,0);const flag=new T.Mesh(fg,patch(std({map:P.flagTex(),side:T.DoubleSide,roughness:.8}),{snow:0}));flag.position.y=9.46;flag.name='旗';flag.castShadow=true;root.add(flag);const fp=fg.attributes.position,fx=Float32Array.from(fp.array);
 // 天鵝座椅
 const swan=new Bag(),swanS=new Bag();{const s=new T.Shape();s.moveTo(-.78,.05);s.bezierCurveTo(-.95,.35,-1.02,.55,-.98,.78);s.bezierCurveTo(-.80,.62,-.62,.60,-.42,.58);s.bezierCurveTo(-.1,.55,.2,.42,.38,.46);s.bezierCurveTo(.52,.50,.40,.72,.38,.95);s.bezierCurveTo(.36,1.24,.58,1.36,.74,1.24);s.bezierCurveTo(.80,1.19,.90,1.16,.99,1.10);s.bezierCurveTo(.88,1.09,.78,1.08,.71,1.08);s.bezierCurveTo(.58,1.08,.60,.92,.70,.72);s.bezierCurveTo(.84,.42,.74,.12,.42,.03);s.bezierCurveTo(.1,-.06,-.5,-.04,-.78,.05);
  swanS.add('x',box(.6,.5,.54),'#000',[-.25,.30,0]);swanS.add('x',box(.08,.54,.54),'#000',[-.56,.68,0],[0,0,.18]);for(const z of[-.36,.30]){swanS.add('x',new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false,curveSegments:3}),'#000',[0,.1,z+.005]);swan.add('car',new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:true,bevelSize:.025,bevelThickness:.022,bevelSegments:1,curveSegments:8}),'#fbf6ec',[0,.1,z]);
   const o=z<0?z-.03:z+.09;for(let k=0;k<4;k++)swan.add('gold',tube([[.30-k*.03,.30+k*.075,o],[-.1-k*.05,.30+k*.08,o],[-.55-k*.05,.40+k*.09,o]],.016,14,4),G);swan.add('car',cyl(.0,.045,.14,6),'#e08a3a',[.97,1.21,z+.03],[0,0,-1.75]);swan.add('leaf',ball(.024,6,5),'#1b1210',[.76,1.30,o]);swan.add('gold',ring(.062,.014,16,4),G,[.62,1.315,z+.03]);swan.add('gold',ring(.10,.018,16,4),G,[.50,.80,z+.03]);}
  swan.add('car',box(.62,.10,.58),'#a92c3e',[-.2,.42,0]);swan.add('car',box(.10,.56,.58),'#a92c3e',[-.56,.68,0],[0,0,.18]);swan.add('car',box(1.2,.06,.6),'#7c2f3b',[-.1,.12,0]);swan.add('car',box(.4,.26,.56),'#8d2c3c',[-.25,.24,0]);}
 const place=(a,r)=>[Math.cos(a)*r,0,-Math.sin(a)*r];
 for(const a of[0,Math.PI]){const p=place(a,2.38);R.put(swan,[p[0],.70,p[2]],a+Math.PI/2,1.0);}
 // 木馬
 const slots=[];for(let i=0;i<8;i++)slots.push({a:(i+.5)/8*TAU,r:3.72,s:1,ph:i%2*Math.PI+i*.35,sp:1.55,am:.31});
 [1,2,4,5].forEach((k,i)=>slots.push({a:k/6*TAU,r:2.36,s:.80,ph:i*1.7+1,sp:1.55,am:.24}));
 const inst=(g,m,l,colF,name)=>{const o=new T.InstancedMesh(g,m,l.length);o.name=name;o.frustumCulled=false;o.receiveShadow=true;const c=new T.Color();l.forEach((s,i)=>{if(colF)o.setColorAt(i,c.set(HORSES[slots.indexOf(s)][colF-1]));});spin.add(o);sets.push([o,l]);return o;};
 const sets=[],coatM=patch(std({roughness:.30}),{horse:true,snow:0}),hairM=patch(std({roughness:.48}),{horse:true,snow:0}),clothM=patch(std({roughness:.62}),{snow:0}),goldH=patch(std({color:G,roughness:.26,metalness:.92}),{snow:0,lamp:.9});
 const mark=slots.flatMap((s,i)=>[HORSES[i][4],HORSES[i][5],0]);const markA=new T.InstancedBufferAttribute(new Float32Array(mark),3);
 const cg=hgeo(H.coat);cg.setAttribute('iMark',markA);inst(cg,coatM,slots,1,'馬身');
 const hg=hgeo(H.hair);hg.setAttribute('iMark',new T.InstancedBufferAttribute(new Float32Array(mark.length),3));inst(hg,hairM,slots,2,'鬃尾');
 inst(hgeo(H.cloth),clothM,slots,3,'鞍毯');inst(hgeo(H.trim),clothM,slots,4,'皮帶');inst(hgeo(H.gold),goldH,slots,0,'馬具金飾');
 {const b=new Bag();b.add('car',hgeo(H.leather),'#6e3a1e');b.add('car',hgeo(H.eye),'#120a06');b.add('car',hgeo(H.hoof),'#3b271a');inst(b.geo('car'),M.car,slots,0,'鞍蹄');}
 // 只負責投影的一份: 部件齊全,表面往內縮一點,免得在本尊身上留下雜點
 {const b=new Bag();for(const k of['coat','hair','cloth','trim','gold','leather','hoof']){const g=hgeo(H[k+'S']),p=g.attributes.position,n=g.attributes.normal,d=k=='gold'||k=='trim'?.002:.010;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)-n.getX(i)*d,p.getY(i)-n.getY(i)*d,p.getZ(i)-n.getZ(i)*d);b.add('x',g,'#000');}
  const sh=inst(b.geo('x'),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,shadowSide:T.DoubleSide}),slots,0,'馬影');sh.receiveShadow=false;sh.castShadow=true;sh.onBeforeShadow=()=>{sh.count=slots.length;};sh.onBeforeRender=()=>{sh.count=0;};}
 // 螺旋銅柱: 與馬固定在一起,同升同降。長度由行程算: 最低時上端仍高於天花板,最高時下端仍在檯面之下
 {const top=4.62,bot=.50;const n=6,m=56,p0=[];for(const s of slots){const c=2.10-(1-s.s)*.62;s.off=(top+bot)/2-c;s.len=top-bot+2*s.am;}
  const g=new T.CylinderGeometry(1,1,1,n,m,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),a=Math.atan2(p.getZ(i),p.getX(i)),r=.034+.0075*Math.cos(2*a-y*62);p.setXYZ(i,Math.cos(a)*r,y,Math.sin(a)*r);}g.computeVertexNormals();g.deleteAttribute('uv');
  const o=new T.InstancedMesh(g,goldH,slots.length);o.name='銅柱';o.frustumCulled=false;o.receiveShadow=true;spin.add(o);sets.pole=o;
  for(const s of slots){const q=place(s.a,s.r),cy=4.42-(s.r-.9)/(5.02-.9)*.22;R.add('gold',lathe([[.13,0],[.125,.018],[.075,.03],[.058,.07],[.046,.075]],12),G,[q[0],.70,q[2]]);R.add('gold',lathe([[.046,-.10],[.062,-.09],[.082,-.045],[.15,-.03],[.16,.03]],12),G,[q[0],cy-.004,q[2]]);}}

 // 投影替身: 輪廓齊全、分段少、比本體略往內縮;平時不畫。本體因此全都不必再畫一次陰影
 {const X=new Bag(),K='#000',B=T.DoubleSide;
  const p=[],ix=[],nA=16*4,nT=7;for(let j=0;j<=nT;j++)for(let i=0;i<nA;i++){const v=cloth(i/nA*TAU,j/nT);p.push(v.x*.997,v.y-.03,v.z*.997);if(j<nT){const b=j*nA+i,c=j*nA+(i+1)%nA;ix.push(b,b+nA,c,c,b+nA,c+nA);}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);X.add('x',g,K);
  X.add('x',lathe([[5.12,3.98],[5.20,4.02],[5.07,4.06],[5.07,4.76],[5.25,4.80],[5.15,4.85]],72),K);
  for(let i=0;i<96;i++){const a=(i+.5)/96*TAU;X.add('x',new T.ShapeGeometry(scal,2),K,polar(5.153,a,3.99),[0,Math.PI/2-a,0]);}
  for(let i=0;i<16;i++){const a=(i+.5)/16*TAU;X.add('x',new T.ShapeGeometry(crest,3),K,polar(5.255,a,4.84),[0,Math.PI/2-a,0]);X.add('x',cyl(.012,.055,.26,4,true),K,polar(5.24,i/16*TAU,4.97));}
  X.add('x',cyl(.90,.98,.10,20),K,[0,7.08,0]);X.add('x',cyl(.60,.60,.60,14,true),K,[0,7.42,0]);for(let i=0;i<8;i++)X.add('x',cyl(.035,.04,.58,4,true),K,polar(.8,i/8*TAU,7.42));
  X.add('x',lathe([[.60,7.72],[.91,7.73],[.84,7.85],[.60,8.0],[.34,8.17],[.14,8.38],[.04,8.6]],24),K);X.add('x',ball(.125,8,6),K,[0,8.68,0]);X.add('x',cyl(.016,.026,1.0,4,true),K,[0,9.2,0]);X.add('x',ball(.04,6,4),K,[0,9.72,0]);
  X.add('x',lathe([[5.88,0],[5.88,.17],[5.41,.18],[5.41,.36],[4.76,.37],[4.76,.66],[4.84,.72],[4.70,.69]],72),K);
  X.add('x',cyl(1.14,1.14,3.5,12,true),K,[0,2.45,0],[0,Math.PI/12,0]);X.add('x',lathe([[1.59,.70],[1.59,.80],[1.43,1.03],[1.2,1.18]],24),K);
  for(const s of slots){const q=place(s.a,s.r);X.add('x',cyl(.032,.032,3.9,5,true),K,[q[0],2.4,q[2]]);}
  for(const a of[0,Math.PI]){const q=place(a,2.38);X.put(swanS,[q[0],.70,q[2]],a+Math.PI/2,1);}
  const o=new T.InstancedMesh(X.geo('x'),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,shadowSide:B}),1);o.setMatrixAt(0,new T.Matrix4());o.name='木馬台替身';o.frustumCulled=false;o.castShadow=true;o.onBeforeShadow=()=>{o.count=1;};o.onBeforeRender=()=>{o.count=0;};o.userData.n=1;spin.add(o);}
 const g1=S.build('底座');root.add(g1);// 頂棚下面、中柱上的細金飾照不到陽光,不投影;其餘部件都投影
 const inner=new Bag();R.l.gold=R.l.gold.filter(g=>{g.computeBoundingBox();const b=g.boundingBox,f=v=>Math.max(Math.abs(b.min[v]),Math.abs(b.max[v]));if(Math.hypot(f('x'),f('z'))<2.75&&b.max.y<4.6){(inner.l.gold??=[]).push(g);return false;}return true;});
 spin.add(inner.build('中柱金飾'));const g2=R.build('木馬台');spin.add(g2);
 spin.add(bR.build('轉台燈泡'));
 // 積雪: 真的有厚度的一層,做在轉台自己的座標裡,跟著棚頂一起轉;邊緣往下沉進布面,不會有貼圖般的斑塊
 const snowG=new T.Group();spin.add(snowG);const snowM=std({color:'#edf3ff',roughness:.82});snowM.onBeforeCompile=s=>{s.uniforms.uSnow=U.uSnow;s.vertexShader='attribute vec3 aN;attribute float aH;uniform float uSnow;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed-=aN*(aH+.10)*(1.-smoothstep(.15,1.,uSnow));');};snowM.customProgramCacheKey=()=>'roofsnow';
 const wob=(a,f,p)=>Math.sin(a*f+p)*.5+Math.sin(a*f*2.3+p*1.7)*.3+Math.sin(a*f*4.1+p*3.1)*.2;
 const blanket=(surf,nA,nT,hf,name)=>{const p=[],n=[],h=[],ix=[],nn=[];const P0=[],N0=[];for(let j=0;j<=nT;j++)for(let i=0;i<nA;i++){const a=(i+.5)/nA*TAU,t=Math.pow(j/nT,1.25),v=surf(a,t),da=surf(a+.004,t).sub(surf(a-.004,t)),dt=surf(a,Math.min(1,t+.006)).sub(surf(a,Math.max(0,t-.006))),k=dt.cross(da).normalize();if(k.y<0)k.negate();const H=j==0?-.06:hf(a,t);h.push(H);n.push(k.x,k.y,k.z);p.push(v.x+k.x*H,v.y+k.y*H,v.z+k.z*H);}
  for(let j=0;j<nT;j++)for(let i=0;i<nA;i++){const b=j*nA+i,c=j*nA+(i+1)%nA;if(Math.max(h[b],h[c],h[b+nA],h[c+nA])<-.02)continue;ix.push(b,b+nA,c,c,b+nA,c+nA);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('aN',new T.Float32BufferAttribute(n,3));g.setAttribute('aH',new T.Float32BufferAttribute(h,1));g.setIndex(ix);g.computeVertexNormals();const o=new T.Mesh(g,snowM);o.name=name;o.receiveShadow=true;snowG.add(o);};
 blanket(cloth,16*10,24,(a,t)=>{const f=a/TAU*16,s=Math.floor(f)%16,u=f-Math.floor(f),L=5.4;
  // 上半部厚雪,下緣順著每一瓣垂成圓弧,露出底下的紅白條紋;簷口另有一道窄窄的積雪
  const lobe=.11*Math.pow(Math.sin(Math.PI*u),.8)*(.6+.8*hsh(s)),up=(t-(.30+.09*(hsh(s+40)-.5)-lobe+.022*wob(a,13,2)))*L,low=(.030+.012*wob(a,11,4)-t)*L;const m=Math.max(up,low);
  const R=mix2(5.2,1.0,t),dr=Math.min(u,1-u)*TAU/16*R,T0=.092*(.9+.22*wob(a,9,2)*Math.sin(t*9+a*2));return T0*(.30+.70*sst(.01,.17,dr))*Math.tanh(m/(m==low?.05:.10))*(m==low?.7:1);},'棚頂積雪');
 {const dp=new T.CatmullRomCurve3([[.90,7.74],[.86,7.86],[.62,8.02],[.36,8.18],[.16,8.40],[.06,8.58]].map(([r,y])=>new T.Vector3(r,y,0)));blanket((a,t)=>{const q=dp.getPointAt(Math.max(0,Math.min(1,t)));return new T.Vector3(Math.cos(a)*q.x,q.y,Math.sin(a)*q.x);},40,12,(a,t)=>.05*Math.tanh((t-.13-.05*wob(a,4,2))*1.4/.07)*(1-.75*sst(.55,.95,t)),'塔頂積雪');}
 const ice=new Bag();for(let i=0;i<84;i++){const a=(i+rr(-.3,.3))/84*TAU,h=rr(.10,.42)*(i%7==3?1.3:1);ice.add('x',cyl(.030,.002,h,5,true),null,polar(5.27,a,4.76-h/2));}
 const iceM=new T.Mesh(ice.geo('x'),new T.MeshStandardMaterial({color:'#dcecfb',roughness:.08,metalness:.1,envMapIntensity:1.8,transparent:true,opacity:.82}));iceM.name='冰柱';spin.add(iceM);
 const q2m=new T.Matrix4(),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ'),v=new T.Vector3(),sc=new T.Vector3();
 let ang=0;const api={ice:iceM,snowG,root,spin,slots,flag,speed:.36,update(dt,t){ang+=dt*api.speed;if(DEV&&window.ang!=null)ang=window.ang;spin.rotation.y=ang;
  for(const s of slots){const f=t*s.sp+s.ph;s.y=2.10-(1-s.s)*.62+s.am*Math.sin(f);s.tilt=.045*Math.cos(f);const p=place(s.a,s.r);q.setFromEuler(e.set(0,s.a+Math.PI/2,s.tilt));m.compose(v.set(p[0],s.y,p[2]),q,sc.setScalar(s.s));s.m=(s.m??new T.Matrix4()).copy(m);
   s.pm=(s.pm??new T.Matrix4()).makeTranslation(p[0],s.y+s.off,p[2]).multiply(q2m.makeScale(1,s.len,1));}
  for(const[o,l]of sets){l.forEach((s,i)=>o.setMatrixAt(i,s.m));o.instanceMatrix.needsUpdate=true;}slots.forEach((s,i)=>sets.pole.setMatrixAt(i,s.pm));sets.pole.instanceMatrix.needsUpdate=true;
  for(let i=0;i<fp.count;i++){const x=fx[i*3];fp.setZ(i,Math.sin(x*7-t*5)*.07*x/.8);fp.setY(i,fx[i*3+1]*(1-x*.35)-x*x*.08);}fp.needsUpdate=true;flag.rotation.y=.4+.15*Math.sin(t*.4);}};
 return api;}
