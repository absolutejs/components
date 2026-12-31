import { cp, mkdir, readdir, rename, rm } from 'node:fs/promises';
import { writeTailwindStyles } from './tailwindStyles';

/* One file per file, so that every framework's part shares the same engine. */
await rm('dist', { force: true, recursive: true });
await Bun.$`bunx tsc --project tsconfig.build.json`;
await Bun.$`bunx ngc --project tsconfig.angular.json`;
await Bun.$`bunx svelte-package --input auth/svelte --output dist/svelte --tsconfig tsconfig.json`.quiet();
/* It keeps code and types apart. Together, and by the names that every editor finds. */
const move = async (from: string) => {
	const names = await readdir(from);
	await Promise.all(
		names.map((name) =>
			rename(
				`${from}/${name}`,
				`dist/auth/svelte/${name.replace('.d.svelte.ts', '.svelte.d.ts')}`
			)
		)
	);
};
await mkdir('dist/auth/svelte', { recursive: true });
await move('dist/svelte/src');
await move('dist/svelte/types');
await rm('dist/svelte', { recursive: true });
await cp('auth/styles.css', 'dist/auth/styles.css');
await writeTailwindStyles('dist/auth/tailwind.css');
// TypeScript asks for these when a stylesheet is imported.
await Bun.write('dist/auth/styles.css.d.ts', 'export {};\n');
await Bun.write('dist/auth/tailwind.css.d.ts', 'export {};\n');

/* Browsers and Node's own way of finding modules want whole file names. */
const written = [...new Bun.Glob('dist/**/*.{js,ts,svelte}').scanSync('.')];
await Promise.all(
	written.map(async (path) => {
		const text = await Bun.file(path).text();
		const whole = text.replaceAll(
			/((?:from |import\()['"])(\.{1,2}\/[^'"]+?)(\.js|\.svelte)?(?=['"])/gu,
			(_all, start: string, name: string, end = '.js') =>
				// useAuthFlow.svelte.ts is a module, unlike AuthForm.svelte
				`${start}${name}${name.endsWith('/useAuthFlow') && end === '.svelte' ? '.svelte.js' : end}`
		);
		// Frameworks that draw on a server have to know that these run in the browser.
		await Bun.write(
			path,
			path === 'dist/auth/react/index.js'
				? `'use client';\n${whole}`
				: whole
		);
	})
);

/* For a page without a build: one file and nothing to install. */
const { success } = await Bun.build({
	entrypoints: ['auth/html/index.ts'],
	minify: true,
	naming: 'elements.js',
	outdir: 'dist/auth',
	target: 'browser'
});
if (!success) throw new Error('The build failed');
