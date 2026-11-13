/**
 * Jankx Editor UI — responsive control set.
 *
 * Blocks keep one attribute per breakpoint (`xDesktop`, `xTablet`, `xMobile`,
 * `xUltrawide`) instead of a value object, so these controls resolve the
 * attribute for the breakpoint currently selected in `DeviceProvider`.
 */
import { Button, ButtonGroup, RangeControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { useDevice, type Device } from './DeviceProvider';
import { Unit } from './controls';

export type ResponsiveSuffix = 'Desktop' | 'Tablet' | 'Mobile' | 'Ultrawide';

const suffixByDevice: Record< Device, ResponsiveSuffix > = {
	ultrawide: 'Ultrawide',
	desktop: 'Desktop',
	tablet: 'Tablet',
	mobile: 'Mobile',
};

const labelByDevice: Record< Device, string > = {
	ultrawide: __( 'Ultrawide', 'jankx' ),
	desktop: __( 'Desktop', 'jankx' ),
	tablet: __( 'Tablet', 'jankx' ),
	mobile: __( 'Mobile', 'jankx' ),
};

const shortByDevice: Record< Device, string > = {
	ultrawide: 'UW',
	desktop: 'D',
	tablet: 'T',
	mobile: 'M',
};

export const suffixForDevice = ( device: Device ): ResponsiveSuffix => suffixByDevice[ device ];

export interface DeviceTabsProps {
	/** Breakpoints the block supports; must be a subset of the provider list. */
	devices?: Device[];
	size?: 'default' | 'compact';
}

/** Breakpoint switcher shared by every responsive control in an inspector. */
export function DeviceTabs( { devices, size = 'compact' }: DeviceTabsProps ) {
	const { device, setDevice, devices: available } = useDevice();
	const allowed = devices ?? available;

	return (
		<ButtonGroup className="jankx-device-tabs" aria-label={ __( 'Breakpoint', 'jankx' ) }>
			{ available
				.filter( ( item ) => allowed.includes( item ) )
				.map( ( item ) => (
					<Button
						key={ item }
						size={ size === 'compact' ? 'small' : 'default' }
						variant={ device === item ? 'primary' : 'secondary' }
						isPressed={ device === item }
						onClick={ () => setDevice( item ) }
						title={ labelByDevice[ item ] }
						aria-label={ labelByDevice[ item ] }
					>
						{ size === 'compact' ? shortByDevice[ item ] : labelByDevice[ item ] }
					</Button>
				) ) }
		</ButtonGroup>
	);
}

interface ResponsiveBinding {
	attributes: Record< string, any >;
	attribute: Partial< Record< ResponsiveSuffix, string > >;
	setAttributes: ( attrs: Record< string, any > ) => void;
}

/** Resolves the attribute name for the active breakpoint, or undefined. */
export function useResponsiveAttribute( { attribute }: Pick< ResponsiveBinding, 'attribute' > ) {
	const { device } = useDevice();

	return attribute[ suffixByDevice[ device ] ];
}

export interface ResponsiveRangeProps extends ResponsiveBinding {
	label: string;
	min?: number;
	max?: number;
	step?: number;
	help?: string;
	allowReset?: boolean;
}

/** Range control bound to the active breakpoint attribute. */
export function ResponsiveRange( {
	label,
	attributes,
	attribute,
	setAttributes,
	min = 0,
	max = 100,
	step = 1,
	help,
	allowReset = true,
}: ResponsiveRangeProps ) {
	const { device } = useDevice();
	const key = attribute[ suffixByDevice[ device ] ];

	if ( ! key ) {
		return null;
	}

	const value = attributes[ key ];

	const helpText: string | undefined = help;
	const current = typeof value === 'number' ? value : undefined;

	return (
		<RangeControl
			{ ...( {
				className: 'jankx-range',
				label,
				help: helpText,
				value: current,
				onChange: ( next?: number ) => setAttributes( { [ key ]: next } ),
				min,
				max,
				step,
				allowReset,
				__nextHasNoMarginBottom: true,
			} as any ) }
		/>
	);
}

export interface ResponsiveUnitProps extends ResponsiveBinding {
	label: string;
	units?: string[];
	min?: number;
	max?: number;
	step?: number;
	help?: string;
	placeholder?: string;
}

/** Unit control bound to the active breakpoint attribute. */
export function ResponsiveUnit( {
	label,
	attributes,
	attribute,
	setAttributes,
	units = [ 'px', 'em', 'rem', '%', 'vw', 'vh' ],
	min = 0,
	max = 200,
	step = 1,
	help,
	placeholder,
}: ResponsiveUnitProps ) {
	const { device } = useDevice();
	const key = attribute[ suffixByDevice[ device ] ];

	if ( ! key ) {
		return null;
	}

	return (
		<Unit
			className="jankx-unit"
			label={ label }
			help={ help }
			value={ attributes[ key ] }
			placeholder={ placeholder }
			onChange={ ( next?: string ) => setAttributes( { [ key ]: next } ) }
			units={ units.map( ( value ) => ( { value, label: value } ) ) }
			min={ min }
			max={ max }
			step={ step }
			__nextHasNoMarginBottom
		/>
	);
}