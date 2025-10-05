export function formatSeconds(s){
  const m = Math.floor(s/60).toString().padStart(2,'0')
  const sec = Math.floor(s%60).toString().padStart(2,'0')
  return `${m}:${sec}`
}
