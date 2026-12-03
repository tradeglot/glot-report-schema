# Glot Report Schema

One JSON document describes one Glot backtest run. Glot Studio, the `glot backtest` command, the Glot MCP server and, later, marketplace listings all read this format, so anyone can render or check a report without the Glot engine.

> **Status: draft 0.1, in development.** Glot is not released yet. Field names may change until 1.0 is frozen together with the Glot Engine Protocol.

## Honest by construction

The schema refuses reports that hide how a result was made:

- **In-sample and out-of-sample results always travel together.** A report with only one of them does not validate.
- **Trials are counted.** How many parameter sets were tried on the in-sample part is required (1 when nothing was optimized).
- **Costs are stated.** `costs.included = false` must be written down, never implied.
- **Money is exact.** Every amount is `{ "amount": "<decimal string>", "currency": "<code>" }`, never a float.
- **Runs are reproducible.** `runContract` (package hash, compiler version, inputs hash, dataset hash, seed) names the exact run.
- **Listability is computed.** `listable` is true only with out-of-sample results, a trial count, a repaint check and at least 3 passing tests; `listableMissing` names what is missing.

## What is in this repository

| Path                                                               | Content                                                                                            | License    |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- | ---------- |
| [`spec/glot-report-1.0.md`](spec/glot-report-1.0.md)               | The specification: rules, structure, metric names                                                  | CC BY 4.0  |
| [`schema/glot-report.schema.json`](schema/glot-report.schema.json) | JSON Schema (draft 2020-12)                                                                        | Apache 2.0 |
| [`examples/report-sample.json`](examples/report-sample.json)       | A sample report with made-up numbers that shows the format                                         | Apache 2.0 |
| [`packages/report-schema`](packages/report-schema)                 | `@tradeglot/report-schema`: `validateReport()` (schema plus listability rule) and TypeScript types | Apache 2.0 |

```ts
import { validateReport } from "@tradeglot/report-schema";
const { ok, errors } = validateReport(JSON.parse(text));
```

The package is not on npm yet; use it from this repository until the first release.

## Develop

```bash
pnpm install
just check
```

Contributions need a signed [CLA](CLA.md); see [CONTRIBUTING.md](CONTRIBUTING.md). Names and logos: [TRADEMARKS.md](TRADEMARKS.md).

Trading involves risk of loss. A backtest describes the past on the data it was given; it does not predict future results.
