/* A shop with its own server that signs people in with the hosted service, from its own page.
 * Usage: SIGN_IN_HOST=… SIGN_IN_CLIENT_ID=… SIGN_IN_CLIENT_SECRET=… bun example/server.ts */
import {
	defineProvidersConfiguration,
	instantiateUserSession,
	resolveCallbackIdentity
} from '@absolutejs/auth';
import { auth } from '@absolutejs/auth/server';
import { Elysia } from 'elysia';
import angular from './angular.html';
import html from './html.html';
import htmx from './htmx.html';
import page from './page.html';
import { greeting } from './session';
import svelte from './svelte.html';
import vue from './vue.html';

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

			return context.redirect(context.originUrl ?? '/');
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

/* What htmx puts in the page: the server knows who is signed in, so it says so. */
const account = async (request: Request) => {
	const status = await app.handle(
		new Request(new URL('/oauth2/status', request.url), {
			headers: request.headers
		})
	);
	const { user }: { user?: Customer } = await status.json();
	const email = Bun.escapeHTML(user?.email ?? '');

	return new Response(
		`<header><strong>Harbor Coffee</strong>
			<abs-auth-dropdown user-email="${email}" hx-delete="/oauth2/signout"
				hx-trigger="abs-sign-out" hx-swap="none"
				hx-on::after-request="htmx.trigger(document.body, 'signed-out')">
				<a href="#orders">Your orders</a>
			</abs-auth-dropdown>
		</header><h1>HTMX</h1><p>${Bun.escapeHTML(greeting(user))}</p>`,
		{ headers: { 'content-type': 'text/html; charset=utf-8' } }
	);
};

Bun.serve({
	development: true,
	fetch: (request) => app.handle(request),
	port: PORT,
	routes: {
		'/': page,
		'/account': account,
		'/angular': angular,
		'/html': html,
		'/htmx': htmx,
		'/svelte': svelte,
		'/vue': vue
	}
});
console.log(`http://localhost:${PORT}`);
