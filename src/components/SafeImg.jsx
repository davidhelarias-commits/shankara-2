import { useState } from 'react'

// Shows a friendly placeholder instead of a broken-image icon if a photo can't load.
export default function SafeImg({ src, alt = '', className = '' }) {
  const [bad, setBad] = useState(!src)
  if (bad) return <div className={`grid place-items-center bg-cream-100 p-3 text-center text-xs text-charcoal-soft ${className}`}>Photo unavailable</div>
  return <img src={src} alt={alt} loading="lazy" onError={() => setBad(true)} className={className} />
}
