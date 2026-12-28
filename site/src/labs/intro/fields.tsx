import { useState } from 'react'

export function fmt(n: number, digits = 2) {
  return n.toLocaleString('en-IN', { maximumFractionDigits: digits }).replace(/^-/, '−')
}

export function useFields<T extends Record<string, number>>(initial: T) {
  const [values, set] = useState(initial)
  function field(key: keyof T, label: string, min: number, max: number, step = 1) {
    return <label><span>{label} <b>{fmt(values[key])}</b></span>
      <input type="range" aria-label={label} min={min} max={max} step={step} value={values[key]}
        onChange={e => set({ ...values, [key]: e.target.valueAsNumber })} />
    </label>
  }
  return [values, field, set] as const
}
