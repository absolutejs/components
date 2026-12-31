<script setup lang="ts">
import {
	ProviderMark,
	useAuthFlow,
	valuesOf,
	type AuthFlow
} from '@absolutejs/components/auth/vue';
import { nextTick, useId, useTemplateRef, watch } from 'vue';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const props = defineProps<{ flow?: AuthFlow; loginUrl?: string }>();
const { flow, screen } = useAuthFlow(props);
const id = useId();
const form = useTemplateRef<HTMLFormElement>('form');

const send = () => {
	if (form.value) screen.value.send(valuesOf(form.value));
};
watch(
	() => screen.value.fields.map(({ key }) => key).join(),
	async () => {
		await nextTick();
		form.value
			?.querySelector<HTMLInputElement>('div:not([hidden]) > input')
			?.focus();
	}
);
</script>

<template>
	<section :aria-label="screen.title" class="grid w-full max-w-sm gap-4">
		<h2 class="text-xl font-semibold tracking-tight">{{ screen.title }}</h2>
		<p class="text-sm text-destructive empty:hidden" role="alert">{{ screen.problem }}</p>
		<p v-if="screen.note" class="text-sm">{{ screen.note }}</p>
		<Button v-if="screen.href" as="a" :href="screen.href">{{ screen.button }}</Button>
		<form v-else ref="form" class="grid gap-4" method="post" @submit.prevent="send">
			<div
				v-for="field in screen.fields"
				:key="field.key"
				class="grid gap-2"
				:hidden="field.hidden"
			>
				<Label :for="`${id}-${field.key}`">{{ field.label }}</Label>
				<Input
					v-if="field.name === 'email'"
					:id="`${id}-${field.key}`"
					:autocomplete="field.autoComplete"
					:model-value="screen.email"
					:name="field.name"
					required
					:type="field.type"
					@update:model-value="flow.setEmail(String($event))"
				/>
				<Input
					v-else
					:id="`${id}-${field.key}`"
					:autocomplete="field.autoComplete"
					:inputmode="field.inputMode"
					:maxlength="field.maxLength"
					:minlength="field.minLength"
					:name="field.name"
					required
					:type="field.type"
				/>
				<p v-if="field.hint" class="text-sm text-muted-foreground">{{ field.hint }}</p>
			</div>
			<Button :disabled="screen.busy" type="submit">{{ screen.button }}</Button>
		</form>
		<Button
			v-for="other in screen.others"
			:key="other.key"
			:disabled="screen.busy"
			type="button"
			variant="outline"
			@click="other.press"
		>
			<ProviderMark :icon="other.icon" />
			{{ other.label }}
		</Button>
		<div class="flex flex-wrap justify-between gap-x-4">
			<Button
				v-for="link in screen.links"
				:key="link.key"
				class="px-0"
				:disabled="screen.busy"
				type="button"
				variant="link"
				@click="link.press"
			>
				{{ link.label }}
			</Button>
		</div>
		<p v-if="screen.badge" class="text-center text-sm text-muted-foreground">
			Powered by <a class="font-medium" href="https://absoluteauth.com">AbsoluteJS</a>
		</p>
	</section>
</template>
