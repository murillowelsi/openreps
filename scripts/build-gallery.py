# writes index.html, media.json and figures.json for the published media     usage: python3 scripts/build-gallery.py <published folder>
import json,os,sys,html
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); P=sys.argv[1]
has=lambda f,i: all(os.path.exists(f"{P}/media/{f}{s}/{i}.{e}") for s,e in (('full','webp'),('small','webp'),('still','png')))
A=json.load(open(R+'/exercises.json')); D=[x for x in A if has('',x['id'])]
D.sort(key=lambda x:x['name']['pt'].casefold()); json.dump(sorted(x['id'] for x in D),open(P+'/media.json','w'),indent=1)
FIG={f:sorted(x['id'] for x in A if has(f+'/',x['id'])) for f in ('male','female')}
s=open(R+'/figures.js').read(); assert json.loads(s[s.index('{'):])==FIG,'figures.js does not match the published files'
json.dump(FIG,open(P+'/figures.json','w'),indent=1)
q=html.escape
C='\n'.join(f'''<li data-id="{x['id']}" data-t="{q((x['name']['pt']+' '+x['name']['en']).lower())}"><a href="media/full/{x['id']}.webp"><picture><source media="(prefers-reduced-motion: reduce)" srcset="media/still/{x['id']}.png"><img src="media/small/{x['id']}.webp" alt="{q(x['name']['en'])}" width="480" height="480" loading="lazy"></picture></a><b>{q(x['name']['en'])}</b><span lang="pt-BR">{q(x['name']['pt'])}</span><code>{x['id']}</code></li>''' for x in D)
open(P+'/index.html','w').write(f'''<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>OpenReps</title>
<style>
:root{{color-scheme:light dark;--bg:#f4f4f2;--card:#fff;--fg:#1d2430;--mute:#5d6673}}
@media (prefers-color-scheme:dark){{:root{{--bg:#14171c;--card:#1f242c;--fg:#eceff3;--mute:#a3adba}}}}
body{{margin:0 auto;max-width:1200px;padding:24px 16px;background:var(--bg);color:var(--fg);font:16px/1.4 system-ui,sans-serif}}
h1{{margin:0}}p{{color:var(--mute);margin:6px 0 16px}}a{{color:inherit}}
input[type=search]{{width:100%;box-sizing:border-box;font:inherit;padding:12px;border:1px solid var(--mute);border-radius:10px;background:var(--card);color:inherit}}
ul{{list-style:none;padding:0;display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(160px,1fr))}}
li{{background:var(--card);border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:2px}}li[hidden]{{display:none}}
img{{width:100%;height:auto;display:block}}.new img{{filter:var(--f)}}
.bar{{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;margin:12px 0}}fieldset{{border:0;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:8px 16px}}label{{display:flex;align-items:center;gap:6px;min-height:44px}}input[type=color]{{width:52px;height:40px;padding:3px}}input[type=radio]{{width:20px;height:20px;margin:0}}small{{color:var(--mute)}}span,code{{color:var(--mute);font-size:13px;overflow-wrap:anywhere}}
</style>
<h1>OpenReps</h1><p>{len(D)} exercise animations, free with credit (CC BY 4.0). <a href="https://github.com/murillowelsi/openreps">Install and use</a></p>
<input type="search" aria-label="Search exercises" placeholder="Search / Buscar">
<div class="bar"><fieldset><label><input type="radio" name="f" value="male" checked>Man</label><label><input type="radio" name="f" value="female">Woman</label><label><input type="radio" name="f" value="">Classic</label></fieldset>
<label><input type="color" value="#c0302a">Highlight color</label></div>
<p>{len(FIG['male'])} exercises have the new man and {len(FIG['female'])} the new woman. The others show the classic figure, after them.</p>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="c" color-interpolation-filters="sRGB"><feColorMatrix type="matrix"/></filter></svg>
<ul>
{C}
</ul>
<script>
const n=s=>s.normalize('NFD').replace(/\\p{{M}}/gu,'').toLowerCase(),L=[...document.querySelectorAll('li')]
const F={json.dumps(FIG)},U=document.querySelector('ul')
const show=f=>{{const h=new Set(F[f]);L.forEach(l=>{{const i=l.dataset.id,p='media/'+(h.has(i)?f+'/':'');l.className=h.has(i)?'new':'';l.querySelector('a').href=p+'full/'+i+'.webp';l.querySelector('source').srcset=p+'still/'+i+'.png';l.querySelector('img').src=p+'small/'+i+'.webp'}});U.append(...L.filter(l=>h.has(l.dataset.id)),...L.filter(l=>!h.has(l.dataset.id)))}}
document.querySelectorAll('[name=f]').forEach(r=>{{r.onchange=()=>show(r.value);if(r.checked)show(r.value)}})
const paint=v=>{{const k=[1,3,5].map(i=>(parseInt(v.slice(i,i+2),16)-48)/144);document.querySelector('feColorMatrix').setAttribute('values',k.map(x=>`${{x}} ${{1-x}} 0 0 0`).join(' ')+' 0 0 0 1 0');U.style.setProperty('--f',v=='#c0302a'?'none':'url(#c)')}},K=document.querySelector('[type=color]');K.oninput=()=>paint(K.value);paint(K.value)
document.querySelector('[type=search]').oninput=e=>L.forEach(l=>l.hidden=!n(l.dataset.t).includes(n(e.target.value)))
</script></html>
'''); print(len(D),'published')
