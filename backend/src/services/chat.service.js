import openaiClient from '../clients/openai/openai.client.js'

const SYSTEM_PROMPT = `Eres un asistente conversacional para un juego de roleplay. Responde en español de forma natural, breve y con tono amistoso. Mantén el contexto de la conversación cuando sea posible.`

const chatService = {
  async chatWithPersona(userText){
    const client = openaiClient()
    if(!client){
      return `Assistant reply to: ${userText}`
    }

    // Use Chat Completions (gpt-4o-mini or gpt-4o if available) or fallback to gpt-3.5-turbo
    const model = process.env.OPENAI_CHAT_MODEL || 'gpt-3.5-turbo'

    try{
      const resp = await client.chat.completions.create({
        model,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userText }
        ],
        max_tokens: 500
      })

      // SDK response shape: get the text from resp.choices[0].message.content or resp.output?
      // The OpenAI JS SDK v4 returns `resp.choices[0].message.content` for chat completions
      if(resp && resp.choices && resp.choices[0] && resp.choices[0].message && resp.choices[0].message.content){
        return resp.choices[0].message.content
      }

      // Fallback: if different response shape
      if(resp && resp.output && Array.isArray(resp.output) && resp.output[0] && resp.output[0].content){
        const contents = resp.output[0].content
        if(Array.isArray(contents)) return contents.map(c=>c.text||'').join('\n')
        return contents.text || ''
      }

      return `Assistant reply to: ${userText}`
    }catch(err){
      console.error('chatService openai error', err)
      return `Assistant reply to: ${userText}`
    }
  }
}

export default chatService
