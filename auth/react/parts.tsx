import {
	useId,
	type FormEvent,
	type InputHTMLAttributes,
	type ReactNode
} from 'react';
import type { AuthFlow, AuthFlowState } from '../core/flow';
import type { AuthTexts } from '../core/texts';

export type ViewProps = {
	flow: AuthFlow;
	state: AuthFlowState;
	texts: AuthTexts;
};

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
	hint?: string;
	label: string;
	name: string;
};
export const Field = ({ hint, label, ...input }: FieldProps) => {
	const id = useId();

	return (
		<div className="abs-auth-field">
			<label htmlFor={id}>{label}</label>
			<input
				aria-describedby={hint === undefined ? undefined : `${id}-hint`}
				id={id}
				required
				{...input}
			/>
			{hint !== undefined && <small id={`${id}-hint`}>{hint}</small>}
		</div>
	);
};

type FormProps = {
	busy: boolean;
	button: string;
	children: ReactNode;
	onSend: (field: (name: string) => string) => void;
};
export const Form = ({ busy, button, children, onSend }: FormProps) => {
	const submit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const data = new FormData(event.currentTarget);
		onSend((name) => {
			const value = data.get(name);

			return typeof value === 'string' ? value : '';
		});
	};

	// `post`, so that a form sent before the page is ready never puts a password in the address.
	return (
		<form className="abs-auth-form" method="post" onSubmit={submit}>
			{children}
			<button
				aria-busy={busy}
				className="abs-auth-button"
				disabled={busy}
				type="submit"
			>
				{button}
			</button>
		</form>
	);
};

type LinkButtonProps = {
	children: ReactNode;
	disabled?: boolean;
	onClick: () => void;
};
export const LinkButton = ({
	children,
	disabled,
	onClick
}: LinkButtonProps) => (
	<button
		className="abs-auth-link"
		disabled={disabled}
		onClick={onClick}
		type="button"
	>
		{children}
	</button>
);
