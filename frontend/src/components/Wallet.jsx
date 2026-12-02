import { Plus } from 'lucide-react'
import { getDesign } from '../lib/cardDesigns'
import { Balance } from './Money'

/**
 * Dompet kulit tertutup: kartu-kartu menyembul dari saku, saku depan menampilkan total saldo.
 * Ketuk dompet → `onOpen`. Saat `opening`, kartu terangkat keluar dan saku turun (animasi buka).
 */
export default function Wallet({ accounts = [], onOpen, onAdd, opening = false }) {
  const total = accounts.reduce((s, a) => s + (a.balance ?? 0), 0)
  const peek = accounts.slice(-3) // maks 3 kartu terlihat
  const tilt = [-5, 3, -1]
  const empty = !accounts.length

  return (
    <div
      role={empty ? undefined : 'button'}
      tabIndex={empty ? undefined : 0}
      aria-label={empty ? undefined : 'Buka dompet'}
      onClick={empty ? undefined : onOpen}
      onKeyDown={(e) => !empty && (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onOpen?.())}
      className={`relative h-[19rem] rounded-[34px] p-4 shadow-[0_30px_60px_-28px_rgba(0,0,0,.6)] ${opening ? 'overflow-visible' : 'overflow-hidden'} ${empty ? '' : 'cursor-pointer active:scale-[0.99]'}`}
      style={{
        transform: opening ? 'translateY(40px) scale(.92)' : 'none',
        opacity: opening ? 0 : 1,
        transition: opening ? 'transform .45s cubic-bezier(.5,0,.75,0) .18s, opacity .35s ease .28s' : 'none',
        background:
          'radial-gradient(90% 70% at 50% 0%, rgba(255,255,255,.12) 0%, transparent 70%), linear-gradient(180deg, #3d4e5a, #26323a)',
      }}
    >
      {/* jahitan tepi */}
      <span aria-hidden className="pointer-events-none absolute inset-2 rounded-[28px] border-2 border-dashed border-white/10" />
      <p className="relative text-center text-sm font-medium text-white/60">{opening ? 'Membuka dompet…' : 'Ketuk untuk membuka dompet'}</p>

      {/* kartu yang menyembul (terangkat keluar saat dibuka) */}
      <div className="absolute inset-x-6 top-11 h-40">
        {empty && <span className="absolute inset-x-2 top-4 h-32 rounded-[22px] border-2 border-dashed border-white/15" />}
        {peek.map((a, i) => {
          const d = getDesign(a.design)
          const k = i + (3 - peek.length)
          return (
            <span
              key={a.id}
              style={{
                background: d.bg,
                color: d.text,
                top: `${i * 22}px`,
                boxShadow: `0 -6px 20px -6px ${d.glow}`,
                transform: opening ? `translateY(-${170 - i * 18}px) rotate(0deg)` : `rotate(${tilt[k]}deg)`,
                transition: `transform .55s cubic-bezier(.2,.9,.25,1) ${i * 70}ms`,
              }}
              className="absolute inset-x-0 block h-36 origin-bottom overflow-hidden rounded-[22px] px-4 pt-3 text-left ring-1 ring-inset ring-white/20"
            >
              <span className="flex justify-between text-[13px] font-semibold">
                <span className="truncate">{a.bank}</span>
                <span className="tabular-nums opacity-80">•••• {a.last4 || '0000'}</span>
              </span>
            </span>
          )
        })}
      </div>

      {/* saku depan (turun saat dibuka) */}
      <div
        className="absolute inset-x-3 bottom-3 top-[8.75rem] rounded-[28px] shadow-[0_-12px_30px_-8px_rgba(0,0,0,.6)]"
        style={{
          background:
            'radial-gradient(90% 120% at 100% 100%, rgba(255,85,0,.6) 0%, transparent 55%), radial-gradient(70% 80% at 0% 0%, rgba(255,255,255,.1), transparent 60%), linear-gradient(165deg, #36454f, #1f2a31)',
          transform: opening ? 'translateY(110%)' : 'none',
          transition: 'transform .5s cubic-bezier(.5,0,.75,0) 120ms',
        }}
      >
        <span aria-hidden className="pointer-events-none absolute inset-2 rounded-[22px] border-2 border-dashed border-white/15" />
        <div className="relative flex h-full flex-col items-center justify-center text-white">
          {empty ? (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onAdd?.()
              }}
              className="flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-medium text-black active:scale-95"
            >
              <Plus size={18} /> Tambah rekening pertama
            </button>
          ) : (
            <>
              <p className="text-xs text-white/60">Total saldo · {accounts.length} rekening</p>
              <p className="mt-1 font-display text-[30px] font-black tracking-[-0.03em]">
                <Balance value={total} />
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
