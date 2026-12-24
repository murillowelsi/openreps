// Upright, symmetric exercises that use only the shoulder and elbow. s=0 start, s=1 end of the effort. load = total kg, both hands.
import {add,sub,mul,dot,norm,mix,RAD} from './math.js'
import {girdle,armFrames,BODY} from './rig.js'
import {UPRIGHT_ROW} from './exercise.js'
// u: upper arm direction; f: side the forearm bends to; flex: elbow degrees
function arm({elev,plane,f,flex}){
  const e=elev*RAD,a=plane*RAD,u=[Math.sin(e)*Math.cos(a),-Math.cos(e),Math.sin(e)*Math.sin(a)]
  const g=girdle(e),fp=norm(sub(f,mul(u,dot(f,u)))),v=add(mul(u,Math.cos(flex*RAD)),mul(fp,Math.sin(flex*RAD)))
  const elbow=add(g.gh,mul(u,BODY.humerus)),wrist=add(elbow,mul(v,BODY.forearm)),p=armFrames(g,elbow,wrist,e)
  p.hand=add(wrist,mul(v,BODY.hand));p.bar=[0,p.hand[1],p.hand[2]];return p}
const L=(a,b,s)=>a+(b-a)*s
const raise=(plane,f,top=88)=>s=>arm({elev:L(10,top,s),plane,f,flex:15})
const row=s=>UPRIGHT_ROW.pose(s)
export const EXERCISES={
  'cable-upright-row':UPRIGHT_ROW,
  'upright-barbell-row':{load:20,pose:row},
  'smith-machine-upright-row':{load:20,pose:row},
  'side-lateral-raise':{load:12,pose:raise(15,[0,0,1])},
  'seated-side-lateral-raise':{load:12,pose:raise(15,[0,0,1])},
  'dumbbell-scaption':{load:12,pose:raise(40,[-.77,.3,.64])},
  'front-dumbbell-raise':{load:12,pose:raise(80,[-1,.6,0])},
  'front-plate-raise':{load:10,pose:raise(92,[-1,.6,0])},
  'triceps-pushdown':{load:20,pulley:[0,2.1,.32],pose:s=>arm({elev:14,plane:55,f:[0,0,1],flex:L(100,12,s)})},
}
