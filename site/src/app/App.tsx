import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router'
import { motion, MotionConfig } from 'motion/react'
import { isStill } from '../motion/still'
import { save, useProgress } from '../store/progress'
import Icon from '../components/Icon'
import Buff from '../buff/Buff'
import Reader from '../reader/Reader'
import Home from '../pages/Home'
import './workspace.css'

const lessons = () => import('../pages/Lesson')
const study = () => import('../pages/Study')
const Lesson = lazy(async () => ({ default: (await lessons()).Lesson }))
const Phase = lazy(async () => ({ default: (await lessons()).Phase }))
const Mission = lazy(async () => ({ default: (await lessons()).Mission }))
const Reference = lazy(async () => ({ default: (await study()).Reference }))
const Progress = lazy(async () => ({ default: (await study()).Progress }))
const Cards = lazy(async () => ({ default: (await study()).Cards }))
const About = lazy(async () => ({ default: (await study()).About }))
const Search = lazy(() => import('./Search'))
const Labs = lazy(() => import('../pages/Labs'))
const Strategies = lazy(() => import('../strategies/Strategies'))
const Simulator = lazy(() => import('../labs/simulator/Simulator'))
const Videos = lazy(() => import('../pages/Videos'))

const nav = [
  ['/', 'Roadmap', 'roadmap', '01'], ['/labs', 'Labs', 'lab', '02'], ['/strategies', 'Strategies', 'layers', '03'],
  ['/reference', 'Reference', 'book', '04'], ['/progress', 'Progress', 'bars', '05'],
  ['/labs/simulator', 'Practice', 'play', '06'],
  ['/videos', 'Videos', 'video', '07'],
] as const

function activeArea(pathname: string) {
  return nav.find(([url]) => pathname === url) ?? nav.find(([url]) => pathname.startsWith(`${url}/`))
    ?? (pathname === '/cards' ? nav[4] : pathname === '/about' ? undefined : nav[0])
}

function Navigation() {
  const active = activeArea(useLocation().pathname)
  return <aside className="workspace-rail">
    <Link to="/" className="workspace-brand" aria-label="QuantMetro home">
      <img alt="" src="./favicon.svg" width="36" height="36" />
      <span>Quant<span>Metro</span></span>
    </Link>
    <div className="rail-caption" aria-hidden="true">Workspace</div>
    <nav aria-label="Main">
      {nav.map(([url, label, icon, number]) => <Link key={url} to={url} aria-current={url === active?.[0] ? 'page' : undefined}>
        {url === active?.[0] && <motion.i aria-hidden="true" layoutId="nav-line" transition={{ type: 'spring', stiffness: 400, damping: 36 }} />}
        <Icon name={icon} size={19} /><span>{label}</span><small aria-hidden="true">{number}</small>
      </Link>)}
    </nav>
    <div className="rail-status">
      <span aria-hidden="true" />
      <div><strong>Simulation mode</strong><small>No real orders</small></div>
    </div>
  </aside>
}

function CommandBar() {
  const { pathname, search: params } = useLocation()
  const area = activeArea(pathname)
  const light = useProgress(s => s.data.light)
  const still = useProgress(s => !!s.data.still)
  const [search, setSearch] = useState(false)
  useEffect(() => {
    function key(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (!document.querySelector('dialog[open]')) setSearch(true)
      }
    }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [])
  return <header className="command-bar">
    <div className="wrap command-inner">
      <div className="command-location"><span aria-hidden="true">/</span><span>{area?.[1] ?? 'About'}</span></div>
      <div className="command-tools">
        <button aria-label="Search course" aria-keyshortcuts="Meta+K Control+K" className="search-open"
          onClick={() => setSearch(true)}><Icon name="search" size={17} /><span>Search</span><kbd aria-hidden="true" /></button>
        <Reader key={pathname + params} />
        <Buff />
        <button className="command-icon" aria-label="Reduce animation" aria-pressed={still}
          title={still ? 'Enable animation' : 'Reduce animation'} onClick={() => save({ still: !still })}>
          <Icon name={still ? 'play' : 'pause'} size={18} />
        </button>
        <button className="command-icon" aria-label={`Switch to ${light ? 'dark' : 'light'} mode`}
          onClick={() => save({ light: !light })}><Icon name={light ? 'moon' : 'sun'} size={19} /></button>
      </div>
    </div>
    {search && <Suspense fallback={<span className="sr-only" role="status">Opening search…</span>}>
      <Search close={() => setSearch(false)} />
    </Suspense>}
  </header>
}

function Body() {
  const location = useLocation()
  const content = useRef<HTMLElement>(null)
  const previous = useRef(location.pathname)
  useLayoutEffect(() => {
    if (location.pathname !== previous.current) {
      window.scrollTo(0, 0)
      content.current?.focus({ preventScroll: true })
      previous.current = location.pathname
      if (!isStill()) content.current?.animate?.([{ opacity: .35 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' })
    }
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1))
      target?.focus({ preventScroll: true })
      target?.scrollIntoView()
    }
    document.title = `${content.current?.querySelector('h1')?.textContent || 'Learning roadmap'} · Quant Metro`
  }, [location])
  return <main id="main" ref={content} tabIndex={-1} className="wrap">
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/phase/:id" element={<Phase />} />
      <Route path="/phase/:id/mission" element={<Mission />} />
      <Route path="/learn/:id" element={<Lesson />} />
      <Route path="/videos/:id?" element={<Videos />} />
      <Route path="/labs/simulator" element={<Simulator />} />
      <Route path="/labs/:id?" element={<Labs />} />
      <Route path="/strategies/:id?" element={<Strategies />} />
      <Route path="/reference/:section?" element={<Reference />} />
      <Route path="/progress" element={<Progress />} />
      <Route path="/cards" element={<Cards />} />
      <Route path="/about" element={<About />} />
      <Route path="*" element={<div><h1>Stop not found</h1><Link to="/">Back to the roadmap</Link></div>} />
    </Routes>
  </main>
}

export default function App() {
  const light = useProgress(s => s.data.light)
  const green = useProgress(s => s.data.green)
  const still = useProgress(s => !!s.data.still)
  const warning = useProgress(s => s.warning)
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = light ? 'light' : 'dark'
    document.documentElement.dataset.charts = green ? 'traditional' : 'accessible'
    document.documentElement.dataset.motion = still ? 'still' : 'full'
  }, [light, green, still])
  return <MotionConfig reducedMotion={still ? 'always' : 'user'}>
    <button className="skip" onClick={() => document.getElementById('main')?.focus()}>Skip navigation</button>
    <div className="workspace">
      <Navigation />
      <div className="workspace-content">
        <CommandBar />
        {warning && <div className="wrap" role="alert">{warning}</div>}
        <Suspense fallback={<p role="status" className="wrap workspace-loading">Loading lesson materials…</p>}><Body /></Suspense>
        <footer className="wrap site-footer">
          <span>Quant Metro · Education only. No real trades.</span>
          <label><input type="checkbox" checked={still} onChange={e => save({ still: e.target.checked })} /> Less animation</label>
          <label><input type="checkbox" checked={green} onChange={e => save({ green: e.target.checked })} /> Green/red charts</label>
          <Link to="/reference/sources">Sources &amp; licences</Link>
          <Link to="/about">About</Link>
        </footer>
      </div>
    </div>
  </MotionConfig>
}
