import { describe, it, expect } from 'vitest'
import { exerciseKind, timeTarget, stepTime, newExercise, TIME_MAX, TIME_MIN } from '../exercise'
import type { ExercisePlan } from '../types'

const plank: ExercisePlan = { id: 'plank', n: 'Plank', sets: 3, lo: 30, hi: 45, w: 0, nw: true, unit: 'sec' }
const squat: ExercisePlan = { id: 'squat', n: 'Squats', sets: 3, lo: 12, hi: 15, w: 0, inc: 5 }
const pushup: ExercisePlan = { id: 'pu', n: 'Push-ups', sets: 3, lo: 8, hi: 12, w: 0, nw: true }

describe('exerciseKind', () => {
  it('classifies the three types', () => {
    expect(exerciseKind(plank)).toBe('timed')
    expect(exerciseKind(squat)).toBe('weights')
    expect(exerciseKind(pushup)).toBe('bodyweight')
  })
})

describe('timeTarget', () => {
  it('uses the logged target when set', () => {
    expect(timeTarget({ w: 40 }, plank)).toBe(40)
  })
  it('falls back to the low end of the range when unset', () => {
    expect(timeTarget({ w: 0 }, plank)).toBe(30)
  })
})

describe('stepTime', () => {
  it('moves in 5 second steps', () => {
    expect(stepTime(30, 1)).toBe(35)
    expect(stepTime(30, -1)).toBe(25)
  })
  it('clamps to the min and max', () => {
    expect(stepTime(TIME_MIN, -1)).toBe(TIME_MIN)
    expect(stepTime(TIME_MAX, 1)).toBe(TIME_MAX)
  })
})

describe('newExercise', () => {
  it('builds each kind so that it classifies back to itself', () => {
    expect(exerciseKind(newExercise('weights', 'a'))).toBe('weights')
    expect(exerciseKind(newExercise('bodyweight', 'b'))).toBe('bodyweight')
    expect(exerciseKind(newExercise('timed', 'c'))).toBe('timed')
  })
  it('gives timed exercises a starting target', () => {
    expect(newExercise('timed', 'c').w).toBe(30)
  })
})
