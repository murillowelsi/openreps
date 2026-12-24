// Fibre bundles from origin to insertion, in each bone's own axes (thorax: body axes).
// fmax in newtons: round values. Shoulder and arm follow the order of magnitude in Holzbaur 2005; trapezius, serratus, levator, rhomboids, lat and sternal pec are our approximations.
import {add,sub,mul,dot,cross,len,norm,mix} from './math.js'
import {toWorld,BODY} from './rig.js'
const m=(id,en,pt,group,fmax,n,o,i,x={})=>({id,name:{en,pt},group,fmax,n,o,i,...x})
export const MUSCLES=[
 m('delt_ant','Anterior deltoid','Deltoide anterior','shoulders',1142,9,['clav',[.100,.006,.012],[.150,.007,.010]],['hum',[.012,-.112,.014],[.017,-.138,.010]],{wrap:.034,front:.042}),
 m('delt_mid','Lateral deltoid','Deltoide lateral','shoulders',1142,11,['scap',[.031,.004,-.008],[.026,.002,-.028]],['hum',[.019,-.112,.008],[.019,-.142,.003]],{wrap:.040}),
 m('delt_post','Posterior deltoid','Deltoide posterior','shoulders',259,9,['scap',[.012,-.006,-.033],[-.085,-.026,-.031]],['hum',[.016,-.115,-.001],[.017,-.140,-.002]],{wrap:.037}),
 m('supra','Supraspinatus','Supraespinal','shoulders',487,6,['scap',[-.080,-.005,-.008],[-.055,-.016,-.012]],['hum',[.026,.012,-.001],[.027,.008,-.010]],{wrap:.026}),
 m('infra','Infraspinatus','Infraespinal','shoulders',1210,8,['scap',[-.090,-.055,-.026],[-.075,-.115,-.026]],['hum',[.026,.002,-.014],[.024,-.006,-.017]],{wrap:.027,scapVia:[.020,-.030,-.040]}),
 m('teres_min','Teres minor','Redondo menor','shoulders',354,4,['scap',[-.040,-.090,-.024],[-.052,-.108,-.024]],['hum',[.024,-.010,-.018],[.021,-.018,-.018]],{wrap:.027,scapVia:[.018,-.044,-.037]}),
 m('subscap','Subscapularis','Subescapular','shoulders',1377,8,['scap',[-.085,-.045,-.012],[-.070,-.120,-.018]],['hum',[.008,.002,.030],[.006,-.014,.027]],{wrap:.026}),
 m('trap_up','Upper trapezius','Trapézio superior','traps',800,12,['thorax',[.010,1.620,-.045],[.008,1.478,-.078]],['clav',[.100,.004,-.010],[.142,.006,-.011]]),
 m('trap_mid','Middle trapezius','Trapézio médio','traps',900,10,['thorax',[.006,1.520,-.066],[.006,1.385,-.105]],['scap',[.018,.004,-.031],[-.070,-.022,-.035]]),
 m('trap_low','Lower trapezius','Trapézio inferior','traps',700,12,['thorax',[.006,1.410,-.104],[.006,1.140,-.086]],['scap',[-.072,-.024,-.036],[-.092,-.028,-.030]]),
 m('serratus','Serratus anterior','Serrátil anterior',null,900,9,['thorax',[.122,1.340,.060],[.140,1.165,.020]],['scap',[-.100,-.090,-.018],[-.074,-.140,-.020]],{via:[.153,1.255,-.030],viaSpread:.13}),
 m('biceps_long','Biceps, long head','Bíceps, cabeça longa','biceps',624,7,['scap',[.012,-.012,-.004],[.010,-.014,.002]],['fore',[-.002,-.040,.014],[.002,-.044,.012]],{humVia:[.019,.002,.026],elbow:.022}),
 m('biceps_short','Biceps, short head','Bíceps, cabeça curta','biceps',435,7,['scap',[-.012,-.012,.014],[-.014,-.016,.014]],['fore',[-.008,-.040,.014],[-.004,-.044,.012]],{wrap:.027,elbow:.022}),
 m('coraco','Coracobrachialis','Coracobraquial',null,242,5,['scap',[-.012,-.014,.012],[-.014,-.018,.012]],['hum',[-.006,-.110,.004],[-.006,-.145,.004]],{wrap:.027}),
 m('brachialis','Brachialis','Braquial','biceps',987,7,['hum',[.012,-.150,.010],[-.008,-.180,.010]],['fore',[-.004,-.022,.012],[.002,-.026,.010]],{elbow:.016}),
 m('brachiorad','Brachioradialis','Braquiorradial','forearms',261,6,['hum',[.020,-.205,.002],[.024,-.240,.000]],['fore',[.018,-.215,.004],[.016,-.220,.008]],{elbow:.024}),
 m('levator','Levator scapulae','Elevador da escápula','traps',300,4,['thorax',[.030,1.600,-.025],[.032,1.550,-.030]],['scap',[-.082,.008,-.003],[-.098,-.015,-.010]]),
 m('rhomboid','Rhomboids','Romboides','middle back',500,8,['thorax',[.006,1.460,-.082],[.006,1.350,-.102]],['scap',[-.104,-.045,-.022],[-.082,-.130,-.026]]),
 m('lat','Latissimus dorsi','Grande dorsal','lats',800,14,['thorax',[.008,1.215,-.090],[.085,1.020,-.065]],['hum',[.000,-.035,.018],[-.002,-.065,.016]],{via:[.150,1.240,-.055],viaSpread:.11}),
 m('teres_maj','Teres major','Redondo maior','lats',425,6,['scap',[-.058,-.120,-.028],[-.072,-.140,-.030]],['hum',[-.002,-.050,.014],[-.002,-.072,.012]]),
 m('pec_clav','Pectoralis major, clavicular head','Peitoral, parte clavicular','chest',364,9,['clav',[.020,-.004,.014],[.085,-.004,.012]],['hum',[.012,-.085,.018],[.013,-.060,.019]],{wrap:.032}),
 m('pec_stern','Pectoralis major, sternal head','Peitoral, parte esternal','chest',800,14,['thorax',[.010,1.405,.068],[.035,1.235,.116]],['hum',[.012,-.080,.018],[.012,-.045,.019]],{via:[.108,1.330,.098],viaSpread:.10}),
 m('tri_long','Triceps, long head','Tríceps, cabeça longa','triceps',799,7,['scap',[.002,-.056,-.012],[-.006,-.064,-.014]],['fore',[-.004,.022,-.019],[.002,.022,-.019]],{back:.028}),
 m('tri_lat','Triceps, lateral head','Tríceps, cabeça lateral','triceps',624,7,['hum',[.012,-.070,-.008],[.016,-.150,-.006]],['fore',[.002,.022,-.019],[.008,.022,-.019]],{back:.027}),
 m('tri_med','Triceps, medial head','Tríceps, cabeça medial','triceps',624,6,['hum',[.004,-.140,-.006],[-.004,-.210,-.006]],['fore',[-.004,.022,-.019],[.004,.022,-.019]],{back:.024}),
]
// Wraps a line around a sphere when it would cross the humeral head.
export function wrapSphere(a,b,c,r,seg=8){
  const A=sub(a,c),B=sub(b,c),la=len(A),lb=len(B),ab=sub(B,A),t=-dot(A,ab)/dot(ab,ab)
  if(la<=r||lb<=r||t<=0||t>=1||len(add(A,mul(ab,t)))>=r) return [a,b]
  const u=norm(A),n=norm(cross(A,B)),v=cross(n,u),th=Math.acos(dot(u,norm(B)))
  const t0=Math.acos(r/la),t1=th-Math.acos(r/lb),out=[a]
  for(let i=0;i<=seg;i++){const q=t0+(t1-t0)*i/seg;out.push(add(c,add(mul(u,r*Math.cos(q)),mul(v,r*Math.sin(q)))))}
  out.push(b);return out
}
export function fibre(mu,k,p){
  const o=toWorld(p[mu.o[0]],mix(mu.o[1],mu.o[2],k)), i=toWorld(p[mu.i[0]],mix(mu.i[1],mu.i[2],k))
  let path=[o]
  if(mu.via) path.push(add(mu.via,[0,(k-.5)*-(mu.viaSpread??.12),0]))
  if(mu.front){ // the front line passes ahead of the humerus when the arm is down and over the head when it rises
    const t=Math.min(1,Math.max(0,(p.elev-.35)/1.1)),h=norm([p.scap.R[2][0]*.9+p.scap.R[0][0]*.45,p.scap.R[2][1]*.9+p.scap.R[0][1]*.45,p.scap.R[2][2]*.9+p.scap.R[0][2]*.45])
    const c=norm(add(mul(h,1-t),mul(norm(add(h,[0,1.6,0])),t)));path.push(add(p.gh,mul(c,mu.front)))}
  if(mu.scapVia) path.push(toWorld(p.scap,mu.scapVia))
  if(mu.humVia) path.push(toWorld(p.hum,mu.humVia))
  if(mu.back) path.push(toWorld(p.hum,[mix([-.012,0,0],[.012,0,0],k)[0],-BODY.humerus+.045,-mu.back]))
  path.push(i)
  if(mu.wrap){const j=mu.scapVia||mu.front?1:0;path=[...path.slice(0,j),...wrapSphere(path[j],path[j+1],p.gh,mu.wrap),...path.slice(j+2)]}
  if(mu.elbow) path=[...path.slice(0,-2),...wrapSphere(path.at(-2),path.at(-1),p.elbow,mu.elbow)]
  return path
}
export const fibres=(mu,p)=>Array.from({length:mu.n},(_,j)=>fibre(mu,mu.n>1?j/(mu.n-1):.5,p))
export const pathLen=q=>q.slice(1).reduce((s,x,i)=>s+len(sub(x,q[i])),0)
