import { readFile } from 'node:fs/promises'

import { solveQueensPuzzle } from '../dist/index.js'

const puzzle = JSON.parse(await readFile('fixtures/samples/7x7.json', 'utf8'))
const result = solveQueensPuzzle(puzzle.regions, { maxSolutions: 2 })

console.log(JSON.stringify(result, null, 2))
