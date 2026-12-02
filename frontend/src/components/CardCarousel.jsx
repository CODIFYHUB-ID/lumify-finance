import { useEffect, useRef, useState } from 'react'
import BankCard from './BankCard'

/**
 * Kartu rekening yang bisa digeser (scroll-snap). Kartu berikutnya sedikit mengintip di kanan.
 * `onChange(index)` dipanggil setiap kartu aktif berganti. `extra` → slot tambahan di ujung (mis. "Tambah").
 */
export default function CardCarousel({ accounts, index = 0, onChange, onCardClick, extra, className = '' }) {
  const track = useRef(null)
  const [active, setActive] = useState(index)
  const count = accounts.length + (extra ? 1 : 0)

  // Hitung kartu aktif dari posisi gulir
  useEffect(() => {
    const el = track.current
    if (!el) return undefined
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const slide = el.firstElementChild
        if (!slide) return
        const step = slide.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || '0')
        const i = Math.max(0, Math.min(count - 1, Math.round(el.scrollLeft / step)))
        setActive((prev) => {
          if (prev !== i) onChange?.(i)
          return i
        })
      })
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      el.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [count, onChange])

  const goTo = (i) => {
    track.current?.children[i]?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
  }

  return (
    <div className={className}>
      <div
        ref={track}
        className="no-scrollbar -mx-5 -mb-6 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-5 pb-14 pt-1 md:-mx-8 md:px-8 lg:mx-0 lg:px-0"
      >
        {accounts.map((a, i) => (
          <div
            key={a.id}
            className={`w-[84%] shrink-0 snap-center transition duration-300 sm:w-[22rem] ${i === active ? 'scale-100 opacity-100' : 'scale-[0.94] opacity-70'}`}
          >
            <BankCard account={a} onClick={onCardClick ? () => onCardClick(a, i) : undefined} />
          </div>
        ))}
        {extra && <div className="w-[84%] shrink-0 snap-center sm:w-[22rem]">{extra}</div>}
      </div>

      {count > 1 && (
        <div className="relative -mt-4 flex justify-center gap-1.5" role="tablist" aria-label="Pilih kartu">
          {Array.from({ length: count }, (_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={`Kartu ${i + 1}`}
              onClick={() => goTo(i)}
              className={`h-1.5 rounded-full transition-all ${i === active ? 'w-6 bg-brand' : 'w-1.5 bg-ink/20'}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
