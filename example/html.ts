import '../dist/auth/elements.js';
import { greeting, readCustomer } from './session';

/* A server would write this into the page. This one has none that draws pages. */
const customer = await readCustomer();
const dropdown = document.querySelector('abs-auth-dropdown');
if (customer !== null) dropdown?.setAttribute('user-email', customer.email);
dropdown?.removeAttribute('hidden');
const text = document.querySelector('h1 + p');
if (text !== null) text.textContent = greeting(customer);
