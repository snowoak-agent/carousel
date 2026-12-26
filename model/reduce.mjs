// 從電腦版的木馬網格減面: 頂點、法線、明暗都沿用原來的,只減三角形
import {MeshoptSimplifier as M} from 'meshoptimizer';import {readFileSync,writeFileSync} from 'node:fs';await M.ready;
const D=JSON.parse(readFileSync('node_modules/.cache/horse-full.json')),T={coat:3600,hair:2300,gold:1450,cloth:850,trim:580,leather:380,eye:170,hoof:250,s:{coat:640,hair:340,cloth:90,trim:70,gold:90,leather:40,hoof:48}};// 每一部件的目標;s: 是投影用
const d=(s,A)=>{const b=Buffer.from(s,'base64');return new A(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));},e=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64');
const out={};
// 看得見的面: 從四百個方向各畫一張深度圖,哪個方向都沒露面的三角形就是永遠看不見的;露面的外圍再多留一圈
const PARTS=['coat','hair','cloth','trim','gold','leather','eye','hoof'];
{const {existsSync}=await import('node:fs');let vis;const cache='node_modules/.cache/horse-visible.json';if(existsSync(cache))vis=JSON.parse(readFileSync(cache));else{
 const tr=[],own=[];PARTS.forEach((k,q)=>{const p=d(D[k].p,Int16Array),i=d(D[k].i,Uint16Array);for(let t=0;t<i.length;t+=3){for(let j=0;j<3;j++)for(let a=0;a<3;a++)tr.push(p[i[t+j]*3+a]/20000);own.push([k,t/3]);}});const n=own.length,seen=new Uint8Array(n),R=1100,S=R/2.7,Z=new Float32Array(R*R),Id=new Int32Array(R*R);
 for(let v=0;v<400;v++){const y=1-2*(v+.5)/400,rr=Math.sqrt(1-y*y),f=v*2.39996,D3=[rr*Math.cos(f),y,rr*Math.sin(f)],U=Math.abs(y)>.9?[1,0,0]:[0,1,0];const X=[U[1]*D3[2]-U[2]*D3[1],U[2]*D3[0]-U[0]*D3[2],U[0]*D3[1]-U[1]*D3[0]],l=Math.hypot(...X);for(let a=0;a<3;a++)X[a]/=l;const Y=[D3[1]*X[2]-D3[2]*X[1],D3[2]*X[0]-D3[0]*X[2],D3[0]*X[1]-D3[1]*X[0]];Z.fill(-9);Id.fill(-1);const q=new Float64Array(9);
  for(let t=0;t<n;t++){for(let j=0;j<3;j++){const a=t*9+j*3,x=tr[a],yy=tr[a+1],z=tr[a+2];q[j*3]=(x*X[0]+yy*X[1]+z*X[2]+1.35)*S;q[j*3+1]=(x*Y[0]+yy*Y[1]+z*Y[2]+1.35)*S;q[j*3+2]=x*D3[0]+yy*D3[1]+z*D3[2];}const A=(q[3]-q[0])*(q[7]-q[1])-(q[6]-q[0])*(q[4]-q[1]);if(Math.abs(A)<1e-9)continue;const id=A>0?t:-2;
   for(let py=Math.max(0,Math.ceil(Math.min(q[1],q[4],q[7])));py<=Math.min(R-1,Math.max(q[1],q[4],q[7]));py++)for(let px=Math.max(0,Math.ceil(Math.min(q[0],q[3],q[6])));px<=Math.min(R-1,Math.max(q[0],q[3],q[6]));px++){const b=((px-q[0])*(q[7]-q[1])-(q[6]-q[0])*(py-q[1]))/A,c=((q[3]-q[0])*(py-q[1])-(px-q[0])*(q[4]-q[1]))/A;if(b<0||c<0||b+c>1)continue;const z=q[2]+b*(q[5]-q[2])+c*(q[8]-q[2]),o=py*R+px;if(z>Z[o]){Z[o]=z;Id[o]=id;}}}
  for(let o=0;o<R*R;o++)if(Id[o]>=0)seen[Id[o]]=1;}
 vis={};own.forEach(([k,t],i)=>{if(seen[i])(vis[k]??=[]).push(t);});writeFileSync(cache,JSON.stringify(vis));}
 for(const k of PARTS){const i=d(D[k].i,Uint16Array),p=d(D[k].p,Int16Array),key=v=>p[v*3]+','+p[v*3+1]+','+p[v*3+2],V=new Set();for(const t of vis[k])for(let j=0;j<3;j++)V.add(key(i[t*3+j]));const I=[];for(let t=0;t<i.length;t+=3)if([0,1,2].some(j=>V.has(key(i[t+j]))))I.push(i[t],i[t+1],i[t+2]);console.log(k,i.length/3,'看得見',vis[k].length,'留',I.length/3);D[k].i=e(Uint16Array.from(I));}}
function simp(m,n,w,flags){const p=Float32Array.from(d(m.p,Int16Array),v=>v/20000),nr=Float32Array.from(d(m.n,Int16Array),v=>v/32000),i=Uint32Array.from(d(m.i,Uint16Array));const c=m.c?d(m.c,Uint8Array):null;
 const k=c?6:3,at=new Float32Array(p.length/3*k);for(let v=0;v<p.length/3;v++){at.set(nr.subarray(v*3,v*3+3),v*k);if(c)for(let j=0;j<3;j++)at[v*k+3+j]=c[v*3+j]/255;}
 const[ix,err]=n*3>=i.length?[i,0]:M.simplifyWithAttributes(i,p,3,at,k,Array.from({length:k},(_,j)=>j<3?w:w*.5),null,n*3,1,flags||[]);
 const mp=new Map(),P=[],N=[],C=[],I=[];const P0=d(m.p,Int16Array),N0=d(m.n,Int16Array);for(const v of ix){if(!mp.has(v)){mp.set(v,mp.size);P.push(...P0.subarray(v*3,v*3+3));N.push(...N0.subarray(v*3,v*3+3));if(c)C.push(...c.subarray(v*3,v*3+3));}I.push(mp.get(v));}
 const o={p:e(Int16Array.from(P)),n:e(Int16Array.from(N)),i:e(Uint16Array.from(I))};if(c)o.c=e(Uint8Array.from(C));o.t=I.length/3;o.err=err;return o;}
for(const k of['coat','hair','cloth','trim','gold','leather','eye','hoof']){out[k]=simp(D[k],T[k]??1e9,k=='coat'?.35:.25);const s=(T.s||{})[k];if(s)out[k+'S']=simp(D[k+'Low'],s,.0);}
console.log(Object.entries(out).map(([k,o])=>k+' '+o.t+' 誤差'+o.err.toFixed(4)).join(' | '));let a=0,b=0;for(const k in out){k.endsWith('S')?b+=out[k].t:a+=out[k].t;delete out[k].t;delete out[k].err;}console.log('本體',a,'影',b);
writeFileSync('src/horse.json',JSON.stringify(out));
