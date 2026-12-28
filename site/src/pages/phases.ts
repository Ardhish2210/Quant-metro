import type { Phase } from '../../content/model'

const files = import.meta.glob<Phase>('../../content/lessons/phase*.ts', { import: 'default' })
const loaded = new Map<number, Promise<Phase>>()

// Each phase is downloaded the first time it is opened.
export function loadPhase(index: number) {
  let phase = loaded.get(index)
  if (!phase) {
    phase = files[`../../content/lessons/phase${index}.ts`]()
    phase.catch(() => loaded.delete(index))
    loaded.set(index, phase)
  }
  return phase
}
