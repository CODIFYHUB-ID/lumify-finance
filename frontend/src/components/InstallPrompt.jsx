import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Download, MoreVertical, PlusSquare, Share, X } from 'lucide-react'
import Sheet from './ui/Sheet'
import { promptInstall, useInstall } from '../lib/pwa'
import { useUI } from '../store/uiStore'

const KEY = 'lumify-install-dismissed'
const SNOOZE_MS = 7 * 24 * 3600e3 // tidak muncul lagi selama 7 hari setelah "Nanti"
const DELAY_MS = 3500

function snoozed() {
  try {
    const t = Number(localStorage.getItem(KEY))
    return t && Date.now() - t < SNOOZE_MS
  } catch {
    return false
  }
}

// Petunjuk pasang manual (iPhone/iPad tidak punya tombol install otomatis)
export function IosInstallSheet({ open, onClose }) {
  const steps = [
    { icon: Share, text: 'Ketuk ikon Bagikan di bilah bawah Safari' },
    { icon: PlusSquare, text: 'Pilih “Tambahkan ke Layar Utama”' },
    { icon: Download, text: 'Ketuk “Tambah” — ikon Lumify muncul di layar utama' },
  ]
  return (
    <Sheet open={open} onClose={onClose} title="Pasang di iPhone / iPad">
      <ol className="space-y-3">
        {steps.map(({ icon: Icon, text }, i) => (
          <li key={i} className="flex items-center gap-3 rounded-2xl bg-surface-2 p-3.5">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand text-white">
              <Icon size={18} />
            </span>
            <span className="text-sm">
              <b className="mr-1 text-brand">{i + 1}.</b>
              {text}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-xs text-muted">Gunakan Safari. Di iOS, browser lain tidak selalu menampilkan opsi ini.</p>
    </Sheet>
  )
}

// Petunjuk untuk browser yang tidak mengirim event install (mis. Firefox/Safari desktop)
export function GenericInstallSheet({ open, onClose }) {
  return (
    <Sheet open={open} onClose={onClose} title="Pasang Lumify">
      <div className="flex items-start gap-3 rounded-2xl bg-surface-2 p-3.5 text-sm">
        <MoreVertical size={18} className="mt-0.5 shrink-0 text-brand" />
        <p>
          Buka menu browser (⋮) lalu pilih <b>“Instal aplikasi”</b> atau <b>“Tambahkan ke layar utama”</b>. Di Chrome desktop, klik ikon install di kanan
          kolom alamat.
        </p>
      </div>
    </Sheet>
  )
}

// Popup ajakan install yang muncul sendiri di bawah layar
export default function InstallPrompt() {
  const { canInstall, installed, ios } = useInstall()
  const { pathname } = useLocation()
  const showToast = useUI((s) => s.showToast)
  const [ready, setReady] = useState(false)
  const [hidden, setHidden] = useState(snoozed)
  const [iosHelp, setIosHelp] = useState(false)

  // Beri jeda agar tidak langsung mengganggu saat halaman baru terbuka
  useEffect(() => {
    const t = setTimeout(() => setReady(true), DELAY_MS)
    return () => clearTimeout(t)
  }, [])

  const eligible = !installed && (canInstall || ios)
  if (!eligible || !ready || hidden) return <IosInstallSheet open={iosHelp} onClose={() => setIosHelp(false)} />

  const dismiss = () => {
    try {
      localStorage.setItem(KEY, String(Date.now()))
    } catch {
      /* abaikan */
    }
    setHidden(true)
  }

  const install = async () => {
    if (ios) return setIosHelp(true)
    const ok = await promptInstall()
    if (ok) showToast('Lumify terpasang di perangkat Anda')
    else dismiss()
  }

  const onLogin = pathname === '/login'

  return (
    <>
      <div
        role="dialog"
        aria-label="Pasang aplikasi Lumify"
        className={`anim-sheet fixed inset-x-4 z-40 mx-auto max-w-md rounded-3xl bg-inverse p-4 text-inverse-ink shadow-2xl ring-1 ring-white/10 lg:inset-x-auto lg:right-8 lg:mx-0 lg:w-[22rem] ${
          onLogin ? 'bottom-[max(1rem,env(safe-area-inset-bottom))]' : 'bottom-[max(6.5rem,calc(env(safe-area-inset-bottom)+5.5rem))] lg:bottom-28'
        }`}
      >
        <button onClick={dismiss} aria-label="Tutup" className="absolute right-3 top-3 grid size-8 place-items-center rounded-full text-white/60 hover:bg-white/10">
          <X size={16} />
        </button>
        <div className="flex items-center gap-3 pr-6">
          <img src="/icons/icon-192.png" alt="" className="size-14 shrink-0 rounded-2xl" />
          <div className="min-w-0">
            <p className="font-semibold">Pasang Lumify Finance</p>
            <p className="text-xs text-white/65">Buka lebih cepat dari layar utama, tampil layar penuh seperti aplikasi.</p>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
          <button onClick={install} className="flex h-11 items-center justify-center gap-2 rounded-full bg-brand text-sm font-medium text-white transition hover:bg-brand-hover active:scale-[0.97]">
            <Download size={16} /> {ios ? 'Cara memasang' : 'Pasang sekarang'}
          </button>
          <button onClick={dismiss} className="h-11 rounded-full px-4 text-sm text-white/70 hover:bg-white/10">
            Nanti
          </button>
        </div>
      </div>
      <IosInstallSheet open={iosHelp} onClose={() => setIosHelp(false)} />
    </>
  )
}
