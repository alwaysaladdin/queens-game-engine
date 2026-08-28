import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

import { runCli } from './cli.js'

const SAMPLE_PATH = fileURLToPath(new URL('../fixtures/samples/7x7.json', import.meta.url))

describe('queens-puzzle CLI', () => {
  it('validates a portable puzzle file', async () => {
    const stdout: string[] = []
    const stderr: string[] = []

    const exitCode = await runCli(['validate', SAMPLE_PATH], {
      stdout: (message) => stdout.push(message),
      stderr: (message) => stderr.push(message)
    })

    expect(exitCode).toBe(0)
    expect(stdout).toEqual(['Puzzle is valid.\n'])
    expect(stderr).toEqual([])
  })

  it('solves a puzzle file and reports uniqueness as JSON', async () => {
    const stdout: string[] = []

    const exitCode = await runCli(['solve', SAMPLE_PATH], {
      stdout: (message) => stdout.push(message)
    })

    expect(exitCode).toBe(0)
    const result = JSON.parse(stdout.join('')) as {
      solutionCount: number
      isUnique: boolean
      solutions: Array<Array<{ row: number; col: number; regionId: number }>>
    }
    expect(result.solutionCount).toBe(1)
    expect(result.isUnique).toBe(true)
    expect(result.solutions[0]).toHaveLength(7)
    expect(result.solutions[0]?.[0]).toEqual({ row: 0, col: 6, regionId: 0 })
  })

  it('generates a portable puzzle from size and seed flags', async () => {
    const stdout: string[] = []

    const exitCode = await runCli(['generate', '--size', '7', '--seed', 'cli-example'], {
      stdout: (message) => stdout.push(message)
    })

    expect(exitCode).toBe(0)
    const puzzle = JSON.parse(stdout.join('')) as {
      schemaVersion: number
      size: number
      seed: string
      regions: unknown[]
      solution: unknown[]
    }
    expect(puzzle.schemaVersion).toBe(1)
    expect(puzzle.size).toBe(7)
    expect(puzzle.seed).toBe('cli-example')
    expect(puzzle.regions).toHaveLength(7)
    expect(puzzle.solution).toHaveLength(7)
  })
})
