/* A shop with its own server that signs people in with the hosted service, from its own page.
 * Usage: SIGN_IN_HOST=… SIGN_IN_CLIENT_ID=… SIGN_IN_CLIENT_SECRET=… bun example/server.ts */
import {
	defineProvidersConfiguration,
	instantiateUserSession,
	resolveCallbackIdentity
} from '@absolutejs/auth';
import { auth } from '@absolutejs/auth/server';
import { Elysia } from 'elysia';
import page from './page.html';

const setting = (name: string) => {
	const value = process.env[name];
	if (value === undefined) throw new Error(`Set ${name}`);

	return value;
};

type Customer = { email: string; sub: string };
const PORT = Number(process.env.PORT ?? 4600);
const customers = new Map<string, Customer>();

const app = new Elysia().use(
	await auth<Customer>({
		cookieSecure: false,
		getUser: (sub) => customers.get(sub) ?? null,
		onCallbackSuccess: async (context) => {
			const { authorization, metadata, providerSubject } =
				await resolveCallbackIdentity(context);
			const customer: Customer = {
				email: `${metadata.email}`,
				sub: providerSubject
			};
			customers.set(customer.sub, customer);
			await instantiateUserSession<Customer>({
				...context,
				cookieSecure: false,
				getUser: () => customer,
				onNewUser: () => customer,
				resolvedAuthorization: authorization,
				user_session_id: context.cookie.user_session_id
			});

			return context.redirect('/');
		},
		providersConfiguration: defineProvidersConfiguration({
			absolutejs: {
				credentials: {
					baseURL: setting('SIGN_IN_HOST'),
					clientId: setting('SIGN_IN_CLIENT_ID'),
					clientSecret: setting('SIGN_IN_CLIENT_SECRET'),
					redirectUri: `http://localhost:${PORT}/oauth2/callback`
				},
				scope: ['openid', 'email']
			}
		})
	})
);

Bun.serve({
	development: true,
	fetch: (request) => app.handle(request),
	port: PORT,
	routes: { '/': page }
});
console.log(`http://localhost:${PORT}`);
