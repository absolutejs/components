import { useId } from 'react';
import type { AuthFlow } from '../core/flow';
import { classOf, type AuthClassNames } from '../core/parts';
import type { AuthField } from '../core/screen';

type FieldProps = {
	classNames?: AuthClassNames;
	email: string;
	field: AuthField;
	flow: AuthFlow;
};

export const Field = ({ classNames, email, field, flow }: FieldProps) => {
	const id = useId();
	const { hint, inputMode, label, maxLength, minLength, name, type } = field;
	const input = (
		<input
			aria-describedby={hint === undefined ? undefined : `${id}-hint`}
			autoComplete={field.autoComplete}
			autoFocus={field.focus}
			className={classOf('input', classNames)}
			hidden={field.hidden}
			id={id}
			inputMode={inputMode}
			maxLength={maxLength}
			minLength={minLength}
			name={name}
			required
			type={type}
			{...(name === 'email' && {
				onChange: (event) => flow.setEmail(event.currentTarget.value),
				readOnly: field.hidden,
				value: email
			})}
		/>
	);
	if (field.hidden) return input;

	return (
		<div className={classOf('field', classNames)}>
			<label className={classOf('label', classNames)} htmlFor={id}>
				{label}
			</label>
			{input}
			{hint !== undefined && (
				<small
					className={classOf('hint', classNames)}
					id={`${id}-hint`}
				>
					{hint}
				</small>
			)}
		</div>
	);
};
