/**
 * Jankx Editor UI — inspector entry point.
 *
 * Blocks render `<Inspector>` instead of the raw `InspectorControls` +
 * `PanelBody` pair. It supplies the shared breakpoint context and the
 * consistent panel ordering used across the theme.
 */
import { InspectorControls } from '@wordpress/block-editor';
import type { ReactNode } from 'react';
import { DeviceProvider, RESPONSIVE_DEVICES, type Device } from './DeviceProvider';

export type InspectorGroup =
	| 'settings'
	| 'list'
	| 'color'
	| 'typography'
	| 'dimensions'
	| 'border'
	| 'effects'
	| 'advanced';

export interface InspectorProps {
	children: ReactNode;
	group?: InspectorGroup;
	/** Breakpoints exposed to responsive controls in this inspector. */
	devices?: Device[];
	defaultDevice?: Device;
}

export default function Inspector( {
	children,
	group = 'settings',
	devices = RESPONSIVE_DEVICES,
	defaultDevice = 'desktop',
}: InspectorProps ) {
	return (
		<InspectorControls group={ group }>
			<DeviceProvider devices={ devices } defaultDevice={ defaultDevice }>
				<div className="jankx-inspector-ui">{ children }</div>
			</DeviceProvider>
		</InspectorControls>
	);
}