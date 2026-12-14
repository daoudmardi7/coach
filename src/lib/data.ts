import { createContext, useContext } from 'react'
import type { Content, Question } from './types'
import { getProgress, today } from './store'

const FILES = ['regles', 'forfaits', 'cartes', 'quiz', 'flashcards', 'scenarios', 'objections', 'pitchs'] as const

export async function loadContent(): Promise<Content> {
  const base = import.meta.env.BASE_URL
  const entries = await Promise.all(
    FILES.map(async (f) => {
      const r = await fetch(`${base}data/${f}.json`)
      if (!r.ok) throw new Error(`Impossible de lire data/${f}.json`)
      return [f, await r.json()] as const
    }),
  )
  return Object.fromEntries(entries) as unknown as Content
}

export const ContentCtx = createContext<Content | null>(null)
export const useContent = () => useContext(ContentCtx)!

export const qid = (q: { id: string }) => `q:${q.id}`
export const fid = (f: { id: string }) => `f:${f.id}`

export function shuffle<T>(a: T[]): T[] {
  const x = [...a]
  for (let i = x.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[x[i], x[j]] = [x[j], x[i]]
  }
  return x
}

// Séance du jour : d'abord les questions ratées, puis celles à revoir, puis des nouvelles.
export function dailySession(quiz: Question[], n = 10): Question[] {
  const p = getProgress()
  const t = today()
  const tiers: Question[][] = [[], [], [], []]
  for (const q of quiz) {
    const it = p.items[qid(q)]
    if (!it) tiers[2].push(q)
    else if (it.box === 1) tiers[0].push(q)
    else if (it.due <= t) tiers[1].push(q)
    else tiers[3].push(q)
  }
  // Les nouvelles : mélanger les modules pour varier.
  const picked = [...shuffle(tiers[0]), ...shuffle(tiers[1]), ...shuffle(tiers[2])]
  const rest = tiers[3].sort((a, b) => (p.items[qid(a)].due < p.items[qid(b)].due ? -1 : 1))
  return shuffle([...picked, ...rest].slice(0, n))
}
