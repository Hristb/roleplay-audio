import {useState, useRef} from 'react'

export default function useRecorder(){
  const [recording, setRecording] = useState(false)
  const mediaRecorderRef = useRef(null)
  const chunksRef = useRef([])
  const [audioBlob, setAudioBlob] = useState(null)

  async function start(){
    const stream = await navigator.mediaDevices.getUserMedia({audio:true})
    mediaRecorderRef.current = new MediaRecorder(stream)
    chunksRef.current = []
    mediaRecorderRef.current.ondataavailable = e => chunksRef.current.push(e.data)
    mediaRecorderRef.current.start()
    setRecording(true)
  }

  function stop(){
    return new Promise(resolve => {
      if(!mediaRecorderRef.current) return resolve()
      mediaRecorderRef.current.onstop = ()=>{
        const blob = new Blob(chunksRef.current, {type:'audio/webm'})
        console.log('Recorder stopped, blob size:', blob.size, 'chunks:', chunksRef.current.length)
        setAudioBlob(blob)
        setRecording(false)
        resolve(blob)
      }
      mediaRecorderRef.current.stop()
    })
  }

  function clear(){
    setAudioBlob(null)
  }

  return {recording, start, stop, audioBlob, clear}
}
