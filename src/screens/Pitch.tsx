import { useEffect, useState } from 'react'
import { useContent } from '../lib/data'
import { recordAction } from '../lib/store'
import type { Pitch } from '../lib/types'
import { Icon, Topbar, vibrate } from '../components/ui'

const DURATION = 30

export default function PitchScreen() {
  const c = useContent()
  const pickRandom = (prev?: Pitch) => {
    const pool = c.pitchs.filter((x) => x.id !== prev?.id)
    return pool[Math.floor(Math.random() * pool.length)]
  }
  const [pitch, setPitch] = useState<Pitch>(() => pickRandom())
  const [phase, setPhase] = useState<'ready' | 'run' | 'reveal'>('ready')
  const [left, setLeft] = useState(DURATION)

  useEffect(() => {
    if (phase !== 'run') return
    if (left <= 0) {
      vibrate([40, 60, 40])
      setPhase('reveal')
      return
    }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000)
    return () => clearTimeout(t)
  }, [phase, left])

  const rate = (note: 'bien' | 'moyen' | 'revoir') => {
    recordAction((p) => ({ pitchs: { ...p.pitchs, [pitch.id]: note } }))
    setPitch(pickRandom(pitch))
    setPhase('ready')
    setLeft(DURATION)
    window.scrollTo({ top: 0 })
  }

  const size = 220, stroke = 10, r = (size - stroke) / 2, circ = 2 * Math.PI * r

  return (
    <div className="screen full">
      <Topbar back="entrainement" title={<b>Pitch 30 secondes</b>} />
      <span className="chip">{pitch.categorie}</span>
      <h1 className="title" style={{ marginTop: 12, fontSize: 32 }}>{pitch.produit}</h1>
      <p className="muted" style={{ marginTop: 6 }}><b style={{ color: 'var(--ink2)' }}>Pour qui :</b> {pitch.pour_qui}</p>

      {phase !== 'reveal' && (
        <div className="timer" style={{ position: 'relative' }}>
          <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
            <circle
              cx={size / 2} cy={size / 2} r={r} fill="none" stroke={left <= 5 ? 'var(--bad)' : 'var(--accent)'} strokeWidth={stroke} strokeLinecap="round"
              strokeDasharray={circ} strokeDashoffset={circ * (1 - left / DURATION)} style={{ transition: 'stroke-dashoffset 1s linear, stroke .3s' }}
            />
          </svg>
          <span className="n">{left}</span>
        </div>
      )}
      {phase === 'ready' && <p className="muted" style={{ textAlign: 'center' }}>Présente ce produit dans ta tête, comme à un vrai client : un besoin, un bénéfice, les frais, une question.</p>}

      {phase === 'reveal' && (
        <div className="stack reveal" style={{ marginTop: 20 }}>
          <div className="card">
            <div className="label accent">Pitch modèle</div>
            <p className="quote" style={{ fontSize: 19 }}>« {pitch.pitch} »</p>
          </div>
          <div className="card">
            <div className="label good">Points clés à ne pas oublier</div>
            <ul style={{ margin: '6px 0 0', paddingLeft: 20 }}>
              {pitch.points_cles.map((x) => <li key={x} style={{ marginBottom: 4 }}>{x}</li>)}
            </ul>
          </div>
          <p className="small muted" style={{ textAlign: 'center' }}>Comment s’est passé ton pitch ?</p>
        </div>
      )}

      <div className="dock">
        {phase === 'ready' && <button className="btn" onClick={() => setPhase('run')}><Icon name="timer" /> Démarrer les 30 secondes</button>}
        {phase === 'run' && <button className="btn ghost" onClick={() => setPhase('reveal')}>J’ai fini — voir le modèle</button>}
        {phase === 'reveal' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            <button className="btn bad" onClick={() => rate('revoir')}>À revoir</button>
            <button className="btn warn" onClick={() => rate('moyen')}>Moyen</button>
            <button className="btn good" onClick={() => rate('bien')}>Bien</button>
          </div>
        )}
      </div>
    </div>
  )
}
