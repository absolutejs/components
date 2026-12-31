import type { BunPlugin } from 'bun';
import { compile, compileModule } from 'svelte/compiler';

const plugin: BunPlugin = {
	name: 'svelte',
	setup: (build) => {
		build.onLoad({ filter: /\.svelte$/u }, async ({ path }) => ({
			contents: compile(await Bun.file(path).text(), {
				filename: path,
				generate: 'client'
			}).js.code,
			loader: 'js'
		}));
		build.onLoad({ filter: /\.svelte\.js$/u }, async ({ path }) => ({
			contents: compileModule(await Bun.file(path).text(), {
				filename: path,
				generate: 'client'
			}).js.code,
			loader: 'js'
		}));
	}
};
export default plugin;
