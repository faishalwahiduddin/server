import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';
import tailwindcss from '@tailwindcss/vite';

/**
 * Paths the dev server must not watch. docs/ holds recorded evidence that
 * agents rewrite constantly, and .wrangler/ is Miniflare's local D1/R2 state,
 * written on every query — watching either costs CPU and file handles for
 * files no module imports.
 */
const NOT_APP = [
	'**/docs/**',
	'**/.wrangler/**',
	'**/test-results/**',
	'**/playwright-report/**',
	'**/coverage/**',
	'**/.claude/**'
];

export default defineConfig({
	plugins: [tailwindcss(), sveltekit()],
	server: {
		port: 3036,
		strictPort: true,
		watch: {
			ignored: [...NOT_APP, '**/.svelte-kit/cloudflare/**', '**/.svelte-kit/output/**']
		}
	},
	test: {
		maxWorkers: 4,
		projects: [
			{
				extends: true,
				test: {
					name: 'server',
					include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
					exclude: ['src/**/*.svelte.test.ts'],
					environment: 'node'
				}
			},
			{
				extends: true,
				resolve: { conditions: ['browser'] },
				test: { name: 'client', include: ['src/**/*.svelte.test.ts'], environment: 'jsdom' }
			}
		]
	}
});
