import type { Snippet } from 'svelte';
import type { AuthClassNames, AuthUser } from '../core/parts';
import type { AuthTexts } from '../core/texts';

export type AuthFormProps = {
	class?: string;
	/** Your own classes, Tailwind's for example, for any of the parts. */
	classNames?: AuthClassNames;
	/** Where your app starts a sign-in. */
	loginUrl?: string;
	navigate?: (url: string) => void;
	style?: string;
	/** Your own words, for any or all of them. */
	texts?: Partial<AuthTexts>;
	/** The heading, or `false` when your page has one. */
	title?: string | false;
};
export type UserButtonProps = {
	/** More for the menu. */
	children?: Snippet;
	class?: string;
	/** Your own classes, Tailwind's for example, for any of the parts. */
	classNames?: AuthClassNames;
	/** Your own pages about the account. */
	links?: { href: string; label: string }[];
	/** End your app's session. */
	onSignOut: () => Promise<unknown> | void;
	/** Your own words, for any or all of them. */
	texts?: Partial<AuthTexts>;
	/** Whoever your app says is signed in. */
	user: AuthUser;
};
export type AuthDropdownProps = Omit<AuthFormProps, 'style'> &
	Omit<UserButtonProps, 'user'> & {
		/** Whoever your app says is signed in, `null` for nobody. Leave it out while you do not
		 *  know yet, and nothing shows. */
		user: AuthUser | null | undefined;
	};
