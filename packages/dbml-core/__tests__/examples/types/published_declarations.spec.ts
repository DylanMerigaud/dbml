import fs from 'fs';
import path from 'path';
import ts from 'typescript';
import { describe, expect, test } from 'vitest';

const packageDir = path.resolve(__dirname, '../../..');
const { files: publishedEntries } = JSON.parse(fs.readFileSync(path.join(packageDir, 'package.json'), 'utf8')) as { files: string[] };

// Only the entries of the "files" field and package.json are in the npm tarball
function isPublished (filePath: string): boolean {
  const relative = path.relative(packageDir, fs.existsSync(filePath) ? fs.realpathSync(filePath) : filePath);
  if (relative.startsWith('..') || path.isAbsolute(relative)) return true;
  if (relative === 'package.json') return true;
  return publishedEntries.some((entry) => relative === entry || relative.startsWith(`${entry}${path.sep}`));
}

function typeCheckAgainstPublishedFiles (source: string): string[] {
  const fileName = path.join(packageDir, '__tests__/examples/types/consumer.mts');
  const options: ts.CompilerOptions = {
    noEmit: true,
    strict: true,
    skipLibCheck: true,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    types: [],
  };
  const host = ts.createCompilerHost(options);
  const { fileExists, readFile, getSourceFile } = host;
  host.fileExists = (f) => (f === fileName || (isPublished(f) && fileExists(f)));
  host.readFile = (f) => (f === fileName ? source : (isPublished(f) ? readFile(f) : undefined));
  host.getSourceFile = (f, languageVersion, onError, shouldCreate) => (f === fileName
    ? ts.createSourceFile(f, source, languageVersion, true)
    : getSourceFile(f, languageVersion, onError, shouldCreate));

  const program = ts.createProgram([fileName], options, host);
  return ts.getPreEmitDiagnostics(program)
    .filter((d) => d.file?.fileName === fileName)
    .map((d) => ts.flattenDiagnosticMessageText(d.messageText, '\n'));
}

describe('@dbml/core - published type declarations', () => {
  test('declarations only import files shipped in the package', () => {
    const typesDir = path.join(packageDir, 'types');
    const declarationFiles = (fs.readdirSync(typesDir, { recursive: true }) as string[])
      .filter((f) => f.endsWith('.d.ts'))
      .map((f) => path.join(typesDir, f));

    const outside = declarationFiles.flatMap((file) => ts.preProcessFile(fs.readFileSync(file, 'utf8'), true, true)
      .importedFiles
      .map(({ fileName }) => fileName)
      .filter((specifier) => specifier.startsWith('.'))
      .filter((specifier) => !isPublished(path.resolve(path.dirname(file), specifier)))
      .map((specifier) => `${path.relative(packageDir, file)}: ${specifier}`));

    expect(outside).toEqual([]);
  });

  test('id and token of parsed models type-check against the shipped declarations', () => {
    const errors = typeCheckAgainstPublishedFiles(`
      import { Parser } from '@dbml/core';

      const database = Parser.parse(\`
        Enum status { active }
        Table t {
          id int [pk, check: \\\`id > 0\\\`]
          s status
          indexes { id }
        }
        Table u { tid int [ref: > t.id] }
      \`, 'dbmlv2');
      const schema = database.schemas[0];
      const table = schema.tables[0];
      const field = table.fields[0];

      const ids: number[] = [
        database.id,
        schema.id,
        table.id,
        field.id,
        field.checks[0].id,
        schema.enums[0].id,
        schema.enums[0].values[0].id,
        table.indexes[0].id,
        table.indexes[0].columns[0].id,
        schema.refs[0].id,
        schema.refs[0].endpoints[0].id,
      ];
      const offsets: number[] = [
        table.token.start.offset,
        field.token.start.offset,
      ];
      console.log(ids, offsets);
    `);

    expect(errors).toEqual([]);
  });
});
