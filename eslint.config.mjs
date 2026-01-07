// eslint.config.mjs
import js from '@eslint/js';
import pluginReact from 'eslint-plugin-react';
import pluginReactHooks from 'eslint-plugin-react-hooks';
import pluginReactRefresh from 'eslint-plugin-react-refresh';
import pluginReactCompiler from 'eslint-plugin-react-compiler';
import prettier from 'eslint-plugin-prettier'; // ✅ this was missing
import { FlatCompat } from '@eslint/eslintrc';

// Initialize compatibility helper for legacy extends
const compat = new FlatCompat({
	baseDirectory: import.meta.dirname
});

export default [
	// Base ESLint recommended
	js.configs.recommended,

	// Legacy React configs through compat bridge
	...compat.extends('plugin:react/recommended'),
	...compat.extends('plugin:react-hooks/recommended'),

	// -----------------------------------------------------------------
	// 🔧 Main configuration
	// -----------------------------------------------------------------
	{
		files: ['**/*.{js,jsx}'],
		ignores: ['dist', '.eslintrc.cjs'],
		languageOptions: {
			ecmaVersion: 2021,
			sourceType: 'module'
		},
		plugins: {
			prettier, // ✅ imported above
			react: pluginReact,
			'react-hooks': pluginReactHooks,
			'react-refresh': pluginReactRefresh,
			'react-compiler': pluginReactCompiler
		},
		settings: { react: { version: 'detect' } },

		rules: {
			// 🪄 Prettier integration — enables formatting fixes
			'prettier/prettier': [
				'error',
				{
					singleQuote: true,
					useTabs: true,
					tabWidth: 1,
					trailingComma: 'none',
					bracketSpacing: true,
					endOfLine: 'auto'
				}
			],

			// 🧩 Key stylistic rules not covered by Prettier
			quotes: ['error', 'single', { avoidEscape: true }],
			semi: ['error', 'always'],
			indent: ['error', 'tab', { ignoredNodes: ['TemplateLiteral'] }],
			'comma-dangle': ['error', 'never'],
			'object-curly-spacing': ['error', 'always'],
			'object-curly-newline': [
				'error',
				{
					ObjectExpression: {
						multiline: true,
						minProperties: 2,
						consistent: true
					},
					ObjectPattern: {
						multiline: false
					},
					ImportDeclaration: { multiline: false },
					ExportDeclaration: { multiline: false }
				}
			],
			'arrow-parens': ['error', 'as-needed'],
			'max-len': ['error', { code: 100, tabWidth: 1 }],
			'no-multiple-empty-lines': ['error', { max: 1 }],
			'no-trailing-spaces': 'error',
			'eol-last': ['error', 'always'],

			// 🧠 React + hooks
			'react/jsx-no-target-blank': 'off',
			'react-refresh/only-export-components': [
				'warn',
				{ allowConstantExport: true }
			],
			'react-hooks/exhaustive-deps': 'off',
			'react-compiler/react-compiler': 'error'
		}
	},

	// -----------------------------------------------------------------
	// 🧩 Transpiled output relaxation rules
	// -----------------------------------------------------------------
	{
		files: ['transpiled/**/*.jsx'],
		rules: {
			'no-unused-vars': 'off',
			'react/prop-types': 'off',
			'react/react-in-jsx-scope': 'off'
		}
	}
];
