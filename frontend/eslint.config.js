import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import hooks from 'eslint-plugin-react-hooks';

// Keep the existing TS/TSX lint surface and ignore noncanonical sync copies.
const files = ['**/*.ts', '**/*.tsx'];
export default [
  { ignores: ['dist/**', '**/* [0-9].ts', '**/* [0-9].tsx'] },
  { ...js.configs.recommended, files },
  ...tseslint.configs.recommended.map(config => ({ ...config, files })),
  {
    files,
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.browser, ...globals.node },
    },
    plugins: { 'react-hooks': hooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      // Streaming readers use while (true) with a conditional break.
      'no-constant-condition': ['error', { checkLoops: false }],
    },
  },
  // Retain the existing file-specific exceptions during the tooling migration.
  {
    files: ['src/pages/Dashboard.tsx'],
    rules: {
      '@typescript-eslint/no-unused-vars': 'off',
      'react-hooks/exhaustive-deps': 'off',
    },
  },
  {
    files: ['src/pages/PrivacyPolicy.tsx'],
    rules: { '@typescript-eslint/no-unused-vars': 'off' },
  },
];
