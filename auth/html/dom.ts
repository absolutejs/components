import type { AuthProvider } from '../core/service';

type Attributes = Record<
	string,
	boolean | number | string | ((event: Event) => void) | undefined
>;
const SVG = 'http://www.w3.org/2000/svg';
let marks = 0;

const apply = (made: Element, attributes: Attributes) =>
	Object.entries(attributes).forEach(([name, value]) => {
		if (typeof value === 'function') made.addEventListener(name, value);
		else if (value !== undefined && value !== false)
			made.setAttribute(name, value === true ? '' : `${value}`);
	});

/** Make an element. Text only ever goes in as text. */
export const make = <Name extends keyof HTMLElementTagNameMap>(
	name: Name,
	attributes: Attributes = {},
	...children: (Node | string)[]
) => {
	const made = document.createElement(name);
	apply(made, attributes);
	made.append(...children);

	return made;
};
const draw = (name: string, attributes: Attributes, ...children: Element[]) => {
	const made = document.createElementNS(SVG, name);
	apply(made, attributes);
	made.append(...children);

	return made;
};

/** A provider's mark. An inked one takes the color of the text around it. */
export const makeMark = (icon: AuthProvider['icon'], className: string) => {
	if (icon === null) return [];
	if (!icon.inked)
		return [
			make('img', {
				alt: '',
				class: className,
				height: 20,
				src: icon.url,
				width: 20
			})
		];
	marks += 1;
	const id = `abs-auth-mark-${marks}`;
	const box = { height: 24, width: 24 };

	return [
		draw(
			'svg',
			{
				'aria-hidden': 'true',
				class: className,
				height: 20,
				viewBox: '0 0 24 24',
				width: 20
			},
			draw(
				'mask',
				{ id, style: 'mask-type: alpha' },
				draw('image', { ...box, href: icon.url })
			),
			draw('rect', { ...box, fill: 'currentColor', mask: `url(#${id})` })
		)
	];
};
