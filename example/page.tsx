import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { SignIn, UserButton } from '../auth/react/index';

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

const STYLES: Record<string, string | undefined> = {
	'As it comes': undefined,
	Harbor: 'harbor',
	Ticket: 'ticket'
};
const THEMES = ['System', 'Light', 'Dark'];

const Page = () => {
	const [customer, setCustomer] = useState<Customer | null>();
	const [style, setStyle] = useState('As it comes');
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
				{customer != null && (
					<UserButton
						className={STYLES[style]}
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
				{customer === null && <SignIn className={STYLES[style]} />}
			</main>
		</>
	);
};

const root = document.getElementById('root');
if (root !== null) createRoot(root).render(<Page />);
