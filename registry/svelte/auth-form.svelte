<script lang="ts">
	import {
		ProviderMark,
		useAuthFlow,
		valuesOf,
		type AuthFlow
	} from '@absolutejs/components/auth/svelte';
	import { untrack } from 'svelte';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Label } from '$lib/components/ui/label/index.js';

	type AuthFormProps = { flow?: AuthFlow; loginUrl?: string };
	const { flow, loginUrl }: AuthFormProps = $props();
	const id = $props.id();
	const auth = untrack(() => useAuthFlow({ flow, loginUrl }));
	const screen = $derived(auth.screen);

	/** The one thing to fill in takes the cursor. */
	const focus = (box: HTMLElement) => box.querySelector('input')?.focus();
</script>

<section aria-label={screen.title} class="grid w-full max-w-sm gap-4">
	<h2 class="text-xl font-semibold tracking-tight">{screen.title}</h2>
	<p class="text-sm text-destructive empty:hidden" role="alert">{screen.problem ?? ''}</p>
	{#if screen.note}
		<p class="text-sm">{screen.note}</p>
	{/if}
	{#if screen.href}
		<Button href={screen.href}>{screen.button}</Button>
	{:else}
		<form
			class="grid gap-4"
			method="post"
			onsubmit={(event) => {
				event.preventDefault();
				screen.send(valuesOf(event.currentTarget));
			}}
		>
			{#each screen.fields as field (field.key)}
				<div
					class="grid gap-2"
					hidden={field.hidden}
					{@attach field.focus ? focus : undefined}
				>
					<Label for="{id}-{field.key}">{field.label}</Label>
					<Input
						autocomplete={field.autoComplete}
						id="{id}-{field.key}"
						inputmode={field.inputMode}
						maxlength={field.maxLength}
						minlength={field.minLength}
						name={field.name}
						required
						type={field.type}
						{...field.name === 'email' && {
							oninput: (event: Event & { currentTarget: HTMLInputElement }) =>
								auth.flow.setEmail(event.currentTarget.value),
							value: screen.email
						}}
					/>
					{#if field.hint}
						<p class="text-sm text-muted-foreground">{field.hint}</p>
					{/if}
				</div>
			{/each}
			<Button disabled={screen.busy} type="submit">{screen.button}</Button>
		</form>
	{/if}
	{#each screen.others as { icon, key, label, press } (key)}
		<Button disabled={screen.busy} onclick={press} variant="outline">
			<ProviderMark {icon} />
			{label}
		</Button>
	{/each}
	<div class="flex flex-wrap justify-between gap-x-4">
		{#each screen.links as { key, label, press } (key)}
			<Button class="px-0" disabled={screen.busy} onclick={press} variant="link">{label}</Button>
		{/each}
	</div>
	{#if screen.badge}
		<p class="text-center text-sm text-muted-foreground">
			Powered by <a class="font-medium" href="https://absoluteauth.com">AbsoluteJS</a>
		</p>
	{/if}
</section>
