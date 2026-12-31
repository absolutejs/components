import {
	classOf,
	closeOnLeave,
	initialsOf,
	type AuthPart,
	type AuthUser
} from '../core/parts';
import { make } from './dom';
import { BaseElement, readOptions } from './options';

const ITEMS = 'data-abs-items';
let dropdowns = 0;

const readUser = (host: Element) => {
	const email = host.getAttribute('user-email');
	if (!email) return undefined;
	const user: AuthUser = {
		email,
		imageUrl: host.getAttribute('user-image-url') || undefined,
		name: host.getAttribute('user-name') || undefined
	};

	return user;
};

/** Ask the page to end the session, or end it at `sign-out-url`. */
const signOut = async (host: Element) => {
	const url = host.getAttribute('sign-out-url');
	const asked = new CustomEvent('abs-sign-out', {
		bubbles: true,
		cancelable: true
	});
	if (!host.dispatchEvent(asked) || url === null) return;
	const response = await fetch(url, { method: 'DELETE' });
	if (response.ok) window.location.reload();
};

const drawDropdown = (host: HTMLElement, items: Element[]) => {
	const { classNames, texts } = readOptions(host);
	const part = (name: AuthPart) => classOf(name, classNames);
	const user = readUser(host);
	dropdowns += 1;
	const id = `abs-auth-dropdown-${dropdowns}`;
	const panel = make('div', {
		class: part(user === undefined ? 'panel' : 'menu'),
		id,
		style: 'display: none'
	});
	const toggle = make(
		'button',
		{
			'aria-controls': id,
			'aria-expanded': 'false',
			'aria-label': user?.name ?? user?.email,
			class: part(user === undefined ? 'trigger' : 'avatar'),
			type: 'button'
		},
		user === undefined ? texts.signIn : initialsOf(user)
	);
	if (user?.imageUrl !== undefined)
		toggle.replaceChildren(make('img', { alt: '', src: user.imageUrl }));

	const fillPanel = () => {
		if (user === undefined) {
			const form = make('abs-sign-in');
			[...host.attributes]
				.filter(({ name }) =>
					/^(?:class-|text-|heading$|login-url$)/u.test(name)
				)
				.forEach(({ name, value }) => form.setAttribute(name, value));
			panel.append(form);

			return;
		}
		items.forEach((item) =>
			item.classList.add(...part('item').split(/\s+/u))
		);
		panel.append(
			make(
				'p',
				{ class: part('person') },
				...(user.name === undefined
					? []
					: [make('strong', {}, user.name)]),
				make('span', {}, user.email)
			),
			make(
				'div',
				{ [ITEMS]: true, style: 'display: contents' },
				...items
			),
			make(
				'button',
				{
					class: part('item'),
					click: () => void signOut(host),
					type: 'button'
				},
				texts.signOut
			)
		);
	};
	let stopWaiting: (() => void) | undefined;
	const show = (isOpen: boolean) => {
		stopWaiting?.();
		stopWaiting = undefined;
		toggle.setAttribute('aria-expanded', `${isOpen}`);
		panel.style.display = isOpen ? '' : 'none';
		if (!isOpen) return;
		if (user === undefined) {
			if (!panel.hasChildNodes()) fillPanel();
			panel.querySelector<HTMLElement>('input:not([hidden])')?.focus();
		}
		stopWaiting = closeOnLeave(host, (reason) => {
			show(false);
			if (reason === 'escape') toggle.focus();
		});
	};
	// The items are the page's own, so they stay in it while the menu is closed.
	if (user !== undefined) fillPanel();
	toggle.addEventListener('click', () => show(stopWaiting === undefined));
	host.classList.add('abs-auth-dropdown');
	if (classNames.dropdown)
		host.classList.add(...classNames.dropdown.split(/\s+/u));
	host.replaceChildren(toggle, panel);

	return () => stopWaiting?.();
};

/** `<abs-auth-dropdown>`: one place in your header. A sign-in button that opens the form, and
 *  with a `user-email`, their picture and a menu of what is inside the element. */
export class AuthDropdownElement extends BaseElement {
	static observedAttributes = ['user-email', 'user-image-url', 'user-name'];
	items: Element[] | undefined;
	stop: (() => void) | undefined;

	attributeChangedCallback(_name: string, before: string, after: string) {
		if (this.stop === undefined || before === after) return;
		this.stop();
		this.stop = drawDropdown(this, this.items ?? []);
	}
	connectedCallback() {
		// A page kept in history comes back already drawn, with the items inside.
		this.items ??= [...(this.querySelector(`[${ITEMS}]`) ?? this).children];
		this.stop ??= drawDropdown(this, this.items);
	}
	disconnectedCallback() {
		this.stop?.();
	}
}
