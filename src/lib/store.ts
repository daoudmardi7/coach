import { useSyncExternalStore } from 'react'

// Progression sauvegardée sur le téléphone (localStorage). Aucune donnée de client.

export interface ItemState { box: number; due: string; seen: number; correct: number }
export interface DayLog { answered: number; correct: number; actions: number }
export interface Progress {
  version: 1
  prenom: string
  items: Record<string, ItemState>
  days: Record<string, DayLog>
  scenarios: Record<string, { best: number; tries: number }>
  pitchs: Record<string, 'bien' | 'moyen' | 'revoir'>
}

const KEY = 'coach-progress-v1'
const empty = (): Progress => ({ version: 1, prenom: '', items: {}, days: {}, scenarios: {}, pitchs: {} })

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...empty(), ...JSON.parse(raw) } : empty()
  } catch {
    return empty()
  }
}

let state = load()
const listeners = new Set<() => void>()

export function setProgress(fn: (p: Progress) => Progress) {
  state = fn(state)
  localStorage.setItem(KEY, JSON.stringify(state))
  listeners.forEach((l) => l())
}
export const getProgress = () => state
export function useProgress() {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => state,
  )
}

// ---------- Dates ----------
export const today = (d = new Date()) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
  return z.toISOString().slice(0, 10)
}
export const addDays = (iso: string, n: number) => {
  const d = new Date(iso + 'T12:00:00')
  d.setDate(d.getDate() + n)
  return today(d)
}

// ---------- Leitner ----------
// Boîte 1 = à revoir aujourd'hui. Chaque bonne réponse fait monter d'une boîte et espace la révision.
export const INTERVALS = [0, 0, 1, 3, 7, 14] // index = numéro de boîte

function bumpDay(p: Progress, patch: Partial<DayLog>): Progress['days'] {
  const d = today()
  const cur = p.days[d] ?? { answered: 0, correct: 0, actions: 0 }
  return {
    ...p.days,
    [d]: {
      answered: cur.answered + (patch.answered ?? 0),
      correct: cur.correct + (patch.correct ?? 0),
      actions: cur.actions + (patch.actions ?? 0),
    },
  }
}

export function recordAnswer(id: string, ok: boolean) {
  setProgress((p) => {
    const cur = p.items[id]
    const box = ok ? Math.min(5, (cur?.box ?? 1) + 1) : 1
    const item: ItemState = {
      box,
      due: addDays(today(), INTERVALS[box]),
      seen: (cur?.seen ?? 0) + 1,
      correct: (cur?.correct ?? 0) + (ok ? 1 : 0),
    }
    return { ...p, items: { ...p.items, [id]: item }, days: bumpDay(p, { answered: 1, correct: ok ? 1 : 0 }) }
  })
}

export function recordAction(patch: (p: Progress) => Partial<Progress>) {
  setProgress((p) => ({ ...p, ...patch(p), days: bumpDay(p, { actions: 1 }) }))
}

// Mastery : 0 % si jamais vu, 100 % quand l'élément est dans la boîte 5.
export function mastery(ids: string[], p = state) {
  if (!ids.length) return 0
  const sum = ids.reduce((s, id) => {
    const it = p.items[id]
    return s + (it ? (it.box - 1) / 4 : 0)
  }, 0)
  return Math.round((sum / ids.length) * 100)
}

export function streak(p = state) {
  const active = (d: string) => {
    const x = p.days[d]
    return !!x && x.answered + x.actions > 0
  }
  let d = today()
  if (!active(d)) d = addDays(d, -1) // la série tient encore si on n'a rien fait aujourd'hui
  let n = 0
  while (active(d)) {
    n++
    d = addDays(d, -1)
  }
  return n
}

export function bestStreak(p = state) {
  const days = Object.keys(p.days).filter((d) => p.days[d].answered + p.days[d].actions > 0).sort()
  let best = 0, run = 0, prev = ''
  for (const d of days) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1
    best = Math.max(best, run)
    prev = d
  }
  return best
}

// ---------- Export / import ----------
export function exportJSON() {
  return JSON.stringify({ app: 'coach', exporte_le: new Date().toISOString(), progression: state }, null, 2)
}
export function importJSON(text: string) {
  const data = JSON.parse(text)
  const p = data.progression ?? data
  if (!p || typeof p !== 'object' || !p.items || !p.days) throw new Error('Fichier non reconnu')
  setProgress(() => ({ ...empty(), ...p }))
}
export function resetProgress() {
  setProgress((p) => ({ ...empty(), prenom: p.prenom }))
}
