import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { classOf, closeOnLeave, type AuthClassNames } from '../core/parts';

type DropdownProps = {
	children: ReactNode;
	className?: string;
	classNames?: AuthClassNames;
	/** What the button is called, when it only shows a picture. */
	label?: string;
	panel: 'menu' | 'panel';
	trigger: 'avatar' | 'trigger';
	triggerContent: ReactNode;
};

/** A button with something under it. Closing only hides it, so that whoever goes to look for
 *  their code comes back to where they were. */
export const Dropdown = ({
	children,
	className,
	classNames,
	label,
	panel,
	trigger,
	triggerContent
}: DropdownProps) => {
	const [isOpen, setIsOpen] = useState(false);
	const [wasOpened, setWasOpened] = useState(false);
	const boxRef = useRef<HTMLDivElement>(null);
	const panelRef = useRef<HTMLDivElement>(null);
	const toggleRef = useRef<HTMLButtonElement>(null);
	const id = useId();
	useEffect(() => {
		if (!isOpen || boxRef.current === null) return undefined;
		if (panel === 'panel')
			panelRef.current?.querySelector('input')?.focus();

		return closeOnLeave(boxRef.current, (reason) => {
			setIsOpen(false);
			if (reason === 'escape') toggleRef.current?.focus();
		});
	}, [isOpen, panel]);

	return (
		<div
			className={[classOf('dropdown', classNames), className]
				.filter(Boolean)
				.join(' ')}
			ref={boxRef}
		>
			<button
				aria-controls={id}
				aria-expanded={isOpen}
				aria-label={label}
				className={classOf(trigger, classNames)}
				onClick={() => {
					setIsOpen(!isOpen);
					setWasOpened(true);
				}}
				ref={toggleRef}
				type="button"
			>
				{triggerContent}
			</button>
			<div
				className={classOf(panel, classNames)}
				id={id}
				ref={panelRef}
				style={isOpen ? undefined : { display: 'none' }}
			>
				{wasOpened && children}
			</div>
		</div>
	);
};
