import { useBlockProps, InnerBlocks } from '@wordpress/block-editor';
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';

import Inspector from '../../shared/ui/Inspector';
import Panel from '../../shared/ui/Panel';
import ColorField from '../../shared/ui/ColorField';
import { DeviceTabs, ResponsiveRange } from '../../shared/ui/ResponsiveControl';
import useBlockUi from '../../shared/ui/useBlockUi';

const ALLOWED_BLOCKS = [
	'core/paragraph',
	'core/heading',
	'core/post-title',
	'core/post-content',
	'core/post-excerpt',
	'core/post-terms',
	'core/archive-title',
	'core/term-description',
	'core/site-title',
	'core/site-tagline',
	'woocommerce/product-title',
	'woocommerce/product-short-description',
	'woocommerce/product-content',
	'jankx/magic-text',
];

export default function Edit({ attributes, setAttributes, clientId }: any) {
	const blockProps = useBlockProps({
		className: `jankx-typography-block ${useBlockUi()}`.trim(),
		style: {
			'--jankx-font-size-desktop': attributes.fontSizeDesktop ? `${attributes.fontSizeDesktop}px` : undefined,
			'--jankx-font-size-tablet': attributes.fontSizeTablet ? `${attributes.fontSizeTablet}px` : undefined,
			'--jankx-font-size-mobile': attributes.fontSizeMobile ? `${attributes.fontSizeMobile}px` : undefined,
			'--jankx-line-clamp-desktop': attributes.lineClampDesktop || undefined,
			'--jankx-line-clamp-tablet': attributes.lineClampTablet || undefined,
			'--jankx-line-clamp-mobile': attributes.lineClampMobile || undefined,
			color: attributes.textColor,
		},
	});

	const innerBlockCount = useSelect(
		(select) => select('core/block-editor').getBlockCount(clientId),
		[clientId]
	);

	return (
		<div {...blockProps}>
			<Inspector>
				<Panel title={__('Typography', 'jankx')} defaultOpen>
					<ColorField
						label={__('Text color', 'jankx')}
						value={attributes.textColor}
						onChange={(textColor) => setAttributes({ textColor })}
					/>
					<DeviceTabs />
					<ResponsiveRange
						label={__('Font size (px)', 'jankx')}
						attributes={attributes}
						attribute={{ Desktop: 'fontSizeDesktop', Tablet: 'fontSizeTablet', Mobile: 'fontSizeMobile' }}
						setAttributes={setAttributes}
						min={10}
						max={100}
						help={__('Each breakpoint keeps its own size.', 'jankx')}
					/>
					<ResponsiveRange
						label={__('Max lines', 'jankx')}
						attributes={attributes}
						attribute={{ Desktop: 'lineClampDesktop', Tablet: 'lineClampTablet', Mobile: 'lineClampMobile' }}
						setAttributes={setAttributes}
						min={1}
						max={10}
						help={__('Truncates content after the chosen number of lines.', 'jankx')}
					/>
				</Panel>
			</Inspector>
			<InnerBlocks
				allowedBlocks={ALLOWED_BLOCKS}
				template={[['core/paragraph']]}
				renderAppender={innerBlockCount >= 1 ? false : InnerBlocks.ButtonBlockAppender}
			/>
		</div>
	);
}