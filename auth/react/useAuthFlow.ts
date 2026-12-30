import { useEffect, useState, useSyncExternalStore } from 'react';
import { createAuthFlow, type AuthFlowOptions } from '../core/flow';

/** A sign-in without any interface, to draw your own. The options count when it first
 *  appears. */
export const useAuthFlow = (options: AuthFlowOptions = {}) => {
	const [flow] = useState(() => createAuthFlow(options));
	const state = useSyncExternalStore(
		flow.subscribe,
		flow.getState,
		flow.getState
	);
	useEffect(() => {
		void flow.start();
	}, [flow]);

	return { flow, state };
};
