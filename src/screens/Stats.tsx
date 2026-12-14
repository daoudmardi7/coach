import { fid, qid, useContent } from '../lib/data'
import { go } from '../lib/router'
import { addDays, bestStreak, mastery, streak, today, useProgress } from '../lib/store'

export default function Stats() {
  const c = useContent()
  const p = useProgress()
  const days = Object.values(p.days)
  const answered = days.reduce((a, d) => a + d.answered, 0)
  const correct = days.reduce((a, d) => a + d.correct, 0)
  const acc = answered ? Math.round((correct / answered) * 100) : 0
  const seen = c.quiz.filter((q) => p.items[qid(q)]).length
  const t = today()
  const last = Array.from({ length: 14 }, (_, i) => addDays(t, i - 13))
  const max = Math.max(10, ...last.map((d) => p.days[d]?.answered ?? 0))

  const mods = c.regles.modules
    .map((m) => {
      const ids = [...c.quiz.filter((q) => q.module === m.id).map(qid), ...c.flashcards.filter((f) => f.module === m.id).map(fid)]
      return { ...m, value: mastery(ids, p) }
    })
    .sort((a, b) => a.value - b.value)

  const W = 320, H = 140, bw = W / 14
  const scenDone = Object.keys(p.scenarios).length
  const pitchGood = Object.values(p.pitchs).filter((x) => x === 'bien').length

  return (
    <div className="screen stack">
      <div className="eyebrow">Progrès</div>
      <h1 className="title">Chaque jour, <em>un peu mieux</em></h1>

      <div className="grid2 mt">
        <div className="card"><div className="kpi">{answered}</div><p className="small muted">réponses au total</p></div>
        <div className="card"><div className="kpi">{acc}%</div><p className="small muted">de bonnes réponses</p></div>
        <div className="card"><div className="kpi">{streak(p)}</div><p className="small muted">jours d’affilée · record {bestStreak(p)}</p></div>
        <div className="card"><div className="kpi">{seen}<span className="small muted">/{c.quiz.length}</span></div><p className="small muted">questions déjà vues</p></div>
        <div className="card"><div className="kpi">{scenDone}<span className="small muted">/{c.scenarios.length}</span></div><p className="small muted">situations faites</p></div>
        <div className="card"><div className="kpi">{pitchGood}<span className="small muted">/{c.pitchs.length}</span></div><p className="small muted">pitchs réussis</p></div>
      </div>

      <div className="section-title"><h2>14 derniers jours</h2><span className="small muted">réponses / jour</span></div>
      <div className="card">
        <svg viewBox={`0 0 ${W} ${H + 22}`} width="100%" role="img" aria-label="Réponses par jour">
          {last.map((d, i) => {
            const log = p.days[d]
            const a = log?.answered ?? 0
            const ok = log?.correct ?? 0
            const h = (a / max) * H
            const hOk = (ok / max) * H
            return (
              <g key={d}>
                <rect x={i * bw + 3} y={H - h} width={bw - 6} height={Math.max(h, 2)} rx={4} fill="var(--accent-soft)" />
                <rect x={i * bw + 3} y={H - hOk} width={bw - 6} height={hOk} rx={4} fill="var(--accent)">
                  <animate attributeName="height" from="0" to={hOk} dur=".8s" fill="freeze" />
                  <animate attributeName="y" from={H} to={H - hOk} dur=".8s" fill="freeze" />
                </rect>
                {(i % 2 === 1 || i === 13) && (
                  <text x={i * bw + bw / 2} y={H + 16} textAnchor="middle" fontSize="10" fill="var(--muted)">{Number(d.slice(8))}</text>
                )}
              </g>
            )
          })}
        </svg>
        <div className="row small muted" style={{ gap: 16, marginTop: 6 }}>
          <span className="row" style={{ gap: 6 }}><i style={{ width: 10, height: 10, borderRadius: 3, background: 'var(--accent)' }} /> bonnes</span>
          <span className="row" style={{ gap: 6 }}><i style={{ width: 10, height: 10, borderRadius: 3, background: 'var(--accent-soft)' }} /> total</span>
        </div>
      </div>

      <div className="section-title"><h2>Modules à travailler</h2><span className="small muted">du plus faible au plus fort</span></div>
      <div className="stack" style={{ gap: 10 }}>
        {mods.map((m, i) => (
          <button key={m.id} className="card tap" onClick={() => go(`quiz/${m.id}`)} style={{ padding: '14px 16px' }}>
            <div className="row between">
              <b>{m.nom}</b>
              <span className={`chip ${i < 2 ? 'warn' : 'neutral'}`}>{m.value}%</span>
            </div>
            <div className="bar" style={{ marginTop: 10 }}><i style={{ width: `${m.value}%` }} /></div>
          </button>
        ))}
      </div>
    </div>
  )
}
