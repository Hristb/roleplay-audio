import React from 'react'

export default function TopicsSidebar({topics=[], onSelect}){
  return (
    <nav style={{width:200}}>
      <h4>Topics</h4>
      <ul style={{listStyle:'none', paddingLeft:0}}>
        {topics.map((t, i) => (
          <li key={i}>
            <button onClick={()=>onSelect && onSelect(t)} style={{background:'transparent', border:0, textAlign:'left', padding:6}}>{t}</button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
