// Hand-written view of the most used report fields (spec/glot-report-1.0.md §2–3).
// The JSON Schema is the source of truth; validate before trusting these types.

/** Exact money: a decimal string with the currency's minor units. */
export interface Money {
  amount: string;
  currency: string;
}

/** A ratio; `null` is `na` (for example profit factor with no losing trade). */
export type Ratio = number | null;

export interface Metrics {
  netProfit: Money;
  grossProfit: Money;
  grossLoss: Money;
  profitFactor: Ratio;
  winRate: Ratio;
  maxDrawdown: Money;
  maxDrawdownPct: Ratio;
  trades: number;
  sharpe: Ratio;
  sortino: Ratio;
  [metric: string]: unknown;
}

export type ListableItem = "out_of_sample" | "trials" | "repaint_check" | "tests_min_3";

export interface GlotReport {
  schema: "glot-report/1.0";
  runContract: {
    packageHash: string;
    compilerVersion: string;
    inputsHash: string;
    datasetHash: string;
    seed: number;
  };
  program: { name: string; kind: string; [k: string]: unknown };
  data: {
    dataset: string;
    license: string;
    symbol: string;
    timeframe: string;
    [k: string]: unknown;
  };
  costs: { included: boolean; [k: string]: unknown };
  trials: number;
  segments: { inSample: Metrics; outOfSample: Metrics; full?: Metrics };
  repaintCheck?: { status: "pass" | "warn" | "fail"; checkedBars: number; diffs: unknown[] };
  tests?: { count: number; passed: number };
  warnings: { code: string; message: string }[];
  listable: boolean;
  listableMissing: ListableItem[];
  generatedBy: { engineVersion: string; at: number };
  [k: string]: unknown;
}
