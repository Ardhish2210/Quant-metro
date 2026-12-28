import { Link, useParams } from 'react-router'
import { phaseNumber, phasePath, phases } from '../../content/course'
import Recap from '../components/video/Recap'

export default function Videos() {
  const { id } = useParams()
  if (id === undefined) return <div className="recap-library stack">
    <header>
      <span className="eyebrow">Study room · {phases.length} animated recaps</span>
      <h1>Video library</h1>
      <p className="muted">Review a whole phase in a few minutes. Play a video here, or open its chapters to revisit any lesson. Turn on CC for English captions.</p>
    </header>
    <div className="recap-gallery">
      {phases.map((course, i) => <Recap key={course.title} phase={i} mode="card" />)}
    </div>
  </div>
  const phase = phaseNumber(id)
  if (!phases[phase]) return <div><h1>Video not found</h1><Link to="/videos">Video library</Link></div>
  return <article className="recap-page stack">
    <nav aria-label="Video navigation">
      <Link to="/videos">← Video library</Link>
      <Link to={phasePath(phase)}>Phase {phase} lessons →</Link>
    </nav>
    <h1>{phases[phase].title}</h1>
    <Recap key={phase} phase={phase} mode="player" />
    <nav aria-label="Other recaps">
      {phase > 0 && <Link to={`/videos/${phase - 1}`}>← {phases[phase - 1].title}</Link>}
      {phase + 1 < phases.length && <Link to={`/videos/${phase + 1}`}>{phases[phase + 1].title} →</Link>}
    </nav>
  </article>
}
