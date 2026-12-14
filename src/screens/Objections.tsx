import { useState } from 'react'
import { useContent } from '../lib/data'
import { recordAction } from '../lib/store'
import { Icon } from '../components/ui'

export default function Objections() {
  const c = useContent()
  const [cat, setCat] = useState('Toutes')
  const [query, setQuery] = useState('')
  const cats = ['Toutes', ...Array.from(new Set(c.objections.map((o) => o.categorie)))]
  const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const list = c.objections.filter(
    (o) => (cat === 'Toutes' || o.categorie === cat) && (!query || norm(o.objection + o.reponse).includes(norm(query))),
  )

  return (
    <div className="screen stack">
      <div className="eyebrow">Banque d’objections</div>
      <h1 className="title">Je vais y <em>penser…</em></h1>
      <p className="muted">Une objection, c’est souvent une question cachée. Réponds honnêtement, puis relance avec une question — sans insister.</p>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Chercher une objection…"
        className="card"
        style={{ padding: '14px 16px', borderRadius: 16, outline: 'none', width: '100%' }}
      />
      <div className="chips">
        {cats.map((x) => <button key={x} className={`chip ${x === cat ? 'on' : 'neutral'}`} onClick={() => setCat(x)}>{x}</button>)}
      </div>
      {list.map((o) => (
        <details key={o.id} className="card" onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && recordAction(() => ({}))}>
          <summary>
            <span className="quote" style={{ flex: 1, fontSize: 19 }}>« {o.objection} »</span>
            <span className="chev"><Icon name="chev" /></span>
          </summary>
          <div className="stack reveal" style={{ marginTop: 14, gap: 12 }}>
            <div><div className="label good">Réponse honnête</div><p>{o.reponse}</p></div>
            <div><div className="label accent">Question de relance</div><p style={{ fontWeight: 600 }}>{o.relance}</p></div>
            <div><div className="label bad">À éviter</div><p className="small" style={{ color: 'var(--ink2)' }}>{o.eviter}</p></div>
          </div>
        </details>
      ))}
      {!list.length && <p className="muted">Aucun résultat.</p>}
    </div>
  )
}
