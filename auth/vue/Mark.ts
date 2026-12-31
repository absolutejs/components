import { defineComponent, h, useId, type PropType, type VNode } from 'vue';
import type { AuthProvider } from '../core/service';

/** A provider's mark. An inked one takes the color of the text around it. */
export const drawMark = (
	icon: AuthProvider['icon'],
	className: string | undefined,
	id: string
) => {
	const box = { height: 24, width: 24 };
	const size = { class: className, height: 20, width: 20 };
	const drawn: VNode[] = [];
	if (icon?.inked === false)
		drawn.push(h('img', { ...size, alt: '', src: icon.url }));
	if (icon?.inked === true)
		drawn.push(
			h('svg', { ...size, 'aria-hidden': 'true', viewBox: '0 0 24 24' }, [
				h('mask', { id, style: 'mask-type: alpha' }, [
					h('image', { ...box, href: icon.url })
				]),
				h('rect', {
					...box,
					fill: 'currentColor',
					mask: `url(#${id})`
				})
			])
		);

	return drawn;
};

export const ProviderMark = defineComponent({
	name: 'ProviderMark',
	props: {
		/** `null` draws nothing. */
		icon: Object as PropType<AuthProvider['icon']>
	},
	setup: (props) => {
		const id = useId();

		return () => drawMark(props.icon ?? null, undefined, id);
	}
});
