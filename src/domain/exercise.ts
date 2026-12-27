import type { ExerciseEntry, ExercisePlan } from './types'

export type ExerciseKind = 'weights' | 'bodyweight' | 'timed'

export const KIND_LABEL: Record<ExerciseKind, string> = {
  weights: 'Weights',
  bodyweight: 'Bodyweight',
  timed: 'Timed',
}

export const TIME_STEP = 5
export const TIME_MIN = 5
export const TIME_MAX = 600

export function exerciseKind(ex: ExercisePlan): ExerciseKind {
  if (ex.unit === 'sec') return 'timed'
  return ex.nw ? 'bodyweight' : 'weights'
}

export function timeTarget(entry: Pick<ExerciseEntry, 'w'>, ex: ExercisePlan): number {
  return entry.w > 0 ? entry.w : ex.lo
}

export function stepTime(current: number, direction: 1 | -1): number {
  return Math.min(TIME_MAX, Math.max(TIME_MIN, current + direction * TIME_STEP))
}

export function newExercise(kind: ExerciseKind, id: string): ExercisePlan {
  const base = { id, n: 'New exercise', sets: 3 }
  if (kind === 'timed') return { ...base, lo: 30, hi: 45, w: 30, nw: true, unit: 'sec' }
  if (kind === 'bodyweight') return { ...base, lo: 10, hi: 15, w: 0, nw: true }
  return { ...base, lo: 10, hi: 12, w: 0, inc: 5 }
}
