import { useEffect, useState } from 'react'
import { Check, Loader2, Trash2 } from 'lucide-react'
import Sheet from './ui/Sheet'
import { Chip, Label, MoneyInput, TextInput } from './ui/Field'
import BankCard from './BankCard'
import { bankPresets, cardDesigns } from '../lib/cardDesigns'
import { errorMessage, useDeleteAccount, useSaveAccount } from '../hooks/useData'
import { useUI } from '../store/uiStore'

const empty = { bank: '', name: '', last4: '', initialBalance: 0, design: 'ember' }

export default function AccountSheet() {
  const state = useUI((s) => s.accountSheet)
  const close = useUI((s) => s.closeAccountSheet)
  const toast = useUI((s) => s.showToast)
  const editing = state?.account
  const [form, setForm] = useState(empty)
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const save = useSaveAccount()
  const remove = useDeleteAccount()

  useEffect(() => {
    if (!state) return
    setForm(editing ? { bank: editing.bank, name: editing.name || '', last4: editing.last4 || '', initialBalance: editing.initialBalance ?? 0, design: editing.design } : empty)
    setError('')
    setConfirmDelete(false)
  }, [state, editing])

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }))
  const isPreset = bankPresets.includes(form.bank)

  const submit = async (e) => {
    e?.preventDefault()
    if (!form.bank.trim()) return setError('Pilih atau tulis nama bank')
    if (form.last4 && !/^\d{4}$/.test(form.last4)) return setError('4 digit terakhir harus berupa 4 angka')
    try {
      await save.mutateAsync({ id: editing?.id, ...form, bank: form.bank.trim(), name: form.name.trim() })
      toast(editing ? 'Rekening diperbarui' : 'Rekening ditambahkan')
      close()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const doDelete = async () => {
    try {
      const r = await remove.mutateAsync(editing.id)
      toast(`Rekening dihapus${r.deletedTransactions ? ` beserta ${r.deletedTransactions} transaksi` : ''}`)
      close()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  // Saldo pratinjau: saat edit, saldo berjalan ikut bergeser bila saldo awal diubah
  const previewBalance = editing ? editing.balance + (form.initialBalance - (editing.initialBalance ?? 0)) : form.initialBalance

  return (
    <Sheet
      open={!!state}
      onClose={close}
      title={editing ? 'Edit Rekening' : 'Tambah Rekening'}
      footer={
        <div className="space-y-2">
          {error && <p className="rounded-xl bg-expense/10 px-3 py-2 text-center text-sm text-expense">{error}</p>}
          <button
            onClick={submit}
            disabled={save.isPending}
            className="flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-brand font-medium text-white transition hover:bg-brand-hover active:scale-[0.98] disabled:opacity-60"
          >
            {save.isPending && <Loader2 size={18} className="animate-spin" />}
            {editing ? 'Simpan Perubahan' : 'Tambah Rekening'}
          </button>
        </div>
      }
    >
      <form onSubmit={submit} className="space-y-5">
        <div className="mx-auto max-w-[20rem] px-2 pb-2 pt-1">
          <BankCard account={{ ...form, balance: previewBalance }} reveal />
        </div>

        <div>
          <Label hint={cardDesigns.find((d) => d.id === form.design)?.name}>Desain kartu</Label>
          <div className="-mx-5 flex snap-x gap-3 overflow-x-auto overscroll-x-contain px-5 pb-3 pt-1 [scrollbar-width:none]">
            {cardDesigns.map((d) => (
              <div key={d.id} className="relative w-[5.5rem] shrink-0 snap-start">
                <BankCard size="sm" design={d.id} account={{ bank: d.name }} animated={false} onClick={() => set('design')(d.id)} glow={form.design === d.id} />
                {form.design === d.id && (
                  <span className="pointer-events-none absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-brand text-white ring-2 ring-surface">
                    <Check size={12} strokeWidth={3} />
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div>
          <Label>Bank / e-wallet</Label>
          <div className="flex flex-wrap gap-2">
            {bankPresets.map((b) => (
              <Chip key={b} active={form.bank === b} onClick={() => set('bank')(b)}>
                {b}
              </Chip>
            ))}
          </div>
          <input
            className="mt-2 h-11 w-full rounded-2xl bg-surface-2 px-4 text-sm outline-none focus:ring-2 focus:ring-brand"
            placeholder="Atau tulis nama bank lain…"
            value={isPreset ? '' : form.bank}
            onChange={set('bank')}
            maxLength={40}
          />
        </div>

        <div className="grid grid-cols-[1fr_7rem] gap-3">
          <TextInput label="Label (opsional)" placeholder="mis. Tabungan, Gaji" value={form.name} onChange={set('name')} maxLength={40} />
          <TextInput
            label="4 digit akhir"
            placeholder="0000"
            inputMode="numeric"
            value={form.last4}
            onChange={(e) => set('last4')(e.target.value.replace(/\D/g, '').slice(0, 4))}
          />
        </div>

        <MoneyInput label={editing ? 'Saldo awal' : 'Saldo awal saat ini'} value={form.initialBalance} onChange={set('initialBalance')} />
        {editing && <p className="-mt-3 text-xs text-muted">Mengubah saldo awal ikut menggeser saldo sekarang dengan selisih yang sama.</p>}

        {editing && (
          <div className="rounded-2xl border border-expense/30 p-4">
            {confirmDelete ? (
              <div className="space-y-3">
                <p className="text-sm">
                  Hapus <b>{editing.bank}</b> beserta <b>semua transaksinya</b>? Tindakan ini tidak bisa dibatalkan.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setConfirmDelete(false)} className="h-11 rounded-xl bg-surface-2 text-sm font-medium">
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={doDelete}
                    disabled={remove.isPending}
                    className="flex h-11 items-center justify-center gap-2 rounded-xl bg-expense text-sm font-medium text-white disabled:opacity-60"
                  >
                    {remove.isPending && <Loader2 size={16} className="animate-spin" />} Ya, hapus
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" onClick={() => setConfirmDelete(true)} className="flex items-center gap-2 text-sm font-medium text-expense">
                <Trash2 size={16} /> Hapus rekening
              </button>
            )}
          </div>
        )}
      </form>
    </Sheet>
  )
}
