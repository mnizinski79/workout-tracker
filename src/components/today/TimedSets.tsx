import { useRef, useState } from 'react'
import { Check, Timer } from '@phosphor-icons/react'
import { useStore } from '../../store/index'
import type { SetEntry } from '../../domain/types'
import { TimerModal } from './TimerModal'

interface TimedSetsProps {
  date: string
  exId: string
  name: string
  sets: SetEntry[]
  seconds: number
}

export function TimedSets({ date, exId, name, sets, seconds }: TimedSetsProps) {
  const toggleSetDone = useStore((s) => s.toggleSetDone)
  const [runningSet, setRunningSet] = useState<number | null>(null)
  const audioRef = useRef<AudioContext | null>(null)

  const nextOpen = sets.findIndex((s) => !s.d)

  const start = () => {
    // Created inside the tap so iOS allows the end-of-timer sound.
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    audioRef.current ??= new Ctx()
    void audioRef.current.resume()
    setRunningSet(nextOpen)
  }

  return (
    <>
      <div className="sets">
        {sets.map((set, i) => (
          <div className="cell" key={i}>
            <label>Set {i + 1}</label>
            <button
              className={`chk${set.d ? ' on' : ''}`}
              aria-pressed={set.d}
              aria-label={`Set ${i + 1} done`}
              onClick={() => toggleSetDone(date, exId, i)}
            >
              <Check size={16} weight="bold" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
      <button className="btn ghost timer-start" onClick={start}>
        <Timer size={18} weight="bold" aria-hidden="true" /> Start {seconds} sec timer
      </button>
      {runningSet !== null && (
        <TimerModal
          title={runningSet >= 0 ? `${name} · Set ${runningSet + 1}` : name}
          seconds={seconds}
          audio={audioRef.current}
          onFinish={() => runningSet >= 0 && !sets[runningSet]?.d && toggleSetDone(date, exId, runningSet)}
          onClose={() => setRunningSet(null)}
        />
      )}
    </>
  )
}
