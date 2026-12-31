<script lang="ts">
	import { DEFAULT_TEXTS } from '../core/texts';
	import Dropdown from './Dropdown.svelte';
	import SignIn from './SignIn.svelte';
	import type { AuthDropdownProps } from './types';
	import UserButton from './UserButton.svelte';

	const {
		children: more,
		class: className,
		classNames,
		links,
		onSignOut,
		texts,
		user,
		...form
	}: AuthDropdownProps = $props();
</script>

<!--
@component One place in your header: a sign-in button that opens the form, and once somebody is
signed in, their picture and menu.
-->
{#if user}
	<UserButton
		children={more}
		class={className}
		{classNames}
		{links}
		{onSignOut}
		{texts}
		{user}
	/>
{:else if user === null}
	<Dropdown class={className} {classNames} panel="panel" trigger="trigger">
		{#snippet triggerContent()}{texts?.signIn ??
				DEFAULT_TEXTS.signIn}{/snippet}
		<SignIn {...form} {classNames} {texts} />
	</Dropdown>
{/if}
