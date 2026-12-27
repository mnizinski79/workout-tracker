import { useEffect, useRef, useState } from 'react'

interface TimerModalProps {
  title: string
  seconds: number
  audio: AudioContext | null
  onFinish?: () => void
  onClose: () => void
}

function ding(ctx: AudioContext | null) {
  if (!ctx) return
  const play = (freq: number, at: number) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + at)
    gain.gain.exponentialRampToValueAtTime(0.5, ctx.currentTime + at + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + 1.2)
    osc.connect(gain).connect(ctx.destination)
    osc.start(ctx.currentTime + at)
    osc.stop(ctx.currentTime + at + 1.3)
  }
  play(880, 0)
  play(1318, 0.25)
}

function fmt(total: number) {
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export function TimerModal({ title, seconds, audio, onFinish, onClose }: TimerModalProps) {
  const [remaining, setRemaining] = useState(seconds)
  const [paused, setPaused] = useState(false)
  const endRef = useRef(Date.now() + seconds * 1000)
  const pausedLeftRef = useRef(seconds * 1000)
  const finished = remaining <= 0
  const onFinishRef = useRef(onFinish)
  onFinishRef.current = onFinish

  useEffect(() => {
    if (paused || finished) return
    endRef.current = Date.now() + pausedLeftRef.current
    const id = setInterval(() => {
      const left = endRef.current - Date.now()
      pausedLeftRef.current = Math.max(0, left)
      const secs = Math.max(0, Math.ceil(left / 1000))
      setRemaining(secs)
      if (secs <= 0) {
        clearInterval(id)
        ding(audio)
        onFinishRef.current?.()
        navigator.vibrate?.([200, 100, 200])
      }
    }, 200)
    return () => clearInterval(id)
  }, [paused, finished, audio])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="timer-overlay" role="dialog" aria-modal="true" aria-label={`${title} timer`}>
      <div className="timer-box">
        <div className="timer-title">{title}</div>
        <div className="timer-time" role="timer" aria-live="off">
          {finished ? 'Time!' : fmt(remaining)}
        </div>
        <div className="timer-actions">
          {!finished && (
            <button className="btn ghost" onClick={() => setPaused((p) => !p)}>
              {paused ? 'Resume' : 'Pause'}
            </button>
          )}
          <button className="btn" onClick={onClose}>
            {finished ? 'Done' : 'Cancel'}
          </button>
        </div>
      </div>
    </div>
  )
}
