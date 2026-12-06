import path from 'path';
import ts from 'typescript';
import { describe, expect, test } from 'vitest';

// Type-checks a consumer file against the published declarations in types/
// (which re-export lib/, so the package must be built first).
describe('@dbml/core - published types', () => {
  test('every element class declares the numeric id it has at runtime', () => {
    const fixture = path.resolve(__dirname, 'element_id.fixture.ts');
    const program = ts.createProgram([fixture], {
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
    });

    const errors = ts.getPreEmitDiagnostics(program)
      .map((d) => ts.flattenDiagnosticMessageText(d.messageText, '\n'));

    expect(errors).toEqual([]);
  });
});
