import {
	afterNextRender,
	ChangeDetectionStrategy,
	Component,
	computed,
	effect,
	ElementRef,
	inject,
	Injector,
	input,
	output,
	signal,
	viewChild
} from '@angular/core';
import {
	classOf,
	closeOnLeave,
	initialsOf,
	type AuthClassNames,
	type AuthPart,
	type AuthUser
} from '../core/parts';
import { DEFAULT_TEXTS, type AuthTexts } from '../core/texts';
import { SignIn } from './AuthForm';
import { focusFirstField, makeId } from './parts';

/** A button with something under it, for the two below. */
@Component({
	changeDetection: ChangeDetectionStrategy.OnPush,
	host: { style: 'display: contents' },
	selector: 'abs-auth-dropdown-box',
	template: `
		<button
			#toggle
			type="button"
			[attr.aria-controls]="id"
			[attr.aria-expanded]="isOpen()"
			[attr.aria-label]="label()"
			[class]="part(trigger())"
			(click)="press()"
		>
			@if (imageUrl()) {
				<img alt="" [src]="imageUrl()" />
			} @else {
				{{ text() }}
			}
		</button>
		<div
			[class]="part(panel())"
			[id]="id"
			[style.display]="isOpen() ? null : 'none'"
		>
			<ng-content />
		</div>
	`
})
export class AuthDropdownBox {
	readonly classNames = input<AuthClassNames>();
	readonly imageUrl = input<string>();
	readonly label = input<string>();
	readonly panel = input.required<'menu' | 'panel'>();
	readonly text = input.required<string>();
	readonly trigger = input.required<'avatar' | 'trigger'>();

	private readonly box: HTMLElement = inject(ElementRef).nativeElement;
	private readonly injector = inject(Injector);
	private readonly toggle =
		viewChild.required<ElementRef<HTMLButtonElement>>('toggle');
	readonly id = makeId();
	readonly isOpen = signal(false);
	/** What is inside is only made once it is wanted. */
	readonly wasOpened = signal(false);

	constructor() {
		effect((onCleanup) => {
			if (!this.isOpen()) return;
			onCleanup(
				closeOnLeave(this.box, (reason) => {
					this.isOpen.set(false);
					if (reason === 'escape')
						this.toggle().nativeElement.focus();
				})
			);
		});
	}

	part(name: AuthPart) {
		return classOf(name, this.classNames());
	}
	press() {
		this.isOpen.set(!this.isOpen());
		this.wasOpened.set(true);
		if (!this.isOpen() || this.panel() === 'menu') return;
		afterNextRender(() => focusFirstField(this.box), {
			injector: this.injector
		});
	}
}

/** Who is signed in, and a menu to sign out from. What is inside it is added to the menu. */
@Component({
	changeDetection: ChangeDetectionStrategy.OnPush,
	host: { '[class]': "part('dropdown')" },
	imports: [AuthDropdownBox],
	selector: 'abs-user-button',
	template: `
		<abs-auth-dropdown-box
			panel="menu"
			trigger="avatar"
			[classNames]="classNames()"
			[imageUrl]="user().imageUrl"
			[label]="user().name ?? user().email"
			[text]="initials()"
		>
			<p [class]="part('person')">
				@if (user().name) {
					<strong>{{ user().name }}</strong>
				}
				<span>{{ user().email }}</span>
			</p>
			@for (link of links(); track link.href) {
				<a [class]="part('item')" [href]="link.href">{{
					link.label
				}}</a>
			}
			<ng-content />
			<button
				type="button"
				[class]="part('item')"
				(click)="signOut.emit()"
			>
				{{ texts()?.signOut ?? defaults.signOut }}
			</button>
		</abs-auth-dropdown-box>
	`
})
export class UserButton {
	/** Your own classes, Tailwind's for example, for any of the parts. */
	readonly classNames = input<AuthClassNames>();
	/** Your own pages about the account. */
	readonly links = input<{ href: string; label: string }[]>([]);
	/** Your own words, for any or all of them. */
	readonly texts = input<Partial<AuthTexts>>();
	/** Whoever your app says is signed in. */
	readonly user = input.required<AuthUser>();
	/** End your app's session. */
	readonly signOut = output<void>();

	readonly defaults = DEFAULT_TEXTS;
	readonly initials = computed(() => initialsOf(this.user()));

	part(name: AuthPart) {
		return classOf(name, this.classNames());
	}
}

/** One place in your header: a sign-in button that opens the form, and once somebody is signed
 *  in, their picture and menu. */
@Component({
	changeDetection: ChangeDetectionStrategy.OnPush,
	host: { '[class]': 'classes()' },
	imports: [AuthDropdownBox, SignIn, UserButton],
	selector: 'abs-auth-dropdown',
	template: `
		@if (user(); as person) {
			<abs-user-button
				[classNames]="classNames()"
				[links]="links()"
				[texts]="texts()"
				[user]="person"
				(signOut)="signOut.emit()"
			>
				<ng-content />
			</abs-user-button>
		} @else if (user() === null) {
			<abs-auth-dropdown-box
				#box
				panel="panel"
				trigger="trigger"
				[classNames]="classNames()"
				[text]="texts()?.signIn ?? defaults.signIn"
			>
				@if (box.wasOpened()) {
					<abs-sign-in
						[classNames]="classNames()"
						[heading]="heading()"
						[loginUrl]="loginUrl()"
						[navigate]="navigate()"
						[texts]="texts()"
					/>
				}
			</abs-auth-dropdown-box>
		}
	`
})
export class AuthDropdown {
	/** Your own classes, Tailwind's for example, for any of the parts. */
	readonly classNames = input<AuthClassNames>();
	/** The heading, or `false` when your page has one. */
	readonly heading = input<string | false>();
	/** Your own pages about the account. */
	readonly links = input<{ href: string; label: string }[]>([]);
	/** Where your app starts a sign-in. */
	readonly loginUrl = input<string>();
	readonly navigate = input<(url: string) => void>();
	/** Your own words, for any or all of them. */
	readonly texts = input<Partial<AuthTexts>>();
	/** Whoever your app says is signed in, `null` for nobody. Leave it out while you do not
	 *  know yet, and nothing shows. */
	readonly user = input<AuthUser | null>();
	/** End your app's session. */
	readonly signOut = output<void>();

	readonly classes = computed(() =>
		this.user() ? '' : classOf('dropdown', this.classNames())
	);
	readonly defaults = DEFAULT_TEXTS;
}
