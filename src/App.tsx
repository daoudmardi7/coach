import { useEffect, useMemo, useState } from 'react'
import { ContentCtx, dailySession, loadContent, qid } from './lib/data'
import { useRoute } from './lib/router'
import { getProgress } from './lib/store'
import type { Content } from './lib/types'
import { TabBar } from './components/ui'
import Home from './screens/Home'
import Train from './screens/Train'
import Quiz from './screens/Quiz'
import Flashcards from './screens/Flashcards'
import { ScenarioList, ScenarioPlay } from './screens/Scenarios'
import Objections from './screens/Objections'
import PitchScreen from './screens/Pitch'
import Reference from './screens/Reference'
import Stats from './screens/Stats'
import Profile from './screens/Profile'

export default function App() {
  const [content, setContent] = useState<Content | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    loadContent().then(setContent).catch((e) => setError(String(e.message ?? e)))
  }, [])

  if (error) return <div className="screen"><h1 className="h2">Oups</h1><p className="muted">{error}</p></div>
  if (!content) return <div className="screen" />
  return (
    <ContentCtx.Provider value={content}>
      <Router content={content} />
    </ContentCtx.Provider>
  )
}

function Router({ content }: { content: Content }) {
  const route = useRoute()
  const [name, arg] = route.split('/')

  // La liste de questions d'un quiz est figée au moment où on l'ouvre.
  const quizList = useMemo(() => {
    if (name !== 'quiz') return null
    if (arg === 'jour') return dailySession(content.quiz)
    if (arg === 'erreurs') {
      const p = getProgress()
      return content.quiz.filter((q) => p.items[qid(q)]?.box === 1).slice(0, 15)
    }
    return dailySession(content.quiz.filter((q) => q.module === arg), 10)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route])

  let screen
  let tabs = true
  switch (name) {
    case 'quiz': {
      const mod = content.regles.modules.find((m) => m.id === arg)
      const title = arg === 'jour' ? 'Séance du jour' : arg === 'erreurs' ? 'Mes erreurs' : mod?.nom ?? 'Quiz'
      screen = <Quiz key={route} questions={quizList ?? []} title={title} />
      tabs = false
      break
    }
    case 'entrainement': screen = <Train />; break
    case 'cartes': screen = <Flashcards key={route} module={arg} />; tabs = false; break
    case 'situations': screen = <ScenarioList />; break
    case 'situation': screen = <ScenarioPlay key={route} id={arg} />; tabs = false; break
    case 'objections': screen = <Objections />; break
    case 'pitch': screen = <PitchScreen />; tabs = false; break
    case 'fiches': screen = <Reference tab={arg} />; break
    case 'stats': screen = <Stats />; break
    case 'profil': screen = <Profile />; break
    default: screen = <Home />
  }
  return (
    <>
      {screen}
      {tabs && <TabBar />}
    </>
  )
}
