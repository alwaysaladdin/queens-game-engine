# Queens Puzzle Engine

一个面向浏览器和 Node.js 的 TypeScript 引擎，用于生成、校验和求解彩色区域 Queens Puzzle。

[在线玩 Queens Game](https://queensgamers.com/?utm_source=github&utm_medium=referral&utm_campaign=queens-puzzle-engine-zh)
·
[查看英文 README](./README.md)

![Queens Game 预览](./assets/queens-game-preview.png)

## 当前能力

- 根据 seed 确定性生成题目
- 校验棋盘 region 和 Queen 落点
- 使用回溯算法求解题目
- 检查题目是否只有一个解
- 支持 7×7 至 12×12 棋盘
- 支持浏览器和 Node.js
- 提供带版本号的 JSON 题目格式
- 核心引擎没有运行时依赖

## 项目状态

当前为 `0.1.0` 预发布版本。源码、公开 API、CLI、测试和 npm 元数据已经具备，但 `@queensgamers/engine` 尚未正式发布到 npm。

```bash
git clone https://github.com/alwaysaladdin/queens-game-engine.git
cd queens-game-engine
pnpm install
pnpm check
```

## 快速使用

```ts
import {
  generatePuzzle,
  solveQueensPuzzle,
  validatePuzzle
} from '@queensgamers/engine'

const puzzle = generatePuzzle({
  size: 8,
  seed: 'queensgamers-demo'
})

console.log(validatePuzzle(puzzle))
console.log(solveQueensPuzzle(puzzle.regions, { maxSolutions: 2 }))
```

唯一解检查应设置 `maxSolutions: 2`。只寻找一个解只能证明题目可解，不能证明它没有第二个解。

## CLI

```bash
pnpm build

node dist/bin.js generate --size 8 --seed demo --output puzzle.json
node dist/bin.js validate puzzle.json
node dist/bin.js solve puzzle.json
```

## 题目规则

1. 每一行恰好放置一个 Queen
2. 每一列恰好放置一个 Queen
3. 每个彩色 region 恰好放置一个 Queen
4. Queen 之间不能相邻，包括对角相邻

更多信息见：

- [题目格式](./docs/puzzle-format.md)
- [算法说明](./docs/algorithms.md)
- [唯一解检查](./docs/unique-solution.md)
- [Roadmap](./docs/roadmap.md)

## 在线游戏

[在 QueensGamers.com 免费体验 Daily、Archive 和 Unlimited Queens Puzzle](https://queensgamers.com/?utm_source=github&utm_medium=referral&utm_campaign=queens-puzzle-engine-zh-readme)。

## 声明

本项目是彩色区域 Queens Puzzle 规则的独立开源实现，与 LinkedIn 不存在隶属或官方合作关系。

## License

使用 [MIT License](./LICENSE)。
