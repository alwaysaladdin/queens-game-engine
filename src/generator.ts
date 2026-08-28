import { createSeededRandom, shuffleWithSeed } from './random.js'
import { solveQueensPuzzle } from './solver.js'
import { SUPPORTED_BOARD_SIZES, type BoardSize, type Puzzle, type PuzzleRegions, type PuzzleSolution } from './types.js'
import { validateRegions } from './validator.js'

/** 公开生成器的输入；同一 size 和 seed 必须得到相同题目。 */
export type GeneratePuzzleInput = Readonly<{
  size: BoardSize
  seed: string
  maxAttempts?: number
}>

/** 候选 region 在 guard 阻隔下无法覆盖全盘时，仅放弃本次生成尝试。 */
class RegionGrowthError extends Error {}

/** 生成一组列不重复且相邻行不斜角接触的 Queen 落点。 */
function buildSolution(size: BoardSize, seed: string): PuzzleSolution {
  const columns = Array.from({ length: size }, (_, col) => col)
  const orders = Array.from({ length: size }, (_, row) => shuffleWithSeed(columns, `${seed}:row:${row}`))
  const selected: number[] = []
  const used = new Set<number>()

  function place(row: number): boolean {
    if (row === size) return true

    const order = orders[row]
    if (!order) return false

    for (const col of order) {
      if (used.has(col)) continue
      const previousCol = selected[row - 1]
      if (previousCol !== undefined && Math.abs(previousCol - col) === 1) continue

      selected[row] = col
      used.add(col)
      if (place(row + 1)) return true
      used.delete(col)
      selected.pop()
    }

    return false
  }

  if (!place(0)) {
    throw new Error(`Unable to create a non-touching ${size}x${size} solution`)
  }

  return selected.map((col, row) => ({ row, col, regionId: row }))
}

/** 返回格子的正交邻居，region 只沿边增长以保持连通。 */
function neighbors(row: number, col: number, size: number): ReadonlyArray<Readonly<{ row: number; col: number }>> {
  return [
    { row: row - 1, col },
    { row: row + 1, col },
    { row, col: col - 1 },
    { row, col: col + 1 }
  ].filter((cell) => cell.row >= 0 && cell.row < size && cell.col >= 0 && cell.col < size)
}

/** 以每个 Queen 为种子进行均衡多源增长，生成完整且连通的 region。 */
function buildRegions(size: BoardSize, solution: PuzzleSolution, seed: string, guardBoost: number): PuzzleRegions {
  const random = createSeededRandom(seed)
  const regions = Array.from({ length: size }, () => Array.from({ length: size }, () => -1))
  const regionSizes = Array.from({ length: size }, () => 0)
  // 少量 singleton region 作为确定性 guard，提升唯一解概率但避免题面全部退化为单格提示。
  const orderedRegionIds = shuffleWithSeed(
    Array.from({ length: size }, (_, regionId) => regionId),
    `${seed}:guards`
  )
  // 12×12 的搜索空间明显更大，增加一个 guard 以保持公共生成 API 的可用延迟。
  const singletonGuardCount = Math.min(
    size - 1,
    Math.max(1, Math.floor(size / 3) + (size === 12 ? 1 : 0) + guardBoost)
  )
  const softGuardEnd = Math.max(singletonGuardCount, Math.floor(size / 2))
  const guardRegionIds = new Set(orderedRegionIds.slice(0, singletonGuardCount))
  // soft guard 最多增长到两个格子，在大尺寸棋盘上增加约束但仍保留可读的彩色形状。
  const softGuardRegionIds = new Set(orderedRegionIds.slice(singletonGuardCount, softGuardEnd))
  // 主 region 允许增长到平均面积的两倍，避免所有 region 过度均匀而削弱唯一解约束。
  const dominantRegionId = orderedRegionIds.find((regionId) => {
    return !guardRegionIds.has(regionId) && !softGuardRegionIds.has(regionId)
  })

  for (const queen of solution) {
    const row = regions[queen.row]
    if (!row) throw new Error(`Missing generated row ${queen.row}`)
    row[queen.col] = queen.regionId
    regionSizes[queen.regionId] = 1
  }

  let remaining = size * size - size
  while (remaining > 0) {
    /** 优先遵守 soft guard 上限；被包围时允许其继续增长，保证所有格子最终可达。 */
    function collectFrontier(allowSoftOverflow: boolean): Array<{ row: number; col: number; adjacentRegionIds: number[] }> {
      const cells: Array<{ row: number; col: number; adjacentRegionIds: number[] }> = []

      for (let row = 0; row < size; row += 1) {
        const regionRow = regions[row]
        if (!regionRow) throw new Error(`Missing generated row ${row}`)

        for (let col = 0; col < size; col += 1) {
          if (regionRow[col] !== -1) continue

          const adjacentRegionIds = [...new Set(
            neighbors(row, col, size)
              .map((cell) => regions[cell.row]?.[cell.col] ?? -1)
              .filter((regionId) => {
                return (
                  regionId >= 0 &&
                  !guardRegionIds.has(regionId) &&
                  (allowSoftOverflow || !(softGuardRegionIds.has(regionId) && (regionSizes[regionId] ?? 0) >= 2))
                )
              })
          )]
          if (adjacentRegionIds.length > 0) cells.push({ row, col, adjacentRegionIds })
        }
      }

      return cells
    }

    let frontier = collectFrontier(false)
    if (frontier.length === 0) frontier = collectFrontier(true)

    if (frontier.length === 0) {
      throw new RegionGrowthError('Region growth stopped before the board was filled')
    }

    const selectedCell = frontier[Math.floor(random() * frontier.length)]
    if (!selectedCell) throw new Error('Unable to select a region frontier cell')

    const canGrowDominant =
      dominantRegionId !== undefined &&
      selectedCell.adjacentRegionIds.includes(dominantRegionId) &&
      (regionSizes[dominantRegionId] ?? 0) < size * 2 &&
      random() < 0.7
    const smallestSize = Math.min(...selectedCell.adjacentRegionIds.map((regionId) => regionSizes[regionId] ?? 0))
    const smallestRegions = selectedCell.adjacentRegionIds.filter((regionId) => regionSizes[regionId] === smallestSize)
    const selectedRegionId = canGrowDominant
      ? dominantRegionId
      : smallestRegions[Math.floor(random() * smallestRegions.length)]
    if (selectedRegionId === undefined) throw new Error('Unable to select a region for the frontier cell')

    const selectedRow = regions[selectedCell.row]
    if (!selectedRow) throw new Error(`Missing generated row ${selectedCell.row}`)
    selectedRow[selectedCell.col] = selectedRegionId
    regionSizes[selectedRegionId] = (regionSizes[selectedRegionId] ?? 0) + 1
    remaining -= 1
  }

  return regions
}

/** 生成确定性、region 连通且只有一个解的 Queens Puzzle。 */
export function generatePuzzle(input: GeneratePuzzleInput): Puzzle {
  if (!SUPPORTED_BOARD_SIZES.includes(input.size)) {
    throw new RangeError(`Unsupported board size ${input.size}; expected ${SUPPORTED_BOARD_SIZES.join(', ')}`)
  }
  if (typeof input.seed !== 'string' || input.seed.trim().length === 0) {
    throw new TypeError('seed must be a non-empty string')
  }

  const maxAttempts = input.maxAttempts ?? 5_000
  if (!Number.isSafeInteger(maxAttempts) || maxAttempts < 1) {
    throw new RangeError('maxAttempts must be a positive safe integer')
  }

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const attemptSeed = `${input.seed}:attempt:${attempt}`
    const intendedSolution = buildSolution(input.size, `${attemptSeed}:solution`)
    // 连续候选不唯一时逐级增加 guard；这让任意 seed 最终收敛，同时优先保留更丰富的 region。
    const guardBoost = Math.floor(attempt / 250)
    let regions: PuzzleRegions
    try {
      regions = buildRegions(input.size, intendedSolution, `${attemptSeed}:regions`, guardBoost)
    } catch (error) {
      if (error instanceof RegionGrowthError) continue
      throw error
    }
    if (!validateRegions(regions, input.size).ok) continue

    const result = solveQueensPuzzle(regions, { maxSolutions: 2 })
    const solution = result.solutions[0]
    if (!result.isUnique || !solution) continue

    return {
      schemaVersion: 1,
      size: input.size,
      regions,
      solution,
      seed: input.seed
    }
  }

  throw new Error(`Unable to generate a unique ${input.size}x${input.size} puzzle within ${maxAttempts} attempts`)
}
