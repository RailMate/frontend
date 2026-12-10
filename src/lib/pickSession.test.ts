import { describe, expect, it } from 'vitest'
import { pickDefaultSession } from './pickSession'

const sessions = [
  { id: 302, departDate: '2026-12-26', bookable: false },
  { id: 301, departDate: '2026-12-19', bookable: true },
  { id: 300, departDate: '2026-12-12', bookable: true },
  { id: 303, departDate: '2027-01-09', bookable: true },
]

describe('pickDefaultSession', () => {
  it('returns null when nothing is bookable', () => {
    expect(pickDefaultSession([{ id: 1, departDate: '2026-12-12', bookable: false }])).toBeNull()
  })

  it('picks the earliest bookable session without preferences', () => {
    expect(pickDefaultSession(sessions)?.id).toBe(300)
  })

  it('prefers the given session when it is bookable', () => {
    expect(pickDefaultSession(sessions, { sessionId: 303 })?.id).toBe(303)
    expect(pickDefaultSession(sessions, { sessionId: 302 })?.id).toBe(300) // closed -> fall back
  })

  it('picks the session closest to the wanted date', () => {
    expect(pickDefaultSession(sessions, { date: '2026-12-24' })?.id).toBe(301) // 26th is closed
    expect(pickDefaultSession(sessions, { date: '2027-01-05' })?.id).toBe(303)
  })

  it('breaks ties toward the earlier departure', () => {
    const tie = [
      { id: 1, departDate: '2026-12-14', bookable: true },
      { id: 2, departDate: '2026-12-10', bookable: true },
    ]
    expect(pickDefaultSession(tie, { date: '2026-12-12' })?.id).toBe(2)
  })
})
