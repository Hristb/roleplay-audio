// Placeholder client factory para OpenAI

export default function openaiClient(){
  const apiKey = process.env.OPENAI_API_KEY
  if(!apiKey) {
    console.warn('OPENAI_API_KEY no está configurada. Algunas funciones no funcionarán.')
  }
  return {
    // implementa wrappers según la SDK que uses
  }
}
