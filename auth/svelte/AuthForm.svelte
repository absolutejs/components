<script lang="ts">
	import { tick, untrack } from 'svelte';
	import type { AuthFlowOptions } from '../core/flow';
	import { chosenColors, classOf, type AuthPart } from '../core/parts';
	import { valuesOf, type AuthField } from '../core/screen';
	import { DEFAULT_TEXTS } from '../core/texts';
	import Mark from './Mark.svelte';
	import type { AuthFormProps } from './types';
	import { useAuthFlow } from './useAuthFlow.svelte';

	type Props = AuthFormProps & Required<Pick<AuthFlowOptions, 'view'>>;
	const {
		class: className,
		classNames,
		loginUrl,
		navigate,
		style,
		texts,
		title,
		view
	}: Props = $props();
	const id = $props.id();
	// These count when it first appears.
	const auth = untrack(() =>
		useAuthFlow({ loginUrl, navigate, texts: () => texts, view })
	);
	const screen = $derived(auth.screen);
	const heading = $derived(
		title !== undefined && auth.state.view === view ? title : screen.title
	);
	const colors = $derived(
		Object.entries(chosenColors(auth.state.offer))
			.map(([name, value]) => `${name}: ${value}`)
			.join('; ')
	);
	const words = $derived({ ...DEFAULT_TEXTS, ...texts });
	const part = (name: AuthPart) => classOf(name, classNames);

	let form = $state<HTMLFormElement>();
	const shown = $derived(screen.fields.map(({ key }) => key).join());
	let before = untrack(() => shown);
	$effect(() => {
		if (shown === before) return;
		before = shown;
		void tick().then(() =>
			form
				?.querySelector<HTMLInputElement>('input:not([hidden])')
				?.focus()
		);
	});
	const submit = (event: SubmitEvent) => {
		event.preventDefault();
		if (form) screen.send(valuesOf(form));
	};
</script>

{#snippet input(field: AuthField)}
	<input
		aria-describedby={field.hint === undefined
			? undefined
			: `${id}-${field.key}-hint`}
		autocomplete={field.autoComplete}
		class={part('input')}
		hidden={field.hidden}
		id="{id}-{field.key}"
		inputmode={field.inputMode}
		maxlength={field.maxLength}
		minlength={field.minLength}
		name={field.name}
		readonly={field.hidden}
		required
		type={field.type}
		{...field.name === 'email' && {
			oninput: () => {
				const { email } = form ? valuesOf(form) : {};
				if (email !== undefined) auth.flow.setEmail(email);
			},
			value: screen.email
		}}
	/>
{/snippet}

<section
	aria-label={screen.title}
	class={[part('root'), className]}
	data-view={auth.state.view}
	style={[colors, style].filter(Boolean).join('; ')}
>
	{#if heading !== false}
		<h2 class={part('title')}>{heading}</h2>
	{/if}
	<p class={part('problem')} role="alert">{screen.problem ?? ''}</p>
	{#if screen.note !== undefined}
		<p class={part('note')}>{screen.note}</p>
	{/if}
	{#if screen.href === undefined}
		<form
			bind:this={form}
			class={part('form')}
			method="post"
			onsubmit={submit}
		>
			{#each screen.fields as field (field.key)}
				{#if field.hidden}
					{@render input(field)}
				{:else}
					<div class={part('field')}>
						<label class={part('label')} for="{id}-{field.key}">
							{field.label}
						</label>
						{@render input(field)}
						{#if field.hint !== undefined}
							<small
								class={part('hint')}
								id="{id}-{field.key}-hint"
							>
								{field.hint}
							</small>
						{/if}
					</div>
				{/if}
			{/each}
			<button
				aria-busy={screen.busy}
				class={part('button')}
				disabled={screen.busy}
				type="submit"
			>
				{screen.button}
			</button>
		</form>
	{:else}
		<a class={part('button')} href={screen.href}>{screen.button}</a>
	{/if}
	{#if screen.others.length > 0}
		<div class={part('others')}>
			<p class={part('divider')}>{words.or}</p>
			{#each screen.others as { icon, key, label, press } (key)}
				<button
					class={part('other')}
					disabled={screen.busy}
					onclick={press}
					type="button"
				>
					<Mark class={part('mark')} {icon} />
					{label}
				</button>
			{/each}
		</div>
	{/if}
	{#if screen.links.length > 0}
		<div class={part('links')}>
			{#each screen.links as { key, label, press } (key)}
				<button
					class={part('link')}
					disabled={screen.busy}
					onclick={press}
					type="button"
				>
					{label}
				</button>
			{/each}
		</div>
	{/if}
	{#if screen.badge}
		<p class={part('badge')}>
			{words.poweredBy} <a href="https://absoluteauth.com">AbsoluteJS</a>
		</p>
	{/if}
</section>
