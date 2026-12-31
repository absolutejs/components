<script lang="ts">
	import { tick, type Snippet } from 'svelte';
	import { classOf, closeOnLeave, type AuthClassNames } from '../core/parts';

	type DropdownProps = {
		children: Snippet;
		class?: string;
		classNames?: AuthClassNames;
		label?: string;
		panel: 'menu' | 'panel';
		trigger: 'avatar' | 'trigger';
		triggerContent: Snippet;
	};
	const {
		children,
		class: className,
		classNames,
		label,
		panel,
		trigger,
		triggerContent
	}: DropdownProps = $props();
	const id = $props.id();
	let isOpen = $state(false);
	let wasOpened = $state(false);
	let box = $state<HTMLDivElement>();
	let toggle = $state<HTMLButtonElement>();
	$effect(() => {
		if (!isOpen || !box) return undefined;
		if (panel === 'panel')
			void tick().then(() =>
				box
					?.querySelector<HTMLInputElement>('input:not([hidden])')
					?.focus()
			);

		return closeOnLeave(box, (reason) => {
			isOpen = false;
			if (reason === 'escape') toggle?.focus();
		});
	});
</script>

<div bind:this={box} class={[classOf('dropdown', classNames), className]}>
	<button
		bind:this={toggle}
		aria-controls={id}
		aria-expanded={isOpen}
		aria-label={label}
		class={classOf(trigger, classNames)}
		onclick={() => {
			isOpen = !isOpen;
			wasOpened = true;
		}}
		type="button"
	>
		{@render triggerContent()}
	</button>
	<div
		class={classOf(panel, classNames)}
		{id}
		style:display={isOpen ? undefined : 'none'}
	>
		{#if wasOpened}
			{@render children()}
		{/if}
	</div>
</div>
