import { Moon, Sun } from 'lucide-react'
import { resolveTheme, useTheme } from '../store/themeStore'

export default function ThemeToggle({ className = '' }) {
  const pref = useTheme((s) => s.pref)
  const toggle = useTheme((s) => s.toggle)
  const dark = resolveTheme(pref) === 'dark'

  return (
    <button
      onClick={toggle}
      aria-label={dark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
      className={`grid size-11 place-items-center rounded-full bg-surface text-ink transition active:scale-95 ${className}`}
    >
      {dark ? <Sun size={20} strokeWidth={1.75} /> : <Moon size={20} strokeWidth={1.75} />}
    </button>
  )
}
