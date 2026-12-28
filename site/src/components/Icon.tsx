const strokes = {
  roadmap: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16m6-14v16',
  layers: 'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5',
  lab: 'M9 3h6m-5 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3 M7 15h10',
  book: 'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',
  bars: 'M3 3v18h18 M8 16v-5m5 5V5m5 11V8',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  moon: 'M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6',
  close: 'M5 5l14 14M19 5 5 19',
  next: 'M4 12h16m-7-7 7 7-7 7',
  down: 'M6 9l6 6 6-6',
  play: 'M6 4l13 8-13 8z',
  video: 'M3 5h18v14H3z M10 9l5 3-5 3z',
  listen: 'M3 13a9 9 0 0 1 18 0 M3 13h4v8H5a2 2 0 0 1-2-2z M21 13h-4v8h2a2 2 0 0 0 2-2z',
  stop: 'M5 5h14v14H5z',
  pause: 'M8 5v14M16 5v14',
  replay: 'M4 5v5h5 M4.5 10a8 8 0 1 1-.5 4',
  cross: 'M6 6l12 12M18 6 6 18',
  spark: 'M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z',
  list: 'M8 5h13M8 12h13M8 19h13 M3 5h.5M3 12h.5M3 19h.5',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v5l3 2',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0z M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  expand: 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
  check: 'M4 12l5 5L20 6',
  train: 'M5 16V6q0-4 7-4t7 4v10q0 2-2 2H7q-2 0-2-2ZM5 6h14M5 12h14M9 15h.01M15 15h.01M8 18l-3 4M16 18l3 4M12 6v6',
}

export default function Icon({ name, size = 20 }: { name: keyof typeof strokes; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none"
    stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d={strokes[name]} fill={name === 'play' ? 'currentColor' : 'none'} />
  </svg>
}
