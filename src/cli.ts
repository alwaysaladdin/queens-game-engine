import { readFile, writeFile } from 'node:fs/promises'

import { generatePuzzle } from './generator.js'
import { solveQueensPuzzle } from './solver.js'
import { SUPPORTED_BOARD_SIZES, type BoardSize, type PuzzleRegions } from './types.js'
import { validatePuzzle, validateRegions } from './validator.js'

/** CLI 的可替换 IO 边界，便于测试真实参数行为而不捕获全局进程状态。 */
export type CliIo = Readonly<{
  stdout?: (message: string) => void
  stderr?: (message: string) => void
}>

const HELP = `Queens Puzzle Engine CLI

Usage:
  queens-puzzle validate <puzzle.json>
  queens-puzzle solve <puzzle.json>
  queens-puzzle generate --size <7-12> --seed <seed> [--output <file>]
`

/** 将异常转换为稳定、适合终端展示的消息。 */
function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

/** 读取 `--name value` 形式的 CLI 参数。 */
function flagValue(args: ReadonlyArray<string>, flag: string): string | undefined {
  const index = args.indexOf(flag)
  return index >= 0 ? args[index + 1] : undefined
}

/** 执行 CLI 命令并返回进程退出码。 */
export async function runCli(args: ReadonlyArray<string>, io: CliIo = {}): Promise<number> {
  const stdout = io.stdout ?? ((message: string) => process.stdout.write(message))
  const stderr = io.stderr ?? ((message: string) => process.stderr.write(message))
  const [command, filePath] = args

  if (!command || command === '--help' || command === '-h') {
    stdout(HELP)
    return 0
  }

  if (command === 'generate') {
    try {
      const size = Number(flagValue(args, '--size')) as BoardSize
      const seed = flagValue(args, '--seed')
      const outputPath = flagValue(args, '--output')
      if (!SUPPORTED_BOARD_SIZES.includes(size) || !seed) {
        stderr(HELP)
        return 2
      }

      const serialized = `${JSON.stringify(generatePuzzle({ size, seed }), null, 2)}\n`
      if (outputPath) {
        await writeFile(outputPath, serialized, 'utf8')
        stdout(`Puzzle written to ${outputPath}\n`)
      } else {
        stdout(serialized)
      }
      return 0
    } catch (error) {
      stderr(`Unable to generate puzzle: ${errorMessage(error)}\n`)
      return 1
    }
  }

  if ((command !== 'validate' && command !== 'solve') || !filePath) {
    stderr(HELP)
    return 2
  }

  try {
    const input = JSON.parse(await readFile(filePath, 'utf8')) as unknown
    if (command === 'validate') {
      const result = validatePuzzle(input)
      if (!result.ok) {
        stderr(`Puzzle is invalid: ${result.reason}\n`)
        return 1
      }

      stdout('Puzzle is valid.\n')
      return 0
    }

    const regions = (input as { regions?: PuzzleRegions } | null)?.regions
    if (!Array.isArray(regions) || !validateRegions(regions, regions.length).ok) {
      stderr('Puzzle regions are invalid.\n')
      return 1
    }

    stdout(`${JSON.stringify(solveQueensPuzzle(regions, { maxSolutions: 2 }), null, 2)}\n`)
    return 0
  } catch (error) {
    stderr(`Unable to ${command} puzzle: ${errorMessage(error)}\n`)
    return 1
  }
}
