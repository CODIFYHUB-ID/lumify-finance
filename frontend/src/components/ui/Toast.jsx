import { CheckCircle2 } from 'lucide-react'
import { useUI } from '../../store/uiStore'

export default function Toast() {
  const toast = useUI((s) => s.toast)
  if (!toast) return null
  return (
    <div
      key={toast.id}
      role="status"
      className="anim-toast fixed left-1/2 top-[max(1rem,env(safe-area-inset-top))] z-[60] flex -translate-x-1/2 items-center gap-2 rounded-full bg-inverse px-4 py-2.5 text-sm font-medium text-inverse-ink shadow-lg"
    >
      <CheckCircle2 size={18} className="text-brand" />
      {toast.message}
    </div>
  )
}
