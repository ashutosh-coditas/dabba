import tseslint from 'typescript-eslint';

/**
 * Shared ESLint preset for Dabba.
 * Module boundary: code in apps/api/src/modules may import another module only through
 * its public index, using the alias `@modules/<name>`. Deep imports are errors.
 */
export const base = tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/build/**',
      '**/.next/**',
      '**/.turbo/**',
      '**/coverage/**',
      '**/generated/**',
    ],
  },
  ...tseslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  {
    // NestJS dependency injection needs constructor parameter types as real (runtime) imports.
    files: ['apps/api/**/*.ts'],
    rules: { '@typescript-eslint/consistent-type-imports': 'off' },
  },
  {
    files: ['apps/api/src/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@modules/*/*'],
              message: 'Import other modules only through their public index: @modules/<name>.',
            },
          ],
        },
      ],
    },
  },
);

export default base;
