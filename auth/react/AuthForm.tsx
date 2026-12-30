import type { CSSProperties } from 'react';
import type { AuthFlowOptions } from '../core/flow';
import { DEFAULT_TEXTS, type AuthTexts } from '../core/texts';
import { useAuthFlow } from './useAuthFlow';
import { views } from './views';

export type AuthFormProps = Omit<AuthFlowOptions, 'view'> & {
	className?: string;
	/** Colors, corners and spacing are `--abs-auth-…` variables. Set them here or in your CSS. */
	style?: CSSProperties & Record<`--abs-auth-${string}`, string>;
	/** Your own words, for any or all of them. */
	texts?: Partial<AuthTexts>;
	/** The heading, or `false` when your page has one. */
	title?: string | false;
};
type AuthFormInnerProps = AuthFormProps & Pick<AuthFlowOptions, 'view'>;

const AuthForm = ({
	className,
	style,
	texts,
	title,
	view,
	...options
}: AuthFormInnerProps) => {
	const { flow, state } = useAuthFlow({ ...options, view });
	const words = { ...DEFAULT_TEXTS, ...texts };
	const shown = views[state.view];
	const { badge, colors } = state.offer ?? {};
	const heading =
		title !== undefined && state.view === (view ?? 'sign-in')
			? title
			: words[shown.title];

	return (
		<section
			aria-label={words[shown.title]}
			className={['abs-auth', className].filter(Boolean).join(' ')}
			data-view={state.view}
			style={{
				...(colors && {
					'--abs-auth-chosen-accent': colors.accent,
					'--abs-auth-chosen-on-accent': colors.onAccent
				}),
				...style
			}}
		>
			{heading !== false && <h2>{heading}</h2>}
			<p className="abs-auth-problem" role="alert">
				{state.problem?.message}
			</p>
			<shown.View
				flow={flow}
				key={state.view}
				state={state}
				texts={words}
			/>
			{badge === true && (
				<p className="abs-auth-badge">
					{words.poweredBy}{' '}
					<a href="https://absoluteauth.com">AbsoluteJS</a>
				</p>
			)}
		</section>
	);
};

/** Choose a new password with an emailed code. */
export const ForgotPassword = (props: AuthFormProps) => (
	<AuthForm {...props} view="forgot" />
);
/** Sign in, and from there everything that goes with it. */
export const SignIn = (props: AuthFormProps) => (
	<AuthForm {...props} view="sign-in" />
);
/** Create an account. */
export const SignUp = (props: AuthFormProps) => (
	<AuthForm {...props} view="sign-up" />
);
