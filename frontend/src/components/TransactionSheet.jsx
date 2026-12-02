import { useCallback, useEffect, useState } from 'react'
import { Loader2, MapPin, MapPinOff, Pencil, RefreshCw, Sparkles } from 'lucide-react'
import { formatRupiah } from '../lib/format'
import { format } from 'date-fns'
import Sheet from './ui/Sheet'
import { Chip, Label, Segmented, inputClass } from './ui/Field'
import AmountPad from './AmountPad'
import { categories } from '../lib/categories'
import { getDesign } from '../lib/cardDesigns'
import { getPosition, reverseGeocode } from '../lib/location'
import { errorMessage, useAccounts, useCreateTransaction } from '../hooks/useData'
import { useUI } from '../store/uiStore'

const nowLocal = () => format(new Date(), "yyyy-MM-dd'T'HH:mm")

export default function TransactionSheet() {
  const state = useUI((s) => s.txSheet)
  const close = useUI((s) => s.closeTxSheet)
  const toast = useUI((s) => s.showToast)
  const openAccountSheet = useUI((s) => s.openAccountSheet)
  const { data: accounts = [] } = useAccounts()
  const create = useCreateTransaction()

  const [type, setType] = useState('expense')
  const [amount, setAmount] = useState(0)
  const [accountId, setAccountId] = useState('')
  const [category, setCategory] = useState('makanan')
  const [note, setNote] = useState('')
  const [when, setWhen] = useState(nowLocal)
  const [loc, setLoc] = useState({ status: 'idle' }) // idle | loading | ok | error | off
  const [error, setError] = useState('')
  const [step, setStep] = useState('amount') // 'amount' (papan angka) | 'detail'

  const fetchLocation = useCallback(async () => {
    setLoc({ status: 'loading' })
    try {
      const pos = await getPosition()
      setLoc({ status: 'ok', ...pos, label: null })
      const label = await reverseGeocode(pos.lat, pos.lng)
      setLoc((l) => (l.status === 'ok' ? { ...l, label } : l))
    } catch (e) {
      setLoc({ status: 'error', message: e.message })
    }
  }, [])

  // Reset form setiap sheet dibuka; isi dari draf AI bila ada
  useEffect(() => {
    if (!state) return
    const d = state.draft
    setType(d?.type || 'expense')
    setAmount(d?.amount || 0)
    setCategory(d?.category || (d?.type === 'income' ? 'gaji' : 'makanan'))
    setNote(d?.note || '')
    setWhen(d?.occurredAt && Date.parse(d.occurredAt) <= Date.now() ? format(new Date(d.occurredAt), "yyyy-MM-dd'T'HH:mm") : nowLocal())
    setError('')
    setStep(d?.amount ? 'detail' : 'amount')
    if (state.accountId || d?.accountId) setAccountId(state.accountId || d.accountId)
    fetchLocation()
  }, [state, fetchLocation])

  const draft = state?.draft

  useEffect(() => {
    if (state && accounts.length && !accounts.some((a) => a.id === accountId)) setAccountId(state.accountId || accounts[0].id)
  }, [state, accounts, accountId])

  const changeType = (t) => {
    setType(t)
    setCategory(categories[t][0].id)
  }

  const submit = async (e) => {
    e?.preventDefault()
    if (!accountId) return setError('Pilih rekening dulu')
    if (!amount) return setError('Isi nominal transaksi')
    try {
      await create.mutateAsync({
        accountId,
        type,
        amount,
        category,
        note: note.trim(),
        source: state?.source || 'manual',
        occurredAt: new Date(when).toISOString(),
        location: loc.status === 'ok' ? { lat: loc.lat, lng: loc.lng, accuracy: loc.accuracy, ...(loc.label ? { label: loc.label } : {}) } : null,
      })
      toast(type === 'expense' ? 'Pengeluaran dicatat' : 'Pemasukan dicatat')
      close()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const noAccounts = !accounts.length

  return (
    <Sheet
      open={!!state}
      onClose={close}
      title={step === 'amount' ? 'Catat Transaksi' : 'Detail Transaksi'}
      footer={
        !noAccounts && (
          <div className="space-y-2">
            {error && <p className="rounded-xl bg-expense/10 px-3 py-2 text-center text-sm text-expense">{error}</p>}
            {step === 'amount' ? (
              <button
                onClick={() => (amount ? (setError(''), setStep('detail')) : setError('Isi nominal transaksi'))}
                disabled={!amount}
                className="flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-brand font-semibold text-white shadow-lg shadow-brand/30 transition hover:bg-brand-hover active:scale-[0.98] disabled:opacity-40 disabled:shadow-none"
              >
                Lanjut
              </button>
            ) : (
              <button
                onClick={submit}
                disabled={create.isPending}
                className="flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-brand font-semibold text-white shadow-lg shadow-brand/30 transition hover:bg-brand-hover active:scale-[0.98] disabled:opacity-60"
              >
                {create.isPending && <Loader2 size={18} className="animate-spin" />}
                Simpan {formatRupiah(amount)}
              </button>
            )}
          </div>
        )
      }
    >
      {noAccounts ? (
        <div className="py-6 text-center">
          <p className="text-sm text-muted">Tambahkan rekening m-banking dulu sebelum mencatat transaksi.</p>
          <button
            onClick={() => {
              close()
              openAccountSheet()
            }}
            className="mt-4 h-11 rounded-full bg-brand px-5 text-sm font-medium text-white"
          >
            Tambah Rekening
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          {draft && (state.source === 'voice' || state.source === 'receipt') && (
            <div className="rounded-2xl bg-brand-tint p-3 text-sm">
              <p className="flex items-center gap-2 font-medium text-brand">
                <Sparkles size={16} /> Diisi otomatis oleh AI — periksa lalu simpan
              </p>
              {draft.confidence === 'low' && <p className="mt-1 text-xs text-muted">AI kurang yakin dengan hasil ini, cek ulang nominal & kategori.</p>}
              {draft.items?.length > 0 && (
                <ul className="mt-2 max-h-32 space-y-0.5 overflow-y-auto text-xs">
                  {draft.items.map((it, i) => (
                    <li key={i} className="flex justify-between gap-3">
                      <span className="truncate">{it.name}</span>
                      <span className="shrink-0 tabular-nums">{formatRupiah(it.price)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <Segmented
            value={type}
            onChange={changeType}
            options={[
              { value: 'expense', label: 'Pengeluaran', activeClass: 'bg-expense text-white' },
              { value: 'income', label: 'Pemasukan', activeClass: 'bg-income text-white' },
            ]}
          />

          {step === 'amount' ? (
            <AmountPad value={amount} onChange={setAmount} tone={type} hint={type === 'income' ? 'Nominal pemasukan' : 'Nominal pengeluaran'} />
          ) : (
          <>
          <button
            type="button"
            onClick={() => setStep('amount')}
            className="flex w-full items-center justify-between rounded-[22px] bg-brand-tint px-4 py-3 text-left"
          >
            <span>
              <span className="block text-xs font-medium text-muted">{type === 'income' ? 'Pemasukan' : 'Pengeluaran'}</span>
              <span className={`block text-[26px] font-bold tabular-nums tracking-tight ${type === 'income' ? 'text-income' : 'text-ink'}`}>{formatRupiah(amount)}</span>
            </span>
            <span className="flex items-center gap-1 rounded-full bg-surface px-3 py-1.5 text-xs font-semibold text-brand">
              <Pencil size={13} /> Ubah
            </span>
          </button>

          <div>
            <Label>Rekening</Label>
            <div className="flex flex-wrap gap-2">
              {accounts.map((a) => (
                <Chip key={a.id} active={a.id === accountId} onClick={() => setAccountId(a.id)}>
                  <span className="size-3 rounded-full ring-1 ring-white/40" style={{ background: getDesign(a.design).bg }} />
                  {a.bank}
                  {a.last4 && <span className="opacity-70">·{a.last4}</span>}
                </Chip>
              ))}
            </div>
          </div>

          <div>
            <Label>Kategori</Label>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {categories[type].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setCategory(id)}
                  className={`flex flex-col items-center gap-1.5 rounded-2xl py-3 text-xs font-medium transition active:scale-95 ${
                    category === id ? 'bg-brand text-white' : 'bg-surface-2'
                  }`}
                >
                  <Icon size={20} strokeWidth={1.75} />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <label className="block">
            <Label>Catatan (opsional)</Label>
            <input className={inputClass} placeholder="mis. Makan siang bareng tim" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} />
          </label>

          <label className="block">
            <Label>Waktu</Label>
            <input type="datetime-local" className={inputClass} value={when} onChange={(e) => setWhen(e.target.value)} max={nowLocal()} />
          </label>

          <div>
            <Label>Lokasi</Label>
            <div className="flex items-center gap-3 rounded-2xl bg-surface-2 p-3">
              <span className={`grid size-10 shrink-0 place-items-center rounded-full ${loc.status === 'ok' ? 'bg-brand text-white' : 'bg-surface text-muted'}`}>
                {loc.status === 'loading' ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : loc.status === 'ok' ? (
                  <MapPin size={18} />
                ) : (
                  <MapPinOff size={18} />
                )}
              </span>
              <div className="min-w-0 flex-1 text-sm">
                {loc.status === 'loading' && <p className="text-muted">Mengambil lokasi…</p>}
                {loc.status === 'ok' && (
                  <>
                    <p className="truncate font-medium">{loc.label || 'Lokasi tersimpan'}</p>
                    <p className="text-xs text-muted">
                      {loc.lat.toFixed(5)}, {loc.lng.toFixed(5)} · ±{loc.accuracy} m
                    </p>
                  </>
                )}
                {loc.status === 'error' && <p className="text-muted">{loc.message}</p>}
                {loc.status === 'off' && <p className="text-muted">Tanpa lokasi</p>}
              </div>
              {loc.status === 'ok' ? (
                <button type="button" onClick={() => setLoc({ status: 'off' })} className="text-xs font-medium text-muted hover:text-ink">
                  Hapus
                </button>
              ) : (
                loc.status !== 'loading' && (
                  <button type="button" onClick={fetchLocation} aria-label="Ambil lokasi lagi" className="grid size-9 place-items-center rounded-full bg-surface">
                    <RefreshCw size={16} />
                  </button>
                )
              )}
            </div>
          </div>
          </>
          )}
        </form>
      )}
    </Sheet>
  )
}
