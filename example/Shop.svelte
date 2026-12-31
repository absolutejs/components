<script>
	import { onMount } from 'svelte';
	import { AuthDropdown } from '../dist/auth/svelte/index.js';
	import { endSession, greeting, LINKS, readCustomer } from './session';

	let customer = $state.raw();
	onMount(async () => {
		customer = await readCustomer();
	});
	const signOut = async () => {
		await endSession();
		customer = null;
	};
</script>

<header>
	<strong>Harbor Coffee</strong>
	<AuthDropdown links={LINKS} onSignOut={signOut} user={customer} />
</header>
<h1>Svelte</h1>
<p>{greeting(customer)}</p>
