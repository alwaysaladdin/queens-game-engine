# Unique-solution verification

A puzzle is unique when exactly one complete placement satisfies all row, column, region, and adjacency constraints.

```ts
import { solveQueensPuzzle } from '@queensgamers/engine'

const result = solveQueensPuzzle(regions, { maxSolutions: 2 })

if (result.solutionCount === 0) {
  console.log('The puzzle is unsolvable.')
} else if (result.isUnique) {
  console.log('The puzzle has exactly one solution.')
} else {
  console.log('The puzzle has multiple solutions.')
}
```

Do not use `maxSolutions: 1` to establish uniqueness. Stopping after the first solution can prove only that the puzzle is solvable. The default is `2` because that is the smallest useful limit for a uniqueness check.
