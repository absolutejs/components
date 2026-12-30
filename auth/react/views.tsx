import { useState } from 'react';
import type { AuthView } from '../core/flow';
import { fill } from '../core/texts';
import { OtherWays } from './OtherWays';
import { Field, Form, LinkButton, type ViewProps } from './parts';

type EmailFieldProps = ViewProps & { autoComplete: string };
const EmailField = ({ autoComplete, flow, state, texts }: EmailFieldProps) => (
	<Field
		autoComplete={autoComplete}
		label={texts.email}
		name="email"
		onChange={(event) => flow.setEmail(event.currentTarget.value)}
		type="email"
		value={state.email}
	/>
);

const SignInView = (props: ViewProps) => {
	const { flow, state, texts } = props;

	return (
		<>
			<Form
				busy={state.busy}
				button={texts.signIn}
				onSend={(field) =>
					void flow.signIn(field('email'), field('password'))
				}
			>
				<EmailField {...props} autoComplete="username" />
				<Field
					autoComplete="current-password"
					label={texts.password}
					name="password"
					type="password"
				/>
			</Form>
			<OtherWays {...props} />
			<div className="abs-auth-links">
				{state.offer?.signUps !== false && (
					<LinkButton onClick={() => flow.show('sign-up')}>
						{texts.createAccount}
					</LinkButton>
				)}
				<LinkButton onClick={() => flow.show('forgot')}>
					{texts.forgot}
				</LinkButton>
			</div>
		</>
	);
};

const SignUpView = (props: ViewProps) => {
	const { flow, state, texts } = props;

	return (
		<>
			<Form
				busy={state.busy}
				button={texts.continue}
				onSend={(field) => void flow.signUp(field('email'))}
			>
				<EmailField {...props} autoComplete="email" />
			</Form>
			<OtherWays {...props} />
			<div className="abs-auth-links">
				<LinkButton onClick={() => flow.show('sign-in')}>
					{texts.haveAccount}
				</LinkButton>
			</div>
		</>
	);
};

const ForgotView = (props: ViewProps) => {
	const { flow, state, texts } = props;

	return (
		<>
			<Form
				busy={state.busy}
				button={texts.sendCode}
				onSend={(field) => void flow.forgot(field('email'))}
			>
				<EmailField {...props} autoComplete="username" />
			</Form>
			<div className="abs-auth-links">
				<LinkButton onClick={() => flow.show('sign-in')}>
					{texts.backToSignIn}
				</LinkButton>
			</div>
		</>
	);
};

const CodeView = ({ flow, state, texts }: ViewProps) => (
	<>
		<p>{fill(texts.codeSent, { email: state.email })}</p>
		<Form
			busy={state.busy}
			button={texts.continue}
			onSend={(field) => void flow.checkCode(field('code'))}
		>
			<Field
				autoComplete="one-time-code"
				autoFocus
				inputMode="numeric"
				label={texts.code}
				maxLength={16}
				name="code"
			/>
		</Form>
		<div className="abs-auth-links">
			<LinkButton
				disabled={state.busy}
				onClick={() => void flow.resend()}
			>
				{texts.resend}
			</LinkButton>
			<LinkButton onClick={() => flow.show('sign-in')}>
				{texts.backToSignIn}
			</LinkButton>
		</div>
	</>
);

const PasswordView = ({ flow, state, texts }: ViewProps) => (
	<Form
		busy={state.busy}
		button={texts.continue}
		onSend={(field) => void flow.choosePassword(field('password'))}
	>
		{/* Password managers save the new password under this. */}
		<input
			autoComplete="username"
			hidden
			name="email"
			readOnly
			type="email"
			value={state.email}
		/>
		<Field
			autoComplete="new-password"
			autoFocus
			hint={texts.passwordRule}
			label={texts.newPassword}
			minLength={12}
			name="password"
			type="password"
		/>
	</Form>
);

const SecondStepView = ({ flow, state, texts }: ViewProps) => {
	const [isBackupCode, setIsBackupCode] = useState(false);

	return (
		<>
			<Form
				busy={state.busy}
				button={texts.continue}
				onSend={(field) =>
					void flow.secondStep(field('code'), isBackupCode)
				}
			>
				<Field
					autoComplete={isBackupCode ? 'off' : 'one-time-code'}
					autoFocus
					inputMode={isBackupCode ? 'text' : 'numeric'}
					key={isBackupCode ? 'backup' : 'app'}
					label={isBackupCode ? texts.backupCode : texts.secondStep}
					maxLength={64}
					name="code"
				/>
			</Form>
			<div className="abs-auth-links">
				<LinkButton onClick={() => setIsBackupCode(!isBackupCode)}>
					{isBackupCode
						? texts.useAuthenticator
						: texts.useBackupCode}
				</LinkButton>
				<LinkButton onClick={() => flow.show('sign-in')}>
					{texts.backToSignIn}
				</LinkButton>
			</div>
		</>
	);
};

const ElsewhereView = ({ flow, texts }: ViewProps) => (
	<a className="abs-auth-button" href={flow.loginUrl}>
		{texts.continue}
	</a>
);

export const views = {
	code: { title: 'checkEmail', View: CodeView },
	elsewhere: { title: 'signIn', View: ElsewhereView },
	forgot: { title: 'resetPassword', View: ForgotView },
	password: { title: 'choosePassword', View: PasswordView },
	'second-step': { title: 'enterCode', View: SecondStepView },
	'sign-in': { title: 'signIn', View: SignInView },
	'sign-up': { title: 'createAccount', View: SignUpView }
} as const satisfies Record<AuthView, object>;
