import { createApp, defineComponent, h, onMounted, ref } from 'vue';
import { AuthDropdown } from '../dist/auth/vue/index.js';
import {
	endSession,
	greeting,
	LINKS,
	readCustomer,
	type Customer
} from './session';

const Page = defineComponent({
	setup: () => {
		const customer = ref<Customer | null>();
		onMounted(async () => {
			customer.value = await readCustomer();
		});
		const signOut = async () => {
			await endSession();
			customer.value = null;
		};

		return () => [
			h('header', [
				h('strong', 'Harbor Coffee'),
				h(AuthDropdown, {
					links: LINKS,
					onSignOut: signOut,
					user: customer.value
				})
			]),
			h('h1', 'Vue'),
			h('p', greeting(customer.value))
		];
	}
});

createApp(Page).mount('#root');
