// 產生木馬的幾何: 距離場雕形 -> 曲面 -> 減面 -> 量化。從這個目錄執行;要幾分鐘
import { mkdirSync } from "node:fs"; mkdirSync("node_modules/.cache", { recursive: true });
import { MeshoptSimplifier } from 'meshoptimizer';
import { writeFileSync } from 'node:fs';
await MeshoptSimplifier.ready;
const V=(x,y,z=0)=>[x,y,z], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], len=a=>Math.hypot(...a), norm=a=>mul(a,1/(len(a)||1));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;};
const smax=(a,b,k)=>-smin(-a,-b,k);
const ell=(c,r)=>p=>{const q=sub(p,c),a=Math.hypot(q[0]/r[0],q[1]/r[1],q[2]/r[2]),b=Math.hypot(q[0]/r[0]**2,q[1]/r[1]**2,q[2]/r[2]**2);return b<1e-9?-Math.min(...r):a*(a-1)/b;};
const sph=(c,r)=>p=>len(sub(p,c))-r;
const rc=(a,b,r1,r2)=>{const ba=sub(b,a),l2=dot(ba,ba),rr=r1-r2,a2=l2-rr*rr,il=1/l2;return p=>{const pa=sub(p,a),y=dot(pa,ba),z=y-l2,t=sub(mul(pa,l2),mul(ba,y)),x2=dot(t,t),y2=y*y*l2,z2=z*z*l2,k=Math.sign(rr)*rr*rr*x2;
 if(Math.sign(z)*a2*z2>k)return Math.sqrt(x2+z2)*il-r2;if(Math.sign(y)*a2*y2<k)return Math.sqrt(x2+y2)*il-r1;return (Math.sqrt(x2*a2*il)+y*rr)*il-r1;};};
const zs=(f,s)=>p=>f([p[0],p[1],p[2]*s])/Math.max(1,s*.9);
const blend=(list)=>p=>{let d=1e9;for(const[f,k]of list)d=smin(d,f(p),k);return d;};
const both=(mk,k)=>[[mk(1),k],[mk(-1),k]];

const trunk=blend([
 [ell(V(0,-.01),V(.50,.245,.215)),.1],[ell(V(.35,.03),V(.25,.255,.195)),.12],[ell(V(-.40,.06),V(.265,.26,.215)),.12],
 [ell(V(-.05,.0),V(.3,.235,.225)),.1],
 ...both(s=>ell(V(-.42,-.06,.1*s),V(.185,.235,.115)),.07),...both(s=>ell(V(.37,-.06,.1*s),V(.145,.2,.095)),.07),
]);
const neck=zs(blend([[rc(V(.40,.10),V(.57,.40),.215,.145),.1],[rc(V(.57,.40),V(.665,.63),.145,.112),.08],[rc(V(.665,.63),V(.755,.755),.112,.088),.06]]),1.3);
const headCore=zs(blend([[sph(V(.835,.665),.112),.05],[rc(V(.80,.745),V(1.045,.535),.088,.056),.05],[rc(V(.87,.64),V(1.05,.475),.07,.05),.05],[sph(V(1.075,.492),.063),.04],[sph(V(1.03,.447),.036),.03]]),1.32);
const head=p=>{let d=headCore(p);
 for(const s of[1,-1]){d=smin(d,ell(V(.892,.722,.062*s),V(.045,.022,.022))(p),.03);d=smin(d,ell(V(.85,.65,.068*s),V(.055,.06,.022))(p),.04);
  d=smin(d,sph(V(1.098,.512,.034*s),.022)(p),.02);d=smax(d,-ell(V(1.118,.515,.044*s),V(.016,.011,.014))(p),.012);
  d=smax(d,-rc(V(1.115,.462,.03*s),V(1.0,.50,.056*s),.006,.005)(p),.01);
  d=smax(d,-ell(V(.898,.694,.083*s),V(.026,.019,.014))(p),.015);
  let e=rc(V(.748,.815,.045*s),V(.752,.90,.058*s),.03,.024)(p);e=smin(e,rc(V(.752,.90,.058*s),V(.775,.965,.055*s),.024,.004)(p),.02);
  e=smax(e,-rc(V(.785,.86,.066*s),V(.79,.94,.066*s),.016,.005)(p),.012);d=smin(d,e,.025);}
 return d;};
const legsDef=[ // [點, 半徑]; 外側 z+
 {z:.115,p:[[.40,-.12,.10],[.66,-.20,.058],[.70,-.215,.05],[.565,-.455,.031],[.545,-.485,.039],[.50,-.545,.030]],hoof:[[.50,-.545],[.455,-.60]]},
 {z:-.115,p:[[.40,-.14,.10],[.585,-.335,.058],[.605,-.365,.05],[.43,-.565,.031],[.405,-.585,.039],[.345,-.615,.030]],hoof:[[.345,-.615],[.275,-.635]]},
 {z:.12,p:[[-.44,-.10,.15],[-.42,-.29,.098],[-.685,-.455,.054],[-.715,-.475,.05],[-.835,-.70,.033],[-.85,-.725,.041],[-.905,-.775,.031]],hoof:[[-.905,-.775],[-.965,-.81]]},
 {z:-.12,p:[[-.42,-.10,.15],[-.35,-.31,.098],[-.575,-.52,.054],[-.605,-.545,.05],[-.665,-.79,.033],[-.67,-.82,.041],[-.715,-.875,.031]],hoof:[[-.715,-.875],[-.765,-.925]]}];
const legs=legsDef.map(L=>blend(L.p.slice(1).map((q,i)=>{const a=L.p[i],za=L.z*(i==0?.85:1);return[rc(V(a[0],a[1],za),V(q[0],q[1],L.z),a[2],q[2]),.035];})));
const body=p=>{let d=smin(trunk(p),neck(p),.13);d=smin(d,head(p),.05);for(const l of legs)d=smin(d,l(p),.06);return d;};

// 毛束
const one=(pts,r,k)=>{const f=blend(pts.slice(1).map((q,i)=>[rc(pts[i],q,r[i],r[i+1]),k]));const lo=[0,1,2].map(j=>Math.min(...pts.map((p,i)=>p[j]-r[i]))),hi=[0,1,2].map(j=>Math.max(...pts.map((p,i)=>p[j]+r[i])));f.far=p=>Math.hypot(Math.max(lo[0]-p[0],p[0]-hi[0],0),Math.max(lo[1]-p[1],p[1]-hi[1],0),Math.max(lo[2]-p[2],p[2]-hi[2],0));return f;};
// 每一束再分成四股,繞著中線微微扭轉
const cat0=(P,n)=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n;o.push(b.map((_,j)=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)));}}o.push(P.at(-1));return o;};
let nth=0;const chain=(pts,r,k=.02)=>{const id=nth++,q=cat0(pts.map((p,i)=>[...p,r[i]]),2),n=q.length;return Array.from({length:4},(_,s)=>{const P=[],R=[];for(let i=0;i<n;i++){const u=i/(n-1),t=norm(sub(q[Math.min(n-1,i+1)].slice(0,3),q[Math.max(0,i-1)].slice(0,3))),a=norm(cross(t,V(.3,.2,1))),b=cross(t,a),th=s/4*2*Math.PI+u*2.0+id*.9,R0=q[i][3];P.push(add(q[i].slice(0,3),add(mul(a,Math.cos(th)*R0*.56),mul(b,Math.sin(th)*R0*.56))));R.push(Math.max(.0035,R0*(.60-.12*u)));}return one(P,R,.012);});};
const crest=[V(.80,.845),V(.735,.855),V(.655,.79),V(.60,.70),V(.54,.60),V(.475,.50),V(.40,.40),V(.32,.31)];
const at=(pts,t)=>{const f=t*(pts.length-1),i=Math.min(pts.length-2,Math.floor(f)),u=f-i;return add(mul(pts[i],1-u),mul(pts[i+1],u));};
const locks=[];
for(let i=0;i<14;i++){const t=.08+i/13*.92,b=at(crest,t),L=.24+.10*Math.sin(t*2.6)+(i%2)*.035,w=(i%3-1)*.02;
 locks.push(chain([add(b,V(.015,-.03,-.02)),add(b,V(-.03,.012,.05)),add(b,V(-.075,-L*.38,.115+w)),add(b,V(-.10-.02*(i%2),-L*.75,.135+w*1.5)),add(b,V(-.175,-L*1.02,.125+w*2)),add(b,V(-.235,-L*1.0,.12))],[.034,.038,.036,.028,.017,.004]));}
for(let i=0;i<3;i++)locks.push(chain([V(.77,.84,(i-1)*.02),V(.84,.835,(i-1)*.028),V(.885,.785,(i-1)*.034),V(.925,.745+(i%2)*.015,(i-1)*.04)],[.03,.03,.02,.004]));
const tl=[];
for(let i=0;i<9;i++){const a=i/9*Math.PI*2,c=Math.cos(a),s=Math.sin(a),m=i%2,sp=i==0?0:1;
 tl.push(chain([V(-.63,.17),V(-.73,.235+.02*c*sp,.02*s*sp),V(-.86,.17+.045*c*sp,.045*s*sp),V(-.95,-.02+.05*c*sp,.062*s*sp),V(-.985-.05*c*sp,-.23,.07*s*sp),V(-1.06-.07*c*sp,-.42-.05*m,.06*s*sp),V(-1.17-.06*c*sp,-.52-.06*m,.045*s*sp)],[.045,.036,.036,.034,.030,.02,.003]));}
const LM=locks.flat(),LT=tl.flat();const hair=p=>{let d=1e9,e=1e9;for(const l of LM)if(l.far(p)<d+.003)d=smin(d,l(p),.003);for(const l of LT)if(l.far(p)<e+.003)e=smin(e,l(p),.003);return Math.min(d,e);};

function grad(f,p,h=.004){return norm([f([p[0]+h,p[1],p[2]])-f([p[0]-h,p[1],p[2]]),f([p[0],p[1]+h,p[2]])-f([p[0],p[1]-h,p[2]]),f([p[0],p[1],p[2]+h])-f([p[0],p[1],p[2]-h])]);}
function nets(f,lo,hi,c){const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/c)+1),id=(i,j,k)=>i+n[0]*(j+n[1]*k),F=new Float32Array(n[0]*n[1]*n[2]);
 for(let k=0;k<n[2];k++)for(let j=0;j<n[1];j++)for(let i=0;i<n[0];i++)F[id(i,j,k)]=f([lo[0]+i*c,lo[1]+j*c,lo[2]+k*c]);
 const vi=new Int32Array(F.length).fill(-1),pos=[],idx=[];
 for(let k=0;k<n[2]-1;k++)for(let j=0;j<n[1]-1;j++)for(let i=0;i<n[0]-1;i++){let s=[0,0,0],m=0;const g=(a,b,c)=>F[id(i+a,j+b,k+c)];
  for(let a=0;a<2;a++)for(let b=0;b<2;b++){const E=[[g(0,a,b),g(1,a,b),t=>[t,a,b]],[g(a,0,b),g(a,1,b),t=>[a,t,b]],[g(a,b,0),g(a,b,1),t=>[a,b,t]]];for(const[u,v,q]of E)if((u<0)!==(v<0)){s=add(s,q(u/(u-v)));m++;}}
  if(!m)continue;let p=[lo[0]+(i+s[0]/m)*c,lo[1]+(j+s[1]/m)*c,lo[2]+(k+s[2]/m)*c];
  for(let q=0;q<2;q++){const d=f(p);p=sub(p,mul(grad(f,p),Math.max(-c*.4,Math.min(c*.4,d))));}
  vi[id(i,j,k)]=pos.length/3;pos.push(...p);}
 const quad=(a,b,c,d,fl)=>{if(Math.min(a,b,c,d)<0)return;fl?idx.push(a,c,b,a,d,c):idx.push(a,b,c,a,c,d);};
 for(let k=1;k<n[2]-1;k++)for(let j=1;j<n[1]-1;j++)for(let i=1;i<n[0]-1;i++){const o=F[id(i,j,k)]<0;
  if(o!==(F[id(i+1,j,k)]<0))quad(vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)],!o);
  if(o!==(F[id(i,j+1,k)]<0))quad(vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)],!o);
  if(o!==(F[id(i,j,k+1)]<0))quad(vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)],!o);}
 return{pos:new Float32Array(pos),idx:new Uint32Array(idx)};}
function simp(m,tris){const[ix]=MeshoptSimplifier.simplify(m.idx,m.pos,3,tris*3,.05,[]);const[r,u]=MeshoptSimplifier.compactMesh(ix);const pos=new Float32Array(u*3);for(let i=0;i<r.length;i++)if(r[i]!==0xffffffff)pos.set(m.pos.subarray(i*3,i*3+3),r[i]*3);return{pos,idx:ix};}
const all=p=>Math.min(body(p),hair(p));
function finish(m,f,colf){const n=m.pos.length/3,nor=[],col=[];for(let i=0;i<n;i++){const p=[...m.pos.subarray(i*3,i*3+3)],g=grad(f,p,.005);nor.push(...g);let ao=0;for(let k=1;k<=5;k++){const h=k*.035;ao+=(h-Math.max(-.02,all(add(p,mul(g,h)))))/k;}ao=Math.max(.35,1-ao*2.6);col.push(...colf(p,ao,g));}return{pos:[...m.pos],nor,col,idx:[...m.idx]};}
const sst=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
const vn=(p,s)=>{const h=(x,y,z)=>{const q=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return q-Math.floor(q);};const q=p.map(v=>v*s),i=q.map(Math.floor),f=q.map((v,k)=>{const t=v-i[k];return t*t*(3-2*t);});let r=0;for(let a=0;a<8;a++){const o=[a&1,a>>1&1,a>>2&1];r+=h(i[0]+o[0],i[1]+o[1],i[2]+o[2])*o.reduce((w,b,k)=>w*(b?f[k]:1-f[k]),1);}return r;};
console.time('body');
const fine=nets(body,[-1.1,-1.0,-.36],[1.2,1.02,.36],.0095);console.timeEnd('body');
const coatCol=(p,ao)=>{let v=ao; const muz=sst(1.0,1.09,p[0]+(.5-p[1])*.5)*.38; v*=1-muz*.8;
 let low=0;for(const L of legsDef){const a=L.p[L.p.length-3],b=L.p[L.p.length-1];const t=sst(.2,.02,Math.hypot(p[0]-b[0],p[1]-b[1]));if(Math.sign(p[2])==Math.sign(L.z))low=Math.max(low,t);}
 const dap=sst(.52,.75,vn(p,15))*sst(-.05,.25,p[1]+.25)*sst(.75,.3,p[0]);
 return [v,low,dap];}; // r=明暗 g=白襪 b=花斑
const out={};
out.coat=finish(simp(fine,9500),body,coatCol);out.coatLow=finish(simp(fine,2400),body,coatCol);
const hf=nets(hair,[-1.32,-.72,-.24],[1.0,.96,.34],.0085);
const hc=(p,ao)=>[Math.min(1,ao*1.15),0,0];
out.hair=finish(simp(hf,7000),hair,hc);out.hairLow=finish(simp(hf,1300),hair,hc);

// 馬具: 射線從軸心往外找表面
const tn=p=>smin(trunk(p),neck(p),.13);
function hit(f,c,d,max=.7){let t=max;for(let i=0;i<60;i++){const v=f(add(c,mul(d,t)));if(v<.0006)break;t-=Math.max(.0006,v*.7);if(t<0)return 0;}return t;}
const parts={cloth:nm(),trim:nm(),gold:nm(),leather:nm(),dark:nm(),eye:nm(),hoof:nm()};
function nm(){return{pos:[],nor:[],idx:[]};}
function grid(dst,nu,nv,fn,flip=false,closed=false,ref=null){if(ref){const t=nm();grid(t,nu,nv,fn,false,closed);let s=0;for(let i=0;i<t.pos.length;i+=3)s+=dot(t.nor.slice(i,i+3),ref(t.pos.slice(i,i+3)))||0;return grid(dst,nu,nv,fn,s<0,closed);}
 const b=dst.pos.length/3,P=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)P.push(fn(i/nu,j/nv));
 const g=(i,j)=>P[Math.max(0,Math.min(nu,i))*(nv+1)+Math.max(0,Math.min(nv,j))];
 for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){let du=sub(g(i+1,j),g(i-1,j));if(closed&&(i==0||i==nu))du=sub(g(1,j),g(nu-1,j));const dv=sub(g(i,j+1),g(i,j-1));let n=norm(cross(du,dv));if(flip)n=mul(n,-1);dst.pos.push(...g(i,j));dst.nor.push(...n);}
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=b+i*(nv+1)+j,c=a+nv+1;flip?dst.idx.push(a,a+1,c,a+1,c+1,c):dst.idx.push(a,c,a+1,a+1,c,c+1);}}
const D=Math.PI/180;
const wrapP=(x,th,o)=>{const c=V(x,.0),d=V(0,Math.cos(th),Math.sin(th));return add(c,mul(d,hit(tn,c,d,.42)+o));};
const clothT=x=>(112+9*Math.abs(Math.sin((x+.31)*Math.PI*6/.56)))*D;
const X0=-.31,X1=.245;
{const fn=(u,v)=>{const x=X0+(X1-X0)*u,T=clothT(x),e=Math.min(1,Math.min(u,1-u)*14,Math.min(v,1-v)*20);return wrapP(x,(-1+2*v)*T,.004+.014*Math.sqrt(e));};grid(parts.cloth,44,64,fn,false,false,p=>grad(tn,p));
 const rim=(pts,w,o,dst)=>grid(dst,pts.length-1,3,(u,v)=>{const[x,t]=pts[Math.round(u*(pts.length-1))];const s=[0,.33,.67,1][Math.round(v*3)];return wrapP(x[0]+(x[1]-x[0])*s,t[0]+(t[1]-t[0])*s,o*(s>0&&s<1?1:.3));},false,false,p=>grad(tn,p));
 for(const s of[1,-1]){const e=[];for(let i=0;i<=96;i++){const x=X0+(X1-X0)*i/96,T=clothT(x);e.push([[x,x],s>0?[T-.13,T+.02]:[-T-.02,-T+.13]]);}rim(e,0,.026,parts.gold);}
 for(const[a,b]of[[X0-.004,X0+.03],[X1-.03,X1+.004]]){const e=[];for(let j=0;j<=56;j++){const t=(-1+2*j/56)*112*D;e.push([[a,b],[t,t]]);}rim(e,0,.026,parts.gold);}
}
// 鞍
grid(parts.leather,30,36,(u,v)=>{const x=-.205+.36*u,flap=u>.35?1:sst(0,.35,u),T=(48+38*Math.sin(Math.PI*Math.min(1,Math.max(0,(u-.12)/.8))))*D,q=-1+2*v,top=Math.max(0,1-q*q*2.2);
 let h=.03+.045*sst(.72,.95,u)*top+.075*sst(.3,.02,u)*top;const e=Math.min(1,Math.min(u,1-u)*12,Math.min(v,1-v)*9);h=.016+(h)*Math.sqrt(e);return wrapP(x,q*T,h);},false,false,p=>grad(tn,p));
function tube(dst,pts,r,ns=6){ns+=3;const N=pts.length-1;let up=V(0,.2,1);grid(dst,N,ns,(u,v)=>{const i=Math.round(u*N),t=norm(sub(pts[Math.min(N,i+1)],pts[Math.max(0,i-1)])),a=norm(cross(t,up)),b=cross(t,a),th=v*2*Math.PI,rr=typeof r=='function'?r(i/N):r;return add(pts[i],add(mul(a,Math.cos(th)*rr),mul(b,Math.sin(th)*rr)));},true);}
const cat=(P,n)=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n;o.push([0,1,2].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)));}}o.push(P.at(-1));return o;};
function ball(dst,c,r,nx=8,ny=6,sc=[1,1,1]){nx=Math.round(nx*1.8);ny=Math.round(ny*1.8);grid(dst,nx,ny,(u,v)=>{const a=u*2*Math.PI,b=v*Math.PI;return add(c,[Math.sin(b)*Math.cos(a)*r*sc[0],Math.cos(b)*r*sc[1],Math.sin(b)*Math.sin(a)*r*sc[2]]);},true,true,p=>sub(p,c));}
// 環帶: 中心 c,平面兩軸 e1 e2,寬方向 w
function band(dst,f,c,e1,e2,w,W,a0,a1,n,o,closed){const wn=norm(w);grid(dst,n,3,(u,v)=>{const a=a0+(a1-a0)*u,d=add(mul(e1,Math.cos(a)),mul(e2,Math.sin(a))),s=[-.5,-.35,.35,.5][Math.round(v*3)],cc=add(c,mul(wn,s*W));return add(cc,mul(norm(d),hit(f,cc,norm(d),.6)+(Math.abs(s)<.4?o:-.004)));},false,closed,p=>grad(f,p));}
band(parts.trim,tn,V(.06,0),V(0,1,0),V(0,0,1),V(1,0,0),.06,0,2*Math.PI,64,.012,true);
const s30=norm(V(.96,-.22)),cUp=norm(V(.22,.96));
band(parts.trim,tn,V(.26,.05),s30,V(0,0,1),cUp,.055,-1.75,1.75,60,.013);
band(parts.gold,tn,add(V(.26,.05),mul(cUp,.034)),s30,V(0,0,1),cUp,.012,-1.75,1.75,60,.016);
band(parts.gold,tn,add(V(.26,.05),mul(cUp,-.034)),s30,V(0,0,1),cUp,.012,-1.75,1.75,60,.016);
for(let i=-3;i<=3;i++){const a=i*.38,d=norm(add(mul(s30,Math.cos(a)),V(0,0,Math.sin(a)))),c=add(V(.26,.05),mul(cUp,-.06)),t=hit(tn,c,d,.6);ball(parts.gold,add(c,mul(d,t+.008)),i==0?.034:.022,8,5);}
const rb=norm(V(-.97,.2)),rU=norm(V(.2,.97));
band(parts.trim,tn,V(-.26,.06),rb,V(0,0,1),rU,.045,-1.6,1.6,56,.012);
for(let i=-2;i<=2;i++){const a=i*.5,d=norm(add(mul(rb,Math.cos(a)),V(0,0,Math.sin(a)))),c=V(-.26,.06),t=hit(tn,c,d,.6);ball(parts.gold,add(c,mul(d,t+.012)),.02,8,5);}
// 籠頭
const hx=norm(V(.245,-.215)),hy=norm(V(.215,.245)),hc0=p=>headCore(p);
const loop=(t,W,dst,o)=>band(dst,hc0,add(V(.82,.71),mul(hx,t)),hy,V(0,0,1),hx,W,0,2*Math.PI,40,o,true);
loop(.205,.03,parts.trim,.010);loop(.03,.028,parts.trim,.010);
for(const s of[1,-1]){const n0=add(V(.82,.71),mul(hx,.03)),n1=add(V(.82,.71),mul(hx,.21)),pts=[];for(let i=0;i<=5;i++){const c=add(mul(n0,1-i/5),mul(n1,i/5)),cc=add(c,mul(hy,-.02));pts.push(add(cc,V(0,0,s*(hit(hc0,cc,V(0,0,s),.3)+.004))));}
 tube(parts.trim,pts,.009,5);ball(parts.gold,pts[0],.022,8,5);
 const bit=add(pts[5],V(.012,-.035,s*.004));{const ring=[];for(let i=0;i<=22;i++){const a=i/22*2*Math.PI;ring.push(add(bit,V(Math.cos(a)*.022,Math.sin(a)*.022,0)));}tube(parts.gold,ring,.005,4);}
 const rein=cat([bit,V(.86,.44,s*.12),V(.70,.33,s*.175),V(.50,.31,s*.19),V(.32,.315,s*.14),V(.17,.318,s*.03)],4).map(p=>{for(let k=0;k<4;k++){const d=tn(p);if(d<.012)p=add(p,mul(grad(tn,p),.012-d));}return p;});tube(parts.trim,rein,.0085,5);
 ball(parts.eye,V(.897,.694,s*.0725),.0215,10,8,[1.1,.95,.7]);
 const st=wrapP(.03,s*78*D,.03),sb=V(.03,-.30,s*.27);tube(parts.leather,[st,mul(add(st,sb),.5),sb],.009,5);
 {const ring=[];for(let i=0;i<=28;i++){const a=i/28*2*Math.PI;ring.push(add(sb,V(Math.sin(a)*.042,-.045+Math.cos(a)*.046,0)));}tube(parts.gold,ring,.008,5);}
}
for(const[x,y,z,c]of[[.86,.90,0]]){for(let i=0;i<5;i++){const a=(i-2)*.28;tube(parts.cloth,cat([V(.795,.835,0),V(.80+.02*Math.cos(a),.93,Math.sin(a)*.05),V(.77-.02*Math.abs(i-2),1.035-.02*Math.abs(i-2),Math.sin(a)*.12),V(.71,1.055-.03*Math.abs(i-2),Math.sin(a)*.16)],3),t=>.004+.02*Math.sin(Math.PI*Math.min(1,t*.95+.02)),6);}ball(parts.gold,V(.80,.845,0),.026,8,6);}
for(const L of legsDef){const a=V(...L.hoof[0],L.z),b=V(...L.hoof[1],L.z),d=norm(sub(b,a)),e=norm(cross(d,V(0,0,1))),z=V(0,0,1);const pr=[[-.012,.0],[-.012,.036],[0,.041],[.074,.058],[.079,.054]];
 grid(parts.hoof,28,4,(u,v)=>{const[h,r]=pr[Math.round(v*4)],t=u*2*Math.PI;return add(add(a,mul(d,h)),add(mul(e,Math.cos(t)*r*1.08),mul(z,Math.sin(t)*r*.95)));},false,true,p=>{const q=sub(p,a);return sub(q,mul(d,dot(q,d)));});
 grid(parts.hoof,28,1,(u,v)=>{const t=u*2*Math.PI,r=v*.056;return add(add(a,mul(d,.079)),add(mul(e,Math.cos(t)*r*1.08),mul(z,Math.sin(t)*r*.95)));},false,true,()=>d);
 const ring=[];for(let i=0;i<=28;i++){const t=i/28*2*Math.PI;ring.push(add(add(a,mul(d,-.008)),add(mul(e,Math.cos(t)*.038),mul(z,Math.sin(t)*.036))));}tube(parts.gold,ring,.007,4);}
// 方向檢查: 法線與面的方向一致
for(const k in parts){const m=parts[k];let bad=0;for(let i=0;i<m.idx.length;i+=3){const[a,b,c]=[0,1,2].map(j=>m.pos.slice(m.idx[i+j]*3,m.idx[i+j]*3+3));const n=cross(sub(b,a),sub(c,a));if(len(n)<1e-9)continue;if(dot(n,m.nor.slice(m.idx[i]*3,m.idx[i]*3+3))<0)bad++;}
 let ctr=0,N=0;for(let i=0;i<m.pos.length;i+=3){const p=m.pos.slice(i,i+3);if(k!='cloth'&&k!='leather')break;const g=grad(tn,p);ctr+=dot(g,m.nor.slice(i,i+3));N++;}console.log(k,m.idx.length/3,'反面',bad,N?(ctr/N).toFixed(2):'');
 const S=(ratio)=>{const pos=new Float32Array(m.pos),nor=new Float32Array(m.nor.map(v=>Number.isFinite(v)?v:0)),[ix]=MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(m.idx),pos,3,nor,3,[.4,.4,.4],null,Math.floor(m.idx.length/3*ratio)*3,.02,[]);const q=[...ix],mp=new Map(),o={pos:[],nor:[],idx:[]};for(const i of q){if(!mp.has(i)){mp.set(i,mp.size);o.pos.push(...pos.subarray(i*3,i*3+3));o.nor.push(...nor.subarray(i*3,i*3+3));}o.idx.push(mp.get(i));}console.log('  ->',o.idx.length/3);return o;};
 if(m.idx.length){out[k]=S({cloth:.36,trim:.7,gold:.36,leather:.45,eye:.5,hoof:.65}[k]);out[k+'Low']=S({cloth:.12,trim:.25,gold:.13,leather:.14,eye:.1,hoof:.25}[k]);}}
const S=20000;const enc=(m)=>{const p=new Int16Array(m.pos.map(v=>Math.round(v*S))),o={p:Buffer.from(p.buffer).toString('base64'),i:Buffer.from(new Uint16Array(m.idx).buffer).toString('base64')};if(m.nor)o.n=Buffer.from(new Int16Array(m.nor.map(v=>Math.round((Number.isFinite(v)?v:0)*32000))).buffer).toString('base64');if(m.col)o.c=Buffer.from(new Uint8Array(m.col.map(v=>Math.round(Math.min(1,Math.max(0,v))*255))).buffer).toString('base64');return o;};
for(const k of['coat','coatLow','hair','hairLow'])console.log(k,out[k].idx.length/3);
const j=JSON.stringify(Object.fromEntries(Object.entries(out).filter(([k,m])=>m.idx.length).map(([k,m])=>[k,enc(m)])));writeFileSync('node_modules/.cache/horse-full.json',j);console.log('KB',j.length/1024|0);
