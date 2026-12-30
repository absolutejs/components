/** Says that a page is asking, so the service answers with what it offers instead of sending
 *  the browser to its own sign-in page. Any site may send this header without asking first. */
const OFFER_TYPE = 'application/vnd.absoluteauth.sign-in+json';

export type AuthProvider = {
	/** The provider's mark. An inked one is only a shape, for the page to color. */
	icon: { inked: boolean; url: string } | null;
	label: string;
	provider: string;
	url: string;
};

/** What this app's sign-in offers right now. */
export type AuthOffer = {
	/** Held for the service. It says nothing to the page. */
	attempt: string;
	/** Free plans say whose sign-in this is. */
	badge: boolean;
	colors: { accent: string; onAccent: string } | null;
	email: string;
	/** The same sign-in on its own page. */
	hostedUrl: string;
	name: string;
	/** Passkeys belong to the hosted page, so they are used there. */
	passkeyUrl: string | null;
	providers: AuthProvider[];
	signUps: boolean;
	/** Where the service is. */
	service: string;
};

export type AuthAnswer =
	| { email: string; status: 'code_sent'; step: string }
	| { error: string; message: string; status: 'refused' }
	| { name: string; status: 'company'; url: string }
	| { status: 'choose_password' | 'second_step'; step: string }
	| { status: 'done'; url: string };

const OFFLINE: AuthAnswer = {
	error: 'offline',
	message: 'Could not reach the sign-in service. Check your connection.',
	status: 'refused'
};
export const FAILED: AuthAnswer = {
	error: 'failed',
	message: 'Something went wrong. Please try again.',
	status: 'refused'
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null;
const isOffer = (value: unknown): value is Omit<AuthOffer, 'service'> =>
	isRecord(value) &&
	typeof value.attempt === 'string' &&
	Array.isArray(value.providers);
const isRefusal = (
	value: unknown
): value is { error: string; message: string } =>
	isRecord(value) &&
	typeof value.error === 'string' &&
	typeof value.message === 'string';
const STATUSES = [
	'choose_password',
	'code_sent',
	'company',
	'done',
	'second_step'
];
const isAnswer = (value: unknown): value is AuthAnswer =>
	isRecord(value) && STATUSES.includes(`${value.status}`);

/** Ask the app to sign someone in, exactly as a sign-in button would. The app keeps its own
 *  cookies about it, and its redirect takes the request on to the service. */
export const askForOffer = async (loginUrl: string) => {
	const response = await fetch(loginUrl, {
		credentials: 'same-origin',
		headers: { accept: OFFER_TYPE }
	});
	const body: unknown = await response.json();
	if (isRefusal(body)) throw new Error(body.message);
	if (!response.ok || !isOffer(body))
		throw new Error(
			`${loginUrl} did not lead to the sign-in service (${response.status}).`
		);

	const offer: AuthOffer = { ...body, service: new URL(response.url).origin };

	return offer;
};

/** Send one step. Never with cookies: the service does not use any here. */
export const sendStep = async (
	{ attempt, service }: AuthOffer,
	step: string,
	fields: Record<string, string>
) => {
	const response = await fetch(`${service}/embed/${step}`, {
		body: JSON.stringify({ attempt, ...fields }),
		credentials: 'omit',
		headers: { 'content-type': 'application/json' },
		method: 'POST'
	}).catch(() => undefined);
	if (response === undefined) return OFFLINE;
	const body: unknown = await response.json().catch(() => undefined);
	if (isAnswer(body)) return body;
	if (!isRefusal(body)) return FAILED;
	const refusal: AuthAnswer = { ...body, status: 'refused' };

	return refusal;
};
