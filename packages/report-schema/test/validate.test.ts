import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fieldsSince11, validateReport, warningCount } from "../src";

const load = (name: string) =>
  JSON.parse(readFileSync(new URL(`../../../examples/${name}`, import.meta.url), "utf8"));
const sample = () => load("report-sample.json");
const sample11 = () => load("report-sample-1.1.json");

describe("validateReport", () => {
  it("accepts the sample report", () => {
    expect(validateReport(sample()).errors).toEqual([]);
  });

  it("refuses a report without out-of-sample results", () => {
    const r = sample();
    delete r.segments.outOfSample;
    expect(validateReport(r).ok).toBe(false);
  });

  it("refuses a report that does not count trials", () => {
    const r = sample();
    delete r.trials;
    expect(validateReport(r).ok).toBe(false);
  });

  it("refuses money as a float", () => {
    const r = sample();
    r.segments.inSample.netProfit = 1250.5;
    expect(validateReport(r).ok).toBe(false);
  });

  it("refuses listable = true when fewer than 3 tests pass", () => {
    const r = sample();
    r.tests = { count: 3, passed: 2 };
    const out = validateReport(r);
    expect(out.ok).toBe(false);
    expect(out.errors).toContain('/listableMissing lacks "tests_min_3"');
  });

  it("accepts a report that is honestly not listable", () => {
    const r = sample();
    delete r.repaintCheck;
    r.listable = false;
    r.listableMissing = ["repaint_check"];
    expect(validateReport(r).errors).toEqual([]);
  });
});

describe("glot-report 1.1 fields", () => {
  it("accepts the 1.1 sample report", () => {
    expect(validateReport(sample11()).errors).toEqual([]);
  });

  it("still accepts a 1.0 document tagged 1.1", () => {
    const r = sample();
    r.schema = "glot-report/1.1";
    expect(validateReport(r).errors).toEqual([]);
  });

  it("refuses 1.1 fields in a document tagged 1.0", () => {
    const r = sample11();
    r.schema = "glot-report/1.0";
    const out = validateReport(r);
    expect(out.ok).toBe(false);
    expect(out.errors).toEqual([
      '/data/path is new in 1.1; schema must be "glot-report/1.1"',
      '/data/defaults is new in 1.1; schema must be "glot-report/1.1"',
      '/warnings/0/count is new in 1.1; schema must be "glot-report/1.1"',
    ]);
  });

  it("refuses an unknown schema version", () => {
    const r = sample11();
    r.schema = "glot-report/1.2";
    expect(validateReport(r).ok).toBe(false);
  });

  it("refuses a warning count below 1 or not an integer", () => {
    for (const count of [0, -1, 1.5, "3"]) {
      const r = sample11();
      r.warnings[0].count = count;
      expect(validateReport(r).ok, String(count)).toBe(false);
    }
  });

  it("treats an absent warning count as 1", () => {
    expect(warningCount({})).toBe(1);
    expect(warningCount({ count: 3 })).toBe(3);
  });

  it("refuses a bar path outside bar, m1, ticks", () => {
    const r = sample11();
    r.data.path = "ohlc";
    expect(validateReport(r).ok).toBe(false);
  });

  it("refuses run defaults that are not strings", () => {
    const r = sample11();
    r.data.defaults.capital = 10000;
    expect(validateReport(r).ok).toBe(false);
  });

  it("refuses run default names outside lower snake case", () => {
    const r = sample11();
    r.data.defaults = { TickSize: "0.01" };
    expect(validateReport(r).ok).toBe(false);
  });

  it("lists the 1.1 fields a report uses", () => {
    expect(fieldsSince11(sample())).toEqual([]);
    expect(fieldsSince11(sample11())).toHaveLength(3);
  });
});
