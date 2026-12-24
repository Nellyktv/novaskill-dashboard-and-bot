import js from '@eslint/js';
import ts, { type ConfigArray } from 'typescript-eslint';

const IMPORT_NODES = [
  'ImportDeclaration',
  'ExportNamedDeclaration',
  'ExportAllDeclaration',
  'ImportExpression',
  'TSImportType',
  'TSExternalModuleReference',
  'CallExpression[callee.name="require"]',
].join(', ');
// В регулярных выражениях селекторов ESLint слеш пути записывается как \u002f.
const RELATIVE_PREFIX = String.raw`^\.\.?\u002f`;
const IMPORT_SUFFIX = String.raw`\.(tsx?|css|json|woff2?|ttf|otf|eot)$`;
const IMPORT_MESSAGE = 'Укажите расширение .ts или .tsx для относительного импорта.';

const config: ConfigArray = ts.config(
  { ignores: ['**/dist/**', '**/node_modules/**', '**/.local/**'] },
  js.configs.recommended,
  ...ts.configs.recommended,
  {
    files: ['**/*.{js,mjs,cjs,jsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        { selector: 'Program', message: 'Исходники проекта должны быть на TypeScript.' },
      ],
    },
  },
  {
    files: ['**/*.{ts,tsx,mts,cts}'],
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      'no-restricted-syntax': [
        'error',
        'ExportDefaultDeclaration',
        'FunctionDeclaration',
        {
          selector: [
            `:matches(${IMPORT_NODES})`,
            `Literal[value=/${RELATIVE_PREFIX}/]:not([value=/${IMPORT_SUFFIX}/])`,
          ].join(' > '),
          message: IMPORT_MESSAGE,
        },
        {
          selector: [
            'ImportExpression',
            `TemplateLiteral[quasis.0.value.cooked=/${RELATIVE_PREFIX}/]`,
            `TemplateElement[tail=true]:not([value.cooked=/${IMPORT_SUFFIX}/])`,
          ].join(' > '),
          message: IMPORT_MESSAGE,
        },
      ],
    },
  },
);

export { config as default };
