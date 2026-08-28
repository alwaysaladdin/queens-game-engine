# Puzzle format

Queens Puzzle Engine uses a portable JSON object with `schemaVersion: 1`.

```json
{
  "schemaVersion": 1,
  "size": 7,
  "regions": [[0]],
  "solution": [{ "row": 0, "col": 0, "regionId": 0 }],
  "seed": "optional-generation-seed"
}
```

The abbreviated matrix above illustrates the fields only. A real `7×7` puzzle contains seven rows with seven cells each and exactly seven region IDs, numbered `0` through `6`.

## Fields

| Field | Meaning |
| --- | --- |
| `schemaVersion` | Version of the portable format. The current value is `1`. |
| `size` | Board width and height. Version 0.1 supports `7` through `12`. |
| `regions` | Square matrix. Equal numbers identify cells in the same colored region. |
| `solution` | One Queen placement for every row, column, and region. Coordinates are zero-based. |
| `seed` | Optional seed used to reproduce a generated puzzle. |

## Structural and semantic validation

The JSON Schema checks the general serialized shape. Some rules depend on values elsewhere in the document and are enforced by `validatePuzzle`:

- the matrix must be exactly `size × size`;
- region IDs must cover `0..size-1`;
- every region must be orthogonally connected;
- the solution must contain exactly `size` Queens;
- every row, column, and region must contain one Queen;
- Queens must not touch diagonally.

Use [`schema/puzzle.schema.json`](../schema/puzzle.schema.json) for editor integration and `validatePuzzle` before accepting or importing untrusted puzzle files.
