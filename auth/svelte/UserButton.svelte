<script lang="ts">
	import { classOf, initialsOf } from '../core/parts';
	import { DEFAULT_TEXTS } from '../core/texts';
	import Dropdown from './Dropdown.svelte';
	import type { UserButtonProps } from './types';

	const {
		children: more,
		class: className,
		classNames,
		links = [],
		onSignOut,
		texts,
		user
	}: UserButtonProps = $props();
	let isLeaving = $state(false);
	const signOut = async () => {
		isLeaving = true;
		try {
			await onSignOut();
		} finally {
			isLeaving = false;
		}
	};
</script>

<!-- @component Who is signed in, and a menu to sign out from. -->
<Dropdown
	class={className}
	{classNames}
	label={user.name ?? user.email}
	panel="menu"
	trigger="avatar"
>
	{#snippet triggerContent()}
		{#if user.imageUrl === undefined}
			{initialsOf(user)}
		{:else}
			<img alt="" src={user.imageUrl} />
		{/if}
	{/snippet}
	<p class={classOf('person', classNames)}>
		{#if user.name !== undefined}
			<strong>{user.name}</strong>
		{/if}
		<span>{user.email}</span>
	</p>
	{#each links as { href, label } (href)}
		<a class={classOf('item', classNames)} {href}>{label}</a>
	{/each}
	{@render more?.()}
	<button
		class={classOf('item', classNames)}
		disabled={isLeaving}
		onclick={signOut}
		type="button"
	>
		{texts?.signOut ?? DEFAULT_TEXTS.signOut}
	</button>
</Dropdown>
