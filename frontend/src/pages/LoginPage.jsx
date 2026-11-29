import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Mic, ScanLine, MapPin, Loader2 } from 'lucide-react'
import { useAuth } from '../store/authStore'
import ThemeToggle from '../components/ThemeToggle'

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
    </svg>
  )
}

const features = [
  { icon: Mic, label: 'Catat pakai suara' },
  { icon: ScanLine, label: 'Scan struk otomatis' },
  { icon: MapPin, label: 'Lokasi tiap transaksi' },
]

function CardStack() {
  return (
    <div className="relative mx-auto h-56 w-full max-w-xs lg:h-64 lg:max-w-sm">
      <div className="absolute inset-x-0 top-0 h-40 rounded-[28px] bg-[#FFC94D] p-5 lg:h-48">
        <div className="flex justify-between text-sm font-medium text-black/80">
          <span>BCA</span>
          <span>•••• 7216</span>
        </div>
      </div>
      <div className="absolute inset-x-0 top-9 h-44 rounded-[28px] bg-[#0A0A0A] p-5 text-white ring-1 ring-white/10 lg:top-10 lg:h-52">
        <div className="flex justify-between text-sm text-white/70">
          <span>Mandiri</span>
          <span>•••• 4364</span>
        </div>
      </div>
      <div className="absolute inset-x-0 top-[4.5rem] h-44 rounded-[28px] bg-brand p-5 text-white shadow-lg shadow-brand/30 lg:top-20 lg:h-52">
        <div className="flex justify-between text-sm text-white/80">
          <span>Saldo</span>
          <span>•••• 1208</span>
        </div>
        <p className="mt-5 text-3xl font-semibold tabular-nums lg:mt-8 lg:text-4xl">Rp 3.922.400</p>
        <p className="mt-6 text-xs text-white/80 lg:mt-9">Lumify Finance</p>
      </div>
    </div>
  )
}

export default function LoginPage() {
  const { user, loading, error, signInWithGoogle } = useAuth()
  const [busy, setBusy] = useState(false)

  if (!loading && user) return <Navigate to="/" replace />

  const handleLogin = async () => {
    setBusy(true)
    await signInWithGoogle()
    setBusy(false)
  }

  return (
    <div className="relative mx-auto flex min-h-dvh max-w-md flex-col px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] lg:grid lg:max-w-none lg:grid-cols-2 lg:gap-6 lg:p-6">
      {/* Kiri (desktop): panel brand. Mobile: bagian atas halaman */}
      <div className="flex flex-1 flex-col lg:rounded-[32px] lg:bg-surface lg:p-12">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src="/favicon.svg" alt="" className="size-10 rounded-xl" />
            <span className="text-lg font-semibold">
              Lumify <span className="text-brand">Finance</span>
            </span>
          </div>
          <ThemeToggle className="lg:absolute lg:right-10 lg:top-10 lg:bg-surface" />
        </header>

        <section className="mt-10 flex-1 lg:flex lg:flex-col lg:justify-center">
          <CardStack />

          <h1 className="mt-10 text-[28px] font-semibold leading-tight lg:text-4xl xl:text-[44px]">
            Atur keuangan tiap <span className="text-brand">m&#8209;banking</span> dalam satu tempat
          </h1>
          <p className="mt-3 text-sm text-muted lg:max-w-lg lg:text-base">
            Catat pemasukan dan pengeluaran dengan suara atau foto struk, lengkap dengan lokasi dan kategori otomatis.
          </p>

          <ul className="mt-6 flex flex-wrap gap-2">
            {features.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2 rounded-full bg-surface px-3.5 py-2 text-xs font-medium lg:bg-surface-2 lg:text-sm">
                <Icon size={16} strokeWidth={1.75} className="text-brand" />
                {label}
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Kanan (desktop): kartu login di tengah. Mobile: tombol di bawah */}
      <div className="mt-8 lg:mt-0 lg:grid lg:place-items-center">
        <div className="w-full lg:max-w-sm">
          <div className="hidden lg:mb-8 lg:block">
            <h2 className="text-3xl font-semibold">Selamat datang</h2>
            <p className="mt-2 text-sm text-muted">Masuk untuk mulai mengelola keuanganmu.</p>
          </div>
          {error && (
            <p role="alert" className="mb-3 rounded-2xl bg-expense/10 px-4 py-3 text-center text-sm text-expense">
              {error}
            </p>
          )}
          <button
            onClick={handleLogin}
            disabled={busy || loading}
            className="flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-inverse text-[15px] font-medium text-inverse-ink transition hover:opacity-90 active:scale-[0.97] disabled:opacity-60"
          >
            {busy ? <Loader2 size={20} className="animate-spin" /> : <GoogleIcon />}
            {busy ? 'Menghubungkan…' : 'Masuk dengan Google'}
          </button>
          <p className="mt-4 text-center text-xs text-muted">
            Dengan masuk, data keuanganmu tersimpan terpisah dan hanya bisa diakses akunmu.
          </p>
        </div>
      </div>
    </div>
  )
}
