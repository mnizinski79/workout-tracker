import { useState } from 'react'
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { useStore } from '../../store/index'
import { blankDay, weekDayDate, dateToWkKey } from '../../domain/types'
import { protTotal, nextUp } from '../../domain/protein'
import { KIND_LABEL } from '../../domain/exercise'
import type { ExerciseKind } from '../../domain/exercise'
import { ExerciseCard } from './ExerciseCard'
import { WarmUpSection } from './WarmUpSection'
import { CoolDownSection } from './CoolDownSection'
import { EveryDaySection } from './EveryDaySection'
import { PhotoCard } from './PhotoCard'

interface TodayProps {
  date: string
  onDateChange: (date: string) => void
  onPhotoOpen: (photoId: string, date: string) => void
}

const KIND_OPTIONS: [ExerciseKind, string][] = [
  ['weights', 'Reps with a weight you adjust'],
  ['bodyweight', 'Reps only, no weight'],
  ['timed', 'A hold with a countdown timer'],
]

const WK_OPTIONS: [string, string][] = [
  ['tue', 'Tue'],
  ['wed', 'Wed'],
  ['thu', 'Thu'],
  ['rest', 'Rest'],
]

export function Today({ date, onDateChange, onPhotoOpen }: TodayProps) {
  const days = useStore((s) => s.days)
  const target = useStore((s) => s.target)
  const plan = useStore((s) => s.plan)
  const addProteinItem = useStore((s) => s.addProteinItem)
  const addExercise = useStore((s) => s.addExercise)
  const reorderExercises = useStore((s) => s.reorderExercises)
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const [editMode, setEditMode] = useState(false)
  const [picking, setPicking] = useState(false)

  const day = days[date] ?? blankDay()
  const k = dateToWkKey(date)
  const W = k !== 'rest' ? plan[k] : null

  // Session summary stats
  let totalSets = 0, doneSets = 0
  if (W) {
    W.ex.forEach((e) => {
      const x = day.ex[e.id]
      totalSets += x ? x.sets.length : e.sets
      if (x) doneSets += x.sets.filter((s) => s.d).length
    })
  }

  const t = protTotal(day)
  const pct = Math.min(100, (t / target) * 100)
  const goalHit = t >= target
  const nudge = nextUp(day)

  return (
    <main>
      {/* Day selector — navigates to that day's calendar date */}
      <div className="seg" role="group" aria-label="Select workout day">
        {WK_OPTIONS.map(([id, label]) => {
          const on = k === id
          return (
            <button
              key={id}
              className={on ? 'on' : undefined}
              aria-pressed={on}
              onClick={() => onDateChange(weekDayDate(id))}
            >
              {label}
            </button>
          )
        })}
      </div>

      {/* Session summary / rest day card */}
      {W ? (
        <section className="card">
          <div className="row">
            <div>
              <h2>{W.name}</h2>
              <div className="meta">{W.sub}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="big">
                {doneSets}
                <small>/{totalSets} sets</small>
              </div>
              <button
                className="btn ghost"
                style={{ minHeight: 32, padding: '0 10px', fontSize: 13 }}
                onClick={() => {
                  setEditMode((v) => !v)
                  setPicking(false)
                }}
              >
                {editMode ? 'Done' : 'Edit'}
              </button>
            </div>
          </div>
          <div
            className={`bar${doneSets === totalSets && totalSets > 0 ? ' good' : ''}`}
            style={{ marginTop: 12 }}
          >
            <i style={{ width: totalSets ? `${(doneSets / totalSets) * 100}%` : '0%' }} />
          </div>
        </section>
      ) : (
        <section className="card">
          <h2>Rest day</h2>
          <div className="meta">No lifting planned. The evening bike ride, sit-ups and push-ups still count.</div>
        </section>
      )}

      {/* Protein nudge */}
      <section className={`card${goalHit ? ' done' : ''}`}>
        <h3>Protein reminder</h3>
        <div className="big">
          {Math.round(t)} <small>{goalHit ? `of ${target} g, goal hit` : `of ${target} g so far`}</small>
        </div>
        <div className={`bar${goalHit ? ' good' : ''}`} style={{ marginTop: 8 }}>
          <i style={{ width: `${pct}%` }} />
        </div>
        {!goalHit && (
          <>
            <div className="meta" style={{ marginTop: 8 }}>
              Aim for 25–40 g at each meal. Tap to log a quick pick:
            </div>
            <div className="chips">
              {nudge.map((f) => (
                <button
                  key={f.id}
                  className="chip"
                  onClick={() =>
                    addProteinItem(date, {
                      id: `${Date.now()}-${f.id}`,
                      fid: f.id,
                      n: f.n,
                      g: f.g,
                    })
                  }
                >
                  {f.n} <b>+{f.g} g</b>
                </button>
              ))}
            </div>
          </>
        )}
      </section>

      {W && <WarmUpSection date={date} />}
      {W && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          modifiers={[restrictToVerticalAxis]}
          onDragEnd={(e) => {
            if (e.over && e.active.id !== e.over.id) {
              reorderExercises(k!, String(e.active.id), String(e.over.id))
            }
          }}
        >
          <SortableContext items={W.ex.map((ex) => ex.id)} strategy={verticalListSortingStrategy}>
            {W.ex.map((ex) => (
              <ExerciseCard key={ex.id} date={date} exercise={ex} editMode={editMode} wkKey={k!} />
            ))}
          </SortableContext>
        </DndContext>
      )}
      {W && editMode && !picking && (
        <button
          className="btn ghost"
          style={{ width: '100%', marginBottom: 8 }}
          onClick={() => setPicking(true)}
        >
          + Add exercise
        </button>
      )}
      {W && editMode && picking && (
        <section className="card">
          <h3>What kind of exercise?</h3>
          <div className="kind-picker">
            {KIND_OPTIONS.map(([kind, hint]) => (
              <button
                key={kind}
                className="kind-opt"
                onClick={() => {
                  addExercise(k!, kind)
                  setPicking(false)
                }}
              >
                <b>{KIND_LABEL[kind]}</b>
                <span>{hint}</span>
              </button>
            ))}
          </div>
          <button className="btn ghost" style={{ width: '100%', marginTop: 8 }} onClick={() => setPicking(false)}>
            Cancel
          </button>
        </section>
      )}
      {W && !editMode && (
        <div className="meta" style={{ padding: '0 4px' }}>
          Tap the check to log the top rep target, or type your reps first.
        </div>
      )}
      {W && <CoolDownSection date={date} />}

      <PhotoCard date={date} onPhotoOpen={onPhotoOpen} />
      <EveryDaySection date={date} />
    </main>
  )
}
