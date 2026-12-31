import {
	afterNextRender,
	computed,
	DestroyRef,
	inject,
	signal
} from '@angular/core';
import { createAuthFlow, type AuthFlowOptions } from '../core/flow';
import { describeScreen } from '../core/screen';
import { DEFAULT_TEXTS, type AuthTexts } from '../core/texts';

export type InjectAuthFlowOptions = AuthFlowOptions & {
	/** Your own words, for any or all of them. */
	texts?: () => Partial<AuthTexts> | undefined;
};

/** A sign-in without any interface, to draw your own: `screen` is what to show right now,
 *  and `state` and `flow` are underneath it. */
export const injectAuthFlow = ({
	texts,
	...options
}: InjectAuthFlowOptions = {}) => {
	const flow = createAuthFlow(options);
	const state = signal(flow.getState());
	inject(DestroyRef).onDestroy(
		flow.subscribe(() => state.set(flow.getState()))
	);
	afterNextRender(() => void flow.start());
	const screen = computed(() =>
		describeScreen(flow, state(), { ...DEFAULT_TEXTS, ...texts?.() })
	);

	return { flow, screen, state: state.asReadonly() };
};
