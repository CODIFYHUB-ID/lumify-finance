import { useLayoutEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowDownLeft, ArrowUpRight, ChevronDown, ChevronRight, History, Mic, Plus, ScanLine, TrendingDown, TrendingUp, Wallet as WalletIcon } from 'lucide-react'
import { AI_ENABLED } from '../lib/config'
import { useAuth } from '../store/authStore'
import { useUI } from '../store/uiStore'
import { useAccounts, useTransactions } from '../hooks/useData'
import { TxListSkeleton, CardSkeleton } from '../components/Skeletons'
import ThemeToggle from '../components/ThemeToggle'
import CardCarousel from '../components/CardCarousel'
import TransactionItem from '../components/TransactionItem'
import { Balance, EyeToggle } from '../components/Money'
import { formatRupiah } from '../lib/format'

const monthOf = (d, offset = 0) => {
  const x = new Date()
  x.setMonth(x.getMonth() + offset, 1)
  return d.getMonth() === x.getMonth() && d.getFullYear() === x.getFullYear()
}

function useMonthStats(transactions) {
  const sum = (offset, type) =>
    transactions.filter((t) => t.type === type && monthOf(new Date(t.occurredAt), offset)).reduce((s, t) => s + t.amount, 0)
  const income = sum(0, 'income')
  const expense = sum(0, 'expense')
  const lastExpense = sum(-1, 'expense')
  const change = lastExpense ? Math.round(((expense - lastExpense) / lastExpense) * 100) : null
  return { income, expense, change }
}

function QuickActions() {
  const { openTxSheet, openVoiceSheet, openReceiptSheet } = useUI()
  const navigate = useNavigate()
  const actions = AI_ENABLED
    ? [
        { icon: Plus, label: 'Catat', onClick: () => openTxSheet() },
        { icon: Mic, label: 'Suara', onClick: openVoiceSheet },
        { icon: ScanLine, label: 'Scan Struk', onClick: openReceiptSheet },
        { icon: WalletIcon, label: 'Dompet', onClick: () => navigate('/accounts') },
      ]
    : [
        { icon: ArrowUpRight, label: 'Keluar', onClick: () => openTxSheet() },
        { icon: ArrowDownLeft, label: 'Masuk', onClick: () => openTxSheet({ draft: { type: 'income', category: 'gaji' } }) },
        { icon: WalletIcon, label: 'Dompet', onClick: () => navigate('/accounts') },
        { icon: History, label: 'Riwayat', onClick: () => navigate('/history') },
      ]
  return (
    <div className="grid grid-cols-4 gap-2">
      {actions.map(({ icon: Icon, label, onClick }) => (
        <button key={label} onClick={onClick} className="group flex flex-col items-center gap-2 text-[12px] font-medium">
          <span className="hero-btn grid size-[54px] place-items-center rounded-[18px] shadow-[0_10px_20px_-10px_rgba(38,50,58,.6)] transition group-active:scale-90">
            <Icon size={22} strokeWidth={1.8} />
          </span>
          {label}
        </button>
      ))}
    </div>
  )
}

const HERO_KEY = 'lumify-hero-collapsed'
const clamp01 = (n) => Math.min(1, Math.max(0, n))

/**
 * Panel yang bisa diciutkan dengan digeser (ke atas = ciut, ke bawah = buka) atau diketuk panahnya.
 * Selama digeser, tinggi panel mengikuti jari; saat dilepas, panel "menjepret" ke posisi terdekat
 * (atau ke arah gesekan bila cepat), seperti aplikasi bawaan.
 */
function useCollapsible() {
  const bodyRef = useRef(null)
  const gesture = useRef(null)
  const suppressClick = useRef(false)
  const [height, setHeight] = useState(0)
  const [drag, setDrag] = useState(null) // 0..1 saat digeser, null saat diam
  const [collapsed, setCollapsedState] = useState(() => {
    try {
      return localStorage.getItem(HERO_KEY) === '1'
    } catch {
      return false
    }
  })

  const setCollapsed = (v) => {
    setCollapsedState(v)
    try {
      localStorage.setItem(HERO_KEY, v ? '1' : '0')
    } catch {
      /* abaikan */
    }
  }

  // Tinggi asli isi panel (berubah bila saldo / lebar layar berubah)
  useLayoutEffect(() => {
    const el = bodyRef.current
    if (!el) return undefined
    const ro = new ResizeObserver(() => setHeight(el.scrollHeight))
    ro.observe(el)
    setHeight(el.scrollHeight)
    return () => ro.disconnect()
  }, [])

  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    gesture.current = { x: e.clientX, y: e.clientY, from: collapsed ? 1 : 0, active: false, lastY: e.clientY, lastT: performance.now(), v: 0, p: null }
  }
  const onPointerMove = (e) => {
    const g = gesture.current
    if (!g) return
    const dy = e.clientY - g.y
    if (!g.active) {
      if (Math.abs(dy) < 8 || Math.abs(dy) < Math.abs(e.clientX - g.x)) return
      g.active = true
      e.currentTarget.setPointerCapture?.(e.pointerId)
    }
    const now = performance.now()
    g.v = (e.clientY - g.lastY) / Math.max(1, now - g.lastT) // px/ms, positif = ke bawah
    g.lastY = e.clientY
    g.lastT = now
    g.p = clamp01(g.from - dy / Math.max(1, height))
    setDrag(g.p)
  }
  const onPointerUp = () => {
    const g = gesture.current
    gesture.current = null
    if (!g?.active) return
    suppressClick.current = true
    const p = g.p ?? g.from
    const next = g.v < -0.45 ? true : g.v > 0.45 ? false : p > 0.5
    if (next !== collapsed) navigator.vibrate?.(8)
    setCollapsed(next)
    setDrag(null)
  }
  const onClickCapture = (e) => {
    if (!suppressClick.current) return
    suppressClick.current = false
    e.preventDefault()
    e.stopPropagation()
  }

  const progress = drag ?? (collapsed ? 1 : 0)
  const bodyStyle = {
    height: height ? height * (1 - progress) : collapsed ? 0 : 'auto',
    opacity: Math.max(0, 1 - progress * 1.2),
    transition: drag === null ? 'height .5s cubic-bezier(.2,.9,.25,1), opacity .4s ease' : 'none',
  }

  return {
    collapsed,
    progress,
    toggle: () => {
      navigator.vibrate?.(8)
      setCollapsed(!collapsed)
    },
    bodyRef,
    bodyStyle,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp, onClickCapture },
  }
}

/** Panel oranye di atas: sapaan, total saldo (bisa disembunyikan), aksi cepat. */
function Hero({ user, accounts, stats }) {
  const total = accounts.reduce((s, a) => s + (a.balance ?? 0), 0)
  const first = user?.displayName?.split(' ')[0] || 'kamu'
  const down = stats.change !== null && stats.change <= 0
  const { collapsed, progress, toggle, bodyRef, bodyStyle, handlers } = useCollapsible()
  const compact = progress > 0.5

  return (
    <section
      {...handlers}
      className="hero-panel relative z-[1] -mx-5 -mt-[max(1.25rem,env(safe-area-inset-top))] touch-pan-x select-none rounded-b-[36px] px-5 pb-7 pt-[calc(env(safe-area-inset-top)+1rem)] shadow-[0_30px_60px_-30px_rgba(255,85,0,.7)] md:-mx-8 md:px-8 lg:m-0 lg:rounded-[36px] lg:p-6"
    >
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {user?.photoURL ? (
            <img src={user.photoURL} alt="" referrerPolicy="no-referrer" draggable={false} className="size-11 rounded-full ring-2 ring-hero-ink/15" />
          ) : (
            <span className="hero-btn grid size-11 place-items-center rounded-full font-semibold">{first[0]}</span>
          )}
          <div className="min-w-0">
            <p className="display-title truncate text-[22px]">Halo, {first}!</p>
            {compact ? (
              <p className="truncate font-display text-[17px] font-black leading-tight tracking-tight">
                <Balance value={total} />
              </p>
            ) : (
              <p className="truncate text-xs opacity-70">Yuk catat keuanganmu hari ini</p>
            )}
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          {compact && <EyeToggle className="hero-btn size-11" />}
          <ThemeToggle className="hero-btn lg:hidden" />
        </div>
      </header>

      <div style={bodyStyle} className="overflow-hidden" aria-hidden={collapsed} inert={collapsed}>
        {/* flow-root: margin anak tidak "bocor" keluar, sehingga tinggi yang diukur tepat */}
        <div ref={bodyRef} className="flow-root">
          <div className="mt-5 rounded-[28px] bg-white/25 p-5 ring-1 ring-inset ring-white/40 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-medium opacity-80">Total Saldo · {accounts.length} rekening</p>
              <EyeToggle className="size-9 bg-hero-ink/10 hover:bg-hero-ink/20" />
            </div>
            <p className="mt-1 truncate font-display text-[42px] font-black leading-tight tracking-[-0.03em]">
              <Balance value={total} big />
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-[12px]">
              {stats.change !== null ? (
                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold text-white ${down ? 'bg-emerald-700' : 'bg-hero-ink'}`}>
                  {down ? <TrendingDown size={13} /> : <TrendingUp size={13} />}
                  {Math.abs(stats.change)}%
                </span>
              ) : null}
              <span className="opacity-75">{stats.change !== null ? 'pengeluaran vs bulan lalu' : 'Ringkasan bulan ini ada di bawah'}</span>
            </div>
          </div>

          <div className="mt-5">
            <QuickActions />
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={toggle}
        aria-expanded={!collapsed}
        aria-label={collapsed ? 'Buka panel saldo' : 'Ciutkan panel saldo'}
        className="absolute -bottom-4 left-1/2 grid h-8 w-16 -translate-x-1/2 place-items-center rounded-b-2xl bg-[#f04000] text-white"
      >
        <ChevronDown size={18} style={{ transform: `rotate(${180 * (1 - progress)}deg)`, transition: 'transform .3s' }} />
      </button>
    </section>
  )
}

function SectionHead({ title, to, label = 'Lihat semua' }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="display-title truncate text-[19px]">{title}</h2>
      {to && (
        <Link to={to} className="glass flex shrink-0 items-center gap-0.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition hover:text-brand">
          {label} <ChevronRight size={14} />
        </Link>
      )}
    </div>
  )
}

export default function HomePage() {
  const user = useAuth((s) => s.user)
  const navigate = useNavigate()
  const openAccountSheet = useUI((s) => s.openAccountSheet)
  const openTxSheet = useUI((s) => s.openTxSheet)
  const { data: accounts = [], isLoading: loadingAcc } = useAccounts()
  const { data: transactions = [], isLoading: loadingTx } = useTransactions()
  const byId = Object.fromEntries(accounts.map((a) => [a.id, a]))
  const stats = useMonthStats(transactions)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-7 lg:max-w-2xl xl:max-w-none xl:grid-cols-[minmax(0,27rem)_minmax(0,1fr)] xl:items-start xl:gap-6">
      <div className="space-y-7">
        <Hero user={user} accounts={accounts} stats={stats} />

        <section>
          <SectionHead title="Dompet" to="/accounts" />
          {loadingAcc ? (
            <CardSkeleton className="w-[84%]" />
          ) : accounts.length ? (
            <CardCarousel accounts={accounts} onCardClick={(a) => navigate(`/history?account=${a.id}`)} />
          ) : (
            <button
              onClick={() => openAccountSheet()}
              className="flex aspect-[1.586] w-full flex-col items-center justify-center gap-2 rounded-[24px] border-2 border-dashed border-line text-sm font-medium text-muted transition hover:border-brand hover:text-brand"
            >
              <Plus size={24} />
              Tambah rekening pertama
            </button>
          )}
        </section>

        <section className="grid grid-cols-2 gap-3">
          <div className="rounded-3xl glass p-4">
            <span className="grid size-9 place-items-center rounded-xl bg-income/15 text-income">
              <ArrowDownLeft size={18} />
            </span>
            <p className="mt-3 text-xs text-muted">Pemasukan bulan ini</p>
            <p className="mt-0.5 truncate text-[15px] font-semibold tabular-nums">{formatRupiah(stats.income)}</p>
          </div>
          <div className="rounded-3xl glass p-4">
            <span className="grid size-9 place-items-center rounded-xl bg-expense/15 text-expense">
              <ArrowUpRight size={18} />
            </span>
            <p className="mt-3 text-xs text-muted">Pengeluaran bulan ini</p>
            <p className="mt-0.5 truncate text-[15px] font-semibold tabular-nums">{formatRupiah(stats.expense)}</p>
          </div>
        </section>
      </div>

      <section className="rounded-[28px] glass p-5">
        <SectionHead title="Transaksi" to="/history" />
        {loadingTx ? (
          <TxListSkeleton rows={4} />
        ) : transactions.length ? (
          <ul className="space-y-1">
            {transactions.slice(0, 8).map((t) => (
              <TransactionItem key={t.id} tx={t} account={byId[t.accountId]} />
            ))}
          </ul>
        ) : (
          <div className="py-10 text-center">
            <p className="text-sm text-muted">Belum ada transaksi.</p>
            {accounts.length > 0 && (
              <button onClick={() => openTxSheet()} className="mt-3 h-10 rounded-full bg-brand px-4 text-sm font-medium text-white">
                Catat transaksi pertama
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  )
}
