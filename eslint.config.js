import js from '@eslint/js';
import boundaries from 'eslint-plugin-boundaries';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import testingLibrary from 'eslint-plugin-testing-library';
import prettier from 'eslint-config-prettier';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/**
 * Hexagonal layers. Dependencies must always point towards `domain`.
 * The `boundaries/dependencies` rule below enforces this matrix.
 */
const layers = [
  { type: 'app', pattern: 'src/app' },
  { type: 'domain', pattern: 'src/modules/*/domain' },
  { type: 'application', pattern: 'src/modules/*/application' },
  { type: 'infrastructure', pattern: 'src/modules/*/infrastructure' },
  { type: 'ui', pattern: 'src/modules/*/ui' },
  { type: 'shared-infrastructure', pattern: 'src/shared/infrastructure' },
  { type: 'shared-ui', pattern: 'src/shared/ui' },
];

export default tseslint.config(
  {
    ignores: [
      'dist',
      'dist-pages',
      'dist-dev',
      'coverage',
      'playwright-report',
      'test-results',
      'node_modules',
    ],
  },
  {
    linterOptions: { reportUnusedDisableDirectives: 'error' },
  },

  // Base + strict, type-checked TypeScript rules.
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      ecmaVersion: 2023,
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },

  // React.
  reactHooks.configs.flat['recommended-latest'],
  reactRefresh.configs.vite,
  jsxA11y.flatConfigs.strict,

  // Architecture: hexagonal layers.
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { boundaries },
    settings: {
      'boundaries/elements': layers,
      // Without a resolver the plugin cannot follow `@/` aliases or TS extensions,
      // and the layer rule would silently pass.
      'import/resolver': { typescript: { project: './tsconfig.json' } },
    },
    rules: {
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: [
            {
              from: { element: { type: 'app' } },
              allow: { to: { element: { types: layers.map((layer) => layer.type) } } },
            },
            {
              from: { element: { type: 'domain' } },
              allow: { to: { element: { type: 'domain' } } },
            },
            {
              from: { element: { type: 'application' } },
              allow: { to: { element: { types: ['application', 'domain'] } } },
            },
            {
              from: { element: { type: 'infrastructure' } },
              allow: {
                to: { element: { types: ['infrastructure', 'domain', 'shared-infrastructure'] } },
              },
            },
            {
              from: { element: { type: 'ui' } },
              allow: {
                to: { element: { types: ['ui', 'application', 'domain', 'shared-ui'] } },
              },
            },
            {
              from: { element: { type: 'shared-infrastructure' } },
              allow: { to: { element: { type: 'shared-infrastructure' } } },
            },
            {
              from: { element: { type: 'shared-ui' } },
              allow: { to: { element: { type: 'shared-ui' } } },
            },
          ],
        },
      ],
    },
  },

  // The inner layers depend on nothing external: only on each other, through relative or `@/` paths.
  {
    files: ['src/modules/*/domain/**/*.ts', 'src/modules/*/application/**/*.ts'],
    ignores: ['**/*.test.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^(?!\\.{1,2}/|@/)',
              message:
                'The domain and application layers cannot import external packages: they live in the inner layers.',
            },
          ],
        },
      ],
    },
  },

  // Tests: Testing Library rules and node globals.
  {
    files: ['**/*.test.{ts,tsx}', 'tests/**/*.{ts,tsx}'],
    ...testingLibrary.configs['flat/react'],
  },

  // Plain JS config files are not part of the TypeScript project.
  {
    files: ['**/*.js'],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: { globals: globals.node },
  },

  // Must stay last: turns off rules that conflict with Prettier.
  prettier,
);
