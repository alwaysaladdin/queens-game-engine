/** 首个公开版本支持的棋盘边长。 */
export type BoardSize = 7 | 8 | 9 | 10 | 11 | 12

/** 棋盘坐标，row 和 col 均为从 0 开始的下标。 */
export type CellCoordinate = Readonly<{
  row: number
  col: number
}>

/** Queen 的落点以及该格所属的 region。 */
export type QueenPlacement = Readonly<CellCoordinate & {
  regionId: number
}>

/** 每个数字代表对应格所属的彩色 region。 */
export type PuzzleRegions = ReadonlyArray<ReadonlyArray<number>>

/** 完整解答，每行、每列、每个 region 各包含一个 Queen。 */
export type PuzzleSolution = ReadonlyArray<QueenPlacement>

/** 可在文件、CLI 和浏览器之间传递的公开题目格式。 */
export type Puzzle = Readonly<{
  schemaVersion: 1
  size: BoardSize
  regions: PuzzleRegions
  solution: PuzzleSolution
  seed?: string
}>

/** 生成器支持的棋盘尺寸。 */
export const SUPPORTED_BOARD_SIZES: ReadonlyArray<BoardSize> = [7, 8, 9, 10, 11, 12]
