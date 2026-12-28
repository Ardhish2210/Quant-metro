import p0 from './lessons/phase0.ts'
import p1 from './lessons/phase1.ts'
import p2 from './lessons/phase2.ts'
import p3 from './lessons/phase3.ts'
import p4 from './lessons/phase4.ts'
import p5 from './lessons/phase5.ts'
import p6 from './lessons/phase6.ts'
import p7 from './lessons/phase7.ts'
import p8 from './lessons/phase8.ts'

// The full text of every phase. Pages that only need titles should import course.ts, which is far smaller.
export const phases = [p0, p1, p2, p3, p4, p5, p6, p7, p8]
export const lessons = phases.flatMap(p => p.lessons)
