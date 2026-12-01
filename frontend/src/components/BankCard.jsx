import { Wifi } from 'lucide-react'
import { getDesign } from '../lib/cardDesigns'
import { formatRupiah } from '../lib/format'

function Chip() {
  return (
    <span className="relative block h-7 w-9 overflow-hidden rounded-md bg-[linear-gradient(135deg,#F6E27A,#C9A227_60%,#F2D46B)] shadow-inner">
      <span className="absolute inset-x-0 top-1/2 h-px bg-black/25" />
      <span className="absolute inset-y-0 left-1/3 w-px bg-black/25" />
      <span className="absolute inset-y-0 right-1/3 w-px bg-black/25" />
    </span>
  )
}

/**
 * Kartu m-banking dengan efek glow + kilau.
 * size: 'md' (default, penuh) | 'sm' (thumbnail pemilih desain)
 */
export default function BankCard({ account, design, size = 'md', glow = true, animated = true, className = '', onClick }) {
  const d = getDesign(design ?? account?.design)
  const sm = size === 'sm'

  // Safari iOS salah menghitung tinggi isi di dalam <button> ber-aspect-ratio (saldo terpotong).
  // Maka: pembungkus <div role="button"> + penahan tinggi lewat padding-bottom (rasio 1,586),
  // dan seluruh isi diletakkan absolut di atasnya.
  const onKeyDown = onClick
    ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick(e)
        }
      }
    : undefined

  return (
    <div
      onClick={onClick}
      onKeyDown={onKeyDown}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      style={{ background: d.bg, color: d.text, boxShadow: glow ? `0 ${sm ? 8 : 22}px ${sm ? 24 : 50}px -${sm ? 8 : 16}px ${d.glow}` : undefined }}
      className={`relative isolate block w-full cursor-default overflow-hidden text-left ${sm ? 'rounded-2xl' : 'rounded-[24px]'} ${
        onClick ? 'cursor-pointer transition hover:-translate-y-0.5 active:scale-[0.98]' : ''
      } ${className}`}
    >
      {/* penahan tinggi kartu: lebar × 0,6305 (= 1 / 1,586) */}
      <span aria-hidden className="block w-full" style={{ paddingBottom: '63.05%' }} />
      {/* kilau bergerak */}
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent ${animated ? 'card-sheen' : 'hidden'}`}
      />
      {/* tepi kaca */}
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/20" />

      {sm ? (
        <span className="absolute inset-0 flex flex-col justify-between p-2.5">
          <span className="text-[10px] font-semibold leading-none opacity-90">{account?.bank || d.name}</span>
          <span className="block h-2.5 w-4 rounded-[3px] bg-[linear-gradient(135deg,#F6E27A,#C9A227)]" />
        </span>
      ) : (
        <span className="absolute inset-0 flex flex-col justify-between p-5">
          <span className="flex items-start justify-between">
            <span>
              <span className="block text-base font-semibold leading-tight">{account?.bank || 'Nama Bank'}</span>
              {account?.name && <span className="block text-xs opacity-75">{account.name}</span>}
            </span>
            <Wifi size={20} className="rotate-90 opacity-80" />
          </span>
          <span className="flex items-center gap-3">
            <Chip />
          </span>
          <span className="flex items-end justify-between gap-3">
            <span className="min-w-0">
              <span className="block text-[11px] opacity-75">Saldo</span>
              <span className="block truncate text-2xl font-semibold tabular-nums sm:text-[26px]">{formatRupiah(account?.balance ?? 0)}</span>
            </span>
            <span className="shrink-0 text-sm tabular-nums opacity-85">•••• {account?.last4 || '0000'}</span>
          </span>
        </span>
      )}
    </div>
  )
}
