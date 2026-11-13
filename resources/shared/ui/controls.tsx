/**
 * Jankx Editor UI — control wrappers.
 *
 * Thin, theme-owned aliases over the WordPress controls. Blocks import these
 * instead of `@wordpress/components` so labels, spacing and help text stay
 * uniform, and so a control swap only has to happen here.
 */
import {
	CheckboxControl,
	RangeControl,
	SelectControl,
	TextareaControl,
	TextControl,
	ToggleControl,
	__experimentalUnitControl as UnitControl,
} from '@wordpress/components';

// `UnitControl` only ships on the experimental entry point in WP 7.1, which is
// why every block either avoided it or added a local fallback.
export const Range = ( props: any ) => (
	<RangeControl __nextHasNoMarginBottom { ...props } />
);

export const Select = ( props: any ) => (
	<SelectControl __nextHasNoMarginBottom { ...props } />
);

export const Text = ( props: any ) => (
	<TextControl __nextHasNoMarginBottom { ...props } />
);

export const Textarea = ( props: any ) => (
	<TextareaControl __nextHasNoMarginBottom { ...props } />
);

export const Unit = ( props: any ) => (
	<UnitControl __nextHasNoMarginBottom { ...props } />
);

export const Toggle = ( props: any ) => (
	<ToggleControl __nextHasNoMarginBottom { ...props } />
);

export const Checkbox = ( props: any ) => (
	<CheckboxControl __nextHasNoMarginBottom { ...props } />
);