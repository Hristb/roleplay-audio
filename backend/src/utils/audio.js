import fs from 'fs'

export function readFileAsBuffer(filePath){
  return fs.readFileSync(filePath)
}

export function saveTempAudio(buffer, name){
  const p = `tmp/${Date.now()}-${name}`
  fs.writeFileSync(p, buffer)
  return p
}
