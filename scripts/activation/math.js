// Vectors [x,y,z], 3x3 matrices as three columns. +x is the body's left, +y up, +z front.
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
export const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s]
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export const len=a=>Math.hypot(...a)
export const norm=a=>mul(a,1/(len(a)||1))
export const mix=(a,b,t)=>add(mul(a,1-t),mul(b,t))
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export const angle=(a,b)=>Math.acos(clamp(dot(norm(a),norm(b)),-1,1))
export const RAD=Math.PI/180
export const mv=(M,v)=>add(add(mul(M[0],v[0]),mul(M[1],v[1])),mul(M[2],v[2]))
export const mm=(A,B)=>B.map(c=>mv(A,c))
export const rx=a=>{const c=Math.cos(a),s=Math.sin(a);return [[1,0,0],[0,c,s],[0,-s,c]]}
export const ry=a=>{const c=Math.cos(a),s=Math.sin(a);return [[c,0,-s],[0,1,0],[s,0,c]]}
export const rz=a=>{const c=Math.cos(a),s=Math.sin(a);return [[c,s,0],[-s,c,0],[0,0,1]]}
export const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
