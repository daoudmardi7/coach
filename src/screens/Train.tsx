import { useContent, fid } from '../lib/data'
import { go } from '../lib/router'
import { today, useProgress } from '../lib/store'
import { Icon } from '../components/ui'

export default function Train() {
  const c = useContent()
  const p = useProgress()
  const t = today()
  const dueCards = c.flashcards.filter((f) => {
    const it = p.items[fid(f)]
    return !it || it.due <= t
  }).length

  const modes = [
    { r: 'quiz/jour', icon: 'spark', titre: 'Quiz', sous: `${c.quiz.length} questions` },
    { r: 'cartes', icon: 'cards', titre: 'Cartes', sous: `${dueCards} à revoir` },
    { r: 'situations', icon: 'people', titre: 'Mises en situation', sous: `${c.scenarios.length} clients` },
    { r: 'objections', icon: 'chat', titre: 'Objections', sous: `${c.objections.length} réponses` },
    { r: 'pitch', icon: 'timer', titre: 'Pitch 30 s', sous: `${c.pitchs.length} produits` },
    { r: 'fiches/regles', icon: 'shield', titre: 'Règles d’or', sous: '9 étapes' },
  ]

  return (
    <div className="screen stack">
      <div className="eyebrow">Entraînement</div>
      <h1 className="title">Choisis ton <em>exercice</em></h1>
      <p className="script" style={{ marginTop: 4 }}>Le meilleur vendeur pose les meilleures questions.</p>

      <div className="grid2 mt">
        {modes.map((m, i) => (
          <button key={m.r} className="card tap" onClick={() => go(m.r)} style={{ minHeight: 150, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', animation: `rise .45s ${i * 0.05}s both` }}>
            <span style={{ width: 46, height: 46, borderRadius: '50%', display: 'grid', placeItems: 'center', border: '1.5px solid var(--outline)', color: 'var(--accent)' }}>
              <Icon name={m.icon} />
            </span>
            <span>
              <b style={{ display: 'block', fontFamily: 'var(--display)', fontWeight: 800, fontStretch: '85%', fontSize: 21, lineHeight: 1, textTransform: 'uppercase', color: 'var(--accent)' }}>{m.titre}</b>
              <span className="small muted">{m.sous}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="section-title"><h2>Quiz par module</h2></div>
      <div className="chips">
        {c.regles.modules.map((m) => (
          <button key={m.id} className="chip neutral" onClick={() => go(`quiz/${m.id}`)}>{m.nom}</button>
        ))}
      </div>
      <div className="chips">
        {c.regles.modules.map((m) => (
          <button key={m.id} className="chip neutral" onClick={() => go(`cartes/${m.id}`)}><Icon name="cards" size={14} /> {m.nom}</button>
        ))}
      </div>
    </div>
  )
}
