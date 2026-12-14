import { useMemo, useState } from 'react'
import { shuffle, useContent } from '../lib/data'
import { go } from '../lib/router'
import { recordAction, useProgress } from '../lib/store'
import { Confetti, Icon, Privacy, Ring, Topbar, vibrate } from '../components/ui'

export function ScenarioList() {
  const c = useContent()
  const p = useProgress()
  return (
    <div className="screen stack">
      <div className="eyebrow">Mises en situation</div>
      <h1 className="title">Un client <em>entre</em></h1>
      <p className="muted">Pour chaque client : les bonnes questions, le bon produit, la bonne phrase, puis son objection. Note sur 100.</p>
      <Privacy />
      <div className="stack mt" style={{ gap: 10 }}>
        {c.scenarios.map((s, i) => {
          const best = p.scenarios[s.id]?.best
          return (
            <button key={s.id} className="card tap" onClick={() => go(`situation/${s.id}`)} style={{ animation: `rise .4s ${Math.min(i, 10) * 0.03}s both` }}>
              <div className="row between" style={{ alignItems: 'flex-start' }}>
                <div style={{ minWidth: 0 }}>
                  <b style={{ fontSize: 17 }}>{s.titre}</b>
                  <p className="small muted" style={{ marginTop: 2 }}>{s.client.nom}, {s.client.age} ans · {s.client.revenu}</p>
                </div>
                {best !== undefined ? <Ring value={best} size={44} stroke={4} label={best} /> : <span className="chip">Nouveau</span>}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

const STEP_LABELS = ['Questions', 'Produit', 'Présentation', 'Objection']

export function ScenarioPlay({ id }: { id: string }) {
  const c = useContent()
  const s = c.scenarios.find((x) => x.id === id)
  const [step, setStep] = useState(0)
  const [picks, setPicks] = useState<number[]>([])
  const etape = s?.etapes[step]
  const order = useMemo(() => (etape ? shuffle(etape.options.map((_, k) => k)) : []), [etape])

  if (!s) return <div className="screen"><Topbar back="situations" /><p>Situation introuvable.</p></div>

  const maxTotal = s.etapes.reduce((a, e) => a + Math.max(...e.options.map((o) => o.points)), 0)
  const total = picks.reduce((a, k, i) => a + s.etapes[i].options[k].points, 0)
  const score = Math.round((total / maxTotal) * 100)

  if (step >= s.etapes.length) {
    return (
      <div className="screen stack">
        {score >= 85 && <Confetti />}
        <Topbar back="situations" title={<b>Bilan du coach</b>} />
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ display: 'grid', placeItems: 'center', margin: '8px 0 14px' }}>
            <Ring value={score} size={130} stroke={11} label={<span className="kpi">{score}</span>} />
          </div>
          <h2 className="h2">{score >= 85 ? 'Conseiller de confiance.' : score >= 60 ? 'Solide, quelques réglages.' : 'On reprend les bases.'}</h2>
        </div>
        {s.etapes.map((e, i) => {
          const o = e.options[picks[i]]
          const best = Math.max(...e.options.map((x) => x.points))
          const good = o.points === best
          return (
            <div key={i} className="card">
              <div className="row between">
                <span className={`label ${good ? 'good' : 'bad'}`}>{STEP_LABELS[i] ?? e.titre}</span>
                <span className="small muted">{o.points}/{best}</span>
              </div>
              <p style={{ fontWeight: 600 }}>{o.texte}</p>
              <p className="why">{o.retour}</p>
              {!good && (
                <p className="why" style={{ marginTop: 8 }}>
                  <b style={{ color: 'var(--good)' }}>Mieux&nbsp;:</b> {e.options.find((x) => x.points === best)!.texte}
                </p>
              )}
            </div>
          )
        })}
        <div className="card" style={{ background: 'var(--accent-soft)' }}>
          <span className="label accent">Leçon à retenir</span>
          <p>{s.lecon}</p>
        </div>
        <div className="grid2">
          <button className="btn ghost" onClick={() => { setStep(0); setPicks([]) }}>Recommencer</button>
          <button className="btn" onClick={() => go('situations')}>Autre client</button>
        </div>
      </div>
    )
  }

  const choose = (k: number) => {
    vibrate(10)
    const next = [...picks, k]
    setPicks(next)
    if (step + 1 >= s.etapes.length) {
      const t = next.reduce((a, kk, i) => a + s.etapes[i].options[kk].points, 0)
      const sc = Math.round((t / maxTotal) * 100)
      recordAction((p) => ({
        scenarios: { ...p.scenarios, [s.id]: { best: Math.max(sc, p.scenarios[s.id]?.best ?? 0), tries: (p.scenarios[s.id]?.tries ?? 0) + 1 } },
      }))
    }
    setStep(step + 1)
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="screen full">
      <Topbar
        back="situations"
        title={<div className="row" style={{ gap: 6 }}>{s.etapes.map((_, i) => <div key={i} className="bar" style={{ flex: 1 }}><i style={{ width: i < step ? '100%' : '0%' }} /></div>)}</div>}
      />
      {step === 0 && (
        <div className="card reveal" style={{ marginBottom: 18 }}>
          <div className="row" style={{ marginBottom: 10 }}>
            <span style={{ width: 48, height: 48, borderRadius: 16, display: 'grid', placeItems: 'center', background: 'var(--accent-soft)', fontFamily: 'var(--serif)', fontSize: 22, color: 'var(--accent)' }}>{s.client.nom[0]}</span>
            <div>
              <b style={{ fontSize: 18 }}>{s.client.nom}, {s.client.age} ans</b>
              <p className="small muted">{s.client.revenu}</p>
            </div>
          </div>
          <div className="list">
            <div className="kv"><span>Situation</span><span style={{ fontWeight: 500 }}>{s.client.situation}</span></div>
            <div className="kv"><span>Habitudes</span><span style={{ fontWeight: 500 }}>{s.client.habitudes}</span></div>
          </div>
          <p className="quote" style={{ marginTop: 12 }}>« {s.client.dit} »</p>
        </div>
      )}
      {step > 0 && <p className="small muted" style={{ marginBottom: 6 }}>{s.client.nom} · « {s.client.dit} »</p>}
      <span className="chip">Étape {step + 1}/{s.etapes.length} · {STEP_LABELS[step] ?? etape!.titre}</span>
      <h2 className="question" style={{ fontSize: 23 }}>{etape!.consigne}</h2>
      <div className="stack" style={{ gap: 10 }}>
        {order.map((k, pos) => (
          <button key={`${step}-${k}`} className="choice" onClick={() => choose(k)} style={{ animationDelay: `${pos * 0.05}s` }}>
            <span className="letter">{'ABCD'[pos]}</span>
            <span>{etape!.options[k].texte}</span>
          </button>
        ))}
      </div>
      <p className="tiny muted" style={{ marginTop: 18, textAlign: 'center' }}><Icon name="lock" size={12} /> Client fictif — aucune donnée réelle.</p>
    </div>
  )
}
