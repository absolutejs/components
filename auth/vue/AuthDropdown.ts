import {
	defineComponent,
	h,
	nextTick,
	ref,
	useId,
	useTemplateRef,
	watch,
	type PropType
} from 'vue';
import {
	classOf,
	closeOnLeave,
	initialsOf,
	type AuthClassNames,
	type AuthPart,
	type AuthUser
} from '../core/parts';
import { DEFAULT_TEXTS, type AuthTexts } from '../core/texts';
import { formProps, SignIn } from './AuthForm';

const Dropdown = defineComponent({
	name: 'AbsDropdown',
	props: {
		classNames: Object as PropType<AuthClassNames>,
		label: String,
		panel: { required: true, type: String as PropType<'menu' | 'panel'> },
		trigger: {
			required: true,
			type: String as PropType<'avatar' | 'trigger'>
		}
	},
	setup: (props, { slots }) => {
		const isOpen = ref(false);
		const wasOpened = ref(false);
		const id = useId();
		const box = useTemplateRef<HTMLDivElement>('box');
		const toggle = useTemplateRef<HTMLButtonElement>('toggle');
		watch(isOpen, async (open, _before, onCleanup) => {
			if (!open || box.value === null) return;
			onCleanup(
				closeOnLeave(box.value, (reason) => {
					isOpen.value = false;
					if (reason === 'escape') toggle.value?.focus();
				})
			);
			await nextTick();
			if (props.panel === 'panel')
				box.value
					?.querySelector<HTMLInputElement>('input:not([hidden])')
					?.focus();
		});
		const part = (each: AuthPart) => classOf(each, props.classNames);

		return () =>
			h('div', { class: part('dropdown'), ref: 'box' }, [
				h(
					'button',
					{
						'aria-controls': id,
						'aria-expanded': isOpen.value,
						'aria-label': props.label,
						class: part(props.trigger),
						onClick: () => {
							isOpen.value = !isOpen.value;
							wasOpened.value = true;
						},
						ref: 'toggle',
						type: 'button'
					},
					slots.trigger?.()
				),
				h(
					'div',
					{
						class: part(props.panel),
						id,
						style: isOpen.value ? undefined : { display: 'none' }
					},
					wasOpened.value ? slots.default?.() : undefined
				)
			]);
	}
});

const menuProps = {
	/** Your own classes, Tailwind's for example, for any of the parts. */
	classNames: Object as PropType<AuthClassNames>,
	/** Your own pages about the account. */
	links: Array as PropType<{ href: string; label: string }[]>,
	/** Your own words, for any or all of them. */
	texts: Object as PropType<Partial<AuthTexts>>
};

/** Who is signed in, and a menu to sign out from. The default slot adds to the menu. */
export const UserButton = defineComponent({
	emits: ['signOut'],
	name: 'UserButton',
	props: {
		...menuProps,
		user: { required: true, type: Object as PropType<AuthUser> }
	},
	setup: (props, { emit, slots }) => {
		const part = (each: AuthPart) => classOf(each, props.classNames);

		return () => {
			const { email, imageUrl, name } = props.user;

			return h(
				Dropdown,
				{
					classNames: props.classNames,
					label: name ?? email,
					panel: 'menu',
					trigger: 'avatar'
				},
				{
					default: () => [
						h('p', { class: part('person') }, [
							name !== undefined && h('strong', name),
							h('span', email)
						]),
						...(props.links ?? []).map(({ href, label }) =>
							h(
								'a',
								{ class: part('item'), href, key: href },
								label
							)
						),
						slots.default?.(),
						h(
							'button',
							{
								class: part('item'),
								onClick: () => emit('signOut'),
								type: 'button'
							},
							props.texts?.signOut ?? DEFAULT_TEXTS.signOut
						)
					],
					trigger: () =>
						imageUrl === undefined
							? initialsOf(props.user)
							: h('img', { alt: '', src: imageUrl })
				}
			);
		};
	}
});

/** One place in your header: a sign-in button that opens the form, and once somebody is signed
 *  in, their picture and menu. */
export const AuthDropdown = defineComponent({
	emits: ['signOut'],
	name: 'AuthDropdown',
	props: {
		...formProps,
		...menuProps,
		/** Whoever your app says is signed in, `null` for nobody. Leave it out while you do not
		 *  know yet, and nothing shows. */
		user: Object as PropType<AuthUser | null>
	},
	setup: (props, { emit, slots }) => {
		const drawForm = () => {
			const { classNames, loginUrl, navigate, texts, title } = props;

			return h(SignIn, { classNames, loginUrl, navigate, texts, title });
		};

		return () => {
			const { classNames, links, texts, user } = props;
			if (user === undefined) return undefined;
			if (user === null)
				return h(
					Dropdown,
					{
						classNames,
						key: 'out',
						panel: 'panel',
						trigger: 'trigger'
					},
					{
						default: drawForm,
						trigger: () => texts?.signIn ?? DEFAULT_TEXTS.signIn
					}
				);

			return h(
				UserButton,
				{
					classNames,
					key: 'in',
					links,
					onSignOut: () => emit('signOut'),
					texts,
					user
				},
				slots
			);
		};
	}
});
