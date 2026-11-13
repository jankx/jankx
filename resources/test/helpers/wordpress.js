/**
 * Shared jest helpers.
 *
 * The editor UI kit renders its controls through `@wordpress/components`, so a
 * test that mocks only a handful of exports would crash as soon as a block uses
 * a control the mock does not list. `withControlFallback` keeps the explicit
 * mocks a test cares about and renders anything else as a plain wrapper, which
 * is enough for the kit's layout/labels to appear in the tree.
 */
const React = require('react');

export function withControlFallback(overrides = {}) {
	const fallback = (props = {}) =>
		React.createElement('div', { 'data-wp-fallback': 'true' }, props.children);

	return new Proxy(overrides, {
		get(target, prop) {
			if (prop in target) {
				return target[prop];
			}
			if (prop === '__esModule') {
				return true;
			}
			if (typeof prop !== 'string') {
				return undefined;
			}
			return fallback;
		},
	});
}

/** Passthrough `useBlockProps` / inspector mocks used by most block tests. */
export function withBlockEditorFallback(overrides = {}) {
	const fallback = (props = {}) =>
		React.createElement('div', { 'data-wp-fallback': 'true' }, props.children);

	return new Proxy(
		{
			useBlockProps: (props = {}) => props,
			useInnerBlocksProps: (props = {}) => props,
			InspectorControls: fallback,
			BlockControls: fallback,
			InnerBlocks: fallback,
			...overrides,
		},
		{
			get(target, prop) {
				if (prop in target) {
					return target[prop];
				}
				if (prop === '__esModule') {
					return true;
				}
				if (typeof prop !== 'string') {
					return undefined;
				}
				return fallback;
			},
		}
	);
}