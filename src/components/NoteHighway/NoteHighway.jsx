import { useEffect, useRef, useState } from 'react'
import { getSongTime } from '../../engine/audioEngine'
import './NoteHighway.css'

const LANES = [
  { name: 'Kick', color: '#f97316', key: 'f' },
  { name: 'Snare', color: '#a78bfa', key: 'j' },
  { name: 'Hi-Hat', color: '#34d399', key: 'k' },
]

const HIT_POSITION = 0.85
const HIT_WINDOW = 0.08
const LATE_WINDOW = 0.15

function getFeedbackLabel(diff) {
  const abs = Math.abs(diff)
  if (abs < HIT_WINDOW) return { label: 'PERFECT', color: '#34d399' }
  if (diff < 0) return { label: 'EARLY', color: '#facc15' }
  return { label: 'LATE', color: '#f97316' }
}

function NoteHighway({ songData, playing, startTime, rate }) {
  const canvasRef = useRef(null)
  const animFrameRef = useRef(null)
  const [feedback, setFeedback] = useState(null)
  const [score, setScore] = useState(0)
  const notesRef = useRef([])

  useEffect(() => {
    if (songData) {
      notesRef.current = songData.notes.map(n => ({ ...n, hit: false }))
      setScore(0)
    }
  }, [songData])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    function draw() {
      const now = playing ? getSongTime() : -1
      const W = canvas.width
      const H = canvas.height
      const laneW = W / LANES.length

      ctx.fillStyle = '#0a0a0f'
      ctx.fillRect(0, 0, W, H)

      LANES.forEach((lane, i) => {
        ctx.strokeStyle = '#1e1e3a'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(i * laneW, 0)
        ctx.lineTo(i * laneW, H)
        ctx.stroke()

        ctx.fillStyle = lane.color
        ctx.font = 'bold 13px Segoe UI'
        ctx.textAlign = 'center'
        ctx.fillText(`${lane.name} [${lane.key.toUpperCase()}]`, i * laneW + laneW / 2, 24)
      })

      const hitY = H * HIT_POSITION
      ctx.strokeStyle = '#ffffff33'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(0, hitY)
      ctx.lineTo(W, hitY)
      ctx.stroke()

      if (playing && songData) {
        const SPEED = 300 * rate
        notesRef.current.forEach(note => {
          if (note.hit) return
          const timeUntil = note.time - now
          const y = hitY + timeUntil * SPEED
          if (y < -30 || y > H + 30) return

          const x = note.lane * laneW + laneW / 2
          const radius = note.type === 'accent' ? 22 : note.type === 'ghost' ? 12 : 17

          ctx.shadowColor = LANES[note.lane].color
          ctx.shadowBlur = note.type === 'accent' ? 20 : 8

          ctx.beginPath()
          ctx.arc(x, y, radius, 0, Math.PI * 2)
          ctx.fillStyle = LANES[note.lane].color
          ctx.fill()

          if (note.type === 'accent') {
            ctx.strokeStyle = '#ffffff'
            ctx.lineWidth = 2
            ctx.stroke()
          }

          ctx.shadowBlur = 0
        })
      }

      animFrameRef.current = requestAnimationFrame(draw)
    }

    draw()
    return () => cancelAnimationFrame(animFrameRef.current)
  }, [playing, startTime, songData, rate])

  useEffect(() => {
    function handleKey(e) {
      if (!playing) return
      const laneIndex = LANES.findIndex(l => l.key === e.key.toLowerCase())
      if (laneIndex === -1) return

      const now = getSongTime()
      const candidate = notesRef.current
        .filter(n => !n.hit && n.lane === laneIndex)
        .sort((a, b) => Math.abs(a.time - now) - Math.abs(b.time - now))[0]

      if (!candidate) return
      const diff = now - candidate.time
      if (Math.abs(diff) > LATE_WINDOW) return

      candidate.hit = true
      const fb = getFeedbackLabel(diff)
      setFeedback(fb)
      setScore(s => s + (fb.label === 'PERFECT' ? 100 : 50))
      setTimeout(() => setFeedback(null), 600)
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [playing, startTime, rate])

  return (
    <div className="highway-wrapper">
      <div className="score-display">Score: {score}</div>
      {feedback && (
        <div className="feedback-label" style={{ color: feedback.color }}>
          {feedback.label}
        </div>
      )}
      <canvas ref={canvasRef} width={480} height={600} className="highway-canvas" />
      <div className="key-hints">
        {LANES.map(lane => (
          <div key={lane.name} className="key-hint" style={{ borderColor: lane.color }}>
            <span className="key-badge" style={{ background: lane.color }}>{lane.key.toUpperCase()}</span>
            <span>{lane.name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default NoteHighway