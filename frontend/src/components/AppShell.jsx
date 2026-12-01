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
function MicButton({ className = 'grid' }) {
  const openVoiceSheet = useUI((s) => s.openVoiceSheet)
  const openTxSheet = useUI((s) => s.openTxSheet)
  return (
    <button
      onClick={AI_ENABLED ? openVoiceSheet : () => openTxSheet()}
      aria-label={AI_ENABLED ? 'Catat dengan suara' : 'Catat transaksi'}
      className={`size-[60px] shrink-0 place-items-center rounded-full bg-brand text-white shadow-lg shadow-brand/40 transition hover:bg-brand-hover active:scale-95 ${className}`}
    >
      {AI_ENABLED ? <Mic size={24} strokeWidth={1.75} /> : <Plus size={26} strokeWidth={2} />}
    </button>
  )
}

function BottomNav() {
  return (
    <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 lg:hidden">
    <nav
      aria-label="Navigasi utama"
      className="flex items-center gap-1.5 rounded-full bg-inverse p-2 shadow-lg"
    >
      {nav.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          aria-label={label}
          className={({ isActive }) =>
            `flex h-11 items-center justify-center gap-2 rounded-full text-[13px] font-medium transition-all ${
              isActive ? 'bg-white px-4 text-black' : 'w-11 bg-white/10 text-white'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Icon size={20} strokeWidth={1.75} />
              {isActive && label}
            </>
          )}
        </NavLink>
      ))}
    </nav>
    <MicButton />
    </div>
  )
}

export default function AppShell() {
  return (
    <div className="min-h-dvh">
      <Sidebar />
      <main className="mx-auto max-w-md px-5 md:max-w-2xl md:px-8 pb-28 pt-[max(1.25rem,env(safe-area-inset-top))] lg:ml-64 lg:max-w-none lg:px-10 lg:pb-10 lg:pt-8">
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
