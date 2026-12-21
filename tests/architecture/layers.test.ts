import { rmSync, writeFileSync } from 'node:fs';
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
      "import { Greeting } from '@/shared/ui/Greeting';\n\nexport const leak = Greeting;\n",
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
      "import { Greeting } from '@/shared/ui/Greeting';\n\nexport const ok = Greeting;\n",
    );

    expect(violations).toEqual([]);
  });
});
