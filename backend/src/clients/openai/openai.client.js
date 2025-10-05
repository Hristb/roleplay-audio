import { OpenAI } from 'openai'

let client = null

export default function openaiClient(){
  if(client) return client

  const apiKey = process.env.OPENAI_API_KEY
  if(!apiKey){
    console.warn('OPENAI_API_KEY no está configurada. STT/Chat usarán placeholders.')
    client = null
    return null
  }

  client = new OpenAI({ apiKey })
  return client
}
