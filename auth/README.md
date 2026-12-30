# Sign in from your own pages

Sign in, create an account, reset a password and a user menu, inside your site instead of on
a separate page. For apps that use hosted sign-in from [absoluteauth.com](https://absoluteauth.com).

Your app needs a server that already signs people in with it: a plain link to
`/oauth2/absolutejs/authorization` (or your own login address) works. The components start the
same sign-in and end at the same return address, so nothing on your server changes.

They work on the addresses your app returns to. Anywhere else, people get a button to the
hosted page.

## React

```tsx
import { SignIn, UserButton } from '@absolutejs/components/auth/react';
import '@absolutejs/components/auth/styles.css';

<SignIn />;
<UserButton user={{ email: 'ann@example.com' }} onSignOut={signOut} />;
```

`SignIn`, `SignUp` and `ForgotPassword` lead to each other, so one is enough. They take
`loginUrl`, `title`, `texts`, `className` and `style`.

## Make it yours

It uses your page's font, and follows its light or dark `color-scheme`. The accent is the one
chosen for your sign-in. Change the rest with variables:

```css
.abs-auth {
	--abs-auth-accent: #0b6e4f;
	--abs-auth-on-accent: white;
	--abs-auth-radius: 1.5rem;
}
```

Also `--abs-auth-surface`, `-ink`, `-soft`, `-line`, `-problem`, `-gap` and `-padding`. Every
part has an `abs-auth-…` class, and your own CSS always wins over ours.

For an interface that is all your own, `useAuthFlow()` gives you the state and the steps.

## What opens another page

Google and the other providers, a company's own sign-in, and passkeys. They all come back to
your app.
