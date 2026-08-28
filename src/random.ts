/** 基于字符串 seed 创建跨运行稳定的伪随机数生成器。 */
export function createSeededRandom(seed: string): () => number {
  let state = 2166136261
  for (const char of seed) {
    state ^= char.charCodeAt(0)
    state = Math.imul(state, 16777619)
  }

  return () => {
    state += 0x6d2b79f5
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

/** 使用 Fisher-Yates 创建新数组，不修改调用方传入的集合。 */
export function shuffleWithSeed<T>(items: ReadonlyArray<T>, seed: string): T[] {
  const random = createSeededRandom(seed)
  const output = [...items]

  for (let index = output.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1))
    const current = output[index]
    const replacement = output[swapIndex]
    if (current === undefined || replacement === undefined) continue
    output[index] = replacement
    output[swapIndex] = current
  }

  return output
}
