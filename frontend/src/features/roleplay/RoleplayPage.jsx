import React, {useState, useEffect} from 'react'
import AudioButton from '../../components/AudioButton'
import ConversationPanel from '../../components/ConversationPanel'
import useRecorder from './hooks/useRecorder'
import voiceChatApi from './services/voiceChatApi'

export default function RoleplayPage(){
  const [messages, setMessages] = useState([])
  const {recording, start, stop, audioBlob, clear} = useRecorder()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [voices, setVoices] = useState([])
  const [selectedVoice, setSelectedVoice] = useState(null)

  useEffect(()=>{
    if(typeof window === 'undefined' || !window.speechSynthesis) return
    const load = ()=>{
      const v = window.speechSynthesis.getVoices()
      setVoices(v)
      if(!selectedVoice && v.length){
        // Prefer voices that are likely female by name or common female voice names (e.g. Zira)
        const femaleRegex = /zira|zira desktop|zira_mobile|maria|sofia|ana|valeria|lucia|clara|paola|female|woman/i
        let female = v.find(x => femaleRegex.test(x.name))
        if(!female){
          // try to pick a Spanish voice (often female on many systems)
          const spanish = v.find(x => /^es(-|$)/i.test(x.lang))
          female = spanish || v[0]
        }
        setSelectedVoice(female.name)
      }
    }
    load()
    window.speechSynthesis.onvoiceschanged = load
    return ()=> { window.speechSynthesis.onvoiceschanged = null }
  }, [])

  async function handleSend(){
    setError(null)
    if(!audioBlob) {
      setError('No se detectó audio. Revisa permisos de micrófono.')
      return
    }

    try{
      setLoading(true)
      const res = await voiceChatApi.sendAudio(audioBlob)
      const userText = res.text || '...'
      const assistantText = res.reply || res.text || '...'
      setMessages(m=>[...m, {role:'user', text: userText}, {role:'assistant', text: assistantText}])
      // Speak assistant reply using browser TTS (with selected voice)
      if(typeof window !== 'undefined' && window.speechSynthesis){
        try{
          const utter = new SpeechSynthesisUtterance(assistantText)
          utter.rate = 1
          utter.pitch = 1
          if(selectedVoice){
            const v = window.speechSynthesis.getVoices().find(x=>x.name === selectedVoice)
            if(v) utter.voice = v
          }
          window.speechSynthesis.cancel()
          window.speechSynthesis.speak(utter)
        }catch(e){
          console.warn('speechSynthesis error', e)
        }
      }
      clear()
    }catch(err){
      console.error('Error enviando audio:', err)
      setError(err.message || String(err))
    }finally{
      setLoading(false)
    }
  }

  return (
    <div style={{display:'grid', gridTemplateColumns: '1fr 320px', gap:20}}>
      <div>
        <ConversationPanel messages={messages} />
        <div style={{marginTop:12}}>
          <div style={{display:'flex', gap:8, alignItems:'center'}}>
            <AudioButton onClick={()=> recording ? stop().then(handleSend) : start()} recording={recording}>
              {loading ? 'Sending...' : recording? 'Stop & Send' : 'Record'}
            </AudioButton>
            <button
              onClick={()=>{
                if(!confirm('¿Limpiar conversación y reiniciar?')) return
                // cancel any speech currently playing
                if(typeof window !== 'undefined' && window.speechSynthesis){
                  try{ window.speechSynthesis.cancel() }catch(e){}
                }
                setMessages([])
                clear()
              }}
              style={{padding:'8px 12px', background:'#e6e6e6', borderRadius:6, border:'1px solid #ccc'}}
            >
              Clear & Reset
            </button>
          </div>
        </div>
        {error && <div style={{color:'red', marginTop:10}}>Error: {error}</div>}
        {audioBlob && <div style={{marginTop:8}}>Audio ready — size: {Math.round(audioBlob.size/1024)} KB</div>}
      </div>
      <aside>
        <h4>Actions</h4>
        <p>Opciones y controles</p>
        { typeof window !== 'undefined' && window.speechSynthesis && (
          <div style={{marginTop:12}}>
            <label style={{display:'block', fontSize:12, color:'#444', marginBottom:6}}>Voice</label>
            <select value={selectedVoice || ''} onChange={e=>setSelectedVoice(e.target.value)} style={{width:'100%'}}>
              {voices.map(v=> (
                <option key={v.name} value={v.name}>{v.name} — {v.lang}</option>
              ))}
            </select>
          </div>
        )}
      </aside>
    </div>
  )
}
