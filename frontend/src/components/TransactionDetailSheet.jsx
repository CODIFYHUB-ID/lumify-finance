import { useState } from 'react'
import { ExternalLink, Loader2, MapPin, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import { id as localeId } from 'date-fns/locale'
import Sheet from './ui/Sheet'
import { getCategory } from '../lib/categories'
import { formatRupiah } from '../lib/format'
import { mapsUrl } from '../lib/location'
import { errorMessage, useAccounts, useDeleteTransaction } from '../hooks/useData'
import { useUI } from '../store/uiStore'

const sourceLabel = { manual: 'Manual', voice: 'Suara', receipt: 'Scan struk' }

function Row({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <span className="text-sm text-muted">{label}</span>
      <span className="text-right text-sm font-medium">{children}</span>
    </div>
  )
}

export default function TransactionDetailSheet() {
  const tx = useUI((s) => s.txDetail)
  const close = useUI((s) => s.closeTxDetail)
  const toast = useUI((s) => s.showToast)
  const { data: accounts = [] } = useAccounts()
  const remove = useDeleteTransaction()
  const [confirm, setConfirm] = useState(false)
  const [error, setError] = useState('')

  const onClose = () => {
    setConfirm(false)
    setError('')
    close()
  }

  if (!tx) return null
  const cat = getCategory(tx.category)
  const Icon = cat.icon
  const account = accounts.find((a) => a.id === tx.accountId)
  const income = tx.type === 'income'

  const doDelete = async () => {
    try {
      await remove.mutateAsync(tx.id)
      toast('Transaksi dihapus, saldo dikembalikan')
      onClose()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <Sheet open onClose={onClose} title="Detail Transaksi">
      <div className="flex flex-col items-center text-center">
        <span className="grid size-14 place-items-center rounded-full bg-surface-2">
          <Icon size={24} strokeWidth={1.75} />
        </span>
        <p className="mt-3 text-sm text-muted">{tx.note || cat.label}</p>
        <p className={`text-3xl font-semibold tabular-nums ${income ? 'text-income' : 'text-expense'}`}>
          {income ? '+' : '−'}
          {formatRupiah(tx.amount)}
        </p>
      </div>

      <div className="mt-5 divide-y divide-line rounded-2xl bg-surface-2 px-4">
        <Row label="Jenis">{income ? 'Pemasukan' : 'Pengeluaran'}</Row>
        <Row label="Kategori">{cat.label}</Row>
        <Row label="Rekening">{account ? `${account.bank}${account.last4 ? ` ·${account.last4}` : ''}` : 'Rekening terhapus'}</Row>
        <Row label="Waktu">{format(new Date(tx.occurredAt), "EEEE, d MMMM yyyy 'pukul' HH:mm", { locale: localeId })}</Row>
        <Row label="Dicatat lewat">{sourceLabel[tx.source] || 'Manual'}</Row>
      </div>

      {tx.location && (
        <a
          href={mapsUrl(tx.location)}
          target="_blank"
          rel="noreferrer"
          className="mt-3 flex items-center gap-3 rounded-2xl bg-surface-2 p-4 transition hover:bg-brand-tint"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand text-white">
            <MapPin size={18} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">{tx.location.label || 'Lokasi transaksi'}</span>
            <span className="block text-xs text-muted">
              {tx.location.lat.toFixed(5)}, {tx.location.lng.toFixed(5)}
            </span>
          </span>
          <ExternalLink size={16} className="shrink-0 text-muted" />
        </a>
      )}

      {error && <p className="mt-3 rounded-xl bg-expense/10 px-3 py-2 text-center text-sm text-expense">{error}</p>}

      <div className="mt-4">
        {confirm ? (
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => setConfirm(false)} className="h-12 rounded-2xl bg-surface-2 text-sm font-medium">
              Batal
            </button>
            <button
              onClick={doDelete}
              disabled={remove.isPending}
              className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-expense text-sm font-medium text-white disabled:opacity-60"
            >
              {remove.isPending && <Loader2 size={16} className="animate-spin" />} Ya, hapus
            </button>
          </div>
        ) : (
          <button onClick={() => setConfirm(true)} className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-medium text-expense hover:bg-expense/10">
            <Trash2 size={16} /> Hapus transaksi
          </button>
        )}
      </div>
    </Sheet>
  )
}
