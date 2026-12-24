// Static optimization: the lowest sum of a³ that balances the joint moments. A model estimate, not EMG.
import {add,sub,mul,dot,cross} from './math.js'
import {MUSCLES,fibres,pathLen} from './muscles.js'
import {cableDir} from './exercise.js'
const G=9.81, ARM=[2.1,1.2,.45] // kg: upper arm, forearm, hand
const EPS=1e-4
// Moment per newton = -dL/dq (virtual work), turning the bones past the joint.
const rot=(v,k,a)=>{const c=Math.cos(a),s=Math.sin(a);return add(add(mul(v,c),mul(cross(k,v),s)),mul(k,dot(k,v)*(1-c)))}
export function turned(p,bodies,c,k,a){
  const q={...p}
  for(const b of bodies) q[b]={o:add(c,rot(sub(p[b].o,c),k,a)),R:p[b].R.map(v=>rot(v,k,a))}
  if(bodies.includes('hum')) q.gh=q.hum.o
  return q}
export function dofs(p){
  const n=p.scap.R[2], h=mul(p.hum.R[0],-1)
  return [
    {id:'gh_x',c:p.gh,k:[1,0,0],b:['hum','fore']},{id:'gh_y',c:p.gh,k:[0,1,0],b:['hum','fore']},{id:'gh_z',c:p.gh,k:[0,0,1],b:['hum','fore']},
    {id:'elbow',c:p.elbow,k:h,b:['fore']},
    {id:'scapula',c:p.ac,k:n,b:['scap','hum','fore']},
    {id:'clavicle',c:p.clav.o,k:[0,0,1],b:['clav','scap','hum','fore']},
  ]}
// Every fibre bundle is its own actuator, so activation varies inside a muscle.
const UNITS=MUSCLES.flatMap(mu=>Array.from({length:mu.n},(_,j)=>({mu,j,f:mu.fmax/mu.n})))
const lengths=p=>MUSCLES.flatMap(mu=>fibres(mu,p).map(pathLen))
// Newton on the dual of: min sum w(a³/3+d·a²/2) with M·a=need and 0<=a<=1. r is what is left unbalanced.
const D2=.05,KR=2000
function solve(M,need){
  const n=need.length,W=UNITS.map(u=>1/u.mu.n);let l=need.map(()=>0)
  const primal=l=>UNITS.map((_,j)=>{let g=0;for(let i=0;i<n;i++)g+=M[i][j]*l[i];g/=W[j];return g<=0?0:Math.min(1,(-D2+Math.sqrt(D2*D2+4*g))/2)})
  const grad=(a,l)=>need.map((x,i)=>{let s=x-l[i]/KR;for(let j=0;j<a.length;j++)s-=M[i][j]*a[j];return s})
  const value=(a,l)=>{let v=0;for(let i=0;i<n;i++)v+=l[i]*need[i]-l[i]*l[i]/2/KR;for(let j=0;j<a.length;j++){let g=0;for(let i=0;i<n;i++)g+=M[i][j]*l[i];v-=g*a[j]-W[j]*(a[j]**3/3+D2*a[j]**2/2)}return v}
  let a=primal(l)
  for(let it=0;it<200;it++){
    const g=grad(a,l);if(Math.hypot(...g)<1e-9)break
    const H=g.map((_,i)=>g.map((_,k)=>{let s=i===k?1/KR:0;for(let j=0;j<a.length;j++)if(a[j]>0&&a[j]<1)s+=M[i][j]*M[k][j]/(W[j]*(2*a[j]+D2));return s}))
    const d=gauss(H,g),v=value(a,l),sl=g.reduce((s,x,i)=>s+x*d[i],0);let t=1,nl,na
    do{nl=l.map((x,i)=>x+t*d[i]);na=primal(nl);t/=2}while(value(na,nl)<v+1e-4*t*sl&&t>1e-10)
    l=nl;a=na}
  return {a,r:need.map((x,i)=>{let s=-x;for(let j=0;j<a.length;j++)s+=M[i][j]*a[j];return s})}
}
function gauss(A,b){const n=b.length,m=A.map((r,i)=>[...r,b[i]])
  for(let i=0;i<n;i++){let p=i;for(let k=i+1;k<n;k++)if(Math.abs(m[k][i])>Math.abs(m[p][i]))p=k;[m[i],m[p]]=[m[p],m[i]]
    for(let k=i+1;k<n;k++){const f=m[k][i]/m[i][i];for(let j=i;j<=n;j++)m[k][j]-=f*m[i][j]}}
  const x=Array(n);for(let i=n-1;i>=0;i--){let s=m[i][n];for(let j=i+1;j<n;j++)s-=m[i][j]*x[j];x[i]=s/m[i][i]}return x}
export function activation(ex,p,acc=0){
  const T=ex.load*(G+acc)/2, W=-G
  const loads=[[p.hand,mul(cableDir(ex,p),T),2],[add(p.gh,mul(sub(p.elbow,p.gh),.44)),[0,W*ARM[0],0],0],
    [add(p.elbow,mul(sub(p.wrist,p.elbow),.43)),[0,W*ARM[1],0],1],[p.hand,[0,W*ARM[2],0],2]]
  const D=dofs(p)
  const need=D.map(d=>-loads.filter(l=>d.id!=='elbow'||l[2]>0).reduce((s,[r,F])=>s+dot(cross(sub(r,d.c),F),d.k),0))
  const M=D.map(d=>{const a=turned(p,d.b,d.c,d.k,EPS),b=turned(p,d.b,d.c,d.k,-EPS);const A=lengths(a),B=lengths(b);return UNITS.map((u,j)=>-(A[j]-B[j])/(2*EPS)*u.f)})
  const {a,r}=solve(M,need)
  const fib={},act={};UNITS.forEach((u,j)=>{(fib[u.mu.id]??=[]).push(a[j])})
  for(const mu of MUSCLES) act[mu.id]=fib[mu.id].reduce((x,y)=>x+y,0)/mu.n
  return {tension:2*T,act,fib,dof:D.map((d,i)=>({id:d.id,need:need[i],residual:r[i]}))}
}
