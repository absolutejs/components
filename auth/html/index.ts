import { AuthDropdownElement } from './dropdown';
import { ForgotPasswordElement, SignInElement, SignUpElement } from './form';

const ELEMENTS = {
	'abs-auth-dropdown': AuthDropdownElement,
	'abs-forgot-password': ForgotPasswordElement,
	'abs-sign-in': SignInElement,
	'abs-sign-up': SignUpElement
};

declare global {
	interface HTMLElementTagNameMap {
		'abs-auth-dropdown': AuthDropdownElement;
		'abs-forgot-password': InstanceType<typeof ForgotPasswordElement>;
		'abs-sign-in': InstanceType<typeof SignInElement>;
		'abs-sign-up': InstanceType<typeof SignUpElement>;
	}
}

/* Loading this file is all it takes. Forms first: the dropdown opens one. */
if (globalThis.customElements !== undefined)
	Object.entries(ELEMENTS)
		.filter(([name]) => customElements.get(name) === undefined)
		.reverse()
		.forEach(([name, element]) => customElements.define(name, element));

export { AuthDropdownElement } from './dropdown';
export { ForgotPasswordElement, SignInElement, SignUpElement } from './form';
export * from '../core/index';
