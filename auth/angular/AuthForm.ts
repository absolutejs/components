import { NgTemplateOutlet } from '@angular/common';
import {
	afterRenderEffect,
	ChangeDetectionStrategy,
	Component,
	computed,
	Directive,
	ElementRef,
	inject,
	input
} from '@angular/core';
import type { AuthFlowOptions } from '../core/flow';
import {
	chosenColors,
	classOf,
	type AuthClassNames,
	type AuthPart
} from '../core/parts';
import { valuesOf, type AuthField } from '../core/screen';
import { DEFAULT_TEXTS, type AuthTexts } from '../core/texts';
import { injectAuthFlow } from './injectAuthFlow';
import { AuthMark, focusFirstField, makeId } from './parts';

@Directive()
export abstract class AuthForm {
	/** Your own classes, Tailwind's for example, for any of the parts. */
	readonly classNames = input<AuthClassNames>();
	/** The heading, or `false` when your page has one. */
	readonly heading = input<string | false>();
	/** Where your app starts a sign-in. */
	readonly loginUrl = input<string>();
	readonly navigate = input<(url: string) => void>();
	/** Your own words, for any or all of them. */
	readonly texts = input<Partial<AuthTexts>>();

	private readonly host: HTMLElement = inject(ElementRef).nativeElement;
	private readonly auth;
	readonly id = makeId();
	readonly screen;
	readonly state;
	readonly title;
	readonly colors;
	readonly words = computed(() => ({ ...DEFAULT_TEXTS, ...this.texts() }));

	constructor(view: NonNullable<AuthFlowOptions['view']>) {
		this.auth = injectAuthFlow({
			loginUrl: () => this.loginUrl(),
			navigate: (url) => {
				const navigate = this.navigate();
				if (navigate) navigate(url);
				else window.location.assign(url);
			},
			texts: () => this.texts(),
			view
		});
		const { screen, state } = this.auth;
		this.screen = screen;
		this.state = state;
		this.colors = computed(() => chosenColors(state().offer));
		this.title = computed(() => {
			const heading = this.heading();

			return heading !== undefined && state().view === view
				? heading
				: screen().title;
		});
		const shown = computed(() =>
			screen()
				.fields.map(({ key }) => key)
				.join()
		);
		let before: string | undefined;
		afterRenderEffect(() => {
			const now = shown();
			if (before !== undefined && before !== now)
				focusFirstField(this.host);
			before = now;
		});
	}

	hintOf({ hint, key }: AuthField) {
		return hint === undefined ? null : `${this.id}-${key}-hint`;
	}
	part(name: AuthPart) {
		return classOf(name, this.classNames());
	}
	send(event: Event) {
		event.preventDefault();
		if (event.currentTarget instanceof HTMLFormElement)
			this.screen().send(valuesOf(event.currentTarget));
	}
	type(event: Event) {
		if (
			event.target instanceof HTMLInputElement &&
			event.target.name === 'email'
		)
			this.auth.flow.setEmail(event.target.value);
	}
}

const host = {
	'[attr.aria-label]': 'screen().title',
	'[attr.data-view]': 'state().view',
	'[class]': "part('root')",
	'[style]': 'colors()',
	role: 'region'
};

const template = `
	@if (title() !== false) {
		<h2 [class]="part('title')">{{ title() }}</h2>
	}
	<p role="alert" [class]="part('problem')">{{ screen().problem }}</p>
	@if (screen().note !== undefined) {
		<p [class]="part('note')">{{ screen().note }}</p>
	}
	@if (screen().href === undefined) {
		<form method="post" [class]="part('form')" (input)="type($event)" (submit)="send($event)">
			@for (field of screen().fields; track field.key) {
				<ng-template #control>
					<input
						required
						[attr.aria-describedby]="hintOf(field)"
						[attr.autocomplete]="field.autoComplete"
						[attr.inputmode]="field.inputMode"
						[attr.maxlength]="field.maxLength"
						[attr.minlength]="field.minLength"
						[attr.name]="field.name"
						[class]="part('input')"
						[hidden]="field.hidden"
						[id]="id + '-' + field.key"
						[readOnly]="field.hidden"
						[type]="field.type"
						[value]="field.name === 'email' ? screen().email : ''"
					/>
				</ng-template>
				@if (field.hidden) {
					<ng-container [ngTemplateOutlet]="control" />
				} @else {
					<div [class]="part('field')">
						<label [attr.for]="id + '-' + field.key" [class]="part('label')">{{
							field.label
						}}</label>
						<ng-container [ngTemplateOutlet]="control" />
						@if (field.hint !== undefined) {
							<small [class]="part('hint')" [id]="hintOf(field)">{{ field.hint }}</small>
						}
					</div>
				}
			}
			<button
				type="submit"
				[attr.aria-busy]="screen().busy"
				[class]="part('button')"
				[disabled]="screen().busy"
				>{{ screen().button }}</button
			>
		</form>
	} @else {
		<a [attr.href]="screen().href" [class]="part('button')">{{ screen().button }}</a>
	}
	@if (screen().others.length > 0) {
		<div [class]="part('others')">
			<p [class]="part('divider')">{{ words().or }}</p>
			@for (other of screen().others; track other.key) {
				<button
					type="button"
					[class]="part('other')"
					[disabled]="screen().busy"
					(click)="other.press()"
				>
					<abs-auth-mark [classes]="part('mark')" [icon]="other.icon" />
					{{ other.label }}
				</button>
			}
		</div>
	}
	@if (screen().links.length > 0) {
		<div [class]="part('links')">
			@for (link of screen().links; track link.key) {
				<button
					type="button"
					[class]="part('link')"
					[disabled]="screen().busy"
					(click)="link.press()"
					>{{ link.label }}</button
				>
			}
		</div>
	}
	@if (screen().badge) {
		<p [class]="part('badge')">
			{{ words().poweredBy }} <a href="https://absoluteauth.com">AbsoluteJS</a>
		</p>
	}
`;

/** Choose a new password with an emailed code. */
@Component({
	changeDetection: ChangeDetectionStrategy.OnPush,
	host,
	imports: [AuthMark, NgTemplateOutlet],
	selector: 'abs-forgot-password',
	template
})
export class ForgotPassword extends AuthForm {
	constructor() {
		super('forgot');
	}
}

/** Sign in, and from there everything that goes with it. */
@Component({
	changeDetection: ChangeDetectionStrategy.OnPush,
	host,
	imports: [AuthMark, NgTemplateOutlet],
	selector: 'abs-sign-in',
	template
})
export class SignIn extends AuthForm {
	constructor() {
		super('sign-in');
	}
}

/** Create an account. */
@Component({
	changeDetection: ChangeDetectionStrategy.OnPush,
	host,
	imports: [AuthMark, NgTemplateOutlet],
	selector: 'abs-sign-up',
	template
})
export class SignUp extends AuthForm {
	constructor() {
		super('sign-up');
	}
}
