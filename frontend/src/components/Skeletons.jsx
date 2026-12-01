import './ui/skeleton.css'

/** Blok dasar skeleton. `className` menentukan ukuran & bentuk. */
export function Sk({ className = '', flat = false }) {
  return <div aria-hidden="true" className={`sk ${flat ? 'sk-flat' : ''} ${className}`} />
}

/** Kartu rekening: nama bank, chip, saldo, 4 digit. */
export function CardSkeleton({ className = '' }) {
  return (
    <div className={`relative w-full overflow-hidden rounded-[24px] bg-surface ${className}`} role="status" aria-label="Memuat rekening">
      <div className="block w-full" style={{ paddingBottom: '63.05%' }} />
      <div className="absolute inset-0 flex flex-col justify-between p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <Sk className="h-4 w-28 rounded-full" />
            <Sk className="h-3 w-16 rounded-full" />
          </div>
          <Sk className="size-5 rounded-full" />
        </div>
        <Sk className="h-7 w-9 rounded-md" />
        <div className="flex items-end justify-between gap-3">
          <div className="space-y-2">
            <Sk className="h-3 w-10 rounded-full" />
            <Sk className="h-6 w-40 rounded-full" />
          </div>
          <Sk className="h-4 w-14 rounded-full" />
        </div>
      </div>
    </div>
  )
}

/** Satu baris transaksi: ikon bulat, dua baris teks, nominal. */
export function TxRowSkeleton() {
  return (
    <div className="flex items-center gap-3 py-1.5" aria-hidden="true">
      <Sk className="size-11 shrink-0 rounded-full" />
      <div className="min-w-0 flex-1 space-y-2">
        <Sk className="h-3.5 w-2/5 rounded-full" />
        <Sk className="h-3 w-3/5 rounded-full" />
      </div>
      <Sk className="h-3.5 w-16 rounded-full" />
    </div>
  )
}

export function TxListSkeleton({ rows = 4 }) {
  return (
    <div className="mt-3 space-y-1" role="status" aria-label="Memuat transaksi">
      {Array.from({ length: rows }, (_, i) => (
        <TxRowSkeleton key={i} />
      ))}
    </div>
  )
}

/** Dompet di beranda: kartu bertumpuk + tombol. */
export function WalletSkeleton() {
  return (
    <div className="h-[17.5rem] rounded-[34px] bg-surface p-5" role="status" aria-label="Memuat dompet">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <Sk className="h-3 w-24 rounded-full" />
          <Sk className="h-7 w-44 rounded-full" />
        </div>
        <Sk className="size-10 rounded-full" />
      </div>
      <Sk className="mt-5 h-28 w-full rounded-3xl" />
      <div className="mt-4 grid grid-cols-4 gap-3">
        {[0, 1, 2, 3].map((i) => (
          <Sk key={i} className="h-10 rounded-2xl" />
        ))}
      </div>
    </div>
  )
}

/** Ringkasan bulan ini + tombol aksi cepat. */
export function SummarySkeleton() {
  return (
    <div className="space-y-3" aria-hidden="true">
      <div className="grid grid-cols-4 gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="space-y-2">
            <Sk className="aspect-square w-full rounded-2xl" flat />
            <Sk className="mx-auto h-3 w-10 rounded-full" flat />
          </div>
        ))}
      </div>
      <div className="rounded-3xl bg-surface p-5">
        <Sk className="h-3 w-28 rounded-full" />
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Sk className="h-16 rounded-2xl" />
          <Sk className="h-16 rounded-2xl" />
        </div>
      </div>
    </div>
  )
}

/** Satu kelompok transaksi per hari (halaman Riwayat). */
export function DayGroupSkeleton({ rows = 3 }) {
  return (
    <section className="rounded-3xl bg-surface p-5" role="status" aria-label="Memuat riwayat">
      <div className="mb-3 flex items-center justify-between">
        <Sk className="h-3.5 w-24 rounded-full" />
        <Sk className="h-3 w-20 rounded-full" />
      </div>
      <div className="space-y-1">
        {Array.from({ length: rows }, (_, i) => (
          <TxRowSkeleton key={i} />
        ))}
      </div>
    </section>
  )
}

/**
 * Kerangka seluruh aplikasi saat sesi login diperiksa.
 * Bentuknya meniru beranda + navigasi, jadi saat data siap tampilan tidak "melompat".
 */
export function AppSkeleton() {
  return (
    <div className="min-h-dvh" role="status" aria-label="Memuat Lumify Finance">
      {/* sidebar (desktop) */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-line bg-surface p-5 lg:flex">
        <div className="flex items-center gap-2.5">
          <Sk className="size-10 rounded-xl" />
          <Sk className="h-5 w-32 rounded-full" />
        </div>
        <div className="mt-8 flex flex-1 flex-col gap-1.5">
          {[0, 1, 2, 3].map((i) => (
            <Sk key={i} className="h-12 rounded-2xl" />
          ))}
        </div>
        <Sk className="h-16 rounded-2xl" />
      </aside>

      <main className="mx-auto max-w-md px-5 pb-28 pt-[max(1.25rem,env(safe-area-inset-top))] md:max-w-2xl md:px-8 lg:ml-64 lg:max-w-none lg:px-10 lg:pt-8">
        <div className="mx-auto min-w-0 lg:max-w-5xl">
          <div className="flex items-center justify-between lg:hidden">
            <Sk className="size-11 rounded-full" flat />
            <div className="flex gap-2">
              <Sk className="size-11 rounded-full" flat />
              <Sk className="size-11 rounded-full" flat />
            </div>
          </div>

          <div className="mt-6 space-y-2 lg:mt-0">
            <Sk className="h-8 w-48 rounded-full" flat />
            <Sk className="h-3 w-40 rounded-full" flat />
          </div>

          <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start lg:gap-6">
            <div className="space-y-5">
              <WalletSkeleton />
              <SummarySkeleton />
            </div>
            <section className="rounded-3xl bg-surface p-5">
              <div className="flex items-center justify-between">
                <Sk className="h-5 w-40 rounded-full" />
                <Sk className="h-3 w-16 rounded-full" />
              </div>
              <TxListSkeleton rows={5} />
            </section>
          </div>
        </div>
      </main>

      {/* navigasi bawah (mobile) */}
      <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 flex -translate-x-1/2 items-center gap-2 lg:hidden">
        <div className="flex items-center gap-1.5 rounded-full bg-inverse/90 p-2">
          <Sk className="h-11 w-24 rounded-full !bg-white/25" />
          {[0, 1, 2].map((i) => (
            <Sk key={i} className="size-11 rounded-full !bg-white/10" />
          ))}
        </div>
        <Sk className="size-[60px] rounded-full !bg-brand/60" />
      </div>
    </div>
  )
}
