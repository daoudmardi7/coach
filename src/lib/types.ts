// Formes des fichiers JSON de /public/data. Modifier le contenu = modifier ces fichiers.

export interface Module { id: string; nom: string; icone: string; description: string }

export interface Question {
  id: string
  module: string
  question: string
  choix: string[]
  bonne: number // index de la bonne réponse dans « choix »
  explications: string[] // une explication par choix, dans le même ordre
}

export interface Flashcard { id: string; module: string; recto: string; verso: string }

export interface ScenarioOption { texte: string; points: number; retour: string }
export interface ScenarioEtape { titre: string; consigne: string; options: ScenarioOption[] }
export interface Scenario {
  id: string
  titre: string
  client: { nom: string; age: number; revenu: string; situation: string; habitudes: string; dit: string }
  etapes: ScenarioEtape[]
  lecon: string
}

export interface Objection { id: string; categorie: string; objection: string; reponse: string; relance: string; eviter: string }

export interface Pitch { id: string; produit: string; categorie: string; pour_qui: string; pitch: string; points_cles: string[] }

export interface Forfait {
  nom: string
  frais: string
  solde: string
  solde2027: string
  transactions: string
  transactions2027: string
  avantages: string[]
  ideal: string
  statut: 'verifie' | 'a_verifier'
}
export interface Profil { profil: string; offre: string; statut: 'verifie' | 'a_verifier' }
export interface ForfaitsData {
  verifie_le: string
  forfaits: Forfait[]
  profils: Profil[]
  changements2027: string[]
  a_retenir: string[]
}

export interface Carte {
  nom: string
  famille: string
  frais: string
  recompenses: string
  revenu: string
  taux: string
  ideal: string
  offre?: string
  statut: 'verifie' | 'a_verifier'
}
export interface CartesData { verifie_le: string; cartes: Carte[]; a_retenir: string[] }

export interface Regles {
  verifie_le: string
  modules: Module[]
  methode: { titre: string; detail: string }[]
  jamais: string[]
  cadre: { titre: string; points: string[] }
  cas_acfc: { titre: string; resume: string; lecon: string }
  conseils: string[]
  sources: { nom: string; url: string }[]
  ecarts: string[]
}

export interface Content {
  regles: Regles
  forfaits: ForfaitsData
  cartes: CartesData
  quiz: Question[]
  flashcards: Flashcard[]
  scenarios: Scenario[]
  objections: Objection[]
  pitchs: Pitch[]
}
