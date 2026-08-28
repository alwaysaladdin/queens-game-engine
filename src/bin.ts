#!/usr/bin/env node

import { runCli } from './cli.js'

// 将 CLI 返回码交给 Node 进程，保留 stdout/stderr 的自然刷新行为。
process.exitCode = await runCli(process.argv.slice(2))
