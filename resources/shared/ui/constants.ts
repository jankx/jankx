/**
 * Jankx Editor UI — design tokens.
 *
 * One place for the spacing/type scale used by every block inspector so
 * panels, labels and help text look identical across all blocks.
 */

export const JANKX_UI_CLASS = 'jankx-ui';

/** Block-level class appended to every registered Jankx block in the editor. */
export const blockUiClass = ( ...parts: Array< string | false | undefined > ) =>
	[ JANKX_UI_CLASS, ...parts.filter( Boolean ) ].join( ' ' );

export const ui = {
	help: {
		marginTop: 4,
	},
};