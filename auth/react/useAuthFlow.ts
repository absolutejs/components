import { useEffect, useState, useSyncExternalStore } from 'react';
import { createAuthFlow, type AuthFlowOptions } from '../core/flow';
import { describeScreen } from '../core/screen';
import { DEFAULT_TEXTS, type AuthTexts } from '../core/texts';

export type UseAuthFlowOptions = AuthFlowOptions & {
	/** Your own words, for any or all of them. */
	texts?: Partial<AuthTexts>;
};

/** A sign-in without any interface, to draw your own: `screen` is what to show right now,
 *  and `state` and `flow` are underneath it. The options count when it first appears. */
export const useAuthFlow = ({ texts, ...options }: UseAuthFlowOptions = {}) => {
	const [flow] = useState(() => createAuthFlow(options));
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
