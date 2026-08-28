# Contributing

Thanks for helping improve Queens Puzzle Engine.

## Development setup

```bash
git clone https://github.com/alwaysaladdin/queens-game-engine.git
cd queens-game-engine
pnpm install
pnpm check
```

Use Node.js 20 or newer and the pnpm version declared in `package.json`.

## Change workflow

1. Open or comment on an issue before starting a large API or algorithm change.
2. Add a failing behavior test through the public engine API or CLI.
3. Implement the smallest change that makes the test pass.
4. Run `pnpm check`.
5. Update README or `docs/` when public behavior changes.

Tests should verify observable behavior rather than private helper functions. Avoid mocks for internal modules; the engine is deterministic and can be exercised directly.

## Pull requests

Keep pull requests focused. Describe:

- the user or developer problem;
- the public behavior that changed;
- tests and commands run;
- compatibility or format implications.

Changes to the portable JSON shape require a schema-version discussion before implementation.
