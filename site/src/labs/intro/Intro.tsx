import { Company, Margin, Options, Sizing } from './Finance'
import { Candle, Indicators, Random } from './Markets'
import { Paths } from './Paths'
import './intro.css'

const labs = {
  margin: Margin, candle: Candle, indicators: Indicators, random: Random,
  company: Company, options: Options, sizing: Sizing, paths: Paths,
}

export default function Intro({ id }: { id: keyof typeof labs }) {
  const Lab = labs[id]
  return <div className="intro-lab">
    <small className="eyebrow">{id === 'random' ? 'Historical vs simulated' : 'Simulated data'}</small>
    <Lab/>
  </div>
}
