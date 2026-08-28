import { describe, expect, it } from 'vitest'

import { generatePuzzle, solveQueensPuzzle, validatePuzzle, validateRegions, validateSolution } from './index.js'

const UNIQUE_REGIONS = [
  [1, 1, 1, 1, 1, 1, 0],
  [1, 1, 1, 1, 1, 1, 1],
  [2, 2, 2, 2, 2, 2, 1],
  [2, 2, 3, 3, 2, 2, 4],
  [2, 2, 5, 4, 4, 2, 4],
  [2, 5, 5, 4, 4, 4, 4],
  [5, 5, 5, 6, 4, 4, 4]
] as const

const UNIQUE_SOLUTION = [
  { row: 0, col: 6, regionId: 0 },
  { row: 1, col: 0, regionId: 1 },
  { row: 2, col: 5, regionId: 2 },
  { row: 3, col: 2, regionId: 3 },
  { row: 4, col: 4, regionId: 4 },
  { row: 5, col: 1, regionId: 5 },
  { row: 6, col: 3, regionId: 6 }
] as const

describe('public engine API', () => {
  it('accepts a well-formed connected region matrix', () => {
    expect(validateRegions(UNIQUE_REGIONS, 7)).toEqual({ ok: true })
  })

  it('rejects an otherwise valid placement when two queens touch diagonally', () => {
    const touchingSolution = [
      { row: 0, col: 6, regionId: 0 },
      { row: 1, col: 5, regionId: 1 },
      { row: 2, col: 0, regionId: 2 },
      { row: 3, col: 2, regionId: 3 },
      { row: 4, col: 4, regionId: 4 },
      { row: 5, col: 1, regionId: 5 },
      { row: 6, col: 3, regionId: 6 }
    ] as const

    expect(validateSolution(UNIQUE_REGIONS, touchingSolution)).toEqual({
      ok: false,
      reason: 'DIAGONAL_TOUCHING'
    })
  })

  it('finds the known unique solution and stops after the uniqueness check', () => {
    const result = solveQueensPuzzle(UNIQUE_REGIONS, { maxSolutions: 2 })

    expect(result.isUnique).toBe(true)
    expect(result.solutionCount).toBe(1)
    expect(result.solutions[0]).toEqual(UNIQUE_SOLUTION)
  })

  it('does not claim uniqueness when the caller stops after one solution', () => {
    const result = solveQueensPuzzle(UNIQUE_REGIONS, { maxSolutions: 1 })

    expect(result.solutionCount).toBe(1)
    expect(result.isUnique).toBe(false)
  })

  it('validates a complete portable puzzle through one public call', () => {
    expect(
      validatePuzzle({
        schemaVersion: 1,
        size: 7,
        regions: UNIQUE_REGIONS,
        solution: UNIQUE_SOLUTION
      })
    ).toEqual({ ok: true })
  })

  it('generates the same valid and unique puzzle for the same seed', () => {
    const first = generatePuzzle({ size: 7, seed: 'public-api-example' })
    const second = generatePuzzle({ size: 7, seed: 'public-api-example' })

    expect(first).toEqual(second)
    expect(validatePuzzle(first)).toEqual({ ok: true })
    expect(solveQueensPuzzle(first.regions, { maxSolutions: 2 }).isUnique).toBe(true)
  })

  it.each([8, 9, 10, 11, 12] as const)('generates a valid unique size-%s puzzle', (size) => {
    const puzzle = generatePuzzle({ size, seed: `supported-size-${size}` })

    expect(validatePuzzle(puzzle)).toEqual({ ok: true })
    expect(solveQueensPuzzle(puzzle.regions, { maxSolutions: 2 }).isUnique).toBe(true)
  })
})
