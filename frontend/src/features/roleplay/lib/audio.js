// utilidades simples para audio en el navegador

export async function blobToBase64(blob){
  return new Promise((res, rej)=>{
    const reader = new FileReader()
    reader.onload = ()=> res(reader.result)
    reader.onerror = rej
    reader.readAsDataURL(blob)
  })
}

export function base64ToUrl(dataUrl){
  return dataUrl
}
