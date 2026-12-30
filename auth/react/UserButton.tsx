import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { DEFAULT_TEXTS } from '../core/texts';

export type UserButtonProps = {
	className?: string;
	/** Your own pages about the account. */
	links?: { href: string; label: string }[];
	/** End your app's session. */
	onSignOut: () => Promise<unknown> | void;
	signOutText?: string;
	/** Whoever your app says is signed in. */
	user: { email: string; imageUrl?: string; name?: string };
};

/** Who is signed in, and a menu to sign out from. */
export const UserButton = ({
	className,
	links = [],
	onSignOut,
	signOutText = DEFAULT_TEXTS.signOut,
	user
}: UserButtonProps) => {
	const [isOpen, setIsOpen] = useState(false);
	const [isLeaving, setIsLeaving] = useState(false);
	const boxRef = useRef<HTMLDivElement>(null);
	const toggleRef = useRef<HTMLButtonElement>(null);
	const id = useId();
	const label = user.name ?? user.email;

	useEffect(() => {
		if (!isOpen) return undefined;
		const close = ({ target }: Event) => {
			if (target instanceof Node && !boxRef.current?.contains(target))
				setIsOpen(false);
		};
		document.addEventListener('pointerdown', close);
		document.addEventListener('focusin', close);

		return () => {
			document.removeEventListener('pointerdown', close);
			document.removeEventListener('focusin', close);
		};
	}, [isOpen]);

	const closeOnEscape = ({ key }: KeyboardEvent) => {
		if (key !== 'Escape' || !isOpen) return;
		setIsOpen(false);
		toggleRef.current?.focus();
	};
	const signOut = async () => {
		setIsLeaving(true);
		try {
			await onSignOut();
			setIsOpen(false);
		} finally {
			setIsLeaving(false);
		}
	};

	return (
		<div
			className={['abs-auth-user', className].filter(Boolean).join(' ')}
			onKeyDown={closeOnEscape}
			ref={boxRef}
		>
			<button
				aria-controls={id}
				aria-expanded={isOpen}
				aria-label={label}
				className="abs-auth-avatar"
				onClick={() => setIsOpen(!isOpen)}
				ref={toggleRef}
				type="button"
			>
				{user.imageUrl === undefined ? (
					label.slice(0, 1).toUpperCase()
				) : (
					<img alt="" src={user.imageUrl} />
				)}
			</button>
			<div className="abs-auth-menu" hidden={!isOpen} id={id}>
				<p>
					{user.name !== undefined && <strong>{user.name}</strong>}
					<span>{user.email}</span>
				</p>
				{links.map(({ href, label: text }) => (
					<a href={href} key={href}>
						{text}
					</a>
				))}
				<button
					disabled={isLeaving}
					onClick={() => void signOut()}
					type="button"
				>
					{signOutText}
				</button>
			</div>
		</div>
	);
};
