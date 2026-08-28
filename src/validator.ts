import { areDiagonalNeighbors, isInsideBoard } from './coordinates.js'
import { SUPPORTED_BOARD_SIZES, type BoardSize, type Puzzle, type PuzzleRegions, type PuzzleSolution } from './types.js'

/** validator 对外承诺的稳定失败原因。 */
export type ValidationFailureReason =
  | 'PUZZLE_SHAPE_INVALID'
  | 'SCHEMA_VERSION_UNSUPPORTED'
  | 'BOARD_SIZE_UNSUPPORTED'
  | 'BOARD_SHAPE_INVALID'
  | 'REGION_COUNT_MISMATCH'
  | 'REGION_ID_MISSING'
  | 'REGION_DISCONNECTED'
  | 'SOLUTION_SIZE_MISMATCH'
  | 'QUEEN_OUT_OF_BOUNDS'
  | 'REGION_ID_MISMATCH'
  | 'ROW_CONFLICT'
  | 'COLUMN_CONFLICT'
  | 'REGION_CONFLICT'
  | 'DIAGONAL_TOUCHING'

/** 所有校验入口使用的统一返回结构。 */
export type ValidationResult =
  | Readonly<{ ok: true }>
  | Readonly<{ ok: false; reason: ValidationFailureReason }>

/** 使用正交邻接遍历 region，避免仅靠对角线连接的区域。 */
function isRegionConnected(regions: PuzzleRegions, regionId: number): boolean {
  const firstCell = regions.flatMap((row, rowIndex) => {
    return row.map((value, col) => ({ value, row: rowIndex, col }))
  }).find((cell) => cell.value === regionId)

  if (!firstCell) return false

  const visited = new Set<string>()
  const pending = [{ row: firstCell.row, col: firstCell.col }]

  while (pending.length > 0) {
    const cell = pending.pop()
    if (!cell) continue

    const key = `${cell.row}:${cell.col}`
    if (visited.has(key) || regions[cell.row]?.[cell.col] !== regionId) continue
    visited.add(key)

    pending.push(
      { row: cell.row - 1, col: cell.col },
      { row: cell.row + 1, col: cell.col },
      { row: cell.row, col: cell.col - 1 },
      { row: cell.row, col: cell.col + 1 }
    )
  }

  const expected = regions.reduce((count, row) => {
    return count + row.filter((value) => value === regionId).length
  }, 0)
  return visited.size === expected
}

/** 校验区域矩阵是否为 size × size，并完整覆盖 0..size-1。 */
export function validateRegions(regions: PuzzleRegions, size: number): ValidationResult {
  if (!Number.isInteger(size) || size < 1) {
    return { ok: false, reason: 'BOARD_SHAPE_INVALID' }
  }

  if (regions.length !== size || regions.some((row) => row.length !== size)) {
    return { ok: false, reason: 'BOARD_SHAPE_INVALID' }
  }

  const regionIds = new Set(regions.flat())
  if (regionIds.size !== size) {
    return { ok: false, reason: 'REGION_COUNT_MISMATCH' }
  }

  for (let regionId = 0; regionId < size; regionId += 1) {
    if (!regionIds.has(regionId)) {
      return { ok: false, reason: 'REGION_ID_MISSING' }
    }
    if (!isRegionConnected(regions, regionId)) {
      return { ok: false, reason: 'REGION_DISCONNECTED' }
    }
  }

  return { ok: true }
}

/** 校验完整解是否满足行、列、region 唯一和 Queen 不相邻。 */
export function validateSolution(regions: PuzzleRegions, solution: PuzzleSolution): ValidationResult {
  const size = regions.length
  const regionResult = validateRegions(regions, size)
  if (!regionResult.ok) return regionResult

  if (solution.length !== size) {
    return { ok: false, reason: 'SOLUTION_SIZE_MISMATCH' }
  }

  const rows = new Set<number>()
  const cols = new Set<number>()
  const regionIds = new Set<number>()

  for (const queen of solution) {
    if (!isInsideBoard(queen, size)) {
      return { ok: false, reason: 'QUEEN_OUT_OF_BOUNDS' }
    }
    if (regions[queen.row]?.[queen.col] !== queen.regionId) {
      return { ok: false, reason: 'REGION_ID_MISMATCH' }
    }
    if (rows.has(queen.row)) return { ok: false, reason: 'ROW_CONFLICT' }
    if (cols.has(queen.col)) return { ok: false, reason: 'COLUMN_CONFLICT' }
    if (regionIds.has(queen.regionId)) return { ok: false, reason: 'REGION_CONFLICT' }

    rows.add(queen.row)
    cols.add(queen.col)
    regionIds.add(queen.regionId)
  }

  for (let left = 0; left < solution.length; left += 1) {
    for (let right = left + 1; right < solution.length; right += 1) {
      const leftQueen = solution[left]
      const rightQueen = solution[right]
      if (leftQueen && rightQueen && areDiagonalNeighbors(leftQueen, rightQueen)) {
        return { ok: false, reason: 'DIAGONAL_TOUCHING' }
      }
    }
  }

  return { ok: true }
}

/** 检查 unknown 输入能否安全作为公开 Puzzle 格式使用。 */
export function validatePuzzle(input: unknown): ValidationResult {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, reason: 'PUZZLE_SHAPE_INVALID' }
  }

  const candidate = input as Partial<Puzzle>
  if (candidate.schemaVersion !== 1) {
    return { ok: false, reason: 'SCHEMA_VERSION_UNSUPPORTED' }
  }
  if (!SUPPORTED_BOARD_SIZES.includes(candidate.size as BoardSize)) {
    return { ok: false, reason: 'BOARD_SIZE_UNSUPPORTED' }
  }
  if (
    !Array.isArray(candidate.regions) ||
    candidate.regions.some((row) => !Array.isArray(row) || row.some((regionId) => !Number.isInteger(regionId))) ||
    !Array.isArray(candidate.solution) ||
    candidate.solution.some((queen) => {
      return (
        !queen ||
        !Number.isInteger(queen.row) ||
        !Number.isInteger(queen.col) ||
        !Number.isInteger(queen.regionId)
      )
    })
  ) {
    return { ok: false, reason: 'PUZZLE_SHAPE_INVALID' }
  }

  return validateSolution(candidate.regions, candidate.solution)
}
