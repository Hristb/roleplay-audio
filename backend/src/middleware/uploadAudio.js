import multer from 'multer'
import path from 'path'

const storage = multer.diskStorage({
  destination: (req,file,cb)=> cb(null, path.join(process.cwd(),'tmp')),
  filename: (req,file,cb)=> cb(null, `${Date.now()}-${file.originalname}`)
})

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req,file,cb)=>{
    // aceptamos audio/*
    if(file.mimetype && file.mimetype.startsWith('audio')) cb(null, true)
    else cb(new Error('Invalid file type'))
  }
})

export default upload
