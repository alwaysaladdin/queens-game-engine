import type { CellCoordinate } from './types.js'

/** 判断两个格子是否在相邻斜角上接触。 */
export function areDiagonalNeighbors(a: CellCoordinate, b: CellCoordinate): boolean {
  return Math.abs(a.row - b.row) === 1 && Math.abs(a.col - b.col) === 1
}

/** 判断坐标是否落在指定边长的棋盘范围内。 */
export function isInsideBoard(cell: CellCoordinate, size: number): boolean {
  if (!Number.isInteger(cell.row) || !Number.isInteger(cell.col) || !Number.isInteger(size)) {
    return false
  }

  return cell.row >= 0 && cell.row < size && cell.col >= 0 && cell.col < size
}
