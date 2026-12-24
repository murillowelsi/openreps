// Shoulder chain: thorax > clavicle > scapula > humerus > forearm > hand (left side; the right one mirrors it).
import {add,sub,mul,dot,cross,len,norm,mix,clamp,angle,RAD,mv,mm,rx,ry,rz} from './math.js'

export const BODY={ // meters, a 1.78 m man, measured on the CC0 Blender Studio body and skeleton
  sc:[.021,1.43,.018], clavicle:.145, ghInScapula:[.018,-.032,-.010],
  humerus:.287, forearm:.237, hand:.085, headRadius:.024,
}
// Scapulohumeral rhythm: almost none up to 30 degrees, then about 1 degree of scapula for every 2 of the shoulder joint.
export function girdle(elev,shrug=0,b=BODY){
  const e=elev/RAD, w=6, soft=w*Math.log1p(Math.exp((e-30)/w)) // smooth ramp
  const up=.36*soft, clavElev=6+.14*soft+shrug, retract=11+.10*soft, tilt=10-.09*soft
  const rot=mm(ry(retract*RAD),rz(clavElev*RAD))
  const ac=add(b.sc,mv(rot,[b.clavicle,0,0]))
  const scap=mm(mm(ry(-35*RAD),rz(up*RAD)),rx(tilt*RAD))
  return {up,clavElev,retract,tilt,clav:{o:b.sc,R:rot},scap:{o:ac,R:scap},ac,gh:add(ac,mv(scap,b.ghInScapula))}
}
export function solveArm({wrist,pole,shrug=0},b=BODY){
  let elev=20*RAD,g,elbow
  for(let i=0;i<60;i++){
    g=girdle(elev,shrug,b)
    const d=sub(wrist,g.gh),L=len(d)
    if(L>b.humerus+b.forearm||L<Math.abs(b.humerus-b.forearm)) throw new Error('wrist out of reach: '+L.toFixed(3))
    const u=mul(d,1/L), a=(b.humerus**2-b.forearm**2+L*L)/(2*L), h=Math.sqrt(Math.max(0,b.humerus**2-a*a))
    const p=norm(sub(pole,mul(u,dot(pole,u))))
    elbow=add(g.gh,add(mul(u,a),mul(p,h)))
    const next=angle(sub(elbow,g.gh),[0,-1,0]), step=next-elev
    elev+=step*.7
    if(Math.abs(step)<1e-10) break
  }
  return armFrames(g,elbow,wrist,elev)
}
export function armFrames(g,elbow,wrist,elev=0){
  const up=norm(sub(g.gh,elbow)), fore=norm(sub(wrist,elbow)), lateral=norm(cross(fore,mul(up,-1)))
  const hum=[lateral,up,cross(lateral,up)], fup=mul(fore,-1)
  const flex=angle(sub(elbow,g.gh),sub(wrist,elbow))
  return {...g,elev,elbow,wrist,flex,hum:{o:g.gh,R:hum},fore:{o:elbow,R:[lateral,fup,cross(lateral,fup)]},thorax:{o:[0,0,0],R:[[1,0,0],[0,1,0],[0,0,1]]}}
}
export const toWorld=(f,p)=>add(f.o,mv(f.R,p))
export {mix,clamp}
