
import { useBlockProps, InnerBlocks } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';
import Inspector from '../../shared/ui/Inspector';
import Panel from '../../shared/ui/Panel';
import { Select, Text, Toggle } from '../../shared/ui/controls';
import {
	DeviceTabs,
	ResponsiveRange,
	RESPONSIVE_DEVICES_ALL,
} from '../../shared/ui';
import useBlockUi from '../../shared/ui/useBlockUi';

const TAG_OPTIONS = [
	{ label: 'div', value: 'div' },
	{ label: 'section', value: 'section' },
	{ label: 'article', value: 'article' },
	{ label: 'aside', value: 'aside' },
	{ label: 'main', value: 'main' },
	{ label: 'header', value: 'header' },
	{ label: 'footer', value: 'footer' },
	{ label: 'figure', value: 'figure' },
];

function buildBlockClasses(attrs: any): string[] {
	const classes: string[] = ['has-jankx-responsive-wrapper'];
	if (attrs.hideOnUltrawide) classes.push('hide-on-ultrawide');
	if (attrs.hideOnDesktop) classes.push('hide-on-desktop');
	if (attrs.hideOnTablet) classes.push('hide-on-tablet');
	if (attrs.hideOnMobile) classes.push('hide-on-mobile');
	return classes;
}

function buildWrapperInlineStyles(attrs: any): Record<string, string> {
	const styles: Record<string, string> = {};
	if (attrs.paddingUltrawide) styles['--jankx-padding-ultrawide'] = `${attrs.paddingUltrawide}px`;
	if (attrs.paddingDesktop) styles['--jankx-padding-desktop'] = `${attrs.paddingDesktop}px`;
	if (attrs.paddingTablet) styles['--jankx-padding-tablet'] = `${attrs.paddingTablet}px`;
	if (attrs.paddingMobile) styles['--jankx-padding-mobile'] = `${attrs.paddingMobile}px`;
	if (attrs.marginUltrawide) styles['--jankx-margin-ultrawide'] = `${attrs.marginUltrawide}px`;
	if (attrs.marginDesktop) styles['--jankx-margin-desktop'] = `${attrs.marginDesktop}px`;
	if (attrs.marginTablet) styles['--jankx-margin-tablet'] = `${attrs.marginTablet}px`;
	if (attrs.marginMobile) styles['--jankx-margin-mobile'] = `${attrs.marginMobile}px`;
	if (attrs.maxWidth) styles['--jankx-max-width'] = attrs.maxWidth;
	if (attrs.maxWidth) styles.maxWidth = attrs.maxWidth;
	return styles;
}

const PADDING_ATTRIBUTE = {
	desktop: 'paddingDesktop',
	tablet: 'paddingTablet',
	mobile: 'paddingMobile',
	ultrawide: 'paddingUltrawide',
} as const;

const MARGIN_ATTRIBUTE = {
	desktop: 'marginDesktop',
	tablet: 'marginTablet',
	mobile: 'marginMobile',
	ultrawide: 'marginUltrawide',
} as const;

export default function Edit({ attributes, setAttributes }: any) {
	const blockProps = useBlockProps({
		className: `${buildBlockClasses(attributes).join(' ')} ${useBlockUi()}`.trim(),
		style: buildWrapperInlineStyles(attributes) as any,
	});

	return (
		<div {...blockProps}>
			{/* Default Settings Sidebar */}
			<Inspector>
				<Panel title={__('Layout', 'jankx')} defaultOpen>
					<Select
						label={__('HTML tag', 'jankx')}
						value={attributes.tagName}
						options={TAG_OPTIONS}
						onChange={(tagName) => setAttributes({ tagName })}
					/>
					<Text
						label={__('Max width', 'jankx')}
						value={attributes.maxWidth || ''}
						placeholder="e.g. 1200px, 80rem, 100%"
						onChange={(val) => setAttributes({ maxWidth: val || undefined })}
					/>
				</Panel>

				<Panel title={__('Padding', 'jankx')}>
					<DeviceTabs devices={RESPONSIVE_DEVICES_ALL} />
					<ResponsiveRange
						label={__('Padding', 'jankx')}
						attributes={attributes}
						attribute={PADDING_ATTRIBUTE}
						setAttributes={setAttributes}
						min={0}
						max={200}
					/>
				</Panel>

				<Panel title={__('Margin', 'jankx')}>
					<DeviceTabs devices={RESPONSIVE_DEVICES_ALL} />
					<ResponsiveRange
						label={__('Margin', 'jankx')}
						attributes={attributes}
						attribute={MARGIN_ATTRIBUTE}
						setAttributes={setAttributes}
						min={0}
						max={200}
					/>
				</Panel>

				<Panel title={__('Visibility', 'jankx')}>
					<Toggle label={__('Hide on ultrawide', 'jankx')} checked={attributes.hideOnUltrawide} onChange={(val) => setAttributes({ hideOnUltrawide: val })} />
					<Toggle label={__('Hide on desktop', 'jankx')} checked={attributes.hideOnDesktop} onChange={(val) => setAttributes({ hideOnDesktop: val })} />
					<Toggle label={__('Hide on tablet', 'jankx')} checked={attributes.hideOnTablet} onChange={(val) => setAttributes({ hideOnTablet: val })} />
					<Toggle label={__('Hide on mobile', 'jankx')} checked={attributes.hideOnMobile} onChange={(val) => setAttributes({ hideOnMobile: val })} />
				</Panel>

				<Panel title={__('Utilities', 'jankx')}>
					<Select
						label={__('Render mode', 'jankx')}
						value={attributes.renderMode}
						options={[
							{ label: 'Dynamic (SSR)', value: 'dynamic' },
							{ label: 'Static (CSR)', value: 'static' },
						]}
						onChange={(val) => setAttributes({ renderMode: val })}
						help={__('Choose how this block should be rendered.', 'jankx')}
					/>
				</Panel>
			</Inspector>
			<InnerBlocks />
		</div>
	);
}
