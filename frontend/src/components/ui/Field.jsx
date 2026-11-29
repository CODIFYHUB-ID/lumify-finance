const numberFmt = new Intl.NumberFormat('id-ID')

export function Label({ children, hint }) {
  return (
    <span className="mb-1.5 flex items-baseline justify-between text-xs font-medium text-muted">
      {children}
      {hint && <span className="font-normal">{hint}</span>}
    </span>
  )
}

export const inputClass =
  'h-[52px] w-full rounded-2xl bg-surface-2 px-4 text-[15px] text-ink outline-none placeholder:text-muted/70 focus:ring-2 focus:ring-brand'

export function TextInput({ label, hint, ...props }) {
  return (
    <label className="block">
      {label && <Label hint={hint}>{label}</Label>}
      <input className={inputClass} {...props} />
    </label>
  )
}

// Input rupiah: menyimpan angka, menampilkan "1.250.000"
export function MoneyInput({ label, value, onChange, big = false, ...props }) {
  const display = value ? numberFmt.format(value) : ''
  return (
    <label className="block">
      {label && <Label>{label}</Label>}
      <span className={`flex items-center gap-2 rounded-2xl bg-surface-2 px-4 focus-within:ring-2 focus-within:ring-brand ${big ? 'h-16' : 'h-[52px]'}`}>
        <span className={`font-medium text-muted ${big ? 'text-xl' : ''}`}>Rp</span>
        <input
          inputMode="numeric"
          placeholder="0"
          value={display}
          onChange={(e) => onChange(Math.min(Number(e.target.value.replace(/\D/g, '')) || 0, 1e13))}
          className={`w-full bg-transparent font-semibold tabular-nums text-ink outline-none placeholder:text-muted/60 ${big ? 'text-3xl' : 'text-[15px]'}`}
          {...props}
        />
      </span>
    </label>
  )
}

export function Segmented({ options, value, onChange }) {
  return (
    <div className="grid rounded-full bg-surface-2 p-1" style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`h-10 rounded-full text-sm font-medium transition ${value === o.value ? o.activeClass || 'bg-brand text-white' : 'text-muted'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Chip({ active, children, className = '', ...props }) {
  return (
    <button
      type="button"
      className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition active:scale-95 ${
        active ? 'bg-brand text-white' : 'bg-surface-2 text-ink'
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
