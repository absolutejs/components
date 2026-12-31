import { onDestroy, onMount } from 'svelte';
import {
	createAuthFlow,
	type AuthFlow,
	type AuthFlowOptions
} from '../core/flow';
import { describeScreen } from '../core/screen';
import { DEFAULT_TEXTS, type AuthTexts } from '../core/texts';

export type UseAuthFlowOptions = AuthFlowOptions & {
	/** One you made with `createAuthFlow()`, to keep it when what draws it goes away. */
	flow?: AuthFlow;
	/** Your own words, for any or all of them. */
	texts?: () => Partial<AuthTexts> | undefined;
};

/** A sign-in without any interface, to draw your own: `screen` is what to show right now,
 *  and `state` and `flow` are underneath it. Read them from what this returns, without taking
 *  it apart, so that they stay up to date. */
export const useAuthFlow = ({
	flow: given,
	texts,
	...options
}: UseAuthFlowOptions = {}) => {
	const flow = given ?? createAuthFlow(options);
	let state = $state.raw(flow.getState());
	onDestroy(
		flow.subscribe(() => {
			state = flow.getState();
		})
	);
	onMount(() => void flow.start());
	const screen = $derived(
		describeScreen(flow, state, { ...DEFAULT_TEXTS, ...texts?.() })
	);

	return {
		flow,
		get screen() {
			return screen;
		},
		get state() {
			return state;
		}
	};
};
