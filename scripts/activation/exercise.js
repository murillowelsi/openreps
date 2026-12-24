// Cable upright row: s=0 bar at the thighs, s=1 top (elbows close to shoulder height, never above).
import {mix,smooth,sub,mul,cross,norm,RAD} from './math.js'
import {solveArm,BODY} from './rig.js'
export const UPRIGHT_ROW={
  load:20, pulley:[0,.10,.60],
  pose(s){
    const lean=28*RAD*s, grip=[.195,.862+.308*s,.180+.045*s+.012*Math.sin(Math.PI*s)]
    const dir=norm([-Math.sin(lean),-Math.cos(lean),.22*(1-s)]) // wrist to fingers
    const wrist=sub(grip,mul(dir,BODY.hand)), pole=norm(mix([1,0,-.35],[1,.62,.10],s))
    const p=solveArm({wrist,pole,shrug:4*s})
    const radial=norm(sub([-1,0,0],mul(dir,-dir[0]))), palm=cross(dir,radial)
    p.hand=grip; p.handF={o:wrist,R:[radial,mul(dir,-1),palm]} // palms face the body
    p.bar=[0,grip[1],grip[2]-.024]
    return p},
}
export const cableDir=(ex,p)=>ex.pulley?norm(sub(ex.pulley,p.bar)):[0,-1,0]
