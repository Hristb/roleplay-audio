import fs from 'fs'
import path from 'path'
import sttService from '../services/stt.service.js'
import chatService from '../services/chat.service.js'
import ttsService from '../services/tts.service.js'

export async function processAudio(req, res){
  try{
    if(!req.file) return res.status(400).json({error:'No file'})
    // req.file.buffer or path depending on multer config
    const audioPath = req.file.path

    console.log('Received audio file:', audioPath)
    const text = await sttService.transcribe(audioPath)
    const reply = await chatService.chatWithPersona(text)
    const ttsUrl = await ttsService.synthesize(reply)

    // responder con estructura simple
    res.json({text, reply, ttsUrl})
  }catch(err){
    console.error(err)
    res.status(500).json({error: err.message})
  }
}
