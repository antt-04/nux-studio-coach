import { useState, useEffect } from 'react'
import { loadSong, playSong, stopSong, setVolume, setMute, setPlaybackRate } from '../../engine/audioEngine'
import './StemMixer.css'

const TEST_SONG = {
  title: 'Test Song',
  bpm: 120,
  stems: {
    drums: '/songs/song-01/drums.wav',
    bass: '/songs/song-01/bass.wav',
    other: '/songs/song-01/others.wav',
    vocals: '/songs/song-01/vocals.wav',
  }
}

const STEM_LABELS = {
  drums: '🥁 Batería',
  bass: '🎸 Bajo',
  other: '🎹 Música',
  vocals: '🎤 Voz',
}

// Añadimos la prop 'externalPlaying' para sincronizar con App.jsx
function StemMixer({ onPlayChange, externalPlaying }) {
  const [loaded, setLoaded] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [loading, setLoading] = useState(false)
  const [volumes, setVolumes] = useState({ drums: 1, bass: 1, other: 1, vocals: 1 })
  const [mutes, setMutes] = useState({ drums: false, bass: false, other: false, vocals: false })
  const [rate, setRate] = useState(1)

  // 🎯 FIX: Si el padre para la música (App.jsx -> playing: false), 
  // nosotros reseteamos el estado interno del botón.
  useEffect(() => {
    if (externalPlaying === false && playing === true) {
      setPlaying(false)
    }
  }, [externalPlaying, playing])

  async function handleLoad() {
    setLoading(true)
    try {
      await loadSong(TEST_SONG)
      setLoaded(true)
    } catch (err) {
      console.error("Error cargando stems:", err)
    } finally {
      setLoading(false)
    }
  }

  function handlePlayStop() {
    if (playing) {
      stopSong()
      setPlaying(false)
      onPlayChange(false, null)
    } else {
      // Usamos performance.now() o Date.now() / 1000 para sincronizar el inicio
      const now = Date.now() / 1000
      playSong()
      setPlaying(true)
      onPlayChange(true, now)
    }
  }

  function handleVolume(stem, value) {
    const val = parseFloat(value)
    setVolumes(prev => ({ ...prev, [stem]: val }))
    setVolume(stem, val)
  }

  function handleMute(stem) {
    const newMute = !mutes[stem]
    setMutes(prev => ({ ...prev, [stem]: newMute }))
    setMute(stem, newMute)
  }

  function handleRate(newRate) {
    setRate(newRate)
    setPlaybackRate(newRate)
  }

  return (
    <div className="mixer">
      <h2>🎛️ Stem Mixer</h2>

      {!loaded ? (
        <button className="btn-primary" onClick={handleLoad} disabled={loading}>
          {loading ? 'Cargando stems...' : 'Cargar canción'}
        </button>
      ) : (
        <>
          <div className="stems-grid">
            {Object.keys(STEM_LABELS).map(stem => (
              <div key={stem} className={`stem-channel ${mutes[stem] ? 'muted' : ''}`}>
                <span className="stem-label">{STEM_LABELS[stem]}</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={volumes[stem] || 0}
                  onChange={e => handleVolume(stem, e.target.value)}
                  className="volume-slider"
                />
                <span className="volume-value">{Math.round((volumes[stem] || 0) * 100)}%</span>
                <button
                  className={`btn-mute ${mutes[stem] ? 'active' : ''}`}
                  onClick={() => handleMute(stem)}
                >
                  {mutes[stem] ? '🔇' : '🔊'}
                </button>
              </div>
            ))}
          </div>

          <div className="playback-controls">
            <div className="speed-controls">
              <span>Velocidad:</span>
              {[0.5, 0.75, 1].map(r => (
                <button
                  key={r}
                  className={`btn-speed ${rate === r ? 'active' : ''}`}
                  onClick={() => handleRate(r)}
                >
                  {r * 100}%
                </button>
              ))}
            </div>
            <button className="btn-play" onClick={handlePlayStop}>
              {playing ? '⏹ Stop' : '▶ Play'}
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default StemMixer