import express from 'express'
import upload from '../middleware/uploadAudio.js'
import { processAudio } from '../controllers/voice.controller.js'

const router = express.Router()

router.post('/process', upload.single('file'), processAudio)

export default router
