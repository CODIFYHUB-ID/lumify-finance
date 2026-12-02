import { Wifi } from 'lucide-react'
import { getDesign } from '../lib/cardDesigns'
import { formatRupiah } from '../lib/format'
import { Balance } from './Money'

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
export default function BankCard({ account, design, size = 'md', glow = true, animated = true, reveal = false, className = '', onClick }) {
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
        <>
          {/*
            Tanpa flex vertikal: Safari iOS menghitung tinggi baris saldo jadi ~0 sehingga angkanya
            keluar dari kartu dan terpotong. Tiap bagian ditempel ke tepinya sendiri.
          */}
          <div className="absolute inset-x-5 top-5 flex items-start justify-between">
            <div>
              <div className="text-base font-semibold leading-tight">{account?.bank || 'Nama Bank'}</div>
              {account?.name && <div className="text-xs opacity-75">{account.name}</div>}
            </div>
            <Wifi size={20} className="rotate-90 opacity-80" />
          </div>

          <div className="absolute left-5 top-1/2 -mt-3.5">
            <Chip />
          </div>

          <div className="absolute inset-x-5 bottom-5 pr-[4.5rem]">
            <div className="text-[11px] leading-4 opacity-75">Saldo</div>
            <div className="overflow-hidden text-ellipsis whitespace-nowrap font-display text-[26px] font-extrabold leading-8 tabular-nums tracking-tight">
              {reveal ? formatRupiah(account?.balance ?? 0) : <Balance value={account?.balance ?? 0} />}
            </div>
          </div>
          <div className="absolute bottom-5 right-5 text-sm leading-8 tabular-nums opacity-85">•••• {account?.last4 || '0000'}</div>
        </>
      )}
    </div>
  )
}
