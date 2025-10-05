import React from 'react'

export default function AudioButton({onClick, children, recording}){
  return (
    <button onClick={onClick} style={{padding: '10px 16px', background: recording? '#d9534f' : '#2b8a3e', color:'#fff', border:'none', borderRadius:6}}>
      {children}
    </button>
  )
}
