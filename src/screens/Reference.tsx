import { useState } from 'react'
import { useContent } from '../lib/data'
import { go } from '../lib/router'

function Status({ s }: { s: 'verifie' | 'a_verifier' }) {
  return s === 'verifie' ? <span className="chip good tiny">Vérifié</span> : <span className="chip warn tiny">À vérifier</span>
}

export default function Reference({ tab }: { tab?: string }) {
  const c = useContent()
  const current = tab === 'cartes' || tab === 'regles' ? tab : 'forfaits'
  const [when, setWhen] = useState<'now' | '2027'>('now')
  const f = c.forfaits

  return (
    <div className="screen stack">
      <div className="eyebrow">Fiches de référence</div>
      <h1 className="title">L’essentiel, <em>en un coup d’œil</em></h1>
      <div className="seg">
        <button className={current === 'forfaits' ? 'on' : ''} onClick={() => go('fiches/forfaits')}>Forfaits</button>
        <button className={current === 'cartes' ? 'on' : ''} onClick={() => go('fiches/cartes')}>Cartes</button>
        <button className={current === 'regles' ? 'on' : ''} onClick={() => go('fiches/regles')}>Règles</button>
      </div>

      {current === 'forfaits' && (
        <>
          <div className="seg" style={{ marginTop: 6 }}>
            <button className={when === 'now' ? 'on' : ''} onClick={() => setWhen('now')}>Aujourd’hui</button>
            <button className={when === '2027' ? 'on' : ''} onClick={() => setWhen('2027')}>Dès le 1er févr. 2027</button>
          </div>
          {f.forfaits.map((x, i) => {
            const solde = when === 'now' ? x.solde : x.solde2027
            const tx = when === 'now' ? x.transactions : x.transactions2027
            const changed = when === '2027' && (x.solde !== x.solde2027 || x.transactions !== x.transactions2027)
            return (
              <div key={x.nom} className="card reveal" style={{ animationDelay: `${i * 0.04}s` }}>
                <div className="row between">
                  <h2 className="h2">{x.nom}</h2>
                  <Status s={x.statut} />
                </div>
                <div className="kpi" style={{ margin: '10px 0 4px' }}>{x.frais}<span className="small muted" style={{ fontFamily: 'var(--sans)' }}> / mois</span></div>
                <div className="list">
                  <div className="kv"><span>Sans frais si solde de</span><span style={{ color: changed && x.solde !== x.solde2027 ? 'var(--warn)' : undefined }}>{solde}</span></div>
                  <div className="kv"><span>Transactions</span><span style={{ color: changed && x.transactions !== x.transactions2027 ? 'var(--warn)' : undefined }}>{tx}</span></div>
                </div>
                <ul className="small" style={{ margin: '8px 0 0', paddingLeft: 18, color: 'var(--ink2)' }}>
                  {x.avantages.map((a) => <li key={a}>{a}</li>)}
                </ul>
                <p className="small" style={{ marginTop: 10 }}><b>Idéal pour :</b> {x.ideal}</p>
              </div>
            )
          })}
          <div className="section-title"><h2>Changements 2027</h2></div>
          <div className="card"><ul style={{ margin: 0, paddingLeft: 18 }}>{f.changements2027.map((x) => <li key={x} style={{ marginBottom: 6 }}>{x}</li>)}</ul></div>
          <div className="section-title"><h2>Offres par profil</h2></div>
          <div className="card list">
            {f.profils.map((x) => (
              <div key={x.profil} className="kv" style={{ alignItems: 'flex-start' }}>
                <span>{x.profil}</span>
                <span style={{ fontWeight: 500 }}>{x.offre} {x.statut === 'a_verifier' && <span className="chip warn tiny">à vérifier</span>}</span>
              </div>
            ))}
          </div>
          <div className="section-title"><h2>À retenir</h2></div>
          <div className="card"><ul style={{ margin: 0, paddingLeft: 18 }}>{f.a_retenir.map((x) => <li key={x} style={{ marginBottom: 6 }}>{x}</li>)}</ul></div>
          <p className="tiny muted">Chiffres vérifiés le {f.verifie_le}. Les primes de bienvenue changent souvent : toujours vérifier.</p>
        </>
      )}

      {current === 'cartes' && (
        <>
          <div className="card" style={{ background: 'var(--accent-soft)' }}>
            <div className="label accent">Règle d’or</div>
            <p style={{ fontWeight: 600 }}>Si le client garde un solde sur sa carte, le taux d’intérêt compte plus que les récompenses.</p>
          </div>
          {c.cartes.cartes.map((x, i) => (
            <div key={x.nom} className="card reveal" style={{ animationDelay: `${i * 0.03}s` }}>
              <div className="row between" style={{ alignItems: 'flex-start' }}>
                <div>
                  <span className="eyebrow">{x.famille}</span>
                  <h2 style={{ fontSize: 20, marginTop: 2 }}>{x.nom}</h2>
                </div>
                <Status s={x.statut} />
              </div>
              <div className="list" style={{ marginTop: 8 }}>
                <div className="kv"><span>Frais annuels</span><span>{x.frais}</span></div>
                <div className="kv"><span>Récompenses</span><span>{x.recompenses}</span></div>
                <div className="kv"><span>Revenu minimum</span><span>{x.revenu}</span></div>
                <div className="kv"><span>Taux d’intérêt</span><span>{x.taux}</span></div>
              </div>
              <p className="small" style={{ marginTop: 8 }}><b>Idéal pour :</b> {x.ideal}</p>
              {x.offre && <p className="small muted" style={{ marginTop: 6 }}><b>Offre de bienvenue :</b> {x.offre} <span className="chip warn tiny">à vérifier</span></p>}
            </div>
          ))}
          <div className="section-title"><h2>À retenir</h2></div>
          <div className="card"><ul style={{ margin: 0, paddingLeft: 18 }}>{c.cartes.a_retenir.map((x) => <li key={x} style={{ marginBottom: 6 }}>{x}</li>)}</ul></div>
          <p className="tiny muted">Chiffres vérifiés le {c.cartes.verifie_le}. Ne jamais promettre une approbation de crédit.</p>
        </>
      )}

      {current === 'regles' && (
        <>
          <div className="section-title"><h2>La méthode en 9 étapes</h2></div>
          <div className="stack" style={{ gap: 8 }}>
            {c.regles.methode.map((m, i) => (
              <div key={m.titre} className="card row reveal" style={{ alignItems: 'flex-start', animationDelay: `${i * 0.04}s`, padding: '14px 16px' }}>
                <span style={{ flex: 'none', width: 32, height: 32, borderRadius: 10, display: 'grid', placeItems: 'center', background: 'var(--accent)', color: 'var(--accent-ink)', fontWeight: 700 }}>{i + 1}</span>
                <div><b>{m.titre}</b><p className="small" style={{ color: 'var(--ink2)' }}>{m.detail}</p></div>
              </div>
            ))}
          </div>
          <div className="section-title"><h2>Ne jamais</h2></div>
          <div className="card" style={{ background: 'var(--bad-soft)' }}>
            <ul style={{ margin: 0, paddingLeft: 18 }}>{c.regles.jamais.map((x) => <li key={x} style={{ marginBottom: 6 }}>{x}</li>)}</ul>
          </div>
          <div className="section-title"><h2>{c.regles.cadre.titre}</h2></div>
          <div className="card"><ul style={{ margin: 0, paddingLeft: 18 }}>{c.regles.cadre.points.map((x) => <li key={x} style={{ marginBottom: 6 }}>{x}</li>)}</ul></div>
          <div className="section-title"><h2>Un cas réel</h2></div>
          <div className="card">
            <b>{c.regles.cas_acfc.titre}</b>
            <p className="small" style={{ marginTop: 6, color: 'var(--ink2)' }}>{c.regles.cas_acfc.resume}</p>
            <div className="label good" style={{ marginTop: 12 }}>Leçon</div>
            <p>{c.regles.cas_acfc.lecon}</p>
          </div>
        </>
      )}
    </div>
  )
}
