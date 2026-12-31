import { DEFAULT_TEXTS } from '../core/texts';
import { SignIn, type AuthFormProps } from './AuthForm';
import { Dropdown } from './Dropdown';
import { UserButton, type UserButtonProps } from './UserButton';

export type AuthDropdownProps = Omit<AuthFormProps, 'style'> &
	Omit<UserButtonProps, 'user'> & {
		/** Whoever your app says is signed in, `null` for nobody. Leave it out while you do not
		 *  know yet, and nothing shows. */
		user: UserButtonProps['user'] | null | undefined;
	};

/** One place in your header: a sign-in button that opens the form, and once somebody is
 *  signed in, their picture and menu. */
export const AuthDropdown = ({
	className,
	classNames,
	links,
	onSignOut,
	texts,
	user,
	...form
}: AuthDropdownProps) => {
	if (user === undefined) return null;
	if (user !== null)
		return (
			<UserButton
				className={className}
				classNames={classNames}
				links={links}
				onSignOut={onSignOut}
				texts={texts}
				user={user}
			/>
		);

	return (
		<Dropdown
			className={className}
			classNames={classNames}
			panel="panel"
			trigger="trigger"
			triggerContent={texts?.signIn ?? DEFAULT_TEXTS.signIn}
		>
			<SignIn {...form} classNames={classNames} texts={texts} />
		</Dropdown>
	);
};
