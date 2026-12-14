import { useContent, fid, qid } from '../lib/data'
import { go } from '../lib/router'
import { addDays, mastery, streak, today, useProgress } from '../lib/store'
import { Icon, Privacy, Ring } from '../components/ui'
import { Mascot } from '../components/Mascot'

const JOURS = ['D', 'L', 'M', 'M', 'J', 'V', 'S']

export default function Home() {
  const c = useContent()
  const p = useProgress()
  const h = new Date().getHours()
  const hello = h < 5 ? 'Bonne nuit' : h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir'
  const s = streak(p)
  const t = today()
  const todayLog = p.days[t]
  const done = (todayLog?.answered ?? 0) >= 10
  const week = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6))
  const tipIndex = Math.floor(Date.now() / 86400000) % c.regles.conseils.length
  const errors = c.quiz.filter((q) => p.items[qid(q)]?.box === 1).length

  const mods = c.regles.modules.map((m) => {
    const ids = [
      ...c.quiz.filter((q) => q.module === m.id).map(qid),
      ...c.flashcards.filter((f) => f.module === m.id).map(fid),
    ]
    return { ...m, value: mastery(ids, p) }
  })
  const overall = Math.round(mods.reduce((a, m) => a + m.value, 0) / mods.length)

  return (
    <div className="screen stack">
      <div className="row between">
        <div>
          <div className="eyebrow">{new Date().toLocaleDateString('fr-CA', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
          <h1 className="title" style={{ marginTop: 8 }}>
            {hello}{p.prenom ? <>,<br /><em>{p.prenom}</em></> : <>&nbsp;!</>}
          </h1>
        </div>
        <Ring value={overall} size={64} stroke={6} />
      </div>

      <button className="hero mt" onClick={() => go('quiz/jour')}>
        <div className="eyebrow">{done ? 'Objectif du jour atteint ✓' : 'Séance du jour · ~5 min'}</div>
        <h2 style={{ marginTop: 12, maxWidth: '75%' }}>{done ? <>Encore une ronde&nbsp;?</> : <>10 questions</>}</h2>
        <p style={{ fontFamily: 'var(--script)', fontSize: 24, lineHeight: 1.1, marginTop: 6, maxWidth: '60%' }}>tes points faibles d’abord</p>
        <span className="go">Commencer <Icon name="arrow" size={18} /></span>
        <span className="art"><Mascot size={150} className="" /></span>
      </button>

      <div className="card">
        <div className="row between">
          <div className="row">
            <span style={{ color: 'var(--accent)' }}><Icon name="flame" size={28} /></span>
            <div>
              <div className="kpi">{s} <span className="small muted" style={{ fontFamily: 'var(--sans)', fontWeight: 500 }}>jour{s > 1 ? 's' : ''} d’affilée</span></div>
            </div>
          </div>
          <span className="chip neutral">{todayLog?.answered ?? 0} rép. aujourd’hui</span>
        </div>
        <div className="week">
          {week.map((d) => {
            const x = p.days[d]
            const on = !!x && x.answered + x.actions > 0
            return (
              <div key={d}>
                <i className={`${on ? 'on' : ''} ${d === t ? 'today' : ''}`}>{on ? '✓' : ''}</i>
                {JOURS[new Date(d + 'T12:00').getDay()]}
              </div>
            )
          })}
        </div>
      </div>

      {errors > 0 && (
        <button className="card tap row between" onClick={() => go('quiz/erreurs')} style={{ display: 'flex' }}>
          <span><b>{errors}</b> question{errors > 1 ? 's' : ''} ratée{errors > 1 ? 's' : ''} à revoir</span>
          <span className="chip">Revoir <Icon name="arrow" size={14} /></span>
        </button>
      )}

      <div className="section-title"><h2>Maîtrise</h2><span className="small muted">par module</span></div>
      <div className="stack" style={{ gap: 10 }}>
        {mods.map((m, i) => (
          <button key={m.id} className="card tap" onClick={() => go(`quiz/${m.id}`)} style={{ animation: `rise .45s ${i * 0.04}s both`, padding: '14px 16px' }}>
            <div className="row">
              <span style={{ fontFamily: 'var(--display)', fontWeight: 800, fontStretch: '75%', fontSize: 26, color: 'var(--accent)', width: 34 }}>{String(i + 1).padStart(2, '0')}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="row between"><b style={{ fontSize: 16 }}>{m.nom}</b><span className="small muted">{m.value}%</span></div>
                <div className="bar" style={{ marginTop: 8 }}><i style={{ width: `${m.value}%` }} /></div>
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="section-title"><h2>Conseil du jour</h2></div>
      <div className="card" style={{ textAlign: 'center', padding: '22px 20px' }}>
        <p className="quote" style={{ fontSize: 28 }}>{c.regles.conseils[tipIndex]}</p>
      </div>

      <div className="mt"><Privacy /></div>
    </div>
  )
}
