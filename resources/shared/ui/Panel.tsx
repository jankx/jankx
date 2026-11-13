/**
 * Jankx Editor UI — section panel.
 *
 * Wraps `PanelBody` so every block inspector uses the same panel chrome,
 * title casing and default-open policy. Titles are passed already translated
 * by the caller, matching the rest of the theme.
 */
import { PanelBody } from '@wordpress/components';
import type { ReactNode } from 'react';

export interface PanelProps {
	/** Panel title, already translated. */
	title: string;
	children: ReactNode;
	/**
	 * Only the first panel of a block should default to open; every other
	 * panel stays collapsed so the sidebar reads as a short list of sections.
	 */
	defaultOpen?: boolean;
	/** Optional description rendered under the title. */
	description?: string;
	/** Optional panel icon (Dashicon name or React node). */
	icon?: any;
	/** Fired when the section is opened or collapsed. */
	onToggle?: ( ( isOpen: boolean ) => void ) | undefined;
	className?: string;
}

export default function Panel( {
	title,
	children,
	defaultOpen = false,
	description,
	icon,
	onToggle,
	className,
}: PanelProps ) {
	return (
		<PanelBody
			title={ title }
			initialOpen={ defaultOpen }
			icon={ icon }
			onToggle={ onToggle }
			className={ [ 'jankx-panel', className ].filter( Boolean ).join( ' ' ) }
		>
			{ description ? (
				<p className="jankx-panel__description">{ description }</p>
			) : null }
			{ children }
		</PanelBody>
	);
}