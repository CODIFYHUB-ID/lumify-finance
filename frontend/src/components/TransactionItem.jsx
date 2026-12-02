import { MapPin } from 'lucide-react'
import { format } from 'date-fns'
import { id as localeId } from 'date-fns/locale'
import { getCategory } from '../lib/categories'
import { formatRupiah } from '../lib/format'
import { useUI } from '../store/uiStore'

export default function TransactionItem({ tx, account, showDate = true }) {
  const openDetail = useUI((s) => s.openTxDetail)
  const cat = getCategory(tx.category)
  const Icon = cat.icon
  const income = tx.type === 'income'
  const date = new Date(tx.occurredAt)

  return (
    <li>
      <button onClick={() => openDetail(tx)} className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-2xl px-2 py-1.5 text-left transition hover:bg-surface-2">
        <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${income ? 'bg-income/12 text-income' : 'bg-tile text-ink'}`}>
          <Icon size={20} strokeWidth={1.75} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{tx.note || cat.label}</span>
          <span className="block truncate text-xs text-muted">
            {format(date, 'HH:mm')}
            {showDate && ` • ${format(date, 'd MMM yyyy', { locale: localeId })}`}
            {account && ` • ${account.bank}`}
          </span>
          {tx.location && (
            <span className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted">
              <MapPin size={12} className="shrink-0" /> <span className="truncate">{tx.location.label || 'Lokasi tersimpan'}</span>
            </span>
          )}
        </span>
        <span className={`shrink-0 text-sm font-medium tabular-nums ${income ? 'text-income' : 'text-expense'}`}>
          {income ? '+' : '−'}
          {formatRupiah(tx.amount)}
        </span>
      </button>
    </li>
  )
}
