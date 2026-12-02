import './ui/skeleton.css'

/** Blok dasar skeleton. `className` menentukan ukuran & bentuk. */
export function Sk({ className = '', flat = false }) {
  return <div aria-hidden="true" className={`sk ${flat ? 'sk-flat' : ''} ${className}`} />
}

/** Kartu rekening: nama bank, chip, saldo, 4 digit. */
export function CardSkeleton({ className = '' }) {
  return (
    <div className={`relative w-full overflow-hidden rounded-[24px] glass ${className}`} role="status" aria-label="Memuat rekening">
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
      <div className="rounded-3xl glass p-5">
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
    <section className="rounded-3xl glass p-5" role="status" aria-label="Memuat riwayat">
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

      <main className="mx-auto max-w-md px-5 pb-32 pt-[max(1.25rem,env(safe-area-inset-top))] md:max-w-2xl md:px-8 lg:ml-64 lg:max-w-none lg:px-10 lg:pt-8">
        <div className="mx-auto min-w-0 lg:max-w-5xl">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-7 lg:max-w-2xl xl:max-w-none xl:grid-cols-[minmax(0,27rem)_minmax(0,1fr)] xl:items-start xl:gap-6">
            <div className="space-y-7">
              {/* panel oranye */}
              <div className="hero-panel -mx-5 -mt-[max(1.25rem,env(safe-area-inset-top))] rounded-b-[36px] px-5 pb-7 pt-[calc(env(safe-area-inset-top)+1rem)] opacity-90 md:-mx-8 md:px-8 lg:m-0 lg:rounded-[36px] lg:p-6">
                <div className="flex items-center gap-3">
                  <Sk className="size-11 rounded-full !bg-white/30" />
                  <div className="space-y-2">
                    <Sk className="h-3.5 w-28 rounded-full !bg-white/35" />
                    <Sk className="h-3 w-40 rounded-full !bg-white/25" />
                  </div>
                </div>
                <div className="mt-5 space-y-3 rounded-[28px] bg-white/20 p-5">
                  <Sk className="h-3 w-36 rounded-full !bg-white/35" />
                  <Sk className="h-10 w-52 rounded-xl !bg-white/35" />
                  <Sk className="h-5 w-40 rounded-full !bg-white/25" />
                </div>
                <div className="mt-5 grid grid-cols-4 gap-2">
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="flex flex-col items-center gap-2">
                      <Sk className="size-[54px] rounded-[18px] !bg-black/25" />
                      <Sk className="h-2.5 w-10 rounded-full !bg-white/30" />
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <Sk className="mb-3 h-4 w-20 rounded-full" flat />
                <CardSkeleton className="w-[84%]" />
              </div>
            </div>
            <section className="rounded-[28px] glass p-5">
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
      <div className="fixed inset-x-0 bottom-0 rounded-t-[30px] bg-brand pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5 items-start px-2 pt-2.5">
          {[0, 1, 2, 3, 4].map((i) =>
            i === 2 ? (
              <div key={i} className="flex justify-center">
                <span className="-mt-9 rounded-full bg-brand p-1.5">
                  <Sk className="size-[60px] rounded-full !bg-black/70" />
                </span>
              </div>
            ) : (
              <div key={i} className="flex flex-col items-center gap-1.5">
                <Sk className="h-8 w-12 rounded-full !bg-white/30" />
                <Sk className="h-2.5 w-10 rounded-full !bg-white/30" />
              </div>
            ),
          )}
        </div>
      </div>
    </div>
  )
}
