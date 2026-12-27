import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useStore } from '../../store/index'
import { ensureEntry, sugg } from '../../domain/progression'
import { blankDay } from '../../domain/types'
import { exerciseKind, timeTarget, KIND_LABEL, TIME_MIN, TIME_MAX } from '../../domain/exercise'
import type { ExercisePlan } from '../../domain/types'
import { Stepper } from '../shared/Stepper'
import { SetGrid } from './SetGrid'
import { TimedSets } from './TimedSets'

interface ExerciseCardProps {
  date: string
  exercise: ExercisePlan
  editMode?: boolean
  wkKey?: string
}

export function ExerciseCard({ date, exercise, editMode, wkKey }: ExerciseCardProps) {
  const days = useStore((s) => s.days)
  const adjustWeight = useStore((s) => s.adjustWeight)
  const adjustTime = useStore((s) => s.adjustTime)
  const adjustSetCount = useStore((s) => s.adjustSetCount)
  const updateExerciseName = useStore((s) => s.updateExerciseName)
  const removeExercise = useStore((s) => s.removeExercise)

  const day = days[date] ?? blankDay()
  const entry = ensureEntry(day, days, date, exercise)
  const sg = sugg(days, date, exercise)

  const doneSets = entry.sets.filter((s) => s.d)
  const allDone = doneSets.length === entry.sets.length && entry.sets.length > 0
  const allHit = allDone && doneSets.every((s) => Number(s.r) >= exercise.hi)
  const hasEntry = !!days[date]?.ex[exercise.id]
  const kind = exerciseKind(exercise)
  const target = timeTarget(entry, exercise)

  let tip: string | null = null
  if (kind === 'timed') {
    if (allDone && target >= exercise.hi) tip = 'Top of the range on every set. Try a longer hold next time.'
  } else if (hasEntry && allHit && !exercise.nw && exercise.inc) {
    tip = `Hit ${exercise.hi} on every set. Next time: ${entry.w + exercise.inc} lb.`
  } else if (!hasEntry && sg.up && exercise.inc) {
    tip = `Going up ${exercise.inc} lb because you hit ${exercise.hi} on every set last time.`
  } else if (sg.last && !allDone && !exercise.nw) {
    const lr = sg.last.sets
      .filter((s) => s.d)
      .map((s) => s.r)
      .join(', ')
    tip = `Last time: ${sg.last.w ? sg.last.w + ' lb × ' : 'bodyweight × '}${lr}`
  } else if (exercise.nw && allHit) {
    tip = `Top of the range on every set. Try more ${exercise.unit ?? 'reps'} next time.`
  }

  const cardClass = `card${allDone ? ' done' : ''}`

  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: exercise.id, disabled: !editMode })
  const dragStyle = {
    transform: CSS.Transform.toString(transform),
    transition,
    position: 'relative' as const,
    zIndex: isDragging ? 1 : undefined,
    opacity: isDragging ? 0.85 : undefined,
  }

  return (
    <section className={cardClass} ref={setNodeRef} style={dragStyle}>
      <div className="row">
        {editMode && (
          <button
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            aria-label={`Reorder ${exercise.n}`}
            style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: 20, cursor: 'grab', padding: '0 10px 0 0', lineHeight: 1, touchAction: 'none' }}
          >
            ⠿
          </button>
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          {editMode ? (
            <input
              defaultValue={exercise.n}
              onBlur={(e) => wkKey && updateExerciseName(wkKey, exercise.id, e.target.value)}
              style={{ width: '100%', fontSize: 17, fontWeight: 700, background: 'transparent', border: 'none', borderBottom: '1px solid var(--accent)', color: 'inherit', padding: '2px 0', outline: 'none' }}
            />
          ) : (
            <h2>{exercise.n}</h2>
          )}
          <div className="meta">
            {editMode && (
              <span className="tag" style={{ marginLeft: 0, marginRight: 6 }}>
                {KIND_LABEL[kind]}
              </span>
            )}
            {exercise.sets} sets × {exercise.lo}–{exercise.hi}
            {exercise.unit ? ' ' + exercise.unit : ' reps'}
            {exercise.note ? ` · ${exercise.note}` : ''}
          </div>
        </div>
        {editMode && wkKey ? (
          <button
            onClick={() => removeExercise(wkKey, exercise.id)}
            aria-label={`Remove ${exercise.n}`}
            style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: 22, cursor: 'pointer', padding: '0 4px', lineHeight: 1 }}
          >
            ×
          </button>
        ) : kind === 'timed' ? (
          <Stepper
            value={target}
            onDecrement={() => adjustTime(date, exercise.id, -1)}
            onIncrement={() => adjustTime(date, exercise.id, 1)}
            label="time"
            min={TIME_MIN}
            max={TIME_MAX}
            unit="sec"
          />
        ) : kind === 'weights' && (
          <Stepper
            value={entry.w}
            onDecrement={() => adjustWeight(date, exercise.id, -1)}
            onIncrement={() => adjustWeight(date, exercise.id, 1)}
            label="weight"
            min={0}
            max={999}
            unit="lbs"
          />
        )}
      </div>
      {!editMode && (
        <>
          <div className="row" style={{ marginTop: 10 }}>
            <span className="meta">Sets today</span>
            <Stepper
              value={entry.sets.length}
              onDecrement={() => adjustSetCount(date, exercise.id, -1)}
              onIncrement={() => adjustSetCount(date, exercise.id, 1)}
              label="set count"
              min={1}
              max={8}
              unit="sets"
            />
          </div>
          {kind === 'timed' ? (
            <TimedSets date={date} exId={exercise.id} name={exercise.n} sets={entry.sets} seconds={target} />
          ) : (
            <SetGrid date={date} exId={exercise.id} sets={entry.sets} />
          )}
          {tip && <div className="tip">{tip}</div>}
        </>
      )}
    </section>
  )
}
