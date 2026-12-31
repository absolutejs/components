import { AUTH_PARTS, type AuthClassNames } from '../core/parts';
import { DEFAULT_TEXTS, type AuthTexts } from '../core/texts';

const isText = (name: string): name is keyof AuthTexts => name in DEFAULT_TEXTS;

/** Classes from `class-input="…"` and words from `text-sign-in="…"`. */
export const readOptions = (element: Element) => {
	const classNames: AuthClassNames = {};
	AUTH_PARTS.forEach((part) => {
		const value = element.getAttribute(`class-${part}`);
		if (value !== null) classNames[part] = value;
	});
	const texts = { ...DEFAULT_TEXTS };
	Object.keys(DEFAULT_TEXTS)
		.filter(isText)
		.forEach((name) => {
			const attribute = name.replaceAll(/[A-Z]/gu, '-$&').toLowerCase();
			texts[name] =
				element.getAttribute(`text-${attribute}`) ?? texts[name];
		});

	return { classNames, texts };
};

/** A page may be drawn on a server, where there are no elements to extend. */
export const BaseElement: typeof HTMLElement =
	globalThis.HTMLElement ?? class {};
