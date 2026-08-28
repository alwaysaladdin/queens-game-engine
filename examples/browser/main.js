import { generatePuzzle } from '../../dist/index.js'

const output = document.querySelector('#output')
const button = document.querySelector('#generate')

button?.addEventListener('click', () => {
  // 每次点击使用不同 seed；生产环境可改用业务 ID 或分享码。
  const puzzle = generatePuzzle({ size: 7, seed: `browser-${Date.now()}` })
  if (output) output.textContent = JSON.stringify(puzzle, null, 2)
})
