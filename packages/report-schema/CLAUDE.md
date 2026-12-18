# @tradeglot/report-schema

Validates glot-report 1.0 and 1.1 documents: the JSON Schema (`schema/glot-report.schema.json`) plus the listability rule (spec §1 rule 5) and the 1.1 version tag rule (spec §5).

- Public entry: `src/index.ts` (`validateReport`, `listableMissing`, `fieldsSince11`, `warningCount`, `reportSchema`); hand-written types in `src/types.ts`
- Reads the schema from the repository root at run time; the sample reports in `examples/` (1.0 and 1.1) are tested here
- Test: `pnpm --filter @tradeglot/report-schema test`
- Depends on: ajv.
