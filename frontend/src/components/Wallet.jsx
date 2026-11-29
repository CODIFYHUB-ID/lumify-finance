import { Plus } from 'lucide-react'
import { getDesign } from '../lib/cardDesigns'
import { formatRupiah } from '../lib/format'

/**
 * Dompet kulit: kartu-kartu rekening menyembul dari saku, saku depan menampilkan total saldo.
 */
export default function Wallet({ accounts = [], onOpen, onAdd }) {
  const total = accounts.reduce((s, a) => s + (a.balance ?? 0), 0)
  const peek = accounts.slice(-3) // maks 3 kartu terlihat
  const tilt = ['-rotate-[5deg]', 'rotate-[3deg]', '-rotate-[1deg]']

  return (
    <div
      className="relative h-[17.5rem] overflow-hidden rounded-[34px] p-4 shadow-xl shadow-black/20"
      style={{ background: 'radial-gradient(90% 70% at 50% 0%, #3A3A3A 0%, transparent 70%), linear-gradient(180deg, #262626, #111)' }}
    >
      <p className="relative text-center text-sm font-medium text-white/55">Dompet</p>

      {/* kartu yang menyembul */}
      <button onClick={onOpen} aria-label="Lihat semua rekening" className="absolute inset-x-6 top-11 h-40">
        {peek.length === 0 && <span className="absolute inset-x-2 top-4 h-32 rounded-[22px] border-2 border-dashed border-white/15" />}
        {peek.map((a, i) => {
          const d = getDesign(a.design)
          return (
            <span
              key={a.id}
              style={{ background: d.bg, color: d.text, top: `${i * 22}px`, boxShadow: `0 -6px 20px -6px ${d.glow}` }}
              className={`absolute inset-x-0 block h-36 origin-bottom overflow-hidden rounded-[22px] px-4 pt-3 text-left ring-1 ring-inset ring-white/20 ${tilt[i + (3 - peek.length)]}`}
            >
              <span className="flex justify-between text-[13px] font-semibold">
                <span className="truncate">{a.bank}</span>
                <span className="tabular-nums opacity-80">•••• {a.last4 || '0000'}</span>
              </span>
            </span>
          )
        })}
      </button>

      {/* saku depan */}
      <div
        className="absolute inset-x-3 bottom-3 top-[7.75rem] rounded-[28px] shadow-[0_-12px_30px_-8px_rgba(0,0,0,.6)]"
        style={{
          background:
            'radial-gradient(90% 120% at 100% 100%, rgba(255,106,0,.65) 0%, transparent 55%), radial-gradient(70% 80% at 0% 0%, rgba(255,255,255,.08), transparent 60%), linear-gradient(165deg, #232323, #0C0C0C)',
        }}
      >
        <span aria-hidden className="pointer-events-none absolute inset-2 rounded-[22px] border-2 border-dashed border-white/15" />
        <div className="relative flex h-full flex-col items-center justify-center text-white">
          {accounts.length ? (
            <>
              <p className="text-xs text-white/60">Total saldo · {accounts.length} rekening</p>
              <p className="mt-1 text-[28px] font-semibold tabular-nums">{formatRupiah(total)}</p>
            </>
          ) : (
            <button onClick={onAdd} className="flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-medium text-black active:scale-95">
              <Plus size={18} /> Tambah rekening pertama
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
