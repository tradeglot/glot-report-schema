# glot-report 1.1

Status: **stable** (1.0 and 1.1) · 2026-12 · Sources: [spec](https://github.com/tradeglot/glot-spec/blob/main/spec/glot-spec-1.0.md) §18 (honest backtesting), [`ml-and-testing.md`](https://github.com/tradeglot/glot-spec/blob/main/spec/stdlib/ml-and-testing.md) §6 (configuration, split, walk-forward, Monte Carlo, repaint check, costs, metrics), [`data-and-trading.md`](https://github.com/tradeglot/glot-spec/blob/main/spec/stdlib/data-and-trading.md) §5.4 (`ClosedTrade`) · Schema: [glot-report.schema.json](../schema/glot-report.schema.json) · Examples: [report-sample.json](../examples/report-sample.json) (1.0), [report-sample-1.1.json](../examples/report-sample-1.1.json) (1.1) · Changes: [CHANGELOG.md](../CHANGELOG.md)

> Field names, types and rules in this document are fixed; 1.x only adds (§5). A sample report is made-up data that shows the format; it is not a result of any real strategy.

This file describes glot-report 1.1. Version 1.1 only adds optional fields to 1.0 (§5); every valid 1.0 document is a valid 1.1 document. The file name keeps `1.0` so existing links stay valid.

One JSON document describes one backtest run. The Glot Studio report screen, the `glot backtest` command, the Glot MCP server (`get_backtest`) and later marketplace listings all read this document. A third party can render or check a report without the engine.

## 1. Rules the schema enforces

1. **In-sample and out-of-sample always together.** `segments.inSample` and `segments.outOfSample` are both required; a report with only one cannot validate ([spec](https://github.com/tradeglot/glot-spec/blob/main/spec/glot-spec-1.0.md) §18). `costs.included = false` must be stated, never implied ([`ml-and-testing.md`](https://github.com/tradeglot/glot-spec/blob/main/spec/stdlib/ml-and-testing.md) §6.2).
2. **Trials are counted.** `trials` is required (1 when nothing was optimized).
3. **Exact money.** Every money value is `{ "amount": "<decimal>", "currency": "<ISO 4217 or crypto code>" }`. Amounts are decimal strings with the currency's minor units. Ratios are JSON numbers; `na` is `null` (for example profit factor with no losing trade).
4. **Run contract.** `runContract` identifies the exact run (Glot Engine Protocol §8). `inputsHash` covers the inputs and every other setting that can change a result, such as costs, capital, range and split. Two reports with the same run contract state identical results; only `generatedBy`, the report version and labels such as `data.dataset` may differ.
5. **Listability.** `listable` is computed by the engine: `true` only when the report has out-of-sample results, the trial count, a `repaintCheck` result and at least 3 passing tests. `listableMissing` names what is missing. Nothing is listed for sale yet; the flag tells developers early whether a strategy would qualify for listing later.

## 2. Structure

| Field                                       | Content                                                                                                                                                       |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `schema`                                    | `glot-report/1.0`, or `glot-report/1.1` when the document uses a field added in 1.1 (§5)                                                                      |
| `runContract`                               | Package hash, compiler version, inputs hash, dataset hash, seed                                                                                               |
| `program`                                   | Name, kind, `fill`, `processOnClose`, `account`, `calcOn`, inputs used, `converted` (source language when converted)                                          |
| `data`                                      | Dataset id and license, canonical symbol, timeframe, range, `priceBasis`, `volumeKind`, `spread` (`data` or `modeled`); 1.1: `path` (§2.2), `defaults` (§2.1) |
| `costs`                                     | `included`, commission, spread, slippage and swap models as text plus parameters                                                                              |
| `split`                                     | Mode (`tail`, `blocks`), percentages, `gapBars`, and the resolved time ranges of each segment                                                                 |
| `trials`                                    | Number of parameter sets evaluated on the in-sample part                                                                                                      |
| `segments.inSample`, `segments.outOfSample` | `Metrics` (§3) for each segment; optional `segments.full`                                                                                                     |
| `walkForward`                               | Optional: windows, per-window metrics, WFE, trials per window (§6.4)                                                                                          |
| `monteCarlo`                                | Optional: method, runs, seed, percentiles, probability of ruin (§6.5)                                                                                         |
| `repaintCheck`                              | Optional: `pass`, `warn`, `fail`, checked bars, first diffs (§6.6)                                                                                            |
| `tests`                                     | Optional: count and passed (from `test/run`)                                                                                                                  |
| `warnings`                                  | `GLT-` codes with a message (for example `GLT-W0201`, swap not modeled); 1.1: `count`, times the code fired (absent means 1)                                  |
| `frames`                                    | Optional `FrameRef`s for trades and equity when the report travels over the Engine Protocol; a saved report file inlines `trades` instead                     |
| `listable`, `listableMissing`               | §1 rule 5                                                                                                                                                     |
| `generatedBy`                               | Engine version and time (outside the run contract)                                                                                                            |

### 2.1 Run defaults (`data.defaults`, 1.1)

When the data has no catalog entry and the caller does not state a setting, the engine runs with the defaults of [`ml-and-testing.md`](https://github.com/tradeglot/glot-spec/blob/main/spec/stdlib/ml-and-testing.md) §6.2. `data.defaults` lists each default the run used, so a reader sees what the result rests on.

- Keys are the setting names of the spec, in lower snake case: for example `capital`, `currency`, `contract_size`, `tick_size`, `qty_step`, `min_qty`, `stops_level`, `freeze_level`, `trade_mode`, `tz`, `price_basis`.
- Values are strings as the engine applied them: numbers as decimal strings (`"10000.00"`, `"0.01"`), anything else as text (`"UTC"`, `"full"`, `"no limit"`).
- A setting the caller stated is never listed. An empty object and an absent field both mean that no default was used.
- Costs never appear here: commission, spread and slippage have no default. A run without stated costs fails (`GLT-E1201`) unless the caller chose no costs, which `costs.included = false` records.

### 2.2 Price path inside a bar (`data.path`, 1.1)

The fill model walks a price path through each bar ([`data-and-trading.md`](https://github.com/tradeglot/glot-spec/blob/main/spec/stdlib/data-and-trading.md) §4.17). `data.path` names the path the run used, with the spec's terms:

| `path`  | Path inside one bar                                                                                                                                                                                                                                    |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `bar`   | The bar's own four points: `open`, the extreme nearer to `open`, the other extreme, `close` (`low` first on a tie). Always the path of `fill = pine`; with `fill = mt5` it is "ticks simulated from bars", used when there are no ticks and no M1 data |
| `m1`    | `fill = mt5` only: ticks simulated from M1 bars, four points per M1 bar in the same order, as the MT5 Strategy Tester's "1 minute OHLC" mode                                                                                                           |
| `ticks` | `fill = mt5` only: real ticks of the bar in time order                                                                                                                                                                                                 |

When bars of one run used different paths, `path` names the coarsest one (`bar` before `m1` before `ticks`), so a report never claims a finer path than every bar had. `program.fill` still says which fill rules applied; `path` says only how fine the price data inside the bars was.

## 3. Metrics

The metric names and formulas are those of [`ml-and-testing.md`](https://github.com/tradeglot/glot-spec/blob/main/spec/stdlib/ml-and-testing.md) §6.8; this schema only fixes names and types: `netProfit`, `grossProfit`, `grossLoss` (money); `profitFactor`, `winRate`, `avgWinLossRatio`, `expectancyR`, `maxDrawdownPct`, `recoveryFactor`, `sharpe`, `sortino`, `ulcerIndex`, `cagr`, `calmar`, `timeInMarket` (number or `null`); `expectancyMoney`, `avgWin`, `avgLoss`, `maxDrawdown` (money); `trades`, `longestLosingStreak` (integers); `avgHoldingBars` (number). Sharpe and Sortino are `null` below 30 days (§6.8).

## 4. Decided for 1.0

- **`listable` is in the report before anything can be listed.** It costs nothing to compute and shows a developer early what is missing. It is a statement about evidence, never about profit.
- **Money is an object with a decimal string.** A float would round, and an amount without its currency is ambiguous for accounts that are not in USD.
- **A saved report inlines `trades`; over the Engine Protocol they may travel as a frame** (`frames`). A document needs neither: a report without both is valid and shows no trade list.
- **`data.path` names the coarsest path of the run** rather than a count per path, so a report never claims a finer path than every bar had.

## 5. Versions

| Version | Changes                                                                                                                                                                          |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1.1     | Optional `warnings[].count`, `data.defaults` (§2.1) and `data.path` (§2.2). A document that uses any of them writes `schema: "glot-report/1.1"`; otherwise either value is valid |
| 1.0     | First version                                                                                                                                                                    |

1.x only adds optional fields and enum values. A reader written for 1.0 can read a 1.1 document by ignoring the fields it does not know; every reader treats an absent `count` as 1. Changing a field's meaning is a 2.0 change. The validator in this repository also refuses a document that uses a 1.1 field but writes `glot-report/1.0`.
