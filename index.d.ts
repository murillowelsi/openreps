export interface Exercise {
  id: string
  name: { en: string; pt: string }
  /** one or two sentences about the exercise */
  description: { en: string; pt: string }
  category: string
  equipment: string | null
  level: string
  mechanic: string | null
  force: string | null
  primaryMuscles: string[]
  secondaryMuscles: string[]
  /** steps. The Portuguese is a shorter version, so the two lists can differ in length. */
  instructions: { en: string[]; pt: string[] }
  /** id in free-exercise-db, or null when the text is our own */
  sourceId: string | null
}
/** full: 960px loop. small: 480px loop. still: 480px first frame. */
export type MediaSize = 'full' | 'small' | 'still'
/** male is the default. Both figures have every exercise. */
export type Figure = 'male' | 'female'
export interface MuscleActivation {
  name: { en: string; pt: string }
  /** the matching value of primaryMuscles, or null when there is none */
  group: string | null
  /** highest value of `curve` */
  peak: number
  /** % of the muscle's maximum at 11 moments, from the start to the end of the effort */
  curve: number[]
  /** the same 11 moments for each fiber bundle, from one edge of the muscle to the other */
  fibers: number[][]
}
/** Model estimate, not a measurement. `load` is in kg, both hands together. */
export interface Activation {
  load: number
  muscles: MuscleActivation[]
}
export const exercises: Exercise[]
/** estimated effort of each muscle, by exercise id. Only some exercises have it. */
export const activation: Record<string, Activation | undefined>
/** ids that have each figure */
export const figures: Record<'male' | 'female', string[]>
export function getExercise(id: string): Exercise | undefined
export function searchExercises(query?: string, filters?: { muscle?: string; equipment?: string }): Exercise[]
export function getMediaUrl(id: string, options: { baseUrl: string; size?: MediaSize; figure?: Figure }): string
/** 20 values for an SVG feColorMatrix that recolors the highlighted muscles of the figures. Takes #rrggbb. */
export function highlightMatrix(color: string): number[]
