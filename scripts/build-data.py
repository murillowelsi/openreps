# builds exercises.json from the public-domain free-exercise-db + our render list
# usage: python3 -I build-data.py <exercises.json> <catalogo.json> <todos.txt>
import json,sys,os
H=os.path.dirname(os.path.abspath(__file__)); X={x['id']:x for x in json.load(open(sys.argv[1]))}
R={v[:-5]:k for k,v in json.load(open(sys.argv[2])).items()}; S=open(sys.argv[3]).read().split(); N=open(H+'/nomes-pt.txt').read().splitlines()
assert len(S)==len(N)==len(set(S))==len(set(N)),(len(S),len(N),len(set(N)))
own={'two-hand-kettlebell-swing':dict(name='Kettlebell Swing',category='strength',equipment='kettlebells',level='intermediate',mechanic='compound',force='pull',primaryMuscles=['hamstrings'],secondaryMuscles=['glutes','lower back','shoulders'],
 instructions=['Stand with your feet a little wider than your shoulders and hold the kettlebell with both hands.','Push your hips back and let the kettlebell swing between your legs, keeping your back straight.','Drive your hips forward to swing the kettlebell up to chest height with relaxed arms.','Let it fall back between your legs as you hinge at the hips again, and repeat.']),
 'lying-leg-raise':dict(name='Lying Leg Raise',category='strength',equipment='body only',level='beginner',mechanic='isolation',force='pull',primaryMuscles=['abdominals'],secondaryMuscles=[],
 instructions=['Lie on your back on a mat with your legs straight and your arms at your sides.','Keeping your lower back pressed into the mat, raise your legs until they point at the ceiling.','Lower them slowly, stopping before your lower back lifts, and repeat.'])}
own.update(json.load(open(H+'/own.json')))
# our own texts: a short description in both languages and the steps in Portuguese
T=json.load(open(H+'/texts.json'))
out=[]
for s,n in zip(S,N):
    x=own.get(s) or X[R[s]]
    out.append(dict(id=s,name=dict(en=x['name'],pt=n),description=T[s]['description'],category=x['category'],equipment=x['equipment'],level=x['level'],mechanic=x['mechanic'],force=x['force'],primaryMuscles=x['primaryMuscles'],secondaryMuscles=x['secondaryMuscles'],instructions=dict(en=x['instructions'],pt=T[s]['stepsPt']),sourceId=R.get(s)))
json.dump(out,open(H+'/../exercises.json','w'),ensure_ascii=False,indent=1); open(H+'/../data.js','w').write('export const exercises = '+json.dumps(out,ensure_ascii=False)+'\n'); print(len(out),'ok')
