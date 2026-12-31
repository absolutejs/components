import {
	defineComponent,
	h,
	nextTick,
	useId,
	useTemplateRef,
	watch,
	type PropType
} from 'vue';
import type { AuthFlowOptions } from '../core/flow';
import {
	chosenColors,
	classOf,
	type AuthClassNames,
	type AuthPart
} from '../core/parts';
import { valuesOf, type AuthField } from '../core/screen';
import { DEFAULT_TEXTS, type AuthTexts } from '../core/texts';
import { drawMark } from './Mark';
import { useAuthFlow } from './useAuthFlow';

export const formProps = {
	/** Your own classes, Tailwind's for example, for any of the parts. */
	classNames: Object as PropType<AuthClassNames>,
	/** Where your app starts a sign-in. */
	loginUrl: String,
	navigate: Function as PropType<(url: string) => void>,
	/** Your own words, for any or all of them. */
	texts: Object as PropType<Partial<AuthTexts>>,
	/** The heading, or `false` when your page has one. */
	title: { default: undefined, type: [String, Boolean] }
};

const createForm = (name: string, view: NonNullable<AuthFlowOptions['view']>) =>
	defineComponent({
		name,
		props: formProps,
		setup: (props) => {
			const { flow, screen, state } = useAuthFlow({
				loginUrl: props.loginUrl,
				navigate: props.navigate,
				texts: () => props.texts,
				view
			});
			const id = useId();
			const form = useTemplateRef<HTMLFormElement>('form');
			const part = (each: AuthPart) => classOf(each, props.classNames);
			const words = (each: keyof AuthTexts) =>
				props.texts?.[each] ?? DEFAULT_TEXTS[each];
			watch(
				() => screen.value.fields.map(({ key }) => key).join(),
				async () => {
					await nextTick();
					form.value
						?.querySelector<HTMLInputElement>('input:not([hidden])')
						?.focus();
				}
			);

			const drawInput = (field: AuthField) =>
				h('input', {
					'aria-describedby':
						field.hint === undefined
							? undefined
							: `${id}-${field.key}-hint`,
					autocomplete: field.autoComplete,
					class: part('input'),
					hidden: field.hidden,
					id: `${id}-${field.key}`,
					inputmode: field.inputMode,
					key: field.key,
					maxlength: field.maxLength,
					minlength: field.minLength,
					name: field.name,
					readonly: field.hidden,
					required: true,
					type: field.type,
					...(field.name === 'email' && {
						onInput: ({ target }: Event) => {
							if (target instanceof HTMLInputElement)
								flow.setEmail(target.value);
						},
						value: screen.value.email
					})
				});
			const drawField = (field: AuthField) =>
				field.hidden
					? drawInput(field)
					: h('div', { class: part('field'), key: field.key }, [
							h(
								'label',
								{
									class: part('label'),
									for: `${id}-${field.key}`
								},
								field.label
							),
							drawInput(field),
							field.hint !== undefined &&
								h(
									'small',
									{
										class: part('hint'),
										id: `${id}-${field.key}-hint`
									},
									field.hint
								)
						]);
			const drawForm = () =>
				h(
					'form',
					{
						class: part('form'),
						method: 'post',
						onSubmit: (event: Event) => {
							event.preventDefault();
							if (event.currentTarget instanceof HTMLFormElement)
								screen.value.send(
									valuesOf(event.currentTarget)
								);
						},
						ref: 'form'
					},
					[
						...screen.value.fields.map(drawField),
						h(
							'button',
							{
								'aria-busy': screen.value.busy,
								class: part('button'),
								disabled: screen.value.busy,
								type: 'submit'
							},
							screen.value.button
						)
					]
				);
			const drawOthers = () =>
				h('div', { class: part('others') }, [
					h('p', { class: part('divider') }, words('or')),
					...screen.value.others.map(({ icon, key, label, press }) =>
						h(
							'button',
							{
								class: part('other'),
								disabled: screen.value.busy,
								key,
								onClick: press,
								type: 'button'
							},
							[
								...drawMark(icon, part('mark'), `${id}-${key}`),
								label
							]
						)
					)
				]);
			const drawLinks = () =>
				h(
					'div',
					{ class: part('links') },
					screen.value.links.map(({ key, label, press }) =>
						h(
							'button',
							{
								class: part('link'),
								disabled: screen.value.busy,
								key,
								onClick: press,
								type: 'button'
							},
							label
						)
					)
				);

			return () => {
				const { badge, button, href, links, note, others, problem } =
					screen.value;
				const heading =
					props.title !== undefined && state.value.view === view
						? props.title
						: screen.value.title;

				return h(
					'section',
					{
						'aria-label': screen.value.title,
						class: part('root'),
						'data-view': state.value.view,
						style: chosenColors(state.value.offer)
					},
					[
						heading !== false &&
							h('h2', { class: part('title') }, heading),
						h(
							'p',
							{ class: part('problem'), role: 'alert' },
							problem
						),
						note !== undefined &&
							h('p', { class: part('note') }, note),
						href === undefined
							? drawForm()
							: h('a', { class: part('button'), href }, button),
						others.length > 0 && drawOthers(),
						links.length > 0 && drawLinks(),
						badge &&
							h('p', { class: part('badge') }, [
								`${words('poweredBy')} `,
								h(
									'a',
									{ href: 'https://absoluteauth.com' },
									'AbsoluteJS'
								)
							])
					]
				);
			};
		}
	});

/** Choose a new password with an emailed code. */
export const ForgotPassword = createForm('ForgotPassword', 'forgot');
/** Sign in, and from there everything that goes with it. */
export const SignIn = createForm('SignIn', 'sign-in');
/** Create an account. */
export const SignUp = createForm('SignUp', 'sign-up');
