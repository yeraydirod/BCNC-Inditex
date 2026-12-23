import { readFileSync, rmSync, globSync, writeFileSync } from 'node:fs';
import { ESLint } from 'eslint';
import tseslint from 'typescript-eslint';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const RULE_ID = 'boundaries/dependencies';

// The layer rule only judges imports that resolve to a real file, and `infrastructure`
// has no files yet. The test provides a throwaway one and removes it afterwards.
const INFRASTRUCTURE_FIXTURE = 'src/modules/podcasts/infrastructure/layer-fixture.ts';

/**
 * Lints `code` as if it lived at `filePath`, using the project's real ESLint config.
 * Type-aware rules are switched off because the virtual file is not on disk, so the
 * TypeScript project service could not parse it. The layer rule does not need types.
 */
async function layerViolations(filePath: string, code: string): Promise<string[]> {
  const eslint = new ESLint({
    cwd: process.cwd(),
    overrideConfig: tseslint.configs.disableTypeChecked,
  });
  const [result] = await eslint.lintText(code, { filePath });
  return (result?.messages ?? []).filter((m) => m.ruleId === RULE_ID).map((m) => m.message);
}

const EXTERNAL_IMPORT_RULE_ID = 'no-restricted-imports';

/** Same as `layerViolations`, but for the ban on external packages in the inner layers. */
async function externalImportViolations(filePath: string, code: string): Promise<string[]> {
  const eslint = new ESLint({
    cwd: process.cwd(),
    overrideConfig: tseslint.configs.disableTypeChecked,
  });
  const [result] = await eslint.lintText(code, { filePath });
  return (result?.messages ?? [])
    .filter((m) => m.ruleId === EXTERNAL_IMPORT_RULE_ID)
    .map((m) => m.message);
}

describe('external packages in the inner layers', () => {
  it.each(['domain', 'application'])('forbids %s from importing a package', async (layer) => {
    const violations = await externalImportViolations(
      `src/modules/podcasts/${layer}/leak.ts`,
      "import { useState } from 'react';\n\nexport const leak = useState;\n",
    );

    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('inner layers');
  });

  it('forbids a scoped package and a Node built-in too', async () => {
    const scoped = await externalImportViolations(
      'src/modules/podcasts/domain/leak.ts',
      "import { QueryClient } from '@tanstack/react-query';\n\nexport const leak = QueryClient;\n",
    );
    const builtin = await externalImportViolations(
      'src/modules/podcasts/application/leak.ts',
      "import { readFileSync } from 'node:fs';\n\nexport const leak = readFileSync;\n",
    );

    expect(scoped).toHaveLength(1);
    expect(builtin).toHaveLength(1);
  });

  it('allows relative and @/ imports', async () => {
    const violations = await externalImportViolations(
      'src/modules/podcasts/application/ok.ts',
      "import { a } from './a';\nimport { b } from '../domain/b';\nimport { c } from '@/modules/podcasts/domain/c';\n\nexport const ok = [a, b, c];\n",
    );

    expect(violations).toEqual([]);
  });

  it('does not restrict infrastructure', async () => {
    const violations = await externalImportViolations(
      'src/modules/podcasts/infrastructure/ok.ts',
      "import { useState } from 'react';\n\nexport const ok = useState;\n",
    );

    expect(violations).toEqual([]);
  });
});

describe('hexagonal layer rules', () => {
  beforeAll(() => {
    writeFileSync(INFRASTRUCTURE_FIXTURE, 'export const run = 1;\n');
  });

  afterAll(() => {
    rmSync(INFRASTRUCTURE_FIXTURE, { force: true });
  });

  it('forbids domain from importing ui, through the @/ alias', async () => {
    const violations = await layerViolations(
      'src/modules/podcasts/domain/leak.ts',
      "import { Header } from '@/shared/ui/Header';\n\nexport const leak = Header;\n",
    );

    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('"domain"');
  });

  it('forbids domain from importing infrastructure, through a relative path', async () => {
    const violations = await layerViolations(
      'src/modules/podcasts/domain/leak.ts',
      "import { run } from '../infrastructure/layer-fixture';\n\nexport const leak = run;\n",
    );

    expect(violations).toHaveLength(1);
  });

  it('forbids ui from importing infrastructure', async () => {
    const violations = await layerViolations(
      'src/modules/podcasts/ui/leak.ts',
      "import { run } from '../infrastructure/layer-fixture';\n\nexport const leak = run;\n",
    );

    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('"ui"');
  });

  it('allows ui to import shared ui', async () => {
    const violations = await layerViolations(
      'src/modules/podcasts/ui/ok.ts',
      "import { Header } from '@/shared/ui/Header';\n\nexport const ok = Header;\n",
    );

    expect(violations).toEqual([]);
  });
});

describe('untrusted HTML', () => {
  it('is inserted only by SafeHtml, which sanitizes it first', () => {
    const offenders = globSync('src/**/*.{ts,tsx}')
      .filter((file) => !file.endsWith('.test.ts') && !file.endsWith('.test.tsx'))
      .filter((file) => readFileSync(file, 'utf8').includes('dangerouslySetInnerHTML'));

    expect(offenders).toEqual(['src/shared/ui/SafeHtml/SafeHtml.tsx']);
  });
});
