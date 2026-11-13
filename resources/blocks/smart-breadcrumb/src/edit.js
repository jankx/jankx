import { __ } from '@wordpress/i18n';
import {
	BlockControls,
	useBlockProps,
	MediaUpload,
	MediaUploadCheck,
} from '@wordpress/block-editor';
import { store as editorStore } from '@wordpress/editor';
import ServerSideRender from '@wordpress/server-side-render';
import {
	Spinner,
	Button,
} from '@wordpress/components';
import Inspector from '../../../shared/ui/Inspector';
import Panel from '../../../shared/ui/Panel';
import Field from '../../../shared/ui/Field';
import { Range, Select, Text, Textarea, Toggle } from '../../../shared/ui/controls';
import useBlockUi from '../../../shared/ui/useBlockUi';
import { useSelect } from '@wordpress/data';
import { getBreadcrumbStylePresetOptions } from './style-presets';
import './editor.scss';

export default function Edit({ attributes, setAttributes }) {
	const {
		showHome,
		homeItemType,
		homeItemText,
		homeItemIcon,
		homeItemSvg,
		homeItemImage,
		showHomeText,
		separator,
		showCurrent,
		maxDepth,
		stylePreset,
		useSeoPlugin,
		fallbackToCustom
	} = attributes;

	// Get block props with core styling support
	const blockProps = useBlockProps({
		className: [
			'wp-block-jankx-smart-breadcrumb',
			stylePreset && stylePreset !== 'default' ? `breadcrumb-style-${stylePreset}` : '',
			useBlockUi(),
		].filter(Boolean).join(' '),
	});

	// Get the autoupdate option from WordPress php.
	const autoupdateOption = useSelect((select) => {
		const optionValue =
			select('core').getSite()?.jankx_autoupdate_enabled;
		if (Number(optionValue) !== 1) {
			return true;
		}
		return false;
	}, []);

	const { isSaving, isSavingNonPostChanges } = useSelect(
		(select) => {
			const { isSavingPost, isSavingNonPostEntityChanges } =
				select(editorStore);
			return {
				isSaving: isSavingPost(),
				isSavingNonPostChanges: isSavingNonPostEntityChanges(),
			};
		}
	);

	const controls = (
		<BlockControls group="block">
			{ /* No specific toolbar controls needed for breadcrumb */}
		</BlockControls>
	);

	const controlssidebar = (
		<Inspector>
			<Panel title={__('Breadcrumb', 'jankx')} defaultOpen>
					<Toggle
						label={__('Show home link', 'jankx')}
						help={__('Display home page link in breadcrumb', 'jankx')}
						checked={showHome}
						onChange={(value) => setAttributes({ showHome: value })}
					/>
					{showHome && (
						<>
							<Select
								label={__('Home item type', 'jankx')}
								value={homeItemType}
								options={[
									{ label: __('Text', 'jankx'), value: 'text' },
									{ label: __('CSS Icon (FontAwesome, etc.)', 'jankx'), value: 'css' },
									{ label: __('SVG Code', 'jankx'), value: 'svg' },
									{ label: __('Image', 'jankx'), value: 'image' },
								]}
								onChange={(value) => setAttributes({ homeItemType: value })}
							/>
							{homeItemType === 'text' && (
								<Text
									label={__('Home text', 'jankx')}
									value={homeItemText}
									onChange={(value) => setAttributes({ homeItemText: value })}
								/>
							)}
							{homeItemType === 'css' && (
								<Text
									label={__('Icon class', 'jankx')}
									help={__('e.g. fa fa-home', 'jankx')}
									value={homeItemIcon}
									onChange={(value) => setAttributes({ homeItemIcon: value })}
								/>
							)}
							{homeItemType === 'svg' && (
								<Textarea
									label={__('SVG Code', 'jankx')}
									help={__('Paste raw SVG code here', 'jankx')}
									value={homeItemSvg}
									onChange={(value) => setAttributes({ homeItemSvg: value })}
								/>
							)}
							{homeItemType === 'image' && (
								<Field label={__('Home image', 'jankx')}>
									<MediaUploadCheck>
										<MediaUpload
											onSelect={(media) => setAttributes({ homeItemImage: { id: media.id, url: media.url } })}
											allowedTypes={['image']}
											value={homeItemImage?.id}
											render={({ open }) => (
												<div className="jankx-media-upload-preview">
													{homeItemImage?.url ? (
														<>
															<img className="jankx-media-upload-preview__img" src={homeItemImage.url} alt="" />
															<Button variant="secondary" onClick={open}>
																{__('Replace image', 'jankx')}
															</Button>
															<Button variant="secondary" isDestructive onClick={() => setAttributes({ homeItemImage: null })}>
																{__('Remove', 'jankx')}
															</Button>
														</>
													) : (
														<Button variant="primary" onClick={open}>
															{__('Select image', 'jankx')}
														</Button>
													)}
												</div>
											)}
										/>
									</MediaUploadCheck>
								</Field>
							)}

							{homeItemType !== 'text' && (
								<Toggle
									label={__('Show home text', 'jankx')}
									checked={showHomeText}
									onChange={(value) => setAttributes({ showHomeText: value })}
								/>
							)}

							{showHomeText && homeItemType !== 'text' && (
								<Text
									label={__('Home text', 'jankx')}
									value={homeItemText}
									onChange={(value) => setAttributes({ homeItemText: value })}
								/>
							)}
						</>
					)}
					<Text
						label={__('Separator', 'jankx')}
						help={__('Character or symbol to separate breadcrumb items', 'jankx')}
						value={separator}
						onChange={(value) => setAttributes({ separator: value })}
					/>
					<Toggle
						label={__('Show current page', 'jankx')}
						help={__('Display current page title in breadcrumb', 'jankx')}
						checked={showCurrent}
						onChange={(value) => setAttributes({ showCurrent: value })}
					/>
					<Range
						label={__('Maximum depth', 'jankx')}
						help={__('Maximum number of breadcrumb levels to display', 'jankx')}
						value={maxDepth}
						onChange={(value) => setAttributes({ maxDepth: value })}
						min={1}
						max={5}
					/>
			</Panel>
			<Panel
					title={__('SEO integration', 'jankx')}
					icon="admin-site"
				>
					<Toggle
						label={__('Use SEO plugin breadcrumb', 'jankx')}
						help={__('Try to use breadcrumb from installed SEO plugins (RankMath, Yoast, etc.)', 'jankx')}
						checked={useSeoPlugin}
						onChange={(value) => setAttributes({ useSeoPlugin: value })}
					/>
					<Toggle
						label={__('Fallback to custom breadcrumb', 'jankx')}
						help={__('Generate custom breadcrumb if SEO plugin breadcrumb is not available', 'jankx')}
						checked={fallbackToCustom}
						onChange={(value) => setAttributes({ fallbackToCustom: value })}
					/>
			</Panel>
			<Panel
					title={__('Style', 'jankx')}
					icon="admin-appearance"
				>
					<Select
						label={__('Style preset', 'jankx')}
						value={stylePreset}
						options={getBreadcrumbStylePresetOptions().map(option => ({
							label: __(option.label, 'jankx'),
							value: option.value
						}))}
						onChange={(value) => setAttributes({ stylePreset: value })}
					/>
			</Panel>
		</Inspector>
	);

	return (
		<div {...blockProps}>
			{controls}
			{controlssidebar}
			{ /* Conditional rendering based on autoupdate attribute */}
			{autoupdateOption &&
				(isSaving || isSavingNonPostChanges) ? (
				<Spinner />
			) : (
				<ServerSideRender
					block="jankx/smart-breadcrumb"
					attributes={attributes}
				/>
			)}
		</div>
	);
}
