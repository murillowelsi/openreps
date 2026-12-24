# writes EXERCISES.md from exercises.json     usage: python3 scripts/build-list.py
import json,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); d=json.load(open(R+'/exercises.json')); by={}
for x in d: by.setdefault(x['primaryMuscles'][0],[]).append(x)
o=['# Exercises','',f'All {len(d)} exercises, grouped by main muscle. Use the `id` with `getExercise` and `getMediaUrl`.','']
for m in sorted(by):
    o+=[f'## {m.capitalize()}','','| `id` | English | Português | Equipment |','|---|---|---|---|']
    o+=[f"| `{x['id']}` | {x['name']['en']} | {x['name']['pt']} | {x['equipment'] or '-'} |" for x in sorted(by[m],key=lambda x:x['id'])]+['']
open(R+'/EXERCISES.md','w').write('\n'.join(o))
