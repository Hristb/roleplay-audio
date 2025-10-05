import fs from 'fs'
import path from 'path'
import { exec } from 'child_process'

const tmpDir = path.join(process.cwd(), 'backend', 'tmp')

function runCommand(cmd){
  return new Promise((res, rej)=>{
    exec(cmd, { windowsHide:true }, (err, stdout, stderr)=>{
      if(err) return rej(err)
      res({ stdout, stderr })
    })
  })
}

const ttsService = {
  async synthesize(text){
    if(!text) return null
    // filename safe
    const name = `tts-${Date.now()}.wav`
    const outPath = path.join(tmpDir, name)

    // PowerShell command using SAPI.SpVoice to save WAV (Windows only)
    // This creates a COM object and saves to a file via a Stream
    const ps = `Add-Type -AssemblyName System.speech; $synth = New-Object -TypeName System.Speech.Synthesis.SpeechSynthesizer; $synth.SetOutputToWaveFile('${outPath}'); $synth.Speak([Console]::In.ReadToEnd()); $synth.SetOutputToDefaultAudioDevice();`

    try{
      // echo the text into powershell stdin
      const cmd = `powershell -Command -`
      const child = exec(cmd, { windowsHide:true }, (err, stdout, stderr)=>{})
      // write the powershell script then the text
      child.stdin.write(ps + "\n")
      child.stdin.write(text + "\n")
      child.stdin.end()

      // wait for file to be created (simple polling)
      const maxMs = 10000
      const start = Date.now()
      while(!fs.existsSync(outPath)){
        if(Date.now() - start > maxMs) throw new Error('TTS timeout')
        await new Promise(r=>setTimeout(r, 200))
      }

      // Return URL relative to /tmp
      return `/tmp/${name}`
    }catch(err){
      console.error('TTS error', err)
      return null
    }
  }
}

export default ttsService
