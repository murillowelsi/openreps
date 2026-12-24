# writes index.html and media.json for the published media     usage: python3 scripts/build-gallery.py <published folder>
import json,os,sys,html
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); P=sys.argv[1]
D=[x for x in json.load(open(R+'/exercises.json')) if all(os.path.exists(f"{P}/media/{s}/{x['id']}.{e}") for s,e in (('full','webp'),('small','webp'),('still','png')))]
D.sort(key=lambda x:x['name']['pt'].casefold()); json.dump(sorted(x['id'] for x in D),open(P+'/media.json','w'),indent=1)
q=html.escape
C='\n'.join(f'''<li data-t="{q((x['name']['pt']+' '+x['name']['en']).lower())}"><a href="media/full/{x['id']}.webp"><picture><source media="(prefers-reduced-motion: reduce)" srcset="media/still/{x['id']}.png"><img src="media/small/{x['id']}.webp" alt="{q(x['name']['en'])}" width="480" height="480" loading="lazy"></picture></a><b>{q(x['name']['en'])}</b><span lang="pt-BR">{q(x['name']['pt'])}</span><code>{x['id']}</code></li>''' for x in D)
open(P+'/index.html','w').write(f'''<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>OpenReps</title>
<style>
:root{{color-scheme:light dark;--bg:#f4f4f2;--card:#fff;--fg:#1d2430;--mute:#5d6673}}
@media (prefers-color-scheme:dark){{:root{{--bg:#14171c;--card:#1f242c;--fg:#eceff3;--mute:#a3adba}}}}
body{{margin:0 auto;max-width:1200px;padding:24px 16px;background:var(--bg);color:var(--fg);font:16px/1.4 system-ui,sans-serif}}
h1{{margin:0}}p{{color:var(--mute);margin:6px 0 16px}}a{{color:inherit}}
input{{width:100%;box-sizing:border-box;font:inherit;padding:12px;border:1px solid var(--mute);border-radius:10px;background:var(--card);color:inherit}}
ul{{list-style:none;padding:0;display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(160px,1fr))}}
li{{background:var(--card);border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:2px}}li[hidden]{{display:none}}
img{{width:100%;height:auto;display:block}}span,code{{color:var(--mute);font-size:13px;overflow-wrap:anywhere}}
</style>
<h1>OpenReps</h1><p>{len(D)} exercise animations, free with credit (CC BY 4.0). <a href="https://github.com/murillowelsi/openreps">Install and use</a></p>
<input type="search" aria-label="Search exercises" placeholder="Search / Buscar">
<ul>
{C}
</ul>
<script>
const n=s=>s.normalize('NFD').replace(/\\p{{M}}/gu,'').toLowerCase(),L=[...document.querySelectorAll('li')]
document.querySelector('input').oninput=e=>L.forEach(l=>l.hidden=!n(l.dataset.t).includes(n(e.target.value)))
</script></html>
'''); print(len(D),'published')
