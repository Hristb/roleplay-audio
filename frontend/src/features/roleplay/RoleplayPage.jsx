import React, {useState} from 'react'
import AudioButton from '../../components/AudioButton'
import ConversationPanel from '../../components/ConversationPanel'
import useRecorder from './hooks/useRecorder'
import voiceChatApi from './services/voiceChatApi'

export default function RoleplayPage(){
  const [messages, setMessages] = useState([])
  const {recording, start, stop, audioBlob, clear} = useRecorder()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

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
      // Speak assistant reply using browser TTS (fallback quick test)
      if(typeof window !== 'undefined' && window.speechSynthesis){
        try{
          const utter = new SpeechSynthesisUtterance(assistantText)
          // optional voice selection or rate/pitch
          utter.rate = 1
          utter.pitch = 1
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
          <AudioButton onClick={()=> recording ? stop().then(handleSend) : start()} recording={recording}>
            {loading ? 'Sending...' : recording? 'Stop & Send' : 'Record'}
          </AudioButton>
        </div>
        {error && <div style={{color:'red', marginTop:10}}>Error: {error}</div>}
        {audioBlob && <div style={{marginTop:8}}>Audio ready — size: {Math.round(audioBlob.size/1024)} KB</div>}
      </div>
      <aside>
        <h4>Actions</h4>
        <p>Opciones y controles</p>
      </aside>
    </div>
  )
}
