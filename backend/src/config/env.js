import dotenv from 'dotenv'

export function loadEnv(){
  dotenv.config()
  return {
    PORT: process.env.PORT || 3000,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY
  }
}
