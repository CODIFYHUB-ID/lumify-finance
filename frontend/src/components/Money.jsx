import { Eye, EyeOff } from 'lucide-react'
import { formatRupiah } from '../lib/format'
import { useUI } from '../store/uiStore'

/**
 * Nominal saldo yang ikut aturan "sembunyikan saldo".
 * `big` → angka ribuan dibuat besar, "Rp" kecil di depan (gaya aplikasi bank).
 */
export function Balance({ value = 0, big = false, className = '' }) {
  const hidden = useUI((s) => s.hideBalance)
  if (hidden)
    return (
      <span className={className} aria-label="Saldo disembunyikan">
        {big ? <span className="mr-1 align-top text-[0.45em] font-semibold leading-[2.1]">Rp</span> : 'Rp '}
        <span className="tracking-[0.08em]">••••••</span>
      </span>
    )
  if (!big) return <span className={`tabular-nums ${className}`}>{formatRupiah(value)}</span>
  const neg = value < 0
  const digits = new Intl.NumberFormat('id-ID').format(Math.abs(value))
  return (
    <span className={`tabular-nums ${className}`}>
      <span className="mr-1 align-top text-[0.45em] font-semibold leading-[2.1]">{neg ? '−Rp' : 'Rp'}</span>
      {digits}
    </span>
  )
}

/** Tombol mata untuk menyembunyikan / menampilkan saldo. */
export function EyeToggle({ className = '', size = 18 }) {
  const hidden = useUI((s) => s.hideBalance)
  const toggle = useUI((s) => s.toggleHideBalance)
  const Icon = hidden ? EyeOff : Eye
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={hidden ? 'Tampilkan saldo' : 'Sembunyikan saldo'}
      aria-pressed={hidden}
      className={`grid place-items-center rounded-full transition active:scale-90 ${className}`}
    >
      <Icon size={size} strokeWidth={1.9} />
    </button>
  )
}
