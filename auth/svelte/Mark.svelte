<script lang="ts">
	import type { AuthProvider } from '../core/service';

	type MarkProps = Pick<AuthProvider, 'icon'> & { class?: string };
	const { class: className, icon }: MarkProps = $props();
	const id = $props.id();
</script>

<!-- A provider's mark. An inked one takes the color of the text around it. -->
{#if icon?.inked}
	<svg
		aria-hidden="true"
		class={className}
		height="20"
		viewBox="0 0 24 24"
		width="20"
	>
		<mask {id} style="mask-type: alpha">
			<image height="24" href={icon.url} width="24" />
		</mask>
		<rect fill="currentColor" height="24" mask="url(#{id})" width="24" />
	</svg>
{:else if icon}
	<img alt="" class={className} height="20" src={icon.url} width="20" />
{/if}
