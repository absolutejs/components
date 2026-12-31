import type { AuthOffer } from './service';

/** Every part, by the name its class ends with. `input` is `.abs-auth-input`. */
export const AUTH_PARTS = [
	'avatar',
	'badge',
	'button',
	'divider',
	'dropdown',
	'field',
	'form',
	'hint',
	'input',
	'item',
	'label',
	'link',
	'links',
	'mark',
	'menu',
	'note',
	'other',
	'others',
	'panel',
	'person',
	'problem',
	'root',
	'title',
	'trigger'
] as const;
export type AuthPart = (typeof AUTH_PARTS)[number];
/** Your own classes, Tailwind's for example, for any of the parts. */
export type AuthClassNames = Partial<Record<AuthPart, string>>;

export const classOf = (part: AuthPart, classNames: AuthClassNames = {}) =>
	[part === 'root' ? 'abs-auth' : `abs-auth-${part}`, classNames[part]]
		.filter(Boolean)
		.join(' ');

/** The colors chosen for this sign-in, for the stylesheet to start from. */
export const chosenColors = (offer: AuthOffer | undefined) => {
	const colors: Record<string, string> = {};
	if (offer?.colors) {
		colors['--abs-auth-chosen-accent'] = offer.colors.accent;
		colors['--abs-auth-chosen-on-accent'] = offer.colors.onAccent;
	}

	return colors;
};

/** Whoever your app says is signed in. */
export type AuthUser = { email: string; imageUrl?: string; name?: string };

export const initialsOf = ({ email, name }: AuthUser) => {
	const words = name?.trim().split(/\s+/u).filter(Boolean) ?? [];
	const letters =
		words.length > 1 ? [words[0], words.at(-1)] : [words[0] ?? email];

	return letters
		.map((word) => [...(word ?? '')][0] ?? '')
		.join('')
		.toUpperCase();
};

/** Close something once the person clicks or moves outside it, or presses Escape. */
export const closeOnLeave = (
	box: Element,
	close: (reason: 'escape' | 'outside') => void
) => {
	const outside = (event: Event) => {
		if (!event.composedPath().includes(box)) close('outside');
	};
	const escape = ({ key }: KeyboardEvent) => {
		if (key === 'Escape') close('escape');
	};
	document.addEventListener('pointerdown', outside);
	document.addEventListener('focusin', outside);
	document.addEventListener('keydown', escape);

	return () => {
		document.removeEventListener('pointerdown', outside);
		document.removeEventListener('focusin', outside);
		document.removeEventListener('keydown', escape);
	};
};
