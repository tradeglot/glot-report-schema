# Changelog

All changes to the glot-report format, its schema and the `@tradeglot/report-schema` validator. The format follows the versioning rule of the [spec](spec/glot-report-1.0.md) §5: 1.x only adds optional fields and enum values.

## Validator 1.0.0 (2026-12)

- glot-report 1.0 and 1.1 are stable. No field or type changed since the drafts; `runContract.inputsHash` is now defined to cover costs, capital, range and split as well as the inputs (spec §1); the open questions of the drafts are answered in the spec, §4.

## 1.1 (2026-12)

- `warnings[].count`: optional integer, at least 1, how many times the warning code fired in the run; absent means 1.
- `data.defaults`: optional map of setting name to string value, the run defaults the engine applied because the caller stated none (spec §2.1). Costs never appear: they have no default.
- `data.path`: optional `bar`, `m1` or `ticks`, the price path inside a bar that the fill model walked (spec §2.2).
- `schema` accepts `glot-report/1.1`; a document that uses any 1.1 field must write it. Every 1.0 document stays valid.
- New example `examples/report-sample-1.1.json`; validator types and tests for the new fields.

## 1.0 (2026-12)

- First version of the format, the JSON Schema, a sample report and the TypeScript validator.
