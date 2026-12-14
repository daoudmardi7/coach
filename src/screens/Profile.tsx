import { useRef, useState } from 'react'
import { useContent } from '../lib/data'
import { exportJSON, importJSON, resetProgress, setProgress, today, useProgress } from '../lib/store'
import { Icon, Privacy } from '../components/ui'

export default function Profile() {
  const c = useContent()
  const p = useProgress()
  const file = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState('')

  const doExport = async () => {
    const name = `coach-progression-${today()}.json`
    const blob = new Blob([exportJSON()], { type: 'application/json' })
    const f = new File([blob], name, { type: 'application/json' })
    // Sur iPhone, la feuille de partage permet d'enregistrer le fichier dans « Fichiers ».
    if (navigator.canShare?.({ files: [f] })) {
      try {
        await navigator.share({ files: [f], title: 'Ma progression' })
        return
      } catch {
        /* annulé : on tente le téléchargement */
      }
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = name
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  }

  const doImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    try {
      importJSON(await f.text())
      setMsg('Progression importée ✓')
    } catch {
      setMsg('Ce fichier n’est pas une progression valide.')
    }
    e.target.value = ''
  }

  return (
    <div className="screen stack">
      <div className="eyebrow">Profil</div>
      <h1 className="title">Ton <em>espace</em></h1>

      <div className="card mt">
        <label className="label accent" htmlFor="prenom">Ton prénom (pour l’accueil)</label>
        <input
          id="prenom"
          value={p.prenom}
          onChange={(e) => setProgress((x) => ({ ...x, prenom: e.target.value.slice(0, 24) }))}
          placeholder="Ex. : Alex"
          autoComplete="given-name"
          style={{ width: '100%', padding: '12px 0', background: 'none', border: 0, borderBottom: '1px solid var(--line)', outline: 'none', fontSize: 20, fontFamily: 'var(--serif)' }}
        />
      </div>

      <Privacy />

      <div className="section-title"><h2>Ma progression</h2></div>
      <div className="card stack">
        <p className="small muted">Ta progression est enregistrée seulement sur ce téléphone. Exporte-la de temps en temps pour la garder en sécurité ou la passer à un autre appareil.</p>
        <button className="btn" onClick={doExport}>Exporter (fichier JSON)</button>
        <button className="btn ghost" onClick={() => file.current?.click()}>Importer un fichier</button>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={doImport} />
        {msg && <p className="small" style={{ textAlign: 'center' }}>{msg}</p>}
      </div>

      <div className="section-title"><h2>Données</h2></div>
      <div className="card stack" style={{ gap: 10 }}>
        <p className="small"><b>Chiffres vérifiés le {c.regles.verifie_le}.</b> Les frais, taux et primes changent : en cas de doute, vérifie toujours dans les outils officiels de la succursale.</p>
        {c.regles.ecarts.length > 0 && (
          <details>
            <summary className="small" style={{ color: 'var(--accent)', fontWeight: 600 }}>Ce qui a changé ou reste à vérifier</summary>
            <ul className="small" style={{ paddingLeft: 18, color: 'var(--ink2)' }}>{c.regles.ecarts.map((x) => <li key={x} style={{ marginBottom: 6 }}>{x}</li>)}</ul>
          </details>
        )}
        <details>
          <summary className="small" style={{ color: 'var(--accent)', fontWeight: 600 }}>Sources</summary>
          <ul className="small" style={{ paddingLeft: 18 }}>{c.regles.sources.map((s) => <li key={s.url}><a href={s.url} style={{ color: 'var(--ink2)' }}>{s.nom}</a></li>)}</ul>
        </details>
        <p className="tiny muted">Appli d’entraînement personnelle, non officielle. Aucun lien avec la marque ni le logo de la banque.</p>
      </div>

      <button
        className="btn ghost mt"
        style={{ color: 'var(--bad)' }}
        onClick={() => confirm('Effacer toute ta progression ? Exporte-la avant si tu veux la garder.') && resetProgress()}
      >
        <Icon name="x" /> Remettre la progression à zéro
      </button>
    </div>
  )
}
