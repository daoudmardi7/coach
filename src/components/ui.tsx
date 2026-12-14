import { useEffect, useState, type ReactNode } from 'react'
import { go, useRoute } from '../lib/router'

const paths: Record<string, ReactNode> = {
  home: <path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z" />,
  train: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3.5" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></>,
  book: <><path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z" /><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3" /></>,
  chart: <><path d="M4 20h16" /><rect x="6" y="11" width="3" height="6" rx="1" /><rect x="11" y="7" width="3" height="10" rx="1" /><rect x="16" y="13" width="3" height="4" rx="1" /></>,
  user: <><circle cx="12" cy="8.5" r="3.5" /><path d="M5 20c1.2-3.6 4-5 7-5s5.8 1.4 7 5" /></>,
  back: <path d="M15 5 8 12l7 7" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  chev: <path d="m6 9 6 6 6-6" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  x: <path d="M7 7l10 10M17 7 7 17" />,
  flame: <path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.3 2.4-5.2 3.6-7.6.4 1.6 1.2 2.6 2.2 3.1C11.6 7 12.6 4.6 14.6 3c-.1 2.8 1 4.6 2.3 6.3 1.1 1.4 1.6 3 1.6 5C18.5 18.4 15.9 21 12 21z" />,
  cards: <><rect x="3" y="6" width="13" height="15" rx="2.5" /><path d="M8 3h10.5A2.5 2.5 0 0 1 21 5.5V16" /></>,
  chat: <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-5 4v-4.2A2.5 2.5 0 0 1 4 13.5z" />,
  shield: <path d="M12 3 5 6v5.5c0 4.5 3 8 7 9.5 4-1.5 7-5 7-9.5V6z" />,
  timer: <><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2M9.5 2h5" /></>,
  people: <><circle cx="9" cy="8" r="3.2" /><path d="M3 19c.9-3 3.2-4.4 6-4.4s5.1 1.4 6 4.4" /><circle cx="17" cy="9" r="2.5" /><path d="M16 14.6c2.3.2 4 1.5 5 4" /></>,
  spark: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />,
  lock: <><rect x="5" y="10" width="14" height="10" rx="2.5" /><path d="M8 10V7.5a4 4 0 0 1 8 0V10" /></>,
}

export function Icon({ name, size = 22, stroke = 1.8 }: { name: keyof typeof paths | string; size?: number; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {paths[name]}
    </svg>
  )
}

export function Ring({ value, size = 54, stroke = 6, label }: { value: number; size?: number; stroke?: number; label?: ReactNode }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const [v, setV] = useState(0)
  useEffect(() => {
    const t = requestAnimationFrame(() => setV(value))
    return () => cancelAnimationFrame(t)
  }, [value])
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle className="track" cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} />
        <circle className="prog" cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} strokeDasharray={c} strokeDashoffset={c * (1 - v / 100)} />
      </svg>
      <span className="val">{label ?? `${value}%`}</span>
    </div>
  )
}

export function Topbar({ title, back = '', right }: { title?: ReactNode; back?: string; right?: ReactNode }) {
  return (
    <div className="topbar">
      <button className="iconbtn" onClick={() => go(back)} aria-label="Retour"><Icon name="back" /></button>
      <div className="grow">{title}</div>
      {right}
    </div>
  )
}

const TABS = [
  { r: '', label: 'Accueil', icon: 'home' },
  { r: 'entrainement', label: 'S’entraîner', icon: 'train' },
  { r: 'fiches', label: 'Fiches', icon: 'book' },
  { r: 'stats', label: 'Progrès', icon: 'chart' },
  { r: 'profil', label: 'Profil', icon: 'user' },
]
export function TabBar() {
  const route = useRoute()
  const root = route.split('/')[0]
  return (
    <nav className="tabbar">
      {TABS.map((t) => (
        <button key={t.r} className={`tab ${root === t.r ? 'on' : ''}`} onClick={() => go(t.r)}>
          <Icon name={t.icon} />
          {t.label}
        </button>
      ))}
    </nav>
  )
}

export function Confetti() {
  const colors = ['#2350e6', '#6e93ff', '#f2bb5c', '#4fd394', '#f6f1e7', '#ff7a66']
  return (
    <div className="confetti" aria-hidden>
      {Array.from({ length: 60 }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${Math.random() * 100}%`,
            background: colors[i % colors.length],
            animationDelay: `${Math.random() * 0.5}s`,
            transform: `rotate(${Math.random() * 360}deg)`,
          }}
        />
      ))}
    </div>
  )
}

export function Privacy() {
  return (
    <div className="notice">
      <Icon name="lock" size={18} />
      <span><b>Ne jamais entrer d’informations de clients.</b> Cette appli sert seulement à t’entraîner.</span>
    </div>
  )
}

export const vibrate = (ms: number | number[]) => {
  if ('vibrate' in navigator) navigator.vibrate(ms)
}
