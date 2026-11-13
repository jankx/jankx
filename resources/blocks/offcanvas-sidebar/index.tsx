import { registerBlockType } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';
import {
    useBlockProps,
    InnerBlocks,
    useInnerBlocksProps,
    BlockControls
} from '@wordpress/block-editor';
import { ToolbarButton, ToolbarGroup } from '@wordpress/components';
import Inspector from '../../shared/ui/Inspector';
import Panel from '../../shared/ui/Panel';
import ColorField from '../../shared/ui/ColorField';
import { Select, Text, Toggle } from '../../shared/ui/controls';
import { Hint } from '../../shared/ui/Typography';
import useBlockUi from '../../shared/ui/useBlockUi';
import { useMemo, useEffect, useState } from '@wordpress/element';
// @ts-ignore
import metadata from './block.json';

interface OffcanvasSidebarAttributes {
    sidebarPosition: 'left' | 'right';
    animationEffect: string;
    sidebarWidth: string;
    overlayColor: string;
    showOverlay: boolean;
    closeOnOverlayClick: boolean;
    showCloseButton: boolean;
    closeButtonPosition: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'center-right' | 'center-left';
    closeButtonSize: 'small' | 'medium' | 'large';
    closeButtonStyle: 'circle' | 'square' | 'rounded' | 'minimal';
    closeButtonColor: string;
    closeButtonOffsetTop: string;
    closeButtonOffsetRight: string;
    closeButtonOffsetBottom: string;
    closeButtonOffsetLeft: string;
    anchor?: string;
    className?: string;
    style?: any;
}

interface OffcanvasSidebarEditProps {
    attributes: OffcanvasSidebarAttributes;
    setAttributes: (attributes: Partial<OffcanvasSidebarAttributes>) => void;
}

// Animation effects available
const ANIMATION_EFFECTS = [
    { label: 'Slide In', value: 'slide-in' },
    { label: 'Slide Down', value: 'slide-down' }
];

function OffcanvasSidebarEdit({ attributes, setAttributes }: OffcanvasSidebarEditProps): JSX.Element {
    const {
        sidebarPosition,
        animationEffect,
        sidebarWidth,
        overlayColor,
        showOverlay,
        closeOnOverlayClick,
        showCloseButton,
        closeButtonPosition,
        closeButtonSize,
        closeButtonStyle,
        closeButtonColor,
        closeButtonOffsetTop,
        closeButtonOffsetRight,
        closeButtonOffsetBottom,
        closeButtonOffsetLeft,
        className,
        style
    } = attributes;

    const [isOpen, setIsOpen] = useState<boolean>(false);

    // Add 'sidebar-open' class to root container in editor to show sidebar
    useEffect(() => {
        const handleToggle = (e: any) => {
            const { targetSidebarId } = e.detail;
            // If no target ID or matches this sidebar's anchor/id
            // Or if targetSidebarId is undefined (trigger all)
            if (!targetSidebarId || targetSidebarId === attributes.anchor || targetSidebarId === '') {
                setIsOpen(prev => !prev);
            }
        };

        window.addEventListener('jankx-offcanvas-toggle', handleToggle);
        return () => window.removeEventListener('jankx-offcanvas-toggle', handleToggle);
    }, [attributes.anchor]);

    const blockProps = useBlockProps({
        className: `offcanvas-sidebar-block ${className || ''} ${!isOpen ? 'sidebar-hidden' : ''} ${useBlockUi()}`.trim()
    });

    // Extract WordPress generated classes for sidebar
    const sidebarClasses = useMemo(() => {
        const classes = ['offcanvas-sidebar', 'editor-sidebar'];

        // Add WordPress background classes to sidebar
        if (blockProps.className) {
            const blockClasses = blockProps.className.split(' ');
            const backgroundClasses = blockClasses.filter(cls =>
                cls.includes('has-') && (
                    cls.includes('background') ||
                    cls.includes('text-color') ||
                    cls.includes('link-color')
                )
            );
            classes.push(...backgroundClasses);
        }

        return classes.join(' ');
    }, [blockProps.className]);

    const innerBlocksProps = useInnerBlocksProps(
        { className: 'sidebar-content' },
        {
            allowedBlocks: [
                'core/paragraph',
                'core/heading',
                'core/image',
                'core/gallery',
                'core/list',
                'core/quote',
                'core/buttons',
                'core/separator',
                'core/spacer',
                'core/social-links',
                'core/navigation',
                'core/search',
                'core/calendar',
                'core/latest-posts',
                'core/latest-comments',
                'core/rss',
                'core/audio',
                'core/video',
                'core/file',
                'core/code',
                'core/html',
                'core/preformatted',
                'core/pullquote',
                'core/table',
                'core/verse',
                'core/media-text',
                'core/columns',
                'core/group',
                'core/cover',
                'core/embed',
                'core/site-logo',
                'jankx/language-switcher',
                'jankx/icon-button',
                'jankx/offcanvas-sidebar'
            ],
            template: [
                ['core/heading', { level: 3, content: __('Sidebar Content', 'jankx') }],
                ['core/paragraph', { content: __('Add your content here using any available blocks.', 'jankx') }]
            ],
            templateLock: false
        }
    );

    // Memoize sidebar style to prevent re-creation on every render
    const sidebarStyle: React.CSSProperties = useMemo(() => {
        const styles: React.CSSProperties = {
            width: sidebarWidth,
        };

        // Add background styles from block supports
        if (style?.color?.background) {
            styles.backgroundColor = style.color.background;
        }
        if (style?.color?.gradient) {
            styles.background = style.color.gradient;
        }
        if (style?.color?.text) {
            styles.color = style.color.text;
        }
        if (style?.background?.backgroundImage) {
            const bgImage = style.background.backgroundImage;
            if (bgImage.url) {
                styles.backgroundImage = `url(${bgImage.url})`;
            }
            if (bgImage.backgroundSize) {
                styles.backgroundSize = bgImage.backgroundSize;
            }
            if (bgImage.backgroundPosition) {
                styles.backgroundPosition = bgImage.backgroundPosition;
            }
            if (bgImage.backgroundRepeat) {
                styles.backgroundRepeat = bgImage.backgroundRepeat;
            }
        }

        return styles;
    }, [sidebarWidth, style]);

    // Render sidebar preview (always visible in editor)
    const renderSidebarPreview = () => {
        return (
            <div
                className={`offcanvas-sidebar-preview effect-${animationEffect} position-${sidebarPosition}`}
                style={{ width: sidebarWidth }}
            >
                {/* Sidebar - Always visible in editor with actual background */}
                <div
                    className={sidebarClasses}
                    style={sidebarStyle}
                >
                    {/* Editor Close Button */}
                    {showCloseButton && (
                        <button
                            className={`close-button editor-close-button position-${closeButtonPosition} size-${closeButtonSize} style-${closeButtonStyle}`}
                            type="button"
                            disabled
                            style={{
                                color: closeButtonColor,
                                ...(closeButtonOffsetTop ? { top: closeButtonOffsetTop } : {}),
                                ...(closeButtonOffsetRight ? { right: closeButtonOffsetRight } : {}),
                                ...(closeButtonOffsetBottom ? { bottom: closeButtonOffsetBottom } : {}),
                                ...(closeButtonOffsetLeft ? { left: closeButtonOffsetLeft } : {}),
                            }}
                            title={__('Close button preview', 'jankx')}
                        >
                            ×
                        </button>
                    )}

                    {/* Content Area */}
                    <div className="sidebar-content-wrapper">
                        <div className="content-area-indicator">
                            <span className="dashicons dashicons-edit"></span>
                            <span>{__('Edit sidebar content here', 'jankx')}</span>
                        </div>
                        <div {...innerBlocksProps} />
                    </div>
                </div>
            </div>
        );
    };

    return (
        <>
            <BlockControls>
                <ToolbarGroup>
                    <ToolbarButton
                        label={isOpen ? __('Hide Sidebar', 'jankx') : __('Show Sidebar', 'jankx')}
                        icon={isOpen ? 'visibility' : 'hidden'}
                        isActive={isOpen}
                        onClick={() => setIsOpen(!isOpen)}
                        title={isOpen ? __('Hide sidebar preview', 'jankx') : __('Show sidebar preview', 'jankx')}
                    />
                </ToolbarGroup>
            </BlockControls>

            <Inspector>
                <Panel
                    title={__('Layout', 'jankx')}
                    defaultOpen
                    description={__('Choose how the sidebar appears and behaves on the frontend.', 'jankx')}
                >
                    <Select
                        label={__('Sidebar Position', 'jankx')}
                        value={sidebarPosition}
                        options={[
                            { label: __('Left Side', 'jankx'), value: 'left' },
                            { label: __('Right Side', 'jankx'), value: 'right' }
                        ]}
                        onChange={(value: 'left' | 'right') => setAttributes({ sidebarPosition: value })}
                        help={__('Choose which side of the screen the sidebar slides in from', 'jankx')}
                    />

                    <Select
                        label={__('Animation', 'jankx')}
                        value={animationEffect}
                        options={ANIMATION_EFFECTS}
                        onChange={(value: string) => setAttributes({ animationEffect: value })}
                        help={__('How the sidebar appears and disappears', 'jankx')}
                    />

                    <Text
                        label={__('Width', 'jankx')}
                        value={sidebarWidth}
                        onChange={(value: string) => setAttributes({ sidebarWidth: value })}
                        help={__('Examples: 300px, 25vw, 20rem, 50%', 'jankx')}
                        placeholder="300px"
                    />
                </Panel>

                <Panel title={__('Overlay', 'jankx')}>
                    <ColorField
                        label={__('Overlay color', 'jankx')}
                        value={overlayColor}
                        onChange={(value?: string) => setAttributes({ overlayColor: value || '' })}
                        help={__('Shown behind the sidebar when it is open.', 'jankx')}
                    />
                </Panel>

                <Panel title={__('Behaviour', 'jankx')}>
                    <Toggle
                        label={__('Show overlay', 'jankx')}
                        checked={showOverlay}
                        onChange={(value: boolean) => setAttributes({ showOverlay: value })}
                        help={__('Display a semi-transparent overlay behind the sidebar', 'jankx')}
                    />

                    <Toggle
                        label={__('Close on overlay click', 'jankx')}
                        checked={closeOnOverlayClick}
                        onChange={(value: boolean) => setAttributes({ closeOnOverlayClick: value })}
                        help={__('Allow users to close sidebar by clicking the overlay', 'jankx')}
                    />
                </Panel>

                <Panel title={__('Close button', 'jankx')}>
                    <Toggle
                        label={__('Show close button', 'jankx')}
                        checked={showCloseButton}
                        onChange={(value: boolean) => setAttributes({ showCloseButton: value })}
                        help={__('Display an X button to close the sidebar', 'jankx')}
                    />

                    {showCloseButton && (
                        <>
                            <Select
                                label={__('Position', 'jankx')}
                                value={closeButtonPosition}
                                options={[
                                    { label: __('Top Right', 'jankx'), value: 'top-right' },
                                    { label: __('Top Left', 'jankx'), value: 'top-left' },
                                    { label: __('Bottom Right', 'jankx'), value: 'bottom-right' },
                                    { label: __('Bottom Left', 'jankx'), value: 'bottom-left' },
                                    { label: __('Center Right', 'jankx'), value: 'center-right' },
                                    { label: __('Center Left', 'jankx'), value: 'center-left' }
                                ]}
                                onChange={(value: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'center-right' | 'center-left') => setAttributes({ closeButtonPosition: value })}
                            />

                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                <div style={{ flex: '1 1 45%', minWidth: '120px' }}>
                                    <Text
                                        label={__('Offset top', 'jankx')}
                                        value={closeButtonOffsetTop}
                                        onChange={(value: string) => setAttributes({ closeButtonOffsetTop: value })}
                                        placeholder="15px"
                                    />
                                </div>
                                <div style={{ flex: '1 1 45%', minWidth: '120px' }}>
                                    <Text
                                        label={__('Offset right', 'jankx')}
                                        value={closeButtonOffsetRight}
                                        onChange={(value: string) => setAttributes({ closeButtonOffsetRight: value })}
                                        placeholder="15px"
                                    />
                                </div>
                                <div style={{ flex: '1 1 45%', minWidth: '120px' }}>
                                    <Text
                                        label={__('Offset bottom', 'jankx')}
                                        value={closeButtonOffsetBottom}
                                        onChange={(value: string) => setAttributes({ closeButtonOffsetBottom: value })}
                                        placeholder="15px"
                                    />
                                </div>
                                <div style={{ flex: '1 1 45%', minWidth: '120px' }}>
                                    <Text
                                        label={__('Offset left', 'jankx')}
                                        value={closeButtonOffsetLeft}
                                        onChange={(value: string) => setAttributes({ closeButtonOffsetLeft: value })}
                                        placeholder="15px"
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '8px' }}>
                                <div style={{ flex: 1 }}>
                                    <Select
                                        label={__('Size', 'jankx')}
                                        value={closeButtonSize}
                                        options={[
                                            { label: __('Small', 'jankx'), value: 'small' },
                                            { label: __('Medium', 'jankx'), value: 'medium' },
                                            { label: __('Large', 'jankx'), value: 'large' }
                                        ]}
                                        onChange={(value: 'small' | 'medium' | 'large') => setAttributes({ closeButtonSize: value })}
                                    />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <Select
                                        label={__('Style', 'jankx')}
                                        value={closeButtonStyle}
                                        options={[
                                            { label: __('Circle', 'jankx'), value: 'circle' },
                                            { label: __('Square', 'jankx'), value: 'square' },
                                            { label: __('Rounded', 'jankx'), value: 'rounded' },
                                            { label: __('Minimal', 'jankx'), value: 'minimal' }
                                        ]}
                                        onChange={(value: 'circle' | 'square' | 'rounded' | 'minimal') => setAttributes({ closeButtonStyle: value })}
                                    />
                                </div>
                            </div>

                            <ColorField
                                label={__('Button color', 'jankx')}
                                value={closeButtonColor === 'inherit' ? undefined : closeButtonColor}
                                onChange={(value?: string) => setAttributes({ closeButtonColor: value || 'inherit' })}
                                help={__('Reset to inherit the surrounding text color.', 'jankx')}
                            />
                        </>
                    )}
                </Panel>
            </Inspector>

            <div {...blockProps}>
                {renderSidebarPreview()}
            </div>
        </>
    );
}

function OffcanvasSidebarSave(): JSX.Element {
    // Save InnerBlocks content - required for blocks with inner content
    // Style attributes will be passed to render callback via $block object
    return <InnerBlocks.Content />;
}

// @ts-ignore
registerBlockType(metadata.name, {
    ...metadata,
    edit: OffcanvasSidebarEdit,
    save: OffcanvasSidebarSave,
});
