import { cp, rm } from 'node:fs/promises';

/* React's own bundlers have to know that these run in the browser. */
const entries = [
	{ banner: '', path: 'auth/core/index.ts' },
	{ banner: '"use client";', path: 'auth/react/index.ts' }
];

await rm('dist', { force: true, recursive: true });
const built = await Promise.all(
	entries.map(({ banner, path }) =>
		Bun.build({
			banner,
			entrypoints: [path],
			format: 'esm',
			outdir: 'dist',
			packages: 'external',
			root: '.',
			target: 'browser',
			define: { 'process.env.NODE_ENV': '"production"' }
		})
	)
);
if (built.some(({ success }) => !success)) throw new Error('The build failed');
await cp('auth/styles.css', 'dist/auth/styles.css');
const types =
	await Bun.$`bunx tsc --noEmit false --emitDeclarationOnly --outDir dist --rootDir . --project tsconfig.build.json`;
if (types.exitCode !== 0) throw new Error('The types were not written');
/* Node's own way of finding modules wants whole file names. */
const written = [...new Bun.Glob('dist/**/*.d.ts').scanSync('.')];
await Promise.all(
	written.map(async (path) => {
		const text = await Bun.file(path).text();
		await Bun.write(
			path,
			text.replaceAll(/(from ')(\.{1,2}\/[^']+)(?<!\.js)'/gu, "$1$2.js'")
		);
	})
);
