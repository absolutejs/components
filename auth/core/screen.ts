import type { AuthFlow, AuthFlowState } from './flow';
import type { AuthProvider } from './service';
import { fill, type AuthTexts } from './texts';

export type AuthField = {
	autoComplete:
		| 'current-password'
		| 'email'
		| 'new-password'
		| 'off'
		| 'one-time-code'
		| 'username';
	/** It is the one thing to fill in, so it takes the cursor. */
	focus: boolean;
	/** For password managers only: it is not shown. */
	hidden: boolean;
	hint?: string;
	inputMode: 'email' | 'numeric' | 'text';
	/** Tells one field from another across screens. */
	key: string;
	label: string;
	maxLength?: number;
	minLength?: number;
	name: 'code' | 'email' | 'password';
	type: 'email' | 'password' | 'text';
};
export type AuthOther = {
	icon: AuthProvider['icon'];
	key: string;
	label: string;
	press: () => void;
};
export type AuthLink = { key: string; label: string; press: () => void };
export type AuthValues = Partial<Record<AuthField['name'], string>>;

/** What to show right now. Every framework's components draw exactly this. */
export type AuthScreen = {
	badge: boolean;
	busy: boolean;
	button: string;
	email: string;
	fields: AuthField[];
	/** Instead of a form: the way to the hosted page. */
	href?: string;
	links: AuthLink[];
	note?: string;
	others: AuthOther[];
	problem?: string;
	send: (values: AuthValues) => void;
	title: string;
};

const field = (
	shown: Pick<AuthField, 'autoComplete' | 'key' | 'label' | 'name'> &
		Partial<AuthField>
) => {
	const complete: AuthField = {
		focus: false,
		hidden: false,
		inputMode: 'text',
		type: 'text',
		...shown
	};

	return complete;
};

/** Turn where a sign-in is into what to show. */
export const describeScreen = (
	flow: AuthFlow,
	state: AuthFlowState,
	texts: AuthTexts
) => {
	const { busy, email, offer, view } = state;
	const emailField = (autoComplete: 'email' | 'username') =>
		field({
			autoComplete,
			inputMode: 'email',
			key: 'email',
			label: texts.email,
			name: 'email',
			type: 'email'
		});
	const link = (label: string, press: () => void) => ({
		key: label,
		label,
		press
	});
	const back = link(texts.backToSignIn, () => flow.show('sign-in'));
	const others = () => {
		const shown = (offer?.providers ?? []).map(
			({ icon, label, provider }) => ({
				icon,
				key: provider,
				label: fill(texts.continueWith, { provider: label }),
				press: () => void flow.goTo({ provider })
			})
		);
		if (view === 'sign-in' && offer?.passkeyUrl != null)
			return [
				...shown,
				{
					icon: null,
					key: 'passkey',
					label: texts.passkey,
					press: () => void flow.goTo('passkey')
				}
			];

		return shown;
	};
	const base = {
		badge: offer?.badge === true,
		busy,
		button: texts.continue,
		email,
		fields: [],
		links: [],
		others: [],
		problem: state.problem?.message
	};

	const screens: Record<AuthFlowState['view'], () => AuthScreen> = {
		code: () => ({
			...base,
			fields: [
				field({
					autoComplete: 'one-time-code',
					focus: true,
					inputMode: 'numeric',
					key: 'code',
					label: texts.code,
					maxLength: 16,
					name: 'code'
				})
			],
			links: [link(texts.resend, () => void flow.resend()), back],
			note: fill(texts.codeSent, { email }),
			send: ({ code = '' }) => void flow.checkCode(code),
			title: texts.checkEmail
		}),
		elsewhere: () => ({
			...base,
			href: flow.loginUrl,
			send: () => undefined,
			title: texts.signIn
		}),
		forgot: () => ({
			...base,
			button: texts.sendCode,
			fields: [emailField('username')],
			links: [back],
			send: (values) => void flow.forgot(values.email ?? ''),
			title: texts.resetPassword
		}),
		password: () => ({
			...base,
			fields: [
				{ ...emailField('username'), hidden: true },
				field({
					autoComplete: 'new-password',
					focus: true,
					hint: texts.passwordRule,
					key: 'new-password',
					label: texts.newPassword,
					minLength: 12,
					name: 'password',
					type: 'password'
				})
			],
			send: ({ password = '' }) => void flow.choosePassword(password),
			title: texts.choosePassword
		}),
		'second-step': () => ({
			...base,
			fields: [
				field({
					autoComplete: state.backup ? 'off' : 'one-time-code',
					focus: true,
					inputMode: state.backup ? 'text' : 'numeric',
					key: state.backup ? 'backup-code' : 'app-code',
					label: state.backup ? texts.backupCode : texts.secondStep,
					maxLength: 64,
					name: 'code'
				})
			],
			links: [
				link(
					state.backup ? texts.useAuthenticator : texts.useBackupCode,
					() => flow.useBackupCode(!state.backup)
				),
				back
			],
			send: ({ code = '' }) => void flow.secondStep(code),
			title: texts.enterCode
		}),
		'sign-in': () => ({
			...base,
			button: texts.signIn,
			fields: [
				emailField('username'),
				field({
					autoComplete: 'current-password',
					key: 'password',
					label: texts.password,
					name: 'password',
					type: 'password'
				})
			],
			links: [
				...(offer?.signUps === false
					? []
					: [link(texts.createAccount, () => flow.show('sign-up'))]),
				link(texts.forgot, () => flow.show('forgot'))
			],
			others: others(),
			send: (values) =>
				void flow.signIn(values.email ?? '', values.password ?? ''),
			title: texts.signIn
		}),
		'sign-up': () => ({
			...base,
			fields: [emailField('email')],
			links: [link(texts.haveAccount, () => flow.show('sign-in'))],
			others: others(),
			send: (values) => void flow.signUp(values.email ?? ''),
			title: texts.createAccount
		})
	};

	return screens[view]();
};

/** What a form holds, for `screen.send`. */
export const valuesOf = (form: HTMLFormElement) => {
	const data = new FormData(form);
	const read = (name: AuthField['name']) => {
		const value = data.get(name);

		return typeof value === 'string' ? value : undefined;
	};
	const values: AuthValues = {
		code: read('code'),
		email: read('email'),
		password: read('password')
	};

	return values;
};
