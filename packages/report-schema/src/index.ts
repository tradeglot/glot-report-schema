// Validates a glot-report 1.0 or 1.1 document: the JSON Schema plus the rules a schema cannot
// express (spec §1 rule 5, listability; spec §5, 1.1 fields need the 1.1 tag).
import { readFileSync } from "node:fs";
import { Ajv2020 } from "ajv/dist/2020.js";
import type { GlotReport, ListableItem } from "./types";

export type * from "./types";

/** The parsed report schema. */
export const reportSchema = JSON.parse(
  readFileSync(new URL("../../../schema/glot-report.schema.json", import.meta.url), "utf8"),
) as Record<string, unknown>;

const validateSchema = new Ajv2020({ allErrors: true, strict: false }).compile(reportSchema);

export interface CheckResult {
  ok: boolean;
  errors: string[];
}

/** What a report lacks before it could be listed, recomputed from its content. */
export function listableMissing(report: GlotReport): ListableItem[] {
  const missing: ListableItem[] = [];
  if (!report.repaintCheck) missing.push("repaint_check");
  if (!report.tests || report.tests.passed < 3) missing.push("tests_min_3");
  return missing;
}

/** Paths of the fields added in 1.1 that the report uses (spec §5). */
export function fieldsSince11(report: GlotReport): string[] {
  const used: string[] = [];
  if (report.data.path !== undefined) used.push("/data/path");
  if (report.data.defaults !== undefined) used.push("/data/defaults");
  report.warnings.forEach((w, i) => {
    if (w.count !== undefined) used.push(`/warnings/${i}/count`);
  });
  return used;
}

/** How many times a warning fired: `count`, or 1 when absent (spec §2). */
export function warningCount(w: { count?: number }): number {
  return w.count ?? 1;
}

/** Checks the schema first; when it passes, checks that `listable` matches the content. */
export function validateReport(doc: unknown): CheckResult {
  if (!validateSchema(doc)) {
    const errors = (validateSchema.errors ?? []).map(
      (e) => `${e.instancePath || "/"} ${e.message ?? ""}`,
    );
    return { ok: false, errors };
  }
  const report = doc as GlotReport;
  const errors: string[] = [];
  if (report.schema === "glot-report/1.0") {
    for (const path of fieldsSince11(report)) {
      errors.push(`${path} is new in 1.1; schema must be "glot-report/1.1"`);
    }
  }
  const expected = listableMissing(report);
  for (const item of expected) {
    if (!report.listableMissing.includes(item)) errors.push(`/listableMissing lacks "${item}"`);
  }
  if (report.listable && report.listableMissing.length > 0) {
    errors.push("/listable is true but listableMissing is not empty");
  }
  if (!report.listable && report.listableMissing.length === 0) {
    errors.push("/listable is false but listableMissing names nothing");
  }
  return { ok: errors.length === 0, errors };
}
