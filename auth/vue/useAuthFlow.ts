import {
	computed,
	onMounted,
	onScopeDispose,
	shallowRef,
	toValue,
	type MaybeRefOrGetter
} from 'vue';
import { createAuthFlow, type AuthFlowOptions } from '../core/flow';
import { describeScreen } from '../core/screen';
import { DEFAULT_TEXTS, type AuthTexts } from '../core/texts';

export type UseAuthFlowOptions = AuthFlowOptions & {
	/** Your own words, for any or all of them. */
	texts?: MaybeRefOrGetter<Partial<AuthTexts> | undefined>;
};

/** A sign-in without any interface, to draw your own: `screen` is what to show right now,
 *  and `state` and `flow` are underneath it. */
export const useAuthFlow = ({ texts, ...options }: UseAuthFlowOptions = {}) => {
	const flow = createAuthFlow(options);
	const state = shallowRef(flow.getState());
	onScopeDispose(
		flow.subscribe(() => {
			state.value = flow.getState();
		})
	);
	onMounted(() => void flow.start());
	const screen = computed(() =>
		describeScreen(flow, state.value, {
			...DEFAULT_TEXTS,
			...toValue(texts)
		})
	);

	return { flow, screen, state };
};
