import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthDropdown, SignIn, type AuthClassNames } from '../auth/react/index';

type Customer = { email: string };
type ChoiceProps = {
	name: string;
	onChoose: (value: string) => void;
	options: string[];
	value: string;
};

const Choice = ({ name, onChoose, options, value }: ChoiceProps) => (
	<fieldset>
		<legend>{name}</legend>
		{options.map((option) => (
			<label key={option}>
				<input
					checked={option === value}
					name={name}
					onChange={() => onChoose(option)}
					type="radio"
				/>{' '}
				{option}
			</label>
		))}
	</fieldset>
);

type Style = { className?: string; classNames?: AuthClassNames };

/* Nothing but Tailwind's own classes. */
const WIDE =
	'w-full rounded-full border-0 bg-linear-to-r from-fuchsia-600 to-orange-500 py-3 text-white shadow-lg shadow-fuchsia-500/30';
const TAILWIND: AuthClassNames = {
	avatar: 'size-11 bg-fuchsia-600 text-white ring-4 ring-fuchsia-500/25',
	button: WIDE,
	field: 'gap-1',
	input: 'rounded-none border-0 border-b-2 border-fuchsia-600 px-0 text-lg',
	label: 'text-sm font-normal text-fuchsia-700 dark:text-fuchsia-300',
	link: 'text-sm no-underline hover:underline',
	menu: 'rounded-3xl bg-white p-3 dark:bg-fuchsia-950',
	other: 'rounded-full border-2 border-fuchsia-600/40',
	panel: 'sm:w-96 rounded-3xl bg-white p-2 dark:bg-fuchsia-950',
	root: 'bg-white dark:bg-fuchsia-950',
	title: 'text-center text-3xl font-light',
	trigger: 'rounded-full bg-fuchsia-600 px-6 text-white'
};
const STYLES: Record<string, Style> = {
	'As it comes': {},
	Harbor: { className: 'harbor' },
	Ticket: { className: 'ticket' },
	Tailwind: { classNames: TAILWIND }
};
const PLACES = ['Dropdown', 'On the page'];
const THEMES = ['System', 'Light', 'Dark'];

const Page = () => {
	const [customer, setCustomer] = useState<Customer | null>();
	const [style, setStyle] = useState('As it comes');
	const [place, setPlace] = useState('Dropdown');
	const [theme, setTheme] = useState('System');
	useEffect(() => {
		void fetch('/oauth2/status')
			.then((response) => response.json())
			.then(({ user }) => setCustomer(user ?? null));
	}, []);
	useEffect(() => {
		document.documentElement.dataset.theme = theme.toLowerCase();
	}, [theme]);

	const signOut = async () => {
		await fetch('/oauth2/signout', { method: 'DELETE' });
		setCustomer(null);
	};

	return (
		<>
			<header>
				<strong>Harbor Coffee</strong>
				{(customer != null || place === 'Dropdown') && (
					<AuthDropdown
						{...STYLES[style]}
						links={[{ href: '#orders', label: 'Your orders' }]}
						onSignOut={signOut}
						user={customer}
					/>
				)}
			</header>
			<main>
				<div>
					<h1>Coffee that is still warm from the roaster</h1>
					<p>
						{customer == null
							? 'Sign in to see your orders and the roasts we keep for regulars.'
							: `Welcome back, ${customer.email}.`}
					</p>
					<Choice
						name="Place"
						onChoose={setPlace}
						options={PLACES}
						value={place}
					/>
					<Choice
						name="Style"
						onChoose={setStyle}
						options={Object.keys(STYLES)}
						value={style}
					/>
					<Choice
						name="Theme"
						onChoose={setTheme}
						options={THEMES}
						value={theme}
					/>
				</div>
				{customer === null && place !== 'Dropdown' && (
					<SignIn {...STYLES[style]} />
				)}
			</main>
		</>
	);
};

const root = document.getElementById('root');
if (root !== null) createRoot(root).render(<Page />);
