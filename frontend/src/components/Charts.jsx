import { useMemo, useState } from 'react'
import { format, startOfDay, subDays } from 'date-fns'
import { id as localeId } from 'date-fns/locale'
import { getCategory } from '../lib/categories'
import { getDesign } from '../lib/cardDesigns'
import { formatRupiah } from '../lib/format'

const short = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace('.', ',')}jt` : n >= 1e3 ? `${Math.round(n / 1e3)}rb` : `${n}`)
const sum = (list, type) => list.filter((t) => t.type === type).reduce((s, t) => s + t.amount, 0)

const TONE = {
  expense: { label: 'Keluar', bar: 'bg-expense', soft: 'bg-expense/25', text: 'text-expense', glow: 'shadow-[0_10px_20px_-8px_rgba(239,68,68,.7)]' },
  income: { label: 'Masuk', bar: 'bg-income', soft: 'bg-income/25', text: 'text-income', glow: 'shadow-[0_10px_20px_-8px_rgba(22,163,74,.7)]' },
}

/** Tab kecil Keluar / Masuk di pojok kartu grafik. */
function TypeTabs({ value, onChange }) {
  return (
    <div className="flex rounded-full bg-surface-2 p-1 text-[11px] font-semibold">
      {['expense', 'income'].map((t) => (
        <button
          key={t}
          type="button"
          onClick={() => onChange(t)}
          className={`rounded-full px-2.5 py-1 transition ${value === t ? `${TONE[t].bar} text-white` : 'text-muted'}`}
        >
          {TONE[t].label}
        </button>
      ))}
    </div>
  )
}

const defaultType = (transactions) => (sum(transactions, 'expense') || !sum(transactions, 'income') ? 'expense' : 'income')

/** Batang 7 hari terakhir (pengeluaran atau pemasukan). Ketuk batang untuk melihat nominalnya. */
export function WeeklyBars({ transactions }) {
  const [type, setType] = useState(() => defaultType(transactions))
  const [pick, setPick] = useState(6)
  const days = useMemo(() => {
    const today = startOfDay(new Date())
    return Array.from({ length: 7 }, (_, i) => {
      const d = subDays(today, 6 - i)
      const from = d.getTime()
      const total = transactions
        .filter((t) => t.type === type)
        .filter((t) => {
          const x = new Date(t.occurredAt).getTime()
          return x >= from && x < from + 864e5
        })
        .reduce((s, t) => s + t.amount, 0)
      return { d, total }
    })
  }, [transactions, type])
  const max = Math.max(...days.map((x) => x.total), 1)
  const week = days.reduce((s, x) => s + x.total, 0)
  const cur = days[pick]
  const tone = TONE[type]

  return (
    <div className="glass rounded-[28px] p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-muted">{type === 'expense' ? 'Pengeluaran' : 'Pemasukan'} 7 hari</p>
          <p className="mt-1 truncate font-display text-[26px] font-black tracking-[-0.03em]">{formatRupiah(week)}</p>
        </div>
        <TypeTabs value={type} onChange={setType} />
      </div>

      <p className="mt-2 text-xs text-muted">
        <span className="capitalize">{format(cur.d, 'EEEE, d MMM', { locale: localeId })}</span> ·{' '}
        <span className={`font-semibold tabular-nums ${tone.text}`}>{formatRupiah(cur.total)}</span>
      </p>

      <div className="mt-4 grid h-36 grid-cols-7 items-end gap-2">
        {days.map((x, i) => {
          const h = Math.max(6, (x.total / max) * 100)
          const active = i === pick
          return (
            <button
              key={i}
              type="button"
              onClick={() => setPick(i)}
              className="group flex h-full flex-col items-center justify-end gap-2"
              aria-label={`${format(x.d, 'EEEE', { locale: localeId })}: ${formatRupiah(x.total)}`}
            >
              <span className={`text-[10px] font-semibold tabular-nums transition ${active && x.total ? tone.text : 'text-transparent'}`}>{short(x.total)}</span>
              <span
                className={`w-full rounded-[10px] transition-all duration-500 ${active ? `${tone.bar} ${tone.glow}` : x.total ? `${tone.soft} group-hover:opacity-80` : 'bg-surface-2'}`}
                style={{ height: `${h}%` }}
              />
              <span className={`text-[11px] font-medium capitalize ${active ? 'text-ink' : 'text-muted'}`}>{format(x.d, 'EEEEEE', { locale: localeId })}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

const PALETTE = ['#FF5500', '#36454F', '#FF9A5C', '#7D8F9B', '#C9D1D6']

/** Lingkaran donat dari beberapa irisan. `children` tampil di tengah. */
function Ring({ slices, total, size = 'size-36', thickness = 18, children }) {
  const R = 52
  const C = 2 * Math.PI * R
  let offset = 0
  return (
    <div className={`relative ${size} shrink-0`}>
      <svg viewBox="0 0 140 140" className="size-full -rotate-90">
        <circle cx="70" cy="70" r={R} fill="none" stroke="var(--surface-2)" strokeWidth={thickness} />
        {total > 0 &&
          slices.map((s) => {
            const len = (s.value / total) * C
            const gap = slices.length > 1 ? 2 : 0
            const el = (
              <circle
                key={s.id}
                cx="70"
                cy="70"
                r={R}
                fill="none"
                stroke={s.color}
                strokeWidth={thickness}
                strokeDasharray={`${Math.max(0, len - gap)} ${C}`}
                strokeDashoffset={-offset}
                className="transition-[stroke-dasharray] duration-700"
              />
            )
            offset += len
            return el
          })}
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  )
}

function Legend({ slices, total }) {
  return (
    <ul className="min-w-0 flex-1 space-y-2">
      {slices.map((s) => (
        <li key={s.id} className="flex items-center gap-2 text-[13px]">
          <span className="size-2.5 shrink-0 rounded-full" style={{ background: s.color }} />
          <span className="min-w-0 flex-1 truncate">{s.label}</span>
          <span className="shrink-0 font-semibold tabular-nums">{total ? Math.round((s.value / total) * 100) : 0}%</span>
        </li>
      ))}
    </ul>
  )
}

/** Donat per kategori (4 terbesar + lainnya), bisa pilih pengeluaran / pemasukan. */
export function CategoryDonut({ transactions }) {
  const [type, setType] = useState(() => defaultType(transactions))
  const slices = useMemo(() => {
    const map = new Map()
    for (const t of transactions) {
      if (t.type !== type) continue
      map.set(t.category, (map.get(t.category) || 0) + t.amount)
    }
    const sorted = [...map.entries()].sort((a, b) => b[1] - a[1])
    const top = sorted.slice(0, 4)
    const rest = sorted.slice(4).reduce((s, [, v]) => s + v, 0)
    if (rest) top.push(['__rest', rest])
    return top.map(([id, value], i) => ({ id, value, color: PALETTE[i], label: id === '__rest' ? 'Lainnya' : getCategory(id).label }))
  }, [transactions, type])
  const total = slices.reduce((s, x) => s + x.value, 0)

  return (
    <div className="glass rounded-[28px] p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted">Per kategori</p>
        <TypeTabs value={type} onChange={setType} />
      </div>
      <div className="mt-4 flex items-center gap-5">
        <Ring slices={slices} total={total}>
          <div>
            <p className="text-[10px] text-muted">Total</p>
            <p className="font-display text-[17px] font-black tracking-tight">{short(total)}</p>
          </div>
        </Ring>
        {total ? (
          <Legend slices={slices} total={total} />
        ) : (
          <p className="flex-1 text-sm text-muted">Belum ada {type === 'expense' ? 'pengeluaran' : 'pemasukan'} di periode ini.</p>
        )}
      </div>
    </div>
  )
}

/** Pie bulat arus kas: perbandingan pemasukan & pengeluaran + selisihnya. */
export function CashflowPie({ transactions }) {
  const income = sum(transactions, 'income')
  const expense = sum(transactions, 'expense')
  const total = income + expense
  const net = income - expense
  const slices = [
    { id: 'income', label: 'Masuk', value: income, color: '#16A34A' },
    { id: 'expense', label: 'Keluar', value: expense, color: '#EF4444' },
  ].filter((s) => s.value > 0)

  // Pie penuh (bukan donat): tiap irisan digambar sebagai path sektor
  let angle = -Math.PI / 2
  const paths = slices.map((s) => {
    const sweep = (s.value / total) * Math.PI * 2
    const a0 = angle
    const a1 = angle + sweep
    angle = a1
    if (sweep >= Math.PI * 2 - 1e-6) return { ...s, d: null }
    const p = (a) => `${70 + 60 * Math.cos(a)} ${70 + 60 * Math.sin(a)}`
    return { ...s, d: `M70 70 L${p(a0)} A60 60 0 ${sweep > Math.PI ? 1 : 0} 1 ${p(a1)} Z` }
  })

  return (
    <div className="glass rounded-[28px] p-5">
      <p className="text-xs text-muted">Arus kas</p>
      <div className="mt-4 flex items-center gap-5">
        <svg viewBox="0 0 140 140" className="size-32 shrink-0 drop-shadow-[0_12px_18px_rgba(0,0,0,.18)]">
          <circle cx="70" cy="70" r="60" fill="var(--surface-2)" />
          {paths.map((s) => (s.d ? <path key={s.id} d={s.d} fill={s.color} stroke="var(--surface)" strokeWidth="2" /> : <circle key={s.id} cx="70" cy="70" r="60" fill={s.color} />))}
          <circle cx="70" cy="70" r="60" fill="url(#pie-shine)" />
          <defs>
            <radialGradient id="pie-shine" cx="30%" cy="25%" r="80%">
              <stop offset="0%" stopColor="#fff" stopOpacity=".28" />
              <stop offset="60%" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
          </defs>
        </svg>
        <div className="min-w-0 flex-1 space-y-2">
          <Legend
            slices={[
              { id: 'income', label: 'Masuk', value: income, color: '#16A34A' },
              { id: 'expense', label: 'Keluar', value: expense, color: '#EF4444' },
            ]}
            total={total}
          />
          <div className="rounded-2xl bg-surface-2 px-3 py-2">
            <p className="text-[11px] text-muted">Selisih</p>
            <p className={`truncate text-sm font-semibold tabular-nums ${net >= 0 ? 'text-income' : 'text-expense'}`}>
              {net >= 0 ? '+' : '−'}
              {formatRupiah(Math.abs(net))}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

/** Batang mendatar: porsi saldo tiap rekening. */
export function AccountBars({ accounts }) {
  const total = accounts.reduce((s, a) => s + Math.max(0, a.balance ?? 0), 0)
  if (!accounts.length) return null
  const sorted = [...accounts].sort((a, b) => (b.balance ?? 0) - (a.balance ?? 0))
  return (
    <div className="glass rounded-[28px] p-5">
      <p className="text-xs text-muted">Saldo per rekening</p>
      <ul className="mt-4 space-y-3.5">
        {sorted.map((a) => {
          const pct = total ? Math.max(0, a.balance ?? 0) / total : 0
          return (
            <li key={a.id}>
              <div className="flex items-baseline justify-between gap-3 text-[13px]">
                <span className="truncate font-medium">{a.bank}</span>
                <span className="shrink-0 tabular-nums text-muted">
                  {formatRupiah(a.balance ?? 0)} · <span className="font-semibold text-ink">{Math.round(pct * 100)}%</span>
                </span>
              </div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-surface-2">
                <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${Math.max(2, pct * 100)}%`, background: getDesign(a.design).bg }} />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
