// activation.js: estimated effort of each muscle and fibre bundle along the movement, from the model in scripts/activation
// usage: node scripts/build-activation.js
import { writeFileSync, readFileSync } from 'node:fs'
import { EXERCISES } from './activation/exercises.js'
import { MUSCLES } from './activation/muscles.js'
import { activation } from './activation/activation.js'

const STEPS = 11
const known = new Map(JSON.parse(readFileSync(new URL('../exercises.json', import.meta.url))).map((e) => [e.id, e]))
const pct = (x) => Math.round(x * 100)
const out = {}
for (const [id, x] of Object.entries(EXERCISES)) {
  const frames = Array.from({ length: STEPS }, (_, i) => activation(x, x.pose(i / (STEPS - 1))))
  const left = Math.max(...frames.flatMap((f) => f.dof.map((d) => Math.abs(d.residual))))
  if (left > 0.5) throw new Error(`${id}: ${left.toFixed(1)} N·m left unbalanced`)
  const muscles = MUSCLES.map((m) => {
    const curve = frames.map((f) => pct(f.act[m.id]))
    const fibers = Array.from({ length: m.n }, (_, j) => frames.map((f) => pct(f.fib[m.id][j])))
    return { name: m.name, group: m.group, peak: Math.max(...curve), curve, fibers }
  }).filter((m) => m.peak >= 5).sort((a, b) => b.peak - a.peak)
  // the busiest muscle must agree with the muscles the exercise already lists, within 10%
  const e = known.get(id), groups = [...e.primaryMuscles, ...e.secondaryMuscles]
  const best = Math.max(...muscles.filter((m) => groups.includes(m.group)).map((m) => m.peak))
  if (best < muscles[0].peak * 0.9) throw new Error(`${id}: ${muscles[0].name.en} (${muscles[0].peak}%) is not in its muscles`)
  out[id] = { load: x.load, muscles }
}
writeFileSync(new URL('../activation.js', import.meta.url), `export const activation = ${JSON.stringify(out)}\n`)
console.log(Object.keys(out).length, 'ok')
