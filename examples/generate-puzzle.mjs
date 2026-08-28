import { writeFile } from 'node:fs/promises'

import { generatePuzzle } from '../dist/index.js'

// 固定 seed 让示例在文档、测试和不同机器上都可复现。
const puzzle = generatePuzzle({ size: 8, seed: 'queensgamers-example' })
await writeFile('generated-puzzle.json', `${JSON.stringify(puzzle, null, 2)}\n`, 'utf8')

console.log('Generated generated-puzzle.json')
