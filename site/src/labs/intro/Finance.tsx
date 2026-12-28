import { useState } from 'react'
import { blackScholes, shares } from './math'
import { Bars, Plot } from './ui'
import { fmt, useFields } from './fields'

export function Margin() {
  const [{ leverage, move, maintenance, limit }, field] = useFields({ leverage: 5, move: -5, maintenance: 3, limit: 20 })
  const equity = 100 + leverage * move
  const required = leverage * (100 + move) * maintenance / 100
  return <>
    <p>You start with ₹100 of your own money, called equity, and borrow the rest. Then everything you own moves by the same percentage. This lab leaves out interest, and nobody sells your shares for you.</p>
    <div className="il-fields">
      {field('leverage','Leverage ×',1,30)}
      {field('move','Shared price move %',-30,15,.5)}
      {field('maintenance','Maintenance % of market value',1,20)}
      {field('limit','Group loss limit %',1,100)}
    </div>
    <Bars rows={[['Starting equity ₹',100],['Unlevered equity ₹',100+move],['Levered equity ₹',equity],['Required equity ₹',required]]}/>
    <p role="status"><b>{equity <= 0 ? 'Equity wiped out' : equity < required ? 'Maintenance breach' : 'Maintenance met'}</b>.
      {' '}You hold shares worth ₹{fmt(leverage*100)}, so your own money changes by {fmt(move*leverage)}%.
      {' '}{-move*leverage > limit ? 'That is more than your group limit.' : 'That is within your group limit.'}</p>
    <small>{leverage*maintenance > 100 ? 'You are already below the broker’s minimum when you start.' : `You reach the broker’s minimum after a fall of ${fmt((100/leverage-maintenance)/(1-maintenance/100))}%.`}
      {' '}You lose everything after a fall of {fmt(100/leverage)}%. If equity goes below zero, you owe money.</small>
  </>
}

export function Sizing() {
  const [v,set] = useState({ account:'100000', risk:'1', entry:'500', stop:'480', cash:'30000' })
  function input(key: keyof typeof v, name: string) {
    return <label>{name}<input type="number" min={0} step="any" value={v[key]}
      onChange={e => set({ ...v, [key]: e.target.value })}/></label>
  }
  const account = +v.account, risk = +v.risk, entry = +v.entry, stop = +v.stop, cash = +v.cash
  const valid = Object.values(v).every(s => s !== '' && +s >= 0 && +s <= 1e12)
    && account > 0 && risk > 0 && risk <= 100 && entry > stop && entry-stop >= .00999999
  const units = shares(account,risk/100,entry,stop)
  const bill = units*entry
  const cap = Math.min(cash,account)
  return <>
    <p>Work out how many shares you can buy if you only want to lose a small part of your account. Then check that you have enough cash for them.</p>
    <div className="il-fields">
      {input('account','Account ₹')}{input('risk','Risk %')}{input('entry','Entry ₹')}
      {input('stop','Stop ₹')}{input('cash','Cash cap ₹')}
    </div>
    {!valid ? <p role="alert">Check your numbers. The account must be above zero, the risk between 0 and 100%, and the stop below the entry price. The cash cap cannot be negative.</p> : <>
      <p role="status">You can lose ₹{fmt(account*risk/100)} in all and ₹{fmt(entry-stop)} on each share. That allows <b>{fmt(units)} shares</b>, rounded down.
        {' '}{!units ? 'Skip this trade. One share is already over your limit.' : bill > cap ? `Reject it. Your cash cap allows only ${fmt(Math.floor(cap/entry))}.` : 'Passes both caps.'}</p>
      <Bars rows={[['Cost of the shares ₹',bill],['Available cash ₹',cap],['Planned stop loss ₹',units*(entry-stop)]]}/>
      <small>{risk > 2 && 'This is above the 1–2% guideline. '}A price jump, fees and slippage can make the real loss bigger.</small>
    </>}
  </>
}

export function Company() {
  const [v, field] = useFields({ sales: 500, costs: 400, unpaid: 20, capex: 15, debt: 150, equity: 300, count: 10, growth: 4, discount: 10 })
  const earnings = v.sales-v.costs
  const operating = earnings-v.unpaid
  const cash = operating-v.capex
  const flows = Array.from({ length: 5 }, (_,i) => cash*(1+v.growth/100)**i)
  const present = flows.map((f,i) => f/(1+v.discount/100)**(i+1))
  const value = present.reduce((a,b) => a+b,0)
  return <>
    <p>This company is made up. Amounts are in ₹ lakh, except per share. All costs already include tax and interest. Uncollected sales are sales that customers have not paid for yet.</p>
    <div className="il-fields">
      {field('sales','Annual sales',200,900,5)}
      {field('costs','All costs',100,800,5)}
      {field('unpaid','Uncollected sales',0,200,5)}
      {field('capex','Capital spending',0,150,5)}
      {field('debt','Debt',0,800,10)}
      {field('equity','Equity (average and end)',10,800,10)}
      {field('count','Shares (lakh)',1,100)}
    </div>
    <Bars rows={[['Earnings',earnings],['Operating cash',operating],['Free cash flow',cash]]}/>
    <p>Assets {fmt(v.debt+v.equity)} = debt + equity · debt/equity {fmt(v.debt/v.equity)}× · ROE {fmt(100*earnings/v.equity)}% · EPS ₹{fmt(earnings/v.count)} · P/E at ₹50: {earnings > 0 ? `${fmt(50*v.count/earnings)}×` : 'not meaningful'}.</p>
    <div className="il-fields">
      {field('growth','Growth after year 1 %',-20,25)}
      {field('discount','Discount rate %',0,30,.5)}
    </div>
    <Bars rows={present.map((pv,i) => [`Y${i+1} · ${fmt(flows[i])} → PV`,pv])}/>
    <p role="status">Five-year DCF: <b>₹{fmt(value)} lakh · ₹{fmt(value/v.count)} per share</b>. Year 1 uses today’s free cash flow. The years after year 5 are left out. A total below zero means the company needs more money.</p>
  </>
}

const legs = ['Buy call','Buy put','Sell call','Sell put'] as const
type Leg = typeof legs[number]
function price(leg: Leg, spot: number, strike: number, vol: number, days: number) {
  const { call, put } = blackScholes(spot,strike,.05,vol/100,days/365)
  return (leg.startsWith('Sell') ? -1 : 1)*(leg.endsWith('call') ? call : put)
}

export function Options() {
  const [a,first] = useState<Leg>('Buy call')
  const [b,second] = useState<Leg | 'Off'>('Off')
  const [{ spot, strike, other, days, vol },field] = useFields({ spot:100, strike:100, other:110, days:180, vol:20 })
  const value = (s: number, d = days, v = vol) => price(a,s,strike,v,d) + (b === 'Off' ? 0 : price(b,s,other,v,d))
  const premium = value(100,365,20)
  const spots = Array.from({ length: 121 }, (_,i) => i+40)
  const mark = value(spot)
  const up = value(spot+.1), down = value(spot-.1)
  return <>
    <p>Pick one or two options and see what they pay. You trade one unit of each. You always enter with the share at 100, one year left and 20% volatility. Then you move the price, the days and the volatility. Fees and dividends are left out.</p>
    <div className="il-fields">
      <label>Leg 1<select value={a} onChange={e => first(e.target.value as Leg)}>{legs.map(l => <option key={l}>{l}</option>)}</select></label>
      {field('strike','Strike 1',60,140)}
      <label>Leg 2<select value={b} onChange={e => second(e.target.value as typeof b)}><option>Off</option>{legs.map(l => <option key={l}>{l}</option>)}</select></label>
      {b !== 'Off' && field('other','Strike 2',60,140)}
    </div>
    <p>Entry {premium < 0 ? 'credit' : 'debit'} <b>{fmt(Math.abs(premium),4)}</b> · current net value {fmt(mark,4)}</p>
    <Plot title="Profit after entry premium" axis={`Spot 40 → 160 · reading at ${spot}`} at={spot-40}
      series={[['Expiry',spots.map(s => value(s,0)-premium)],['Today',spots.map(s => value(s)-premium)]]}/>
    <div className="il-fields">
      {field('spot','Scenario spot',40,160)}
      {field('days','Days remaining',0,365)}
      {field('vol','Volatility %',1,100)}
    </div>
    <p role="status">{days ? `Delta ${fmt((up-down)/.2,3)} · gamma ${fmt((up+down-2*mark)/.01,4)} · theta (one day) ${fmt(value(spot,days-1)-mark,3)} · vega (+1 vol point) ${fmt(value(spot,days,vol+1)-mark,3)}` : 'The option has ended. Only the amount it pays is left.'}</p>
    <small>Delta is how much the value moves when the share moves by 1. Gamma is how fast delta changes. Theta is the change after one day. Vega is the change when volatility goes up by one point.</small>
  </>
}
