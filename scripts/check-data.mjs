// Vérifie les fichiers de contenu avant la mise en ligne.
// Si tu fais une erreur en modifiant un fichier JSON, ce script te dit lequel et pourquoi.
import { readFileSync } from 'node:fs'

const files = ['regles', 'forfaits', 'cartes', 'quiz', 'flashcards', 'scenarios', 'objections', 'pitchs']
const data = {}
let errors = 0
const fail = (msg) => { console.error('✗ ' + msg); errors++ }

for (const f of files) {
  try { data[f] = JSON.parse(readFileSync(`public/data/${f}.json`, 'utf8')) }
  catch (e) { fail(`public/data/${f}.json n'est pas un JSON valide : ${e.message}`) }
}
if (!errors) {
  const mods = new Set(data.regles.modules.map((m) => m.id))
  const ids = new Set()
  for (const q of data.quiz) {
    if (ids.has(q.id)) fail(`quiz : l'id « ${q.id} » est en double`)
    ids.add(q.id)
    if (!mods.has(q.module)) fail(`quiz ${q.id} : module inconnu « ${q.module} »`)
    if (q.choix.length !== q.explications.length) fail(`quiz ${q.id} : il faut une explication par choix`)
    if (!(q.bonne >= 0 && q.bonne < q.choix.length)) fail(`quiz ${q.id} : « bonne » doit être un numéro de choix (0 = le premier)`)
  }
  for (const f of data.flashcards) if (!mods.has(f.module)) fail(`carte ${f.id} : module inconnu « ${f.module} »`)
  for (const s of data.scenarios) for (const e of s.etapes) if (!e.options?.length) fail(`situation ${s.id} : étape sans options`)
  console.log(`Quiz ${data.quiz.length} · cartes ${data.flashcards.length} · situations ${data.scenarios.length} · objections ${data.objections.length} · pitchs ${data.pitchs.length}`)
}
if (errors) process.exit(1)
console.log('✓ Contenu valide')
