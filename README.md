# Queens Puzzle Engine

[![CI](https://github.com/alwaysaladdin/queens-game-engine/actions/workflows/ci.yml/badge.svg)](https://github.com/alwaysaladdin/queens-game-engine/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

A browser-first TypeScript engine for generating, validating, and solving colored-region Queens puzzles.

[Play Queens Game Online](https://queensgamers.com/?utm_source=github&utm_medium=referral&utm_campaign=queens-puzzle-engine)
·
[Learn How to Play](https://queensgamers.com/how-to-play?utm_source=github&utm_medium=referral&utm_campaign=queens-puzzle-engine)
·
[简体中文](./README.zh-CN.md)

![Queens Game preview](./assets/queens-game-preview.png)

## Features

- Generate deterministic puzzles from a seed
- Validate board regions and Queen placements
- Find puzzle solutions with backtracking
- Verify that a puzzle has exactly one solution
- Support 7×7 through 12×12 boards
- Run the core engine in modern browsers and Node.js
- Import and export a versioned JSON format
- Use the library with zero runtime dependencies

## Project status

Version `0.1.0` is an open-source pre-release. The public API, CLI, tests, and package metadata are implemented, but `@queensgamers/engine` has not been published to npm yet.

Clone the repository to try it now:

```bash
git clone https://github.com/alwaysaladdin/queens-game-engine.git
cd queens-game-engine
pnpm install
pnpm check
```

After the first npm release, installation will be:

```bash
npm install @queensgamers/engine
```

## Quick start

```ts
import {
  solveQueensPuzzle,
  validateRegions
} from '@queensgamers/engine'

const regions = [
  // A square matrix whose numbers identify colored regions.
]

const regionResult = validateRegions(regions, regions.length)
if (!regionResult.ok) {
  throw new Error(regionResult.reason)
}

const result = solveQueensPuzzle(regions, { maxSolutions: 2 })

console.log(result.solutionCount)
console.log(result.isUnique)
console.log(result.solutions[0])
```

Use `maxSolutions: 2` for uniqueness checks. Stopping after the first solution proves solvability, not uniqueness.

## Generate a puzzle

```ts
import { generatePuzzle } from '@queensgamers/engine'

const puzzle = generatePuzzle({
  size: 8,
  seed: 'queensgamers-demo'
})

console.log(puzzle.regions)
console.log(puzzle.solution)
```

Generation is deterministic within an engine version: the same size and seed produce the same puzzle.

## Validate a portable puzzle

```ts
import { validatePuzzle } from '@queensgamers/engine'

const result = validatePuzzle(puzzleFromJson)

if (!result.ok) {
  console.error(result.reason)
}
```

See [Puzzle format](./docs/puzzle-format.md), the [JSON Schema](./schema/puzzle.schema.json), and the [sample 7×7 puzzle](./fixtures/samples/7x7.json).

## CLI

Build the repository, then run the CLI directly:

```bash
pnpm build

node dist/bin.js generate \
  --size 8 \
  --seed demo \
  --output puzzle.json

node dist/bin.js validate puzzle.json
node dist/bin.js solve puzzle.json
```

After the npm release, the executable will also be available as `queens-puzzle`.

## Puzzle rules

A valid colored-region Queens puzzle requires:

1. Exactly one Queen in every row
2. Exactly one Queen in every column
3. Exactly one Queen in every colored region
4. Queens must not touch, including diagonally

## How it works

The validator checks matrix shape, region IDs, orthogonal region connectivity, and every solution constraint.

The solver places Queens row by row and prunes candidates that conflict by column, region, or adjacent diagonal. Uniqueness verification stops as soon as it finds a second solution.

The generator creates a deterministic non-touching solution, grows connected regions from the Queen cells, and keeps a candidate only when the solver confirms that it has one solution.

Read the [algorithm notes](./docs/algorithms.md) and [unique-solution guide](./docs/unique-solution.md) for details.

## Examples

After `pnpm build`, run:

```bash
node examples/generate-puzzle.mjs
node examples/validate-puzzle.mjs
node examples/solve-puzzle.mjs
```

The [browser example](./examples/browser) imports the compiled engine directly. Serve the repository root with any static HTTP server after building it, then open `/examples/browser/`.

## Roadmap

- Publish `@queensgamers/engine` to npm
- Add SVG puzzle rendering
- Add performance benchmarks
- Add a hosted browser playground
- Add human-style deduction steps
- Add React board primitives

See the [full roadmap](./docs/roadmap.md). Human-style deduction and difficulty estimation are roadmap items, not current capabilities.

## Contributing

Bug reports, puzzle samples, tests, documentation, and algorithm improvements are welcome. Read [CONTRIBUTING.md](./CONTRIBUTING.md) before opening a pull request.

## Play online

Want to solve puzzles instead of building them?

[Play free Daily, Archive, and Unlimited Queens puzzles on QueensGamers.com](https://queensgamers.com/?utm_source=github&utm_medium=referral&utm_campaign=queens-puzzle-engine-readme).

## Disclaimer

This is an independent open-source implementation of the colored-region Queens puzzle format. It is not affiliated with or endorsed by LinkedIn.

## License

Released under the [MIT License](./LICENSE).

Maintained by [QueensGamers.com](https://queensgamers.com/).
