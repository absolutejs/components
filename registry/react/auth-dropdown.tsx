'use client';

import {
	createAuthFlow,
	initialsOf,
	type AuthUser
} from '@absolutejs/components/auth/react';
import { useState } from 'react';
import { AuthForm } from '@/components/auth-form';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button, buttonVariants } from '@/components/ui/button';
import {
	Popover,
	PopoverContent,
	PopoverTrigger
} from '@/components/ui/popover';

type AuthDropdownProps = {
	links?: { href: string; label: string }[];
	/** Where your app starts a sign-in. */
	loginUrl?: string;
	/** End your app's session. */
	onSignOut: () => void;
	/** `null` for nobody, `undefined` while you do not know yet. */
	user: AuthUser | null | undefined;
};

export const AuthDropdown = ({
	links = [],
	loginUrl,
	onSignOut,
	user
}: AuthDropdownProps) => {
	// Kept here, so that closing the form to look for a code does not lose the place.
	const [flow] = useState(() => createAuthFlow({ loginUrl }));
	if (user === undefined) return null;
	if (user === null)
		return (
			<Popover>
				<PopoverTrigger className={buttonVariants()}>
					Sign in
				</PopoverTrigger>
				<PopoverContent
					align="end"
					className="w-96 max-w-[calc(100vw-2rem)] p-6"
				>
					<AuthForm flow={flow} />
				</PopoverContent>
			</Popover>
		);

	return (
		<Popover>
			<PopoverTrigger
				aria-label={user.name ?? user.email}
				className="rounded-full"
			>
				<Avatar>
					<AvatarImage alt="" src={user.imageUrl} />
					<AvatarFallback>{initialsOf(user)}</AvatarFallback>
				</Avatar>
			</PopoverTrigger>
			<PopoverContent align="end" className="grid w-60 gap-1 p-2">
				<div className="mb-1 border-b px-2 pt-1 pb-3 text-sm break-words">
					{user.name && <p className="font-medium">{user.name}</p>}
					<p className="text-muted-foreground">{user.email}</p>
				</div>
				{links.map(({ href, label }) => (
					<a
						className={buttonVariants({
							className: 'justify-start px-2',
							variant: 'ghost'
						})}
						href={href}
						key={href}
					>
						{label}
					</a>
				))}
				<Button
					className="justify-start px-2"
					onClick={onSignOut}
					variant="ghost"
				>
					Sign out
				</Button>
			</PopoverContent>
		</Popover>
	);
};
