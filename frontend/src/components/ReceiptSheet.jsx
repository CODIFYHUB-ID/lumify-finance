import { useEffect, useRef, useState } from 'react'
import { Camera, ImagePlus, Loader2, RotateCcw, Sparkles } from 'lucide-react'
import Sheet from './ui/Sheet'
import { compressImage } from '../lib/image'
import { errorMessage, useAiParseReceipt } from '../hooks/useData'
import { useUI } from '../store/uiStore'

export default function ReceiptSheet() {
  const open = useUI((s) => s.receiptSheet)
  const close = useUI((s) => s.closeReceiptSheet)
  const openDraft = useUI((s) => s.openDraft)
  const parse = useAiParseReceipt()
  const cameraRef = useRef(null)
  const galleryRef = useRef(null)

  const [blob, setBlob] = useState(null)
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) return
    setBlob(null)
    setError('')
    parse.reset()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // Bebaskan memori URL pratinjau
  useEffect(() => {
    if (!blob) return setPreview('')
    const url = URL.createObjectURL(blob)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [blob])

  const onPick = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setError('')
    try {
      setBlob(await compressImage(file))
    } catch {
      setError('Foto tidak bisa dibaca. Coba foto lain.')
    }
  }

  const submit = async () => {
    if (!blob) return
    setError('')
    try {
      const { draft } = await parse.mutateAsync(blob)
      if (!draft.amount) return setError('Total belanja tidak terbaca. Pastikan struk terlihat jelas & tidak buram.')
      openDraft(draft, 'receipt')
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <Sheet
      open={open}
      onClose={close}
      title="Scan Struk"
      footer={
        blob && (
          <button
            onClick={submit}
            disabled={parse.isPending}
            className="flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-brand font-medium text-white transition hover:bg-brand-hover active:scale-[0.98] disabled:opacity-60"
          >
            {parse.isPending ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
            {parse.isPending ? 'AI sedang membaca struk…' : 'Baca Struk dengan AI'}
          </button>
        )
      }
    >
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={onPick} />
      <input ref={galleryRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={onPick} />

      {preview ? (
        <div className="space-y-3">
          <div className="relative overflow-hidden rounded-3xl bg-surface-2">
            <img src={preview} alt="Pratinjau struk" className="mx-auto max-h-[45dvh] object-contain" />
            {parse.isPending && <div className="scan-line pointer-events-none absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-brand/40 to-transparent" />}
          </div>
          <button type="button" onClick={() => setBlob(null)} disabled={parse.isPending} className="mx-auto flex items-center gap-2 text-sm text-muted hover:text-ink">
            <RotateCcw size={16} /> Ganti foto
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => cameraRef.current?.click()}
            className="flex w-full flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-brand/50 bg-brand-tint px-6 py-10 text-center transition hover:border-brand"
          >
            <span className="grid size-16 place-items-center rounded-full bg-brand text-white shadow-lg shadow-brand/30">
              <Camera size={28} />
            </span>
            <span className="font-medium">Foto struk sekarang</span>
            <span className="text-xs text-muted">Letakkan struk di permukaan rata dengan cahaya cukup</span>
          </button>
          <button
            type="button"
            onClick={() => galleryRef.current?.click()}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-surface-2 text-sm font-medium"
          >
            <ImagePlus size={18} /> Pilih dari galeri
          </button>
          <p className="text-center text-xs text-muted">Foto hanya dibaca AI lalu dibuang — tidak disimpan di server.</p>
        </div>
      )}

      {error && <p className="mt-3 rounded-xl bg-expense/10 px-3 py-2 text-center text-sm text-expense">{error}</p>}
    </Sheet>
  )
}
