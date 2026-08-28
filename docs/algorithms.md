# Algorithms

## Validation

Region validation first checks the matrix dimensions and region ID set. It then performs an orthogonal flood fill for every region. This rejects fragmented regions that only share a corner.

Solution validation checks bounds and region membership before enforcing the four game rules:

1. one Queen per row;
2. one Queen per column;
3. one Queen per colored region;
4. no diagonally adjacent Queens.

## Solving

The solver uses depth-first backtracking, placing one Queen per row. A candidate is discarded immediately when its column, region, or adjacent diagonal conflicts with a previously placed Queen.

`maxSolutions` is an early-stop limit. Use `2` when checking uniqueness: one solution proves solvability, while a second proves ambiguity. The solver does not need to enumerate every possible solution.

The worst-case search remains exponential. Region and adjacency constraints prune most playable boards substantially earlier, but this version does not claim a fixed runtime for arbitrary input.

## Generation

Generation has three deterministic phases:

1. Build a column permutation whose Queens never touch on adjacent diagonals.
2. Grow orthogonally connected regions outward from those Queen cells.
3. Solve the candidate with `maxSolutions: 2` and keep it only when the solution is unique.

A bounded, deterministic set of singleton guard regions increases the probability of producing a unique board. The generator starts with fewer guards to preserve richer region shapes, then progressively adds constraints after repeated ambiguous candidates. It retries with derived attempt seeds until it finds a valid unique puzzle or reaches `maxAttempts`.

The same `size`, `seed`, and engine version produce the same result. Exact output may change across future major generator versions, so applications that require permanent replay should store the generated puzzle JSON as well as its seed.
