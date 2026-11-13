/**
 * Jankx Editor UI — color controls.
 *
 * Blocks were mixing raw `ColorPicker`, `ColorPalette` and hand-rolled label +
 * picker markup. All of them render a plain hex/rgba string, so a single
 * control (theme palette when available, picker otherwise) keeps color editing
 * consistent.
 */
import { ColorPalette, ColorPicker, Dropdown } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import Field from './Field';

export interface ColorFieldProps {
	label: string;
	value?: string;
	onChange: ( value: string | undefined ) => void;
	help?: string;
	/** Hide the theme palette and show the picker directly. */
	disablePalette?: boolean;
	enableAlpha?: boolean;
}

export default function ColorField( {
	label,
	value,
	onChange,
	help,
	disablePalette = false,
	enableAlpha = false,
}: ColorFieldProps ) {
	const palette = useSelect( ( select: any ) => {
		const settings = select( 'core/block-editor' )?.getSettings?.();

		return settings?.colors ?? [];
	}, [] );

	const hasPalette = ! disablePalette && palette.length > 0;
	const helpText: string | undefined = help;

	return (
		<Field label={ label } help={ helpText } className="jankx-color-field">
			{ hasPalette ? (
				<Dropdown
					contentClassName="jankx-color-popover"
					popoverProps={ { placement: 'bottom-start' } }
					renderToggle={ ( { isOpen, onToggle } ) => (
						<button
							type="button"
							className="jankx-color-field__trigger"
							onClick={ onToggle }
							aria-expanded={ isOpen }
						>
							<span
								className="jankx-color-field__swatch"
								style={ { background: value || 'transparent' } }
							/>
							<span className="jankx-color-field__value">
								{ value || __( 'Default', 'jankx' ) }
							</span>
						</button>
					) }
					renderContent={ () => (
						<div className="jankx-color-field__panel">
							<ColorPalette
								{ ...( {
									value,
									colors: palette,
									clearable: true,
									onChange: ( next?: string ) => onChange( next ),
								} as any ) }
							/>
							<ColorPicker
								{ ...( {
									enableAlpha,
									onChange: ( next: string ) => onChange( next ),
								} as any ) }
							/>
						</div>
					) }
				/>
			) : (
				<ColorPicker
					{ ...( {
						enableAlpha,
						onChange: ( next: string ) => onChange( next ),
					} as any ) }
				/>
			) }
		</Field>
	);
}