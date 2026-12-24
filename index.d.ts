export interface Exercise {
  id: string
  name: { en: string; pt: string }
  category: string
  equipment: string | null
  level: string
  mechanic: string | null
  force: string | null
  primaryMuscles: string[]
  secondaryMuscles: string[]
  instructions: { en: string[] }
  /** id in free-exercise-db, or null when the text is our own */
  sourceId: string | null
}
/** full: 960px loop. small: 480px loop. still: 480px first frame. */
export type MediaSize = 'full' | 'small' | 'still'
export const exercises: Exercise[]
export function getExercise(id: string): Exercise | undefined
export function searchExercises(query?: string, filters?: { muscle?: string; equipment?: string }): Exercise[]
export function getMediaUrl(id: string, options: { baseUrl: string; size?: MediaSize }): string
