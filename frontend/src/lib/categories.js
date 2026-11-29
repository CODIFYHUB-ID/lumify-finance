import {
  ArrowLeftRight,
  Banknote,
  Car,
  Gamepad2,
  Gift,
  GraduationCap,
  HeartPulse,
  MoreHorizontal,
  Receipt,
  ShoppingBag,
  TrendingUp,
  Utensils,
} from 'lucide-react'

export const categories = {
  expense: [
    { id: 'makanan', label: 'Makanan', icon: Utensils },
    { id: 'transport', label: 'Transport', icon: Car },
    { id: 'belanja', label: 'Belanja', icon: ShoppingBag },
    { id: 'tagihan', label: 'Tagihan', icon: Receipt },
    { id: 'hiburan', label: 'Hiburan', icon: Gamepad2 },
    { id: 'kesehatan', label: 'Kesehatan', icon: HeartPulse },
    { id: 'pendidikan', label: 'Pendidikan', icon: GraduationCap },
    { id: 'transfer', label: 'Transfer', icon: ArrowLeftRight },
    { id: 'lainnya', label: 'Lainnya', icon: MoreHorizontal },
  ],
  income: [
    { id: 'gaji', label: 'Gaji', icon: Banknote },
    { id: 'bonus', label: 'Bonus', icon: Gift },
    { id: 'investasi', label: 'Investasi', icon: TrendingUp },
    { id: 'transfer', label: 'Transfer', icon: ArrowLeftRight },
    { id: 'lainnya', label: 'Lainnya', icon: MoreHorizontal },
  ],
}

const all = [...categories.expense, ...categories.income]
export const getCategory = (id) => all.find((c) => c.id === id) || { id, label: id, icon: MoreHorizontal }
