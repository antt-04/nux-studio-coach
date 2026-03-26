import { useState } from 'react'
import './JsonGenerator.css'

const SYSTEM_PROMPT = `Eres un experto en batería y musicología. Tu tarea es generar un array JSON de notas de batería basándote en la descripción del usuario.

Las notas tienen este formato exacto:
{ "id": NUMBER, "time": SECONDS, "lane": 0|1|2, "name": "Kick"|"Snare"|"Hi-Hat", "velocity": 0-127, "type": "accent"|"normal"|"ghost" }

Reglas:
- lane 0 = Kick, lane 1 = Snare, lane 2 = Hi-Hat
- accent = velocity > 100, normal = velocity 60-100, ghost = velocity < 60
- El BPM base es 90, por lo que cada tiempo dura 0.667 segundos
- Genera patrones de máximo 16 segundos de duración
- Genera patrones realistas de batería
- Responde SOLO con el array JSON, sin texto adicional, sin markdown, sin backticks`

function JsonGenerator({ onJsonGenerated }) {
  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [preview, setPreview] = useState(null)

  
  async function handleGenerate() {
    if (!prompt.trim()) return
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          max_tokens: 8000,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: prompt }
          ],
        }),
      })

      const data = await response.json()
      console.log('Respuesta Groq:', data)
      console.log('Texto recibido:', data.choices[0].message.content)

      if (!response.ok) {
        throw new Error(data.error?.message || 'Error en la API')
      }

      const text = data.choices[0].message.content.trim()
      const clean = text.replace(/```json|```/g, '').trim()
      const notes = JSON.parse(clean)
      setPreview(notes)
    } catch (err) {
      setError(`Error: ${err.message}`)
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  function handleApply() {
    if (preview) {
      onJsonGenerated(preview)
      setPreview(null)
      setPrompt('')
    }
  }

  return (
    <div className="json-generator">
      <h3>🤖 Generador de notas con IA</h3>
      <p className="generator-hint">Describe el patrón de batería que quieres practicar</p>

      <div className="generator-examples">
        <span>Ejemplos:</span>
        <button onClick={() => setPrompt('Patrón básico de rock a 90bpm durante 30 segundos con kick en 1 y 3, snare en 2 y 4, hi-hat constante')}>
          Rock básico
        </button>
        <button onClick={() => setPrompt('Patrón de funk a 90bpm de 30 segundos con ghost notes en hi-hat y kicks sincopados')}>
          Funk
        </button>
        <button onClick={() => setPrompt('Patrón de jazz a 90bpm de 30 segundos con hi-hat en swing y snare suave')}>
          Jazz
        </button>
      </div>

      <textarea
        className="generator-input"
        value={prompt}
        onChange={e => setPrompt(e.target.value)}
        placeholder="Ej: Patrón de rock básico a 90bpm durante 30 segundos..."
        rows={4}
      />

      <button
        className="btn-generate"
        onClick={handleGenerate}
        disabled={loading || !prompt.trim()}
      >
        {loading ? '⏳ Generando...' : '✨ Generar notas'}
      </button>

      {error && <p className="generator-error">{error}</p>}

      {preview && (
        <div className="generator-preview">
          <p>✅ Generadas <strong>{preview.length} notas</strong></p>
          <div className="preview-actions">
            <button className="btn-apply" onClick={handleApply}>
              Aplicar y jugar
            </button>
            <button className="btn-discard" onClick={() => setPreview(null)}>
              Descartar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default JsonGenerator