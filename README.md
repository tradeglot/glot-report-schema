<!-- tradeglot:header -->
<div align="center">

# Glot Report Schema

**One honest JSON document per backtest run: in-sample and out-of-sample results, trials, costs and exact money.**

[![Status](https://img.shields.io/badge/version-1.1-0b1f3a)](#status)
[![License](https://img.shields.io/badge/license-Apache%202.0%20%7C%20CC%20BY%204.0-blue)](LICENSE)
[![Part of TradeGlot](https://img.shields.io/badge/part%20of-TradeGlot-0b1f3a)](https://github.com/tradeglot)

[Language spec](https://github.com/tradeglot/glot-spec) · [All repositories](https://github.com/tradeglot) · [tradeglot.com](https://tradeglot.com)

</div>
<!-- /tradeglot:header -->

One JSON document describes one Glot backtest run. Glot Studio, the `glot backtest` command, the Glot MCP server and, later, marketplace listings all read this format, so anyone can render or check a report without the Glot engine.

<a id="status"></a>

> **Versions 1.0 and 1.1, stable.** Field names, types and rules are fixed; 1.x only adds optional fields and enum values ([versions](spec/glot-report-1.0.md#5-versions)). The Glot engine writes 1.0 unless asked for 1.1. Glot Studio is in beta. Changes: [CHANGELOG.md](CHANGELOG.md).

## Honest by construction

The schema refuses reports that hide how a result was made:

- **In-sample and out-of-sample results always travel together.** A report with only one of them does not validate.
- **Trials are counted.** How many parameter sets were tried on the in-sample part is required (1 when nothing was optimized).
- **Costs are stated.** `costs.included = false` must be written down, never implied.
- **Money is exact.** Every amount is `{ "amount": "<decimal string>", "currency": "<code>" }`, never a float.
- **Runs are reproducible.** `runContract` (package hash, compiler version, inputs hash, dataset hash, seed) names the exact run.
- **Listability is computed.** `listable` is true only with out-of-sample results, a trial count, a repaint check and at least 3 passing tests; `listableMissing` names what is missing.

## What is in this repository

| Path                                                                 | Content                                                                                            | License    |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ---------- |
| [`spec/glot-report-1.0.md`](spec/glot-report-1.0.md)                 | The specification (format 1.1, additive over 1.0): rules, structure, metric names                  | CC BY 4.0  |
| [`schema/glot-report.schema.json`](schema/glot-report.schema.json)   | JSON Schema (draft 2020-12)                                                                        | Apache 2.0 |
| [`examples/report-sample.json`](examples/report-sample.json)         | A sample report with made-up numbers that shows the format                                         | Apache 2.0 |
| [`examples/report-sample-1.1.json`](examples/report-sample-1.1.json) | The same made-up report using the 1.1 fields (warning counts, run defaults, bar path)              | Apache 2.0 |
| [`CHANGELOG.md`](CHANGELOG.md)                                       | Format and validator changes by version                                                            | Apache 2.0 |
| [`packages/report-schema`](packages/report-schema)                   | `@tradeglot/report-schema`: `validateReport()` (schema plus listability rule) and TypeScript types | Apache 2.0 |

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

<!-- tradeglot:footer -->

## Part of the Glot language project

Glot is the trading language of [TradeGlot](https://tradeglot.com), the platform that connects traders' accounts, code and AI tools in one place. Glot brings Pine Script and MQL ideas into one deterministic, AI-friendly language; try it in [Glot Studio (Beta)](https://studio-preview.tradeglot.com/). Each repository states its own version and status.

<details>
<summary>All open repositories</summary>

| Area                   | Repository                                                                    | What it is                                         |
| ---------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------- |
| Language and standards | [glot-spec](https://github.com/tradeglot/glot-spec)                           | The language specification and grammar             |
|                        | [tgs](https://github.com/tradeglot/tgs)                                       | TradeGlot Standards and conformance suites         |
| Formats and protocols  | [glot-engine-protocol](https://github.com/tradeglot/glot-engine-protocol)     | Front end to engine protocol and TypeScript client |
|                        | **glot-report-schema** (this repository)                                      | Backtest report format and validator               |
|                        | [glot-candle-format](https://github.com/tradeglot/glot-candle-format)         | Market data format and Python library              |
| Building blocks        | [glot-charts](https://github.com/tradeglot/glot-charts)                       | Financial chart library for the web                |
|                        | [glot-extension-api](https://github.com/tradeglot/glot-extension-api)         | API for Glot Studio extensions                     |
|                        | [glot-extension-samples](https://github.com/tradeglot/glot-extension-samples) | Sample extensions                                  |
|                        | [glot-studio](https://github.com/tradeglot/glot-studio)                       | Open web IDE for Glot                              |
|                        | [glot-sdk](https://github.com/tradeglot/glot-sdk)                             | TypeScript, Python and Go SDKs                     |
| AI and learning        | [glot-mcp](https://github.com/tradeglot/glot-mcp)                             | MCP server interface for AI assistants             |
|                        | [mcp-hub](https://github.com/tradeglot/mcp-hub)                               | Hosted TradeGlot MCP server: setup and tools       |
|                        | [glot-skills](https://github.com/tradeglot/glot-skills)                       | Agent Skills for writing Glot                      |
|                        | [glot-examples](https://github.com/tradeglot/glot-examples)                   | Sample indicators and strategies                   |
|                        | [vscode-glot](https://github.com/tradeglot/vscode-glot)                       | VS Code extension                                  |

</details>
<!-- /tradeglot:footer -->
