const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000'

async function sendAudio(blob){
  const f = new FormData()
  f.append('file', blob, 'recording.webm')
  const resp = await fetch(`${API_BASE}/voice/process`, {method:'POST', body: f})
  if(!resp.ok) throw new Error('Network error')
  return resp.json()
}

export default { sendAudio }
