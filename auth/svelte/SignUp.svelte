<script lang="ts">
	import AuthForm from './AuthForm.svelte';
	import type { AuthFormProps } from './types';

	const props: AuthFormProps = $props();
</script>

<!-- @component Create an account. -->
<AuthForm {...props} view="sign-up" />
