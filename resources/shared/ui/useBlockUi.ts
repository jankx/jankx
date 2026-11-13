/**
 * Jankx Editor UI — block shell helper.
 *
 * Keeps the editor canvas class list consistent: every Jankx block root gets
 * the shared UI class plus any block-specific modifiers.
 */
export const JANKX_UI_CLASS = 'jankx-ui';

export default function useBlockUi( ...parts: Array< string | false | undefined > ) {
	return [ JANKX_UI_CLASS, ...parts.filter( Boolean ) ].join( ' ' );
}