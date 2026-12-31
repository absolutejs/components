# Sign in from your own pages

Sign in, create an account, reset a password and a user menu, inside your site instead of on
a separate page. For apps that use hosted sign-in from [absoluteauth.com](https://absoluteauth.com).

Your app needs a server that already signs people in with it: a plain link to
`/oauth2/absolutejs/authorization` (or your own login address) works. The components start the
same sign-in and end at the same return address, so nothing on your server changes.

They work on the addresses your app returns to. Anywhere else, people get a button to the
hosted page.

## Put it in your page

One place in your header: a sign-in button that opens the form, and once somebody is signed in,
their picture and a menu. `user` is whoever your app says is signed in, or `null`.

**React**

```tsx
import { AuthDropdown } from '@absolutejs/components/auth/react';
import '@absolutejs/components/auth/styles.css';

<AuthDropdown
	user={user}
	onSignOut={signOut}
	links={[{ href: '/orders', label: 'Orders' }]}
/>;
```

**Vue** (`@absolutejs/components/auth/vue`)

```vue
<AuthDropdown :user="user" @sign-out="signOut" />
```

**Svelte** (`@absolutejs/components/auth/svelte`)

```svelte
<AuthDropdown {user} onSignOut={signOut} />
```

**Angular** (`@absolutejs/components/auth/angular`)

```html
<abs-auth-dropdown [user]="user()" (signOut)="signOut()" />
```

**HTML**, with no build: load `auth/elements.js` as a module.

```html
<abs-auth-dropdown user-email="ann@example.com" sign-out-url="/oauth2/signout">
	<a href="/orders">Orders</a>
</abs-auth-dropdown>
```

Leave `user-email` out when nobody is signed in. `sign-out-url` is sent a `DELETE`. To end the
session yourself, listen for `abs-sign-out`.

**HTMX** (`@absolutejs/components/auth/htmx`): the same elements, wherever they are swapped in.

```html
<abs-auth-dropdown
	user-email="ann@example.com"
	hx-delete="/oauth2/signout"
	hx-trigger="abs-sign-out"
></abs-auth-dropdown>
```

`SignIn`, `SignUp` and `ForgotPassword` are the form on its own (`<abs-sign-in>` and so on), and
`UserButton` is the menu on its own. The forms lead to each other, so one is enough.

## Or copy it into your project

If your project uses [shadcn](https://ui.shadcn.com), one command puts the form and the dropdown
in your own `components` folder, made from your own buttons, inputs and colors. The files are
yours to change. What does the signing in stays in this package, so its fixes still reach you.

```sh
# React
npx shadcn@latest add absolutejs/components/auth-dropdown
# Vue
npx shadcn-vue@latest add absolutejs/components/vue-auth-dropdown
# Svelte
npx shadcn-svelte@latest add https://raw.githubusercontent.com/absolutejs/components/main/r/svelte/auth-dropdown.json
```

For the form without the dropdown, end it in `auth-form` instead.

## Make it yours

It uses your page's font, and follows its light or dark `color-scheme`. The accent is the one
chosen for your sign-in. From a little to everything:

**A few variables.** `--abs-auth-accent`, `-on-accent`, `-surface`, `-ink`, `-soft`, `-line`,
`-problem`, `-radius`, `-gap` and `-padding`.

```css
:root {
	--abs-auth-accent: #0b6e4f;
	--abs-auth-radius: 1.5rem;
}
```

**Your own classes on any part.** With Tailwind 4, load `auth/tailwind.css` instead of
`auth/styles.css`: the same look, where Tailwind's classes win over it. With your own CSS, load
yours after ours.

```tsx
<AuthDropdown classNames={{ button: 'rounded-full bg-fuchsia-600', title: 'text-3xl' }} … />
```

In HTML it is `class-button="…"`. The parts: `root`, `title`, `problem`, `note`, `form`,
`field`, `label`, `input`, `hint`, `button`, `others`, `divider`, `other`, `mark`, `links`,
`link`, `badge`, and for the dropdown `dropdown`, `trigger`, `panel`, `avatar`, `menu`,
`person`, `item`. Each is also a plain class to use in your CSS: `.abs-auth-button`.

**None of our CSS.** Leave the stylesheet out, and only your styles are left.

**Your own words.** `texts={{ signIn: 'Log in' }}`, or `text-sign-in="Log in"` in HTML.

**Your own interface.** `useAuthFlow()` (`injectAuthFlow()` in Angular, `createAuthFlow()`
anywhere) does the work and draws nothing. Its `screen` is what to show right now: fields,
buttons, links and problems, and what to call when they are used.

## What opens another page

Google and the other providers, a company's own sign-in, and passkeys. They all come back to
your app.

## In a style guide or a test

`createPreviewFlow()` moves from step to step like the real one and sends nothing anywhere:
`<SignIn flow={createPreviewFlow()} />`.
