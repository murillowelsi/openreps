import { exercises } from './data.js'
import { figures } from './figures.js'
import { activation } from './activation.js'

export { exercises, figures, activation }

const byId = new Map(exercises.map((e) => [e.id, e]))
const plain = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export const getExercise = (id) => byId.get(id)

export function searchExercises(query = '', { muscle, equipment } = {}) {
  const words = plain(query).split(/\s+/).filter(Boolean)
  return exercises.filter((e) => {
    const text = plain(`${e.name.en} ${e.name.pt} ${e.id}`)
    return (
      words.every((w) => text.includes(w)) &&
      (!muscle || e.primaryMuscles.includes(muscle)) &&
      (!equipment || e.equipment === equipment)
    )
  })
}

const EXT = { full: 'webp', small: 'webp', still: 'png' }

export function getMediaUrl(id, { baseUrl, size = 'full', figure = 'classic' } = {}) {
  if (!byId.has(id)) throw new Error(`Unknown exercise: ${id}`)
  if (!Object.hasOwn(EXT, size)) throw new Error(`Unknown size: ${size}`)
  if (figure !== 'classic') {
    if (!Object.hasOwn(figures, figure)) throw new Error(`Unknown figure: ${figure}`)
    if (!figures[figure].includes(id)) throw new Error(`No ${figure} figure for: ${id}`)
  }
  if (!baseUrl) throw new Error('baseUrl is required: the address where the media folder is hosted')
  return `${baseUrl.replace(/\/+$/, '')}${figure === 'classic' ? '' : `/${figure}`}/${size}/${id}.${EXT[size]}`
}

const HIGHLIGHT = [0xc0, 0x30, 0x2a]

export function highlightMatrix(color) {
  if (!/^#[0-9a-f]{6}$/i.test(color)) throw new Error(`Use a color like #4ba9ff, not: ${color}`)
  const [r, g] = HIGHLIGHT
  const rows = [1, 3, 5].map((i) => {
    const k = (parseInt(color.slice(i, i + 2), 16) - g) / (r - g)
    return [k, 1 - k, 0, 0, 0]
  })
  return [...rows.flat(), 0, 0, 0, 1, 0]
}
