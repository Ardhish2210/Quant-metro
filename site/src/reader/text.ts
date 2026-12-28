export type Passage = { heading: string; text: string }

const skip = `
  script, style, template, noscript, dialog, nav, [role=navigation], canvas, video, audio,
  [hidden], [inert], [aria-hidden=true], .sr-only, .visually-hidden, .offscreen,
  [data-reader-skip], .reader, .reader-controls, .workspace-rail, .command-bar, .site-footer,
  input, textarea, select, [contenteditable], [role=textbox], .python-cell, .st-note,
  .teach-note small, .sim-ledger li, .qd-card details, .qd-card > small:has(+ button),
  .il-pair ~ ol, .buff-chat, .scene .stage, .teach-bar > a, .teach-end, .board-actions,
  .lab-return, .action, .all-lessons, .map-tools, .katex-html, .stop-id
`
const choices = '.scene-steps button, .teach-options button, .st-choice, .il-key button, [role=radio]'
const blocks = `
  article, section, main, aside, header, footer, div, p, li, dt, dd, label, legend, fieldset,
  blockquote, figure, figcaption, caption, tr, th, td, pre, details, summary, button, .eyebrow,
  .lab-tile strong, .st-stop strong, .teach-stops strong
`

function clean(text: string) {
  return text.replace(/\s+/g, ' ').replace(/ +([.,!?;:])/g, '$1').trim()
}

function money(_: string, sign: string, amount: string, fraction = '') {
  const digits = amount.replaceAll(',', '')
  const negative = sign ? 'minus ' : ''
  if (fraction.length > 2) return `${negative}${digits}.${fraction} rupees`
  const paise = Number(fraction.padEnd(2, '0'))
  const parts = []
  if (Number(digits) || !paise) parts.push(`${digits} ${Number(digits) === 1 ? 'rupee' : 'rupees'}`)
  if (paise) parts.push(`${paise} ${paise === 1 ? 'paisa' : 'paise'}`)
  return negative + parts.join(' and ')
}

const operators: Record<string, string> = {
  '=': 'equals', '+': 'plus', '−': 'minus', '±': 'plus or minus', '×': 'times',
  '÷': 'divided by', '*': 'times', '≈': 'approximately equals', '≠': 'does not equal',
  '≥': 'greater than or equal to', '≤': 'less than or equal to', '>': 'greater than',
  '<': 'less than', '→': 'to', '²': 'squared', '√': 'square root of', '∑': 'sum of',
  'σ': 'sigma', 'μ': 'mu', 'π': 'pi', '^': 'to the power of', '%': 'percent',
}

function spoken(text: string) {
  return clean(text
    .replace(/₹\s*([−-]?)\s*(\d+(?:,\d+)*)(?:\.(\d+))?/g, money)
    .replaceAll('₹', ' rupees ')
    .replace(/\b\d+(?:,\d{2,3})*,\d{3}\b/g, n => n.replaceAll(',', ''))
    .replace(/\bP&L\b/g, 'profit and loss')
    .replace(/\b(Lesson|Experiment) 0?(\d+)\s*\/\s*0?(\d+)/gi, '$1 $2 of $3')
    .replace(/\bP\/E\b/g, 'price to earnings')
    .replace(/\bbps\b/gi, 'basis points')
    .replace(/\b(?:ETF|RSI|SMA|EMA|IPO|EPS|CAGR|MACD|VWAP|TWAP)\b/g, term => term.split('').join(' '))
    .replace(/<=/g, '≤').replace(/>=/g, '≥')
    .replace(/(?<=\d)–(?=\d)/g, ' to ')
    .replace(/ - |(?<![a-z])-(?=\d)|(?<=\b[a-z])-(?=[a-z]\b)/gi, ' minus ')
    .replace(/→$/g, '')
    .replace(/(?<=\w|\))\s*\/\s*(?=[\w(])/g, ' divided by ')
    .replace(/[=+−±×÷*≈≠≥≤><→²√∑σμπ^%]/g, key => ` ${operators[key]} `)
    .replace(/[·—]/g, ', ').replaceAll('↗', ''))
}

// KaTeX renders the same expression as MathML, a TeX annotation and visual spans.
function math(node: Element): string {
  if (node.matches('annotation, [data-reader-skip], [aria-hidden=true]')) return ''
  if (!node.children.length) return node.textContent ?? ''
  const parts = Array.from(node.children, math)
  const [base, index, power] = parts
  switch (node.localName) {
    case 'mfrac': return `${base} divided by ${index}`
    case 'msqrt': return `square root of ${parts.join(' ')}`
    case 'msub': return `${base} sub ${index}`
    case 'msup': return `${base} ${index === '2' ? 'squared' : `to the power of ${index}`}`
    case 'msubsup': return `${base} from ${index} to ${power}`
    default: return parts.join(' ')
  }
}

function formula(node: Element) {
  if (node.querySelector('[data-reader-skip]')) return ''
  const tree = node.matches('math') ? node : node.querySelector('math')
  const expression = tree && clean(math(tree))
  if (expression) return expression
  const tex = node.querySelector('annotation')?.textContent ?? node.getAttribute('aria-label') ?? ''
  return tex.replace(/\\frac\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g, '$1 divided by $2')
    .replace(/\\(?:times|cdot)\b/g, ' × ').replace(/\\div\b/g, ' ÷ ')
    .replace(/\\sqrt\b/g, ' √ ').replace(/\\(?:text|left|right)\b/g, '')
    .replace(/[\\{}]/g, ' ').replaceAll('_', ' sub ')
}

function chunks(text: string) {
  const result: string[] = []
  while (text.length > 220) {
    let at = 220
    let best = Infinity
    for (const match of text.slice(0, 221).matchAll(/ /g)) {
      const i = match.index
      const penalty = /[.!?]/.test(text[i - 1]) ? 0 : /[,;:]/.test(text[i - 1]) ? 35 : 65
      const score = Math.abs(i - 150) + penalty
      if (score < best) {
        best = score
        at = i
      }
    }
    result.push(text.slice(0, at))
    text = text.slice(at).trimStart()
  }
  if (text) result.push(text)
  return result
}

export function pagePassages(root: HTMLElement): Passage[] {
  const passages: Passage[] = []
  let heading = ''
  let inline = ''
  let section: string[] = []

  function flush() {
    const line = spoken(inline)
    inline = ''
    if (/[\p{L}\d]/u.test(line)) section.push(/[.!?:;]["’”)]?$/.test(line) ? line : `${line}.`)
  }

  function finish() {
    flush()
    for (const text of chunks(section.join(' '))) passages.push({ heading, text })
    section = []
  }

  function visit(node: Element) {
    if (node.matches(skip)) return
    if (node.matches('button, [role=button]') && !node.matches(choices)) return
    const style = root.ownerDocument.defaultView?.getComputedStyle(node)
    // Unlike geometry checks, this keeps below-fold lessons and closed details readable.
    if (style && (style.display === 'none' || style.visibility === 'hidden' ||
      (['absolute', 'fixed'].includes(style.position) &&
        [style.left, style.right, style.top].some(offset => parseFloat(offset) < -1000)))) return
    if (node.matches('.katex, math')) {
      inline += ` ${formula(node)} `
      return
    }
    if (node.matches('svg, img')) {
      const caption = node.getAttribute('alt') || node.getAttribute('aria-label')
      if (caption) {
        flush()
        inline = caption
        flush()
      }
      return
    }
    if (node.matches('br')) {
      inline += ' '
      return
    }
    const title = node.matches('h1,h2,h3,h4,h5,h6,[role=heading],summary')
    const block = title || node.matches(blocks)
    const previous = heading
    if (title) finish()
    else if (block) flush()
    for (const child of node.childNodes) {
      if (child.nodeType === Node.TEXT_NODE) inline += child.nodeValue
      else if (child.nodeType === Node.ELEMENT_NODE) {
        if (child.previousSibling?.nodeType === Node.ELEMENT_NODE) inline += ' '
        visit(child as Element)
      }
    }
    if (title && clean(inline)) heading = clean(inline)
    if (block) flush()
    if (node.matches('details') && heading !== previous) {
      finish()
      heading = previous
    }
  }

  visit(root)
  finish()
  return passages
}
