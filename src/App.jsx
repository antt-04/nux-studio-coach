import { useState, useEffect } from 'react'
import StemMixer from './components/StemMixer/StemMixer'
import NoteHighway from './components/NoteHighway/NoteHighway'
import JsonGenerator from './components/JsonGenerator/JsonGenerator'
import { stopSong } from './engine/audioEngine' // Sin el .js si usas Vite, pero con la ruta relativa correctaimport './App.css'

function App() {
  const [playing, setPlaying] = useState(false)
  const [startTime, setStartTime] = useState(null)
  const [songData, setSongData] = useState(null)
  const [rate, setRate] = useState(1)

  useEffect(() => {
    fetch('/songs/song-01/song.json')
      .then(r => r.json())
      .then(data => setSongData(data))
  }, [])

  function handlePlayChange(isPlaying, time) {
    setPlaying(isPlaying)
    setStartTime(time)
  }

  function handleRateChange(newRate) {
    setRate(newRate)
  }function handleJsonGenerated(notes) {
    // 1. Parar el motor de audio radicalmente
    stopSong(); 
    
    // 2. Limpiar estados de tiempo
    setPlaying(false);
    setStartTime(null);

    // 3. Actualizar los datos de la canción
    setSongData(prev => ({
      ...prev,
      notes: notes // Aquí inyectamos las nuevas notas generadas
    }));

    console.log("✅ Sistema reseteado con nuevas notas");
  }

  return (
    <div className="app">
      <header><h1>🥁 NUX Studio Coach</h1></header>
      <main className="main-layout">
        <NoteHighway 
          songData={songData} 
          playing={playing} 
          startTime={startTime} 
          rate={rate} 
        />
        <div className="right-panel">
          <StemMixer 
            onPlayChange={handlePlayChange} 
            onRateChange={handleRateChange}
            externalPlaying={playing} // 👈 AÑADIR ESTA PROP
          />
          <JsonGenerator onJsonGenerated={handleJsonGenerated} />
        </div>
      </main>
    </div>
  );
}
export default App