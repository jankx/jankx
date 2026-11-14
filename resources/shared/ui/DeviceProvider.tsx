/**
 * Jankx Editor UI — breakpoint provider.
 *
 * A single `device` state per inspector, shared by every responsive control in
 * that inspector, so switching to Tablet switches all of them at once instead
 * of each control keeping its own switcher.
 */
import { createContext, useContext, useMemo, useState } from '@wordpress/element';
import type { ReactNode } from 'react';

export type Device = 'ultrawide' | 'desktop' | 'tablet' | 'mobile';

export const RESPONSIVE_DEVICES: Device[] = [ 'desktop', 'tablet', 'mobile' ];

/**
 * Blocks that store an ultrawide value (e.g. `wrapper` padding/margin) expose
 * the full theme breakpoint set, matching `BreakpointManager` on the PHP side.
 */
export const RESPONSIVE_DEVICES_ALL: Device[] = [
	'ultrawide',
	'desktop',
	'tablet',
	'mobile',
];

interface DeviceContextValue {
	device: Device;
	setDevice: ( device: Device ) => void;
	/** Breakpoints this inspector exposes; defaults to desktop/tablet/mobile. */
	devices: Device[];
}

const DeviceContext = createContext< DeviceContextValue | undefined >( undefined );

export function useDevice(): DeviceContextValue {
	const context = useContext( DeviceContext );

	if ( ! context ) {
		throw new Error( 'useDevice must be used inside <DeviceProvider>' );
	}

	return context;
}

export interface DeviceProviderProps {
	children: ReactNode;
	devices?: Device[];
	defaultDevice?: Device;
}

export function DeviceProvider( {
	children,
	devices = RESPONSIVE_DEVICES,
	defaultDevice = 'desktop',
}: DeviceProviderProps ) {
	const [ device, setDevice ] = useState< Device >( defaultDevice );

	const value = useMemo(
		() => ( { device, setDevice, devices } ),
		[ device, devices ]
	);

	return <DeviceContext.Provider value={ value }>{ children }</DeviceContext.Provider>;
}