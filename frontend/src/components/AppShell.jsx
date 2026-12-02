import { NavLink, Outlet } from 'react-router-dom'
import { History, Home, LogOut, Mic, Plus, User, Wallet } from 'lucide-react'
import { AI_ENABLED } from '../lib/config'
import { useAuth } from '../store/authStore'
import { useUI } from '../store/uiStore'
import ThemeToggle from './ThemeToggle'
import AccountSheet from './AccountSheet'
import TransactionSheet from './TransactionSheet'
import TransactionDetailSheet from './TransactionDetailSheet'
import VoiceSheet from './VoiceSheet'
import ReceiptSheet from './ReceiptSheet'
import Toast from './ui/Toast'

const nav = [
  { to: '/', label: 'Beranda', icon: Home, end: true },
  { to: '/accounts', label: 'Dompet', icon: Wallet },
  { to: '/history', label: 'Riwayat', icon: History },
  { to: '/profile', label: 'Profil', icon: User },
]

function Sidebar() {
  const { user, logout } = useAuth()
  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-line bg-surface p-5 lg:flex">
      <div className="flex items-center gap-2.5">
        <img src="/favicon.svg" alt="" className="size-10 rounded-xl" />
        <span className="text-lg font-semibold">
          Lumify <span className="text-brand">Finance</span>
        </span>
      </div>

      <nav className="mt-8 flex flex-1 flex-col gap-1.5">
        {nav.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex h-12 items-center gap-3 rounded-2xl px-4 text-sm font-medium transition ${
                isActive ? 'bg-brand text-white' : 'text-muted hover:bg-surface-2 hover:text-ink'
              }`
            }
          >
            <Icon size={20} strokeWidth={1.75} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="flex items-center gap-3 rounded-2xl bg-surface-2 p-3">
        {user?.photoURL ? (
          <img src={user.photoURL} alt="" referrerPolicy="no-referrer" className="size-10 rounded-full" />
        ) : (
          <div className="grid size-10 place-items-center rounded-full bg-brand text-white">{user?.displayName?.[0]}</div>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{user?.displayName}</p>
          <p className="truncate text-xs text-muted">{user?.email}</p>
        </div>
        <button onClick={logout} aria-label="Keluar" className="grid size-9 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink">
          <LogOut size={18} strokeWidth={1.75} />
        </button>
      </div>
      <div className="mt-3 flex justify-end">
        <ThemeToggle className="!bg-surface-2" />
      </div>
    </aside>
  )
}

// Tombol utama: suara (bila AI aktif) atau catat manual
// className wajib menyertakan display (mis. "grid" atau "hidden lg:grid")
function MicButton({ className = 'grid', dark = false }) {
  const openVoiceSheet = useUI((s) => s.openVoiceSheet)
  const openTxSheet = useUI((s) => s.openTxSheet)
  return (
    <button
      onClick={AI_ENABLED ? openVoiceSheet : () => openTxSheet()}
      aria-label={AI_ENABLED ? 'Catat dengan suara' : 'Catat transaksi'}
      className={`size-[60px] shrink-0 place-items-center rounded-full transition active:scale-95 ${
        dark
          ? 'hero-btn shadow-[0_14px_30px_-10px_rgba(38,50,58,.8)]'
          : 'bg-brand text-white shadow-[0_12px_28px_-8px_rgba(255,85,0,.85)] ring-4 ring-brand/15 hover:bg-brand-hover'
      } ${className}`}
    >
      {AI_ENABLED ? <Mic size={24} strokeWidth={1.75} /> : <Plus size={26} strokeWidth={2} />}
    </button>
  )
}

function NavItem({ to, label, icon: Icon, end }) {
  return (
    <NavLink to={to} end={end} className="group flex flex-col items-center gap-1 pt-2.5 text-[11px] font-medium">
      {({ isActive }) => (
        <>
          <span className={`grid h-8 w-12 place-items-center rounded-full transition ${isActive ? 'hero-btn' : 'text-hero-ink/70 group-hover:text-hero-ink'}`}>
            <Icon size={21} strokeWidth={isActive ? 2.1 : 1.8} />
          </span>
          <span className={isActive ? 'font-semibold text-hero-ink' : 'text-hero-ink/70'}>{label}</span>
        </>
      )}
    </NavLink>
  )
}

/** Navigasi bawah (HP): 4 menu + tombol utama menonjol di tengah. */
function BottomNav() {
  const [a, b, c, d] = nav
  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 bottom-0 z-20 rounded-t-[30px] bg-brand text-hero-ink pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-14px_40px_-14px_rgba(255,85,0,.75)] lg:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 items-start px-2">
        <NavItem {...a} />
        <NavItem {...b} />
        <div className="flex justify-center">
          <span className="-mt-7 rounded-full bg-brand p-1.5">
            <MicButton dark />
          </span>
        </div>
        <NavItem {...c} />
        <NavItem {...d} />
      </div>
    </nav>
  )
}

export default function AppShell() {
  return (
    <div className="app-glow min-h-dvh">
      <Sidebar />
      <main className="mx-auto max-w-md px-5 md:max-w-2xl md:px-8 pb-32 pt-[max(1.25rem,env(safe-area-inset-top))] lg:ml-64 lg:max-w-none lg:px-10 lg:pb-10 lg:pt-8">
        <div className="mx-auto min-w-0 lg:max-w-5xl">
          <Outlet />
        </div>
      </main>

      <MicButton className="fixed bottom-8 right-8 z-20 hidden lg:grid" />
      <BottomNav />

      <AccountSheet />
      <TransactionSheet />
      <TransactionDetailSheet />
      {AI_ENABLED && <VoiceSheet />}
      {AI_ENABLED && <ReceiptSheet />}
      <Toast />
    </div>
  )
}
