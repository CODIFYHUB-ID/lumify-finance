import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, ChevronRight, FileDown, Heart, History, Loader2, LogOut, MapPin, Smartphone, Wallet } from 'lucide-react'
import { useAuth } from '../store/authStore'
import { useTheme } from '../store/themeStore'
import { useUI } from '../store/uiStore'
import { useAccounts, useTransactions } from '../hooks/useData'
import { exportTransactionsCsv } from '../lib/export'
import { formatRupiah } from '../lib/format'
import { getPosition } from '../lib/location'
import { promptInstall, useInstall } from '../lib/pwa'
import { GenericInstallSheet, IosInstallSheet } from '../components/InstallPrompt'
import SupportSheet from '../components/SupportSheet'

const themes = [
  { value: 'light', label: 'Terang' },
  { value: 'dark', label: 'Gelap' },
  { value: 'system', label: 'Sistem' },
]

function Section({ title, children }) {
  return (
    <section className="mt-6">
      <h2 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-muted">{title}</h2>
      <div className="divide-y divide-line overflow-hidden rounded-3xl glass">{children}</div>
    </section>
  )
}

function Row({ icon: Icon, label, hint, to, onClick, right, busy, tone = '' }) {
  const body = (
    <>
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-2">
        {busy ? <Loader2 size={18} className="animate-spin" /> : <Icon size={18} strokeWidth={1.75} />}
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className={`block text-sm font-medium ${tone}`}>{label}</span>
        {hint && <span className="block truncate text-xs text-muted">{hint}</span>}
      </span>
      {right ?? (to || onClick ? <ChevronRight size={18} className="shrink-0 text-muted" /> : null)}
    </>
  )
  const cls = 'flex w-full items-center gap-3 px-4 py-3 transition hover:bg-surface-2 active:bg-surface-2'
  if (to) return <Link to={to} className={cls}>{body}</Link>
  if (onClick) return <button type="button" onClick={onClick} disabled={busy} className={cls}>{body}</button>
  return <div className={cls.replace('hover:bg-surface-2 active:bg-surface-2', '')}>{body}</div>
}

// Status izin lokasi (granted | prompt | denied | unsupported)
function useLocationPermission() {
  const [status, setStatus] = useState('unknown')
  useEffect(() => {
    if (!navigator.permissions?.query) return setStatus('unsupported')
    let perm
    navigator.permissions
      .query({ name: 'geolocation' })
      .then((p) => {
        perm = p
        setStatus(p.state)
        p.onchange = () => setStatus(p.state)
      })
      .catch(() => setStatus('unsupported'))
    return () => perm && (perm.onchange = null)
  }, [])
  return [status, setStatus]
}

export default function ProfilePage() {
  const { user, logout } = useAuth()
  const { pref, setPref } = useTheme()
  const showToast = useUI((s) => s.showToast)
  const { data: accounts = [] } = useAccounts()
  const { data: transactions = [] } = useTransactions({ limit: 1000 })
  const { canInstall, installed, ios } = useInstall()
  const [locStatus, setLocStatus] = useLocationPermission()
  const [locBusy, setLocBusy] = useState(false)
  const [help, setHelp] = useState(null) // 'ios' | 'generic'
  const [confirmLogout, setConfirmLogout] = useState(false)
  const [support, setSupport] = useState(false)

  const total = accounts.reduce((s, a) => s + (a.balance ?? 0), 0)

  const requestLocation = useCallback(async () => {
    setLocBusy(true)
    try {
      await getPosition()
      setLocStatus('granted')
      showToast('Izin lokasi aktif')
    } catch (e) {
      showToast(e.message)
    } finally {
      setLocBusy(false)
    }
  }, [setLocStatus, showToast])

  const onInstall = async () => {
    if (installed) return
    if (ios) return setHelp('ios')
    if (canInstall) {
      if (await promptInstall()) showToast('Lumify terpasang di perangkat Anda')
      return
    }
    setHelp('generic')
  }

  const onExport = () => {
    if (!transactions.length) return showToast('Belum ada transaksi untuk diekspor')
    const n = exportTransactionsCsv(transactions, accounts)
    showToast(`${n} transaksi diekspor ke CSV`)
  }

  const locationHint = {
    granted: 'Aktif — lokasi dicatat otomatis di tiap transaksi',
    prompt: 'Belum diizinkan — ketuk untuk mengaktifkan',
    denied: 'Diblokir — ubah di pengaturan situs browser',
    unsupported: 'Tidak bisa diperiksa — ketuk untuk mencoba',
    unknown: 'Memeriksa…',
  }[locStatus]

  return (
    <div className="lg:max-w-2xl">
      <h1 className="display-title text-[40px] lg:text-[48px]">Profil<span className="text-brand">.</span></h1>

      {/* Kartu akun */}
      <div className="mt-6 overflow-hidden rounded-3xl glass">
        <div className="flex items-center gap-4 p-5">
          {user?.photoURL ? (
            <img src={user.photoURL} alt="" referrerPolicy="no-referrer" className="size-16 shrink-0 rounded-full" />
          ) : (
            <div className="grid size-16 shrink-0 place-items-center rounded-full bg-brand text-2xl font-semibold text-white">{user?.displayName?.[0]}</div>
          )}
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold">{user?.displayName}</p>
            <p className="truncate text-sm text-muted">{user?.email}</p>
            <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-brand-tint px-2.5 py-0.5 text-[11px] font-medium text-brand">
              <CheckCircle2 size={12} /> Masuk dengan Google
            </span>
          </div>
        </div>
        <div className="grid grid-cols-[1fr_1fr_1.7fr] divide-x divide-line border-t border-line text-center">
          {[
            ['Rekening', accounts.length],
            ['Transaksi', transactions.length],
            ['Total saldo', formatRupiah(total)],
          ].map(([label, value]) => (
            <div key={label} className="min-w-0 px-2 py-3">
              <p className="truncate text-sm font-semibold tabular-nums">{value}</p>
              <p className="text-[11px] text-muted">{label}</p>
            </div>
          ))}
        </div>
      </div>

      <Section title="Keuangan">
        <Row icon={Wallet} label="Rekening saya" hint={`${accounts.length} rekening terdaftar`} to="/accounts" />
        <Row icon={History} label="Riwayat transaksi" hint="Cari & filter semua transaksi" to="/history" />
        <Row icon={FileDown} label="Ekspor data (CSV)" hint="Unduh semua transaksi untuk Excel / Sheets" onClick={onExport} />
      </Section>

      <Section title="Tampilan">
        <div className="px-4 py-3">
          <p className="mb-2 text-sm font-medium">Tema</p>
          <div className="grid grid-cols-3 gap-2">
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
        </div>
      </Section>

      <Section title="Perangkat">
        <Row
          icon={MapPin}
          label="Izin lokasi"
          hint={locationHint}
          busy={locBusy}
          onClick={locStatus === 'granted' || locStatus === 'denied' ? undefined : requestLocation}
          right={locStatus === 'granted' ? <CheckCircle2 size={20} className="shrink-0 text-income" /> : undefined}
        />
        <Row
          icon={Smartphone}
          label={installed ? 'Aplikasi terpasang' : 'Pasang aplikasi'}
          hint={installed ? 'Lumify sudah ada di layar utama Anda' : 'Akses cepat dari layar utama, tanpa buka browser'}
          onClick={installed ? undefined : onInstall}
          right={installed ? <CheckCircle2 size={20} className="shrink-0 text-income" /> : undefined}
        />
      </Section>

      <Section title="Dukungan">
        <Row icon={Heart} label="Support Developer" hint="Traktir kopi lewat QRIS" onClick={() => setSupport(true)} tone="text-brand" />
      </Section>

      <div className="mt-6">
        {confirmLogout ? (
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => setConfirmLogout(false)} className="h-14 rounded-2xl bg-surface font-medium">
              Batal
            </button>
            <button onClick={logout} className="h-14 rounded-2xl bg-expense font-medium text-white">
              Ya, keluar
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmLogout(true)}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-surface font-medium text-expense transition active:scale-[0.97]"
          >
            <LogOut size={20} strokeWidth={1.75} /> Keluar
          </button>
        )}
      </div>

      <IosInstallSheet open={help === 'ios'} onClose={() => setHelp(null)} />
      <GenericInstallSheet open={help === 'generic'} onClose={() => setHelp(null)} />
      <SupportSheet open={support} onClose={() => setSupport(false)} />
    </div>
  )
}
