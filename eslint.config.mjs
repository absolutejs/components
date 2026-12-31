import eslintComments from '@eslint-community/eslint-plugin-eslint-comments';
import pluginJs from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import { defineConfig } from 'eslint/config';
import absolute from 'eslint-plugin-absolute';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default defineConfig([
	{ ignores: ['registry/**', 'dist/**', 'node_modules/**'] },
	{
		// Exceptions belong in this file, narrow and explained, never in the code.
		linterOptions: {
			noInlineConfig: true,
			reportUnusedDisableDirectives: 'error'
		}
	},
	pluginJs.configs.recommended,
	...tseslint.configs.recommended,
	{
		files: ['**/*.{mjs,ts,tsx}'],
		plugins: {
			'@stylistic': stylistic,
			absolute,
			'eslint-comments': eslintComments
		},
		rules: {
			'@stylistic/padding-line-between-statements': [
				'error',
				{ blankLine: 'always', next: 'return', prev: '*' }
			],
			'@typescript-eslint/ban-ts-comment': [
				'error',
				{
					'ts-check': true,
					'ts-expect-error': true,
					'ts-ignore': true,
					'ts-nocheck': true
				}
			],
			'eslint-comments/no-use': 'error'
		}
	},
	{
		files: ['**/*.{ts,tsx}'],
		languageOptions: { parserOptions: { project: './tsconfig.json' } },
		rules: {
			'@typescript-eslint/no-floating-promises': 'error',
			'@typescript-eslint/no-misused-promises': 'error'
		}
	},
	{
		files: ['**/*.tsx'],
		plugins: { 'react-hooks': reactHooks },
		rules: {
			'react-hooks/exhaustive-deps': 'error',
			'react-hooks/rules-of-hooks': 'error'
		}
	},
	{
		files: ['**/*.{ts,tsx}'],
		rules: {
			'absolute/no-explicit-return-type': 'error',
			'absolute/no-inline-prop-types': 'error'
		}
	}
]);
