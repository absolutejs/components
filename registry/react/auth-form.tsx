'use client';

import {
	ProviderMark,
	useAuthFlow,
	valuesOf,
	type UseAuthFlowOptions
} from '@absolutejs/components/auth/react';
import { useId } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

type AuthFormProps = UseAuthFlowOptions & { className?: string };

export const AuthForm = ({ className, ...options }: AuthFormProps) => {
	const { flow, screen } = useAuthFlow(options);
	const id = useId();

	return (
		<section
			aria-label={screen.title}
			className={cn('grid w-full max-w-sm gap-4', className)}
		>
			<h2 className="text-xl font-semibold tracking-tight">
				{screen.title}
			</h2>
			<p className="text-sm text-destructive empty:hidden" role="alert">
				{screen.problem}
			</p>
			{screen.note && <p className="text-sm">{screen.note}</p>}
			{screen.href ? (
				<Button
					onClick={() => window.location.assign(screen.href ?? '')}
				>
					{screen.button}
				</Button>
			) : (
				<form
					className="grid gap-4"
					method="post"
					onSubmit={(event) => {
						event.preventDefault();
						screen.send(valuesOf(event.currentTarget));
					}}
				>
					{screen.fields.map((field) => (
						<div
							className="grid gap-2"
							hidden={field.hidden}
							key={field.key}
						>
							<Label htmlFor={`${id}-${field.key}`}>
								{field.label}
							</Label>
							<Input
								autoComplete={field.autoComplete}
								autoFocus={field.focus}
								id={`${id}-${field.key}`}
								inputMode={field.inputMode}
								maxLength={field.maxLength}
								minLength={field.minLength}
								name={field.name}
								required
								type={field.type}
								{...(field.name === 'email' && {
									onChange: (event) =>
										flow.setEmail(event.target.value),
									value: screen.email
								})}
							/>
							{field.hint && (
								<p className="text-sm text-muted-foreground">
									{field.hint}
								</p>
							)}
						</div>
					))}
					<Button disabled={screen.busy} type="submit">
						{screen.button}
					</Button>
				</form>
			)}
			{screen.others.map(({ icon, key, label, press }) => (
				<Button
					disabled={screen.busy}
					key={key}
					onClick={press}
					type="button"
					variant="outline"
				>
					<ProviderMark icon={icon} />
					{label}
				</Button>
			))}
			<div className="flex flex-wrap justify-between gap-x-4">
				{screen.links.map(({ key, label, press }) => (
					<Button
						className="px-0"
						disabled={screen.busy}
						key={key}
						onClick={press}
						type="button"
						variant="link"
					>
						{label}
					</Button>
				))}
			</div>
			{screen.badge && (
				<p className="text-center text-sm text-muted-foreground">
					Powered by{' '}
					<a className="font-medium" href="https://absoluteauth.com">
						AbsoluteJS
					</a>
				</p>
			)}
		</section>
	);
};
