import { useMemo, useState } from 'react'
import { qid, shuffle, useContent } from '../lib/data'
import { go } from '../lib/router'
import { recordAnswer } from '../lib/store'
import type { Question } from '../lib/types'
import { Confetti, Icon, Ring, Topbar, vibrate } from '../components/ui'
import { Mascot } from '../components/Mascot'

const LETTERS = 'ABCDEF'

export default function Quiz({ questions, title }: { questions: Question[]; title: string }) {
  const c = useContent()
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [missed, setMissed] = useState<Question[]>([])

  const q = questions[i]
  // Les choix sont mélangés à l'affichage : la bonne réponse change de place.
  const order = useMemo(() => (q ? shuffle(q.choix.map((_, k) => k)) : []), [q])

  if (!questions.length)
    return (
      <div className="screen stack">
        <Topbar back="entrainement" />
        <Mascot size={170} />
        <h1 className="title" style={{ textAlign: 'center' }}>Rien à revoir <em>ici</em></h1>
        <p className="muted">Aucune question dans cette liste pour l’instant. Bravo&nbsp;!</p>
        <button className="btn" onClick={() => go('')}>Retour à l’accueil</button>
      </div>
    )

  if (i >= questions.length) {
    const pct = Math.round((score / questions.length) * 100)
    return (
      <div className="screen stack" style={{ textAlign: 'center', alignItems: 'center' }}>
        {pct >= 80 && <Confetti />}
        <div className="eyebrow" style={{ marginTop: 30 }}>{title} · terminé</div>
        <Mascot size={150} />
        <div style={{ margin: '4px 0 18px' }}><Ring value={pct} size={120} stroke={10} label={<span className="kpi" style={{ fontSize: 30 }}>{score}/{questions.length}</span>} /></div>
        <h1 className="title">{pct >= 80 ? <>Excellent <em>travail !</em></> : pct >= 50 ? <>Bien, on <em>continue</em></> : <>On apprend <em>en ratant</em></>}</h1>
        <p className="muted" style={{ maxWidth: 360 }}>
          {missed.length ? 'Les questions ratées reviendront en priorité dans ta prochaine séance.' : 'Aucune erreur. Ces questions reviendront plus tard pour ancrer la mémoire.'}
        </p>
        <div className="stack" style={{ width: '100%', marginTop: 20 }}>
          {missed.length > 0 && <button className="btn" onClick={() => go('quiz/erreurs')}>Revoir mes erreurs</button>}
          <button className={`btn ${missed.length ? 'ghost' : ''}`} onClick={() => go('')}>Terminer</button>
        </div>
      </div>
    )
  }

  const mod = c.regles.modules.find((m) => m.id === q.module)
  const answered = picked !== null
  const ok = picked === q.bonne

  const pick = (k: number) => {
    if (answered) return
    setPicked(k)
    const good = k === q.bonne
    recordAnswer(qid(q), good)
    vibrate(good ? 12 : [30, 40, 30])
    if (good) setScore((s) => s + 1)
    else setMissed((m) => [...m, q])
  }
  const next = () => {
    setPicked(null)
    setI((x) => x + 1)
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="screen full">
      <Topbar
        back=""
        title={<div className="bar"><i style={{ width: `${((i + (answered ? 1 : 0)) / questions.length) * 100}%` }} /></div>}
        right={<span className="small muted" style={{ minWidth: 44, textAlign: 'right' }}>{i + 1}/{questions.length}</span>}
      />
      <span className="chip">{mod?.nom}</span>
      <h2 className="question" key={q.id}>{q.question}</h2>

      <div className="stack" style={{ gap: 10 }}>
        {order.map((k, pos) => {
          const cls = !answered ? '' : k === q.bonne ? 'right' : k === picked ? 'wrong' : 'dim'
          return (
            <button key={k} className={`choice ${cls}`} onClick={() => pick(k)} style={{ animationDelay: `${pos * 0.05}s` }}>
              <span className="letter">{answered && k === q.bonne ? '✓' : answered && k === picked ? '✕' : LETTERS[pos]}</span>
              <span>
                {q.choix[k]}
                {answered && <span className="why reveal" style={{ display: 'block' }}>{q.explications[k]}</span>}
              </span>
            </button>
          )
        })}
      </div>

      {answered && (
        <div className={`verdict ${ok ? 'ok' : 'ko'}`}>
          <Icon name={ok ? 'check' : 'x'} size={26} stroke={2.4} />
          {ok ? 'Bonne réponse.' : 'Pas tout à fait.'}
        </div>
      )}
      {answered && (
        <div className="dock">
          <button className="btn" onClick={next}>{i + 1 < questions.length ? 'Question suivante' : 'Voir mon résultat'} <Icon name="arrow" size={18} /></button>
        </div>
      )}
    </div>
  )
}
