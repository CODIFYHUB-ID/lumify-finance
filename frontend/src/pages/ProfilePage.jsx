import { LogOut } from 'lucide-react'
import { useAuth } from '../store/authStore'
import { useTheme } from '../store/themeStore'

const themes = [
  { value: 'light', label: 'Terang' },
  { value: 'dark', label: 'Gelap' },
  { value: 'system', label: 'Sistem' },
]

export default function ProfilePage() {
  const { user, logout } = useAuth()
  const { pref, setPref } = useTheme()

  return (
    <div className="lg:max-w-xl">
      <h1 className="text-[28px] font-semibold lg:text-3xl">Profil</h1>

      <div className="mt-6 flex items-center gap-4 rounded-3xl bg-surface p-5">
        {user?.photoURL && <img src={user.photoURL} alt="" referrerPolicy="no-referrer" className="size-14 rounded-full" />}
        <div className="min-w-0">
          <p className="truncate font-medium">{user?.displayName}</p>
          <p className="truncate text-sm text-muted">{user?.email}</p>
        </div>
      </div>

      <section className="mt-4 rounded-3xl bg-surface p-5">
        <h2 className="text-sm font-semibold">Tema</h2>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {themes.map((t) => (
            <button
              key={t.value}
              onClick={() => setPref(t.value)}
              className={`h-11 rounded-full text-sm font-medium transition ${pref === t.value ? 'bg-brand text-white' : 'bg-surface-2'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </section>

      <button
        onClick={logout}
        className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-surface font-medium text-expense transition active:scale-[0.97]"
      >
        <LogOut size={20} strokeWidth={1.75} /> Keluar
      </button>
    </div>
  )
}
