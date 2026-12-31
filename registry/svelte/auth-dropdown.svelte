<script lang="ts">
	import { createAuthFlow, initialsOf, type AuthUser } from '@absolutejs/components/auth/svelte';
	import AuthForm from '$lib/components/auth-form.svelte';
	import * as Avatar from '$lib/components/ui/avatar/index.js';
	import { Button, buttonVariants } from '$lib/components/ui/button/index.js';
	import * as Popover from '$lib/components/ui/popover/index.js';

	type AuthDropdownProps = {
		links?: { href: string; label: string }[];
		/** Where your app starts a sign-in. */
		loginUrl?: string;
		/** End your app's session. */
		onSignOut: () => void;
		/** `null` for nobody, `undefined` while you do not know yet. */
		user: AuthUser | null | undefined;
	};
	const { links = [], loginUrl, onSignOut, user }: AuthDropdownProps = $props();
	// Kept here, so that closing the form to look for a code does not lose the place.
	const flow = createAuthFlow({ loginUrl: () => loginUrl });
</script>

{#if user === null}
	<Popover.Root>
		<Popover.Trigger class={buttonVariants()}>Sign in</Popover.Trigger>
		<Popover.Content align="end" class="w-96 max-w-[calc(100vw-2rem)] p-6">
			<AuthForm {flow} />
		</Popover.Content>
	</Popover.Root>
{:else if user}
	<Popover.Root>
		<Popover.Trigger aria-label={user.name ?? user.email} class="rounded-full">
			<Avatar.Root>
				<Avatar.Image alt="" src={user.imageUrl} />
				<Avatar.Fallback>{initialsOf(user)}</Avatar.Fallback>
			</Avatar.Root>
		</Popover.Trigger>
		<Popover.Content align="end" class="grid w-60 gap-1 p-2">
			<div class="mb-1 border-b px-2 pt-1 pb-3 text-sm break-words">
				{#if user.name}
					<p class="font-medium">{user.name}</p>
				{/if}
				<p class="text-muted-foreground">{user.email}</p>
			</div>
			{#each links as { href, label } (href)}
				<Button class="justify-start px-2" {href} variant="ghost">{label}</Button>
			{/each}
			<Button class="justify-start px-2" onclick={onSignOut} variant="ghost">Sign out</Button>
		</Popover.Content>
	</Popover.Root>
{/if}
