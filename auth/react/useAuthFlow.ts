import { useEffect, useState, useSyncExternalStore } from 'react';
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
	texts?: Partial<AuthTexts>;
};

/** A sign-in without any interface, to draw your own: `screen` is what to show right now,
 *  and `state` and `flow` are underneath it. The options count when it first appears. */
export const useAuthFlow = ({
	flow: given,
	texts,
	...options
}: UseAuthFlowOptions = {}) => {
	const [made] = useState(() => given ?? createAuthFlow(options));
	const flow = given ?? made;
	const state = useSyncExternalStore(
		flow.subscribe,
		flow.getState,
		flow.getState
	);
	useEffect(() => {
		void flow.start();
	}, [flow]);

	return {
		flow,
		screen: describeScreen(flow, state, { ...DEFAULT_TEXTS, ...texts }),
		state
	};
};
