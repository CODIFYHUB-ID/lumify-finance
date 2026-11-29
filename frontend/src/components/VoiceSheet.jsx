import { useEffect, useRef, useState } from 'react'
import { Loader2, Mic, Sparkles, Square } from 'lucide-react'
import Sheet from './ui/Sheet'
import { errorMessage, useAiParseText } from '../hooks/useData'
import { useUI } from '../store/uiStore'

const SpeechRecognition = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null

const examples = ['Makan bakso 25rb pakai BCA', 'Gajian 5 juta masuk Mandiri', 'Isi bensin 50 ribu tadi pagi']

const speechErrors = {
  'not-allowed': 'Izin mikrofon ditolak. Aktifkan di pengaturan browser.',
  'service-not-allowed': 'Izin mikrofon ditolak. Aktifkan di pengaturan browser.',
  'no-speech': 'Tidak terdengar suara. Coba lagi.',
  'audio-capture': 'Mikrofon tidak ditemukan.',
  network: 'Pengenalan suara butuh koneksi internet.',
}

export default function VoiceSheet() {
  const open = useUI((s) => s.voiceSheet)
  const close = useUI((s) => s.closeVoiceSheet)
  const openDraft = useUI((s) => s.openDraft)
  const parse = useAiParseText()

  const [text, setText] = useState('')
  const [interim, setInterim] = useState('')
  const [listening, setListening] = useState(false)
  const [error, setError] = useState('')
  const recRef = useRef(null)

  const stop = () => recRef.current?.stop()

  const start = () => {
    if (!SpeechRecognition) return
    setError('')
    const rec = new SpeechRecognition()
    rec.lang = 'id-ID'
    rec.interimResults = true
    rec.continuous = false
    rec.maxAlternatives = 1
    rec.onresult = (e) => {
      let finalText = ''
      let interimText = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript
        if (e.results[i].isFinal) finalText += t
        else interimText += t
      }
      if (finalText) setText((prev) => `${prev} ${finalText}`.trim())
      setInterim(interimText)
    }
    rec.onerror = (e) => e.error !== 'aborted' && setError(speechErrors[e.error] || 'Pengenalan suara gagal, coba lagi.')
    rec.onend = () => {
      setListening(false)
      setInterim('')
    }
    recRef.current = rec
    rec.start()
    setListening(true)
  }

  // Reset saat dibuka, mulai merekam otomatis; hentikan saat ditutup
  useEffect(() => {
    if (!open) return
    setText('')
    setInterim('')
    setError('')
    parse.reset()
    if (SpeechRecognition) start()
    return () => recRef.current?.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const submit = async () => {
    stop()
    const value = text.trim()
    if (value.length < 2) return setError('Ucapkan atau ketik transaksinya dulu')
    try {
      const { draft } = await parse.mutateAsync(value)
      if (!draft.amount) return setError('AI tidak menemukan nominal. Coba sebutkan jumlahnya, mis. "kopi 25 ribu".')
      openDraft(draft, 'voice')
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <Sheet
      open={open}
      onClose={close}
      title="Catat dengan Suara"
      footer={
        <button
          onClick={submit}
          disabled={parse.isPending || !text.trim()}
          className="flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-brand font-medium text-white transition hover:bg-brand-hover active:scale-[0.98] disabled:opacity-50"
        >
          {parse.isPending ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
          {parse.isPending ? 'AI sedang membaca…' : 'Proses dengan AI'}
        </button>
      }
    >
      <div className="flex flex-col items-center py-2">
        {SpeechRecognition ? (
          <>
            <button
              type="button"
              onClick={listening ? stop : start}
              aria-label={listening ? 'Berhenti merekam' : 'Mulai merekam'}
              className="relative grid size-24 place-items-center rounded-full bg-brand text-white shadow-xl shadow-brand/40 transition active:scale-95"
            >
              {listening && <span className="absolute inset-0 animate-ping rounded-full bg-brand/40" />}
              {listening ? <Square size={28} fill="currentColor" /> : <Mic size={34} />}
            </button>
            <p className="mt-4 text-sm text-muted">{listening ? 'Mendengarkan… bicara sekarang' : 'Ketuk mikrofon untuk bicara'}</p>
          </>
        ) : (
          <p className="rounded-2xl bg-surface-2 p-3 text-center text-sm text-muted">
            Browser ini belum mendukung input suara. Gunakan Chrome/Safari, atau ketik saja di bawah.
          </p>
        )}
      </div>

      <label className="mt-4 block">
        <span className="mb-1.5 block text-xs font-medium text-muted">Hasil ucapan (bisa diedit)</span>
        <textarea
          value={interim ? `${text} ${interim}`.trim() : text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          maxLength={1000}
          placeholder="mis. Makan siang 35 ribu pakai Mandiri"
          className="w-full resize-none rounded-2xl bg-surface-2 p-4 text-[15px] outline-none focus:ring-2 focus:ring-brand"
        />
      </label>

      {!text && (
        <div className="mt-3 flex flex-wrap gap-2">
          {examples.map((ex) => (
            <button key={ex} type="button" onClick={() => setText(ex)} className="rounded-full bg-surface-2 px-3 py-1.5 text-xs text-muted hover:text-ink">
              “{ex}”
            </button>
          ))}
        </div>
      )}

      {error && <p className="mt-3 rounded-xl bg-expense/10 px-3 py-2 text-center text-sm text-expense">{error}</p>}
    </Sheet>
  )
}
