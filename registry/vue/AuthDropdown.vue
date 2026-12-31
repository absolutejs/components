<script setup lang="ts">
import {
	createAuthFlow,
	initialsOf,
	type AuthUser
} from '@absolutejs/components/auth/vue';
import AuthForm from '@/components/AuthForm.vue';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
	Popover,
	PopoverContent,
	PopoverTrigger
} from '@/components/ui/popover';

const props = defineProps<{
	links?: { href: string; label: string }[];
	/** Where your app starts a sign-in. */
	loginUrl?: string;
	/** `null` for nobody. Leave it out while you do not know yet. */
	user?: AuthUser | null;
}>();
/** End your app's session. */
defineEmits<{ signOut: [] }>();

// Kept here, so that closing the form to look for a code does not lose the place.
const flow = createAuthFlow({ loginUrl: () => props.loginUrl });
</script>

<template>
	<Popover v-if="user === null" key="out">
		<PopoverTrigger as-child>
			<Button>Sign in</Button>
		</PopoverTrigger>
		<PopoverContent align="end" class="w-96 max-w-[calc(100vw-2rem)] p-6">
			<AuthForm :flow="flow" />
		</PopoverContent>
	</Popover>
	<Popover v-else-if="user" key="in">
		<PopoverTrigger :aria-label="user.name ?? user.email" class="rounded-full">
			<Avatar>
				<AvatarImage v-if="user.imageUrl" alt="" :src="user.imageUrl" />
				<AvatarFallback>{{ initialsOf(user) }}</AvatarFallback>
			</Avatar>
		</PopoverTrigger>
		<PopoverContent align="end" class="grid w-60 gap-1 p-2">
			<div class="mb-1 border-b px-2 pt-1 pb-3 text-sm break-words">
				<p v-if="user.name" class="font-medium">{{ user.name }}</p>
				<p class="text-muted-foreground">{{ user.email }}</p>
			</div>
			<Button
				v-for="link in links"
				:key="link.href"
				as="a"
				class="justify-start px-2"
				:href="link.href"
				variant="ghost"
			>
				{{ link.label }}
			</Button>
			<Button class="justify-start px-2" variant="ghost" @click="$emit('signOut')">
				Sign out
			</Button>
		</PopoverContent>
	</Popover>
</template>
