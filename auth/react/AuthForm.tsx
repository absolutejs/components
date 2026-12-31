import type { CSSProperties, FormEvent } from 'react';
import type { AuthFlowOptions } from '../core/flow';
import { chosenColors, classOf, type AuthClassNames } from '../core/parts';
import { valuesOf } from '../core/screen';
import { DEFAULT_TEXTS } from '../core/texts';
import { Field } from './Field';
import { Mark } from './Mark';
import { useAuthFlow, type UseAuthFlowOptions } from './useAuthFlow';

export type AuthFormProps = Omit<UseAuthFlowOptions, 'view'> & {
	className?: string;
	/** Your own classes, Tailwind's for example, for any of the parts. */
	classNames?: AuthClassNames;
	/** Colors, corners and spacing are `--abs-auth-…` variables. Set them here or in your CSS. */
	style?: CSSProperties & Record<`--abs-auth-${string}`, string>;
	/** The heading, or `false` when your page has one. */
	title?: string | false;
};
type AuthFormInnerProps = AuthFormProps & Pick<AuthFlowOptions, 'view'>;

const AuthForm = ({
	className,
	classNames,
	style,
	title,
	view = 'sign-in',
	...options
}: AuthFormInnerProps) => {
	const { flow, screen, state } = useAuthFlow({ ...options, view });
	const part = (name: Parameters<typeof classOf>[0]) =>
		classOf(name, classNames);
	const heading =
		title !== undefined && state.view === view ? title : screen.title;
	const submit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		screen.send(valuesOf(event.currentTarget));
	};

	return (
		<section
			aria-label={screen.title}
			className={[part('root'), className].filter(Boolean).join(' ')}
			data-view={state.view}
			style={{ ...chosenColors(state.offer), ...style }}
		>
			{heading !== false && <h2 className={part('title')}>{heading}</h2>}
			<p className={part('problem')} role="alert">
				{screen.problem}
			</p>
			{screen.note !== undefined && (
				<p className={part('note')}>{screen.note}</p>
			)}
			{screen.href === undefined ? (
				// `post`, so that a form sent before the page is ready never puts a password in
				// the address.
				<form className={part('form')} method="post" onSubmit={submit}>
					{screen.fields.map((field) => (
						<Field
							classNames={classNames}
							email={screen.email}
							field={field}
							flow={flow}
							key={field.key}
						/>
					))}
					<button
						aria-busy={screen.busy}
						className={part('button')}
						disabled={screen.busy}
						type="submit"
					>
						{screen.button}
					</button>
				</form>
			) : (
				<a className={part('button')} href={screen.href}>
					{screen.button}
				</a>
			)}
			{screen.others.length > 0 && (
				<div className={part('others')}>
					<p className={part('divider')}>
						{options.texts?.or ?? DEFAULT_TEXTS.or}
					</p>
					{screen.others.map(({ icon, key, label, press }) => (
						<button
							className={part('other')}
							disabled={screen.busy}
							key={key}
							onClick={press}
							type="button"
						>
							<Mark className={part('mark')} icon={icon} />
							{label}
						</button>
					))}
				</div>
			)}
			{screen.links.length > 0 && (
				<div className={part('links')}>
					{screen.links.map(({ key, label, press }) => (
						<button
							className={part('link')}
							disabled={screen.busy}
							key={key}
							onClick={press}
							type="button"
						>
							{label}
						</button>
					))}
				</div>
			)}
			{screen.badge && (
				<p className={part('badge')}>
					{options.texts?.poweredBy ?? DEFAULT_TEXTS.poweredBy}{' '}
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
