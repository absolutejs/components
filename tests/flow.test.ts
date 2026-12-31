import { afterEach, expect, test } from 'bun:test';
import { createAuthFlow } from '../auth/core/flow';
import { createPreviewFlow } from '../auth/core/preview';

const SERVICE = 'https://acme.absoluteauth.com';
const realFetch = globalThis.fetch;
const realWarn = console.warn;
afterEach(() => {
	globalThis.fetch = realFetch;
	console.warn = realWarn;
});

/* A service that answers each step with what the test says, and keeps what it was sent. */
const serve = (answers: Record<string, object>) => {
	const sent: { body: Record<string, string>; step: string }[] = [];
	let offers = 0;
	globalThis.fetch = Object.assign(
		async (input: unknown, init?: RequestInit) => {
			const [, step] = `${input}`.split('/embed/');
			if (step !== undefined) {
				sent.push({ body: JSON.parse(`${init?.body}`), step });
				expect(init?.credentials).toBe('omit');

				return Response.json(answers[step] ?? {});
			}
			offers += 1;
			const response = Response.json({
				attempt: `attempt-${offers}`,
				badge: true,
				colors: null,
				email: '',
				hostedUrl: `${SERVICE}/signin`,
				name: 'Acme',
				passkeyUrl: null,
				providers: [
					{
						icon: null,
						label: 'X',
						provider: 'x',
						url: `${SERVICE}/x`
					}
				],
				signUps: true
			});
			Object.defineProperty(response, 'url', {
				value: `${SERVICE}/oauth2/authorize`
			});

			return response;
		},
		{ preconnect: realFetch.preconnect }
	);

	return sent;
};
const open = () => {
	const visited: string[] = [];
	const flow = createAuthFlow({ navigate: (url) => visited.push(url) });

	return { flow, visited };
};

test('a password, then the authenticator, then back to the app', async () => {
	const sent = serve({
		'second-step': { status: 'done', url: 'https://acme.com/callback' },
		'sign-in': { status: 'second_step', step: 'sealed' }
	});
	const { flow, visited } = open();
	await flow.start();
	await flow.signIn('ann@example.com', 'secret');
	expect(flow.getState()).toMatchObject({ busy: false, view: 'second-step' });
	flow.useBackupCode(true);
	await flow.secondStep('ABCD');
	expect(sent[1]?.body).toMatchObject({ backup: 'yes', step: 'sealed' });
	expect(visited).toEqual(['https://acme.com/callback']);
	expect(flow.getState().busy).toBe(true);
});

test('every step uses the newest sign-in, not the one the page opened with', async () => {
	const sent = serve({ 'sign-in': { error: 'credentials', message: 'No' } });
	const { flow } = open();
	await flow.start();
	await flow.signIn('ann@example.com', 'one');
	await flow.signIn('ann@example.com', 'two');
	expect(sent.map(({ body }) => body.attempt)).toEqual([
		'attempt-2',
		'attempt-3'
	]);
	expect(flow.getState().problem).toEqual({
		code: 'credentials',
		message: 'No'
	});
});

test('a second press while busy sends nothing', async () => {
	const sent = serve({ 'sign-in': { error: 'credentials', message: 'No' } });
	const { flow } = open();
	await Promise.all([flow.signIn('a@b.c', '1'), flow.signIn('a@b.c', '1')]);
	expect(sent).toHaveLength(1);
});

test('a company or a provider opens its own page', async () => {
	serve({
		'sign-in': { name: 'Acme', status: 'company', url: `${SERVICE}/sso` }
	});
	const company = open();
	await company.flow.signIn('ann@acme.example', '');
	expect(company.visited).toEqual([`${SERVICE}/sso`]);
	const provider = open();
	await provider.flow.goTo({ provider: 'x' });
	expect(provider.visited).toEqual([`${SERVICE}/x`]);
});

test('an address that is not a web page is never opened', async () => {
	serve({ 'sign-in': { status: 'done', url: 'javascript:alert(1)' } });
	const { flow, visited } = open();
	await flow.signIn('ann@example.com', 'secret');
	expect(visited).toEqual([]);
	expect(flow.getState()).toMatchObject({ busy: false });
	expect(flow.getState().problem?.code).toBe('failed');
});

test('typing is kept when the service answers later', async () => {
	serve({});
	const { flow } = open();
	const starting = flow.start();
	flow.setEmail('ann@example.com');
	await starting;
	flow.show('sign-up');
	expect(flow.getState().email).toBe('ann@example.com');
});

test('a page that may not sign people in keeps a way to the hosted page', async () => {
	console.warn = () => undefined;
	globalThis.fetch = Object.assign(
		async () => {
			throw new TypeError('Failed to fetch');
		},
		{ preconnect: realFetch.preconnect }
	);
	const { flow } = open();
	await flow.start();
	expect(flow.getState()).toMatchObject({ busy: false, view: 'elsewhere' });
	expect(flow.loginUrl).toBe('/oauth2/absolutejs/authorization');
});

test('a preview walks through the steps and contacts nobody', async () => {
	const sent = serve({});
	const signedIn: string[] = [];
	const flow = createPreviewFlow({}, (email) => void signedIn.push(email));
	await flow.start();
	await flow.goTo('https://elsewhere.example');
	expect(flow.getState().problem?.code).toBe('preview');
	await flow.signIn('ann@example.com', 'secret');
	await flow.signUp('bob@example.com');
	await flow.checkCode('1');
	expect(flow.getState().view).toBe('password');
	await flow.choosePassword('secret');
	expect(signedIn).toEqual(['ann@example.com', 'bob@example.com']);
	expect(flow.getState().view).toBe('sign-in');
	expect(sent).toEqual([]);
});
