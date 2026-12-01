import { Pencil, Plus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import BankCard from '../components/BankCard'
import { CardSkeleton } from '../components/Skeletons'
import { useAccounts } from '../hooks/useData'
import { useUI } from '../store/uiStore'
import { formatRupiah } from '../lib/format'

export default function AccountsPage() {
  const { data: accounts = [], isLoading, isError } = useAccounts()
  const openAccountSheet = useUI((s) => s.openAccountSheet)
  const openTxSheet = useUI((s) => s.openTxSheet)
  const navigate = useNavigate()
  const total = accounts.reduce((s, a) => s + (a.balance ?? 0), 0)

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold lg:text-3xl">Dompet</h1>
          <p className="mt-1 text-xs text-muted lg:text-sm">
            Total {accounts.length} rekening · <span className="font-medium text-ink">{formatRupiah(total)}</span>
          </p>
        </div>
        <button
          onClick={() => openAccountSheet()}
          className="flex h-11 shrink-0 items-center gap-2 rounded-full bg-brand pl-3 pr-4 text-sm font-medium text-white transition hover:bg-brand-hover active:scale-95"
        >
          <Plus size={18} /> Tambah
        </button>
      </div>

      {isError && <p className="mt-6 rounded-2xl bg-expense/10 p-4 text-sm text-expense">Gagal memuat rekening. Pastikan backend berjalan.</p>}

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {isLoading &&
          [0, 1].map((i) => (
            <div key={i}>
              <CardSkeleton />
              <div className="mt-3 flex gap-2">
                <div className="sk h-10 flex-1 rounded-full" style={{ background: 'var(--surface)' }} />
                <div className="sk size-10 rounded-full" style={{ background: 'var(--surface)' }} />
              </div>
            </div>
          ))}

        {accounts.map((a) => (
          <div key={a.id}>
            <BankCard account={a} onClick={() => navigate(`/history?account=${a.id}`)} />
            <div className="mt-3 flex gap-2">
              <button onClick={() => openTxSheet({ accountId: a.id })} className="h-10 flex-1 rounded-full bg-surface text-sm font-medium transition hover:bg-surface-2">
                + Catat
              </button>
              <button
                onClick={() => openAccountSheet(a)}
                aria-label={`Edit ${a.bank}`}
                className="grid size-10 place-items-center rounded-full bg-surface transition hover:bg-surface-2"
              >
                <Pencil size={16} />
              </button>
            </div>
          </div>
        ))}

        {!isLoading && (
          <button
            onClick={() => openAccountSheet()}
            className="flex aspect-[1.586] flex-col items-center justify-center gap-2 rounded-[24px] border-2 border-dashed border-line text-sm font-medium text-muted transition hover:border-brand hover:text-brand"
          >
            <Plus size={24} />
            Tambah rekening
          </button>
        )}
      </div>
    </div>
  )
}
