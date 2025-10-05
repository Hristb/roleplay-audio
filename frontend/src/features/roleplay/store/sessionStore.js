// simple store local para la sesión (placeholder)

let session = {messages: []}

export function getSession(){
  return session
}

export function pushMessage(m){
  session.messages.push(m)
}
