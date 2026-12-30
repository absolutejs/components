/** Everything the components say. Pass your own to translate or reword them. */
export const DEFAULT_TEXTS = {
	backToSignIn: 'Back to sign in',
	backupCode: 'Backup code',
	checkEmail: 'Check your email',
	choosePassword: 'Choose a password',
	code: 'Code',
	codeSent: 'We sent a code to {email}.',
	continue: 'Continue',
	continueWith: 'Continue with {provider}',
	createAccount: 'Create an account',
	email: 'Email',
	enterCode: 'Enter your code',
	forgot: 'Forgot password?',
	haveAccount: 'I already have an account',
	newPassword: 'New password',
	or: 'or',
	passkey: 'Sign in with a passkey',
	password: 'Password',
	passwordRule: '12 characters or more',
	poweredBy: 'Powered by',
	resend: 'Send a new code',
	resetPassword: 'Reset your password',
	secondStep: 'Code from your authenticator app',
	sendCode: 'Send code',
	signIn: 'Sign in',
	signOut: 'Sign out',
	useAuthenticator: 'Use your authenticator app',
	useBackupCode: 'Use a backup code'
};
export type AuthTexts = typeof DEFAULT_TEXTS;

export const fill = (text: string, values: Record<string, string>) =>
	text.replaceAll(
		/\{(\w+)\}/gu,
		(whole, name: string) => values[name] ?? whole
	);
