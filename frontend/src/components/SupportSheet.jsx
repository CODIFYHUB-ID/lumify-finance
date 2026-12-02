import { useState } from 'react'
import { Download, Heart } from 'lucide-react'
import Sheet from './ui/Sheet'

// Gambar QRIS pemilik aplikasi. Simpan file di frontend/public/qris.png
const QRIS_SRC = '/qris.png'

/** Lembar "Dukung Developer": menampilkan QRIS untuk donasi sukarela. */
export default function SupportSheet({ open, onClose }) {
  const [missing, setMissing] = useState(false)

  return (
    <Sheet open={open} onClose={onClose} title="Dukung Developer">
      <div className="text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-tint text-brand">
          <Heart size={26} fill="currentColor" />
        </span>
        <p className="display-title mt-4 text-[26px]">
          Traktir kopi<span className="text-brand">.</span>
        </p>
        <p className="mx-auto mt-2 max-w-xs text-sm text-muted">
          Lumify Finance gratis. Kalau terbantu, kamu bisa dukung lewat QRIS di bawah ini — berapa pun nominalnya.
        </p>

        <div className="glass mx-auto mt-5 w-full max-w-[18rem] rounded-[28px] p-4">
          {missing ? (
            <div className="grid aspect-square place-items-center rounded-2xl bg-surface-2 p-6 text-sm text-muted">QRIS belum tersedia.</div>
          ) : (
            <img
              src={QRIS_SRC}
              alt="QRIS untuk dukungan developer"
              onError={() => setMissing(true)}
              className="w-full rounded-2xl bg-white"
            />
          )}
        </div>
        <p className="mt-3 text-xs text-muted">Scan dengan aplikasi m-banking atau e-wallet apa pun.</p>

        {!missing && (
          <a
            href={QRIS_SRC}
            download="qris-lumify.png"
            className="mx-auto mt-5 flex h-12 w-full max-w-[18rem] items-center justify-center gap-2 rounded-full bg-brand text-sm font-semibold text-white shadow-lg shadow-brand/30 transition hover:bg-brand-hover active:scale-[0.97]"
          >
            <Download size={18} /> Simpan QRIS
          </a>
        )}
      </div>
    </Sheet>
  )
}
