import { exercises } from './data.js'

export { exercises }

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

export function getMediaUrl(id, { baseUrl, size = 'full' } = {}) {
  if (!byId.has(id)) throw new Error(`Unknown exercise: ${id}`)
  if (!Object.hasOwn(EXT, size)) throw new Error(`Unknown size: ${size}`)
  if (!baseUrl) throw new Error('baseUrl is required: the address where the media folder is hosted')
  return `${baseUrl.replace(/\/+$/, '')}/${size}/${id}.${EXT[size]}`
}
