import { readFile } from 'node:fs/promises'

import { validatePuzzle } from '../dist/index.js'

const puzzle = JSON.parse(await readFile('fixtures/samples/7x7.json', 'utf8'))
const result = validatePuzzle(puzzle)

console.log(result.ok ? 'Puzzle is valid.' : `Puzzle is invalid: ${result.reason}`)
