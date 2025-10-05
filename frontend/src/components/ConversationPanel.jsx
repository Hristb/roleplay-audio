import React from 'react'

export default function ConversationPanel({messages=[]}){
  return (
    <aside style={{border:'1px solid #ddd', padding:12, borderRadius:6, maxWidth:640}}>
      <h3>Conversation</h3>
      <div>
        {messages.map((m, i) => (
          <div key={i} style={{marginBottom:8}}>
            <strong>{m.role}:</strong> <span>{m.text}</span>
          </div>
        ))}
      </div>
    </aside>
  )
}
