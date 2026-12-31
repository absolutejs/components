/** Our stylesheet in the layer Tailwind 4 keeps for components: its classes win over ours,
 *  whichever is loaded first. */
export const writeTailwindStyles = async (path: string) => {
	const styles = await Bun.file('auth/styles.css').text();
	await Bun.write(
		path,
		`@layer theme, base, components, utilities;\n@layer components.absolutejs-auth {\n${styles}}\n`
	);
};
