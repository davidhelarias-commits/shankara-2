export default function MethodTabs({ value, onChange }) {
  const tab = (id, label) => (
    <button type="button" role="tab" aria-selected={value === id} onClick={() => onChange(id)}
      className={`min-h-[44px] rounded-full text-sm font-semibold transition ${value === id ? 'bg-white text-burgundy shadow-sm' : 'text-charcoal-soft'}`}>{label}</button>
  )
  return <div role="tablist" className="mb-5 grid grid-cols-2 gap-1 rounded-full bg-cream-100 p-1">{tab('email', 'Email')}{tab('phone', 'Phone')}</div>
}
