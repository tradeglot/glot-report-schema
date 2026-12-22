# glot-report-schema: rules for AI agents and developers

Open glot-report format (1.1, additive over 1.0): the spec, the JSON Schema, sample reports and a TypeScript validator. Every reader of Glot backtest results (Studio, CLI, MCP server, marketplace, partner exports) uses this format.

## Commands

| Task                        | Command                                                                              |
| --------------------------- | ------------------------------------------------------------------------------------ |
| Check before reporting done | `just check` (format, lint, typecheck, tests of changed packages, repository checks) |
| Test the validator          | `pnpm --filter @tradeglot/report-schema test`                                        |
| Test one case               | `pnpm --filter @tradeglot/report-schema test -t "out-of-sample"`                     |

## Module map

| Path                     | Responsibility                                           | May depend on |
| ------------------------ | -------------------------------------------------------- | ------------- |
| `spec/`                  | The specification (CC BY 4.0)                            | none          |
| `schema/`                | `glot-report.schema.json`                                | none          |
| `examples/`              | Sample reports; made-up numbers, tested by the validator | schema        |
| `packages/report-schema` | `validateReport`, `listableMissing`, types               | ajv, schema   |

## Rules

- Change spec and schema in the same pull request; keep every example valid.
- 1.0 and 1.1 are released: 1.x only adds, and every change goes in `CHANGELOG.md`.
- Never weaken the honesty rules: both segments required, trials required, costs stated, money as decimal strings.
- Example reports carry made-up numbers and must not read as a performance claim.
- Public repository rules: no internal paths, records or plan details (`python3 scripts/check_public.py`).
- Files under 400 lines; functions under ~80 lines. Docs, comments and commits in US English.
- Do not read `pnpm-lock.yaml`, `**/node_modules/**`.
