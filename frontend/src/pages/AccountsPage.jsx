import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowDownLeft, ArrowUpRight, ChevronRight, History, Pencil, Plus } from 'lucide-react'
import WalletStack from '../components/WalletStack'
import TransactionItem from '../components/TransactionItem'
import { CardSkeleton, TxListSkeleton } from '../components/Skeletons'
import { Balance, EyeToggle } from '../components/Money'
import { useAccounts, useTransactions } from '../hooks/useData'
import { useUI } from '../store/uiStore'
import { getDesign } from '../lib/cardDesigns'
import { formatRupiah } from '../lib/format'

/** Panel "Detail Kartu" dengan sakelar Tampilkan (ikut pengaturan sembunyikan saldo). */
function CardDetails({ account }) {
  const hidden = useUI((s) => s.hideBalance)
  const toggle = useUI((s) => s.toggleHideBalance)
  const diff = (account.balance ?? 0) - (account.initialBalance ?? 0)
  const mask = (v) => (hidden ? 'Rp ••••••' : v)
  const rows = [
    ['Rekening', account.name || '—'],
    ['Nomor', `•••• •••• •••• ${account.last4 || '0000'}`],
    ['Saldo awal', mask(formatRupiah(account.initialBalance ?? 0))],
    ['Perubahan', mask(`${diff >= 0 ? '+' : '−'}${formatRupiah(Math.abs(diff))}`)],
  ]

  return (
    <section className="mt-5 rounded-[28px] glass p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="size-3.5 rounded-full ring-2 ring-white/40" style={{ background: getDesign(account.design).bg }} />
          <h2 className="display-title whitespace-nowrap text-[19px]">Detail Kartu</h2>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={!hidden}
          onClick={toggle}
          className="flex items-center gap-2 rounded-full bg-surface-2 py-1 pl-3 pr-1 text-xs font-medium"
        >
          {hidden ? 'Tampilkan' : 'Sembunyikan'}
          <span className={`relative h-6 w-10 rounded-full transition ${hidden ? 'bg-line' : 'bg-brand'}`}>
            <span className={`absolute top-1 size-4 rounded-full bg-white shadow transition-all ${hidden ? 'left-1' : 'left-5'}`} />
          </span>
        </button>
      </div>
      <p className="mt-4 text-xs text-muted">{account.bank}</p>
      <p className="mt-1 font-display text-[30px] font-black tracking-[-0.03em]">
        <Balance value={account.balance ?? 0} />
      </p>
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-4 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="min-w-0">
            <dt className="text-[11px] text-muted">{k}</dt>
            <dd className={`truncate font-medium tabular-nums ${k === 'Perubahan' && !hidden ? (diff >= 0 ? 'text-income' : 'text-expense') : ''}`}>{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function AddCardSlot({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex aspect-[1.586] w-full flex-col items-center justify-center gap-2 rounded-[24px] border-2 border-dashed border-line text-sm font-medium text-muted transition hover:border-brand hover:text-brand"
    >
      <span className="grid size-12 place-items-center rounded-2xl bg-brand text-white">
        <Plus size={22} />
      </span>
      Tambah rekening
    </button>
  )
}

export default function AccountsPage() {
  const { data: accounts = [], isLoading, isError } = useAccounts()
  const { data: transactions = [], isLoading: loadingTx } = useTransactions()
  const openAccountSheet = useUI((s) => s.openAccountSheet)
  const openTxSheet = useUI((s) => s.openTxSheet)
  const navigate = useNavigate()
  const [index, setIndex] = useState(0)

  const total = accounts.reduce((s, a) => s + (a.balance ?? 0), 0)
  const active = accounts[Math.min(index, accounts.length - 1)] ?? null
  const recent = active ? transactions.filter((t) => t.accountId === active.id).slice(0, 5) : []

  const actions = active
    ? [
        { icon: ArrowUpRight, label: 'Keluar', tone: 'text-expense', onClick: () => openTxSheet({ accountId: active.id }) },
        { icon: ArrowDownLeft, label: 'Masuk', tone: 'text-income', onClick: () => openTxSheet({ accountId: active.id, draft: { type: 'income', category: 'gaji', accountId: active.id } }) },
        { icon: History, label: 'Riwayat', onClick: () => navigate(`/history?account=${active.id}`) },
        { icon: Pencil, label: 'Ubah Kartu', onClick: () => openAccountSheet(active) },
      ]
    : []

  return (
    <div className="lg:max-w-3xl">
      <div className="flex items-center justify-between gap-4">
        <h1 className="display-title text-[40px] lg:text-[48px]">Dompet<span className="text-brand">.</span></h1>
        <div className="flex shrink-0 gap-2">
          <button
            onClick={() => openAccountSheet()}
            aria-label="Tambah rekening"
            className="flex h-11 items-center justify-center gap-2 rounded-full bg-brand px-3 text-sm font-medium text-white shadow-lg shadow-brand/30 transition hover:bg-brand-hover active:scale-95 min-[420px]:pr-4"
          >
            <Plus size={18} /> <span className="hidden min-[420px]:inline">Tambah</span>
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-[24px] glass px-5 py-4">
        <div className="min-w-0">
          <p className="text-xs text-muted">Total saldo · {accounts.length} rekening</p>
          <p className="mt-0.5 truncate font-display text-[28px] font-black tracking-[-0.03em]">
            <Balance value={total} big />
          </p>
        </div>
        <EyeToggle className="size-10 shrink-0 bg-surface-2 hover:text-brand" size={19} />
      </div>

      {isError && <p className="mt-6 rounded-2xl bg-expense/10 p-4 text-sm text-expense">Gagal memuat rekening. Pastikan backend berjalan.</p>}

      <div className="mt-5">
        {isLoading ? (
          <div className="flex gap-3">
            <CardSkeleton />
          </div>
        ) : accounts.length ? (
          <WalletStack accounts={accounts} selected={index} onSelect={setIndex} onOpen={(a) => navigate(`/history?account=${a.id}`)} />
        ) : (
          <AddCardSlot onClick={() => openAccountSheet()} />
        )}
      </div>

      {active && (
        <div>
          <CardDetails account={active} />
          <section className="mt-6">
            <h2 className="mb-3 display-title text-[20px]">Aksi Cepat · {active.bank}</h2>
            <div className="grid grid-cols-4 gap-2.5">
              {actions.map(({ icon: Icon, label, tone = '', onClick }) => (
                <button key={label} onClick={onClick} className="group flex flex-col items-center gap-2 text-[12px] font-medium text-muted">
                  <span className={`grid aspect-square w-full max-w-[72px] place-items-center rounded-[20px] glass transition group-hover:ring-brand group-active:scale-95 ${tone || 'text-ink'}`}>
                    <Icon size={22} strokeWidth={1.8} />
                  </span>
                  {label}
                </button>
              ))}
            </div>
          </section>

          <section className="mt-6 rounded-[28px] glass p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="display-title text-[20px]">Transaksi Kartu Ini</h2>
              <Link
                to={`/history?account=${active.id}`}
                className="flex items-center gap-0.5 rounded-full bg-surface-2 px-3 py-1.5 text-xs font-medium transition hover:text-brand"
              >
                Lihat semua <ChevronRight size={14} />
              </Link>
            </div>
            {loadingTx ? (
              <TxListSkeleton rows={3} />
            ) : recent.length ? (
              <ul className="space-y-1">
                {recent.map((t) => (
                  <TransactionItem key={t.id} tx={t} account={active} />
                ))}
              </ul>
            ) : (
              <div className="py-8 text-center">
                <p className="text-sm text-muted">Belum ada transaksi di rekening ini.</p>
                <button onClick={() => openTxSheet({ accountId: active.id })} className="mt-3 h-10 rounded-full bg-brand px-4 text-sm font-medium text-white">
                  Catat sekarang
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
