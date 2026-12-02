import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { MapPin, Search } from 'lucide-react'
import { format, isToday, isYesterday } from 'date-fns'
import { id as localeId } from 'date-fns/locale'
import { useAccounts, useTransactions } from '../hooks/useData'
import { Chip, Segmented } from '../components/ui/Field'
import { DayGroupSkeleton } from '../components/Skeletons'
import TransactionItem from '../components/TransactionItem'
import { AccountBars, CashflowPie, CategoryDonut, WeeklyBars } from '../components/Charts'
import { getCategory } from '../lib/categories'
import { getDesign } from '../lib/cardDesigns'
import { formatRupiah } from '../lib/format'

const periods = [
  { value: 'all', label: 'Semua' },
  { value: '7', label: '7 hari' },
  { value: '30', label: '30 hari' },
  { value: 'month', label: 'Bulan ini' },
]

function dayLabel(d) {
  if (isToday(d)) return 'Hari ini'
  if (isYesterday(d)) return 'Kemarin'
  return format(d, 'EEEE, d MMMM yyyy', { locale: localeId })
}

export default function HistoryPage() {
  const [params, setParams] = useSearchParams()
  const accountFilter = params.get('account') || 'all'
  const [type, setType] = useState('all')
  const [period, setPeriod] = useState('all')
  const [withLocation, setWithLocation] = useState(false)
  const [q, setQ] = useState('')

  const { data: accounts = [] } = useAccounts()
  const { data: transactions = [], isLoading } = useTransactions({ limit: 1000 })
  const byId = Object.fromEntries(accounts.map((a) => [a.id, a]))

  const setAccount = (id) => {
    const next = new URLSearchParams(params)
    if (id === 'all') next.delete('account')
    else next.set('account', id)
    setParams(next, { replace: true })
  }

  const filtered = useMemo(() => {
    const now = new Date()
    const term = q.trim().toLowerCase()
    return transactions.filter((t) => {
      const d = new Date(t.occurredAt)
      if (accountFilter !== 'all' && t.accountId !== accountFilter) return false
      if (type !== 'all' && t.type !== type) return false
      if (withLocation && !t.location) return false
      if (period === 'month' && (d.getMonth() !== now.getMonth() || d.getFullYear() !== now.getFullYear())) return false
      if ((period === '7' || period === '30') && now - d > Number(period) * 864e5) return false
      if (term) {
        const hay = [t.note, getCategory(t.category).label, t.location?.label, byId[t.accountId]?.bank].join(' ').toLowerCase()
        if (!hay.includes(term)) return false
      }
      return true
    })
  }, [transactions, accountFilter, type, period, withLocation, q, byId])

  const groups = useMemo(() => {
    const map = new Map()
    for (const t of filtered) {
      const key = format(new Date(t.occurredAt), 'yyyy-MM-dd')
      if (!map.has(key)) map.set(key, [])
      map.get(key).push(t)
    }
    return [...map.entries()]
  }, [filtered])

  const income = filtered.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const expense = filtered.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)

  return (
    <div>
      <h1 className="display-title text-[40px] lg:text-[48px]">Riwayat<span className="text-brand">.</span></h1>
      <p className="mt-1 text-xs text-muted lg:text-sm">Lacak semua transaksi, kapan dan di mana.</p>

      {/* minmax(0,1fr): kolom boleh menyusut agar chip yang bisa digeser & teks panjang tidak melebarkan halaman */}
      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[21rem_minmax(0,1fr)] lg:items-start">
        {/* Filter */}
        <div className="min-w-0 space-y-4 lg:sticky lg:top-8 lg:rounded-3xl lg:glass lg:p-5">
          <label className="flex h-12 items-center gap-2 rounded-2xl bg-surface px-4 focus-within:ring-2 focus-within:ring-brand lg:bg-surface-2">
            <Search size={18} className="text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari catatan, kategori, lokasi…" className="w-full bg-transparent text-sm outline-none" />
          </label>

          <Segmented
            value={type}
            onChange={setType}
            options={[
              { value: 'all', label: 'Semua' },
              { value: 'expense', label: 'Keluar', activeClass: 'bg-expense text-white' },
              { value: 'income', label: 'Masuk', activeClass: 'bg-income text-white' },
            ]}
          />

          <div className="flex flex-wrap gap-2">
            <Chip active={accountFilter === 'all'} onClick={() => setAccount('all')}>
              Semua rekening
            </Chip>
            {accounts.map((a) => (
              <Chip key={a.id} active={accountFilter === a.id} onClick={() => setAccount(a.id)}>
                <span className="size-3 rounded-full ring-1 ring-white/40" style={{ background: getDesign(a.design).bg }} />
                {a.bank}
              </Chip>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {periods.map((p) => (
              <Chip key={p.value} active={period === p.value} onClick={() => setPeriod(p.value)}>
                {p.label}
              </Chip>
            ))}
            <Chip active={withLocation} onClick={() => setWithLocation((v) => !v)}>
              <MapPin size={14} /> Ada lokasi
            </Chip>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-surface p-3 lg:bg-surface-2">
              <p className="text-[11px] text-muted">Masuk</p>
              <p className="truncate text-sm font-semibold tabular-nums text-income">+{formatRupiah(income)}</p>
            </div>
            <div className="rounded-2xl bg-surface p-3 lg:bg-surface-2">
              <p className="text-[11px] text-muted">Keluar</p>
              <p className="truncate text-sm font-semibold tabular-nums text-expense">−{formatRupiah(expense)}</p>
            </div>
          </div>
        </div>

        {/* Grafik + daftar */}
        <div className="min-w-0 space-y-4">
          {!isLoading && transactions.length > 0 && (
            <div className="grid gap-4 xl:grid-cols-2">
              <div className="xl:col-span-2">
                <WeeklyBars transactions={filtered} />
              </div>
              <CategoryDonut transactions={filtered} />
              <CashflowPie transactions={filtered} />
              {accountFilter === 'all' && accounts.length > 1 && (
                <div className="xl:col-span-2">
                  <AccountBars accounts={accounts} />
                </div>
              )}
            </div>
          )}
          {isLoading && [3, 2].map((rows, i) => <DayGroupSkeleton key={i} rows={rows} />)}
          {!isLoading && !groups.length && (
            <div className="rounded-3xl glass p-10 text-center text-sm text-muted">
              {transactions.length ? 'Tidak ada transaksi yang cocok dengan filter.' : 'Belum ada transaksi.'}
            </div>
          )}
          {groups.map(([key, items]) => {
            const net = items.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0)
            return (
              <section key={key} className="rounded-3xl glass p-5">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <h2 className="font-semibold">{dayLabel(new Date(key + 'T00:00'))}</h2>
                  <span className={`tabular-nums ${net >= 0 ? 'text-income' : 'text-muted'}`}>
                    {net >= 0 ? '+' : '−'}
                    {formatRupiah(Math.abs(net))}
                  </span>
                </div>
                <ul className="space-y-1">
                  {items.map((t) => (
                    <TransactionItem key={t.id} tx={t} account={byId[t.accountId]} showDate={false} />
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      </div>
    </div>
  )
}
