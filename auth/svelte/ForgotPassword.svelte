<script lang="ts">
	import AuthForm from './AuthForm.svelte';
	import type { AuthFormProps } from './types';

	const props: AuthFormProps = $props();
</script>

<!-- @component Choose a new password with an emailed code. -->
<AuthForm {...props} view="forgot" />
