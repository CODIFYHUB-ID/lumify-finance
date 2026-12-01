import { Link, useNavigate } from 'react-router-dom'
import { ArrowDownLeft, ArrowUpRight, Bell, History, Plus, Mic, ScanLine, Wallet as WalletIcon } from 'lucide-react'
import { AI_ENABLED } from '../lib/config'
import { useAuth } from '../store/authStore'
import { useUI } from '../store/uiStore'
import { useAccounts, useTransactions } from '../hooks/useData'
import ThemeToggle from '../components/ThemeToggle'
import Wallet from '../components/Wallet'
import TransactionItem from '../components/TransactionItem'
import { formatRupiah } from '../lib/format'

function QuickActions() {
  const { openTxSheet, openAccountSheet, openVoiceSheet, openReceiptSheet } = useUI()
  const navigate = useNavigate()
  const actions = AI_ENABLED
    ? [
        { icon: Plus, label: 'Catat', onClick: () => openTxSheet() },
        { icon: Mic, label: 'Suara', onClick: openVoiceSheet },
        { icon: ScanLine, label: 'Scan Struk', onClick: openReceiptSheet },
        { icon: WalletIcon, label: 'Rekening', onClick: () => openAccountSheet() },
      ]
    : [
        { icon: ArrowUpRight, label: 'Pengeluaran', onClick: () => openTxSheet() },
        { icon: ArrowDownLeft, label: 'Pemasukan', onClick: () => openTxSheet({ draft: { type: 'income', category: 'gaji' } }) },
        { icon: WalletIcon, label: 'Rekening', onClick: () => openAccountSheet() },
        { icon: History, label: 'Riwayat', onClick: () => navigate('/history') },
      ]
  return (
    <div className="grid grid-cols-4 gap-2 rounded-3xl bg-surface p-4">
      {actions.map(({ icon: Icon, label, onClick }) => (
        <button key={label} onClick={onClick} className="group flex flex-col items-center gap-2 text-xs">
          <span className="grid size-14 place-items-center rounded-full bg-surface-2 transition group-hover:bg-brand-tint group-active:scale-95">
            <Icon size={20} strokeWidth={1.75} />
          </span>
          {label}
        </button>
      ))}
    </div>
  )
}

// Ringkasan bulan berjalan
function MonthSummary({ transactions }) {
  const now = new Date()
  const month = transactions.filter((t) => {
    const d = new Date(t.occurredAt)
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  })
  const sum = (type) => month.filter((t) => t.type === type).reduce((s, t) => s + t.amount, 0)
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="rounded-3xl bg-surface p-4">
        <p className="text-xs text-muted">Pemasukan bulan ini</p>
        <p className="mt-1 truncate text-base font-semibold tabular-nums text-income">+{formatRupiah(sum('income'))}</p>
      </div>
      <div className="rounded-3xl bg-surface p-4">
        <p className="text-xs text-muted">Pengeluaran bulan ini</p>
        <p className="mt-1 truncate text-base font-semibold tabular-nums text-expense">−{formatRupiah(sum('expense'))}</p>
      </div>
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

  return (
    <div>
      <header className="flex items-center justify-between lg:hidden">
        <ThemeToggle />
        <div className="flex items-center gap-2">
          <button aria-label="Notifikasi" className="grid size-11 place-items-center rounded-full bg-surface active:scale-95">
            <Bell size={20} strokeWidth={1.75} />
          </button>
          {user?.photoURL && <img src={user.photoURL} alt="" referrerPolicy="no-referrer" className="size-11 rounded-full" />}
        </div>
      </header>

      <div className="mt-6 lg:mt-0">
        <h1 className="text-[28px] font-semibold lg:text-3xl">Halo {user?.displayName?.split(' ')[0]}!</h1>
        <p className="mt-1 text-xs text-muted lg:text-sm">Yuk catat pengeluaranmu.</p>
      </div>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start lg:gap-6">
        <div className="space-y-5">
          {loadingAcc ? (
            <div className="h-[17.5rem] animate-pulse rounded-[34px] bg-surface" />
          ) : (
            <Wallet accounts={accounts} onOpen={() => navigate('/accounts')} onAdd={() => openAccountSheet()} />
          )}
          <QuickActions />
          <MonthSummary transactions={transactions} />
        </div>

        <section className="rounded-3xl bg-surface p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Transaksi Terakhir</h2>
            <Link to="/history" className="text-xs text-muted hover:text-brand">
              Lihat semua
            </Link>
          </div>
          {loadingTx ? (
            <div className="mt-4 space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-12 animate-pulse rounded-2xl bg-surface-2" />
              ))}
            </div>
          ) : transactions.length ? (
            <ul className="mt-3 space-y-1">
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
    </div>
  )
}
