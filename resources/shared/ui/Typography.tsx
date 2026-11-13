/**
 * Jankx Editor UI — small text bits used inside panels.
 *
 * Blocks were inlining `<p style="fontSize:12px;color:#666">` hints. These
 * components keep the tone/size identical and readable by screen readers.
 */
import type { ReactNode } from 'react';
import { Notice } from '@wordpress/components';

export function Hint( { children }: { children: ReactNode } ) {
	return <p className="jankx-hint">{ children }</p>;
}

export function Warning( { children }: { children: ReactNode } ) {
	return <p className="jankx-warning">{ children }</p>;
}

export function SubHeading( { children }: { children: ReactNode } ) {
	return <h3 className="jankx-subheading">{ children }</h3>;
}

export function Tip( { children }: { children: ReactNode } ) {
	return (
		<Notice status="info" isDismissible={ false } className="jankx-tip">
			{ children }
		</Notice>
	);
}