import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import voiceRoutes from './routes/voice.routes.js'
import { initLogger } from './utils/logger.js'
import path from 'path'
import fs from 'fs'

dotenv.config()
const app = express()
const port = process.env.PORT || 3000

initLogger()

// Middleware
app.use(cors({ origin: process.env.VITE_ORIGIN || 'http://localhost:5173' }))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Ensure tmp folder exists and serve it
const tmpDir = path.join(process.cwd(), 'backend', 'tmp')
if(!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true })
app.use('/tmp', express.static(tmpDir))

// Health route for quick checks
app.get('/health', (req, res) => res.json({ ok: true, time: Date.now() }))

app.use('/voice', voiceRoutes)

app.listen(port, ()=>{
  console.log(`backend listening on ${port}`)
})
