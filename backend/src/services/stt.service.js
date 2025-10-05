import fs from 'fs'
import path from 'path'
import ffmpeg from 'fluent-ffmpeg'
import ffmpegPath from 'ffmpeg-static'
import openaiClient from '../clients/openai/openai.client.js'

ffmpeg.setFfmpegPath(ffmpegPath)

const sttService = {
  async transcribe(filePath){
    const client = openaiClient()
    if(!client){
      // fallback placeholder
      return 'Transcribed text (placeholder)'
    }

    // Ensure file exists
    if(!fs.existsSync(filePath)) throw new Error('Audio file not found')

    // Convert to mp3 (or wav) because some APIs expect common formats
    const outName = `stt-${Date.now()}.mp3`
    const outPath = path.join(process.cwd(), 'backend', 'tmp', outName)

    await new Promise((resolve, reject)=>{
      ffmpeg(filePath)
        .audioCodec('libmp3lame')
        .format('mp3')
        .on('error', err => reject(err))
        .on('end', ()=> resolve())
        .save(outPath)
    })

    // Call OpenAI transcription endpoint via SDK
    const resp = await client.audio.transcriptions.create({
      file: fs.createReadStream(outPath),
      model: 'whisper-1'
    })

    // Cleanup converted file
    try{ fs.unlinkSync(outPath) }catch(e){/* ignore */}

    if(!resp || !resp.text) return ''
    return resp.text
  }
}

export default sttService
