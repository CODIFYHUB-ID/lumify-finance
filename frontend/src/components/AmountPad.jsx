import { useEffect } from 'react'
import { Delete } from 'lucide-react'

const MAX = 1e13
const fmt = new Intl.NumberFormat('id-ID')
const QUICK = [10000, 20000, 50000, 100000]
const short = (n) => (n >= 1e6 ? `${n / 1e6}jt` : `${n / 1e3}rb`)

/**
 * Input nominal gaya m-banking: angka besar di tengah + papan angka.
 * Keyboard fisik juga bisa dipakai (angka, Backspace).
 * `onChange` harus setter React (menerima fungsi pembaru).
 */
export default function AmountPad({ value, onChange, tone = 'expense', hint }) {
  // `onChange` menerima fungsi pembaru (setState) supaya ketukan cepat beruntun tidak hilang
  const press = (key) => {
    if (key === 'del') return onChange((v) => Math.floor(v / 10))
    if (key === '000') return onChange((v) => Math.min(v * 1000, MAX))
    return onChange((v) => Math.min(v * 10 + Number(key), MAX))
  }

  useEffect(() => {
    const onKey = (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (/^\d$/.test(e.key)) press(e.key)
      else if (e.key === 'Backspace') press('del')
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0', 'del']
  const digits = fmt.format(value)
  const size = digits.length > 11 ? 'text-[34px]' : digits.length > 8 ? 'text-[42px]' : 'text-[52px]'

  return (
    <div>
      <div className="py-4 text-center" aria-live="polite">
        <p className="text-xs font-medium text-muted">{hint || 'Masukkan nominal'}</p>
        <p className={`mt-1 font-display font-black leading-none tabular-nums tracking-[-0.03em] ${size} ${value ? (tone === 'income' ? 'text-income' : 'text-ink') : 'text-muted/50'}`}>
          <span className="mr-1.5 align-top text-[0.42em] leading-[2.2] text-muted">Rp</span>
          {digits}
          <span className="ml-0.5 inline-block h-[0.8em] w-[3px] translate-y-[0.08em] animate-pulse rounded-full bg-brand align-baseline" />
        </p>
      </div>

      <div className="mb-3 flex justify-center gap-2">
        {QUICK.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => onChange((v) => Math.min(v + q, MAX))}
            className="h-8 rounded-full bg-brand-tint px-3 text-xs font-semibold text-brand transition active:scale-95"
          >
            +{short(q)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2">
        {keys.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => press(k)}
            onContextMenu={(e) => k === 'del' && (e.preventDefault(), onChange(0))}
            aria-label={k === 'del' ? 'Hapus satu angka (tekan lama: hapus semua)' : k}
            className="grid h-14 place-items-center rounded-2xl bg-surface-2 text-xl font-semibold tabular-nums transition active:scale-95 active:bg-brand-tint"
          >
            {k === 'del' ? <Delete size={22} strokeWidth={1.75} /> : k}
          </button>
        ))}
      </div>
    </div>
  )
}
