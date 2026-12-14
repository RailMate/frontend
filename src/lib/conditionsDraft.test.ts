import { describe, expect, it } from 'vitest'
import { sanitizeDraft, type DraftLimits } from './conditionsDraft'

const limits: DraftLimits = {
  dateRange: { min: '2026-12-18', max: '2027-04-03' },
  maxPeople: 8,
  departRegions: ['CAPITAL', 'OTHER'],
  ageBands: ['A20', 'NONE'],
  genders: ['MALE', 'NONE'],
}

describe('sanitizeDraft', () => {
  it('keeps values that are still valid', () => {
    const saved = { travelDate: '2026-12-20', undecided: false, people: 3, departRegion: 'CAPITAL', ageBand: 'NONE', gender: 'MALE' }
    expect(sanitizeDraft(saved, limits)).toEqual({
      travelDate: '2026-12-20',
      people: 3,
      departRegion: 'CAPITAL',
      ageBand: 'NONE',
      gender: 'MALE',
    })
  })

  it('drops values the server no longer offers', () => {
    const saved = { travelDate: '2026-12-01', people: 99, departRegion: 'MARS', ageBand: 'A90', gender: 'X' }
    expect(sanitizeDraft(saved, limits)).toEqual({})
  })

  it('keeps the undecided flag and ignores broken input', () => {
    expect(sanitizeDraft({ undecided: true }, limits)).toEqual({ undecided: true })
    expect(sanitizeDraft(null, limits)).toEqual({})
    expect(sanitizeDraft('oops', limits)).toEqual({})
  })

  it('drops the date when there is no bookable range', () => {
    expect(sanitizeDraft({ travelDate: '2026-12-20' }, { ...limits, dateRange: null })).toEqual({})
  })
})
