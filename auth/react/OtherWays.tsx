import type { AuthProvider } from '../core/service';
import { fill } from '../core/texts';
import type { ViewProps } from './parts';

type MarkProps = Pick<AuthProvider, 'icon'>;
const Mark = ({ icon }: MarkProps) => {
	if (icon === null) return null;

	return icon.inked ? (
		<span
			aria-hidden="true"
			className="abs-auth-mark abs-auth-mark-inked"
			style={{ maskImage: `url("${icon.url}")` }}
		/>
	) : (
		<img alt="" className="abs-auth-mark" src={icon.url} />
	);
};

/** The providers this app offers, and passkeys. They open pages of their own. */
export const OtherWays = ({ flow, state, texts }: ViewProps) => {
	const { busy, offer, view } = state;
	const providers = offer?.providers ?? [];
	const passkey = view === 'sign-in' && offer?.passkeyUrl != null;
	if (providers.length === 0 && !passkey) return null;

	return (
		<div className="abs-auth-others">
			<p className="abs-auth-or">{texts.or}</p>
			{providers.map(({ icon, label, provider }) => (
				<button
					className="abs-auth-button abs-auth-other"
					disabled={busy}
					key={provider}
					onClick={() => void flow.goTo({ provider })}
					type="button"
				>
					<Mark icon={icon} />
					{fill(texts.continueWith, { provider: label })}
				</button>
			))}
			{passkey && (
				<button
					className="abs-auth-button abs-auth-other"
					disabled={busy}
					onClick={() => void flow.goTo('passkey')}
					type="button"
				>
					{texts.passkey}
				</button>
			)}
		</div>
	);
};
