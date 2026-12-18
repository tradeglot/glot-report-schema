// Hand-written view of the most used report fields (spec/glot-report-1.0.md §2–3, format 1.1).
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

/** Version tag; 1.1 only adds optional fields (spec §5). */
export type ReportVersion = "glot-report/1.0" | "glot-report/1.1";

/** Price path inside a bar that the fill model walked (spec §2.2, 1.1). */
export type BarPath = "bar" | "m1" | "ticks";

/** One warning; `count` (1.1) is how many times the code fired, absent means 1. */
export interface ReportWarning {
  code: string;
  message: string;
  count?: number;
}

export type ListableItem = "out_of_sample" | "trials" | "repaint_check" | "tests_min_3";

export interface GlotReport {
  schema: ReportVersion;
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
    /** 1.1: price path inside a bar (spec §2.2). */
    path?: BarPath;
    /** 1.1: run defaults the engine applied, setting name to value (spec §2.1). */
    defaults?: Record<string, string>;
    [k: string]: unknown;
  };
  costs: { included: boolean; [k: string]: unknown };
  trials: number;
  segments: { inSample: Metrics; outOfSample: Metrics; full?: Metrics };
  repaintCheck?: { status: "pass" | "warn" | "fail"; checkedBars: number; diffs: unknown[] };
  tests?: { count: number; passed: number };
  warnings: ReportWarning[];
  listable: boolean;
  listableMissing: ListableItem[];
  generatedBy: { engineVersion: string; at: number };
  [k: string]: unknown;
}
