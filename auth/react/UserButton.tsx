import { useState } from 'react';
import {
	classOf,
	initialsOf,
	type AuthClassNames,
	type AuthUser
} from '../core/parts';
import { DEFAULT_TEXTS, type AuthTexts } from '../core/texts';
import { Dropdown } from './Dropdown';

export type UserButtonProps = {
	className?: string;
	/** Your own classes, Tailwind's for example, for any of the parts. */
	classNames?: AuthClassNames;
	/** Your own pages about the account. */
	links?: { href: string; label: string }[];
	/** End your app's session. */
	onSignOut: () => Promise<unknown> | void;
	texts?: Partial<AuthTexts>;
	/** Whoever your app says is signed in. */
	user: AuthUser;
};

/** Who is signed in, and a menu to sign out from. */
export const UserButton = ({
	className,
	classNames,
	links = [],
	onSignOut,
	texts,
	user
}: UserButtonProps) => {
	const [isLeaving, setIsLeaving] = useState(false);
	const signOut = async () => {
		setIsLeaving(true);
		try {
			await onSignOut();
		} finally {
			setIsLeaving(false);
		}
	};

	return (
		<Dropdown
			className={className}
			classNames={classNames}
			label={user.name ?? user.email}
			panel="menu"
			trigger="avatar"
			triggerContent={
				user.imageUrl === undefined ? (
					initialsOf(user)
				) : (
					<img alt="" src={user.imageUrl} />
				)
			}
		>
			<p className={classOf('person', classNames)}>
				{user.name !== undefined && <strong>{user.name}</strong>}
				<span>{user.email}</span>
			</p>
			{links.map(({ href, label }) => (
				<a
					className={classOf('item', classNames)}
					href={href}
					key={href}
				>
					{label}
				</a>
			))}
			<button
				className={classOf('item', classNames)}
				disabled={isLeaving}
				onClick={() => void signOut()}
				type="button"
			>
				{texts?.signOut ?? DEFAULT_TEXTS.signOut}
			</button>
		</Dropdown>
	);
};
