import BankCard from './BankCard'

const STRIP = 54 // tinggi bagian kartu yang terlihat saat tertumpuk (nama bank & nama rekening)

/**
 * Kartu-kartu rekening bertumpuk seperti di dompet: kartu lain hanya terlihat ujung atasnya,
 * kartu terpilih tampil penuh di bawah. Ketuk ujung kartu untuk memilihnya; ketuk kartu
 * terpilih untuk `onOpen`.
 */
export default function WalletStack({ accounts, selected, onSelect, onOpen, enter = false }) {
  const n = accounts.length
  const sel = Math.min(selected, n - 1)
  const others = accounts.map((_, i) => i).filter((i) => i !== sel)

  return (
    <div>
      <div className="relative" style={{ paddingBottom: `calc(63.05% + ${(n - 1) * STRIP}px)` }}>
        {accounts.map((a, i) => {
          const isSel = i === sel
          const pos = isSel ? n - 1 : others.indexOf(i)
          return (
            <div
              key={a.id}
              className="absolute inset-x-0 transition-[top,transform,filter] duration-500 ease-[cubic-bezier(.2,.9,.25,1)]"
              style={{
                top: pos * STRIP,
                zIndex: isSel ? n + 1 : pos + 1,
                transform: isSel ? 'none' : `scale(${1 - (n - 1 - pos) * 0.025})`,
                transformOrigin: 'top center',
                filter: isSel ? 'none' : 'brightness(.92)',
              }}
            >
              {/* `enter`: kartu meluncur naik keluar dari dompet, bergantian */}
              <div className={enter ? 'anim-card-out' : ''} style={enter ? { animationDelay: `${pos * 80}ms` } : undefined}>
                <BankCard
                  account={a}
                  glow={isSel}
                  animated={isSel}
                  onClick={() => (isSel ? onOpen?.(a) : onSelect(i))}
                />
              </div>
            </div>
          )
        })}
      </div>

      {n > 1 && (
        <div className="mt-4 flex justify-center gap-1.5" role="tablist" aria-label="Pilih kartu">
          {accounts.map((a, i) => (
            <button
              key={a.id}
              type="button"
              role="tab"
              aria-selected={i === sel}
              aria-label={a.bank}
              onClick={() => onSelect(i)}
              className={`h-1.5 rounded-full transition-all ${i === sel ? 'w-6 bg-brand' : 'w-3 bg-ink/15'}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
