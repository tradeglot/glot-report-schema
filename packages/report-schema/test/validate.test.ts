import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { validateReport } from "../src";

const sample = () =>
  JSON.parse(
    readFileSync(new URL("../../../examples/report-sample.json", import.meta.url), "utf8"),
  );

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
