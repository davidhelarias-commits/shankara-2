import { useState } from 'react'

const tones = [['#6B1B34', '#C9788F'], ['#2A2A2D', '#8A8A92'], ['#8A2746', '#E3B7A0'], ['#4A3B32', '#D9B99B'], ['#531427', '#B86B82']]

// Shows the member's profile photo, or a coloured initial if there is none or it can't load.
export default function Avatar({ name = '?', size = 64, src }) {
  const [bad, setBad] = useState(false)
  if (src && !bad) return <img src={src} alt="" onError={() => setBad(true)} className="shrink-0 rounded-full object-cover shadow-sm" style={{ width: size, height: size }} />
  const i = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % tones.length
  const [a, b] = tones[i]
  return (
    <div className="grid shrink-0 place-items-center rounded-full font-serif text-white shadow-inner" aria-hidden="true"
      style={{ width: size, height: size, fontSize: size * 0.42, background: `linear-gradient(135deg,${a},${b})` }}>
      {name[0]}
    </div>
  )
}
