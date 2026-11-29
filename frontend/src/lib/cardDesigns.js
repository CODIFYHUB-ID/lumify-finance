// Desain kartu m-banking. bg = layer CSS background, glow = warna pendar di belakang kartu.
export const cardDesigns = [
  {
    id: 'ember',
    name: 'Ember',
    text: '#fff',
    glow: 'rgba(255,106,0,.6)',
    bg: 'radial-gradient(120% 120% at 100% 0%, #FFB36B 0%, transparent 45%), radial-gradient(90% 90% at 0% 100%, #B83200 0%, transparent 60%), linear-gradient(135deg, #FF7A1A, #FF4D00)',
  },
  {
    id: 'crimson',
    name: 'Crimson Night',
    text: '#fff',
    glow: 'rgba(220,38,38,.55)',
    bg: 'radial-gradient(80% 90% at 85% 95%, #D72323 0%, transparent 60%), radial-gradient(60% 60% at 10% 0%, #3A3A3A 0%, transparent 70%), linear-gradient(160deg, #141414, #1C0606)',
  },
  {
    id: 'holo',
    name: 'Hologram',
    text: '#fff',
    glow: 'rgba(122,92,255,.5)',
    bg: 'linear-gradient(115deg, rgba(255,255,255,0) 20%, rgba(255,255,255,.35) 42%, rgba(255,255,255,0) 62%), conic-gradient(from 200deg at 70% 60%, #FF8A00, #FF2D95, #7A5CFF, #00C2FF, #00E0A4, #FFD400, #FF8A00)',
  },
  {
    id: 'aurora',
    name: 'Aurora',
    text: '#fff',
    glow: 'rgba(0,194,255,.5)',
    bg: 'radial-gradient(60% 80% at 15% 15%, #00E0A4 0%, transparent 60%), radial-gradient(60% 80% at 85% 25%, #7A5CFF 0%, transparent 60%), radial-gradient(70% 70% at 60% 110%, #00C2FF 0%, transparent 60%), #0B1020',
  },
  {
    id: 'neon',
    name: 'Neon Dusk',
    text: '#fff',
    glow: 'rgba(255,45,149,.5)',
    bg: 'radial-gradient(60% 90% at 100% 50%, #FF6A00 0%, transparent 60%), radial-gradient(50% 80% at 0% 50%, #FF2D95 0%, transparent 60%), #0A0A0A',
  },
  {
    id: 'sunset',
    name: 'Sunset',
    text: '#fff',
    glow: 'rgba(255,45,85,.55)',
    bg: 'radial-gradient(70% 60% at 20% 0%, rgba(255,255,255,.35), transparent 60%), linear-gradient(135deg, #FF6A00 0%, #FF2D55 55%, #7A1CAC 100%)',
  },
  {
    id: 'violet',
    name: 'Violet',
    text: '#fff',
    glow: 'rgba(155,63,217,.6)',
    bg: 'radial-gradient(80% 80% at 100% 0%, #E879F9 0%, transparent 50%), linear-gradient(135deg, #9B3FD9, #5B21B6)',
  },
  {
    id: 'ocean',
    name: 'Ocean',
    text: '#fff',
    glow: 'rgba(47,107,255,.55)',
    bg: 'radial-gradient(80% 80% at 0% 0%, #67E8F9, transparent 50%), linear-gradient(135deg, #2F6BFF, #0B2A8F)',
  },
  {
    id: 'mint',
    name: 'Mint',
    text: '#fff',
    glow: 'rgba(16,185,129,.55)',
    bg: 'radial-gradient(80% 80% at 100% 100%, #0F766E, transparent 60%), radial-gradient(60% 60% at 0% 0%, #A7F3D0, transparent 55%), linear-gradient(135deg, #34D399, #10B981)',
  },
  {
    id: 'gold',
    name: 'Gold',
    text: '#1A1200',
    glow: 'rgba(255,201,77,.6)',
    bg: 'radial-gradient(70% 70% at 20% 0%, #FFF3C4, transparent 55%), linear-gradient(135deg, #FFD56B, #E09B00 70%, #B57300)',
  },
  {
    id: 'obsidian',
    name: 'Obsidian',
    text: '#fff',
    glow: 'rgba(0,0,0,.55)',
    bg: 'radial-gradient(70% 60% at 90% 0%, rgba(255,255,255,.2), transparent 60%), linear-gradient(145deg, #2E2E2E, #0A0A0A 60%)',
  },
  {
    id: 'frost',
    name: 'Frost',
    text: '#0A0A0A',
    glow: 'rgba(0,0,0,.18)',
    bg: 'radial-gradient(70% 70% at 100% 0%, #FFE0C2, transparent 60%), radial-gradient(60% 60% at 0% 100%, #E0E7FF, transparent 60%), linear-gradient(135deg, #FFFFFF, #ECECEC)',
  },
]

export const getDesign = (id) => cardDesigns.find((d) => d.id === id) || cardDesigns[0]

export const bankPresets = ['BCA', 'Mandiri', 'BRI', 'BNI', 'BSI', 'Jago', 'SeaBank', 'CIMB Niaga', 'Permata', 'DANA', 'GoPay', 'OVO', 'ShopeePay']
