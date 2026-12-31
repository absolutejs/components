import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { AuthProvider } from '../core/service';

let made = 0;
/** Ties a label to its field. */
export const makeId = () => {
	made += 1;

	return `abs-auth-${made}`;
};

export const focusFirstField = (box: Element) =>
	box.querySelector<HTMLInputElement>('input:not([hidden])')?.focus();

/** A provider's mark. An inked one takes the color of the text around it. */
@Component({
	changeDetection: ChangeDetectionStrategy.OnPush,
	host: { style: 'display: contents' },
	selector: 'abs-auth-mark',
	template: `
		@if (icon(); as mark) {
			@if (mark.inked) {
				<svg
					aria-hidden="true"
					height="20"
					viewBox="0 0 24 24"
					width="20"
					[attr.class]="classes()"
				>
					<svg:mask style="mask-type: alpha" [attr.id]="id">
						<svg:image
							height="24"
							width="24"
							[attr.href]="mark.url"
						/>
					</svg:mask>
					<svg:rect
						fill="currentColor"
						height="24"
						width="24"
						[attr.mask]="'url(#' + id + ')'"
					/>
				</svg>
			} @else {
				<img
					alt=""
					height="20"
					width="20"
					[class]="classes()"
					[src]="mark.url"
				/>
			}
		}
	`
})
export class AuthMark {
	readonly classes = input('');
	readonly icon = input.required<AuthProvider['icon']>();
	readonly id = makeId();
}
