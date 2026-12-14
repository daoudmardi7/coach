import { useSyncExternalStore } from 'react'

// Petit routeur basé sur le « # » de l'adresse : fonctionne sur GitHub Pages et hors ligne.
const read = () => decodeURIComponent(location.hash.replace(/^#\/?/, ''))

export function go(route: string) {
  location.hash = '/' + route
  window.scrollTo({ top: 0 })
}

export function useRoute() {
  return useSyncExternalStore(
    (l) => (window.addEventListener('hashchange', l), () => window.removeEventListener('hashchange', l)),
    read,
  )
}
