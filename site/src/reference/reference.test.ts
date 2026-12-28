import { expect, test } from 'vitest'
import katex from 'katex'
import { books, formulas, glossary, quotes, resources } from '../../content/reference'
import { ratePeriod, rates } from '../../content/rates'
import cftc from '../../content/sources/cftc.json'
import quantEcon from '../../content/sources/quantecon.json'
import csv from '../../content/sources/ecb.csv?raw'

test('each quotation matches the credited source snapshot verbatim', () => {
  for (const quote of quotes) {
    const url = new URL(quote.url)
    if (url.hostname === 'www.cftc.gov') {
      expect(quote.text).toBe(cftc[url.hash.slice(1) as keyof typeof cftc])
      expect(quote.licence).toBe('Public domain')
    } else {
      expect(url.href).toBe('https://intro.quantecon.org/prob_dist.html')
      expect(quantEcon).toContain(quote.text)
      expect(quote.licenceUrl).toBe('https://creativecommons.org/licenses/by-sa/4.0/')
    }
    expect(quote.date).toMatch(/^\d{4}-\d\d-\d\d$/)
  }
})

test('the series preserves all 511 ECB publication dates in chronological order', () => {
  const rows = csv.trim().split(/\r?\n/).slice(1).map(line => line.split(','))
  const dates = rows.map(([date]) => date)
  expect(dates).toHaveLength(511)
  expect(dates).toEqual([...new Set(dates)].sort())
  expect(ratePeriod).toBe(`${dates[0]} to ${dates.at(-1)}`)
  expect(rates).toEqual(rows.map(([, rate]) => Number(rate)))
})

test('formula sheet renders with KaTeX and reference keys are unique', () => {
  for (const [, expression] of formulas) katex.renderToString(expression, { throwOnError: true })
  expect(books).toHaveLength(22)
  for (const rows of [glossary, formulas, books, resources]) {
    expect(new Set(rows.map(([key]) => key.toLowerCase())).size).toBe(rows.length)
  }
})
