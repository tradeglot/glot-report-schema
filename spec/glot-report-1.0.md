# glot-report-schema 1.0 (draft 0.1)

Status: draft for review · 2026-12-03 · Freezes together with Glot Engine Protocol 1.0 · Sources: [spec](https://github.com/tradeglot/glot-spec/blob/main/spec/glot-spec-0.3.md) §18 (honest backtesting), [`ml-and-testing.md`](https://github.com/tradeglot/glot-spec/blob/main/spec/stdlib/ml-and-testing.md) §6 (configuration, split, walk-forward, Monte Carlo, repaint check, costs, metrics), [`data-and-trading.md`](https://github.com/tradeglot/glot-spec/blob/main/spec/stdlib/data-and-trading.md) §5.4 (`ClosedTrade`) · Schema: [glot-report.schema.json](../schema/glot-report.schema.json) · Example: [report-sample.json](../examples/report-sample.json)

> **Draft.** Glot is in development and field names may change until 1.0 is frozen. A sample report is made-up data that shows the format; it is not a result of any real strategy.

One JSON document describes one backtest run. The Glot Studio report screen, the `glot backtest` command, the Glot MCP server (`get_backtest`) and, later, marketplace listings all read this document. A third party can render or check a report without the engine.

## 1. Rules the schema enforces

1. **In-sample and out-of-sample always together.** `segments.inSample` and `segments.outOfSample` are both required; a report with only one cannot validate ([spec](https://github.com/tradeglot/glot-spec/blob/main/spec/glot-spec-0.3.md) §18). `costs.included = false` must be stated, never implied ([`ml-and-testing.md`](https://github.com/tradeglot/glot-spec/blob/main/spec/stdlib/ml-and-testing.md) §6.2).
2. **Trials are counted.** `trials` is required (1 when nothing was optimized).
3. **Exact money.** Every money value is `{ "amount": "<decimal>", "currency": "<ISO 4217 or crypto code>" }`. Amounts are decimal strings with the currency's minor units. Ratios are JSON numbers; `na` is `null` (for example profit factor with no losing trade).
4. **Run contract.** `runContract` identifies the exact run (Glot Engine Protocol §8). Two reports with the same run contract are identical except `generatedBy`.
5. **Listability.** `listable` is computed by the engine: `true` only when the report has out-of-sample results, the trial count, a `repaintCheck` result and at least 3 passing tests. `listableMissing` names what is missing. Nothing is listed for sale yet; the flag tells developers early whether a strategy would qualify for listing later.

## 2. Structure

| Field                                       | Content                                                                                                                                   |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `schema`                                    | `glot-report/1.0`                                                                                                                         |
| `runContract`                               | Package hash, compiler version, inputs hash, dataset hash, seed                                                                           |
| `program`                                   | Name, kind, `fill`, `processOnClose`, `account`, `calcOn`, inputs used, `converted` (source language when converted)                      |
| `data`                                      | Dataset id and license, canonical symbol, timeframe, range, `priceBasis`, `volumeKind`, `spread` (`data` or `modeled`)                    |
| `costs`                                     | `included`, commission, spread, slippage and swap models as text plus parameters                                                          |
| `split`                                     | Mode (`tail`, `blocks`), percentages, `gapBars`, and the resolved time ranges of each segment                                             |
| `trials`                                    | Number of parameter sets evaluated on the in-sample part                                                                                  |
| `segments.inSample`, `segments.outOfSample` | `Metrics` (§3) for each segment; optional `segments.full`                                                                                 |
| `walkForward`                               | Optional: windows, per-window metrics, WFE, trials per window (§6.4)                                                                      |
| `monteCarlo`                                | Optional: method, runs, seed, percentiles, probability of ruin (§6.5)                                                                     |
| `repaintCheck`                              | Optional: `pass`, `warn`, `fail`, checked bars, first diffs (§6.6)                                                                        |
| `tests`                                     | Optional: count and passed (from `test/run`)                                                                                              |
| `warnings`                                  | `GLT-` codes with a message (for example `GLT-W0201`, swap not modeled)                                                                   |
| `frames`                                    | Optional `FrameRef`s for trades and equity when the report travels over the Engine Protocol; a saved report file inlines `trades` instead |
| `listable`, `listableMissing`               | §1 rule 5                                                                                                                                 |
| `generatedBy`                               | Engine version and time (the only field outside the run contract)                                                                         |

## 3. Metrics

The metric names and formulas are those of [`ml-and-testing.md`](https://github.com/tradeglot/glot-spec/blob/main/spec/stdlib/ml-and-testing.md) §6.8; this schema only fixes names and types: `netProfit`, `grossProfit`, `grossLoss` (money); `profitFactor`, `winRate`, `avgWinLossRatio`, `expectancyR`, `maxDrawdownPct`, `recoveryFactor`, `sharpe`, `sortino`, `ulcerIndex`, `cagr`, `calmar`, `timeInMarket` (number or `null`); `expectancyMoney`, `avgWin`, `avgLoss`, `maxDrawdown` (money); `trades`, `longestLosingStreak` (integers); `avgHoldingBars` (number). Sharpe and Sortino are `null` below 30 days (§6.8).

## 4. Open questions for review

- `listable` and `listableMissing` computed before anything can be sold.
- Money as `{amount, currency}` objects with decimal strings.
- A saved report file inlines trades; over the protocol they travel as an Arrow frame.
