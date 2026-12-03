# @tradeglot/report-schema

Validates glot-report 1.0 documents: the JSON Schema (`schema/glot-report.schema.json`) plus the listability rule (spec §1 rule 5).

- Public entry: `src/index.ts` (`validateReport`, `listableMissing`, `reportSchema`); hand-written types in `src/types.ts`
- Reads the schema from the repository root at run time; the sample report in `examples/` is tested here
- Test: `pnpm --filter @tradeglot/report-schema test`
- Depends on: ajv.
