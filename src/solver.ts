import { areDiagonalNeighbors } from './coordinates.js'
import type { PuzzleRegions, PuzzleSolution, QueenPlacement } from './types.js'
import { validateRegions, validateSolution } from './validator.js'

/** 控制求解器最多收集多少个解，唯一解检查通常设置为 2。 */
export type SolverOptions = Readonly<{
  maxSolutions?: number
}>

/** 求解器的公开返回结构。 */
export type SolverResult = Readonly<{
  solutionCount: number
  isUnique: boolean
  solutions: ReadonlyArray<PuzzleSolution>
}>

/** 判断候选 Queen 是否与已经放置的 Queen 冲突。 */
function canPlaceQueen(existing: ReadonlyArray<QueenPlacement>, candidate: QueenPlacement): boolean {
  return existing.every((queen) => {
    return (
      queen.row !== candidate.row &&
      queen.col !== candidate.col &&
      queen.regionId !== candidate.regionId &&
      !areDiagonalNeighbors(queen, candidate)
    )
  })
}

/** 按行搜索合法解，在达到上限后立即停止，避免唯一性检查枚举全部解。 */
export function solveQueensPuzzle(regions: PuzzleRegions, options: SolverOptions = {}): SolverResult {
  const maxSolutions = options.maxSolutions ?? 2
  if (!Number.isSafeInteger(maxSolutions) || maxSolutions < 1) {
    throw new RangeError('maxSolutions must be a positive safe integer')
  }

  const size = regions.length
  if (!validateRegions(regions, size).ok) {
    return { solutionCount: 0, isUnique: false, solutions: [] }
  }

  const solutions: PuzzleSolution[] = []

  function search(row: number, placed: ReadonlyArray<QueenPlacement>): void {
    if (solutions.length >= maxSolutions) return

    if (row === size) {
      if (validateSolution(regions, placed).ok) solutions.push([...placed])
      return
    }

    const regionRow = regions[row]
    if (!regionRow) return

    for (let col = 0; col < size; col += 1) {
      const regionId = regionRow[col]
      if (regionId === undefined) continue
      const candidate = { row, col, regionId }
      if (canPlaceQueen(placed, candidate)) {
        search(row + 1, [...placed, candidate])
      }
    }
  }

  search(0, [])

  return {
    solutionCount: solutions.length,
    // maxSolutions=1 会在首个解后提前停止，不能据此证明不存在第二个解。
    isUnique: maxSolutions >= 2 && solutions.length === 1,
    solutions
  }
}
