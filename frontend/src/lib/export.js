import { format } from 'date-fns'
import { getCategory } from './categories'

const esc = (v) => {
  const s = String(v ?? '')
  // Cegah formula injection saat dibuka di Excel/Sheets
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
}

// Unduh transaksi sebagai CSV (BOM agar Excel membaca UTF-8 dengan benar)
export function exportTransactionsCsv(transactions, accounts) {
  const byId = Object.fromEntries(accounts.map((a) => [a.id, a]))
  const header = ['Tanggal', 'Jam', 'Jenis', 'Kategori', 'Catatan', 'Rekening', 'Nominal', 'Lokasi', 'Latitude', 'Longitude', 'Sumber']
  const rows = transactions.map((t) => {
    const d = new Date(t.occurredAt)
    const acc = byId[t.accountId]
    return [
      format(d, 'yyyy-MM-dd'),
      format(d, 'HH:mm'),
      t.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
      getCategory(t.category).label,
      t.note,
      acc ? `${acc.bank}${acc.name ? ` - ${acc.name}` : ''}` : 'Rekening terhapus',
      t.type === 'income' ? t.amount : -t.amount,
      t.location?.label ?? '',
      t.location?.lat ?? '',
      t.location?.lng ?? '',
      t.source === 'voice' ? 'Suara' : t.source === 'receipt' ? 'Scan struk' : 'Manual',
    ].map(esc)
  })
  const csv = '﻿' + [header.map(esc), ...rows].map((r) => r.join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: `lumify-transaksi-${format(new Date(), 'yyyy-MM-dd')}.csv` })
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return rows.length
}
