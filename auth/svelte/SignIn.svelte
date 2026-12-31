<script lang="ts">
	import AuthForm from './AuthForm.svelte';
	import type { AuthFormProps } from './types';

	const props: AuthFormProps = $props();
</script>

<!-- @component Sign in, and from there everything that goes with it. -->
<AuthForm {...props} view="sign-in" />
