import { useId } from 'react';
import type { AuthProvider } from '../core/service';

type MarkProps = Pick<AuthProvider, 'icon'> & { className?: string };

/** A provider's mark. An inked one takes the color of the text around it. */
export const Mark = ({ className, icon }: MarkProps) => {
	const id = useId();
	if (icon === null) return null;

	return icon.inked ? (
		<svg
			aria-hidden="true"
			className={className}
			height="20"
			viewBox="0 0 24 24"
			width="20"
		>
			<mask id={id} style={{ maskType: 'alpha' }}>
				<image height="24" href={icon.url} width="24" />
			</mask>
			<rect
				fill="currentColor"
				height="24"
				mask={`url(#${id})`}
				width="24"
			/>
		</svg>
	) : (
		<img
			alt=""
			className={className}
			height="20"
			src={icon.url}
			width="20"
		/>
	);
};
