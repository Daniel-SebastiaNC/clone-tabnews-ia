import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import vitest from '@vitest/eslint-plugin';
import prettier from 'eslint-config-prettier/flat';

const eslintConfig = defineConfig([
  js.configs.recommended,
  ...nextVitals,
  {
    files: ['tests/**', '**/*.test.{js,jsx,mjs,cjs}'],
    ...vitest.configs.recommended,
  },
  {
    files: ['tests/**', '**/*.test.{js,jsx,mjs,cjs}'],
    rules: {
      'vitest/no-restricted-vi-methods': [
        'error',
        {
          mock: 'Mocks são proibidos: use servidor e banco reais.',
          doMock: 'Mocks são proibidos: use servidor e banco reais.',
          fn: 'Mocks são proibidos: use servidor e banco reais.',
          spyOn: 'Mocks são proibidos: use servidor e banco reais.',
          mocked: 'Mocks são proibidos: use servidor e banco reais.',
          stubGlobal: 'Mocks são proibidos: use servidor e banco reais.',
        },
      ],
    },
  },
  prettier,
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts']),
]);

export default eslintConfig;
