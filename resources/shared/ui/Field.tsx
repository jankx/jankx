/**
 * Jankx Editor UI — one control per row.
 *
 * `BaseControl` alone leaves the field unstyled; wrapping each control keeps
 * label/help spacing consistent and lets the sidebar read as a form.
 */
import { BaseControl } from '@wordpress/components';
import type { ReactNode } from 'react';

export interface FieldProps {
	label?: ReactNode;
	help?: ReactNode;
	children: ReactNode;
	className?: string;
	/** Render the label inline (e.g. toggle rows). */
	inline?: boolean;
}

export default function Field( {
	label,
	help,
	children,
	className,
	inline = false,
}: FieldProps ) {
	return (
		<BaseControl
			label={ label }
			help={ help }
			__nextHasNoMarginBottom
			className={ [ 'jankx-field', inline ? 'is-inline' : '', className ]
				.filter( Boolean )
				.join( ' ' ) }
		>
			{ children }
		</BaseControl>
	);
}