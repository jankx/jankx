/**
 * External dependencies
 */
import clsx from 'clsx';

/**
 * WordPress dependencies
 */
import { __, sprintf } from '@wordpress/i18n';
import { useEffect, useState, useRef } from '@wordpress/element';
import {
	BlockControls,
	MediaReplaceFlow,
	RichText,
	useBlockProps,
	InnerBlocks,
	__experimentalUseBorderProps as useBorderProps,
	__experimentalLinkControl as LinkControl,
	__experimentalGetShadowClassesAndStyles as getShadowClassesAndStyles,
	store as blockEditorStore,
	useBlockEditingMode,
} from '@wordpress/block-editor';
import { useSelect, useDispatch } from '@wordpress/data';
import { crop, edit as editIcon, link, linkOff, plus, external } from '@wordpress/icons';
import { isBlobURL } from '@wordpress/blob';
import {
	Notice,
	Button,
	ToolbarGroup,
	ToolbarButton,
	Popover,
} from '@wordpress/components';
import Inspector from '../../shared/ui/Inspector';
import Panel from '../../shared/ui/Panel';
import ColorField from '../../shared/ui/ColorField';
import { Range, Select, Text, Toggle } from '../../shared/ui/controls';
import { Hint, SubHeading } from '../../shared/ui/Typography';
import useBlockUi from '../../shared/ui/useBlockUi';

/**
 * Internal dependencies
 */
import { AdvancedImageBoxEditProps, MediaFile, ImageBoxPreset, PresetOption } from './types';
import {
	ANIMATION_OPTIONS,
	OVERLAY_POSITIONS,
	HOVER_EFFECTS,
	ALLOWED_INNER_BLOCKS,
	DEFAULT_INNER_BLOCKS_TEMPLATE
} from './constants';
import { validateBlockContent, getValidationSummary } from './validationUtils';
import { renderPresetCSS } from './presetCSSHelpers';

// Get presets from PHP
declare const window: Window & {
	jankxAdvancedImageBoxPresets?: Record<string, ImageBoxPreset>;
};

export default function edit({
	attributes,
	setAttributes,
	isSelected,
	className,
	clientId,
	context,
	onReplace,
	insertBlocksAfter,
}: AdvancedImageBoxEditProps) {
	// Helper: parse color string to { colorHex, alpha }
	const parseColorAndAlpha = (value: unknown) => {
		const str = String(value ?? '').trim();

		// rgba(...) format
		const rgbaMatch = str.match(/rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*(0|0?\.\d+|1(?:\.0+)?)\s*)?\)/i);
		if (rgbaMatch) {
			const r = Number(rgbaMatch[1]);
			const g = Number(rgbaMatch[2]);
			const b = Number(rgbaMatch[3]);
			const a = rgbaMatch[4] !== undefined ? Number(rgbaMatch[4]) : 1;
			const hex = rgbToHex(r, g, b);
			return { colorHex: hex, alpha: a };
		}

		// Hex format #rrggbb or #rgb
		const hexMatch = str.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
		if (hexMatch) {
			const hex = normalizeHex(str);
			return { colorHex: hex, alpha: 1 };
		}

		// Unknown format - fallback to empty
		return { colorHex: String(value ?? '') || '#000000', alpha: 1 };
	};

	const rgbToHex = (r: number, g: number, b: number) => `#${[r, g, b]
		.map((x) => {
			const s = x.toString(16);
			return s.length === 1 ? `0${s}` : s;
		})
		.join('')}`;

	const normalizeHex = (hex: string) => {
		const h = hex.replace('#', '').toLowerCase();
		if (h.length === 3) {
			return `#${h[0]}${h[0]}${h[1]}${h[1]}${h[2]}${h[2]}`;
		}
		return `#${h}`;
	};

	const combineHexAndAlpha = (hex: string, alpha: number) => {
		const normalized = normalizeHex(hex);
		if (alpha >= 1) return normalized;
		// Convert hex to rgb
		const r = parseInt(normalized.slice(1, 3), 16);
		const g = parseInt(normalized.slice(3, 5), 16);
		const b = parseInt(normalized.slice(5, 7), 16);
		return `rgba(${r}, ${g}, ${b}, ${alpha})`;
	};
	const {
		url = '',
		alt = '',
		title = '',
		id = 0,
		width = '',
		height = '',
		aspectRatio = '',
		scale = '',
		href = '',
		linkTarget = '',
		rel = '',
		caption = '',
		showOverlayOnHover = false,
		overlayAnimation = 'fadeIn',
		overlayAnimationDuration = 1000,
		overlayAnimationDelay = 0,
		overlayPosition = 'bottom',
		overlayBackground = 'rgba(0,0,0,0.5)',
		overlayOpacity = 1,
		imageHoverEffect = 'none',
		borderRadius = '0px',
		preset = '',
		presetOptions = {}
	} = attributes || {};

	// Validation state removed for better UX
	const [isEditingURL, setIsEditingURL] = useState(false);
	const [popoverAnchor, setPopoverAnchor] = useState<HTMLElement | null>(null);
	const linkButtonRef = useRef<HTMLButtonElement | null>(null);
	const opensInNewTab = linkTarget === '_blank';

	const borderProps = useBorderProps(attributes);
	const shadowProps = getShadowClassesAndStyles(attributes);
	const blockEditingMode = useBlockEditingMode();

	const { getSettings, getBlockRootClientId } = useSelect(blockEditorStore);
	const { createErrorNotice } = useDispatch('core/notices');

	// Get inner blocks for validation and template check
	const innerBlocks = useSelect((select) => {
		const blocks = select(blockEditorStore).getBlocks(clientId);
		return Array.isArray(blocks) ? blocks : [];
	}, [clientId]);

	// Only apply template if inner blocks are empty (to preserve existing content)
	const hasInnerBlocks = innerBlocks && innerBlocks.length > 0;

	// Get presets from PHP
	const presets = window.jankxAdvancedImageBoxPresets || {};
	// Provide editor theme color palette for preset color options
	const settingsObj = typeof getSettings === 'function' ? getSettings() : undefined;
	const editorColors = (settingsObj && settingsObj.colors) ? settingsObj.colors : undefined;
	const currentPreset = preset ? presets[preset] : null;

	// Merge new preset options when preset data changes
	useEffect(() => {
		if (preset && currentPreset && currentPreset.options) {
			const currentOptions = (presetOptions as Record<string, unknown>) || {};
			const mergedOptions: Record<string, unknown> = { ...currentOptions };
			let hasNewOptions = false;

			currentPreset.options.forEach((option: PresetOption) => {
				// Add new options that don't exist in current presetOptions
				if (!(option.name in mergedOptions) && option.default !== undefined) {
					mergedOptions[option.name] = option.default;
					hasNewOptions = true;
				}
			});

			// Only update if there are new options
			if (hasNewOptions) {
				setAttributes({ presetOptions: mergedOptions });
			}
		}
	}, [preset, currentPreset, presetOptions, setAttributes]);

	// Handle preset change
	const handlePresetChange = (newPresetId: string) => {
		const newPreset = presets[newPresetId];
		if (!newPreset) {
			setAttributes({ preset: undefined, presetOptions: undefined });
			return;
		}

		// Merge default options with existing presetOptions
		// This ensures new options are added while preserving existing values
		const mergedOptions: Record<string, unknown> = { ...(presetOptions as Record<string, unknown> || {}) };

		if (newPreset.options) {
			newPreset.options.forEach((option: PresetOption) => {
				// Only set default if option doesn't exist in current presetOptions
				if (!(option.name in mergedOptions) && option.default !== undefined) {
					mergedOptions[option.name] = option.default;
				}
			});
		}

		setAttributes({
			preset: newPresetId,
			presetOptions: mergedOptions
		});

		// If preset requires inner blocks, add template
		if (newPreset.requiresInnerBlocks && newPreset.innerBlocksTemplate) {
			// This will be handled by InnerBlocks component
		}
	};

	// Handle preset option change
	const handlePresetOptionChange = (optionName: string, value: unknown) => {
		setAttributes({
			presetOptions: {
				...presetOptions,
				[optionName]: value
			}
		});
	};

	// Render preset option control
	const renderPresetOption = (option: PresetOption) => {
		const value = (presetOptions as Record<string, unknown>)[option.name] ?? option.default;

		switch (option.type) {
			case 'text':
				return (
					<Text
						key={option.name}
						label={option.label}
						value={String(value || '')}
						onChange={(newValue: string) => handlePresetOptionChange(option.name, newValue)}
						help={option.help}
					/>
				);

			case 'number':
			case 'range':
				return (
					<Range
						key={option.name}
						label={option.label}
						value={Number(value ?? option.default ?? 0)}
						onChange={(newValue) => handlePresetOptionChange(option.name, newValue)}
						min={option.min ?? 0}
						max={option.max ?? 100}
						step={option.step ?? 1}
						help={option.help}
					/>
				);

			case 'color': {
				// The stored value can be a hex or an rgba() string. Colors are edited
				// through the shared ColorField (theme palette when available) and the
				// alpha channel through its own range control.
				const { colorHex: storedHex, alpha: storedAlpha } = parseColorAndAlpha(value as string);
				const colorValue = storedHex || String(option.default ?? '#000000');
				const alphaValue = Number(storedAlpha ?? 1);

				return (
					<div key={option.name}>
						<ColorField
							label={option.label}
							value={String(colorValue)}
							onChange={(newHex?: string) =>
								handlePresetOptionChange(
									option.name,
									combineHexAndAlpha(String(newHex || colorValue), alphaValue)
								)
							}
						/>
						<Range
							label={__('Opacity', 'jankx')}
							value={alphaValue}
							onChange={(newAlpha?: number) =>
								handlePresetOptionChange(
									option.name,
									combineHexAndAlpha(String(colorValue), Number(newAlpha))
								)
							}
							min={0}
							max={1}
							step={0.01}
						/>
						{option.help ? <Hint>{option.help}</Hint> : null}
					</div>
				);
			}

			case 'select':
				return (
					<Select
						key={option.name}
						label={option.label}
						value={String(value ?? option.default ?? '')}
						options={option.options?.map(opt => ({
							label: opt.label,
							value: String(opt.value)
						})) || []}
						onChange={(newValue) => handlePresetOptionChange(option.name, newValue)}
						help={option.help}
					/>
				);

			case 'toggle':
				return (
					<Toggle
						key={option.name}
						label={option.label}
						checked={Boolean(value ?? option.default ?? false)}
						onChange={(newValue) => handlePresetOptionChange(option.name, newValue)}
						help={option.help}
					/>
				);

			default:
				return null;
		}
	};

	// Render preset CSS for editor preview
	const presetCSS = currentPreset && preset
		? renderPresetCSS(currentPreset, presetOptions as Record<string, unknown>)
		: '';
	// Apply WordPress margin (style.spacing.margin) to title-box in editor preview
	const styleMargin = (attributes as any)?.style?.spacing?.margin || {};
	const po = (presetOptions as any) || {};
	const pos = String(po?.titlePosition ?? 'bottom-center');
	const full = Boolean(po?.titleFullWidth ?? false);
	const mTop = String(styleMargin.top ?? (po?.titleMarginTop !== undefined ? `${po.titleMarginTop}px` : ''));
	const mRight = String(styleMargin.right ?? (po?.titleMarginRight !== undefined ? `${po.titleMarginRight}px` : ''));
	const mBottom = String(styleMargin.bottom ?? (po?.titleMarginBottom !== undefined ? `${po.titleMarginBottom}px` : ''));
	const mLeft = String(styleMargin.left ?? (po?.titleMarginLeft !== undefined ? `${po.titleMarginLeft}px` : ''));
	const offsetsCSS = (() => {
		if (!preset || !currentPreset) return '';
		if (full) {
			if (pos.startsWith('top')) return `.wp-block-jankx-advanced-image-box.preset-bordered-frame .wp-block-jankx-advanced-image-box__title-box { top: ${mTop || '0'}; left: 0; right: 0; }`;
			if (pos.startsWith('bottom')) return `.wp-block-jankx-advanced-image-box.preset-bordered-frame .wp-block-jankx-advanced-image-box__title-box { bottom: ${mBottom || '0'}; left: 0; right: 0; }`;
			if (pos.startsWith('left')) return `.wp-block-jankx-advanced-image-box.preset-bordered-frame .wp-block-jankx-advanced-image-box__title-box { left: ${mLeft || '0'}; top: 0; bottom: 0; }`;
			if (pos.startsWith('right')) return `.wp-block-jankx-advanced-image-box.preset-bordered-frame .wp-block-jankx-advanced-image-box__title-box { right: ${mRight || '0'}; top: 0; bottom: 0; }`;
			return '';
		}
		switch (pos) {
			case 'top-left':
				return `.wp-block-jankx-advanced-image-box.preset-bordered-frame .wp-block-jankx-advanced-image-box__title-box { top: ${mTop || '0'}; left: ${mLeft || '0'}; }`;
			case 'top-center':
				return `.wp-block-jankx-advanced-image-box.preset-bordered-frame .wp-block-jankx-advanced-image-box__title-box { top: ${mTop || '0'}; left: 50%; transform: translateX(-50%); }`;
			case 'top-right':
				return `.wp-block-jankx-advanced-image-box.preset-bordered-frame .wp-block-jankx-advanced-image-box__title-box { top: ${mTop || '0'}; right: ${mRight || '0'}; }`;
			case 'bottom-left':
				return `.wp-block-jankx-advanced-image-box.preset-bordered-frame .wp-block-jankx-advanced-image-box__title-box { bottom: ${mBottom || '0'}; left: ${mLeft || '0'}; }`;
			case 'bottom-center':
				return `.wp-block-jankx-advanced-image-box.preset-bordered-frame .wp-block-jankx-advanced-image-box__title-box { bottom: ${mBottom || '0'}; left: 50%; transform: translateX(-50%); }`;
			case 'bottom-right':
				return `.wp-block-jankx-advanced-image-box.preset-bordered-frame .wp-block-jankx-advanced-image-box__title-box { bottom: ${mBottom || '0'}; right: ${mRight || '0'}; }`;
			case 'left-top':
				return `.wp-block-jankx-advanced-image-box.preset-bordered-frame .wp-block-jankx-advanced-image-box__title-box { top: ${mTop || '0'}; left: ${mLeft || '0'}; }`;
			case 'left-center':
				return `.wp-block-jankx-advanced-image-box.preset-bordered-frame .wp-block-jankx-advanced-image-box__title-box { top: 50%; left: ${mLeft || '0'}; transform: translateY(-50%); }`;
			case 'left-bottom':
				return `.wp-block-jankx-advanced-image-box.preset-bordered-frame .wp-block-jankx-advanced-image-box__title-box { bottom: ${mBottom || '0'}; left: ${mLeft || '0'}; }`;
			case 'right-top':
				return `.wp-block-jankx-advanced-image-box.preset-bordered-frame .wp-block-jankx-advanced-image-box__title-box { top: ${mTop || '0'}; right: ${mRight || '0'}; }`;
			case 'right-center':
				return `.wp-block-jankx-advanced-image-box.preset-bordered-frame .wp-block-jankx-advanced-image-box__title-box { top: 50%; right: ${mRight || '0'}; transform: translateY(-50%); }`;
			case 'right-bottom':
				return `.wp-block-jankx-advanced-image-box.preset-bordered-frame .wp-block-jankx-advanced-image-box__title-box { bottom: ${mBottom || '0'}; right: ${mRight || '0'}; }`;
			case 'center':
				return `.wp-block-jankx-advanced-image-box.preset-bordered-frame .wp-block-jankx-advanced-image-box__title-box { top: 50%; left: 50%; transform: translate(-50%, -50%); }`;
			default:
				return '';
		}
	})();
	const padTop = po?.titlePaddingTop !== undefined ? `${po.titlePaddingTop}px` : '';
	const padRight = po?.titlePaddingRight !== undefined ? `${po.titlePaddingRight}px` : '';
	const padBottom = po?.titlePaddingBottom !== undefined ? `${po.titlePaddingBottom}px` : '';
	const padLeft = po?.titlePaddingLeft !== undefined ? `${po.titlePaddingLeft}px` : '';
	const widthUnit = String(po?.titleWidthUnit ?? 'px');
	const widthVal = po?.titleWidth && Number(po.titleWidth) > 0 ? `${po.titleWidth}${widthUnit}` : '';
	const minWidthVal = po?.titleMinWidth && Number(po.titleMinWidth) > 0 ? `${po.titleMinWidth}px` : '';
	const paddingCSS = (padTop || padRight || padBottom || padLeft || widthVal || minWidthVal) ? `
.wp-block-jankx-advanced-image-box.preset-bordered-frame .wp-block-jankx-advanced-image-box__title-box {
    ${padTop ? `padding-top: ${padTop};` : ''}
    ${padRight ? `padding-right: ${padRight};` : ''}
    ${padBottom ? `padding-bottom: ${padBottom};` : ''}
    ${padLeft ? `padding-left: ${padLeft};` : ''}
    ${widthVal ? `width: ${widthVal};` : ''}
    ${minWidthVal ? `min-width: ${minWidthVal};` : ''}
}
` : '';
	const combinedPresetCSS = `${presetCSS}${offsetsCSS}${paddingCSS}`;

	// Validation removed for better UX

	const blockProps = useBlockProps({
		ref: setPopoverAnchor,
		className: clsx(className, 'wp-block-jankx-advanced-image-box', {
			'has-overlay': showOverlayOnHover,
			'has-hover-effect': imageHoverEffect && imageHoverEffect !== 'none',
			'is-selected': isSelected,
			[useBlockUi()]: true,
			...(currentPreset?.className ? { [currentPreset.className]: true } : {}),
		}),
	});

	const onSelectImage = (media: MediaFile | null) => {
		if (!media || !media.url) {
			setAttributes({
				url: undefined,
				alt: undefined,
				id: undefined,
				title: undefined,
			});
			return;
		}

		if (isBlobURL(media.url)) {
			return;
		}

		const { imageDefaultSize } = getSettings();
		const newSize = imageDefaultSize || 'full';

		setAttributes({
			url: media.url,
			alt: media.alt || '',
			title: media.title || '',
			id: media.id,
			sizeSlug: newSize,
		});
	};

	const onSelectURL = (newURL: string) => {
		if (newURL !== url) {
			setAttributes({
				url: newURL,
				id: undefined,
				sizeSlug: getSettings().imageDefaultSize,
			});
		}
	};

	const onUploadError = (message: string) => {
		createErrorNotice(message, { type: 'snackbar' });
		setAttributes({
			url: undefined,
			id: undefined,
		});
	};

	const startEditing = () => {
		setIsEditingURL(true);
	};

	const unlink = () => {
		setAttributes({
			href: undefined,
			linkTarget: undefined,
			rel: undefined,
		});
		setIsEditingURL(false);
	};
	const onToggleOpenInNewTab = (value: boolean) => {
		const newLinkTarget = value ? '_blank' : undefined;
		let updatedRel = rel;
		if (newLinkTarget && !rel) {
			updatedRel = 'noreferrer noopener';
		} else if (!newLinkTarget && rel === 'noreferrer noopener') {
			updatedRel = undefined;
		}
		setAttributes({
			linkTarget: newLinkTarget,
			rel: updatedRel,
		});
	};

	// Validation notice removed for better UX

	const hasImage = Boolean(url && String(url).trim() !== '');
	const presetBg = String((presetOptions as Record<string, unknown>)?.titleBackground ?? overlayBackground ?? 'transparent');
	const placeholderMinHeight = height || '240px';

	const imageElement = hasImage ? (
		<img
			src={url}
			alt={alt || ''}
			title={title}
			className={clsx(
				'wp-block-jankx-advanced-image-box__image',
				borderProps.className,
				{
					[`has-hover-${imageHoverEffect}`]: imageHoverEffect && imageHoverEffect !== 'none',
				}
			)}
			style={{
				...borderProps.style,
				...shadowProps.style,
				aspectRatio,
				objectFit: scale,
				width,
				height,
				borderRadius,
			}}
		/>
	) : (
		<div className="wp-block-jankx-advanced-image-box__placeholder">
			{!hasImage && alt && (
				<div
					className="wp-block-jankx-advanced-image-box__no-image__alt"
					style={{ color: String((presetOptions as Record<string, unknown>)?.titleColor ?? '#ffffff') }}
				>
					{alt}
				</div>
			)}
			<MediaReplaceFlow
				mediaId={id}
				mediaURL={url}
				allowedTypes={['image']}
				accept="image/*"
				onSelect={onSelectImage}
				onSelectURL={onSelectURL}
				onError={onUploadError}
				name={!url ? __('Add image') : __('Replace')}
			/>
		</div>
	);

	// Wrap image with link in editor to match frontend rendering
	const wrappedImage = href ? (
		<a
			href={href}
			target={linkTarget}
			rel={rel}
			className="wp-block-jankx-advanced-image-box__link"
			onClick={(e) => e.preventDefault()}
		>
			{imageElement}
		</a>
	) : (
		imageElement
	);

	// InnerBlocks MUST be rendered in ONE fixed location in the DOM
	// This is critical for WordPress to properly track and save inner blocks
	const innerBlocksProps = {
		allowedBlocks: ALLOWED_INNER_BLOCKS,
		templateLock: false,
		renderAppender: false,
		// Only apply template if inner blocks are empty and preset requires it
		template: !hasInnerBlocks &&
			preset &&
			currentPreset?.requiresInnerBlocks &&
			currentPreset.innerBlocksTemplate
			? currentPreset.innerBlocksTemplate
			: undefined
	};

	// Determine where to render InnerBlocks based on preset and overlay
	// But always render it in ONE place only
	let innerBlocksWrapper: JSX.Element | null = null;

	if (preset && currentPreset?.requiresInnerBlocks) {
		// When preset is active, render in title-box
		innerBlocksWrapper = (
			<div className="wp-block-jankx-advanced-image-box__frame-wrapper">
				<div className="wp-block-jankx-advanced-image-box__frame"></div>
				<div className="wp-block-jankx-advanced-image-box__title-box">
					<div className="wp-block-jankx-advanced-image-box__overlay__content">
						<InnerBlocks {...innerBlocksProps} />
					</div>
				</div>
			</div>
		);
	} else if (showOverlayOnHover) {
		// When overlay is enabled, render in overlay
		innerBlocksWrapper = (
			<div
				className={clsx(
					'wp-block-jankx-advanced-image-box__overlay',
					`wp-block-jankx-advanced-image-box__overlay--${overlayPosition}`,
					'animated',
					overlayAnimation
				)}
				style={{
					backgroundColor: overlayBackground,
					opacity: overlayOpacity,
					animationDuration: `${overlayAnimationDuration}ms`,
					animationDelay: `${overlayAnimationDelay}ms`,
				}}
			>
				<div className="wp-block-jankx-advanced-image-box__overlay__content">
					<InnerBlocks {...innerBlocksProps} />
				</div>
			</div>
		);
	} else {
		// When no preset and no overlay, render in hidden container (still visible for editing)
		innerBlocksWrapper = (
			<div className="wp-block-jankx-advanced-image-box__overlay__content">
				<InnerBlocks {...innerBlocksProps} />
			</div>
		);
	}

	// Separate visual elements (overlay wrapper for non-preset, preset frame for preset)
	const overlayContent = showOverlayOnHover && !preset ? innerBlocksWrapper : null;
	const presetContent = preset && currentPreset ? innerBlocksWrapper : null;
	const hiddenInnerBlocks = !preset && !showOverlayOnHover ? innerBlocksWrapper : null;

	return (
		<>
			{combinedPresetCSS && (
				<style dangerouslySetInnerHTML={{ __html: combinedPresetCSS }} />
			)}
			<figure {...blockProps}>
				{wrappedImage}
				{overlayContent}
				{presetContent}
				{hiddenInnerBlocks}
				{!RichText.isEmpty(caption) && (
					<RichText
						className="wp-block-jankx-advanced-image-box__caption"
						tagName="figcaption"
						value={caption}
						onChange={(value) => setAttributes({ caption: value })}
						placeholder={__('Add caption…')}
					/>
				)}
			</figure>

			{isSelected && (
				<BlockControls>
					<ToolbarGroup>
						<MediaReplaceFlow
							mediaId={id}
							mediaURL={url}
							allowedTypes={['image']}
							accept="image/*"
							onSelect={onSelectImage}
							onSelectURL={onSelectURL}
							onError={onUploadError}
							name={!url ? __('Add image') : __('Replace')}
						/>
						<ToolbarButton
							ref={linkButtonRef as any}
							icon={link}
							label={href ? __('Edit link', 'jankx') : __('Link', 'jankx')}
							onClick={startEditing}
							isPressed={!!href}
						/>
						{href && (
							<ToolbarButton
								icon={linkOff}
								label={__('Unlink', 'jankx')}
								onClick={unlink}
							/>
						)}
					</ToolbarGroup>
				</BlockControls>
			)}

			{isEditingURL && (
				<Popover
					anchor={linkButtonRef?.current || popoverAnchor}
					placement="bottom"
					onClose={() => {
						setIsEditingURL(false);
						(linkButtonRef?.current as any)?.focus?.();
					}}
					focusOnMount={isEditingURL ? 'firstElement' : false}
					variant="alternate"
				>
					<LinkControl
						value={{ url: href || '', opensInNewTab }}
						onChange={({ url: newURL = '', opensInNewTab: newTab }: any) => {
							setAttributes({ href: newURL });
							if (opensInNewTab !== newTab) {
								onToggleOpenInNewTab(!!newTab);
							}
						}}
						onRemove={() => {
							unlink();
							(linkButtonRef?.current as any)?.focus?.();
						}}
						settings={[
							{
								id: 'opensInNewTab',
								title: __('Open in new tab', 'jankx'),
							},
						]}
						showSuggestions={true}
						showInitialSuggestions={true}
					/>
				</Popover>
			)}

			<Inspector>
				<Panel title={__('Preset', 'jankx')} defaultOpen>
					<Select
						label={__('Layout preset')}
						value={preset || ''}
						options={[
							{ label: __('None', 'jankx'), value: '' },
							...Object.values(presets).map((p: ImageBoxPreset) => ({
								label: p.label,
								value: p.id
							}))
						]}
						onChange={handlePresetChange}
						help={__('Choose a preset layout for the image box', 'jankx')}
					/>

					{currentPreset && currentPreset.description && (
						<Hint>{currentPreset.description}</Hint>
					)}

					{currentPreset && currentPreset.options && currentPreset.options.length > 0 && (
						<>
							<SubHeading>{__('Preset options', 'jankx')}</SubHeading>
							{currentPreset.options.map(renderPresetOption)}
						</>
					)}
				</Panel>

				<Panel title={__('Image', 'jankx')} defaultOpen>
					<Text
						label={__('Image URL', 'jankx')}
						value={url || ''}
						onChange={(value) => setAttributes({ url: value, id: undefined })}
						placeholder={__('https://…', 'jankx')}
					/>
					<div>
						{/* Media controls in Inspector: add/replace image and remove image */}
						<MediaReplaceFlow
							mediaId={id}
							mediaURL={url}
							allowedTypes={['image']}
							accept="image/*"
							onSelect={onSelectImage}
							onSelectURL={onSelectURL}
							onError={onUploadError}
							name={!url ? __('Add image') : __('Replace')}
						/>
						{url && (
							<Button variant="secondary" onClick={() => setAttributes({ url: undefined, id: undefined, alt: undefined, title: undefined })}>
								{__('Remove image')}
							</Button>
						)}
					</div>
					<RichText
						className="wp-block-jankx-advanced-image-box__alt-text"
						tagName="p"
						value={alt || ''}
						onChange={(value) => setAttributes({ alt: value })}
						placeholder={__('Add alt text…')}
						help={__('Describe the purpose of the image. Leave empty if decorative.')}
					/>
					<RichText
						className="wp-block-jankx-advanced-image-box__title"
						tagName="p"
						value={title || ''}
						onChange={(value) => setAttributes({ title: value })}
						placeholder={__('Add title…')}
						help={__('Describe the role of this image on the page.')}
					/>
				</Panel>

				<Panel title={__('Link', 'jankx')}>
					<LinkControl
						value={{ url: href || '', opensInNewTab }}
						onChange={({ url: newURL = '', opensInNewTab: newTab }: any) => {
							setAttributes({ href: newURL });
							if (opensInNewTab !== newTab) {
								onToggleOpenInNewTab(!!newTab);
							}
						}}
						onRemove={unlink}
						settings={[
							{
								id: 'opensInNewTab',
								title: __('Open in new tab', 'jankx'),
							},
						]}
						showSuggestions={true}
						showInitialSuggestions={true}
					/>
					{href && (
						<div>
							<Text
								label={__('Rel', 'jankx')}
								value={rel || ''}
								onChange={(value) => setAttributes({ rel: value })}
								help={__('Add rel attribute for SEO and security (e.g. nofollow).', 'jankx')}
							/>
						</div>
					)}
				</Panel>

				<Panel title={__('Overlay', 'jankx')}>
					<Toggle
						label={__('Show overlay on hover')}
						checked={showOverlayOnHover}
						onChange={(value) => setAttributes({ showOverlayOnHover: value })}
					/>

					{showOverlayOnHover && (
						<>
							<Select
								label={__('Animation')}
								value={overlayAnimation}
								options={[
									{ label: __('None'), value: 'none' },
									...ANIMATION_OPTIONS.map(option => ({
										label: option.label,
										value: option.value
									}))
								]}
								onChange={(value) => setAttributes({ overlayAnimation: value })}
							/>

							<Range
								label={__('Animation duration (ms)')}
								value={overlayAnimationDuration}
								onChange={(value) => setAttributes({ overlayAnimationDuration: value })}
								min={100}
								max={5000}
								step={100}
							/>

							<Range
								label={__('Animation delay (ms)')}
								value={overlayAnimationDelay}
								onChange={(value) => setAttributes({ overlayAnimationDelay: value })}
								min={0}
								max={2000}
								step={100}
							/>

							<Select
								label={__('Overlay position')}
								value={overlayPosition}
								options={OVERLAY_POSITIONS.map(position => ({
									label: position.label,
									value: position.value
								}))}
								onChange={(value) => setAttributes({ overlayPosition: value })}
							/>

							<ColorField
								label={__('Overlay background', 'jankx')}
								value={overlayBackground}
								enableAlpha
								onChange={(value?: string) => setAttributes({ overlayBackground: value })}
							/>

							<Range
								label={__('Overlay opacity')}
								value={overlayOpacity}
								onChange={(value) => setAttributes({ overlayOpacity: value })}
								min={0}
								max={1}
								step={0.1}
							/>
						</>
					)}
				</Panel>

				<Panel title={__('Hover effects', 'jankx')}>
					<Select
						label={__('Image hover effect')}
						value={imageHoverEffect}
						options={HOVER_EFFECTS.map(effect => ({
							label: effect.label,
							value: effect.value
						}))}
						onChange={(value) => setAttributes({ imageHoverEffect: value })}
					/>
				</Panel>

				<Panel title={__('Styling', 'jankx')}>
					<Range
						label={__('Border radius (px)')}
						value={parseInt(borderRadius) || 0}
						onChange={(value) => setAttributes({ borderRadius: `${value}px` })}
						min={0}
						max={50}
						step={1}
					/>
				</Panel>
			</Inspector>
		</>
	);
}
