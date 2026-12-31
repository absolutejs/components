export type Customer = { email: string };

export const readCustomer = async () => {
	const { user }: { user?: Customer } = await (
		await fetch('/oauth2/status')
	).json();

	return user ?? null;
};
export const endSession = () => fetch('/oauth2/signout', { method: 'DELETE' });

export const LINKS = [{ href: '#orders', label: 'Your orders' }];
export const greeting = (customer: Customer | null | undefined) =>
	customer
		? `Welcome back, ${customer.email}.`
		: 'Sign in to see your orders and the roasts we keep for regulars.';
