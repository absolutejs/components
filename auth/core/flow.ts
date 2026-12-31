import {
	askForOffer,
	FAILED,
	sendStep,
	type AuthAnswer,
	type AuthOffer
} from './service';

/** `elsewhere` is for when this page cannot sign anyone in: all it has is the way to the
 *  hosted page. */
export type AuthView =
	| 'code'
	| 'elsewhere'
	| 'forgot'
	| 'password'
	| 'second-step'
	| 'sign-in'
	| 'sign-up';

export type AuthFlowState = {
	/** They are typing a backup code, not one from their authenticator app. */
	backup: boolean;
	busy: boolean;
	email: string;
	/** Where the browser is going, once it is. */
	leavingFor?: string;
	/** Empty until the service has answered. The form can be filled in before that. */
	offer?: AuthOffer;
	/** What to tell the person. `code` says which kind of problem it is. */
	problem?: { code: string; message: string };
	/** What the emailed code is for. */
	purpose: 'reset' | 'sign-up';
	view: AuthView;
};

export type AuthFlowOptions = {
	/** Where your app starts a sign-in. A plain link to it must already work.
	 *  @default '/oauth2/absolutejs/authorization' */
	loginUrl?: string | (() => string | undefined);
	/** Go to an address. @default location.assign */
	navigate?: (url: string) => void;
	view?: 'forgot' | 'sign-in' | 'sign-up';
};

export const DEFAULT_LOGIN_URL = '/oauth2/absolutejs/authorization';

/** One sign-in on one page, without any interface. Every framework's components are drawn
 *  from its state, and so can yours be. */
export const createAuthFlow = ({
	loginUrl,
	navigate = (url) => window.location.assign(url),
	view = 'sign-in'
}: AuthFlowOptions = {}) => {
	const initial: AuthFlowState = {
		backup: false,
		busy: false,
		email: '',
		purpose: 'sign-up',
		view
	};
	const address = () =>
		(typeof loginUrl === 'function' ? loginUrl() : loginUrl) ??
		DEFAULT_LOGIN_URL;
	let state = initial;
	let step = '';
	let asking: Promise<AuthOffer | undefined> | undefined;
	const listeners = new Set<() => void>();
	const change = (next: Partial<AuthFlowState>) => {
		state = { ...state, ...next };
		listeners.forEach((listener) => listener());
	};

	const ask = async () => {
		try {
			const offer = await askForOffer(address());
			change({ email: state.email || offer.email, offer });

			return offer;
		} catch (error) {
			// For whoever builds the page. The person still gets a way to sign in.
			console.warn(
				'[absolutejs] This page cannot sign people in.',
				error
			);
			change({ busy: false, view: 'elsewhere' });

			return undefined;
		}
	};
	/** One request at a time, however many ask. The app remembers one sign-in per browser and
	 *  another tab may have started a later one, so ours is renewed right before every use. */
	const renew = () => {
		asking ??= ask().finally(() => {
			asking = undefined;
		});

		return asking;
	};

	const leave = (url: string) => {
		if (!URL.canParse(url) || !/^https?:$/u.test(new URL(url).protocol)) {
			settle(FAILED);

			return;
		}
		change({ busy: true, leavingFor: url });
		navigate(url);
	};

	const settle = (answer: AuthAnswer) => {
		switch (answer.status) {
			case 'choose_password':
				({ step } = answer);
				change({ busy: false, view: 'password' });
				break;
			case 'code_sent':
				({ step } = answer);
				change({ busy: false, email: answer.email, view: 'code' });
				break;
			case 'company':
			case 'done':
				leave(answer.url);
				break;
			case 'refused':
				change({
					busy: false,
					problem: { code: answer.error, message: answer.message }
				});
				break;
			case 'second_step':
				({ step } = answer);
				change({ backup: false, busy: false, view: 'second-step' });
				break;
		}
	};
	const send = async (name: string, fields: Record<string, string>) => {
		if (state.busy) return;
		change({ busy: true, problem: undefined });
		const offer = await renew();
		if (offer !== undefined) settle(await sendStep(offer, name, fields));
	};

	return {
		/** Check the code that was emailed. */
		checkCode: (code: string) => send('code', { code, step }),
		/** Set the password, once the code was right. This signs them in. */
		choosePassword: (password: string) =>
			send('password', { password, step }),
		/** Email a code to choose a new password with. */
		forgot: (email: string) => {
			change({ email, purpose: 'reset' });

			return send('forgot', { email });
		},
		getState: () => state,
		/** Go to one of the providers, or to the hosted page for a passkey. */
		goTo: async (choice: { provider: string } | 'passkey') => {
			if (state.busy) return;
			change({ busy: true, problem: undefined });
			const offer = await renew();
			if (offer === undefined) return;
			leave(
				(choice === 'passkey'
					? offer.passkeyUrl
					: offer.providers.find(
							({ provider }) => provider === choice.provider
						)?.url) ?? offer.hostedUrl
			);
		},
		/** The way to the hosted page, for when this one cannot. */
		get loginUrl() {
			return address();
		},
		/** Email the code again. */
		resend: () =>
			send(state.purpose === 'reset' ? 'forgot' : 'sign-up', {
				email: state.email
			}),
		secondStep: (code: string) =>
			send('second-step', {
				backup: state.backup ? 'yes' : 'no',
				code,
				step
			}),
		show: (next: 'forgot' | 'sign-in' | 'sign-up') =>
			change({ problem: undefined, view: next }),
		signIn: (email: string, password: string) => {
			// Should the address turn out not to be confirmed, its code finishes the sign-up.
			change({ email, purpose: 'sign-up' });

			return send('sign-in', { email, password });
		},
		signUp: (email: string) => {
			change({ email, purpose: 'sign-up' });

			return send('sign-up', { email });
		},
		/** Ask what this app offers. */
		start: async () => {
			if (state.offer === undefined) await renew();
		},
		/** Keep the email as it is typed, so it follows from one view to the next. */
		setEmail: (email: string) => change({ email }),
		subscribe: (listener: () => void) => {
			listeners.add(listener);

			return () => {
				listeners.delete(listener);
			};
		},
		useBackupCode: (backup: boolean) =>
			change({ backup, problem: undefined })
	};
};
export type AuthFlow = ReturnType<typeof createAuthFlow>;
