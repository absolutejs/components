import { DEFAULT_LOGIN_URL, type AuthFlow, type AuthFlowState } from './flow';
import type { AuthOffer } from './service';

/** A sign-in for a style guide or a test. It moves from step to step like a real one, and
 *  nothing that is typed goes anywhere. `onSignedIn` is called at the end. */
export const createPreviewFlow = (
	offer: Partial<AuthOffer> = {},
	onSignedIn: (email: string) => void = () => undefined
) => {
	const initial: AuthFlowState = {
		backup: false,
		busy: false,
		email: '',
		offer: {
			attempt: '',
			badge: false,
			colors: null,
			email: '',
			hostedUrl: '',
			name: 'Preview',
			passkeyUrl: null,
			providers: [],
			service: '',
			signUps: true,
			...offer
		},
		purpose: 'sign-up',
		view: 'sign-in'
	};
	let state = initial;
	const listeners = new Set<() => void>();
	const change = async (next: Partial<AuthFlowState>) => {
		state = { ...state, problem: undefined, ...next };
		listeners.forEach((listener) => listener());
	};
	const only = () =>
		change({
			problem: { code: 'preview', message: 'This is only a preview.' }
		});
	const end = async () => {
		const { email } = state;
		await change({ email: '', view: 'sign-in' });
		onSignedIn(email);
	};
	const flow: AuthFlow = {
		checkCode: () => change({ view: 'password' }),
		choosePassword: end,
		forgot: (email) => change({ email, purpose: 'reset', view: 'code' }),
		getState: () => state,
		goTo: only,
		loginUrl: DEFAULT_LOGIN_URL,
		resend: () => change({}),
		secondStep: end,
		setEmail: (email) => void change({ email }),
		show: (view) => void change({ view }),
		signIn: async (email) => {
			await change({ email });
			await end();
		},
		signUp: (email) => change({ email, purpose: 'sign-up', view: 'code' }),
		start: async () => undefined,
		subscribe: (listener) => {
			listeners.add(listener);

			return () => {
				listeners.delete(listener);
			};
		},
		useBackupCode: (backup) => void change({ backup })
	};

	return flow;
};
