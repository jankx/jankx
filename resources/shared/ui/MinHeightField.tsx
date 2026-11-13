/**
 * Jankx Editor UI — responsive min-height field.
 *
 * Several blocks store a per-breakpoint min height (`{ desktop, tablet,
 * mobile }`). They used to render their own breakpoint switcher (some with
 * emoji) plus a hand-rolled value/unit pair, which drifted apart visually.
 */
import { __ } from '@wordpress/i18n';
import Field from './Field';
import { Unit } from './controls';
import { DeviceTabs } from './ResponsiveControl';
import { useDevice } from './DeviceProvider';

export interface MinHeightValues {
	desktop?: string;
	tablet?: string;
	mobile?: string;
	ultrawide?: string;
}

export interface MinHeightFieldProps {
	values: MinHeightValues;
	onChange: ( next: MinHeightValues ) => void;
	/** Breakpoints exposed; defaults to desktop, tablet and mobile. */
	devices?: Array< 'desktop' | 'tablet' | 'mobile' | 'ultrawide' >;
	units?: string[];
	label?: string;
	help?: string;
}

const DEFAULT_UNITS = [ 'px', 'vh', '%' ];

export default function MinHeightField( {
	values,
	onChange,
	devices = [ 'desktop', 'tablet', 'mobile' ],
	units = DEFAULT_UNITS,
	label,
	help,
}: MinHeightFieldProps ) {
	const { device } = useDevice();

	return (
		<Field label={ label ?? __( 'Min height', 'jankx' ) } help={ help }>
			<DeviceTabs devices={ devices } />
			<Unit
				value={ values[ device ] || '' }
				units={ units.map( ( unit ) => ( { value: unit, label: unit } ) ) }
				onChange={ ( value?: string ) =>
					onChange( { ...values, [ device ]: value } )
				}
			/>
		</Field>
	);
}