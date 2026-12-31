import '@angular/compiler';
import { Component, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { AuthDropdown } from '../dist/auth/angular/index.js';
import {
	endSession,
	greeting,
	LINKS,
	readCustomer,
	type Customer
} from './session';

@Component({
	imports: [AuthDropdown],
	selector: 'shop-page',
	template: `
		<header>
			<strong>Harbor Coffee</strong>
			<abs-auth-dropdown
				[links]="links"
				[user]="customer()"
				(signOut)="signOut()"
			/>
		</header>
		<h1>Angular</h1>
		<p>{{ greeting(customer()) }}</p>
	`
})
class ShopPage {
	readonly customer = signal<Customer | null | undefined>(undefined);
	readonly greeting = greeting;
	readonly links = LINKS;

	constructor() {
		void readCustomer().then((customer) => this.customer.set(customer));
	}
	async signOut() {
		await endSession();
		this.customer.set(null);
	}
}

await bootstrapApplication(ShopPage);
