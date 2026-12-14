import { useMemo, useState } from 'react'
import { fid, shuffle, useContent } from '../lib/data'
import { go } from '../lib/router'
import { getProgress, recordAnswer, today } from '../lib/store'
import { Confetti, Icon, Topbar, vibrate } from '../components/ui'
import { Mascot } from '../components/Mascot'

// Méthode Leitner : 5 boîtes. Une carte ratée retourne en boîte 1 (revient aujourd'hui),
// une carte réussie monte d'une boîte et revient plus tard (1, 3, 7 puis 14 jours).
export default function Flashcards({ module }: { module?: string }) {
  const c = useContent()
  const deck = useMemo(() => {
    const p = getProgress()
    const t = today()
    const pool = c.flashcards.filter((f) => !module || f.module === module)
    const due = pool.filter((f) => p.items[fid(f)] && p.items[fid(f)].due <= t)
    const fresh = pool.filter((f) => !p.items[fid(f)])
    return [...shuffle(due), ...shuffle(fresh)].slice(0, 15)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [module])

  const [queue, setQueue] = useState(deck)
  const [flipped, setFlipped] = useState(false)
  const [done, setDone] = useState(0)
  const mod = c.regles.modules.find((m) => m.id === module)

  if (!queue.length)
    return (
      <div className="screen stack" style={{ textAlign: 'center' }}>
        {done > 0 && <Confetti />}
        <Topbar back="entrainement" />
        <div style={{ marginTop: 20 }}><Mascot size={170} /></div>
        <h1 className="title">{done ? <>Paquet <em>terminé</em></> : <>Tout est <em>à jour</em></>}</h1>
        <p className="muted">{done ? `${done} cartes révisées. Les cartes réussies reviendront dans quelques jours.` : 'Aucune carte à revoir aujourd’hui. Reviens demain !'}</p>
        <button className="btn mt" onClick={() => go('')}>Retour à l’accueil</button>
      </div>
    )

  const card = queue[0]
  const box = getProgress().items[fid(card)]?.box ?? 0
  const answer = (ok: boolean) => {
    recordAnswer(fid(card), ok)
    vibrate(ok ? 12 : 25)
    setFlipped(false)
    setDone((d) => d + 1)
    // Une carte ratée revient à la fin du paquet pendant la même séance.
    setTimeout(() => setQueue((q) => (ok ? q.slice(1) : [...q.slice(1), card])), 180)
  }

  return (
    <div className="screen full">
      <Topbar back="entrainement" title={<b>{mod ? mod.nom : 'Cartes'}</b>} right={<span className="chip neutral">{queue.length} restantes</span>} />
      <div className="row between" style={{ marginBottom: 14 }}>
        <span className="small muted">Boîte {Math.max(box, 1)} sur 5</span>
        <div className="boxes">{[1, 2, 3, 4, 5].map((b) => <i key={b} className={b <= box ? 'on' : ''} />)}</div>
      </div>

      <div className={`flip ${flipped ? 'on' : ''}`} onClick={() => setFlipped((f) => !f)} key={card.id}>
        <div className="flip-inner">
          <div className="face front">
            <div className="eyebrow">Question</div>
            <p className="big" style={{ marginTop: 14 }}>{card.recto}</p>
            <p className="small muted" style={{ marginTop: 'auto', paddingTop: 20 }}>Touche la carte pour voir la réponse</p>
          </div>
          <div className="face back">
            <div className="eyebrow" style={{ color: 'rgba(246,241,231,.7)' }}>Réponse</div>
            <p className="big" style={{ marginTop: 14 }}>{card.verso}</p>
          </div>
        </div>
      </div>

      <div className="dock">
        {flipped ? (
          <div className="grid2">
            <button className="btn bad" onClick={() => answer(false)}><Icon name="x" /> Je ne savais pas</button>
            <button className="btn good" onClick={() => answer(true)}><Icon name="check" /> Je savais</button>
          </div>
        ) : (
          <button className="btn" onClick={() => setFlipped(true)}>Voir la réponse</button>
        )}
      </div>
    </div>
  )
}
