import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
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

/** Ilustrasi: tiga kartu melayang + koin, gaya dompet digital. */
function FloatingCards() {
  const coin = 'grid place-items-center rounded-full bg-[radial-gradient(circle_at_30%_30%,#FFB37A,#FF5500_60%,#C23A00)] font-display font-black text-white shadow-[0_10px_24px_-8px_rgba(255,85,0,.8)]'
  return (
    <div className="relative mx-auto h-64 w-72" aria-hidden="true">
      <div className="anim-float absolute left-6 top-20 h-36 w-56 -rotate-[18deg] rounded-[22px] bg-[#36454F] shadow-2xl ring-1 ring-white/10" />
      <div className="anim-float-2 absolute left-10 top-12 h-36 w-56 -rotate-[8deg] rounded-[22px] bg-[linear-gradient(135deg,#FFFFFF,#FFD9C2)] shadow-2xl" />
      <div className="anim-float absolute left-12 top-4 h-36 w-56 rotate-[4deg] overflow-hidden rounded-[22px] bg-[linear-gradient(135deg,#FF8A3D,#FF5500_55%,#F04000)] p-4 text-white shadow-[0_24px_50px_-16px_rgba(255,85,0,.8)]">
        <span className="block h-6 w-8 rounded-md bg-[linear-gradient(135deg,#F6E27A,#C9A227)]" />
        <span className="mt-8 block h-2 w-28 rounded-full bg-white/50" />
        <span className="mt-2 block h-2 w-16 rounded-full bg-white/35" />
      </div>
      <span className={`anim-float-2 absolute -left-1 top-2 size-11 text-sm ${coin}`}>Rp</span>
      <span className={`anim-float absolute right-0 top-0 size-9 text-xs ${coin}`}>Rp</span>
      <span className={`anim-float-2 absolute -right-2 top-40 size-12 text-sm ${coin}`}>Rp</span>
      <span className={`anim-float absolute bottom-2 left-4 size-8 text-[10px] ${coin}`}>Rp</span>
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
    <div className="relative mx-auto flex min-h-dvh max-w-md flex-col px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))]">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img src="/favicon.svg" alt="" className="size-9 rounded-xl" />
          <span className="font-display text-[17px] font-black tracking-tight">
            LUMIFY <span className="text-brand">FINANCE</span>
          </span>
        </div>
        <ThemeToggle />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center text-center">
        <FloatingCards />
        <h1 className="display-title mt-8 text-[42px]">
          Atur uang
          <br />
          tiap m&#8209;banking
          <br />
          <span className="text-brand">di satu app.</span>
        </h1>
        <p className="mt-4 text-sm text-muted">Gratis · catat pakai suara & foto struk</p>
      </main>

      <div className="space-y-3">
        {error && (
          <p role="alert" className="rounded-2xl bg-expense/10 px-4 py-3 text-center text-sm text-expense">
            {error}
          </p>
        )}
        <button
          onClick={handleLogin}
          disabled={busy || loading}
          className="flex h-14 w-full items-center justify-center gap-3 rounded-full bg-brand text-[15px] font-bold uppercase tracking-wide text-white shadow-[0_16px_32px_-12px_rgba(255,85,0,.85)] transition hover:bg-brand-hover active:scale-[0.97] disabled:opacity-60"
        >
          {busy ? (
            <Loader2 size={20} className="animate-spin" />
          ) : (
            <span className="grid size-8 place-items-center rounded-full bg-white">
              <GoogleIcon />
            </span>
          )}
          {busy ? 'Menghubungkan…' : 'Masuk dengan Google'}
        </button>
        <p className="text-center text-[11px] text-muted">Data keuanganmu hanya bisa diakses akunmu sendiri.</p>
      </div>
    </div>
  )
}
