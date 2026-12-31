import { createAuthFlow, type AuthFlowOptions } from '../core/flow';
import { chosenColors, classOf, type AuthPart } from '../core/parts';
import { describeScreen, valuesOf, type AuthField } from '../core/screen';
import { make, makeMark } from './dom';
import { BaseElement, readOptions } from './options';

let fields = 0;

/** In a way that no class of the page's own can undo. */
const hide = (part: HTMLElement, isHidden: boolean) => {
	part.style.display = isHidden ? 'none' : '';
};

/** Draw a sign-in into an element and keep it up to date. Only what changed is drawn again, so
 *  nothing that is being typed is lost. */
const drawForm = (
	host: HTMLElement,
	view: NonNullable<AuthFlowOptions['view']>
) => {
	const { classNames, texts } = readOptions(host);
	const part = (name: AuthPart) => classOf(name, classNames);
	const heading = host.getAttribute('heading');
	const flow = createAuthFlow({
		loginUrl: host.getAttribute('login-url') ?? undefined,
		navigate: (url) => {
			const leaving = new CustomEvent('abs-auth-leave', {
				bubbles: true,
				cancelable: true,
				detail: { url }
			});
			if (host.dispatchEvent(leaving)) window.location.assign(url);
		},
		view
	});
	const read = () => describeScreen(flow, flow.getState(), texts);

	const title = make('h2', { class: part('title') });
	const problem = make('p', { class: part('problem'), role: 'alert' });
	const note = make('p', { class: part('note') });
	const form = make('form', {
		class: part('form'),
		method: 'post',
		submit: (event) => {
			event.preventDefault();
			read().send(valuesOf(form));
		}
	});
	const link = make('a', { class: part('button') });
	const others = make('div', { class: part('others') });
	const links = make('div', { class: part('links') });
	const badge = make(
		'p',
		{ class: part('badge') },
		`${texts.poweredBy} `,
		make('a', { href: 'https://absoluteauth.com' }, 'AbsoluteJS')
	);

	const drawField = (field: AuthField) => {
		fields += 1;
		const id = `abs-auth-field-${fields}`;
		const { hint, name } = field;
		const input = make('input', {
			'aria-describedby': hint === undefined ? undefined : `${id}-hint`,
			autocomplete: field.autoComplete,
			class: part('input'),
			hidden: field.hidden,
			id,
			input: () => {
				if (name === 'email') flow.setEmail(input.value);
			},
			inputmode: field.inputMode,
			maxlength: field.maxLength,
			minlength: field.minLength,
			name,
			readonly: field.hidden,
			required: true,
			type: field.type
		});
		if (field.hidden) return input;

		return make(
			'div',
			{ class: part('field') },
			make('label', { class: part('label'), for: id }, field.label),
			input,
			...(hint === undefined
				? []
				: [
						make(
							'small',
							{ class: part('hint'), id: `${id}-hint` },
							hint
						)
					])
		);
	};

	const drawn = new Map<Element, string>();
	/** Draw a part again only when what it shows is not what it showed. */
	const redraw = (
		box: Element,
		shown: { key: string }[],
		content: () => (Node | string)[]
	) => {
		const sign = shown.map(({ key }) => key).join('\n');
		if (drawn.get(box) === sign) return false;
		drawn.set(box, sign);
		box.replaceChildren(...content());

		return true;
	};
	let isFirst = true;
	const draw = () => {
		const state = flow.getState();
		const screen = read();
		host.dataset.view = state.view;
		host.setAttribute('aria-label', screen.title);
		Object.entries(chosenColors(state.offer)).forEach(([name, value]) =>
			host.style.setProperty(name, value)
		);
		title.textContent =
			heading !== null && state.view === view ? heading : screen.title;
		hide(title, title.textContent === '');
		problem.textContent = screen.problem ?? '';
		note.textContent = screen.note ?? '';
		hide(note, screen.note === undefined);
		hide(form, screen.href !== undefined);
		hide(link, screen.href === undefined);
		link.textContent = screen.button;
		link.setAttribute('href', screen.href ?? '');
		hide(badge, !screen.badge);
		const hasNewFields = redraw(form, screen.fields, () => [
			...screen.fields.map(drawField),
			make('button', { class: part('button'), type: 'submit' })
		]);
		const email = form.querySelector<HTMLInputElement>('[name="email"]');
		if (email !== null && email.value !== screen.email)
			email.value = screen.email;
		const button = form.querySelector('button');
		if (button !== null) button.textContent = screen.button;
		button?.setAttribute('aria-busy', `${screen.busy}`);
		redraw(others, screen.others, () => [
			make('p', { class: part('divider') }, texts.or),
			...screen.others.map(({ icon, label, press }) =>
				make(
					'button',
					{ class: part('other'), click: press, type: 'button' },
					...makeMark(icon, part('mark')),
					label
				)
			)
		]);
		hide(others, screen.others.length === 0);
		redraw(links, screen.links, () =>
			screen.links.map(({ label, press }) =>
				make(
					'button',
					{ class: part('link'), click: press, type: 'button' },
					label
				)
			)
		);
		hide(links, screen.links.length === 0);
		host.querySelectorAll('button').forEach((each) => {
			each.disabled = screen.busy;
		});
		if (hasNewFields && !isFirst)
			form.querySelector<HTMLInputElement>(
				'input:not([hidden])'
			)?.focus();
		isFirst = false;
	};

	host.classList.add('abs-auth');
	if (classNames.root) host.classList.add(...classNames.root.split(/\s+/u));
	host.setAttribute('role', 'region');
	host.replaceChildren(
		title,
		problem,
		note,
		form,
		link,
		others,
		links,
		badge
	);
	draw();
	void flow.start();

	return flow.subscribe(draw);
};

const createFormElement = (view: NonNullable<AuthFlowOptions['view']>) =>
	class extends BaseElement {
		stop: (() => void) | undefined;
		connectedCallback() {
			this.stop ??= drawForm(this, view);
		}
		disconnectedCallback() {
			// Moving an element also takes it out for a moment: it may be back by now.
			queueMicrotask(() => {
				if (this.isConnected) return;
				this.stop?.();
				this.stop = undefined;
			});
		}
	};

/** `<abs-forgot-password>`: choose a new password with an emailed code. */
export const ForgotPasswordElement = createFormElement('forgot');
/** `<abs-sign-in>`: sign in, and from there everything that goes with it. */
export const SignInElement = createFormElement('sign-in');
/** `<abs-sign-up>`: create an account. */
export const SignUpElement = createFormElement('sign-up');
