import * as Tone from 'tone'

const players = {}
let _startTime = null
let _rate = 1

export async function loadSong(songData) {
  await Tone.start()
  Object.values(players).forEach(p => p.dispose())

  const loadPromises = Object.entries(songData.stems).map(([name, url]) => {
    return new Promise((resolve) => {
      players[name] = new Tone.Player({
        url,
        onload: resolve,
      }).toDestination()
    })
  })

  await Promise.all(loadPromises)
  console.log('✅ Stems cargados')
}

export function playSong() {
  const now = Tone.now()
  _startTime = now
  Object.values(players).forEach(p => {
    p.playbackRate = _rate
    p.start(now)
  })
}

export function stopSong() {
  // Detenemos cada player individualmente
  Object.values(players).forEach(p => {
    if (p.state === "started") {
      p.stop();
    }
  });
  
  // 🎯 IMPORTANTE: Reseteamos el transporte de Tone.js por si acaso
  Tone.Transport.stop();
  Tone.Transport.cancel(); 
  
  _startTime = null;
  console.log('🛑 Audio detenido y transporte reseteado');
}

export function setVolume(stemName, value) {
  if (players[stemName]) {
    players[stemName].volume.value = value === 0 ? -Infinity : Tone.gainToDb(value)
  }
}

export function setMute(stemName, muted) {
  if (players[stemName]) {
    players[stemName].mute = muted
  }
}

export function setPlaybackRate(rate) {
  _rate = rate
  Object.values(players).forEach(p => {
    p.playbackRate = rate
  })
}

// Devuelve el tiempo real de la canción en segundos (corregido por rate)
export function getSongTime() {
  if (_startTime === null) return -1
  const elapsed = Tone.now() - _startTime
  return elapsed * _rate
}