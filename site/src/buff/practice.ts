import type { Order } from '../labs/simulator/engine'

export interface PracticeSnapshot {
  tick: number
  cash: number
  equity: number
  net: number
  realized: number
  fees: number
  drawdown: number
  holdings: { symbol: string; shares: number; free: number; mark: number }[]
  fill?: { symbol: string; id: number; qty: number; tick: number; price: number; side: string; fee: number }
  last?: {
    order: Omit<Order, 'note'>
    totals?: { average: number; fees: number; slip: number }
    mark: number
    touch?: number
  }
}

// The terminal owns the account. Buff can only pause and read a snapshot while it is mounted.
type Reader = () => PracticeSnapshot
let read: Reader | undefined

export function attachPractice(reader: Reader) {
  read = reader
  return () => { if (read === reader) read = undefined }
}

export const readPractice = () => read?.()
